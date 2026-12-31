
function legacyNodeKey(mapId, key){
  if(mapId === 'mm'){ const m = /^6-MM-(\d+)$/.exec(String(key)); return m ? `mm-${m[1]}` : key; }
  const r = LEGACY_NODE_KEYS_REV[mapId]; return (r && Object.prototype.hasOwnProperty.call(r, key)) ? r[key] : key;
}
function chargeLabel(c){ const cp = chargeParts(c) || {n:1, act:null}; return `Charge ${cp.n} - ${cp.act ? triggerDetailText(Object.assign(cp.act.do === 'damage' ? {dmgType:'physical'} : {}, cp.act, {on:'onSpawn'})).replace(/\.$/, '') : '?'}`; }
function bloomCopyToText(bc){ bc = bc || {}; const w = (Array.isArray(bc.when) ? bc.when : [bc.when]).filter(Boolean).map(k=> k === 'kill' ? 'Kill' : k === 'poisonkill' ? 'Poison kill'   : k === 'death' ? 'Death'   : (BLOOM_COND_NAMES[k] || k)); const L = Math.max(0, Math.round(Number(bc.lumber) || 0));
  return (w.join(bc.mode === 'or' ? ' or ' : ' & ')) + (L ? ` + ${L} Lumber` : ''); }
function transformFromVals(v){ if(v && typeof v === 'object' && !Array.isArray(v)) return (v.gain || TRANSFORM_GAIN_APP[v.name]) ? v : null;
  const [name, cond, g] = Array.isArray(v) ? v : ['', '', v], gain = parseGrantText(g); if(!Object.keys(gain).length && !TRANSFORM_GAIN_APP[name]) return null;
  const nm = TRANSFORM_PRESETS_APP[name] ? name : '', c = String(cond || '').toLowerCase().replace(/\s+/g, '') || (nm ? TRANSFORM_PRESETS_APP[nm] : 'night');
  const out = {when: [c]}; if(Object.keys(gain).length) out.gain = gain; if(nm) out.name = nm; return out; }
function swimmerBonusText(e, t){
  e = e || {}; const sw = (e.swimmer === true || !e.swimmer) ? 'extraAttack' : e.swimmer, up = t === 'high' ? 2 : 1;
  const parts = sw === 'extraAttack' ? [`+${up + 1} Attack`] : [`+${up} Attack`, sw === 'quickAttack' ? 'Quick Attack' : sw === 'evade' ? 'Evasive' : '+1 Attack'];
  if(e.swimmerGrant && typeof e.swimmerGrant === 'object' && Object.keys(e.swimmerGrant).length) parts.push(grantText(e.swimmerGrant));
  if(t === 'high') parts.push('+2 Armor');
  return parts.join(', ');
}
function espritWhoOf(v, e){ return (Array.isArray(v) && v[2] === 'any') || (e && e.espritWho === 'any') ? 'any' : 'kin'; }
function eng23CrepText(v){ const [da, dh, na, nh] = eng23CrepVals(v);
  if(da === na && dh === nh) return TX('ui.sk-crepuscular', {a: da, h: dh});
  if(!(da || dh)) return TX('ui.eng23-crep-night-only', {a: na, h: nh});
  return TX('ui.eng23-crep-parts', {da, dh, na, nh}); }
function musterWhat(t){ const f = t.fit || {}, n = Math.max(1, t.count | 0), any = !Object.keys(f).length;
  const conds = Object.keys(MUSTER_NUMS).filter(k=> f[k]).map(k=>{ const m = /^(<=|>=|==)(\d+)$/.exec(f[k]) || []; return `${MUSTER_NUMS[k]} ${MUSTER_OPS[m[1]] || ''} ${m[2] || ''}`; });
  if(f.skill) conds.push((PASSIVE_DEFS.find(p=> p.key === f.skill) || {}).label || f.skill);
  const unit = n > 1 ? (f.type ? TX('ui.muster-n-type', {n, type: f.type}) : TX('ui.muster-n', {n})) : any ? TX('ui.muster-any') : f.type ? TX('ui.muster-type', {type: f.type}) : TX('ui.muster-unit');
  return unit + (conds.length ? ` (${conds.join(', ')})` : ''); }
function eng33StatOnly(k, g){ const keys = Object.keys(g || {}); return ENG33_STAT_FORM[k].armor ? keys.every(x=> x === 'armor') : keys.every(x=> x === 'attack' || x === 'health'); }
function en8Mystery(def, k){ return !!(def && Array.isArray(def.mysterySkills) && def.mysterySkills.includes(k)) && (!SKILL_REVEAL_MAP[k] || skillHiddenNow(k)); }
function eng27GrantOf(v){ if(v && typeof v === 'object' && v.skills) return v; const t = String(v || ''); const m = /(?:^|,)\s*(\d+)\s*$/.exec(t);
  const skills = parseGrantText(m ? t.slice(0, m.index) : t); return Object.keys(skills).length ? {skills, n: m ? Number(m[1]) : 2} : null; }
function pvpLevelStranger(ghost, myBR){ const L = pvpStrangerLevel(ghost, myBR); if(L == null) return ghost;
  let deck = ghost.deck; try{ deck = levelledEnemyDeck({key: 'pvp', leaders: (ghost.leaders || []).slice(), enemyLevel: L, levelCap: 10}, ghost.deck); }catch(e){ deck = ghost.deck; }
  return Object.assign({}, ghost, {deck, pvpLevel: L, deckAtLevel1: ghost.deck}); }
function enMigrateCard(c){
  const e = c && c.effects; if(!e || !(e.spellshield != null || (e.transform && typeof e.transform === 'object' && e.transform.name === 'enraged'))) return c;
  const ne = Object.assign({}, e);
  if(ne.spellshield != null){ if(ne.spellshield && ne.spellward == null) ne.spellward = ne.spellshield; delete ne.spellshield; }
  if(ne.transform && ne.transform.name === 'enraged'){ const g = ne.transform.gain; delete ne.transform; ne.rage = true; if(g && typeof g === 'object' && Object.keys(g).length) ne.rageGrant = g; }
  return Object.assign({}, c, {effects: ne});
}
function cardTypeNames(){ return cardTypes().list; }
function roadStepCap(n, up, side){ return ROAD_RARITY_STEPS[Math.min(roadRarityStep(roadSkirmishCap(n, side)) + up, roadRarityStep(roadRevealedCap(n)))]; }
function deckLeaderIds(){ try{ const l = matchLeaderId(); return l ? [l] : []; }catch(e){ return []; } }
function deckRankOkOrWarn(counts, leaders){ const t = deckRankProblemText(counts, leaders); if(!t) return true; showToast(t, 'warn'); try{ SoundKit.deny && SoundKit.deny(); }catch(e){} return false; }
function displayTypesOf(d){ return archetypesOf(d).filter(a=> !TYPE_HIDDEN.has(a)); }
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
function skillTextVars(p, v, e){
  const vars = {}, T0 = TX, root = typeof window !== 'undefined' ? window : globalThis;
  root.TX = (k, o)=>{ if(o) Object.keys(o).forEach(x=>{ if(!(x in vars)) vars[x] = o[x]; }); return T0(k, o); };
  try{ skillText(p, v, e || {}); }catch(_){} finally{ root.TX = T0; }
  if(vars.n == null) vars.n = numOr(v, p.defaultValue != null ? p.defaultValue : 1);
  return vars;
}
function skillNewTagHTML(key){ const k = skillNewKey(); if(!k || k !== key) return '';
  try{ const st = skillRevealState(), f = (st.fresh || []).find(x=> x.k === k); if(f && !f.seen){ f.seen = true; skillRevealSave(st); } }catch(e){}
  return ` <span class="sk-new">${escapeHtml(TX('results.new'))}</span>`; }
function cheat2FightRecord(m){
  const f = cheat2Mem.fight || {}; let hash = ''; try{ hash = typeof currentCardDataHash === 'function' ? currentCardDataHash() : ''; }catch(e){}
  return {v: 1, seed: typeof currentMatchSeed === 'number' ? currentMatchSeed >>> 0 : null, build: cheat2Build(), cardsHash: hash,
    node: m && m.conquestNode ? m.conquestNode.mapId + ':' + m.conquestNode.nodeId : null, bm: (m && m.battleMode) || null, leader: (m && m.leaderDefId) || null,
    deck: f.deck || null, lv: f.lv || null, ms: m && m.cheat2Ms != null ? m.cheat2Ms : null, round: m ? m.round : null, winner: m ? m.winner : null,
    acts: m && Array.isArray(m.transcript) ? m.transcript.length : 0, flags: (m && m.cheat2Flags) || []};
}
function cheat2SoonReport(){ if(cheat2Mem.timer || typeof setTimeout !== 'function') return; cheat2Mem.timer = setTimeout(()=>{ cheat2Mem.timer = null; cheat2Report(); }, 20000); }
async function bwSwOff(){ bwSwStop = true; try{ for(const r of await navigator.serviceWorker.getRegistrations()){ if(r.active) r.active.postMessage('off'); await r.unregister(); } for(const n of await caches.keys()) if(n.startsWith('bw-')) await caches.delete(n); }catch(e){} }
function standardDeckOk(){ return deckTotal(loadStandardDeck())===DECK_SIZE; }
function easterEggOwned(id){ try{ return !!((myCardCopies[id]||[]).length || (myUnlockedCardIds && myUnlockedCardIds.has(id))); }catch(e){ return false; } }
function easterEggMaskDef(d){ return {id:'ee-mask', name:'???', icon:'🥚', cost:0, wait:0, attack:0, health:0, effects:{}, archetypes:[], species:[], rarity:d.rarity, flavor:'', locked:true}; }
function packIndexReset(){ packIdxCache = null; }
function packMapRange(t){ const p = PACK_SCHEDULE.find(x=> x.pack === t); return p ? [p.from, p.to] : [0, -1]; }
function rw3List(k){ return [...new Set([].concat((rw3State.r || {})[k] || [], (rw3State.f || {})[k] || []))]; }
function creatureRankText(d){
  const r = d && Number(d.creatureRank); if(!r || !CREATURE_RANK_TEXT[r]) return '';
  const fam = (d.archetypes || [])[0] || '';
  return (fam ? fam + ' — ' : '') + CREATURE_RANK_TEXT[r];
}
function conquestNodeLabel(mapId, nodeKey){
  const f = findConquestNode(mapId, nodeKey);
  const mi = mapNumberOf(mapId);
  return f ? `${skirmishCode(mapId, nodeKey)} · Map ${mi} · ${f.map.name} — ${f.node.name}` : `${mapId} / ${nodeKey}`;
}
function packViewSourceOf(d){
  const s = cardSourceOf(d), pt = basicPackTierOf(d);
  if(isBasicPackSource(s)) return pt ? Object.assign({}, s, {tier: pt}) : {kind:'unsorted', auto:true, packless:true};
  if(pt && s.kind === 'unsorted') return {kind:'pack', tier: pt, extra:true};
  return s;
}
function c18StarPathSection(){ return {key:'starpath', order:[9992,0,0,''], label:TX('ui.c18-pill-starpath'), tip:TX('ui.c18-sec-starpath-tip')}; }
function packTierName(t){ const id = Object.keys(PACK_TIER_POOL).find(k=> PACK_TIER_POOL[k] === t); const p = id && SHOP_PACKS_DEFAULT.find(x=> x.id === id); return p ? p.name : null; }
function cmpOrder(a,b){ for(let i=0;i<4;i++){ if(a[i]<b[i]) return -1; if(a[i]>b[i]) return 1; } return 0; }
function isHofVariant(d){ return !!(d && d.hallOfFame && (d.hallOfFame.variant==='classic' || d.hallOfFame.variant==='antique')); }
async function logTxn(entry){
  entry.at = nowIso();
  entry.source = entry.source || 'Codex';
  if(!dbHandle){ localTxns.unshift(entry); if(localTxns.length>300) localTxns.pop(); persistLocalTxns(); return; }
  try{ await dbHandle.collection('txns').add(entry); }catch(e){   }
}
function applyCloudNodeEdits(mapId, r){
  const localAt = (nodeEdits[mapId] && nodeEdits[mapId]._localAt) || 0, cloudAt = Date.parse(r.updated_at || '') || 0;
  if(localAt && localAt > cloudAt){ setTimeout(()=>{ if(cloudCardAdmin) publishNodeEdits(mapId); }, 4000); return; }
  if(r.deleted || !r.data || !r.data.edits) delete nodeEdits[mapId]; else nodeEdits[mapId] = migrateNodeEditSet(mapId, r.data.edits);
  persistNodeEdits();
  try{ applyNodeEdits(); if(document.getElementById('conquestCanvas') && !conquestLayoutEdit) renderPlay(); }catch(e){}
}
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
function animalSubtypeLabel(st){
  return ({ghost: TX('ui.subtype-ghost'), spirit: TX('ui.subtype-spirit'), elemental: TX('ui.subtype-elemental'), undead: TX('ui.subtype-undead'),
    construct: TX('ui.subtype-construct'), structure: TX('ui.subtype-structure'), fiend: TX('ui.subtype-fiend'), conjured: TX('ui.subtype-conjured'),
    plant: TX('ui.subtype-plant'), fungus: TX('ui.subtype-fungus'), mythic: TX('ui.subtype-mythic'), changeling: TX('ui.subtype-changeling'),
    were: TX('ui.subtype-were'), mutant: TX('ui.subtype-mutant'), glitch: TX('ui.subtype-glitch')})[st] || st;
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
function cardSeriesOf(d){
  if(!d) return '';
  if(d.series != null && d.series !== '') return /^\d+$/.test(String(d.series)) ? 'series' + d.series : String(d.series);
  if(isFactionPoolDef(d)) return 'factions';
  if(d.token || d.hero || d.test || d.cardType === 'materia' || isEasterEgg(d) || isUnattainable(d)) return '';
  return cardObtainMap(d) <= 40 ? 'series0' : '';
}
function cardSeriesChipHTML(d){ const k = cardSeriesOf(d); return k ? `<span class="cd-chip cd-series" title="${escapeAttr(TX('ui.packs4c-chip-tip'))}">${escapeHtml(cardSeriesLabel(k))}</span>` : ''; }
function cardKindLabel(k){ return k === 'baby' ? TX('ui.ui13-kind-baby') : k === 'faction' ? TX('ui.ui13-kind-faction') : TX('ui.ui13-kind-base'); }
function cxTab(key, em, label){ const on = codexSubTab === key, l = _t(label);
  return `<button class="btn small cx-tab ${on ? 'primary' : ''}" data-codextab="${key}" aria-label="${escapeAttr(l)}" title="${escapeAttr(l)}"${on ? ' aria-current="page"' : ''}>${em}${on ? ` <span>${escapeHtml(l)}</span>` : ''}</button>`; }
function setFxLevel(l){
  try{ localStorage.setItem(FX_KEY, l); }catch(e){}
  applyFxLevel();
  try{ if(typeof battleWeather !== 'undefined' && battleWeather && !shadersEnabled()){ battleWeather.destroy(); battleWeather = null; } }catch(e){}
  try{ if(typeof ShaderM !== 'undefined' && ShaderM && !shadersEnabled() && ShaderM.destroyAll) ShaderM.destroyAll(); }catch(e){}
}
function u4MarkSelect(sel){ if(sel && sel.options && sel.options.length) sel.classList.toggle('u4-set', sel.selectedIndex > 0); }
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
function ui18CardHasMystery(d, seenSet){ if(adminModeEnabled || !d) return false; const seen = seenSet || ui18SeenSkillKeys();
  return ui18CardSkillKeys(d).some(x=> !seen.has(x.key)); }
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
function cardBR(id, d){ try{ return Math.round(ratingWeightOf(d) * ratingLevelFactor(getCardLevel(id)) * 10) / 10; }catch(e){ return 0; } }
function cfDirLabel(dir){ return dir === 'asc' ? '↑ ' + TX('ui.tx-low-high') : '↓ ' + TX('ui.tx-high-low'); }
function raidGroundOf(m){
  const def = m && (m.raidDef || m.raidBoss) || {}; if(def.ground && MAP_BATTLEFIELD_CLASS[def.ground]) return def.ground;
  const id = String(def.id || '').split(':')[0]; if(RAID_GROUND[id]) return RAID_GROUND[id];
  const t = (id + ' ' + (def.name || '')).toLowerCase();
  return /sea|ocean|drown|orca|kraken|deep|tide|reef|whale/.test(t) ? 'mabyss' : /frost|ice|glaci|snow/.test(t) ? 'm6' : /cave|troll/.test(t) ? 'm4' : /fire|ember|magma|phoenix/.test(t) ? 'm11' : 'mabyss';
}
function liveArmorOf(c){ const m = matchState; try{ return m && m.engine && m.engine.armorNow && c ? m.engine.armorNow(c, m.players) : null; }catch(e){ return null; } }
function triggerSpent(t, live, trs){
  if(!live) return false;
  if(t.on === 'onSpawn' || t.on === 'onPlay' || t.on === 'onDiscard') return true;
  if(t.on === 'onReady') return (live.wait|0) <= 0;
  if(t.once){ const i = trs.filter(x=> x.on === t.on).indexOf(t); return !!(live.firedOnce && live.firedOnce['once:' + t.on + ':' + i]); }
  return false;
}
function en20RememberSpent(bopts){ try{ const lv = bopts && bopts.live; if(!lv || lv.uid == null) return false; const lc = currentCardByUidSafe(lv.uid); return !!((lc && lc.rememberSpent) || lv.rememberSpent); }catch(e){ return false; } }
function pips4Eng(m, f){ try{ const e = m.engine; return !(e && e.fieldActive) || !!f(e); }catch(err){ return true; } }
function cp1Prog(players, pid, c, k){ try{ const eng = matchState && matchState.engine; return eng && eng.pipProgress && players ? (eng.pipProgress(players, pid, c).find(x=> x.key === k) || null) : null; }catch(err){ return null; } }
function cp1Out(k, r){ const sd = (typeof skillDefOf === 'function' && skillDefOf(k)) || {}, skill = sd.label || k;
  return {on: r.on, inl: r.on || !r.left ? undefined : '\u2212' + r.left, tip: r.on ? TX('ui.countpip1-on', {skill}) : TX('ui.countpip1-tip', {skill, n: r.left, what: TX('ui.countpip1-w-' + k)})}; }
function bookPaginate(heights, cap, gap, brk){
  const pages = []; let cur = [], h = 0;
  heights.forEach((x, i)=>{
    const add = (cur.length ? gap : 0) + x;
    if(cur.length && ((brk && brk[i]) || h + add > cap)){ pages.push(cur); cur = []; h = 0; }
    h += (cur.length ? gap : 0) + x; cur.push(i);
  });
  if(cur.length) pages.push(cur);
  return pages;
}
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
function mapFocusSet(mapId){ try{ if(mpIsSub(mapId)) return new Set(); const n = mapNumberOf(mapId); return new Set(n == null ? [] : mapFocusKeys(n)); }catch(e){ return new Set(); } }
function mapTableSet(mapId){ try{ if(mpIsSub(mapId)) return new Set(); const n = mapNumberOf(mapId), c = mapFocusCfg && mapFocusCfg[n]; return new Set(n == null ? [] : (Array.isArray(c) ? c : MAP_FOCUS_SKILLS[n] || [])); }catch(e){ return new Set(); } }
function bookFirstMapHTML(e){
  if(!skillMapsShown || !adminModeEnabled || e.ch !== 'sk' || e.hint) return '';
  const n = skillFirstMaps()[e.key];
  return `<small class="bk-firstmap">🗺️ ${escapeHtml(n == null ? TX('ui.ui52-first-map-none') : TX('ui.pg-map-n', {n}))}</small>`;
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
function skillDetailsWire(root){
  root.addEventListener('click', ev=>{
    const chip = ev.target.closest('[data-bkopen]'), card = ev.target.closest('[data-sdcard]'), show = ev.target.closest('[data-bkskill]');
    if(ev.target.closest('[data-cxclose]')) cxSideClose();
    else if(chip) openSkillDetails(chip.dataset.bkopen);
    else if(card){ bwSheetClose(); openCardDetail(card.dataset.sdcard, {generic:true}); }
    else if(show){ bwSheetClose(); cxSideClose(true); codexShowCardsWithSkill(show.dataset.bkskill); }
  });
}
function bookTurn(dir){
  const S = codexBookState, book = document.getElementById('bkBook'); if(!S || !book || !S.pages) return;
  if(dir === 'first' || dir === 'last'){ bookGo(dir === 'first' ? 0 : S.pages.length - 1); return; }
  dir = +dir; const next = skillBookPage + dir * S.L.pages; if(next < 0 || next >= S.pages.length) return;
  codexLeafTurn(book, dir, ()=>{ skillBookPage = next; bookDraw(); });
}
function renderDeletedTab(body){
  const entries = Object.values(liveTombstones).filter(t=>t.deletedSnapshot).sort((a,b)=> (b.deletedAt||'').localeCompare(a.deletedAt||''));
  body.innerHTML = `
    <div class="panel"><h2>🗑 Deleted</h2><p class="panel-sub">Any card removed from the live roster — restoring puts it back exactly as it was the moment it was deleted, whether it started life as a roster card or a custom one.</p>
      ${entries.length? `<div class="grid-view">${entries.map(t=>deletedTileHTML(t)).join('')}</div>` : '<div class="empty-hint">Nothing deleted yet.</div>'}
    </div>`;
  body.querySelectorAll('[data-restore]').forEach(btn=> btn.addEventListener('click', async ()=>{
    btn.disabled = true; btn.textContent = 'Restoring…';
    await restoreCard(btn.getAttribute('data-restore'));
    renderCodex();
  }));
}
function resolveLazyOrigin(o){
  if(!o || o.lazyFrom == null || o.x != null) return o;
  const el = boardCardEl(o.lazyFrom), r = el && el.getBoundingClientRect(); if(!r || !r.width) return null;
  return Object.assign({}, o, {x: r.left + r.width/2, y: r.top + r.height/2});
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
function cardMapListsOf(c){
  const id = c.derivedFrom || c.id, out = [];
  try{ const picked = (loc)=>{ const e = ui37Picks && ui37Picks[loc]; return e ? ui37Ent(loc) : null; };
    const inMain = (loc, list)=>{ const p = picked(loc); return p ? p.yes.includes(id) && !p.no.includes(id) : list.includes(id); };
    Object.keys((MAP_POOLS_BASE || {}).maps || {}).concat(Object.keys(mapPoolEdits || {})).filter((t, i, a)=> a.indexOf(t) === i).forEach(top=>{
      const e = mpEntry(top), add = (loc, kind)=>{ if(packListSkipped(mpMapById(loc))) return; const n = mapUnlockNumberOf(loc); if(n != null) out.push({loc, kind, n}); };
      if(inMain(top, e.cards)) add(top, ''); if(e.special.includes(id)) add(top, 'special'); Object.keys(e.submaps).forEach(sm=>{ if(inMain(sm, e.submaps[sm])) add(sm, 'side'); }); });
  }catch(e){ return []; }
  return out.sort((a, b)=> a.n - b.n || (a.kind > b.kind ? 1 : -1));
}
function cardOtherMapsHTML(list){
  return list.map(o=>{ const m = mpMapById(o.loc); if(!m) return '';
    return `<button type="button" class="btn small ghost ui52-first-map is-also" data-ui52-map="${escapeAttr(m.id)}" title="${escapeAttr(TX('ui.maplist1-also-tip'))}">${escapeHtml(TX('ui.pg-map-n', {n: o.n}))} · ${escapeHtml((m.icon ? m.icon + ' ' : '') + m.name)}${o.kind ? ' (' + escapeHtml(TX(o.kind === 'side' ? 'ui.maplist1-side' : 'ui.maplist1-special')) + ')' : ''}</button>`; }).join('');
}
function rewardCountSpan(n){
  return `<span class="reward-count" data-target="${n}">+${n}</span>`;
}
function achvRewardKinds(def){ return Object.keys(def.reward).concat(ui36AchvCardCount(def) ? ['cards'] : [], cos2AchvChipsHTML(def.id) ? ['cosmetics'] : []); }
function achvRewardName(kind){ return kind === 'cards' || kind === 'cosmetics' ? TX('ui.achv2-' + kind) : _t((CURRENCY_META[kind] || {}).label || kind); }
async function cloudSignOut(){
  try{ await Promise.race([Promise.all([cloudPushCurrencies(), cloudPushCardLevels(), cloudPushDecks(true)]), new Promise(res=> setTimeout(res, 3000))]); }catch(e){}
  if(sbClient){ try{ await sbClient.auth.signOut({scope:'local'}); }catch(e){} }
  try{ Object.keys(localStorage).filter(k=> /^sb-.*-auth-token/.test(k)).forEach(k=> localStorage.removeItem(k)); }catch(e){}
  resetCloudIdentity();
  refreshAuthGateUI();
}
function walletMine(cur, uid, load){
  const rec = walletRec(uid); if(!rec || rec.no) return false;
  if(load){ let t = null; try{ t = localStorage.getItem(WALLET_TEXT_KEY); }catch(e){} if(!t || rec.t !== t) return false; }
  const at = walletAt(cur.updated_at), k = at && [{at: rec.at, w: rec.b}].concat(rec.s).find(x=> walletAt(x.at) === at);
  return !!k && walletSame(k.w, cur);
}
function walletKnow(cur, uid){ const rec = walletRec(uid); walletSeenAt = Date.now(); walletPut({uid, at: cur.updated_at, b: walletRow(cur), s: rec && walletAt(rec.at) === walletAt(cur.updated_at) ? rec.s : [], g: rec ? walletLeft(rec.g, rec.b, cur) : null, t: rec ? rec.t : null}); }
function cloudShardsColumnMissing(error){ return !!error && (/raid_shards/i.test(error.message || '') || error.code === 'PGRST204' || error.code === '42703'); }
async function sync2ReadBeforeSpend(ids){
  try{ if(!(sbClient && isSignedIn() && cloudSyncSettled() && cloudCopiesColumn !== false && copyModelReady && ids && ids.length)) return;
    const read = sync2BeforePush(ids).catch(()=> false); let late = true;
    await Promise.race([read.then(()=>{ late = false; }), new Promise(r=> setTimeout(r, SYNC2_SPEND_WAIT_MS))]);
    if(late) read.then(ok=>{ if(ok && typeof cloudPushCardLevels === 'function') cloudPushCardLevels(); }); }catch(e){}
}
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
function userHasPasswordIdentity(){
  try{ const u = cloudSessionUser; return !!(u && (u.identities||[]).some(i=>i.provider==='email')); }catch(e){ return true; }
}
function openAuthGateModal(reason, opts){
  const overlay = document.getElementById('authGateOverlay');
  if(!overlay) { if(authGatePendingAction){ const fn=authGatePendingAction; authGatePendingAction=null; fn(); } return; }
  overlay.innerHTML = authGateModalHTML(reason, opts);
  overlay.hidden = false;
  wireAuthGateModal();
}
function staminaReady(where){ const P = STAMINA_PLACES[where]; if(!P || placeStamina(where) >= P.costs.length || staminaLockedBy(where)) return false; return staminaAffordable(staminaCost(where)); }
function wireStamina(root, rerender){ root.querySelectorAll('[data-stamina-buy]').forEach(b=> b.onclick = ()=>{ const where = b.dataset.staminaBuy, from = energyMax(), r = buyStamina(where);
  if(r === 'ok'){ showToast(TX('toast.max-energy-is-now', {energyMax: energyMax()}), 'ok'); if(where !== 'forge') try{ SoundKit.unlockChime && SoundKit.unlockChime(); }catch(e){} try{ refreshEnergyHud(); }catch(e){} rerender();
    if(where === 'forge') energyForgeCelebrate(from, energyMax()); }
  else if(r === 'cost'){ showToast(TX('toast.not-enough-to-raise-it-yet'), 'warn'); denyShake(b); } }); }
function energyForgeCelebrate(from, to){
  const panel = document.querySelector('#forgeUpgradesTab .stamina-panel') || document.querySelector('#view-forge .stamina-panel');
  const calm = reducedMotion() || !fxAtLeast('med') || !hasGsap();
  const sound = (n, ...a)=>{ try{ if(typeof SoundKit[n] === 'function') SoundKit[n](...a); }catch(e){} };
  if(!panel || !window.FX || !FX.D || !FX.D.energyForge){ sound('unlockChime'); return Promise.resolve(); }
  const hud = ['energyPill', 'energyPillPlay'].map(k=> document.getElementById(k)).find(e=> e && e.offsetParent) || null;
  const play = ()=>{ try{ return FX.D.energyForge(panel, {from, to, max: STAMINA_PLACES.tavern.to, calm, hud, sound, label: TX('ui.nf-energy-forged', {n: to})}) || Promise.resolve(); }catch(e){ sound('unlockChime'); return Promise.resolve(); } };
  if(calm || typeof forgeCentreStage !== 'function') return play();
  return forgeCentreStage(play, {el: panel, hold: 450});
}
function buyEnergyUpgrade(){
  if(!energyUpgradesReady()) return 'none';
  const c = energyUpgradeCost(); if((myCurrencies.gold||0) < c) return 'cost';
  myCurrencies.gold -= c; saveCurrencies();
  try{ localStorage.setItem(ENERGY_UPGRADES_KEY, String(energyUpgradesBought() + 1)); }catch(e){}
  return 'ok';
}
function energyNextStepText(){ const w = STAMINA_ORDER.find(x=> placeStamina(x) < STAMINA_PLACES[x].costs.length); if(!w) return 'Max Energy 60: more will come later.';
  const P = STAMINA_PLACES[w]; return `The ${P.label} raises max Energy from ${P.from} to ${P.to}.`; }
function energyCapsules(){ try{ return Number(localStorage.getItem(ENERGY_CAPSULE_KEY)) || 0; }catch(e){ return 0; } }
function msUntilNextRaidPointTick(){
  const RM = raidTicketModel(); if(!RM) return null; settleRaidPoints();
  return RM.nextTicketIn(raidTicketBox(), Date.now(), {cap: RAID_POINTS_MAX, regenMs: RAID_POINTS_REGEN_MS});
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
function saveHatchlings(){ try{ localStorage.setItem('bramblewood_hatchlings_v1', JSON.stringify([...hatchlingIds()])); }catch(e){} try{ invalidateCardDefs(); }catch(e){} }
function saveUnlockedCardIds(skipCloudPush){ try{ localStorage.setItem('bramblewood_arena_unlocked', JSON.stringify(Array.from(myUnlockedCardIds))); }catch(e){} if(!skipCloudPush) cloudPushCardLevels(); }
function leaderRuleScript(haveAny){ return {lines:[{who:'traveller', text:LEADER_RULE_TEXT},
  {who:'traveller', text: haveAny ? TX('tutorial.you-have-one-already-tap-it') : TX('tutorial.you-don-t-have-one-yet')}]}; }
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
function pl1LeaderLessonWaitSave(id){ try{ if(id) localStorage.setItem(PL1_LEADER_LESSON_KEY, id); else localStorage.removeItem(PL1_LEADER_LESSON_KEY); }catch(e){} }
function saveLockedReceivedCardIds(){ try{ localStorage.setItem('bramblewood_arena_locked_received', JSON.stringify(Array.from(myLockedReceivedCardIds))); }catch(e){} }
function ownsShiny(id){ return (myCardCopies[id]||[]).some(c=> c && c.shiny); }
function copyByUid(id, uid){ const i = copyIndexByUid(id, uid); return i >= 0 ? myCardCopies[id][i] : null; }
function deckCopyEntries(id, n){
  copyModelOn(); copyModelSync(id); const a = myCardCopies[id] || [], o = copyOrder(id), out = [], gemOf = c=>{ try{ return socketGemOfCopy(id, c); }catch(e){ return null; } };
  let picks = []; try{ picks = typeof deckCopyPicks === 'function' ? deckCopyPicks(id) : []; }catch(e){ picks = []; }
  if(picks.length){ deckCopyUidsFor(id, n).forEach(u=>{ const c = a.find(x=> x && x.uid === u); out.push(c ? {L: copyLevel(id, c), gem: gemOf(c)} : {L: copyBaseLevelOf(id), gem: null}); }); }
  else for(let k = 0; k < n && k < o.length; k++) out.push({L: copyLevel(id, a[o[k]]), gem: gemOf(a[o[k]])});
  while(out.length < n) out.push({L: copyBaseLevelOf(id), gem: null});
  return out.map((x, i)=> [x, i]).sort((x, y)=> y[0].L - x[0].L || x[1] - y[1]).map(x=> x[0]);
}
function copiesBeyondCap(owned, cap){ return Math.max(0, (owned | 0) - Math.max(1, cap | 0)); }
function copyFinishClass(d, copy){
  const p3 = p3WornFinish(d, copy); if(p3) return p3;
  if(!copy || !copy.foil) return '';
  return copy.finish && copy.finish !== 'auto' ? 'is-holo holo-' + copy.finish + (copy.finish === 'cosmos' ? ' holo-starlight' : '') : holoClass(d);
}
function copyTreatmentBonus(d, copy){
  let b = 0; copy = copy || {};
  if(copy.foil){ const f = copy.finish && copy.finish !== 'auto' ? copy.finish : ((holoClass(d).match(/holo-(\w+)/) || [])[1] || 'rainbow'); b += FINISH_BONUS[f] || 1; }
  if(copy.shiny) b += 1;
  if(copy.skin) b += 1;
  if(d && d.artExtended) b += 1;
  return b;
}
function disenchantValue(d, copy){ const base = DISENCHANT_DUST[cardRarityTier(d)] || DISENCHANT_DUST.common; return Math.max(1, Math.round(base * (1 + copyTreatmentBonus(d, copy)))); }
function disenchantableCopies(id, keepUid){
  const d = getCardDefs()[id], copies = myCardCopies[id] || [];
  if(!d || copies.length < 2 || !canDisenchantCard(d)) return [];
  if(myCardPrestige[id]) return [];
  const extra = copiesBeyondCap(copies.length, maxCopiesForRarity(d.rarity)); if(!extra) return [];
  if(!copyModelOn()){ const keepIdx = Math.max(0, copies.findIndex(c=> c && (c.shiny || c.foil))); return copies.map((c, i)=> i).filter(i=> i !== keepIdx && !(copies[i].shiny || copies[i].foil || copies[i].skin)).slice(0, extra); }
  copyModelSync(id);
  return copySpareIdx(id, keepUid ? copyIndexByUid(id, keepUid) : -1).slice(0, extra);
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
function testRulesStored(){ try{ return JSON.parse(localStorage.getItem('bramblewood_test_rules_v1') || '{}') || {}; }catch(e){ return {}; } }
function setTestRule(k, on){
  const s = testRulesStored(); s[k] = !!on; try{ localStorage.setItem('bramblewood_test_rules_v1', JSON.stringify(s)); }catch(e){}
  syncTestRules();
  try{ const r = TEST_RULE_DEFS.find(x=> x.key === k); showToast(`${r ? r.icon + ' ' + r.name : k} (test) ${testRuleOn(k) ? 'on' : 'off'}.`, 'ok'); }catch(e){}
  try{ if(typeof matchState !== 'undefined' && matchState && typeof renderHUD === 'function') renderHUD(); }catch(e){}
}
function isBaseLevelCapped(d){ if(!d || d.hero || d.token) return false; const r = d.rarity || ''; return r === 'starter' || !!d.basic || !!d.tutorial || cardSourceOf(d).kind === 'base'; }
function forgeSetCopyLevel(defId, uid, L){
  if(copyModelOn()){ if(!(myCardCopies[defId] || []).length) materializeCopies(defId, 1); if(setCopyLevel(defId, uid, L)) return true; }
  myCardLevels[defId] = L; saveCardLevels(); return true;
}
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
function addCastleDuplicate(id, n){ const d = loadJSONKey(CASTLE_DUPS_KEY); d[id] = ((d[id])|0) + (n||1); try{ localStorage.setItem(CASTLE_DUPS_KEY, JSON.stringify(d)); }catch(e){} }
function castleCreditOf(id){ const c = castleCreditMigrate()[id] || {}; return {blossoms: c.blossoms|0, dust: c.dust|0, gold: c.gold|0}; }
function fuseAllDuplicates(){
  const out = {count:0, cards:0, dust:0};
  if(!copyModelOn()) return out;
  Object.keys(myCardCopies||{}).forEach(id=>{ const d = getCardDefs()[id]; if(!d || d.token) return; copyModelSync(id); let n = fuseAllCountFor(id, maxCopiesForRarity(d.rarity)), fed = 0;
    const uid = (myCardCopies[id][bestCopyIdx(id)] || {}).uid;
    while(n-- > 0){ const v = feedDuplicate(id, uid); if(!v) break; fed++; out.dust += v.dust; }
    if(fed){ out.count += fed; out.cards++; } });
  return out;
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
function restoreMainDeck(){ if(mainDeckId && activeDeckId !== mainDeckId && myDecks.find(d=> d.id===mainDeckId)) switchActiveDeck(mainDeckId); }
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
function heroPointsForLevel(L){ return (L-1) + 3*Math.floor(L/10); }
function saveMateria(){ try{ localStorage.setItem('bramblewood_materia_v1', JSON.stringify(myMateria)); }catch(e){} }
function socketExtraOf(d){ const v = d && d.effects && d.effects.socket; return v === true ? 1 : Math.max(0, Math.round(Number(v) || 0)); }
function socketCost(d, what){ const t = ((typeof UPGRADE_COSTS !== 'undefined' && UPGRADE_COSTS.materiaSocket) || {})[socketRankOf(d)], c = t && t[what];
  return {dust: c ? Math.max(0, c.dust|0) : 0, gold: c ? Math.max(0, c.gold|0) : 0}; }
function copyRefineRank(c){
  if(!c || !c.foil) return 0;
  const i = REFINE_LADDER.findIndex(r=> r.key === (c.finish || 'auto'));
  return i < 0 ? 1 : i;
}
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
function mainDeckLevel(counts, leaderId){
  if(copyModelOn()){ const defs = getCardDefs(); let t = 0;
    Object.keys(counts||{}).forEach(id=>{ const n = counts[id]|0, d = defs[String(id).split('~')[0]]; if(n <= 0 || !d) return; const w = ratingWeightOf(d);
      const ls = (myCardCopies[id]||[]).length ? deckCopyLevels(id, n) : null; for(let k = 0; k < n; k++) t += w * ratingLevelFactor(ls ? ls[k] : getCardLevel(id)); });
    if(leaderId && defs[leaderId]) t += 2 * ratingWeightOf(defs[leaderId]) * ratingLevelFactor(getCardLevel(leaderId));
    return Math.max(0, Math.round(t)); }
  return deckLevelFrom(counts, id=> getCardLevel(id), leaderId ? [leaderId] : []);
}
function liveKnownDeck(deck){ const defs = getCardDefs(), out = {}; Object.keys(deck || {}).forEach(id=>{ const n = Math.min(DECK_SIZE, Math.floor(Number(deck[id]) || 0)); if(Object.prototype.hasOwnProperty.call(defs, id) && n > 0) out[id] = n; }); return out; }
function liveCopyOkOrWarn(counts){ const t = liveCopyProblemText(counts); if(t) showToast(t, 'warn'); return !t; }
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
async function liveDispute(m){
  if(matchState !== m || m.over || m.liveReported) return;
  const d = await liveDisputeSend(m);
  if(matchState !== m) return;
  showToast(d && d.status === 'done' && !d.winner_id ? TX('toast.secrev3-disputed') : TX('dialog.your-opponent-left-the-match'), 'warn');
  cleanupLiveMatch(); matchState = null; renderPlay();
}
function saveAsyncRun(r){ try{ if(r) localStorage.setItem(ASYNC_RUN_KEY, JSON.stringify(r)); else localStorage.removeItem(ASYNC_RUN_KEY); }catch(e){} }
function pzCall(fn, ...a){ return ensureGroup('puzzle').then(()=> window[fn] && window[fn](...a)).catch(e=> console.error('[puzzle]', e)); }
function sf1Merge(row, last, k, ours){
  const here = progressSnapshot(), gems = ['bramblewood_card_sockets_v1', 'bramblewood_materia_v1'], pr = v=> typeof v === 'string' ? sf1Print(v) : '', stuck = {}, gone = ours && !!last && !last.k; let got = false;
  PROGRESS_KEYS.forEach(n=>{ if(PROGRESS_MERGE_KEYS[n] || n === gems[1]) return;
    const u = n === gems[0] ? gems : [n], H = u.map(x=> pr(here[x])).join(), R = u.map(x=> pr(row[x])).join(), K = k && u.every(x=> x in k) ? u.map(x=> k[x]).join() : null, none = u.map(()=> '').join();
    const quests = n === 'bramblewood_quests_v1' && H && R && H !== R;
    if(quests && last && (K === null || (H !== K && R !== K))){ try{ const q = questsJoin(here[n], row[n]); if(q !== here[n]){ localStorage.setItem(n, q); got = true; } }catch(e){} return; }
    if(H === R || (quests && !last ? false : K !== null ? H !== K && (R === K || ours) : H === none ? gone : ours || R === none)) return;
    u.forEach(x=>{ try{ if(typeof row[x] === 'string') localStorage.setItem(x, row[x]); else localStorage.removeItem(x); got = true; expeditionSaveChanged(x); }catch(e){ stuck[x] = pr(here[x]); } }); });
  return {stuck, got};
}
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
function speakerFor(who){
  if(DIALOGUE_SPEAKERS[who]) return DIALOGUE_SPEAKERS[who];
  const defs = getCardDefs(), w = String(who||'').trim(), lw = w.toLowerCase();
  const id = defs[w] ? w : defs[lw] ? lw : Object.keys(defs).find(k=> (defs[k].name||'').toLowerCase() === lw);
  return id ? {name: defs[id].name, card: id, icon: defs[id].icon || '💬'} : {name: w || '…', icon:'💬'};
}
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
function unlockFeature(key){ const u = loadUnlocks() || {unlocked:{}}; u.unlocked[key] = true; saveUnlocks(u); try{ nav3Sync(); }catch(e){} }
function decorGateNote(map, key, fallback){
  if(!decorEditing()) return '';
  const a0 = decorAfter(map.id, key, fallback), a = Array.isArray(a0) ? a0[a0.length - 1] : a0, n = a && map.nodes.find(x=> x.key === a);
  return n ? ` · appears after ${skirmishCode(map.id, a) || a} ${n.name}` : ' · always there';
}
function mapSkullHTML(){
  return `<span class="map-skull" style="left:31%; top:46%;" aria-hidden="true"><svg viewBox="0 0 40 28" width="40" height="28"><ellipse cx="20" cy="25" rx="16" ry="2.6" fill="rgba(70,45,20,.3)"/><path d="M9 14 C4 12 3 7 5 3 M31 14 C36 12 37 7 35 3" stroke="#efe6d0" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M9 15 C9 8 31 8 31 15 C31 20 27 22 24 22 L16 22 C13 22 9 20 9 15Z" fill="#f6efdd"/><path d="M9 15 C9 11 14 9 20 9 C14 11 12 14 13 19 C10 18 9 17 9 15Z" fill="#fffaf0" opacity=".7"/><ellipse cx="15" cy="15.5" rx="2.4" ry="2.8" fill="#5b4630"/><ellipse cx="25" cy="15.5" rx="2.4" ry="2.8" fill="#5b4630"/><path d="M20 18 L18.8 20.4 L21.2 20.4Z" fill="#5b4630"/><path d="M16.5 22 V24 M20 22 V24.4 M23.5 22 V24" stroke="#d9cdb0" stroke-width="1.2"/></svg></span>`;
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
function mapCaveHTML(){
  const m2 = CONQUEST_MAPS.find(m=> m.id==='m2'), gate = firstFightKey(m2);
  if(!decorShown('m2', '~cave', gate)) return '';
  const n = Number(loadDialogueFlags()['cave_m2_talks']||0), done = n >= CAVE_M2_LINES.length;
  const p = decorPos('m2', '~cave', {x:22, y:30}), gated = !decorRevealed('m2', '~cave', gate);
  return `<button type="button" class="map-cave ${done ? 'is-done' : 'is-new'} ${gated ? 'is-gated' : ''}" id="mapCave" data-lkey="~cave" style="left:${p.x}%; top:${p.y}%;" title="${escapeAttr('A small cave' + (m2 ? decorGateNote(m2, '~cave', gate) : ''))}" aria-label="A small cave">
    ${waySpriteHTML(done ? 'dweller' : 'cave', '🕳️')}${n ? '' : '<span class="map-spot-new">!</span>'}</button>`;
}
function msToLocalMidnight(){ const n = new Date(), m = new Date(n); m.setHours(24, 0, 0, 0); return m - n; }
function saveWandererState(w){ try{ localStorage.setItem(WANDERER_KEY, JSON.stringify(w)); }catch(e){} }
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
function skirmishCastle(node){
  const cid = nodeCastleId(node), lvl = cid ? nodeCastleLevel(node) : 0;
  const base = (cid && castleLeveled(CHARACTER_DEFS[cid], lvl)) || CHARACTER_DEFS.castle || {health:30};
  const baseHp = Number(base.health) || 30;
  let hp = Number(node.hqHp) > 0 ? Math.min(baseHp, Math.round(Number(node.hqHp))) : baseHp;
  const early = baseBrambleHp(node); if(early != null) hp = Math.min(hp, early);
  const ov = shieldOverrideOf(node), rule = brambleHp(ruleShieldOf(node)); hp = brambleHp(hp);
  { const bo = Math.round(Number(node.brambleHealth)); if(bo > 0) hp = Math.min(999, bo); }
  const layers = (ov ? ov.map(brambleHp) : null) || (rule > 0 ? [rule] : []), shield = layers.reduce((a, b)=> a + b, 0);
  const character = cid ? Object.assign({}, base, {health:hp, level:lvl}, (typeof cpuBramblePassive === 'function' && cpuBramblePassive(node, cid)) ? {effects:{}, cpuPassive:true} : {})   : {id:'conquest-enemy', name:node.name, health:hp, effects:{}};
  return {character, hp, shield, total: hp + shield, layers, rule, overridden: !!ov};
}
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
function mapIdOfNode(node){ if(!node) return null; const m = CONQUEST_MAPS.find(mp=> (mp.nodes||[]).includes(node)); return m ? m.id : null; }
function bumpFightSerial(){ try{ localStorage.setItem(FIGHT_SERIAL_KEY, String(fightSerial() + 1)); }catch(e){} }
function fieldRowHidden(key){ return fieldRowState(key) === 'unknown' && !(typeof adminModeEnabled !== 'undefined' && adminModeEnabled); }
function slipPctOf(v){ return Math.min(100, v === true ? 50 : (Number(v) > 0 ? Number(v) : (v ? 50 : 0))); }
function tf20RowN(k, v){ const d = TF20_N[k][1], n = v === true ? d : Math.round(Number(v)) || d; return k === 'stalactites' || k === 'timberfall' ? Math.min(100, n) : Math.max(1, Math.min(5, n)); }
function weatherGradeOf(id, r){ r = r || {}; if(id === 'heatwave') return Math.max(1, Math.min(3, Number(r.heatLevel) || 1)); if(id === 'frozen') return Math.max(1, Number(r.frostCount) || 1, Number(r.frostWait) || 1); if(id === 'fog') return Number(r.fogOdds) >= 50 ? 2 : 1; return 1; }
function fieldAsActive(key){ try{ const r = key && matchState && matchFieldRules(matchState), id = r && r[key + 'As']; return (id && FIELD_AS[id]) || null; }catch(e){ return null; } }
function boonDefOf(id){ try{ return (typeof SELFISH_BOONS !== 'undefined' && SELFISH_BOONS[id]) || null; }catch(e){ return null; } }
function fieldRowsListHTML(rows){
  return rows.map(row=>{ const st = fieldRowState(row.key);
    if(fieldRowHidden(row.key)) return `<li class="fcr is-unknown" aria-label="${escapeAttr(row.name + ': not seen yet')}"${row.tip ? ` title="${escapeAttr(row.tip)}"` : ''}><span class="fcr-h">${row.icon} ${escapeHtml(row.name)}</span><span class="fcr-q" title="${escapeAttr(fieldRowQTip(row))}">?</span></li>`;
    return `<li class="fcr ${st==='new' ? 'is-new' : ''}"${row.tip ? ` title="${escapeAttr(row.tip)}"` : ''}><span class="fcr-h">${row.icon} ${escapeHtml(row.name)}${st==='new' ? ' <b class="fcr-new">New!</b>' : ''}</span><span class="fcr-t">${keywordizeHTML(escapeHtml(row.text))}</span></li>`; }).join('');
}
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
function gainTableAt(pts, L){ L = Number(L) || 0; if(L <= pts[0][1]) return 0;
  for(let i = 1; i < pts.length; i++) if(L <= pts[i][1]) return pts[i-1][0] + (L - pts[i-1][1]) / (pts[i][1] - pts[i-1][1]) * (pts[i][0] - pts[i-1][0]);
  return pts[pts.length - 1][0]; }
function referenceFightSetup(mapId, node, opts){
  opts = opts || {};
  if(node && !mapOfNode(node) && mapId) NODE_MAP_HINT.set(node, mapId);
  const ref = referenceDeckFor(mapId, node);
  if(opts.refSet && opts.refSet !== 'map' && !opts.deck){ const rs = refSetFor(opts.refSet, mapId, node); if(rs){ ref.stage = 'ref:' + rs.set; ref.deck = rs.deck; ref.parts = rs.parts; ref.level = rs.level; ref.leader = rs.leader; } }
  if(opts.deck){ ref.stage = 'trial'; ref.deck = opts.deck; } if(opts.level != null){ ref.level = opts.level; delete ref.parts; }
  if(opts.noLeader) ref.leader = null; else if(opts.leader) ref.leader = opts.leader;
  const savedOverlay = matchDefsOverlay, savedGrant = matchLeaderGrantMap;
  try{
    matchDefsOverlay = {};
    const enemyDeck = levelledEnemyDeck(node, node.deck || {}), grantMap = prepareLeaderGrants(node);
    matchLeaderGrantMap = grantMap;
    const setup = {2: {hq: {}}}; applySkirmishSetup(setup, node);
    const overlay = matchDefsOverlay, base = referenceBaseDefs(), mine = ref.parts ? refPartsDeck(ref.parts, base, overlay) : referencePlayerDeck(ref.deck, ref.level, base, overlay);
    const defs = Object.assign(eng52AtBaseLevel(base), overlay);
    const missing = [...new Set(Object.keys(enemyDeck).concat(Object.keys(mine)).filter(id=> !defs[id]))];
    if(missing.length){ const e = new Error('unknown cards: ' + missing.join(', ')); e.unknownCards = missing; throw e; }
    return {mapId, node, ref, defs, mine, enemyDeck, setup: setup[2], seed0: opts.seed0 || 9100, rules: fightRules(mapId, node), cpu: cpuAiLevelForNode(mapId, node),
      mode: node.battleMode || CONQUEST_DEFAULT_MODE, sc: skirmishCastle(node), myCastle: earlyHomeBramble(node, brambleChar(CHARACTER_DEFS.castle || {id:'castle', health:30}))};
  } finally { matchDefsOverlay = savedOverlay; matchLeaderGrantMap = savedGrant; invalidateCardDefs(); }
}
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
async function saveArtReview(defId, rejected, reason){
  const raw = rawCardDef(defId); if(!raw) return false;
  applyArtReview(raw, rejected, reason);
  try{ if(typeof editingCard !== 'undefined' && editingCard && editingCard.id === defId) applyArtReview(editingCard, rejected, reason, raw.artReview && raw.artReview.at); }catch(e){}
  await saveCard(raw);
  try{ showToast(TX('ui.ed-art-saved', {name: raw.name || defId}), 'ok'); }catch(e){}
  return true;
}
function edSetStackCount(stackEl, depth, badge){
  if(!stackEl) return; const ps = stackEl.classList.contains('pool-stack') ? stackEl : stackEl.querySelector('.pool-stack'); if(!ps) return;
  const d = Math.max(1, Math.min(3, depth|0)); ps.classList.remove('depth-1', 'depth-2', 'depth-3'); ps.classList.add('depth-' + d);
  let b = ps.querySelector(':scope > .ps-count');
  if(badge){ if(!b){ b = document.createElement('b'); b.className = 'ps-count'; ps.appendChild(b); } b.textContent = badge; } else if(b) b.remove();
}
function noteMatchResultDecided(m){
  if(!m) return true; if(m.resultDecided) return !m.rewardDuplicate;
  const uid = matchUidOf(m), was = matchAlreadyResolved(uid);
  m.resultDecided = true; m.resultDecidedAt = Date.now(); m.rewardDuplicate = was;
  if(!was){ try{ const a = resolvedMatchIds().filter(x=> x !== uid); a.push(uid); localStorage.setItem(RESOLVED_MATCH_KEY, JSON.stringify(a.slice(-60))); }catch(e){} }
  try{ const snap = JSON.parse(localStorage.getItem(RESUME_KEY) || 'null'); if(snap && (!snap.matchUid || snap.matchUid === uid)) clearResumeSnapshot(); }catch(e){}
  if(m.mode === 'async') try{ clearAsyncMatchState(); }catch(e){}
  return !was;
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
function xpBarSpec(from, to){
  from = Math.max(0, from || 0); to = Math.max(from, to || 0);
  const a = levelFromXp(from), b = levelFromXp(to), segs = [], labels = {}, ups = {};
  let start = a.into / a.need;
  for(let L = a.level; L < b.level && segs.length < 30; L++){ segs.push({level:L, from:start, to:1, up:L + 1}); start = 0; }
  segs.push({level:b.level, from:start, to:b.into / b.need});
  segs.forEach(sg=>{ labels[sg.level] = TX('results.xp-level', {n: sg.level}); if(sg.up){ labels[sg.up] = TX('results.xp-level', {n: sg.up}); ups[sg.up] = TX('results.xp-level-up', {n: sg.up}); } });
  return {from, to, segs, labels, ups, gainText: to > from ? TX('results.xp-gain', {n: Math.round(to - from)}) : '', aria: TX('results.xp-aria', {n: b.level, into: Math.round(b.into), need: b.need})};
}
function xpBarReady(){ return !!(window.FX && window.FX.F && typeof window.FX.F.xpBarHTML === 'function' && typeof window.FX.F.xpBarFill === 'function'); }
function resultsShowXpBar(m){ return !!(m && m.over && m.winner === 1 && m.xpBefore != null && m.mode !== 'pc' && m.mode !== 'tutorial' && m.mode !== 'sandbox' && !m.fxLib && xpBarReady()); }
function res3XpScreenReady(){
  if(typeof matchState !== 'undefined' && matchState) return false;
  if(typeof currentTab === 'undefined' || !currentTab || document.visibilityState === 'hidden') return false;
  if(currentTab === 'play' && playSubTab === 'conquest'){ const cv = document.getElementById('conquestCanvas'); return !!(cv && cv.offsetParent); }
  return true;
}
function pl2SaveXpPending(){ try{ if(pl1XpPending) localStorage.setItem(PL2_XP_KEY, JSON.stringify(pl1XpPending)); else localStorage.removeItem(PL2_XP_KEY); }catch(e){} }
function pl1NoteXpForMap(m){
  try{ if(!m || !pl1XpOnMap(m) || m.winner !== 1 || m.xpBefore == null || m.rewardDuplicate || !resultsShowXpBar(Object.assign({}, m, {over:true}))) return;
    const now = loadXp().xp; if(!(now > m.xpBefore) && !pl1XpPending) return;
    pl1XpPending = {from: pl1XpPending ? Math.min(pl1XpPending.from, m.xpBefore) : m.xpBefore, at: Date.now()}; pl2SaveXpPending();
    pl1XpOnMapSoon(); }catch(e){}
}
function pl2SaveMoments(l){ try{ if(l.length) localStorage.setItem(PL2_MOMENTS_KEY, JSON.stringify(l.slice(-30))); else localStorage.removeItem(PL2_MOMENTS_KEY); }catch(e){} }
function pl2TakeMapMoments(mapId){ const l = pl2LoadMoments(), mine = l.filter(x=> x.map === mapId); if(mine.length) pl2SaveMoments(l.filter(x=> x.map !== mapId)); return mine; }
function flushErrandToasts(){
  const list = Object.values(errandToastPending); errandToastPending = {};
  list.forEach((p, i)=> setTimeout(()=>{ try{
    if(p.v >= p.g) showToast(TX('toast.errand-complete-claim-it-on-the', {title: p.title}), 'ok');
    else showToast(TX('toast.errand', {title: p.title, v: p.v, g: p.g}));
  }catch(e){} }, i * 450));
}
function grantKitItems(n){
  if(!n || !featureUnlockedSafe('fieldkit')) return [];
  const o = loadItems(), ids = Object.keys(ITEM_DEFS), got = [];
  for(let i = 0; i < n; i++){ const id = ids[Math.floor(Math.random()*ids.length)]; if((o.counts[id]||0) >= ITEM_CAP) continue; o.counts[id] = (o.counts[id]||0) + 1; got.push(id); }
  saveItems(o);
  if(got.length) dopaItemGot(got, 1200);
  return got;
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
function abNextPhaseAfterResult(run){ return run.over ? 'over' : (run.wins >= AutoB.AB.WIN_GOAL && !run.endless ? 'goal' : 'boon'); }
function pvpStageForRating(r){ const max = Ghosts ? Ghosts.ASYNC.MAX_WINS-1 : 6; return Math.max(0, Math.min(max, Math.round(((r||RANK_MEAN) - 1300) / 70))); }
function pvpGhostIsStd(g){ return !!g && (g.format === 'standard' || (g.stage | 0) >= PVP_STD_STAGE); }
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
function clearResumeSnapshot(){ try{ localStorage.removeItem(RESUME_KEY); }catch(e){} }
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
function ambushPopHTML(hb){ return `<div class="ambush-pop-card"><div class="ambush-pop-ico" aria-hidden="true">${hb ? '🐦' : '🦦'}⚔️</div><h3>Ambush!</h3><p>${hb ? 'A Sunfeather war-band drops out of the canopy.' : 'A Rivergate shield-line rises out of the shallows.'}</p><small>Lose, and they run off with some of your Maple Leaves.</small></div>`; }
function showAmbushPop(hb){ document.querySelectorAll('.ambush-pop').forEach(x=> x.remove()); const el = document.createElement('div'); el.className = 'ambush-pop'; el.setAttribute('role', 'alertdialog'); el.setAttribute('aria-label', 'Ambush!'); el.innerHTML = ambushPopHTML(hb); document.body.appendChild(el); pzCall('wayAmbush', el, hb, conquestSelectedMap);   return el; }
function lossRankHeadlineHTML(m){
  if(!m || m.mode !== 'conquest' || m.winner === 1 || !/^F+$/.test(m.conquestRankEarned || '')) return '';
  const d = (()=>{ try{ return lossCastleDamage(m); }catch(e){ return null; } })();
  const note = d ? `Their bramble took ${d.total} damage${d.shield ? ` (${d.shield} of it to its Armour)` : ''}.` : '';
  return `<div class="wl-loss-rank" title="${escapeAttr(rankExplain(m.conquestRankEarned, m))}"><span class="rank-hex wl-rank rank-${m.conquestRankEarned}" role="img" aria-label="${escapeAttr(TX('results.rank', {conquestRankEarned: m.conquestRankEarned}))}"><i aria-hidden="true"></i><b aria-hidden="true">${m.conquestRankEarned}</b></span>${ ''}${note ? `<small>${escapeHtml(note)}</small>` : ''}</div>`;
}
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
function res3GotMark(){ return '<i class="res3-got" aria-hidden="true">✓</i>'; }
function cnpDropsLineHTML(mapId, node, done){
  if(!node || node.kind === 'tutorial' || node.virtual || c13NodeIsAdminTest(mapId)  ) return '';
  let egg = 0, card = 0; try{ egg = eggChanceFor(node, mapId, !done) || 0; }catch(e){} try{ card = nodeCardDropChance(mapId, node, {repeat: !!done}) || 0; }catch(e){}
  if(!(egg > 0) && !(card > 0)) return '';
  const parts = [];
  if(egg > 0) parts.push(`<span class="cnp-drop" role="img" aria-label="${escapeAttr(TX('ui.rw-drop-egg', {p: fmtDropPct(egg)}))}"><span aria-hidden="true">🥚 ${fmtDropPct(egg)}</span></span>`);
  let odds = null; try{ odds = done && card > 0 ? skirmishOwnDropOdds(mapId, node) : null; }catch(e){}
  if(odds){ const defs = getCardDefs();
    odds.own.forEach(o=>{ const d = defs[o.id]; if(!d) return; let need = null; try{ need = cardRewardRankFor(mapId, node, o.id); }catch(e){}
      const tile = isCardHiddenForPlayer(d) ? `<span class="cnp-drop-tile is-mystery" aria-hidden="true">${cardChipHTML(d, {mystery:true})}</span>` : `<span class="cnp-drop-tile" data-zoom="${escapeAttr(o.id)}" tabindex="0" aria-hidden="true">${cardChipHTML(d, {noDefid:true})}</span>`;
      parts.push(`<span class="cnp-drop cnp-drop-own" role="img" aria-label="${escapeAttr(TX('ui.gd-drop-own', {name: isCardHiddenForPlayer(d) ? '?' : d.name, p: fmtDropPct(o.p)}))}">${tile}<span aria-hidden="true">${fmtDropPct(o.p)}</span></span>${rankEmblemHTML(need, 'rw-mini')}`); });
    if(odds.pack > 0){ let need = null; try{ need = cardRewardRankFor(mapId, node, null); }catch(e){}
      parts.push(`<span class="cnp-drop" role="img" aria-label="${escapeAttr(TX('ui.rw-drop-card', {p: fmtDropPct(odds.pack)}))}"><span aria-hidden="true"><i class="cnp-drop-back bw-back bk-unit"></i> ${fmtDropPct(odds.pack)}</span></span>${rankEmblemHTML(need, 'rw-mini')}`); }
  } else
  if(card > 0){ let need = null; try{ need = cardRewardRankFor(mapId, node, null); }catch(e){}
    parts.push(`<span class="cnp-drop" role="img" aria-label="${escapeAttr(TX('ui.rw-drop-card', {p: fmtDropPct(card)}))}"><span aria-hidden="true"><i class="cnp-drop-back bw-back bk-unit"></i> ${fmtDropPct(card)}</span></span>${rankEmblemHTML(need, 'rw-mini')}`); }
  return `<div class="cnp-drops"><span class="cnp-drops-l">${escapeHtml(TX('ui.rw-drops'))  }</span> ${parts.join('<span class="cnp-drops-sep" aria-hidden="true"> · </span>')}</div>`;
}
function mapGateHTML(next, pos, open, fresh){
  const n = mapNumberOf(next.id), label = TX('ui.pg-map-n', {n}) + ' · ' + next.name, why = open ? label : mapLockReason(next);
  return `<button type="button" class="map-node map-gate${open ? '' : ' is-shut'}${fresh ? ' is-opening' : ''}" id="mapGate" data-gate="${next.id}" style="left:${pos.x}%; top:${pos.y}%;" title="${escapeAttr(why)}" aria-label="${escapeAttr(open ? label : label + '. ' + why)}"${open ? '' : ' aria-disabled="true"'}>
    <span class="map-node-ico">${next.icon}</span><b class="map-gate-n" aria-hidden="true">${n}</b>${open && !fresh ? '' : '<svg class="mg-lock" viewBox="0 0 32 40" aria-hidden="true"><path class="mgl-shackle" d="M9 20v-8a7 7 0 0 1 14 0v8"/><rect class="mgl-body" x="4" y="18" width="24" height="19" rx="5"/><path class="mgl-key" d="M16 23a3 3 0 0 1 1.6 5.5V33h-3.2v-4.5A3 3 0 0 1 16 23z"/></svg>'}<span class="map-node-tag" aria-hidden="true">${escapeHtml(next.name)}</span></button>`;
}
function bal24WinLineHTML(key, weak){ const m = adminModeEnabled ? bal24Mark(key) : null; if(!m || m.win == null) return '';
  const b = (BAL24_PRO_MARKS.rule || {}).band || [0.15, 0.30], inBand = m.win >= b[0] && m.win <= b[1], lo = Math.round(b[0] * 100), hi = Math.round(b[1] * 100);
  return `<p class="panel-sub bal24-winline" data-band="${inBand ? 'in' : 'out'}"><b>${escapeHtml(TX(weak ? 'ui.bal24-wpro-win' : 'ui.bal24-pro-win', {pct: Math.round(m.win * 100)}))}</b> <span class="bal24-band">${escapeHtml(TX(inBand ? 'ui.bal24-band-in' : 'ui.bal24-band-out', {lo, hi}))}</span>${m.flag ? ' ' + bal24PillHTML(key) : ''}${bal24RefLineHTML(key, weak, m)}</p>`; }
function skirmEnemyRank(list, id){
  const sorted = (list || []).map((d, i)=> ({id: d.id, s: d.source && d.source.score != null ? +d.source.score : null, i}))
    .sort((a, b)=> (a.s == null || b.s == null) ? a.i - b.i : (b.s - a.s) || (a.i - b.i));
  const k = sorted.findIndex(x=> x.id === id); return k < 0 ? null : k + 1;
}
function refDefaultSet(){ const ids = refSetIds(); return ids.find(id=> (REF_DECK_SETS[id] || {}).perMap) || 'map'; }
function findXrefFight(key){
  for(const id of Object.keys(proMapEntries())){ if(xrefKeyOf(id) !== key) continue;
    const ent = proMapEntries()[id], vs = xrefVsFor(id), e = proEntriesOf(ent).find(x=> x.id === vs), map = CONQUEST_MAPS.find(m=> m.id === id); if(!e || !map) return null;
    const ck = id + ':REF:' + e.id; let n = PRO_NODE_CACHE.get(ck);
    if(!n){ const pn = proNodeOf(id, e, ent); n = Object.assign({}, pn, {key, name: key + ' vs ' + e.id, icon: '🎯', xref: true, xrefVs: e.id, rules: Object.assign({}, pn.rules), deck: Object.assign({}, pn.deck), leaders: (pn.leaders || []).slice()});
      NODE_MAP_HINT.set(n, id); PRO_NODE_CACHE.set(ck, n); }
    return {map, node: n, entry: e, xref: true}; }
  return null;
}
function pl2ProNodeOn(map, key){ if(!map || !PRO_KEY_RE.test(key || '')) return null; const f = findProFight(key); if(!f || f.map.id !== map.id) return null;
  if(f.node.skirm && !(skirmDraw && skirmDraw.key === f.node.key && skirmDraw.choice === skirmYou())){ skirmDrawFor(f.map, f.entry, f.node); const f2 = findProFight(key); return f2 ? f2.node : f.node; }
  return f.node; }
function tutPairCentred(map, pos){
  const idx = map.nodes.map((n, i)=> n.kind === 'tutorial' ? i : -1).filter(i=> i >= 0 && pos[i]);
  if(!idx.length) return pos;
  const out = pos.slice();
  idx.forEach(i=>{ out[i] = {x: map.nodes[i].stage === 2 ? 64 : 36, y: 52}; });
  return out;
}
function mapPawnStop(){ try{ if(mapPawnTl) mapPawnTl.kill(); }catch(e){} mapPawnTl = null; mapPawnTimers.forEach(t=> clearTimeout(t)); mapPawnTimers = []; }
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
function openDungeonsFromKey(){
  if(typeof matchState !== 'undefined' && matchState && !matchState.over) return;
  if(!dailyDungeonsOpen() && !tabOpen('raid')) return;
  if(nav4Of(currentTab) === 'dungeons') return;
  try{ SoundKit.woodKnock(); }catch(e){}
  playSubTab = dailyDungeonsOpen() ? 'dungeons' : 'raid'; try{ exitConquestImmersive(); }catch(e){}
  if(currentTab !== 'play') switchTab('play'); else renderPlay();
}
function gdFloorName(idx, id){ const f = gdType(id).floors[idx]; return f ? TX(f.nameKey) : ''; }
async function gdProbeServer4p(){
  if(GD.server4p != null || !sbClient) return GD.server4p;
  try{ const { error } = await sbClient.rpc('join_coop_room_v2', {p_code: 'ZZZZZZ'}); GD.server4p = !(error && rpcMissing(error)); }catch(e){ GD.server4p = false; }
  return GD.server4p;
}
function gdLocalFree(key){ try{ const o = gdLocalCodes(); delete o[key]; localStorage.setItem(GD_LOCAL_CODES_KEY, JSON.stringify(o)); }catch(e){} }
function gdPrivateClose(){ document.querySelectorAll('.gd-priv').forEach(x=> x.remove()); }
function gdLedgerSet(seed, v){ const o = gdLedger(); o[seed] = Object.assign({}, o[seed], v, {at: Date.now()}); const k = Object.keys(o).sort((a, b)=> o[b].at - o[a].at); k.slice(30).forEach(x=>{ delete o[x]; }); try{ localStorage.setItem(GD_LEDGER_KEY, JSON.stringify(o)); }catch(e){} }
function gdEnergyBack(quiet){ const n = GD.energyPaid; if(!n) return; GD.energyPaid = 0; gdLedgerSet(GD.startSeed, {energy: null}); try{ const s = settleEnergy(); s.current += n; saveEnergyState(s); refreshEnergyHud(); if(!quiet) showToast(TX('ui.ar3-energy-back', {n}), 'ok'); }catch(e){} }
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
function gdFullPaysLeft(){ let s = null; try{ s = JSON.parse(localStorage.getItem(GD_PAY_DAY_KEY) || 'null'); }catch(e){} return Math.max(0, GD_FULL_PAY_PER_DAY - (s && s.day === localDayKey() ? s.n | 0 : 0)); }
function gdRunEnded(how){
  const S = GD.s, cleared = S ? S.results.filter(x=> x === 'won').length : 0, total = gdPartCount(S && S.T ? S.T.typeId : GD.typeId);
  GD.phase = 'end'; GD.endInfo = {how, cleared, total};
  if(S && S.T && cleared && !GD.paid.some(p=> p.key === GD.startSeed + ':run')) try{ gdPayFloor({T: S.T}); }catch(e){}
  if(!cleared) gdEnergyBack();
  if(how === 'hostLeft') showToast(TX('ui.ar3-host-left'), 'warn');
  if(how !== 'left' && GD.kind === 'live' && S && S.isHost && GD.roomId) try{ sbClient.from('coop_rooms').update({status: 'done', updated_at: new Date().toISOString()}).eq('id', GD.roomId).then(()=>{}, ()=>{}); }catch(e){}
}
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
function markCardRewardGot(nid, ids){ try{ const o = cardRewardGotMap(); o[nid] = [...new Set((o[nid] || []).concat(ids))]; localStorage.setItem(CARD_REWARD_GOT_KEY, JSON.stringify(o)); }catch(e){} }
function noteSwapOfferShown(){ try{ localStorage.setItem(SWAP_OFFERS_KEY, String(swapOffersShown() + 1)); }catch(e){} }
function swapCostBracket(d){ const c = (+(d && d.cost) || 0) + 2 * (+(d && d.stoneCost) || 0) + 3 * (+(d && d.metalCost) || 0); return c <= 0 ? 0 : c <= 2 ? 1 : c <= 4 ? 2 : 3; }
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
function ds2CrossSwap(root, pairs){
  try{
    if(!pairs){ const a = root.querySelector('.ds2-old'), b = root.querySelector('.ds2-new'); pairs = a && b ? [{a, b}] : []; }
    pairs.forEach(({a, b})=>{ if(!a || !b) return; const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      const dx = (rb.left + rb.width / 2) - (ra.left + ra.width / 2), dy = (rb.top + rb.height / 2) - (ra.top + ra.height / 2);
      if(reducedMotion() || !hasGsap()){ a.style.transform = `translate(${dx}px, ${dy}px) scale(.88)`; b.style.transform = `translate(${-dx}px, ${-dy}px) scale(1.08)`; return; }
      a.style.transition = b.style.transition = 'none'; b.style.zIndex = '3'; b.style.position = 'relative';
      gsap.timeline().to(b, {duration:.62, ease:'power2.inOut', keyframes:[{x:-dx / 2, y:-dy / 2 - 34, scale:1.14}, {x:-dx, y:-dy, scale:1.08}]}, 0)
        .to(a, {duration:.62, ease:'power2.inOut', keyframes:[{x:dx / 2, y:dy / 2 + 22, scale:.9}, {x:dx, y:dy, scale:.88}]}, 0);
    });
  }catch(e){}
}
function pl1SwapNeverOffer(k, defs){ const d = (defs || getCardDefs())[k]; if(!d) return true;
  return pl1SwappedOut().has(k) || starterDeckCardIds().has(k) || d.rarity === 'starter' || d.rarity === 'basic' || !!d.basic || !!d.tutorial || (d.attack||0) + (d.health||0) <= 3; }
function raidBossArt(b){ if(!b) return ''; if(b.art) return b.art; const c = RAID_BOSSES.find(x=> x.id === b.id); return (c && c.art) || ''; }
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
async function confirmAdminRestartRaid(def){
  if(!adminModeEnabled || !def) return false;
  const go = await bwConfirm({title: TX('dialog.raid-restart-title', {name: def.name}), body: TX('dialog.raid-restart-body'), okLabel: TX('ui.raid-restart'), centre: true});
  if(!go) return false;
  const r = await adminRestartRaid(def);
  showToast(r.live ? TX('toast.raid-restarted-live', {name: def.name}) : TX('toast.raid-restarted-local', {name: def.name}), 'ok');
  return true;
}
function net1WorldCheck(){
  if(typeof document !== 'undefined' && document.hidden && Date.now() - net1WorldCheckAt < 9*60*1000) return;
  net1WorldCheckAt = Date.now(); checkWorldEvents();
  raidStruckSince().then(async s=>{ if(s && await checkRaidFalls()) try{ localStorage.setItem(RAID_STRUCK_KEY, JSON.stringify(s)); }catch(e){} }).catch(()=>{});
}
async function raidStruckSince(){
  try{ if(typeof sbClient === 'undefined' || !sbClient || LiveData.available === false) return null;
    const cycle = RaidM.cycleOf(Date.now()); let seen = null; try{ seen = JSON.parse(localStorage.getItem(RAID_STRUCK_KEY) || 'null'); }catch(e){} if(!seen || seen.cycle !== cycle) seen = null;
    let q = sbClient.from('raid_week_attempts').select('fought_at').eq('cycle', cycle); if(seen) q = q.gt('fought_at', seen.at);
    const { data, error } = await q.order('fought_at', {ascending: false}).limit(1); return error || !data || !data[0] ? null : {cycle, at: data[0].fought_at};
  }catch(e){ return null; }
}
function raidOwnAttempts(def, cycle){ const me = myGhostOwnerId(); return loadRaidPartAttempts().filter(a=> a.raidId === def.id && a.cycle === cycle).map(a=> a.owner === 'local-player' && me !== a.owner ? Object.assign({}, a, {owner: me}) : a); }
function raidLocale(){ try{ const c = (window.BramblewoodI18n && window.BramblewoodI18n.current && window.BramblewoodI18n.current()) || 'en';
  return (typeof Intl !== 'undefined' && Intl.NumberFormat.supportedLocalesOf([c]).length) ? c : undefined; }catch(e){ return undefined; } }
function raidNum(n){ return Math.round(Number(n) || 0).toLocaleString(raidLocale()); }
function raidPhaseOf(ps){ const bars = Math.max(1, ps.def.bars|0); return ps.defeated ? bars : Math.max(1, Math.min(bars, bars - Math.ceil(ps.barsLeft - 1e-9) + 1)); }
function raidCardIds(def){ const defs = getCardDefs(); return Object.keys(defs).filter(id=>{ const s = (defs[id] || {}).source; return s && s.kind === 'raid' && s.id === def.id && !isEasterEgg(defs[id]); }); }
function raidFieldCardsHTML(rules){
  const rows = fieldConditionRows(rules || {}); if(!rows.length) return '<p class="panel-sub">No field effects.</p>';
  return rows.map((row, i)=>{ const hidden = fieldRowHidden(row.key);
    const def = {id:'__fieldcond', name: row.name.replace(/ · .*$/, ''), icon: row.icon, art: hidden ? '' : fieldArtOf(fieldArtKeyOfRow(row, rules)), rarity:'common', field:{label:'🌿 <span class="fl-w">Environment</span>', title: hidden ? '?' : row.text}};
    const card = matchFieldTileHTML(def, `field-cond env-card biome-${fieldEnvBiome(row.key)}`, `tabindex="0" role="img" style="--i:${i}" title="${escapeAttr(row.name + ': ' + (hidden ? fieldRowQTip(row) : row.text))}" aria-label="${escapeAttr('Environment: ' + row.name + '. ' + (hidden ? fieldRowQTip(row) : row.text))}"`,
      `<div class="env-line">${hidden ? '?' : escapeHtml(row.short || '')}</div><div class="env-ribbon" aria-hidden="true">Environment</div>`);
    return `<figure class="ar2-rule">${card}<figcaption><b>${row.icon} ${escapeHtml(row.name)}</b><span>${hidden ? (fieldRowGateTip(row) ? `<i>? ${escapeHtml(fieldRowGateTip(row))}</i>` : '<i>? You learn what it does the first time it happens in a fight.</i>') : keywordizeHTML(escapeHtml(row.text))}</span></figcaption></figure>`; }).join('');
}
function raidParticipationText(p){
  if(p.leading) return TX('ui.raid-leading');
  if(p.strong) return TX('ui.raid-strong');
  if(p.participant) return TX('ui.raid-in');
  return TX('ui.raid-part-progress', {fights: p.fights, nf: p.rules.fights, damage: p.damage.toLocaleString(raidLocale()), nd: p.rules.damage.toLocaleString(raidLocale())});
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
function raidLastCycle(def, cyc){ const c = cyc - 1; if(raidRowsRead(def, c) === 'yes' || !raidOwnAttempts(def, c).length) return Promise.resolve(false);
  return liveRefreshRaidParts(def.id, c).then(ch=>{ if(ch && raidRowsRead(def, c) === 'wait') setTimeout(()=>{ if(playSubTab === 'raid' && !matchState && document.querySelector('.raid-hub, .raid2-panel')) renderRaidSubTab(document.getElementById('playSubBody')); }, 61000); return ch; }); }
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
function raidBrambleOf(def, partId){
  const base = RAID_BRAMBLES[def && def.id] || {}, own = (def && def.bramble) || {};
  const b = Object.assign({}, base, own, (partId && base.parts && base.parts[partId]) || {}, (partId && own.parts && own.parts[partId]) || {});
  let name = b.name || ''; if(!name && b.nameTx) try{ name = b.nameTx(); }catch(e){ name = ''; }
  return name ? {name, icon: b.icon || '🏰', art: b.art || ''} : null;
}
function raidBrambleAbsHTML(lines, notes){
  return lines.length ? `<ul class="u3-bramble-abs">${lines.map((t, i)=> `<li>${/^Tail/.test(t) ? '🌊' : '🦑'} ${escapeHtml(t)}${notes && notes[i] ? ` <small>(${escapeHtml(notes[i])})</small>` : ''}</li>`).join('')}</ul>` : '';
}
function raidSpeedOf(){ return (matchState && matchState.speedMult) || 1; }
function raidStrikeVfx(ev){
  const m = matchState; if(!m || !ev) return;
  const castle = ev.field === 'volleyCastle', isMine = ev.fromSide === 'A', simple = raidLowFx();
  const from = boardCardEl(ev.fromUid);
  let target = null; try{ target = castle ? hqTileEl(ev.side) : boardCardEl(ev.uid); }catch(e){}
  const am = animMs(), impact = simple ? Math.max(30, am.impactPad) : am.windup + am.impactPad;
  if(from){ if(m.movedUids) m.movedUids.add(String(ev.fromUid));
    if(!simple){ let leanX = 0;
      if(target && !castle){ const a = from.getBoundingClientRect(), t = target.getBoundingClientRect(); leanX = Math.max(-16, Math.min(16, ((t.left + t.width/2) - (a.left + a.width/2)) * 0.12)); }
      try{ animateAttacker(ev.fromUid, isMine, {leanX, toCastle: castle}); }catch(e){} }
    else { from.classList.remove('raid-strike-flash'); void from.offsetWidth; from.classList.add('raid-strike-flash'); setTimeout(()=> from.classList.remove('raid-strike-flash'), 420); } }
  try{ panCameraToShowUid(ev.fromUid); }catch(e){}
  let done; const pr = new Promise(res=> done = res); pr.landed = false;
  if(!castle && ev.uid != null){ const pi = m._pendingImpacts || (m._pendingImpacts = {}); pi[String(ev.uid)] = pr; }
  setTimeout(()=>{
    try{ if(matchState === m){
      if(castle){ if(target){ dnFloat(hqRibbonFloatAnchor(ev.side) || target, ev.dmg, {type: ev.dmgType, crit: ev.crit, addCls:'hq-big', fit:false});   if(!simple) try{ shakeEl(target); }catch(e){} }
        if(ev.dmg > 0) displayHqDamage(m, ev.side, ev.dmg); }
      else { const rc = m.replayCards && m.replayCards[ev.uid]; if(rc && ev.dmg > 0) rc.hp = Math.max(0, (rc.hp||0) - ev.dmg);
        try{ updateCardHpDisplay(ev.uid); }catch(e){}
        const el = boardCardEl(ev.uid); if(el){ dnFloat(el, ev.dmg, {type: ev.dmgType, crit: ev.crit, mods: ev.mods, blocked: ev.armorBlocked});   if(!simple){ try{ impactSquash(el, ev.dmg||0); }catch(e){} try{ shakeEl(el); }catch(e){} } } }
      if(target) SoundKit.at(target, ()=> SoundKit.hitAt(ev.dmg||0, castle)); } }catch(e){}
    pr.landed = true; done(); }, impact);
}
function raidReplayReserveDrop(m, side, uid){
  const pid = side === 'A' ? 1 : 2, rows = m && m.replayReserve && m.replayReserve[pid]; if(!rows) return false;
  let hit = false; rows.forEach(o=> Object.keys(o).forEach(sl=>{ if(String(o[sl]) === String(uid)){ delete o[sl]; hit = true; } }));
  if(hit && typeof document !== 'undefined'){ const el = boardCardEl(uid); if(el && el.closest('.reserve-row')){ const e = document.createElement('div'); e.className = 'board-card empty-slot'; e.setAttribute('aria-hidden', 'true'); el.replaceWith(e); } }
  return hit;
}
function raidSpecials(m, events){
  for(let k = 0; k < Math.min(3, m.raidExtraVolley || 0) && m.engine.reserveVolley; k++){ m.engine.reserveVolley(m.players, m.sideOf, 2, m.stats, events); m.engine.removeDeadCards(m.players, m.sideOf, {}, m.stats, events); }
  const atks = m.raidAttacks || []; if(!atks.length) return;
  const pl = m.players[1], E = m.engine, round = m.round; m.raidPending = m.raidPending || {};
  atks.forEach((a, i)=>{
    const every = Math.max(1, a.every||1); if(round % every !== 0) return;
    if(a.pattern === 'column'){
      const p = m.raidPending[i] && m.raidPending[i].kind ? m.raidPending[i] : raidSmackTarget(m, round, i, a); delete m.raidPending[i];
      const dmg = raidSmackDmg(m, round, i, a);
      let hit = [], ev;
      if(p.kind === 'row'){
        const row = [p.row, 0, 1, 2].find(r=> raidRowUnits(pl, E, r).length); hit = row == null ? [] : raidRowUnits(pl, E, row);
        ev = {type:'raidSmack', kind:'row', name:a.name || 'Smack', row: row == null ? p.row : row, col:null, dmg, hits:hit.length};
      } else {
        const col = p.col != null ? p.col : raidPickColumn(m, round, i); hit = col == null ? [] : raidColUnits(pl, E, col);
        ev = {type:'raidSmack', kind:'column', name:a.name || 'Smack', col, row:null, dmg, hits:hit.length};
      }
      ev.rolled = raidAtkRange(a).hi > raidAtkRange(a).lo || undefined;
      ev.struck = hit.map(c=>{ const d = E.damageCardFlat(c, dmg, 'physical', null); return {uid: c.uid, dmg: d, mods: E.hitModsFor ? E.hitModsFor(c.uid) : undefined}; });
      if(!hit.length) pl.hq.hp = Math.max(0, pl.hq.hp - dmg);
      (pl.reserve||[]).forEach(row=> Object.keys(row).forEach(sl=>{ if(row[sl].hp <= 0) delete row[sl]; }));
      events.push(ev);
    } else if(a.pattern === 'single'){
      const units = [0, 1, 2].flatMap(r=> raidRowUnits(pl, E, r)), dmg = a.dmg || 0, name = a.name || 'Strike';
      if(!units.length){ pl.hq.hp = Math.max(0, pl.hq.hp - dmg); events.push({type:'raidStrike', name, dmg, uid:null}); return; }
      const atkOf = c=> (c.atk || 0) + (c.phaseAtk || 0), top = Math.max(...units.map(atkOf)), best = units.filter(c=> atkOf(c) === top);
      const aim = best[Math.min(best.length - 1, Math.floor(raidSmackRoll(m, round, i, 4) * best.length))], tgt = (E.redirectToGuardian ? E.redirectToGuardian(pl, aim) : aim) || aim;
      const d = E.damageCardFlat(tgt, dmg, 'physical', null);
      events.push({type:'raidStrike', name, dmg:d, uid:tgt.uid, defId:tgt.defId, aimUid:aim.uid, aimDefId:aim.defId, guard: tgt !== aim, mods: E.hitModsFor ? E.hitModsFor(tgt.uid) : undefined});
      (pl.reserve||[]).forEach(row=> Object.keys(row).forEach(sl=>{ if(row[sl].hp <= 0) delete row[sl]; }));
    } else if(a.pattern === 'frontRow'){
      const hit = E.allBoardCards(pl).filter(c=> c.hp > 0), struck = hit.map(c=>{ const d = E.damageCardFlat(c, a.dmg||0, 'physical', null); return {uid: c.uid, dmg: d, mods: E.hitModsFor ? E.hitModsFor(c.uid) : undefined}; });
      events.push({type:'raidSmack', name:a.name || 'Sweep', col:null, dmg:a.dmg||0, hits:hit.length, front:true, struck});
    }
  });
  E.removeDeadCards(m.players, m.sideOf, {}, m.stats, events);
  atks.forEach((a, i)=>{ if(a.pattern === 'column' && (round + 1) % Math.max(1, a.every||1) === 0) m.raidPending[i] = raidSmackTarget(m, round + 1, i, a); });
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
function tutorialPairDone(){
  try{ const done = (loadConquestProgress().completed || []).map(String);
    return (loadTutorialDone() || done.includes('mtut:tutorial')) && (loadTutorial2Done() || done.includes('mtut:tutorial2'));
  }catch(e){ return false; }
}
function countsFromIds(ids, copies){ const c={}; ids.forEach(id=> c[id]=(c[id]||0)+copies); return c; }
function tutorialCuratedPool(pick){
  const wait0 = tutorialBasicsByWait(pick, 0), wait1 = tutorialBasicsByWait(pick, 1);
  return wait0.slice(0, 5).concat(wait1.slice(0, 5));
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
function tutorialSummaryNode(node){
  if(!node || node.kind !== 'tutorial') return node;
  const st = node.stage === 2 ? 2 : 1;
  let rival = {}; try{ rival = tutorialDecksFor(st, loadFactionChoice() || 'both').rival || {}; }catch(e){ rival = {}; }
  let hp = Number(node.tutHp) || 0; try{ if(!hp && tutorialCfg && tutorialCfg.rivalHp) hp = tutorialCfg.rivalHp + (st >= 2 ? 2 : 0); }catch(e){}
  const sc = !node.showcase ? tutorialShowcaseId(node) : null;
  return Object.assign({}, node, {deck: rival}, hp > 0 ? {hqHp: hp} : {}, sc ? {tutShowcase: sc} : {});
}
function tutorialHatchlingIfAllZero(id){
  const d = copyBaseDef(id); if(!d || cardBaseLevel(d) <= 0 || topCopyLevel(id) > 0 || (myCardLevels[id] | 0) > cardBaseLevel(d)) return;
  if(myCardLevels[id] === cardBaseLevel(d)){ delete myCardLevels[id]; try{ saveCardLevels(); }catch(e){} }
  if(!hatchlingIds().has(id)){ hatchlingIds().add(id); saveHatchlings(); }
}
function tutorialStarterCopiesLevel0(deck){
  try{ const ready = copyModelOn();
    Object.entries(deck || {}).forEach(([id, n])=>{ if((typeof HERO_ID !== 'undefined' && id === HERO_ID) || id === 'wandering-traveller') return;
      const a = myCardCopies[id] = myCardCopies[id] || [];
      while(a.length < (n | 0)){ const c = {foil:false, m:1, uid: newCopyUid()}; if(ready) tutorialMarkLevel0(id, c); a.push(c); }
      if(ready) tutorialHatchlingIfAllZero(id); });
    saveCardCopies(); }catch(e){}
}
function eggChoiceForNewCopy(id){ try{ const a = myCardCopies[id] || [], c = a[a.length - 1]; if(c && c.uid) queueEggChoice(id, c.uid); }catch(e){} }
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
function winTitle(m){ return ((m && (m.round||0)) % 4 === 3) ? 'Hurrah!' : 'Victory!'; }
function fightRewardPayLocal(m){
  const fr = m && m.fightReward; if(!fr || fr.settled || fr.asked) return;
  fr.settled = true; fr.by = 'browser'; if(fr.noted && !fightPayTake(m.fightSession)) return;
  Object.entries(fr.local).forEach(([k, v])=> grantCurrency(k, v));
}
function planWaveSummons(pl, turns, pitches, drawOne, defs){
  defs = defs || getCardDefs();
  const val = id=>{ const d = defs[id] || {}; return (d.attack||0) + (d.health||0)*0.5 + Object.keys(d.effects||{}).length*2 + (d.cost||0)*1.5; };
  const costOf = id=> Math.max(0, Number((defs[id]||{}).cost)||0);
  const playable = id=>{ const d = defs[id]; return !!d && !d.test && !d.token && !(d.graceCost > 0) && !(d.devilryCost > 0) && !(d.exileCost && d.exileCost.count) && d.attack != null && !/Spell|Field|Castle/.test((d.archetypes||[]).join(' ')) && d.type !== 'spell'; };
  let pitched = 0; const plays = [], pitchedCards = [];
  for(let t = 0; t < turns; t++){
    drawOne();
    const best = budget=> pl.hand.filter(h=> playable(h.defId) && costOf(h.defId) <= budget).sort((a,b)=> val(b.defId) - val(a.defId))[0] || null;
    let now = best(pl.lumber);
    if(pitched < pitches && pl.hand.length >= 2){
      const withPitch = best(pl.lumber + 1);
      const worth = withPitch && (!now || val(withPitch.defId) > val(now.defId)*1.25);
      if(worth || !now){
        const weakest = pl.hand.filter(h=> h !== withPitch).sort((a,b)=> val(a.defId) - val(b.defId))[0];
        if(weakest){ pl.hand.splice(pl.hand.indexOf(weakest), 1); pitchedCards.push(weakest); pitched++; pl.lumber += 1; now = best(pl.lumber); }
      }
    }
    if(now){ pl.hand.splice(pl.hand.indexOf(now), 1); pl.lumber -= costOf(now.defId); plays.push({card: now, turn: t}); }
  }
  pl.lumber = Math.max(0, pl.lumber);
  return {plays, pitchedCards};
}
function enemyLevelKeepingPace(node, g, cap){
  const map = mapOfNode(node); if(!map || !node.deck) return null;
  let ref = null; try{ ref = referenceDeckFor(map.id, node); }catch(e){} if(!ref) return null;
  const defs = referenceBaseDefs(), key = JSON.stringify([node.deck, g, cap, ref.level, ref.deck]);
  if(ENEMY_PACE_CACHE.has(key)) return ENEMY_PACE_CACHE.get(key);
  const Lold = legacyLevelForGain(g), eOld = deckStatGain(node.deck, Lold, defs, true);
  const pNew = ref.level > 0 ? deckStatGain(ref.deck, ref.level, defs, false) : 0, pOld = ref.level > 0 ? deckStatGain(ref.deck, ref.level, defs, true) : 0;
  let out = null;
  if(eOld != null && pNew != null && pOld != null){
    const want = (1 + eOld) * (1 + pNew) / (1 + pOld) - 1, at = L=> deckStatGain(node.deck, L, defs, false);
    let lo = 1, hi = cap; if(at(hi) <= want) out = hi; else if(at(lo) >= want) out = lo; else { for(let i = 0; i < 24; i++){ const mid = (lo + hi) / 2; if(at(mid) < want) lo = mid; else hi = mid; } out = (lo + hi) / 2; }
    out = Math.round(out * 100) / 100;
  }
  if(ENEMY_PACE_CACHE.size > 4000) ENEMY_PACE_CACHE.clear(); ENEMY_PACE_CACHE.set(key, out);
  return out;
}
function roadEnemyLevel(node){ return Math.round(roadEnemyLevelExact(node)); }
function expeditionCount(s){
  const R = BramblewoodRogue, day = dungeonDayIndex(), P = typeof BramblewoodExProgress !== 'undefined' ? BramblewoodExProgress : null;
  let raw = null; try{ raw = P && localStorage.getItem(P.KEY); }catch(e){} const p = P ? P.parse(raw) : null; if(p && raw == null) P.catchUp(p, s.meta);
  const rec = R.finishRun(s.meta, s.run, day); if(!P || !rec || typeof rec !== 'object') return;
  rankRunDone(s.run);
  const lead = s.run.leader, out = P.apply(p, P.recordOf(s.run, referenceBaseDefs()), {day, mastery: lead ? {[lead]: R.mastery(s.meta, lead).rarity} : {}, ledger: {relics: s.meta.ledger.relics.length, boons: s.meta.ledger.boons.length}});
  if(!out) return; try{ localStorage.setItem(P.KEY, JSON.stringify(p)); }catch(e){}
  expCosSync(p);
  s.run.prog = {xp: out.xp, fresh: out.fresh, from: out.levelFrom, to: out.levelTo, leaders: out.leaders, bundles: out.bundles, ach: out.ach, items: out.items.length};
}
function settleExpeditionFight(m){
  if(!m || m.mode !== 'rogue' || !m.rogue || m.rogue.settled || m.rewardDuplicate || typeof BramblewoodRogue === 'undefined') return null;
  m.rogue.settled = true;
  const v4 = !!m.rogue.v4, won = m.winner === 1, res = v4 ? (won ? true : m.winner === 2 ? false : 'draw') : won, hp = won ? Math.max(0, m.players[1].hq.hp) : 0, facts = v4 ? expeditionFacts(m) : null; let out = null;
  expeditionUpdate(s=>{ const run = s.run, p = run && run.pending;
    if(!run || run.id !== m.rogue.run || !p || p.k !== 'fight' || p.live !== m.matchUid || !BramblewoodRogue.fightDone(expeditionCtx(), run, res, hp, Date.now(), facts)) return false;
    out = {won, res, hp: run.hp, over: run.over}; return true; });
  if(v4 && out && facts && m.endReason !== 'forfeit') expQuestAdd({matches: 1, wins: won ? 1 : 0, kills: facts.kills, cards: facts.played, clean: won && !facts.lost ? 1 : 0, quick: won && facts.turns <= 6 ? 1 : 0});
  return (m.rogueResult = out);
}
function expResultRunHTML(m){ const run = m.rogue && m.rogue.v4 && m.rogue.kind !== 'boss' ? expeditionLoad().run : null; if(!run) return ''; const k = m.winner === 1 ? 'w' : m.winner === 2 ? 'l' : 'd', max = BramblewoodRogue.EX.HEARTS;
  return `<p class="ex4-res" role="status"><span aria-hidden="true">${'❤️'.repeat(run.hearts)}${'🤍'.repeat(Math.max(0, max - run.hearts))}</span> ${escapeHtml(TX('ui.exs-res-' + k, {n: run.wins, max: BramblewoodRogue.EX.WIN}))}</p>${k === 'l' && !run.over ? `<p class="ex4-restip"><span aria-hidden="true">💡</span> ${escapeHtml(TX('ui.exs-tip'))}</p>` : ''}${run.healed ? `<p class="ex4-restip">❤️ ${escapeHtml(TX('ui.exs-heart-back'))}</p>` : ''}`; }
function expV4Side(x, round){ return {v: BramblewoodRogue.ROUND_V, round, army: Object.assign({}, x.army || {}), patches: x.patches || {}, relics: x.relics || [], field: x.field || [], fx: x.fx || [],
  br: x.br || {}, hp: Number.isFinite(x.hp) ? x.hp : BramblewoodRogue.EX.HP, maxHp: Number.isFinite(x.maxHp) ? x.maxHp : BramblewoodRogue.EX.HP, rest: x.rest | 0, twist: x.twist || null, leader: x.leader || null, boons: [], levels: {}}; }
function expV4Deck(s, tag, ov){
  const army = Object.assign({}, s.army), base = referenceBaseDefs(); if(s.leader && base[s.leader]) army[s.leader] = (army[s.leader] || 0) + 1;
  const levels = {}; Object.keys(army).forEach(id=> levels[id] = EXP_LEVEL);
  const tmp = {}, raw = expeditionArmyDeck(Object.assign({}, s, {army, levels}), base, tmp), deck = {}; let leader = null;
  Object.keys(raw).sort().forEach(did=>{ const id = did + tag, d = tmp[did]; ov[id] = Object.assign({}, d, {id});
    if(d.derivedFrom === s.leader && !leader){ leader = id; if(raw[did] > 1) deck[id] = raw[did] - 1; } else deck[id] = raw[did]; });
  return {deck, leader};
}
function expV4Rules(base, a, b){
  const R = BramblewoodRogue, fxs = s=> R.fxList(s), strip = f=>{ const o = Object.assign({}, f); delete o.fk; delete o.phase; delete o.army; return o; };
  const r = R.fieldRules(base, {relics: [], field: [], fx: fxs(a).concat(b ? fxs(b) : []).map(strip)});
  const ph = s=> fxs(s).filter(f=> f.phase).map(f=> f.phase).pop(), pa = ph(a), pb = b ? ph(b) : undefined, p = pa && pb && pa !== pb ? null : pa || pb;
  if(p && !r.crushingDepths) r.phase = p;
  const kA = R.fieldRules({}, a).fieldKinds || [], kB = b ? (R.fieldRules({fieldKindsHome: 'A'}, b).fieldKinds || []).map(e=> Object.assign({}, e, {id: e.id + 'Foe'})) : [];
  if(kA.length || kB.length) r.fieldKinds = [].concat(r.fieldKinds || [], kA, kB);
  return r;
}
function expFoeName(f){ const d = f && f.leader && referenceBaseDefs()[f.leader]; return f && f.bot ? TX('ui.ex4-wanderer') : d ? d.name : TX('ui.ex-rival'); }
function textFxHTML(text, kind){
  const t = String(text == null ? '' : text);
  if(!TEXT_FX.includes(kind)) return escapeHtml(t);
  if(kind !== 'dance') return `<span class="tfx tfx-${kind}">${escapeHtml(t)}</span>`;
  const parts = typeof Intl !== 'undefined' && Intl.Segmenter ? [...new Intl.Segmenter().segment(t)].map(x=> x.segment) : [...t];
  return `<span class="tfx tfx-dance"><span class="sr-only">${escapeHtml(t)}</span>${parts.map((ch, i)=> `<span aria-hidden="true" style="--i:${i}">${ch === ' ' ? '&nbsp;' : escapeHtml(ch)}</span>`).join('')}</span>`;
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
function ui28SkillMeet(r, defs, n, lv){
  let met = false, minLvl = Infinity;
  const keysOf = typeof ux8CardSkillKeys === 'function' ? ux8CardSkillKeys : ui18CardSkillKeys, baseOf = d=> Math.max(typeof cardBaseLevel === 'function' ? cardBaseLevel(d) : 0, lv || 0);
  (r.ids || []).forEach(id=>{ const d = defs[id]; if(!d) return; const x = keysOf(d).find(q=> q.key === r.key); if(!x) return;
    if(x.lvl > baseOf(d)) minLvl = Math.min(minLvl, x.lvl); else if(!ui28SkillHiddenOnMap(r.key, d, n)) met = true; });
  return {met, lvl: Number.isFinite(minLvl) ? minLvl : 0};
}
function ui35CodexOf(mapId){ try{ const e = UI35_CODEX[mapId]; if(!e) return null; const m = new Map(); (e.sig || []).forEach(k=>{ if(skillDefOf(k)) m.set(k, 'sig'); }); (e.side || []).forEach(k=>{ if(skillDefOf(k) && !m.has(k)) m.set(k, 'side'); }); return {map: m, e}; }catch(x){ return null; } }
function eng35TileAttrs(key, label, text, ctx, aria){
  return `data-eng35-key="${escapeAttr(key)}" data-eng35-text="${escapeAttr(text || '')}" data-eng35-ctx="${escapeAttr(ctx || '')}" tabindex="0" aria-label="${escapeAttr(aria || (label + (text ? ': ' + text : '') + (ctx ? ' (' + ctx + ')' : '')))}"`;
}
function eng35TipShow(t){
  if(!t || !t.dataset) return; if(!eng35TipEl){ eng35TipEl = document.createElement('div'); eng35TipEl.className = 'eng35-sk-tip'; eng35TipEl.setAttribute('role', 'tooltip'); eng35TipEl.id = 'eng35SkTip'; document.body.appendChild(eng35TipEl); }
  eng35TipEl.innerHTML = eng35SkillTipHTML(t.dataset.eng35Key, t.dataset.eng35Text, t.dataset.eng35Ctx); eng35TipEl.hidden = false; t.setAttribute('aria-describedby', 'eng35SkTip');
  const r = t.getBoundingClientRect(), w = Math.min(340, window.innerWidth - 16); eng35TipEl.style.maxWidth = w + 'px';
  const h = eng35TipEl.offsetHeight, below = r.bottom + 6 + h <= window.innerHeight || r.top - 6 - h < 0;
  eng35TipEl.style.top = Math.max(8, below ? r.bottom + 6 : r.top - 6 - h) + 'px';
  eng35TipEl.style.left = Math.max(8, Math.min(window.innerWidth - eng35TipEl.offsetWidth - 8, r.left)) + 'px';
}
function ms1Rows(mapId){
  const m = ((MAP_SWAPS && MAP_SWAPS.maps) || []).find(x=> x.id === mapId), rows = []; if(!m) return rows;
  m.add.forEach(a=>{ if(a.cards.length) a.cards.forEach(c=> rows.push({sid: m.n + ':a:' + a.key + ':' + c.id, kind: 'add', skill: a.skill, id: c.id, why: c.why, yes: [[m.id, c.id]], no: []}));
    else if(a.concept) rows.push({sid: m.n + ':a:' + a.key + ':' + a.concept.id, kind: 'concept', skill: a.skill, id: a.concept.id, concept: a.concept, why: a.concept.role, yes: [[m.id, a.concept.id]], no: []}); });
  m.remove.forEach(r=> rows.push({sid: m.n + ':r:' + r.card, kind: r.kind === 'stuck' ? 'drop' : r.kind, to: r.to, skill: r.skill, id: r.card, why: r.text + '. ' + r.why, yes: r.yes, no: r.no}));
  if(m.replace) m.replace.cards.forEach(c=> rows.push({sid: m.n + ':p:' + c.id, kind: 'rep', skill: '', id: c.id, why: c.why, yes: [[m.id, c.id]], no: []}));
  const on = (mid, id)=>{ try{ return ui37FlagOf(mid, id) === 'yes' || mpEntry(mid).cards.includes(id); }catch(e){ return false; } };
  const matched = r=> r.kind !== 'keep' && r.yes.every(([mid, id])=> on(mid, id)) && r.no.every(([mid, id])=> !on(mid, id));
  const done = ms1Done(); return rows.filter(r=> !done[r.sid] && !matched(r));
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
function ui22McTile(id, defs, role, label, fight){
  return ui39PlainTileHTML(id, defs, '', {cls: `ui40-tile ui22-rwt is-${role}`, pills: `<b class="ui47-used ui22-fight" title="${escapeAttr(fight.name)}" aria-label="${escapeAttr(fight.code + ' ' + fight.name)}" data-ui22-fight="${escapeAttr(fight.code)}">${escapeHtml(fight.code)}</b><b class="ui22-pill ui47-role is-${role}" data-ui22-role="${role}">${escapeHtml(label)}</b>`});
}
function rw3Row(){ const s = rw3State, o = x=> (x && typeof x === 'object' && !Array.isArray(x)) ? x : {}; return {kind: 'reward3', r: o(s.r), f: o(s.f), node: o(s.node), n: o(s.n)}; }
function rw3PillHTML(id, d){ return rw3IsReward(d) ? `<b class="rv2-pill is-rw3" title="${escapeAttr(TX('ui.rw3-elsewhere', {code: rw3CodeOf(id)}))}">🎁 ${escapeHtml(TX('ui.ui22-role-reward'))}</b>` : ''; }
function mc3TutList(){ return [...new Set(ui43TutorialCards().concat([...mc3DeckCards().keys()]))]; }
function mc3TutSet(){ if(!mc3TutMemo || Date.now() - mc3TutMemo.at > 400) mc3TutMemo = {at: Date.now(), set: new Set(mc3TutList())}; return mc3TutMemo.set; }
function ar1WantsOf(mapId){ const e = ar1Local[mapId]; return e && Array.isArray(e.wants) ? e.wants.filter(w=> w && typeof w.skill === 'string' && w.skill) : []; }
function ui29Save(){ try{ localStorage.setItem(UI29_PICKS_KEY, JSON.stringify(ui29Picks)); localStorage.setItem(UI29_ADD_KEY, JSON.stringify(ui29Added)); }catch(e){} }
function ui29Plan(){ const p = (typeof PACK_PLAN !== 'undefined' && PACK_PLAN) || null; return p && p.packs ? p : {packs: {}, sources: {}, zones: [], achievements: {}}; }
function ui29OtherName(k){ return ({starter: TX('ui.ui29-list-starter'), base: TX('ui.ui29-list-base'), otters: TX('ui.ui29-list-otters'), hummingbirds: TX('ui.ui29-list-hummingbirds'), shared: TX('ui.ui29-list-shared')})[k] || k; }
function ui29ListCards(l, defs){
  const ok = ui29Ok(defs);
  if(l.kind === 'shop' || l.kind === 'unsold') return ui29Sort([...new Set(packCardPool(defs, l.pool, true))].filter(ok), defs);
  if(l.kind === 'faction'){ const want = {otters: '', hummingbirds: 'tribes', shared: 'shared'}[l.key];
    return ui29Sort(Object.keys(defs).filter(id=>{ if(!ok(id) || isUnattainable(defs[id])) return false; const s = cardSourceOf(defs[id]); if(s.kind !== 'pack' || Number(s.tier) !== 11) return false; const side = s.side === 'tribes' || s.side === 'shared' ? s.side : ''; return side === want; }), defs); }
  if(l.kind === 'starter') return ui29Sort(Object.keys(ui29StarterPicks()).filter(ok), defs);
  if(l.kind === 'base') return ui29Sort(Object.keys(defs).filter(id=> ok(id) && cardSourceOf(defs[id]).kind === 'base' && defs[id].cardType !== 'spell' && defs[id].cardType !== 'field'), defs);
  return [];
}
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
function sbRarityRank(k){ const ladder = RARITY_DEFS.filter(r=> !r.as).map(r=> r.key), d = RARITY_DEFS.find(r=> r.key === k); return Math.max(0, ladder.indexOf(d && d.as ? d.as : (k || 'common'))); }
function sbBudget(d, cfg){ return sbBudgetAt(d, cfg, cardBaseLevel(d)); }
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
function testKitDefaultState(){
  return {
    sel: TESTKIT_CARD_ID, search: '', attack: 1, health: 100, dmgType: 'physical',
    skills: {}, extraEffects: {}, skillSearch: '', others: 'random', speed: 1,
    running: true, fieldNo: 0, round: 0, lastReason: '', counts: {}, busy: false, token: 0,
    stall: 0, subjectUid: null, triggers: [], tour: -1, manualTarget: 'subject', hook: 'perTurn',
  };
}
function testKitSelectOpts(sd){ const o = typeof sd.selectOptions==='function' ? sd.selectOptions() : sd.selectOptions; return Array.isArray(o) ? o : []; }
function testKitBuildDefs(){
  const e = JSON.parse(JSON.stringify(testKit.extraEffects||{}));
  testKitSkillDefs().forEach(sd=>{ if(testKit.skills[sd.key]!==undefined){ try{ sd.apply(e, testKit.skills[sd.key]); }catch(err){} } });
  if((testKit.triggers||[]).length) e.triggers = [...(e.triggers||[]), ...JSON.parse(JSON.stringify(testKit.triggers))];
  testKitDefsOverlay = {
    [TESTKIT_CARD_ID]: {id:TESTKIT_CARD_ID, name:'Test Card', icon:'🧪', attack:Math.max(0, Number(testKit.attack)||0), health:Math.max(1, Number(testKit.health)||1), cost:0, wait:0, rarity:'common', dmgType:testKit.dmgType||'physical', effects:e, token:true, test:true, flavor:'Built in the Test Kit.'},
    [TESTKIT_DUMMY_ID]: {id:TESTKIT_DUMMY_ID, name:'Training Dummy', icon:'🎯', attack:0, health:30, cost:0, wait:0, rarity:'common', dmgType:'physical', effects:{}, token:true, test:true, flavor:'Takes hits. Never hits back.'},
  };
}
function testKitPickerRowsHTML(){
  const defs = getCardDefs();
  const q = (testKit.search||'').trim().toLowerCase();
  let ids = Object.keys(defs).filter(id=> id!==TESTKIT_CARD_ID && id!==TESTKIT_DUMMY_ID && !isHofVariant(defs[id]));
  if(q) ids = ids.filter(id=> (defs[id].name||'').toLowerCase().includes(q) || id.includes(q));
  ids.sort((a,b)=> defs[a].name.localeCompare(defs[b].name));
  const shown = ids.slice(0, 80);
  const testRow = `<div class="tk-opt tk-opt-test ${testKit.sel===TESTKIT_CARD_ID?'is-sel':''}" role="option" aria-selected="${testKit.sel===TESTKIT_CARD_ID}" data-tkid="${TESTKIT_CARD_ID}" tabindex="-1"><span class="tk-opt-ico">🧪</span><span class="tk-opt-name">Test Card <small>(custom)</small></span><span class="tk-opt-stats">⚔${testKit.attack} ❤${testKit.health}</span></div>`;
  const rows = shown.map(id=>{ const d = defs[id];
    return `<div class="tk-opt ${testKit.sel===id?'is-sel':''}" role="option" aria-selected="${testKit.sel===id}" data-tkid="${escapeAttr(id)}" tabindex="-1"><span class="tk-opt-ico">${cardIcoHTML(d)}</span><span class="tk-opt-name">${escapeHtml(d.name)}${d.locked?' 🔒':''}</span><span class="tk-opt-stats">⚔${d.attack||0} ❤${d.health||0}</span></div>`; }).join('');
  const more = ids.length>shown.length ? `<div class="tk-more">…${ids.length-shown.length} more — keep typing to narrow it down.</div>` : (!ids.length ? `<div class="tk-more">No cards match “${escapeHtml(testKit.search)}”.</div>` : '');
  return testRow + rows + more;
}
function testKitSelectedSummaryHTML(){
  const d = getCardDefs()[testKit.sel]; if(!d) return '';
  const lines = (()=>{ try{ return describeEffects(d).filter(l=>!/^Costs /.test(l)).map(escapeHtml).join('<br>'); }catch(e){ return ''; } })();
  return `<div class="tk-summary"><div class="tk-summary-ico">${cardIcoHTML(d)}</div><div><div class="tk-summary-name">${escapeHtml(d.name)}</div><div class="tk-summary-stats">⚔ ${d.attack||0} · ❤ ${d.health||0}${d.dmgType && d.dmgType!=='physical' ? ' · '+escapeHtml(d.dmgType) : ''}</div>${lines?`<div class="tk-summary-fx">${lines}</div>`:''}</div></div>`;
}
function testKitRefreshTransport(){ const el = document.getElementById('tkTransport'); if(el && testKit){ el.innerHTML = testKitTransportHTML(); wireTestKitTransport(); } }
function wireTestKitTransport(){
  const m = matchState;
  const play = document.getElementById('tkPlayBtn'); if(play) play.onclick = ()=>{ testKit.running = !testKit.running; testKitRefreshTransport(); testKitRefreshStatus(); };
  const step = document.getElementById('tkStepBtn'); if(step) step.onclick = ()=>{ if(!testKit.running) testKitPlayRound(testKit.token); };
  const reset = document.getElementById('tkResetBtn'); if(reset) reset.onclick = ()=> testKitRequestReset('Manual reset');
  document.querySelectorAll('[data-tkspeed]').forEach(b=> b.onclick = ()=>{
    testKit.speed = Number(b.getAttribute('data-tkspeed')); if(matchState) matchState.speedMult = testKit.speed; testKitSavePrefs(); testKitRefreshTransport();
  });
}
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
function fxlProbe(sc, bare, steps, seed){
  try{
    const {E, P} = fxlNewEngine(sc, fxlDefs(sc, bare), seededRng(seed || 4242)), so = id=> id===1?'A':'B', stats = {}, roles = fxlPopulate(E, P, so, stats, sc, []);
    let round = 1; for(let i = 0; i < (sc.pre||0); i++){ round++; E.roundStart(P, round, so, stats, []); }
    const ev = []; (steps || sc.steps).forEach(st=>{ round = fxlStepSilent(E, P, so, stats, roles, st, round, ev, sc); });
    const state = [1, 2].map(pid=> E.allBoardCards(P[pid]).map(c=> Object.keys(c).filter(k=> !/uid/i.test(k) && c[k] != null && typeof c[k] !== 'object' && typeof c[k] !== 'function').sort().map(k=> k + '=' + c[k]).join(',')).sort().join(';')).join('||');
    return {ev, sig: fxlSig(ev), state, both: fxlSig(ev) + '##' + state};
  }catch(e){ return {ev:[], sig:'error:' + e.message, error:e}; }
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
function fxlArrangeLayout(root){
  if(!fxLib || !fxLib.ui) return;
  root.classList.add('fxlib-mode');
  const stage = document.createElement('div'); stage.className = 'fxl-stage';
  ['.top-play-row', '.battlefield', '.bottom-play-row'].forEach(sel=>{ const el = root.querySelector(':scope > ' + sel); if(el) stage.appendChild(el); });
  const main = document.createElement('div'); main.className = 'fxl-main';
  main.append(fxLib.ui.info, fxLib.ui.controls, stage, fxLib.ui.log);
  const layout = document.createElement('div'); layout.className = 'fxl-layout';
  layout.append(fxLib.ui.list, main);
  root.insertBefore(layout, root.firstChild);
}
function rarityLabelOf(k){ const r = RARITY_DEFS.find(x=> x.key===k); return r ? r.label : k; }
function packsetSugList(){ return (PACKSET_SUG && PACKSET_SUG.bonus) || []; }
function packsetStatusText(){ return !packsetStatus ? '' : packsetStatus.ok ? '☁️ ' + TX('ui.ui37-saved-cloud') : '💾 ' + TX('ui.ui37-saved-local'); }
function packsetStarts(pk, seq){
  const cuts = packsetState.cuts || {}, out = [0];
  PACKSET_PANELS[pk].tiers.slice(1).forEach(t=>{ const c = cuts[String(t)]; let i = c === '~' ? seq.length : c ? seq.findIndex(x=> x.id === c) : -1;
    if(i < 0){ const lo = packMapRange(t)[0]; i = seq.findIndex(x=> x.n >= lo); if(i < 0) i = seq.length; }
    out.push(Math.max(i, out[out.length - 1])); });
  return out;
}
function packsetCommit(){ packsetState.localAt = Date.now(); packsetRecompute(); packsetSave(); packsetPublish(); packIndexReset(); try{ if(packsetLive) packsetLive.draw(); }catch(e){} }
function deckCopyProblemText(p){ const d = getCardDefs()[p.id] || {}; return p.n > p.cap ? TX('toast.pg-deck-over-copy-limit', {name: d.name || p.id, n: p.n, cap: p.cap, rarity: _t(rarityDef(d.rarity || 'common').label)}) : TX('toast.pg-deck-over-owned', {name: d.name || p.id, n: p.n, owned: p.owned}); }
function skinsOwnedFor(id){ try{ return window.UnitFX ? UnitFX.skinsFor(id).filter(k=> k.owned) : []; }catch(e){ return []; } }
function legacyDeckLooks(counts){
  const o = {};
  Object.keys(counts || {}).forEach(id=>{ const n = counts[id] | 0; if(n <= 0) return; const l = {};
    const sh = Math.min(n, shinyCopiesOwned(id)); if(sh) l.shiny = sh;
    let sk = null; try{ sk = window.UnitFX && UnitFX.equippedSkin(id); }catch(e){} if(sk && n - sh > 0) l['skin:' + sk] = 1;
    if(Object.keys(l).length) o[id] = l; });
  return o;
}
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
function carryCardLook(m, handUid, boardUid, defId){
  if(!m || handUid == null || boardUid == null || !defId || !lookModeOk(m)) return '';
  const look = cardLookOf(m, handUid, defId);
  delete m.cardLooks[String(handUid)];
  m.cardLooks[String(boardUid)] = {d: defId, l: look};
  return look;
}
function copyGroupsOf(id){
  const copies = myCardCopies[id] || [], groups = new Map();
  copies.forEach(c=>{ const k = c && c.foil ? (c.finish || 'auto') : 'plain'; if(!groups.has(k)) groups.set(k, {key:k, copy:c, n:0}); groups.get(k).n++; });
  if(!groups.size) groups.set('plain', {key:'plain', copy:null, n:0});
  return [...groups.values()].sort((a,b)=> (a.key==='plain' ? -1 : b.key==='plain' ? 1 : a.key.localeCompare(b.key)));
}
function neFanSkins(id){ return skinsOwnedFor(id); }
function neFanClose(){ if(!neFanState) return; clearTimeout(neFanState.t); const f = neFanState.el; neFanState = null; if(f){ f.classList.add('is-out'); setTimeout(()=> f.remove(), reducedMotion() ? 0 : 140); } }
function neFanOpen(id, host){
  if(neFanState && neFanState.id === id && neFanState.el && neFanState.el.isConnected){ neFanState.host = host; clearTimeout(neFanState.t); return; }
  neFanClose();
  const f = document.createElement('div'); f.className = 'ne-fan'; f.setAttribute('role', 'dialog'); f.setAttribute('aria-label', TX('ui.ne-fan-title', {name: (getCardDefs()[id] || {}).name || id}));
  f.innerHTML = neFanHTML(id); document.body.appendChild(f); try{ decorateHolo(f); }catch(e){}
  neFanState = {id, host, el: f, t: 0}; neFanPlace(f, host);
  f.addEventListener('pointerenter', ()=>{ if(neFanState) clearTimeout(neFanState.t); });
  f.addEventListener('pointerleave', e=>{ if(e.pointerType === 'mouse') neFanLater(); });
  f.addEventListener('click', e=>{ e.stopPropagation(); const b = e.target.closest('[data-ne-copy], [data-ne-skin]'); if(!b || !neFanState) return;
    const fid = neFanState.id;
    if(b.classList.contains('is-in')){ denyShake(b); floatText(b, TX('ui.ne-fan-in-deck'), 'debuff'); return; }
    if(b.dataset.neSkin){ if(neLookClick) neLookClick({}, fid, b.dataset.neSkin); return; }
    if(neFanAddCopy) neFanAddCopy(fid, b.dataset.neCopy, b); });
}
function ui35DeckChipHTML(id, d, look, k){
  const tip = d.name + (look ? ' (' + lookLabel(id, look) + ')' : '') + ' \u00d7' + k + ': click to add one, Shift+click to take one out';
  return `<span class="dchip ui35-dchip ${look ? 'is-look' : ''}" draggable="true" data-defid="${id}" ${look ? `data-look="${escapeAttr(look)}"` : ''} title="${escapeAttr(tip)}">${cardChipHTML(d, {noDefid: true, label: d.name + ' \u00d7' + k})}<b class="ui35-n">\u00d7${k}</b>${look ? `<span class="look-tag" aria-hidden="true">${look === 'shiny' ? '\u2726' : '\ud83c\udfa8'}</span>` : ''}<button type="button" class="dchip-minus" data-minus="${id}" ${look ? `data-minus-look="${escapeAttr(look)}"` : ''} aria-label="Take one ${escapeAttr(d.name)} out" title="Take one out">\u2212</button></span>`;
}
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
function tutCombatLines(){
  const m = matchState, bf = document.getElementById('battlefieldEl'); if(!m || !bf) return;
  const uids = allCardsOnBoard(m.players[1]).filter(c=> c.hp > 0 && !c.gap).map(c=> c.uid);
  const rr = el=>{ const r = el.getBoundingClientRect(); return `${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.width)}`; };
  const sig = uids.join('.') + '|' + rr(bf) + '|' + [...bf.querySelectorAll('.board-card[data-uid], [data-hpribbon]')].map(rr).join(';');
  const svg = document.getElementById('facingSvg');
  if(sig === tutCombatLinesSig && svg && svg.childElementCount) return;
  tutCombatLinesSig = sig; showFacingAll(uids);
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
function leaderSummonableNow(m, me){
  try{ if(!m || !me || !m.leaderDefId || m.leaderUid!=null || m.caged) return false; if(me.id && me.id !== myPidInMatch(m)) return false;
    return m.engine.canPlay(me, m.leaderDefId, null); }catch(e){ return false; }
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
function fightPaletteFromArt(url){
  return new Promise(res=>{
    const img = new Image(); img.decoding = 'async';
    img.onload = ()=>{ try{ const c = document.createElement('canvas'); c.width = c.height = 8; const g = c.getContext('2d', {willReadFrequently:true}); g.drawImage(img, 0, 0, 8, 8);
      const d = g.getImageData(0, 0, 8, 8).data, avg = (y0, y1)=>{ const s = [0, 0, 0]; let n = 0; for(let y = y0; y < y1; y++) for(let x = 0; x < 8; x++){ const i = (y*8 + x)*4; s[0] += d[i]; s[1] += d[i+1]; s[2] += d[i+2]; n++; } return s.map(v=> v/n).concat(1); };
      res([avg(0, 4), avg(4, 8)]); }catch(e){ res(null); } };
    img.onerror = ()=> res(null); img.src = url; });
}
function cancelBattlefieldRecenter(){
  if(battlefieldPanRecenterTimer){ clearTimeout(battlefieldPanRecenterTimer); battlefieldPanRecenterTimer = null; }
}
function rzFocus(g, z){
  const F = g.F, O = g.O, yc = (g.top + g.bot) / 2;
  return rzClamp(g, z, F.l + F.w / 2 - O.x - z * (g.xc - O.x), F.t + F.h / 2 - O.y - z * (yc - O.y));
}
function ritualChipHTML(c, pid){
  try{ const m = matchState; if(!m || !m.engine.ritualProgress || c.ritualDone) return '';
    const pr = m.engine.ritualProgress(m.players[pid || 1], c); if(!pr) return '';
    const part = (ico, [have, need])=> need ? `<span class="${have>=need ? 'ok' : ''}">${ico}${Math.min(have, need)}/${need}</span>` : '';
    return `<div class="ritual-chip" title="Ritual: it acts once these are met (counted since it arrived): units perished, cards drawn, bramble damage dealt">${part('☠', pr.perished)}${part('🂠', pr.drawn)}${part('🏰', pr.castleDamage)}</div>`;
  }catch(e){ return ''; }
}
function rc1SyncChainPips(el, c){ const old = el.querySelector('.chain-pips'), html = rc1ChainPipsHTML(c);
  if(!html){ if(old) old.remove(); return; } if(old && old.children.length === Math.min(6, c.chains)) return;
  const t = document.createElement('div'); t.innerHTML = html; if(old) old.replaceWith(t.firstChild); else { const tile = el.querySelector('.card-tile') || el; tile.appendChild(t.firstChild); } }
function rt1Conds(c){ try{ const m = matchState, live = rt1Live(c); if(!m || !m.engine || !m.engine.ritualProgress || !live) return null;
  const pl = [m.players[1], m.players[2]].find(p=> p && [...p.row.left, ...p.row.center, ...p.row.right].includes(live)); const pr = pl && m.engine.ritualProgress(pl, live); if(!pr) return null;
  return RITUAL_CONDS.filter(q=> pr[q.k] && pr[q.k][1] > 0).map(q=>{ const [have, need] = pr[q.k]; return {k: q.k, ico: q.ico, have: Math.min(have, need), need, met: have >= need}; }); }catch(e){ return null; } }
function rt1Sync(el, c){ const tile = el && el.querySelector('.card-tile'); if(!tile) return; const old = tile.querySelector(':scope > .rt1-rite'), html = rt1RiteHTML(c);
  if(!html){ if(old) old.remove(); return; } const sig = (html.match(/data-sig="(\d*)"/) || [])[1]; if(old && old.dataset.sig === sig) return;
  const t = document.createElement('div'); t.innerHTML = html; if(old) old.replaceWith(t.firstChild); else tile.insertBefore(t.firstChild, tile.querySelector(':scope > .ritual-chip')); }
function chargeBadgeHTML(c, d){
  const cp = chargeParts((d && d.effects || {}).charge); if(!cp || !cp.act || !c || c.wait > 0 || c.frozen > 0) return '';
  const lc = c.chargeLeft != null ? c : liveEngineCardByUid(c.uid); const left = lc && lc.chargeLeft != null ? lc.chargeLeft : null; if(left == null) return '';
  const r = 8, circ = 2*Math.PI*r, off = (circ * (1 - Math.max(0, Math.min(1, left / cp.n)))).toFixed(2);
  return `<div class="chargebadge" data-charge-n="${cp.n}" title="${escapeAttr(chargeLabel(d.effects.charge))}: ${left} more upkeep${left===1?'':'s'}">
      <svg class="wait-ring" viewBox="0 0 20 20" aria-hidden="true"><circle class="wait-ring-bg" cx="10" cy="10" r="${r}"></circle><circle class="wait-ring-fg" cx="10" cy="10" r="${r}" style="stroke-dasharray:${circ.toFixed(2)}; stroke-dashoffset:${off}"></circle></svg>
      <span class="wait-num">${left}</span></div>`;
}
function fogChipsHTML(d, skillKey){
  const q = `<span class="abadge"><span class="skill-q fog-q" title="${escapeAttr(TX('ui.fog-hidden'))}">?</span></span>`;
  let one = '';
  if(skillKey){ const v = ((d && d.effects) || {})[skillKey]; one = `<span class="abadge fog-peek-chip"><span class="ab-sk" data-sk="${escapeAttr(skillKey)}">${iconHTML(skillKey, SKILL_ICON[skillKey] || '✦')}${typeof v === 'number' && v > 1 ? v : ''}</span></span>`; }
  return `<div class="badges badge-slots fog-chips">${one}${q}</div>`;
}
function nodeTreatmentKind(node){ const k = node ? baseKind(node.kind||'') : ''; return (k==='boss' || k==='finalboss' || k==='raidboss') ? 'boss' : k==='elite' ? 'elite' : ''; }
function fightTreatmentClass(pid){ return fightTreatmentKind(pid)==='elite' ? 'elite-polish' : ''; }
function vis3ShieldAmount(c){ return c ? Math.max(0, (Number(c.shield) || 0) + (Number(c.tempHp) || 0) + (Number(c.tempHpR) || 0)) : 0; }
function vis4ShieldBreak(el){
  if(!el || !hasGsap() || reducedMotion() || !fxAtLeast('low')) return;
  const {r, c} = vis4ShieldRect(el, 'is-break');
  const tl = gsap.timeline({onComplete:()=> r.remove()}); tl.to(r, {opacity:1, scale:1.03, duration:.07}).to(r, {opacity:0, duration:.1, delay:.12});
  tl.add(()=>{ const N = 6; for(let i = 0; i < N; i++){ const col = i % 3, row = Math.floor(i / 3), pw = c.w / 3, ph = c.h / 2, px = c.x - c.w/2 + pw * (col + .5), py = c.y - c.h/2 + ph * (row + .5);
      const p = en2Layer('', 'vis4-shield-pane'); gsap.set(p, {x:px, y:py, xPercent:-50, yPercent:-50, width:pw - 3, height:ph - 3, opacity:.95, rotation:0});
      const ang = Math.atan2(py - c.y, px - c.x), dist = Math.max(c.w, c.h) * (.22 + Math.random() * .12);
      gsap.to(p, {x: px + Math.cos(ang) * dist, y: py + Math.sin(ang) * dist + c.h * .12, rotation: (Math.random() * 2 - 1) * 28, opacity:0, scale:.8, duration:.55, ease:'power2.out', onComplete:()=> p.remove()}); }
    try{ const t = el.querySelector('.card-tile') || el; t.animate([{filter:'brightness(1.5)'}, {filter:'brightness(1)'}], {duration:220}); }catch(e){} }, .12);
}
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
function ui7IsHeld(c){ return !!c && HELD_STATUSES.some(k=> c[k] > 0); }
function eng33PlayingDeadChip(){ const t = escapeAttr(TX('ui.eng33-playing-dead')); return `<span class="abadge playing-dead" title="${t}" aria-label="${t}">😵</span>`; }
function ui30StackTick(uid, kind){ UI30_TICK[uid + ':' + kind] = Date.now(); if(!ui30TickOn() || typeof boardCardEl !== 'function') return false;
  const el = boardCardEl(uid), pip = el && el.querySelector('.abadge.' + kind); if(!pip) return false;
  pip.classList.remove('ui30-tick'); void pip.offsetWidth; pip.classList.add('ui30-tick'); setTimeout(()=> pip.classList.remove('ui30-tick'), 460); return true; }
function ui14ChipCount(b){ return String(b).replace(/([^\d+\-−])1<\/span>$/, '$1</span>'); }
function statusChipsHTML(badges){
  if(!badges || !badges.length) return '';
  badges = badges.map(ui14ChipCount);
  const n = badges.filter(b=> !/abadge en20-water/.test(b)).length, over = STATUS_CHIP_SLOTS.filter(k=> n > k);
  const more = over.length ? `<span class="sc-more" aria-hidden="true" ${over.map(k=> `data-m${k}="+${n - k + 1}"`).join(' ')}></span>` : '';
  return `<div class="badges-bottom status-chips${over.map(k=> ' o' + k).join('')}">${badges.join('')}${more}</div>`;
}
function isAngelDef(d){ if(!d) return false; const all = [].concat(d.archetypes || [], d.species || [], d.subtype || [], d.subtypes || [], d.type || []);
  return all.some(x=> /^(arch)?angel(s|ic)?$/i.test(String(x).trim())); }
function dangerState(){ let st = null; try{ st = JSON.parse(localStorage.getItem(DANGER_STATE_KEY) || 'null'); }catch(e){} return (st && typeof st === 'object') ? st : {step: Math.max(0, DANGER_LADDER.indexOf(dangerFrom())), used: 0}; }
function beatenCards(){ try{ return new Set(JSON.parse(localStorage.getItem(BEATEN_KEY) || '[]')); }catch(e){ return new Set(); } }
function markBeaten(ids){ const b = beatenCards(); let ch = false; (ids||[]).forEach(id=>{ if(id && !b.has(id)){ b.add(id); ch = true; } }); if(ch) try{ localStorage.setItem(BEATEN_KEY, JSON.stringify([...b])); }catch(e){} }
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
function needsPrayerOffer(m, pl, hc){
  const E = m && m.engine; if(!E || !E.prayerOf || !pl || !hc) return false;
  return !E.canPlay(pl, hc.defId, hc.uid) && E.isEcclesiaDef(hc.defId) && E.prayerOfferReady(pl) && pl.hand.length > 1 && E.canPlay(pl, hc.defId, hc.uid, 0, 1);
}
function pitchSpentNow(){ const m = matchState; if(!m || !m.players) return false; const me = m.players[viewerHandPid(m)]; return !!(me && me.discardUsedThisTurn); }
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
function eng23FeedCfgApp(v){ const d = {feeds: 3, repair: 3, attack: 1}; const o = (v && typeof v === 'object') ? v : (v === true ? {} : {feeds: Number(v)});
  ['feeds', 'repair', 'attack'].forEach(k=>{ if(o[k] != null && Number.isFinite(Number(o[k]))) d[k] = Math.max(0, Math.round(Number(o[k]))); }); return d; }
function eng23TurnOk(m){ return !!(eng23ActsOn(m) && !m.resolving && !m.awaitingPass && !m._committing && !m._upkeep && activePlayerId(m) === viewerHandPid(m)); }
function eng23OpenBoltPicker(btn){
  const m = matchState; if(!eng23TurnOk(m)) return; const pid = activePlayerId(m), pl = m.players[pid], foe = m.players[pid === 1 ? 2 : 1];
  if(!m.engine.eng23CanAim(pl)){ denyShake(btn); return; }
  document.querySelectorAll('.eng23-bolt-pick').forEach(x=> x.remove());
  const defs = getCardDefs(), units = [...foe.row.left, ...foe.row.center, ...foe.row.right].filter(c=> c && !c.gap && c.hp > 0 && !rc1InRitual(c)  ).sort((a, b)=> a.slot - b.slot);
  const used = new Set(units.map(c=> c.slot)), open = [0, -1, 1, -2, 2].find(s=> !used.has(s));
  const rows = units.map(c=> `<button type="button" class="btn small" data-eng23-slot="${c.slot}">${escapeHtml((defs[c.defId] || {}).name || c.defId)} <small>❤${c.hp}</small></button>`);
  if(open != null && units.length < 3) rows.push(`<button type="button" class="btn small" data-eng23-slot="${open}">🏰 ${escapeHtml(TX('ui.eng23-bolt-bramble'))}</button>`);
  const box = document.createElement('div'); box.className = 'eng23-bolt-pick'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', TX('ui.eng23-bolt-pick'));
  box.style.cssText = 'position:fixed;z-index:700;background:var(--panel,#2a2218);color:var(--ink,#f3e9d2);border:1px solid rgba(255,255,255,.25);border-radius:10px;padding:8px;display:flex;flex-wrap:wrap;gap:6px;max-width:min(92vw,420px)';
  box.innerHTML = `<b style="width:100%">🎯 ${escapeHtml(TX('ui.eng23-bolt-pick'))}</b>${rows.join('') || `<span>${escapeHtml(TX('ui.eng23-bolt-none'))}</span>`}<button type="button" class="btn small" data-eng23-cancel="1">✕</button>`;
  document.body.appendChild(box); const r = btn.getBoundingClientRect(); box.style.left = Math.max(8, Math.min(innerWidth - box.offsetWidth - 8, r.left)) + 'px'; box.style.top = Math.max(8, r.top - box.offsetHeight - 8) + 'px';
  box.addEventListener('click', async e=>{ const b = e.target.closest('button'); if(!b) return; box.remove(); if(b.dataset.eng23Slot != null) await eng23AimedBolt(Number(b.dataset.eng23Slot)); });
}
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
function dbgSave(){ dbgSaveT = 0; if(!dbgCur) return; try{
  let s = JSON.stringify(dbgCur); while(s.length > DBGJ_DEVICE_MAX && dbgCur.log.length > 200){ dbgCur.log.splice(100, Math.ceil(dbgCur.log.length / 4)); s = JSON.stringify(dbgCur); }
  const all = dbgLoad().filter(g=> g && g.game !== dbgCur.game); all.unshift(dbgCur); localStorage.setItem(DBGJ_KEY, JSON.stringify(all.slice(0, DBGJ_KEEP))); }catch(e){} }
async function dbgUpload(why, jj){
  const j = jj || dbgCur; if(!dbgOn() || !j || typeof sbClient === 'undefined' || !sbClient || !isSignedIn() || !cloudUserId) return false;
  if(dbgUpBusy){ if(why !== 'hidden') dbgUpNext = {why, j}; return false; }
  if(why === 'hidden' && Date.now() - dbgUpAt < 20000) return false;
  dbgUpBusy = true; dbgUpAt = Date.now(); dbgSave();
  try{
    const ctx = await dbgRowContext(j), m = typeof matchState !== 'undefined' ? matchState : null;
    const text = `[debug-game] ${j.node || j.mode} round ${(m && m.round) || '?'}: ${why}`.slice(0, 4000);
    const { data, error } = await sbClient.from('feedback').insert({category: 'other', text, context: ctx, user_id: cloudUserId}).select('id');
    if(error) return false;
    const id = data && data[0] && data[0].id; if(!id) return true;
    let l = null; try{ l = JSON.parse(localStorage.getItem(DBGJ_MINE_KEY) || 'null'); }catch(e){}
    if(!Array.isArray(l)){ const r = await sbClient.from('feedback').select('id, game:context->>game').eq('user_id', cloudUserId).eq('context->>kind', 'debug-game').order('created_at', {ascending: false}).limit(200); l = ((r && r.data) || []).filter(x=> x.id !== id); }
    l = [{id, game: j.game}].concat(l); const drop = l.filter((x, i)=> i >= DBGJ_ROWS || l.findIndex(y=> y.game === x.game) < i).map(x=> x.id);
    if(drop.length >= 5){ const { error: e2 } = await sbClient.from('feedback').delete().in('id', drop); if(!e2) l = l.filter(x=> !drop.includes(x.id)); }
    try{ localStorage.setItem(DBGJ_MINE_KEY, JSON.stringify(l.slice(0, 200))); }catch(e){}
    return true;
  }catch(e){ return false; } finally{ dbgUpBusy = false; if(dbgUpNext){ const nx = dbgUpNext; dbgUpNext = null; setTimeout(()=> dbgUpload(nx.why, nx.j), 0); } }
}
function battle1Finishing(m, on){ if(!!m.finishing === on) return; if(on){ m._finishSpeed = m.speedMult; m.speedMult = 20; } else m.speedMult = m._finishSpeed; m.finishing = on; syncFightTimeScale(m); }
function toggleGravePeek(pid, anchor){
  const m = matchState; if(!m || !anchor) return;
  const open = document.querySelector('.grave-peek');
  if(open && open.dataset.pid === String(pid)){ closeGravePeek(); return; }
  closeGravePeek();
  const pl = m.players[pid]; if(!pl) return;
  const mine = pid === viewerHandPid(m), grave = pl.graveyard || [], exile = pl.exile || [];
  const el = document.createElement('div'); el.className = 'grave-peek' + (mine ? ' is-mine' : ' is-theirs'); el.dataset.pid = String(pid);
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', (mine ? 'Your' : 'Enemy') + ' Graveyard');
  el.innerHTML = `<div class="gpk-body">
    <div class="gpk-grid">${grave.length ? zonePeekGroup(grave) : '<span class="gpk-empty" aria-label="Empty">💀</span>'}</div>
    ${exile.length ? `<div class="gpk-sep" role="separator" aria-label="${escapeAttr(EXILE_ZONE_NAME || 'Removal Zone')}" title="${escapeAttr(EXILE_ZONE_NAME || 'Removal Zone')}"><span>🌫</span></div><div class="gpk-grid">${zonePeekGroup(exile)}</div>` : ''}</div><span class="gpk-tail" aria-hidden="true"></span>`;
  { const most = Math.max(1, ...[...el.querySelectorAll('.gpk-grid')].map(g=> g.querySelectorAll('.gpk-mini').length)); el.style.setProperty('--gpk-cols', String(Math.min(6, most))); }
  document.body.appendChild(el);
  const r = anchor.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight, w = el.offsetWidth, h = el.offsetHeight;
  const left = Math.max(8, Math.min(r.left + r.width/2 - w/2, vw - w - 8));
  let top = mine ? r.top - h - 14 : r.bottom + 14; if(top < 8) top = Math.min(vh - h - 8, r.bottom + 14); if(top + h > vh - 8) top = Math.max(8, r.top - h - 14);
  el.style.left = left + 'px'; el.style.top = top + 'px';
  el.classList.toggle('tail-down', top + h <= r.top + 2);
  el.style.setProperty('--tail-x', Math.max(14, Math.min(w - 14, r.left + r.width/2 - left)) + 'px');
  if(!reducedMotion() && el.animate) el.animate([{opacity:0, transform:`translateY(${mine ? 6 : -6}px) scale(.96)`}, {opacity:1, transform:'none'}], {duration:160, easing:'ease-out'});
}
function vfxgDesperado(c, d){ if(!c || c.cageOf || !(c.hp > 0)) return false; d = d || (getCardDefs()[c.defId] || {}); return !!((d.effects || {}).desperado && isLowHp(c)); }
function currentCardByUid(uid){
  const m = matchState; if(!m) return null;
  const live = loose=>{ for(const pid of [1,2]){ const pl = m.players[pid]; if(!pl) continue;
    for(const side of ['left','center','right']){ const c = (pl.row[side]||[]).find(x=> loose ? String(x.uid)===String(uid) : x.uid===uid); if(c) return c; } } return null; };
  if(m.replayCards && m.replayCards[uid]){ if(m.replayRows) return m.replayCards[uid]; return live(true) || m.replayCards[uid]; }
  if(!m.replayRows && (m._arrivalShown || m._arrivalHold)){ const k = String(uid), s = m._arrivalShown && m._arrivalShown.get(k); if(s) return s;
    const lv = live(false); if(lv) return lv; const h = m._arrivalHold && m._arrivalHold.get(k); return (h && h.card) || null; }
  return live(false);
}
function pl2StatNum(el){ const m = /(-?\d+)\s*$/.exec((el && el.textContent || '').trim()); return m ? Number(m[1]) : null; }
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
function skyClassFor(tone, shade){ return 'sky-fx tone-' + tone + (shade ? ' nstep-' + shade : ''); }
function bfPillHTML(cls, ico, name, small, tipHTML, aria, newKey, newAlias){
  return `<button type="button" class="phase-pill bf-pill ${cls}" aria-expanded="false" aria-label="${escapeAttr(aria || name)}"><span aria-hidden="true">${ico}</span>${small ? `<small>${escapeHtml(small)}</small>` : ''}${newKey ? res3FieldNewHTML(newKey, newAlias)   : ''}<span class="tp-tip" role="tooltip">${tipHTML}</span></button>`;
}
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
function pitchLessonCostly(m){ const me = pitchLessonMine(m); return coachHandEl(d=> (d.cost||0) > (me.lumber||0)); }
function cos2Granted(ids){
  ids = (ids || []).filter(Boolean); if(!ids.length) return;
  showToast(ids.length === 1 ? TX('ui.cos2-toast-new', {name: _t(COS.item(ids[0]).name)}) : TX('ui.cos2-toast-new-n', {n: ids.length}), 'ok');
}
function cos2StatValue(id){
  const st = COS.stats(), ms = loadMatchStats(), defs = getCardDefs(), num = x=> Math.round(Number(x) || 0).toLocaleString();
  switch(id){
    case 'wins': return num(Math.max(ms.wins || 0, st.wins));
    case 'highestMap': { const n = cos2HighestMap(); return n >= 0 ? _t('Map {n}', {n}) : '-'; }
    case 'favouriteCard': { const c = COS.topOf(st.cardUse); return c && defs[c] ? _t(defs[c].name) : '-'; }
    case 'favouriteTribe': { const t = COS.topOf(st.tribeWins); return t ? t.charAt(0).toUpperCase() + t.slice(1) : '-'; }
    case 'arenaRating': return rankLabel('collection');
    case 'bestStreak': return num(Math.max(ms.bestWinStreak || 0, st.bestStreak));
    default: return num(st[id]);
  }
}
function expLook(cat){ const it = COS.item(COS.worn(cat)); return it ? it.glyph : ''; }
function p3Slug(it){ return it ? it.id.split(':')[1] : ''; }
function p3SendLook(ch, reply){ try{ if(ch) ch.send({type: 'broadcast', event: 'look', payload: Object.assign({reply: !!reply}, COS.publicLook())}); }catch(e){} }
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
function visibleFightKeys(){
  const p = loadConquestProgress(); const out = [];
  CONQUEST_MAPS.forEach(map=>{ if(!isMapUnlocked(map, p)) return; map.nodes.forEach((n,i)=>{ if(n.kind!=='tutorial' && isNodeVisible(map, n, i, p)) out.push(map.id+'|'+n.key); }); });
  return out;
}
function bossEmbersHTML(){ return `<div class="wl-embers" aria-hidden="true">${Array.from({length:14}, (_, k)=> `<i style="left:${(k*31 + 5)%100}%; --dx:${((k%5) - 2)*14}px; animation-delay:-${(k*0.55).toFixed(2)}s; animation-duration:${(4.5 + (k*1.3)%3.5).toFixed(1)}s"></i>`).join('')}</div>`; }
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
function loot1Gather(m){
  const L = m && m.loot1; if(!L || L.paid || !L.drops.length || m.rewardDuplicate) return Promise.resolve(false);
  L.paid = true;
  if(L.gold > 0) grantCurrency('gold', L.gold);
  if(L.shards > 0){ for(let i = 0; i < L.shards; i++) unlockCardForPlayer(LOOT1.shardId, 'materia');
    m.conquestMateriaEarned = Object.assign({}, m.conquestMateriaEarned || {}, {[LOOT1.shardId]: ((m.conquestMateriaEarned || {})[LOOT1.shardId] || 0) + L.shards}); }
  const pts = [];
  L.drops.forEach(d=>{ const h = LOOT1_EL.get(d); if(!h) return; if(h.isConnected){ const r = h.getBoundingClientRect(); if(r.width) pts.push({x: r.left + r.width/2, y: r.top + r.height/2}); } h.remove(); LOOT1_EL.delete(d); });
  if(fxLevel() === 'none' || !pts.length || !(L.gold > 0)) return Promise.resolve(true);
  return Promise.resolve(rewardRush({left: pts[0].x, top: pts[0].y, width: 0, height: 0}, {gold: L.gold}, {litter: pts})).then(()=> true, ()=> true);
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
function settleRestPose(el, n){
  if(!el || !el.isConnected || !hasGsap()) return;
  const parts = [el, el.querySelector('.card-tile')].filter(Boolean);
  if(el.matches('.falling, .burning, .bleeding, .dying, .is-scattering')) return;
  if(parts.some(x=> gsap.isTweening(x)) || el.style.position || el.matches('.is-entering, .is-attacking, .landing-impact, .ready-pulse')){ if((n || 0) < 15) setTimeout(()=> settleRestPose(el, (n || 0) + 1), 120); return; }
  parts.forEach(x=>{ if(x.style.transform || x.style.scale || x.style.translate || x.style.rotate) gsap.set(x, {clearProps:'transform,translate,rotate,scale'}); });
}
function handFlightSec(leader){
  const mult = (matchState && matchState.speedMult) || 1, hd = Math.max(0.12, entranceCardTweenDur(mult)*0.62);
  const lowFx = (typeof fxLevel === 'function' && fxLevel() === 'low') ? 0.6 : 1;
  return (leader ? Math.max(.3, hd*1.25) : Math.max(.12, hd*.82)) * lowFx;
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
function uip1Riser(defId){ try{ const d = getCardDefs()[defId]; return !!d && (uip1Bones(d) || /worm|grub|maggot|mole|larva|burrow|meerkat|skeleton|revenant|ghoul|lich\b/i.test(String(d.animal || '') + ' ' + defId)); }catch(e){ return false; } }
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
function ironWillVfx(el){ fx7Run(el, 1100, (add, r)=>{ add('rim', '--c:#b4c2d8;', [{opacity:0, transform:'scale(1.06)'}, {opacity:1, transform:'scale(1)', offset:.35}, {opacity:.5, offset:.75}, {opacity:0}], {still:true, ms:950, peak:.85});
  add('sheen', `left:${-r.width*.3}px; width:${r.width*.28}px;`, [{transform:'translateX(0) skewX(-18deg)', opacity:0}, {opacity:.9, offset:.25}, {transform:`translateX(${r.width*1.2}px) skewX(-18deg)`, opacity:0}], {ms:650, delay:80, ease:'ease-in-out'}); }); }
function fx9ZzzSync(tile, on){
  if(!tile) return; const z = tile.querySelector(':scope > .fx9-zzz:not(.is-waking)');
  if(on){ if(!z) tile.insertAdjacentHTML('beforeend', FX9_ZZZ_HTML); return; }
  if(z){ z.classList.add('is-waking'); setTimeout(()=> z.remove(), 500); }
}
function fx9ShellBreakVfx(el){
  const card = el && el.closest ? (el.closest('.board-card') || el) : null; if(!card || !card.isConnected || !card.animate || !fxAtLeast('low')) return Promise.resolve();
  const calm = reducedMotion() || !fxAtLeast('med'), W = card.offsetWidth || 80, H = card.offsetHeight || 100, h = fx9CardHost(card, 1150, 'fx9-shellbox'); if(!h) return Promise.resolve();
  try{ SoundKit.shellCrackTone(); }catch(e){}
  if(calm){ fx9Piece(h, 'plate', `background-image:${FX9_SHELL.art};`).animate([{opacity:0}, {opacity:.95, offset:.25}, {opacity:.95, offset:.5}, {opacity:0}], {duration:900, fill:'forwards'}); return new Promise(res=> setTimeout(res, 900)); }
  FX9_SHELL.pieces.forEach((p, i)=>{ const q = fx9Piece(h, 'plate', `background-image:${FX9_SHELL.art}; clip-path:${p.clip}; transform-origin:${p.cx.toFixed(1)}% ${p.cy.toFixed(1)}%;`);
    const ux = (p.cx - 50)/50, uy = (p.cy - 50)/50, dx = ux*W*.45 + (i % 2 ? 4 : -4), dy = uy*H*.2 + H*(.5 + (i % 3)*.12), rot = (ux >= 0 ? 1 : -1)*(25 + (i*17) % 45), j = i % 2 ? 1.5 : -1.5;
    q.animate([{opacity:0, transform:'translate(0,0) scale(1.1)'}, {opacity:1, transform:'translate(0,0) scale(1)', offset:.14, easing:'ease-in'}, {transform:'translate(0,0)', offset:.3}, {transform:`translate(${j}px,0)`, offset:.34}, {transform:`translate(${-j}px,0)`, offset:.38}, {opacity:1, transform:'translate(0,0) rotate(0deg)', offset:.44, easing:'cubic-bezier(.5,0,.9,.6)'}, {opacity:0, transform:`translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${rot}deg)`}],
      {duration:1000 + (i % 3)*50, fill:'forwards'}); });
  fx9Piece(h, 'plate', `background-image:${FX9_SHELL.crack};`).animate([{opacity:0}, {opacity:0, offset:.28}, {opacity:1, offset:.32}, {opacity:1, offset:.42}, {opacity:0, offset:.5}, {opacity:0}], {duration:1000, fill:'forwards'});
  return new Promise(res=> setTimeout(res, 1100));
}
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
function itemDropVfx(uid, glyph){
  const el = boardCardEl(uid);
  if(!el) return;
  SoundKit.itemDrop();
  const d = document.createElement('div');
  d.className = 'item-drop';
  d.textContent = glyph || '🪙';
  const dx = Math.random()*70-35, rot = Math.random()*50-25;
  el.appendChild(d);
  if(hasGsap()){
    gsap.set(d, {position:'absolute', left:'50%', top:6, xPercent:-50, x:0, y:0, rotate:0, opacity:1});
    gsap.timeline({onComplete:()=> d.remove()})
      .to(d, {y:34, x:dx*0.5, rotate:rot*0.6, duration:.22, ease:'power1.out'})
      .to(d, {y:64, x:dx, rotate:rot, duration:.4, ease:'bounce.out'})
      .to(d, {opacity:0, duration:.18, ease:'power1.in'}, '>-0.02');
  } else {
    d.style.setProperty('--dx', dx.toFixed(1)+'px');
    d.style.setProperty('--rot', rot.toFixed(1)+'deg');
    setTimeout(()=> d.remove(), 900);
  }
}
function tintPulse(el, cls){
  if(!el) return;
  el.classList.remove(cls); void el.offsetWidth;
  el.classList.add(cls);
  setTimeout(()=> el.classList.remove(cls), 460);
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
function enemyPitchVfx(ev){
  const m = matchState; if(!m || !ev || m.mode === 'pc') return;
  const pid = ev.side === 'A' ? 1 : 2; if(pid === viewerHandPid(m)) return;
  const res = PITCH_PILL_IDS[ev.resource] ? ev.resource : 'lumber', amt = Math.max(1, Number(ev.amount) || 1);
  m._resHold = m._resHold || {}; const hold = m._resHold[pid] = m._resHold[pid] || {}; hold[res] = (hold[res] || 0) + amt;
  try{ renderFieldResources(m); }catch(e){}
  let done = false;
  const land = ()=>{ if(done) return; done = true;
    if(m._resHold && m._resHold[pid]){ m._resHold[pid][res] = Math.max(0, (m._resHold[pid][res] || 0) - amt); if(!m._resHold[pid][res]) delete m._resHold[pid][res]; }
    if(matchState !== m) return;
    try{ renderFieldResources(m); }catch(e){}
    const pill = document.getElementById(PITCH_PILL_IDS[res] + 'Enemy');
    if(pill){ pill.classList.remove('bing', 'pill-gain-pulse'); void pill.offsetWidth; pill.classList.add('bing', 'pill-gain-pulse');
      setTimeout(()=>{ pill.classList.remove('bing'); }, 400); setTimeout(()=> pill.classList.remove('pill-gain-pulse'), 900);
      try{ floatText(pill, `+${amt}`, 'quick'); }catch(e){} }
    try{ SoundKit.gold(); }catch(e){}
  };
  setTimeout(land, 4000);
  const box = document.getElementById('fieldResEnemy'), bf = document.getElementById('battlefieldEl');
  if(!box || !bf || !fxAtLeast('low') || reducedMotion()){ land(); return; }
  const br = bf.getBoundingClientRect(), r = box.getBoundingClientRect(), phone = window.innerWidth < 700, w = phone ? 44 : 60, h = Math.round(w * 1.25);
  const x0 = (r.width > 0 ? r.left : br.left + 12) + w * 0.6, y0 = (r.height > 0 ? r.bottom : br.top + 36) + 10 + h;
  const d = getCardDefs()[ev.defId] || {name: ev.defId};
  const names = {lumber:'Lumber', stone:'Stone', metal:'Metal', grace:'Grace', devilry:'Dark Points'};
  const glyph = ({lumber:'🪵', stone:'🪨', metal:'⚙️', grace:'🕊️', devilry:'★'})[res] || '🪵';
  enemyPitchSlotFx(cardTileHTML(d, {inPlay:true}), {x: x0, y: y0}, {w, speed: m.speedMult || 1, gain:{amount: amt, glyph, name: names[res] || ''}, onLand: land});
}
function flyBetweenRects(fromRect, toRect, glyph){
  if(!fromRect || !toRect) return;
  const startX = fromRect.left+fromRect.width/2, startY = fromRect.top+fromRect.height/2;
  const endX = toRect.left+toRect.width/2, endY = toRect.top+toRect.height/2;
  const p = document.createElement('div');
  p.className = 'deck-fly-chip';
  p.textContent = glyph || '🌰';
  p.style.transform = `translate(${startX-10}px, ${startY-10}px) scale(1)`;
  p.style.opacity = '1';
  document.body.appendChild(p);
  requestAnimationFrame(()=>{
    p.style.transform = `translate(${endX-10}px, ${endY-10}px) scale(.35)`;
    p.style.opacity = '0.05';
  });
  setTimeout(()=> p.remove(), 400);
}
function dnTypeGlyphAny(dmgType){ return dnTypeGlyph(dmgType) || DN_TICK_GLYPH[dmgType] || ''; }
function dnCritShift(c, cls){ const x = dnHsl(c); if(!x) return c;
  const o = (cls && DMG_CRIT_BY_CLASS[cls]) || {}, dh = o.hue != null ? o.hue : DMG_CRIT_HUE, dl = o.lighten != null ? o.lighten : DMG_CRIT_LIGHTEN;
  const h = ((x.h + dh) % 360 + 360) % 360, l = Math.min(1, x.l + dl);
  return `hsl(${h.toFixed(1)} ${(x.s * 100).toFixed(1)}% ${(l * 100).toFixed(1)}%)`; }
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
function boonFireVfx(ev){
  const m = matchState; if(!m || !ev) return;
  envCardsFire([ev], m);
  const el = boardCardEl(ev.uid), b = boonDefOf(ev.boon); if(el && b){ try{ floatText(el, b.icon + ' ' + boonName(ev.boon), 'debuff'); }catch(e){} el.classList.add('boon-touched'); setTimeout(()=> el.classList.remove('boon-touched'), 900); }
}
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
function fix3PortalOver(F, t){ const p = fix3StandIn(t); if(p) F.summonPortal(p); }
function applyReplayMovesFor(ev){
  const m = matchState, pid = ev.targetSide==='A' ? 1 : 2, rr = m && m.replayRows && m.replayRows[pid];
  if(ev.slotMode){
    if(m && m.replayCards) (ev.moves||[]).forEach(mv=>{ if(m.replayCards[mv.uid]) m.replayCards[mv.uid].slot = mv.to; });
    if(rr){ const all = ['left','center','right'].flatMap(ln=> rr[ln]);
      const slotOf = u=>{ const rc = m.replayCards && m.replayCards[u]; return rc && rc.slot!=null ? rc.slot : 0; };
      rr.center = all.filter(u=> slotOf(u)===0); rr.left = all.filter(u=> slotOf(u)<0).sort((a,b)=> Math.abs(slotOf(a))-Math.abs(slotOf(b))); rr.right = all.filter(u=> slotOf(u)>0).sort((a,b)=> slotOf(a)-slotOf(b)); }
  } else if(rr){ (ev.swaps||[]).forEach(([a, b])=>{ let aL=null, aI=-1, bL=null, bI=-1;
      ['left','center','right'].forEach(ln=>{ const ia = rr[ln].indexOf(a); if(ia!==-1){ aL=ln; aI=ia; } const ib = rr[ln].indexOf(b); if(ib!==-1){ bL=ln; bI=ib; } });
      if(aL && bL){ const t = rr[aL][aI]; rr[aL][aI] = rr[bL][bI]; rr[bL][bI] = t; } }); }
}
function fifthPassVfx(ev){
  if(!ev || !matchState) return;
  const F = window.SkillFX || null;
  const sfx = name=>{ try{ SoundKit[name] && SoundKit[name](); }catch(e){} };
  if(ev.type==='tornado'){
    boardSweepVfx('tornado', ev.side); sfx('boomerangWhirr');
    applyReplayMovesFor(ev);
    try{ renderBoard({collapseLandingUids:[]}); }catch(e){}
    (ev.hits||[]).forEach((u, i)=>{ const el = boardCardEl(u); if(!el) return; try{ floatText(el, '🌪️', 'quick'); }catch(e){}
      if(hasGsap() && !reducedMotion()) gsap.fromTo(el, {rotation:-200, scale:.8}, {rotation:0, scale:1, duration:.55, delay:i*0.06, ease:'back.out(1.6)', clearProps:'transform'}); });
  }
  if(ev.type==='avalanche'){
    boardSweepVfx('avalanche', ev.side); sfx('freezeChime');
    (ev.hits||[]).forEach(u=>{ const el = boardCardEl(u); if(!el) return; try{ const c = el.getBoundingClientRect(); if(F && F.ring) F.ring(c.left + c.width/2, c.top + c.height/2, 'sfx-frost', 90, 600); if(F && F.burst) F.burst(c.left + c.width/2, c.top + c.height/3, 90, 'ice', 8); }catch(e){} });
  }
  if(ev.type==='statusFx' && ev.kind==='avalancheWait'){ const rc = matchState.replayCards && matchState.replayCards[ev.targetUid]; if(rc) rc.wait = (rc.wait||0) + (ev.amount||1); const el = boardCardEl(ev.targetUid); if(el) try{ floatText(el, '🏔️ +1 Wait', 'debuff'); }catch(e){} }
  if(ev.type==='tsunami'){
    boardSweepVfx('tsunami', ev.side); sfx('splash');
    (ev.pushed||[]).forEach(u=>{ const el = boardCardEl(u); if(el && hasGsap() && !reducedMotion()) gsap.fromTo(el, {y: ev.side==='A' ? -14 : 14}, {y:0, duration:.5, ease:'elastic.out(1, .5)', clearProps:'transform'}); });
  }
  if(ev.type==='wash' && ev.tsunami){ const rc = matchState.replayCards && matchState.replayCards[ev.targetUid]; if(rc) rc.wait = (rc.wait||0) + 1; }
  if(ev.type==='dragonLightning'){
    matchState.pendingStrike = {kind:'dragonLightning', attUid: ev.attUid, n: (ev.uids||[]).length};
    if(!(ev.uids||[]).length) sfx('shockTone');
  }
  if(ev.type==='chainLightning'){
    matchState.pendingStrike = {kind:'chainLightning', attUid: ev.attUid, n: (ev.uids||[]).length};
    if(!(ev.uids||[]).length) sfx('shockTone');
  }
  if(ev.type==='statusFx' && ev.kind==='wither'){ const el = boardCardEl(ev.targetUid); if(el){ try{ floatText(el, '💀 Wither', 'debuff'); }catch(e){} witherSmokeVfx(el); } }
  if(ev.type==='burnTick'){ const rc = matchState.replayCards && matchState.replayCards[ev.uid]; if(rc){ rc.hp = Math.max(0, (rc.hp||0) - (ev.dmg||0)); rc.burn = ev.left|0; }
    try{ updateCardHpDisplay(ev.uid); updateCardStatusDisplay(ev.uid); }catch(e){} const el = boardCardEl(ev.uid); if(el){ try{ floatText(el, '🔥' + (ev.dmg||0), 'debuff'); }catch(e){} } }
  if(ev.type==='witherTick'){ const rc = matchState.replayCards && matchState.replayCards[ev.uid]; if(rc){ rc.maxHp = Math.max(0, (rc.maxHp||0) - ev.n); rc.hp = Math.max(0, Math.min(rc.maxHp, (rc.hp||0) - ev.n)); }
    try{ updateCardHpDisplay(ev.uid); }catch(e){} const el = boardCardEl(ev.uid); if(el){ try{ floatText(el, '💀 −' + ev.n, 'debuff'); }catch(e){} witherSmokeVfx(el); } }
  if(ev.type==='evolve'){
    const rc = matchState.replayCards && matchState.replayCards[ev.uid];
    if(rc){ rc.defId = ev.defId; rc.atk = ev.atk; rc.hp = ev.hp; rc.maxHp = ev.maxHp; rc.wait = ev.wait; rc.evoStack = (ev.stack || []).slice(); }
    try{ renderBoard({collapseLandingUids:[]}); }catch(e){}
    const el = boardCardEl(ev.uid);
    if(el){ const nmKey = ev.stage === 3 ? 'ui.skn-evolute-omega' : ev.stage === 2 ? 'ui.skn-evolute-alpha' : 'ui.skn-evolute';
      try{ floatText(el, '🧬 ' + TX(nmKey), 'quick'); }catch(e){}
      el.classList.add('evo-evolved'); setTimeout(()=> el.classList.remove('evo-evolved'), 900);
      try{ if(window.FX && window.FX.A && window.FX.A.supremeSparkle && !reducedMotion() && fxAtLeast('low')) window.FX.A.supremeSparkle(el); }catch(e){}
      if(hasGsap() && !reducedMotion()) gsap.fromTo(el, {scale:1.14}, {scale:1, duration:.45, ease:'back.out(2)', clearProps:'transform'}); }
    try{ sfx('unlockChime'); }catch(e){}
  }
  if(ev.type==='mimic'){
    const rc = matchState.replayCards && matchState.replayCards[ev.uid];
    if(rc){ rc.defId = ev.defId; rc.atk = ev.atk; rc.hp = ev.hp; rc.maxHp = ev.maxHp; }
    try{ renderBoard({collapseLandingUids:[]}); }catch(e){}
    const el = boardCardEl(ev.uid); if(el){ try{ floatText(el, '🪞 ' + TX('ui.skn-mimic'), 'quick'); }catch(e){} }
  }
  if(ev.type==='hatch'){
    const rc = matchState.replayCards && matchState.replayCards[ev.uid];
    if(rc){ rc.defId = ev.defId; rc.hp = rc.maxHp = ev.hp; rc.atk = ev.atk; rc.wait = 0; }
    const el0 = boardCardEl(ev.uid); let at = null; if(el0){ const r = el0.getBoundingClientRect(); at = {x:r.left + r.width/2, y:r.top + r.height/2}; }
    try{ renderBoard({collapseLandingUids:[]}); }catch(e){}
    const el = boardCardEl(ev.uid);
    if(at) eggCrackVfx(at.x, at.y);
    if(el){ try{ floatText(el, '🐣 Hatched!', ''); }catch(e){} el.classList.add('egg-hatched'); setTimeout(()=> el.classList.remove('egg-hatched'), 800);
      if(hasGsap() && !reducedMotion()) gsap.fromTo(el, {scale:.4, opacity:.2}, {scale:1, opacity:1, duration:.5, ease:'back.out(2)', clearProps:'transform,opacity'}); }
    sfx('unlockChime');
  }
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
function ui9TrapSnap(host){
  try{ if(!host || !host.animate || reducedMotion() || !fxAtLeast('low')) return null; const low = !fxAtLeast('med'), D = low ? 350 : 520;
    const w = document.createElement('span'); w.className = 'ui9-trap-snap'; w.setAttribute('aria-hidden', 'true'); w.innerHTML = '<b class="t"></b><b class="u"></b>'; const hr = host.getBoundingClientRect(); if(!hr.width) return null; w.style.cssText = `left:${hr.left}px; top:${hr.top}px; width:${hr.width}px; height:${hr.height}px;`; document.body.appendChild(w);
    const bars = w.querySelectorAll('b'), ease = 'cubic-bezier(.55,0,.9,.4)';
    bars[0].animate([{transform:'translateY(-120%)', opacity:0, offset:0}, {opacity:.75, offset:.2}, {transform:'translateY(150%)', opacity:.85, offset:1}], {duration:D, easing:ease, fill:'forwards'});
    bars[1].animate([{transform:'translateY(120%)', opacity:0, offset:0}, {opacity:.75, offset:.2}, {transform:'translateY(-150%)', opacity:.85, offset:1}], {duration:D, easing:ease, fill:'forwards'});
    const end = ()=>{ try{ w.animate([{opacity:1}, {opacity:0}], {duration:low ? 60 : 120, fill:'forwards'}).onfinish = ()=> w.remove(); }catch(e){ w.remove(); } };
    if(low){ setTimeout(end, D); return w; }
    setTimeout(()=>{ try{ (host.isConnected ? host : w).animate([{transform:'translate(0,0)'}, {transform:'translate(-1.5px,1px)'}, {transform:'translate(1.5px,-1px)'}, {transform:'translate(-1px,0)'}, {transform:'translate(0,0)'}], {duration:160}); }catch(e){} end(); }, D);
    return w; }catch(e){ return null; }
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
function en7SyncEl(uid, aloft, mode){ const el = boardCardEl(uid); if(!el) return null;
  eng32DiveToggle(el, !!aloft, mode, uid); try{ eq2Refresh(uid); }catch(e){} return el; }
function eng32Tilt(uid){ const u = Math.abs(Math.round(Number(uid) || 0)); return u % ENG32_TILTS.length; }
function field2Vfx(ev){
  if(!ev || !matchState) return; const m = matchState, F = window.SkillFX, bf = document.getElementById('battlefieldEl');
  const fx = lvl=> !reducedMotion() && fxAtLeast(lvl || 'low');
  const fl = (el, txt, cls)=>{ if(el) try{ floatText(el, txt, cls); }catch(e){} };
  const snd = k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} };
  const rcOf = u=> m.replayCards && u != null ? m.replayCards[u] : null;
  const at = el=>{ const r = el.getBoundingClientRect(); return {x:r.left + r.width/2, y:r.top + r.height/2}; };
  if(ev.type === 'fieldTick'){
    const h = FIELD2_HIT[ev.field];
    if(h){ const el = boardCardEl(ev.uid), rc = rcOf(ev.uid); if(rc && ev.dmg > 0) rc.hp = Math.max(0, (rc.hp||0) - ev.dmg); try{ updateCardHpDisplay(ev.uid); }catch(e){}
      if(!el) return; if(ev.atheist){ fl(el, '✴️ Atheist', 'quick'); return; }
      try{ dnFloat(el, ev.dmg, {type: ev.dmgType || (ev.field === 'lavaSpoutHit' ? 'heat' : null), mods: ev.mods}); }catch(e){} try{ shakeEl(el); }catch(e){}
      if(!F || !fx()) return; const c = at(el);
      if(ev.field === 'hailHit' && F.burst) F.burst(c.x, c.y - 20, 270, 'ice', 6);
      else if(ev.field === 'glassHit' && F.burst) F.burst(c.x, c.y, Math.random()*360, 'zap', 5);
      else if(ev.field === 'landslideHit' && F.burst) F.burst(c.x, c.y - 24, 270, 'wood', 7);
      else if(ev.field === 'crushingHit' && F.ring) F.ring(c.x, c.y, 'sfx-water', 110, 520);
      else if(ev.field === 'lavaSpoutHit'){ try{ eruptionGeyserVfx(el); }catch(e){} }
      else if(ev.field === 'leylinesHit' && F.ring) F.ring(c.x, c.y, 'sfx-violet', 90, 480);
      return; }
    switch(ev.field){
      case 'landslide': snd('boom'); if(fx()){ const cards = (ev.uids || []).map(u=> boardCardEl(u)).filter(Boolean);
        if(cards.length && window.FX && FX.A && FX.A.landslide) try{ FX.A.landslide(cards, {host:bf}); }catch(e){} } break;
      case 'crushingDepths': snd('splash'); if(bf && fx()){ bf.classList.remove('crush-press'); void bf.offsetWidth; bf.classList.add('crush-press'); setTimeout(()=> bf.classList.remove('crush-press'), 900); } break;
      case 'hail': snd('freezeChime'); if(fx()) boardSweepVfx('hail', 'A'); break;
      case 'glassStorm': snd('swipeTone'); if(fx()) boardSweepVfx('glass', Math.random() < .5 ? 'A' : 'B'); break;
      case 'leylines': snd('curse'); if(fx()) boardSweepVfx('leylines', 'A'); break;
      case 'lavaSpout': snd('boom'); break;
      case 'consternation': if(ev.side === 'A'){ const hs = document.getElementById('handStrip'); fl(hs, `😰 −${ev.amount}/−${ev.amount}`, 'debuff'); try{ renderHand(); }catch(e){} } break;
      case 'sulphurFumes': snd('swipeTone'); if(fx()) boardSweepVfx('glass', 'B'); break;
      case 'ashRain': snd('boom'); if(fx()) boardSweepVfx('hail', 'A'); break;
      case 'ashy': snd('boom'); if(bf && fx()){ bf.classList.remove('erupt-rumble'); void bf.offsetWidth; bf.classList.add('erupt-rumble'); setTimeout(()=> bf.classList.remove('erupt-rumble'), 700); } break;
      case 'arrowSlits': if(!ev.none) snd('swipeTone'); break;
      case 'awash': if(!ev.none){ const el = boardCardEl(ev.uid); fl(el, '〰️ ' + TX('ui.fxaud2-float-currents-n', {n: ev.n}), 'quick'); } break;
      case 'volleyHit': case 'volleyCastle': { raidStrikeVfx(ev); break; }
      case 'mirage': if(ev.illusionUid != null) setTimeout(()=>{ const el = boardCardEl(ev.illusionUid); if(!el) return; el.classList.add('mirage-shimmer'); fl(el, '🪞 Illusion', 'quick'); setTimeout(()=> el.classList.remove('mirage-shimmer'), 1200); }, 420); break;
    }
    return;
  }
  if(ev.type === 'statusFx' && ev.kind === 'frightened'){ const el = boardCardEl(ev.targetUid), rc = rcOf(ev.targetUid); if(rc) rc.frightRound = (m.engine && m.engine.turnNo) ? m.engine.turnNo() : rc.frightRound;
    fl(el, (fieldAsActive('haunted') || {icon:'👻'}).icon + ' Frightened', 'debuff');   if(el && F && F.fearShiver && fx()) F.fearShiver(el); try{ updateCardStatusDisplay(ev.targetUid); }catch(e){} return; }
  if(ev.type === 'slipFizzle'){ fl(boardCardEl(ev.uid), '⛸️ Slipped', 'quick'); return; }
  if(ev.type === 'statusFx' && ev.kind === 'choking'){ fl(boardCardEl(ev.targetUid), `💨 −${ev.amount}`, 'debuff'); return; }
  if(ev.type === 'evaded' && ev.reason === 'ashy'){ fl(boardCardEl(ev.attUid), '🌫️ Lost in ash', 'quick'); return; }
  if(ev.type === 'evaded' && ev.reason === 'slippery'){ fl(boardCardEl(ev.attUid), '⛸️ Slip!', 'quick'); return; }
  if(ev.type === 'hit' && (ev.laneBonus > 0 || ev.tallGrass)){ const el = boardCardEl(ev.targetUid); const fr = matchFieldRules(m) || {};
    const t = ev.tallGrass ? '🌾 ×2' : ''; const ln = ev.laneBonus > 0 ? `${ev.lane === 'bishop' ? '♝' : ev.lane === 'rook' ? '♜' : (fr.bishopPath ? '♝' : '♜')} +${ev.laneBonus}` : '';
    setTimeout(()=> fl(el, [ln, t].filter(Boolean).join(' '), 'quick'), 160); return; }
}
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
function field3LogText(ev, nm){
  if(!ev || ev.field !== 'funkySpores' && ev.field !== 'icefall' && ev.field !== 'icefallHit') return null;
  if(ev.type === 'fieldTick'){
    if(ev.field === 'icefall') return {cls:'', text:TX('ui.f3-log-icefall')};
    if(ev.field === 'icefallHit') return {cls:'', text:TX('ui.f3-log-icefall-hit', {name: nm(ev.defId), n: dnLogNum(ev.dmg, ev)})};
    return ev.uid == null ? {cls:'', text:TX('ui.f3-log-funky')} : {cls:'poison', text:TX('ui.f3-log-spore-green', {name: nm(ev.defId)})}; }
  if(ev.type === 'statusFx') return {cls:'', text: ev.kind === 'wakeful' ? TX('ui.c3-log-wakeful', {name: nm(ev.targetDefId)}) : TX(ev.kind === 'sleep' ? 'ui.f3-log-spore-blue' : 'ui.f3-log-spore-pink', {name: nm(ev.targetDefId)})};
  return null;
}
function sk2Vfx(ev){
  if(!ev || !matchState) return; const m = matchState;
  const fl = (el, txt, cls)=>{ if(el) try{ floatText(el, txt, cls); }catch(e){} };
  const snd = k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} };
  const rcOf = u=> m.replayCards && u != null ? m.replayCards[u] : null;
  const refresh = u=>{ try{ updateCardStatusDisplay(u); }catch(e){} };
  if(ev.type === 'statusFx' && (ev.kind === 'sk2Scavenge' || ev.kind === 'sk2Salvage' || ev.kind === 'sk2Berry' || ev.kind === 'sk2BerryEat')){
    const fld = ev.kind === 'sk2Scavenge' ? 'sk2Scavenge' : ev.kind === 'sk2Salvage' ? 'sk2Salvage' : 'sk2Berries', u = ev.attUid, rc = rcOf(u); if(rc) rc[fld] = ev.total || 0;
    const el = boardCardEl(u);
    if(ev.kind === 'sk2BerryEat') fl(el, '🫐 → 💚', 'heal');
    else if(ev.gain > 0){ fl(el, `+${ev.gain}${ev.res === 'stone' ? '🪨' : '🪵'}`, 'gold'); snd('coin'); }
    else fl(el, `${ev.kind === 'sk2Berry' ? '🫐' : ev.kind === 'sk2Salvage' ? '🏚️' : '🦝'} +${ev.amount || 1}`, 'buff');
    refresh(u); return; }
  if(ev.type !== 'sk2') return;
  const el = boardCardEl(ev.uid);
  if(ev.kind === 'harvest'){ fl(el, `🌽 +${ev.amount}🪵`, 'gold'); snd('coin'); return; }
  if(ev.kind === 'pickpocket'){ const tr = rcOf(ev.targetUid), me = rcOf(ev.uid); (ev.taken || []).forEach(t=>{ if(tr) tr[t.key] = t.left; if(me) me[t.key] = t.total; });
    fl(el, `👛 +${ev.amount}`, 'gold'); refresh(ev.uid); refresh(ev.targetUid); snd('coin'); return; }
  if(ev.kind === 'pickpocketRes'){ const from = hqTileEl(ev.targetSide); if(from && el){ try{ spawnProjectile(from, el, '🪵'); }catch(e){} } fl(el, `👛 +${ev.amount}`, 'gold'); snd('coin'); return; }
  if(ev.kind === 'sabotage'){ fl(hqTileEl(ev.targetSide), `🪫 −${ev.amount}`, 'debuff'); snd('curse'); return; }
  if(ev.kind === 'arson'){ fl(hqTileEl(ev.targetSide), `🔥 −${ev.amount}🪵`, 'debuff'); snd('curse'); return; }
  if(ev.kind === 'plunder'){ const from = hqTileEl(ev.targetSide); if(from && el && !(window.FX && FX.H && FX.H.plunderCoins && fxAtLeast('med') && !reducedMotion())  ){ try{ spawnProjectile(from, el, '🪙'); }catch(e){} } fl(el, `🏴‍☠️ +${ev.amount}🪙`, 'gold'); snd('coin'); return; }
  if(ev.kind === 'fortify'){ fl(el, '🏰', 'quick'); return; }
  if(ev.kind === 'pay'){ fl(el, '−' + (ev.price || []).map(x=> x.n + (x.res === 'stone' ? '🪨' : x.res === 'metal' ? '🔩' : '🪵')).join(' '), 'debuff'); return; }
  if(ev.kind === 'cantPay' || ev.kind === 'noRoom' || ev.kind === 'disarmFull'){ fl(el, '🚫', 'quick'); return; }
  if(ev.kind === 'disarm'){ fl(el, '🫴 ' + ((getCardDefs()[ev.equipDefId] || {}).icon || '⚒️'), 'gold'); snd(SoundKit.pocketSnatch ? 'pocketSnatch' : 'swipeTone');
    const rc = rcOf(ev.targetUid); if(rc){ rc.equipment = null; rc.equipOn = false; rc.equipping = 0; if(ev.atk != null) rc.atk = ev.atk; if(ev.hp != null) rc.hp = ev.hp; if(ev.maxHp != null) rc.maxHp = ev.maxHp; try{ updateCardAtkDisplay(ev.targetUid); updateCardHpDisplay(ev.targetUid); }catch(e){} refresh(ev.targetUid); } return; }
}
function eng36FloatUp(el){ try{ if(!el || reducedMotion() || !fxAtLeast('low') || document.hidden) return; el.classList.remove('eng36-floatup'); void el.offsetWidth; el.classList.add('eng36-floatup'); setTimeout(()=>{ try{ el.classList.remove('eng36-floatup'); }catch(e){} }, 900); }catch(e){} }
function w2LogText(ev, nm){
  { const d = devilPayLogText(ev, nm); if(d) return d; }
  if(ev.type === 'statusFx'){
    const t = nm(ev.targetDefId), a = nm(ev.attDefId);
    switch(ev.kind){
      case 'venom': return {cls:'poison', text:`${a}'s venom gets into ${t} (+${ev.amount} ☠) 🦂`};
      case 'thanatosis': return {cls:'', text: TX('ui.eng33-log-thanatosis', {name: t})};
      case 'thanatosisWake': return {cls:'', text: TX('ui.eng33-log-wake', {name: t, n: ev.hp || 1})};
      case 'constrict': return {cls:'', text: TX('ui.eng36-log-constrict', {a, t, n: ev.strangle || 0})};
      case 'eng36Resist': return {cls:'', text: TX(ev.immune ? 'ui.eng36-log-immune' : 'ui.eng36-log-resist', {name: t, status: TX('ui.eng36-st-' + ev.status)})};
      case 'poisonous': return {cls:'poison', text: TX('ui.eng33-log-poisonous', {name: a, t, n: ev.amount || 0})};
      case 'toxin': return {cls:'poison', text:`${a} leaves Toxin in ${t} (+${ev.amount}, ${ev.total} in all; it never wears off) ☣️`};
      case 'weaken': return {cls:'', text:`🪓 ${a} weakens ${t}: −${ev.amount} Attack for good`};
      case 'wilting': return {cls:'', text:`${t} wilts: −${ev.amount} Attack 🥀`};
      case 'tangled': return {cls:'', text: TX('ui.eng9-log-tangled', {a, t, n: ev.amount||1})};
      case 'poison': if(ev.via === 'barbs') return {cls:'poison', text: TX('ui.eng9-log-barbs', {a, t, n: ev.amount||0})}; break;
      case 'bound': return {cls:'', text: ev.strangle ? `${a} wraps ${t} up: Bound, and squeezed for ${ev.strangle} next round 🪢` : `${a} tangles ${t}: Bound for ${ev.amount} round${ev.amount === 1 ? '' : 's'} 🪢`};
      case 'cure': if(ev.wound) return {cls:'heal', text:`${a} cures ${t} (🩹) 💊`}; return {cls:'heal', text:`${a} cures ${t}${ev.poison ? ` (−${ev.poison} ☠` : ' ('}${ev.bleed ? `${ev.poison ? ', ' : ''}−${ev.bleed} 🩸` : ''}) 💊`};
      case 'wound': return {cls:'', text: TX('ui.m1e-log-wound', {a, t, n: ev.amount||1, s: (ev.amount||1) === 1 ? '' : 's'})};
      case 'taunted': return {cls:'', text:`${a} taunts ${t}: it has to attack the ${(getCardDefs()[ev.attDefId] || {}).name || 'taunter'} 📢`};
      case 'reachAim': return {cls:'', text: TX('ui.eng37-log-reach', {a, t})};
      case 'bludgeon': return {cls:'', text:`${a} bludgeons ${t}${ev.atkLost ? ': −1 Attack' : ''}${ev.broke ? `${ev.atkLost ? ',' : ':'} its ${w2BrokeName(ev.broke)} is broken` : ''} 🔨`};
      case 'shed': if(ev.molt) return {cls:'heal', text:`${nm(ev.attDefId)} molts: +${ev.amount}/+${ev.amount}, and +1 Wait while the new shell hardens 🦀`}; break;
    }
    return null;
  }
  switch(ev.type){
    case 'toxinTick': return {cls:'poison', text:`☣️ ${nm(ev.defId)} takes ${dnLogNum(ev.dmg, ev)} from Toxin.`};
    case 'strangleTick': return {cls:'', text:`🪢 ${nm(ev.defId)} is squeezed for ${dnLogNum(ev.dmg, ev)}.`};
    case 'hazardSet': return ev.hidden && tiles1Hidden(ev.bySide === 'B' ? 2 : 1) ? {cls:'', text:''} : {cls:'', text: ev.kind === 'trap' ? TX('ui.tiles1-log-trap-set', {who: ev.srcDefId ? nm(ev.srcDefId) : sideLabel(ev.bySide || ev.side), n: ev.n}) : TX('ui.tiles1-log-scorch-set', {unit: nm(ev.srcDefId), n: ev.n})};
    case 'hazardSprung': return {cls:'', text: ev.kind === 'trap' ? TX('ui.tiles1-log-trap-sprung', {unit: nm(ev.defId), dmg: dnLogNum(ev.dmg, ev)}) : TX('ui.tiles1-log-scorch-sprung', {unit: nm(ev.defId), dmg: dnLogNum(ev.dmg, ev)})};
    case 'poisonGas': return {cls:'poison', text:`😷 ${nm(ev.defId)} lets out a poison gas: ${ev.hits.length} enemy unit${ev.hits.length === 1 ? '' : 's'} +${ev.n} ☠.`};
    case 'absoluteZero': return {cls:'', text:`🧊 Absolute Zero! ${nm(ev.defId)} freezes ${ev.hits.length} enemy unit${ev.hits.length === 1 ? '' : 's'} for the round.`};
    case 'nova': return {cls:'', text:`🔮 ${nm(ev.defId)} bursts into a Nova: ${ev.n} magic damage to every enemy unit.`};
    case 'evaded': if(ev.reason === 'invisible') return {cls:'', text:`${nm(ev.attDefId)} can't find the invisible ${nm(ev.targetDefId)}. 🫥`}; if(ev.reason === 'playingDead') return {cls:'', text: TX('ui.eng33-log-miss-playing-dead', {a: nm(ev.attDefId), t: nm(ev.targetDefId)})}; break;
    case 'spawn': if(ev.kind === 'crystal') return {cls:'', text:`💎 ${nm(ev.defId)} forms where it fell.`}; if(ev.kind === 'relic') return {cls:'', text:TX('ui.relic-log', {name: nm(ev.defId)})}; break;
    case 'statusEnd': if(ev.status === 'invisible' && ev.attacked) return {cls:'', text:`${nm(ev.defId)} attacks and gives itself away. 🫥`}; break;
  }
  return null;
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
function en2BoomCastleReturn(home, castle, unitEl, o){
  o = o || {}; if(!hasGsap() || reducedMotion() || !fxAtLeast('low') || !home){ o.onImpact && o.onImpact(); return; }
  const a = en2Ctr(home), b = en2Ctr(castle), key = o.key != null ? String(o.key) : null, th = key ? EN2_BOOM[key] : null;
  const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, ux = th ? th.ux : dx/L, uy = th ? th.uy : dy/L, D = Math.max(innerWidth, innerHeight) * 1.1;
  const fin = !!o.finale;
  const out = (o.flight || 520)/1000, v = L / out, inT = Math.min(.45, D / v), u = unitEl ? en2Ctr(unitEl) : null, toU = u ? Math.max(.12, Math.hypot(u.x - b.x, u.y - b.y) / v) : 0, homeT = out * 1.1 * (fin ? 3.4 : 1);
  const bm = en2Layer('🪃', fin ? 'sfx-boomerang ui14-boom-finale' : null); gsap.set(bm, {x:b.x + ux*D, y:b.y + uy*D, xPercent:-50, yPercent:-50});
  if(fin){ bm.dataset.ui14Finale = '1'; window.__ui14BoomFinale = {at: Date.now(), homeMs: Math.round(homeT * 1000)}; }
  if(key) EN2_BOOM_FLIGHTS[key] = Date.now() + Math.round((inT + toU + homeT + .5)*1000);
  const tl = gsap.timeline({onComplete:()=>{ bm.remove(); if(key){ delete EN2_BOOM_FLIGHTS[key]; delete EN2_BOOM[key]; } }});
  tl.to(bm, {x:b.x, y:b.y, duration:inT, ease:'none'})
    .to(bm, {rotation:`+=${360*(fin ? 12 : 7)}`, duration:inT + toU + homeT, ease:'none'}, 0)
    .add(()=>{ en2Knock(castle, uy < 0 ? 90 : -90, fin ? 1.3 : .8); en2Ring(b.x, b.y, fin ? 120 : 60); if(fin){ try{ hitStop(110); }catch(e){} } o.onImpact && o.onImpact(); }, inT);
  let t0 = inT;
  if(u){ tl.to(bm, {x:u.x, y:u.y, duration:toU, ease:'none'}, t0).add(()=>{ en2Knock(unitEl, uy < 0 ? 90 : -90, .9); }, t0 + toU); t0 += toU; }
  const from = u || b, m1 = {x:(from.x + a.x)/2 + (a.y - from.y)*0.22, y:(from.y + a.y)/2 - (a.x - from.x)*0.22}, s = {t:0};
  tl.to(s, {t:1, duration:homeT, ease:'power1.out', onUpdate:()=>{ const q = s.t, x = (1-q)*(1-q)*from.x + 2*(1-q)*q*m1.x + q*q*a.x, y = (1-q)*(1-q)*from.y + 2*(1-q)*q*m1.y + q*q*a.y; gsap.set(bm, {x, y}); }}, t0)
    .add(()=>{ en2Ring(a.x, a.y, 54); en2Knock(home, 90, .45); }, t0 + homeT).to(bm, {scale:.55, opacity:0, duration:.16}, t0 + homeT);
}
function en3PatchGuardPull(){ try{ if(!(window.FX && FX.A && FX.A.guardPull) || FX.A.__en3) return; FX.A.__en3 = true;
  FX.A.guardPull = function(att, guard){ if(!guard || !hasGsap() || reducedMotion()) return Promise.resolve();
    const b = en2Ctr(guard), a = att ? en2Ctr(att) : {x:b.x, y:b.y - 140}, fy = b.y + (a.y < b.y ? -1 : 1) * b.h * .42, sh = en2Layer('🛡️', 'en3-guard-shield');
    gsap.set(sh, {x:b.x - b.w*.9, y:fy, xPercent:-50, yPercent:-50, opacity:0, rotation:-30});
    gsap.timeline({onComplete:()=> sh.remove()}).to(sh, {x:b.x, opacity:1, rotation:0, duration:.22, ease:'back.out(1.8)'}).add(()=> en2Ring(b.x, fy, 64)).to(sh, {opacity:0, y:'+=6', duration:.3, delay:.35});
    return new Promise(r=> setTimeout(r, 900)); }; }catch(e){} }
function en3Vfx(ev){
  if(!ev || !matchState) return; en3PatchGuardPull();
  if(ev.type === 'boomerangThrow' && ev.miss) en3BoomMissThrow(ev);
  if(ev.type === 'rampart') en3RampartVfx(ev);
  if(ev.type === 'brambleArmor') en3BrambleArmorVfx(ev);
}
function en4GreaterPoisonTickVfx(ev){
  const m = matchState, rc = m.replayCards && m.replayCards[ev.uid]; if(rc) rc.hp = Math.max(0, rc.hp - (ev.dmg||0)); m.lastHurtBy = m.lastHurtBy || {}; m.lastHurtBy[ev.uid] = 'poison';
  const el = boardCardEl(ev.uid); try{ SoundKit.bubble(); }catch(e){}
  if(el){ try{ shakeEl(el); tintPulse(el, 'en4-gp-pulse'); dnFloat(el, ev.dmg, {type:'poison', mods: ev.mods, cls:'poison-tick'}); }catch(e){} }
  try{ updateCardHpDisplay(ev.uid); }catch(e){}
  if(ev.decay){ const u = ev.uid; setTimeout(()=>{ const rc2 = m.replayCards && m.replayCards[u]; if(rc2) rc2.gpoison = Math.max(0, (rc2.gpoison||0) - 1); const e2 = boardCardEl(u);
    if(e2) try{ floatText(e2, '💀−1', 'faded'); }catch(e){} try{ updateCardStatusDisplay(u); }catch(e){} }, EN3_STACK_DROP_MS()); }
}
function fx1206Squash(pip, sp){ if(pip && pip.animate) try{ pip.animate([{scale:'1'}, {scale:'1.6 .7', offset:.22}, {scale:'.8 1.35', offset:.48}, {scale:'1.15 .92', offset:.74}, {scale:'1'}], {duration:440/(sp || 1), easing:'cubic-bezier(.5,1.75,.75,1.25)'}); }catch(e){} }
function vfx2MindControlRows(ev){
  const m = matchState; if(!m || !ev || ev.type !== 'mindControl' || ev.targetUid == null) return;
  const u = ev.targetUid, old = boardCardEl(u), rows = m.replayRows; if(old) ev._fromRect = old.getBoundingClientRect();
  const mine = rows && rows[ev.side==='A' ? 1 : 2], foe = rows && rows[ev.side==='A' ? 2 : 1];
  if(mine && foe){ ['left','center','right'].forEach(ln=>{ foe[ln] = foe[ln].filter(x=> String(x) !== String(u)); });
    const rc = m.replayCards && m.replayCards[u]; if(rc && ev.slot != null) rc.slot = ev.slot;
    if(isSlotMatch(m)){ const all = ['left','center','right'].flatMap(ln=> mine[ln]).concat([u]), sl = x=>{ const c = m.replayCards && m.replayCards[x]; return c && c.slot != null ? c.slot : 0; };
      mine.center = all.filter(x=> sl(x)===0); mine.left = all.filter(x=> sl(x)<0).sort((a,b)=> Math.abs(sl(a))-Math.abs(sl(b))); mine.right = all.filter(x=> sl(x)>0).sort((a,b)=> sl(a)-sl(b)); }
    else (mine.center.length ? mine.right : mine.center).push(u); }
  try{ SoundKit.confuseWarble(); }catch(e){}
  renderBoard({collapseLandingUids:[]});
}
function vfx7Land(el, hp){
  if(!el || !vfx7Draws()) return 0;
  vfx7Later(el, r=>{ const x = r.left + r.width/2, y = r.bottom - r.height*.06, sp = vfx7Speed(), big = hp > 15 ? 3.4 : 2.4, S = v=> `scale(${v}, ${(v*.32).toFixed(2)})`;
    fx1206Node('fx1206-ring', x, y, [{transform:S(.4), opacity:0}, {transform:S(.9), opacity:.9, offset:.2}, {transform:S(big), opacity:0}], 380/sp, 60/sp).style.setProperty('--c', '#e6d6b4');
    if(fxAtLeast('high')) for(let i = 0; i < 2; i++){ const dx = (i ? 1 : -1)*r.width*.45;
      fx1206Node('vfx7-dust', x, y, [{transform:'translate(0,0) scale(.5)', opacity:0}, {transform:`translate(${(dx*.5).toFixed(1)}px, -6px) scale(1)`, opacity:.9, offset:.3}, {transform:`translate(${dx.toFixed(1)}px, -2px) scale(1.3)`, opacity:0}], 420/sp, 60/sp, '', 'ease-out'); } });
  try{ if(((vfxcDef(el.getAttribute('data-defid')) || {}).effects || {}).mountainClimber) vfxdScree(el); }catch(e){}
  return 1;
}
function vfx7Feeble(el){
  if(!el || !fxAtLeast('low') || reducedMotion() || document.hidden || !document.body.animate) return 0; const t = el.querySelector && el.querySelector('.card-tile'), r = t && t.getBoundingClientRect(); if(!r || !r.width) return 0;
  const sp = vfx7Speed(); try{ t.animate([{translate:'0 0', scale:'1 1'}, {translate:'0 4px', scale:'1.04 .9', offset:.35}, {translate:'0 1px', scale:'1.02 .96', offset:.7}, {translate:'0 0', scale:'1 1'}], {duration:560/sp, easing:'ease-in-out'}); }catch(e){}
  if(fxAtLeast('med')) fx1206Node('vfx7-feather', r.left + r.width/2, r.top + r.height*.3, [{transform:'translate(0,0) rotate(0deg)', opacity:0}, {transform:'translate(6px, 8px) rotate(30deg)', opacity:.95, offset:.25}, {transform:'translate(-4px, 22px) rotate(-20deg)', opacity:.9, offset:.6}, {transform:'translate(5px, 36px) rotate(25deg)', opacity:0}], 800/sp, 120/sp, '', 'linear');
  return 1;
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
function vfxcMapNo(){ try{ const m = matchState, mid = m && m.conquestNode && m.conquestNode.mapId; return mid ? (mapNumberOf(mid) | 0) : 0; }catch(e){ return 0; } }
function vfxdKind(defId){
  if(vfxdKinds.has(defId)) return vfxdKinds.get(defId);
  const d = vfxcDef(defId) || {}, s = d.species || [], a = d.archetypes || [], any = l=> l.some(x=> a.includes(x));
  const k = !s.length ? null : s.includes('Reptile') && a.includes('Desert') && !any(['Snake', 'Turtle']) ? 'lizard' : s.includes('Reptile') && any(['Swamp', 'Mangrove']) ? 'swamp'
    : s.includes('Bird') ? (any(['Mountain', 'Coastal', 'Ocean', 'Eagle', 'Vulture']) ? 'bird' : null) : any(['Ocean', 'Coral Reef']) ? 'sea' : null;
  vfxdKinds.set(defId, k); return k;
}
function vfxdScree(el){
  if(!el || !vfx7Draws()) return 0;
  vfx7Later(el, r=>{ const sp = vfx7Speed(), x = r.left + r.width/2, y = r.bottom - 2, z = Math.max(6, r.width*.08);
    for(let i = 0; i < vfxcK(5); i++){ const s = i % 2 ? 1 : -1, dx = s*r.width*(.3 + .1*(i >> 1)); vfxcN('vfxc-chip', x + s*r.width*.1, y, [[0, 0, .5, 0, 0], [dx*.5, -6 - 3*i, 1, 1, s*90], [dx, 14 + 3*i, .8, 0, s*220]], 560/sp, (40 + i*25)/sp, {c:'#8b7f70', w:z, h:z*.8}); }
    vfxcN('vfxd-puff', x, y, [[0, 0, .8, 0], [0, -4, 2.4, .9], [0, -10, 3.4, 0]], 600/sp, 60/sp); });
  return 1;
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
function applyMyriad(){
  const ids = getMyriadIds();
  ['A','B'].forEach(side=>{ simDecks[side] = {}; ids.forEach(id=> simDecks[side][id]=1); });
  renderSimPools();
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
function forgeDeckIds(scope){
  const set = new Set(), add = d=>{ if(!d) return; Object.entries(d.counts||{}).forEach(([id, n])=>{ if(n > 0) set.add(id); }); if(d.leaderId) set.add(d.leaderId); };
  if(scope === 'main') add(myDecks.find(d=> d.id === mainDeckId) || getActiveDeck()); else (myDecks||[]).forEach(add);
  return set;
}
function fgTagHTML(icon, count, rarity, name, extra, show){ return `<span class="fg-tag${extra || ''}" style="--band:${rarityDef(rarity || 'common').color}" title="${escapeAttr(name)}" aria-label="${escapeAttr(name + ' ' + count)}"><i aria-hidden="true">${icon}</i>${show ? `<span>${escapeHtml(name)}</span>` : ''}<b>${count}</b></span>`; }
function rollDragonScale(mapId, key, rank){
  const n = scaleNodeAt(mapId, key); if(!n || !rankAtLeast(rank, 'S')) return null;
  if(loadDialogueFlags()[scaleFlagKey(n)]) return null;
  setDialogueFlag(scaleFlagKey(n), true); unlockCardForPlayer('dragon-scale', 'scale');
  const found = scalesFound().length, total = DRAGON_SCALE_NODES.length;
  fxHook('dragonScaleFound', {index: found, total});
  if(found >= total) scaleTrailFinaleSoon();
  return {index: found, total, line: n.line, complete: found >= total};
}
function scaleTrailScreenFree(){
  try{
    if(typeof matchState !== 'undefined' && matchState) return false;
    if(document.querySelector('.winloss-overlay')) return false;
    if(packRevealBusy()) return false;
    const ag = document.getElementById('authGateOverlay'); if(ag && !ag.hidden) return false;
    return true;
  }catch(e){ return false; }
}
function scaleTrailTabBadge(){ try{ if(scaleTrailClaimable()) return '<span class="qn-tab-n is-ready" title="Ready to claim">!</span>'; const n = scalesFound().length; return n ? `<span class="qn-tab-n">${n}/${DRAGON_SCALE_NODES.length}</span>` : ''; }catch(e){ return ''; } }
function craftNeedsHeld(id){
  if(adminModeEnabled || !id) return false;
  const d = getCardDefs()[id]; if(!d || d.cardType === 'materia') return false;
  if(cardSourceOf(d).kind === 'smith' || (d.source && d.source.kind === 'smith')) return false;
  return !myUnlockedCardIds.has(id);
}
function visibleSmithIdx(){ return SMITH_RECIPES.map((r, i)=> smithRecipeVisible(r) ? i : -1).filter(i=> i >= 0); }
function skirmishOwnDropShare(rarity){
  const rd = RARITY_DEFS.find(r=> r.key === rarity), k = rd && rd.as ? rd.as : (rarity === 'starter' || !rd ? 'common' : rarity);
  const ladder = RARITY_DEFS.filter(r=> !r.as && !r.special && r.key !== 'starter').map(r=> r.key), i = Math.max(0, ladder.indexOf(k));
  return SKIRMISH_OWN_DROP_BY_RARITY[Math.min(i, SKIRMISH_OWN_DROP_BY_RARITY.length - 1)];
}
function forgeRaidAnyReady(){ try{ return allRaidDefs().some(r=> raidCardIds(r).some(id=> raidRecipeReady(r, id))); }catch(e){ return false; } }
function socketGemChoices(){ const st = materiaStore(); return MATERIA_KINDS.concat(MATERIA_KINDS.map(m=> socketKind(m.id + '2')).filter(k=> k && (st[k.id]||0) > 0)); }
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
function itemCount(id){ return (loadItems().counts[id]||0); }
function addRenameTickets(n){ const v = Math.max(0, Math.min(RENAME_TICKET_CAP, renameTickets() + n)); try{ localStorage.setItem(RENAME_TICKET_KEY, String(v)); }catch(e){} return v; }
function noteGuildOwner(isOwner){ try{ if(isOwner) localStorage.setItem(GUILD_OWNER_KEY, '1'); else localStorage.removeItem(GUILD_OWNER_KEY); }catch(e){} }
function raidTicketItemName(){ return TX('ui.raid-ticket-item-name'); }
function raidBonusTicketName(){ return TX('ui.tu2-bonus-ticket-name'); }
function grantRaidTicketItems(n, rank){
  if(!(n > 0)) return 0; addRaidTicketItems(n);
  setTimeout(()=>{ try{ showToast(rank ? TX('toast.raid-ticket-granted', {raidRank: rank}) : TX('toast.raid-ticket-found'), 'ok'); }catch(e){} }, 1400);
  return n;
}
function raidTicketUseBtnHTML(cls){
  const n = raidTicketsHeld(); if(!n) return '';
  return `<button type="button" class="btn small ${cls || ''}" data-raid-use-ticket>${raidBonusTickets() ? raidBonusTicketIcon() : raidTicketItemIcon()} ${escapeHtml(TX('ui.raid-ticket-use', {n}))}</button>`;
}
function shopRaidTicketStock(){ const day = itemDay(); if(!shopRaidTicketInStockDay(day)) return 0; return shopRaidTicketSoldDay() === day ? 0 : 1; }
function shopRaidTicketSoldOut(){ const day = itemDay(); return shopRaidTicketInStockDay(day) && shopRaidTicketSoldDay() === day; }
function shopRaidTicketDetailHTML(){
  return `<b class="sd-name">${raidTicketItemIcon()} ${escapeHtml(raidTicketItemName())}</b><span class="sd-line">${escapeHtml(TX('ui.raid-ticket-shop-line', {cap: RAID_POINTS_MAX}))}</span><span class="sd-line">${escapeHtml(TX('ui.rename-ticket-you-carry', {n: raidTicketItems(), cap: RAID_TICKET_ITEM_CAP}))}</span><span class="sd-line">${escapeHtml(TX('ui.rw3-rt-stock', {n: shopRaidTicketStock()}))}</span><span class="sd-price">${shelfPriceHTML(RAID_TICKET_ITEM_COST)  }</span>${shopRaidTicketStock() < 1 ? `<span class="sd-why">${escapeHtml(TX(shopRaidTicketSoldOut() ? 'ui.rw3-rt-sold-out-why' : 'ui.rw3-rt-not-today-why'))}</span>` : shopRaidTicketFull() ? `<span class="sd-why">${escapeHtml(TX('ui.rename-ticket-full', {cap: RAID_TICKET_ITEM_CAP}))}</span>` : ''}`;
}
function kitUsesMax(m){ return KIT_USES_PER_FIGHT + (kitGrantsItemNode(m) ? 1 : 0); }
function kitSpent(m){ return kitUsesUsed(m) >= kitUsesMax(m); }
function openInventory(){
  if(matchState && !matchState.over) return;
  if(!tabOpen('inventory') || tutorialGateBlocks('inventory')){ showToast(TX('toast.that-opens-up-later-keep-pushing')); return; }
  const el = document.createElement('div'); el.className = 'inv-bag'; invSel = null;
  bwSheet({title: TX('ui.nav4-chest'), body: el, onOpen: ov=> ov.classList.add('inv-ov')});
  renderInventory();
}
function c18SpCardName(n){ try{ const d = getCardDefs()[n.card]; return d ? d.name : n.card; }catch(e){ return n.card; } }
function wildpathPoints(){
  const pr = loadConquestProgress(), done = new Set(pr.completed || []), ranks = pr.ranks || {};
  let maps = 0, sRanks = 0;
  mainConquestMaps().filter((m, i)=> !m.reserved && i >= WILDPATH_FROM_MAP).forEach(m=>{
    const key = mapRewardNodeKey(m); if(!key) return; const id = conquestNodeId(m.id, key);
    if(done.has(id)) maps++;
    if(done.has(id) && rankAtLeast(ranks[id], 'S')) sRanks++;
  });
  return {maps, sRanks, fromMaps: maps * WILDPATH_PER_MAP, fromS: sRanks * WILDPATH_PER_BOSS_S, total: maps * WILDPATH_PER_MAP + sRanks * WILDPATH_PER_BOSS_S};
}
function tavernCanRecruit(id){ const c = tavernRecruitCost(id); return (myCurrencies.beer||0) >= 1 && canAffordCost(c) && Object.entries(c.mats||{}).every(([m, n])=> ownedCount(m) >= n); }
function tavernRecruit(id){
  if(!tavernOffers().includes(id)) return 'gone'; if((myCurrencies.beer||0) < 1) return 'beer'; if(!tavernCanRecruit(id)) return 'cost';
  const c = tavernRecruitCost(id);
  myCurrencies.beer -= 1; myCurrencies.dust -= (c.dust||0); myCurrencies.gold -= (c.gold||0); saveCurrencies();
  Object.entries(c.mats||{}).forEach(([m, n])=> spendCopies(m, n));
  unlockCardForPlayer(id, 'tavern'); tavernMarkTaken(id);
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
function bwChoice({title, body, choices}){
  return new Promise(resolve=>{
    const ov = document.createElement('div'); ov.className = 'modal-overlay bw-text-dialog';
    ov.innerHTML = `<div class="modal" role="alertdialog" aria-modal="true" aria-label="${escapeAttr(title)}">
      <div class="modal-head-row"><h2>${escapeHtml(title)}</h2></div>
      <p class="panel-sub">${escapeHtml(body||'')}</p>
      <div class="modal-actions">${choices.map(c=> `<button type="button" class="btn ${c.primary?'primary':c.ghost?'ghost':''}" data-k="${escapeAttr(c.key)}">${escapeHtml(c.label)}</button>`).join('')}</div></div>`;
    document.body.appendChild(ov);
    const done = k=>{ ov.remove(); resolve(k); };
    ov.querySelectorAll('[data-k]').forEach(b=> b.onclick = ()=> done(b.dataset.k));
    ov.onkeydown = e=>{ if(e.key==='Escape'){ e.stopPropagation(); done('stay'); } };
    setTimeout(()=> (ov.querySelector('.btn.primary') || ov.querySelector('button')).focus(), 30);
  });
}
function bwSheet({title, body, actions, onClose, onOpen}){
  bwSheetClose();
  const ov = document.createElement('div'); ov.className = 'modal-overlay bw-sheet-ov';
  ov.innerHTML = `<section class="bw-sheet" role="dialog" aria-modal="true" aria-label="${escapeAttr(title || '')}"><div class="bws-grab" aria-hidden="true"></div>
    <header class="bws-head"><h2>${escapeHtml(title || '')}</h2><button type="button" class="modal-close-btn" data-x aria-label="${escapeAttr(_t('Close'))}">✕</button></header>
    <div class="bws-body"></div>${actions && actions.length ? `<div class="bws-actions">${actions.map((a, i)=> `<button type="button" class="btn ${a.primary ? 'primary' : a.ghost ? 'ghost' : ''}" data-a="${i}">${escapeHtml(a.label)}</button>`).join('')}</div>` : ''}</section>`;
  const bd = ov.querySelector('.bws-body'); if(body && body.nodeType) bd.appendChild(body); else bd.innerHTML = body || '';
  document.body.appendChild(ov);
  const undo = bwInertOthers(ov), opener = document.activeElement; let closed = false;
  const close = ()=>{ if(closed) return; closed = true; bwSheetCur = null; undo(); ov.remove(); try{ if(opener && opener.isConnected && opener !== document.body) opener.focus(); }catch(e){} try{ if(onClose) onClose(); }catch(e){} };
  bwSheetCur = close;
  ov.addEventListener('click', e=>{ if(e.target === ov || e.target.closest('[data-x]')){ close(); return; } const b = e.target.closest('[data-a]'); if(!b) return; const a = actions[+b.dataset.a]; if(a.onClick) a.onClick(); if(!a.keepOpen) close(); });
  ov.addEventListener('keydown', e=>{ if(e.key === 'Escape'){ e.stopPropagation(); close(); return; }
    if(e.key === 'Tab'){ const f = [...ov.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter(x=> !x.disabled && x.getClientRects().length); if(!f.length) return;
      if(e.shiftKey && document.activeElement === f[0]){ e.preventDefault(); f[f.length - 1].focus(); } else if(!e.shiftKey && document.activeElement === f[f.length - 1]){ e.preventDefault(); f[0].focus(); } } });
  if(onOpen) onOpen(ov);
  setTimeout(()=>{ if(!closed) (ov.querySelector('.bws-body button, .bws-actions .primary, [data-x]')).focus(); }, 30);
  return {close, el: ov};
}
function shopFeaturedFirst(packs){ return world1Open() ? packs.filter(p=> p.id === 'world1').concat(packs.filter(p=> p.id !== 'world1')) : packs; }
function shopBreadSold(){ try{ return localStorage.getItem(SHOP_BREAD_KEY) === '1'; }catch(e){ return false; } }
function shopKitSold(day){ try{ return localStorage.getItem(SHOP_KIT_KEY) === String(day); }catch(e){ return false; } }
function shelfStatus(p){
  if(packOnSale(p)) return null;
  if(p.id === MYSTERY_PACK_ID && !p.anytime) return {tape:'🧭 Wandering trader', why: (wanderingMerchantToday() && wandererState().found && (wandererState().mystery||0) >= MYSTERY_PER_VISIT) ? `Sold out: ${MYSTERY_PER_VISIT} a visit. The trader comes back another day.` : `Only the wandering trader sells these, ${MYSTERY_PER_VISIT} a visit. Find their barrow on the map.`};
  const sp = packMerchantLocked(p) ? packMerchant(p) : null;
  if(sp) return {tape:`${sp.icon} ${sp.name}`, why:`Arrives with the ${sp.name}, further along the Conquest map.`};
  return {tape:'Coming soon', why:'Not on sale yet.'};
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
function openNestPicker(slot, tab){
  if(slot != null && typeof slot === 'object') slot = null;
  const defs = getCardDefs(), eggs = nestPackedEggs(), kids = nurtureCandidates();
  if(tab !== 'eggs' && tab !== 'young') tab = (!eggs.length && kids.length) || nestNurturePrefill ? 'young' : 'eggs';
  const ov = document.createElement('div'); ov.className = 'modal-overlay'; ov.setAttribute('role', 'dialog');
  ov.innerHTML = `<div class="modal nest-picker" aria-label="${escapeAttr(TX('ui.ne-pick-title'))}"><div class="modal-head-row"><h2>🪺 ${escapeHtml(TX('ui.ne-pick-title'))}</h2><button class="modal-close-btn" data-close aria-label="Close">✕</button></div>
    ${neWalletHTML(['kibble', 'dust', 'gold'])}
    <div class="facility-tabs ne-pick-tabs" role="tablist" aria-label="${escapeAttr(TX('ui.ne-pick-title'))}"><button type="button" role="tab" class="chip facility-tab ${tab === 'eggs' ? 'on' : ''}" data-np-tab="eggs" aria-selected="${tab === 'eggs'}">🥚 ${escapeHtml(TX('ui.ne-pick-tab-eggs'))} <small>${eggs.length}</small></button><button type="button" role="tab" class="chip facility-tab ${tab === 'young' ? 'on' : ''}" data-np-tab="young" aria-selected="${tab === 'young'}">🌱 ${escapeHtml(TX('ui.ne-pick-tab-young'))} <small>${kids.length}</small></button></div>
    <div class="ne-pick-pane" data-np-pane="eggs" ${tab === 'eggs' ? '' : 'hidden'}>${eggs.length ? `<div class="np-grid">${eggs.map(e=>{ const k = EGG_KINDS[e.kind] || EGG_KINDS.woodland, t = NEST_TYPES[k.type] || NEST_TYPES.woodland;
      return `<button type="button" class="np-item" data-np-egg="${escapeAttr(e.id)}"><span class="np-ico">${nestPicHTML(nestPicDef(e), k.icon)}</span><b>${escapeHtml(k.name)}</b><small>${t.icon} ${escapeHtml(t.name)} · hatches in ${k.hatchHours}h</small></button>`; }).join('')}</div>` : '<p class="panel-sub">No eggs in your pack. They turn up on the road.</p>'}</div>
    <div class="ne-pick-pane" data-np-pane="young" ${tab === 'young' ? '' : 'hidden'}><p class="panel-sub">${escapeHtml(TX('ui.ne-young-help', {h: NURTURE_HOURS}))}</p>
    ${kids.length ? `<div class="np-grid np-cards">${kids.map(id=>{ const ok = canAffordNurture(id); return `<button type="button" class="np-item np-card ${ok ? '' : 'is-short'} ${nestNurturePrefill === id ? 'is-pre' : ''}" data-np-card="${escapeAttr(id)}" aria-label="${escapeAttr(defs[id].name + (ok ? '' : ': not enough to train yet'))}">${cardTileHTML(defs[id], {inPlay:true, size:'full'  })}<b>${escapeHtml(defs[id].name)}</b></button>`; }).join('')}</div>
      <div class="np-confirm" hidden></div>` : `<p class="panel-sub">${escapeHtml(TX('ui.ne-young-none'))}</p>`}</div></div>`;
  document.body.appendChild(ov); nestNurturePrefill = null;
  ov.querySelectorAll('[data-np-tab]').forEach(b=> b.addEventListener('click', e=>{ e.stopPropagation(); const k = b.dataset.npTab;
    ov.querySelectorAll('[data-np-tab]').forEach(x=>{ const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', on); });
    ov.querySelectorAll('[data-np-pane]').forEach(p=> p.hidden = p.dataset.npPane !== k); try{ SoundKit.shelfPick && SoundKit.shelfPick(); }catch(_){} }));
  const close = ()=> ov.remove();
  const conf = ov.querySelector('.np-confirm');
  const train = id=>{ const r = startNurture(id, slot); if(r === 'locked' || r === 'taken' || r === 'full'){ nestNeedToast(nestRefusalText(r)); return false; } if(r === 'ok'){ try{ SoundKit.unlockChime && SoundKit.unlockChime(); }catch(_){} close(); renderNest(); try{ fxHook('nestTrain', id); }catch(_){} showToast(TX('toast.is-in-training-back-in-h', {v1: defs[id].name, NURTURE_HOURS}), 'ok'); return true; } return false; };
  ov.addEventListener('click', e=>{ if(e.target === ov || e.target.closest('[data-close]')) return close();
    const eg = e.target.closest('[data-np-egg]'), cd = e.target.closest('[data-np-card]'), go = e.target.closest('[data-np-train]'), no = e.target.closest('[data-np-cancel]');
    if(eg){ const r = placeEggInNest(eg.dataset.npEgg, slot); if(r === true){ try{ SoundKit.shelfPick(); }catch(_){} close(); renderNest(); try{ fxHook('nestEggPlaced', eg.dataset.npEgg); }catch(_){} } else { denyShake(eg); if(r) nestNeedToast(nestRefusalText(r)); } }
    else if(go){ if(!train(go.dataset.npTrain)) denyShake(go); }
    else if(e.target.closest('[data-np-tab]')) return;
    else if(no){ conf.hidden = true; ov.querySelectorAll('.np-card.is-picked').forEach(x=> x.classList.remove('is-picked')); }
    else if(cd){ const id = cd.dataset.npCard;
      if(!canAffordNurture(id)){ denyShake(cd); nestNeedToast('Need ' + nurtureShortfall(id).join(' and ')); return; }
      { const at = nestSlotFor(nestState(), slot); if(!at.ok){ denyShake(cd); nestNeedToast(nestRefusalText(at.why)); return; } }
      ov.querySelectorAll('.np-card.is-picked').forEach(x=> x.classList.remove('is-picked')); cd.classList.add('is-picked');
      conf.innerHTML = `<span class="np-conf-name">🌱 ${escapeHtml(defs[id].name)} <small>to Level 1 in ${NURTURE_HOURS}h</small></span><button type="button" class="btn ghost small" data-np-cancel>Cancel</button><button type="button" class="btn primary" data-np-train="${escapeAttr(id)}">🌱 Train${btnCostHTML(nurtureCostFor(id))}</button>`;
      conf.hidden = false; try{ conf.querySelector('[data-np-train]').focus({preventScroll:true}); conf.scrollIntoView({block:'nearest'}); }catch(_){} } });
}
function rollBabyRescue(node){
  if(!node || !node.deck || node.kind==='tutorial' || Math.random() >= 0.06) return null;
  const defs = getCardDefs(), tally = {};
  Object.entries(node.deck).forEach(([id, k])=>{ const d = defs[id]; if(!d) return; Object.keys(NEST_TYPES).forEach(t=>{ if(t !== 'woodland' && NEST_TYPES[t].test(d)) tally[t] = (tally[t]||0) + k; }); });
  const type = Object.keys(tally).sort((a,b)=> tally[b] - tally[a])[0] || 'woodland';
  rescueBaby(type, node.key); return type;
}
function renderPromotionPage(){
  const root = document.getElementById('view-promotion'); if(!root) return;
  root.innerHTML = `<div class="panel tu2-promo-page"><h2>⬆ ${escapeHtml(TX('ui.tu2-promo-title'))} <span class="tu2-soon-chip">${escapeHtml(TX('ui.tu2-coming-soon'))}</span></h2>
    <div class="tu2-promo-art" aria-hidden="true"><span>🃏</span><i>→</i><span>✨</span></div>
    <p>${escapeHtml(TX('ui.tu2-promo-p1'))}</p>
    <p class="panel-sub">${escapeHtml(TX('ui.tu2-promo-p2'))}</p></div>`;
}
function packPoolReady(pack){ return adminModeEnabled || packCardPool(null, pack.pool||1).length >= Math.min(pack.cards||PACK_DEFAULT_CARDS, 5); }
function packSetCost(pack, qty){
  const d = PACK_BUNDLE_DISCOUNT[qty] || 0, c = pack.cost || {};
  return {gold: Math.round((c.gold||0)*qty*(1-d)), gems: Math.round((c.gems||0)*qty*(1-d)), discount:d};
}
function bonusCopyChance(rarity){
  let i = BONUS_COPY_LADDER.indexOf(BONUS_COPY_ALIAS[rarity] || rarity || 'common'); if(i < 0) i = BONUS_COPY_LADDER.indexOf('legendary');
  return i <= 4 ? (5 - i) / 100 : 0.01 * Math.pow(0.5, i - 4);
}
function collectSubfaction(id){ const s = loadSubfactions(); if(s.has(id)) return false; s.add(id); try{ localStorage.setItem(SUBFACTIONS_KEY, JSON.stringify([...s])); }catch(e){} return true; }
function copiesOwned(id){ return ((myCardCopies && myCardCopies[id]) || []).length; }
function baseTrackPool(){ return packCardPool(getCardDefs(), 'basic', true, true); }
function faction2StepDone(step, r){ return step === 'T1' ? r.tut >= 1 : step === 'T2' ? r.tut >= 2 : step <= r.hi; }
function loadFactionPool(){
  let st; try{ st = JSON.parse(localStorage.getItem(FACTION_POOL_KEY) || 'null'); }catch(e){ st = null; }
  st = st && typeof st === 'object' ? st : {left:{}, collected:0, growth:[], seen:{}}; st.left = st.left || {}; st.growth = st.growth || []; st.seen = st.seen || {};
  const defs = getCardDefs();
  if(st.v !== 3){ Object.keys(st.left).forEach(id=>{ if(defs[id]) st.left[id] = Math.max(0, Math.min(st.left[id] | 0, factionPoolCopiesOf(defs[id]) - copiesOwned(id))); }); st.v = 3; }
  const mine = new Set(factionCardsOfMine());
  factionPoolCardIds().forEach(id=>{ if(st.seen[id] || !defs[id]) return; st.seen[id] = 1;
    let own = 0; try{ own = copiesOwned(id); }catch(e){} st.left[id] = Math.max(0, factionPoolCopiesOf(defs[id]) - own);
    if(mine.has(id)) st.growth.push(id); });
  if(typeof st.received !== 'number'){ try{ st.received = Object.keys(st.seen).reduce((t, id)=> t + copiesOwned(id), 0); }catch(e){ st.received = 0; } }
  return st;
}
function journeysAdminOnly(){ return JOURNEYS_HIDDEN && typeof adminModeEnabled !== 'undefined' && !!adminModeEnabled; }
function rollConquestPackDrops(node, isFirstClear){
  const out = {pack:null, food:0, newSub:false};
  if(!node || node.kind === 'tutorial') return out;
  const bigFight = ['elite','boss','raidboss','finalboss'].includes(baseKind(node.kind||'skirmish'));
  if(isFirstClear && cardRewardTokens(node).length) out.cards = grantRewardTokens(node);
  else if(bigFight && isFirstClear){ out.cards = []; const b = trackPick(baseTrackPool()); if(b && grantOne(b, 'progressTrack')) out.cards.push(b); }
  if(isFirstClear && factionMilestone(node)){ const m = mapOfNode(node); out.cards = (out.cards || []).concat(faction2TrackGrant(m ? mapNumberOf(m.id) : null)); }
  try{ const fx = factionTrackOnWin(node, isFirstClear); if(fx.length) out.cards = (out.cards || []).concat(fx); }catch(e){}
  return out;
}
function pl1HeldPackCount(){ try{ return (JSON.parse(localStorage.getItem(HELD_PACKS_KEY) || '[]') || []).length; }catch(e){ return 0; } }
function grantEndPack(id){ const pack = endPackOf(id); if(!pack) return null;
  const o = purchasePackOnce(pack, true, {newFirst: REWARD_NEW_FIRST, gated: true}); if(!o) return null;
  saveCurrencies(); if(o.leveledId) saveCardLevels(); try{ bumpQuestCounter('packsOpened', 1); }catch(e){}
  queuePackReveal(pack, o); return o; }
function isBaseCardDef(d){ return !!(d && !d.token && !d.hero && cardBaseLevel(d) === 0); }
function packPressClose(){ const ov = document.getElementById('packOpenOverlay'); if(ov && !ov.querySelector('#poStrip')){ ov.hidden = true; ov.innerHTML = ''; document.documentElement.classList.remove('po2-open'); } }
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
function guildSkillsPanelHTML(guild, members){
  if(!GuildM) return '';
  const mine = members.find(m=> m.profile_id === cloudUserId);
  const can = GuildM.canUpgrade(guild, mine, cloudUserId);
  const st = guildSkills.guildId === guild.id ? guildSkills : {status: 'loading', levels: {}, seeds: 0};
  const live = st.status === 'live', pv = guildSkillPreview();
  const note = st.status === 'missing' ? `<p class="gsk-note">${escapeHtml(TX('ui.gskill-preview-note'))}</p>`
    : st.status === 'error' ? netErrorHTML(TX('net.gskill-load-failed'), 'guildSkills', ()=>{ loadGuildSkills(guild.id).then(()=>{ if(currentTab === 'guild') renderGuild(); }); })
    : st.status === 'loading' ? `<div class="empty-hint">${escapeHtml(TX('ui.gskill-loading'))}</div>` : '';
  const rows = GuildM.SKILLS.filter(s=> !s.soon || GUILD_SKILLS_SHOW_SOON).map(s=>{
    const t = guildSkillText(s);
    if(s.soon) return `<li class="gsk is-soon" aria-disabled="true"><span class="gsk-ico" aria-hidden="true">${s.icon}</span><div class="gsk-body"><b>${escapeHtml(t.name)}</b><span>${escapeHtml(t.desc)}</span></div><span class="gsk-tag">🔒 ${escapeHtml(TX('ui.gskill-coming-soon'))}</span></li>`;
    const lv = live ? (st.levels[s.id] || 0) : 0, cost = GuildM.nextCost(s.id, lv);
    const now = lv ? TX('ui.gskill-rooted-walls-now', {pct: GuildM.effectAt(s.id, lv)}) : '';
    const act = !live ? '' : cost == null ? `<span class="gsk-tag">${escapeHtml(TX('ui.gskill-maxed'))}</span>`
      : can ? `<button type="button" class="btn small primary" data-gskill-up="${escapeAttr(s.id)}" data-gskill-from="${lv}"${st.seeds < cost ? ' aria-disabled="true"' : ''}>${escapeHtml(TX('ui.gskill-upgrade', {cost}))}</button>`
      : `<span class="gsk-tag">${escapeHtml(TX('ui.gskill-next-cost', {cost}))}</span>`;
    const pvl = pv ? (pv[s.id] || 0) : null;
    const admin = adminModeEnabled ? `<span class="gsk-admin" role="group" aria-label="${escapeAttr(TX('ui.gskill-admin-preview'))}"><button type="button" class="btn small" data-gskill-prev="${escapeAttr(s.id)}" data-d="-1" aria-label="−1">−</button><small>${escapeHtml(TX('ui.gskill-admin-level', {n: pvl == null ? '–' : pvl}))}</small><button type="button" class="btn small" data-gskill-prev="${escapeAttr(s.id)}" data-d="1" aria-label="+1">+</button></span>` : '';
    return `<li class="gsk"><span class="gsk-ico" aria-hidden="true">${s.icon}</span><div class="gsk-body"><b>${escapeHtml(t.name)} <small>${escapeHtml(TX('ui.gskill-level', {n: lv, max: s.maxLevel}))}</small></b><span>${escapeHtml(t.desc)}</span>${now ? `<span class="gsk-now">${escapeHtml(now)}</span>` : ''}</div><div class="gsk-act">${act}${admin}</div></li>`;
  }).join('');
  return `<div class="panel guild-skills">
      <h2>🌱 ${escapeHtml(TX('ui.gskill-title'))}${live ? ` <span class="panel-sub-inline gsk-seeds">${escapeHtml(TX('ui.gskill-seeds', {n: st.seeds.toLocaleString()}))}</span>` : ''}</h2>
      <p class="panel-sub">${escapeHtml(TX('ui.gskill-sub', {per: GuildM.SEEDS_PER_DAMAGE.toLocaleString(), cap: GuildM.SEED_WEEK_CAP}))}${live && !can ? ' ' + escapeHtml(TX('ui.gskill-owner-only')) : ''}</p>
      ${note}
      <ul class="gsk-list">${rows}</ul>
      ${adminModeEnabled ? `<p class="gsk-note gsk-admin-note">🛠️ ${escapeHtml(TX('ui.gskill-admin-preview'))}${pv ? ` <button type="button" class="btn small" id="gskPrevClear">${escapeHtml(TX('ui.gskill-admin-clear'))}</button>` : ''}</p>` : ''}
    </div>`;
}
function wireGuildSkills(root){
  if(!GuildM || !myGuild) return;
  root.querySelectorAll('[data-gskill-up]').forEach(b=> b.addEventListener('click', async ()=>{
    const id = b.getAttribute('data-gskill-up'), from = +b.getAttribute('data-gskill-from') || 0, cost = GuildM.nextCost(id, from);
    if(b.getAttribute('aria-disabled') === 'true'){ showToast(TX('net.gskill-no-seeds', {cost: cost || 0, n: guildSkills.seeds}), 'error'); denyShake(b); return; }
    if(b.disabled) return; b.disabled = true;
    const g = myGuild, res = await upgradeGuildSkill(g.id, id, from);
    if(res.error){ b.disabled = false; showToast(res.error, 'error'); if(res.stale || res.notOn){ await loadGuildSkills(g.id); if(currentTab === 'guild') renderGuild(); } return; }
    if(guildSkills.guildId === g.id){ guildSkills.levels = Object.assign({}, guildSkills.levels, {[id]: res.level}); guildSkills.seeds = res.seeds; guildSkills.at = Date.now(); }
    showToast(TX('toast.gskill-upgraded', {name: guildSkillText(GuildM.byId(id)).name, n: res.level}), 'ok');
    if(currentTab === 'guild') renderGuild();
  }));
  root.querySelectorAll('[data-gskill-prev]').forEach(b=> b.addEventListener('click', ()=>{
    if(!adminModeEnabled) return;
    const id = b.getAttribute('data-gskill-prev'), s = GuildM.byId(id); if(!s) return;
    const pv = Object.assign({}, guildSkillPreview() || {}); pv[id] = Math.max(0, Math.min(s.maxLevel, (pv[id] || 0) + (+b.getAttribute('data-d') || 0)));
    setGuildSkillPreview(pv); renderGuild();
  }));
  const clr = root.querySelector('#gskPrevClear'); if(clr) clr.addEventListener('click', ()=>{ setGuildSkillPreview(null); renderGuild(); });
}
function guildBrowseListHTML(list){
  if(!list.length) return '<div class="empty-hint">No guilds exist yet — be the first to create one!</div>';
  return `<div class="guild-browse-list">${list.map(g=>`
    <div class="guild-browse-row">
      <span>${escapeHtml(g.icon)} <b>${escapeHtml(g.name)}</b> <span class="panel-sub-inline">[${escapeHtml(g.tag)}]</span></span>
      <button class="btn small" data-joinguild="${escapeAttr(g.id)}">Join</button>
    </div>`).join('')}</div>`;
}
function playerPreviewHTML(){
  const d = myDecks.find(x=> x.id===activeDeckId) || myDecks[0];
  return `<div class="player-preview-panel">
    <div class="pp-card">
      <div class="pp-banner ui16-pp" ${ui16LookAttrs(loadAvatar())  }>
        <div class="pp-avatar">${avatarHTML(loadAvatar(), 60)}</div>
        <div class="pp-who"><div class="pp-name ui16-name">${ui16NameHTML(loadAvatar(), myProfile ? myProfile.name : 'Guest')}</div><div class="pp-title">${escapeHtml(avatarTitleLabel(loadAvatar()))}</div></div>
        <span class="conquest-rank-badge pp-rank">${escapeHtml(rankLabel('collection'))}</span>
      </div>
      ${d ? deckShowcaseHTML(d) : '<p class="panel-sub">No deck yet.</p>'}
      ${tabOpen('deck') ? '<button type="button" class="btn small" id="ppEditDeckBtn">🃏 Edit this deck</button>' : ''}
    </div>
  </div>`;
}
function openRivalsView(){
  bwSheet({title: TX('ui.pf-others'), body: playerPreviewHTML(), onOpen: ov=>{ const b = ov.querySelector('#ppEditDeckBtn'); if(b) b.onclick = ()=>{ bwSheetClose(); deckOpenBuilderOnce = true; deckShowList = false; deckEditingId = null; switchTab('deck'); }; }});
}
function collectionScoreBarHTML(){
  const c = collectionScoreInfo();
  return `<div class="cx-score" role="group" aria-label="${escapeAttr(TX('ui.score-title'))}"><span class="cx-score-ico" aria-hidden="true">📚</span>
    <div class="cx-score-main"><span class="cx-score-k">${escapeHtml(TX('ui.score-title'))}</span><span class="cx-score-n"><b>${c.score}</b> / ${c.max}</span>
      <span class="pf-tile-bar"><span style="width:${c.pct}%"></span></span><small>${escapeHtml(TX('ui.score-sub'))}</small></div>
    <ul class="cx-score-facts"><li>🗂️ ${escapeHtml(TX('ui.score-cards', {n: c.owned, total: c.total}))}</li><li>🏰 ${escapeHtml(TX('ui.score-brambles', {n: c.brambles, total: c.bramblesTotal}))}</li>
      <li><button type="button" class="cx-score-achv" data-goachv>🏆 ${escapeHtml(TX('ui.score-achievements', {n: c.achv, total: c.achvTotal}))}${c.ready ? ` · <em>${escapeHtml(TX('ui.score-ready', {n: c.ready}))}</em>` : ''}</button></li></ul></div>`;
}
function res3GrantLevelReward(k, L, quiet){
  if(k === 'leaves'){ Object.entries(RES4_LEVEL_LEAVES).forEach(([c, v])=> grantCurrency(c, v)); if(!quiet) try{ showToast('⭐ ' + TX('ui.res4-lt-leaves-toast', {n: L, gold: RES4_LEVEL_LEAVES.gold, dust: RES4_LEVEL_LEAVES.dust}), 'ok'); }catch(e){} return; }
  if(!armouryOpen()){ holdPackForArmoury({kind:'res3level', id:k, level:L}); return; }
  if(k === 'faction'){ grantFactionPack(myFactionPackId(), 1); return; }
  const base = getShopPacks().find(p=> p.id === res4LevelPackId(k)); if(!base) return;
  const pack = Object.assign({}, base, {cards: k === 'card' ? 1 : 3, metal:0, kroon:0, endReward:true, name: TX('ui.res3-lt-pack-name', {n: L, name: k === 'card' ? TX('ui.res3-lt-card') : base.name})});
  const o = purchasePackOnce(pack, true, {newFirst: true, gated: true}); if(!o) return;
  saveCurrencies(); if(o.leveledId) saveCardLevels(); try{ bumpQuestCounter('packsOpened', 1); }catch(e){}
  if(k === 'card'){ if(!quiet || document.querySelector('.winloss-overlay')) ui23LevelCardShown(o.results || [], L); return (o.results || []).map(r=> r && r.id).filter(Boolean); }
  queuePackReveal(pack, o);
}
function res4TrailDaysLeft(now){ now = now || new Date(); const next = new Date(now.getFullYear(), now.getMonth() + 1, 1); return Math.max(1, Math.ceil((next - now) / 86400000)); }
function res4TrailEarn(st, n, why, vars){
  if(!(n > 0)) return; const before = res4TrailTier(st.pts);
  st.pts += n; st.log = [{n, why, vars: vars || null, t: Date.now()}].concat(st.log || []).slice(0, 8); res4TrailSave(st);
  const after = res4TrailTier(st.pts);
  if(after > before) setTimeout(()=>{ try{ showToast('🚐 ' + TX('ui.res4-tr-reached', {n: after}), 'ok'); }catch(e){} }, 900);
  try{ res4TrailRefreshBadges(); }catch(e){}
}
function res4TrailClaim(t){
  const st = res4TrailState(); if(t > res4TrailTier(st.pts) || st.claimed.includes(t)) return null;
  st.claimed.push(t); res4TrailSave(st); const cur = res4TrailGrantTier(t, st); try{ res4TrailRefreshBadges(); }catch(e){} return cur;
}
function res4TrailPickHTML(st, reached){
  const t = res4TrailPick; if(!t) return `<p class="tr-pick-hint">${escapeHtml(TX('ui.res4-tr-pick-hint'))}</p>`;
  const parts = res4TrailRewardParts(TRAIL_FREE[t - 1] || {}), got = st.claimed.includes(t), ready = t <= reached && !got, need = t * TRAIL_TIER_COST - st.pts;
  return `<div class="tr-pick"><b>${escapeHtml(TX('ui.res4-tr-tier', {n: t}))}</b><span class="tr-pick-rw">${parts.map(p=> `<span><i aria-hidden="true">${p.icon}</i> ${escapeHtml(p.name)}</span>`).join('')}</span>
    ${got ? `<span class="tr-pick-state">✓ ${escapeHtml(TX('ui.res4-tr-got'))}</span>` : ready ? `<button type="button" class="btn primary small" data-tr-claim="${t}">🎁 ${escapeHtml(TX('ui.res4-tr-claim'))}</button>` : `<span class="tr-pick-state">🏷️ ${escapeHtml(TX('ui.res4-tr-need', {n: need}))}</span>`}
    <span class="tr-pick-prem">🔒 ${TRAIL_PREMIUM[t - 1] || ''} ${escapeHtml(TX('ui.res4-tr-premium'))}</span></div>`;
}
function adminProfileToolsHTML(){
  if(!adminModeEnabled) return '';
  const top = Math.max(0, mainConquestMaps().length - 1);
  return `<div class="panel pf-admin"><h3>🚨 Admin: resets</h3><p class="panel-sub">Your card and map edits, NPC speeches and settings are kept.</p>
    <div class="pf-admin-row"><button type="button" class="btn small danger" id="pfResetAll">Reset all</button><span>Start this device over as a new player.</span></div>
    <div class="pf-admin-row"><button type="button" class="btn small" id="pfResetCodex">Reset Codex</button><span>Forget every card seen (owned cards stay).</span></div>
    <div class="pf-admin-row"><button type="button" class="btn small danger" id="pfResetForge">${escapeHtml(TX('ui.fg-reset-forge'))}</button><span>${escapeHtml(TX('ui.fg-reset-forge-help'))}</span></div>
    <div class="pf-admin-row"><button type="button" class="btn small" id="pfResetMap">Reset to Map</button><input type="number" id="pfResetMapN" min="0" max="${top}" value="${Math.min(top, playerMapReach())}" aria-label="Map number"><span>Maps before it cleared, their features open.</span></div>
    <div class="pf-admin-row"><button type="button" class="btn small danger" id="pfFullReset">🧨 ${escapeHtml(TX('ui.ui17-fr-btn'))}</button><span>${escapeHtml(TX('ui.ui17-fr-help'))}</span></div>
    <p class="pf-admin-confirm" id="pfAdminConfirm" hidden></p></div>`;
}
function ui17LocalReset(store, session, opts){
  opts = opts || {};
  const keys = []; for(let i = 0; i < store.length; i++) keys.push(store.key(i));
  const gone = ui17ResetKeys(keys); gone.forEach(k=> store.removeItem(k));
  try{ session && session.clear(); }catch(e){}
  store.setItem(PROGRESS_SHRINK_OK_KEY, '1');
  if(opts.adminMode) store.setItem(ADMIN_MODE_KEY, '1');
  store.setItem(UI17_INF_ENERGY_KEY, '1');
  if(opts.note) store.setItem(UI17_RESET_NOTE_KEY, opts.note);
  return gone;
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
function liveBattleModes(){ return Registry.battleModes().filter(m=> m.live!==false); }
function openInviteModal(friendId){
  const p = Registry.users._cache.get(friendId) || {display_name:'your friend'};
  const overlay = document.getElementById('authGateOverlay'); if(!overlay) return;
  const modes = liveBattleModes();
  if(!inviteSettings.battleMode || !modes.some(m=>m.id===inviteSettings.battleMode)) inviteSettings.battleMode = modes[0] ? modes[0].id : Registry.defaultBattleMode();
  const std = standardFormatOn(), inviteDeck = std ? loadStandardDeck() : myDeckCounts;
  const rankProblem = deckTotal(inviteDeck)===DECK_SIZE ? (deckRankProblemText(inviteDeck, deckLeaderIds()) || liveCopyProblemText(inviteDeck)) : '';
  const deckOk = deckTotal(inviteDeck)===DECK_SIZE && !rankProblem;
  const modeHTML = ()=> modes.map(m=> `<button type="button" class="tk-speed-btn ${m.id===inviteSettings.battleMode?'is-on':''}" role="radio" aria-checked="${m.id===inviteSettings.battleMode}" data-inv-mode="${m.id}">${m.icon} ${escapeHtml(m.label)}</button>`).join('');
  overlay.innerHTML = `<div class="modal invite-modal" role="dialog" aria-labelledby="invTitle">
    <div class="modal-head-row"><h2 id="invTitle">⚔️ Invite ${escapeHtml(p.display_name||'friend')}</h2><button class="modal-close-btn" id="invClose" aria-label="Close">✕</button></div>
    <p class="panel-sub">A private, friendly match — no rating change.</p>
    <div class="inv-field"><div class="inv-label">Arena type</div><div class="tk-seg inv-modes" role="radiogroup" aria-label="Arena type">${modeHTML()}</div>
      <p class="inv-blurb" id="invBlurb">${escapeHtml((Registry.battleMode(inviteSettings.battleMode)||{}).blurb||'')}</p></div>
    <div class="inv-field"><div class="inv-label">Your deck</div><div class="inv-deck ${deckOk?'':'is-bad'}">${deckOk ? `✅ ${std?'🃏 Standard deck (all Level 1)':'Active deck'} · ${DECK_SIZE} cards` : rankProblem ? `⚠️ ${escapeHtml(rankProblem)}` : `⚠️ Your ${std?'Standard ':''}deck has ${deckTotal(inviteDeck)} cards — it needs exactly ${DECK_SIZE}. Fix it in Deck first.`}</div></div>
    <div class="auth-actions"><button type="button" class="btn" id="invCancel">Cancel</button><button type="button" class="btn primary" id="invSend" ${deckOk?'':'disabled'}>Send invite</button></div>
  </div>`;
  overlay.hidden = false;
  const close = ()=>{ overlay.hidden = true; overlay.innerHTML = ''; };
  document.getElementById('invClose').onclick = close; document.getElementById('invCancel').onclick = close;
  overlay.onclick = e=>{ if(e.target===overlay) close(); };
  overlay.querySelectorAll('[data-inv-mode]').forEach(b=> b.onclick = ()=>{
    inviteSettings.battleMode = b.dataset.invMode;
    overlay.querySelectorAll('[data-inv-mode]').forEach(x=>{ x.classList.toggle('is-on', x===b); x.setAttribute('aria-checked', x===b); });
    document.getElementById('invBlurb').textContent = (Registry.battleMode(inviteSettings.battleMode)||{}).blurb||'';
  });
  document.getElementById('invSend').onclick = async ()=>{
    const btn = document.getElementById('invSend'); btn.disabled = true;
    try{
      const { data, error } = await sbClient.rpc('send_match_invite', {p_to: friendId, p_settings: {battleMode: inviteSettings.battleMode, friendly: true, format: std ? 'standard' : 'collection'}, p_deck: publicDeck(inviteDeck), p_character: myCharacterId, p_leader: matchLeaderId() || null});
      if(error) throw error;
      Social.outgoingInvite = data; close();
      showToast(TX('toast.invite-sent-to', {v1: p.display_name||'your friend'}), 'ok');
      if(currentTab==='friends') renderFriends();
      pollMyInvite();
    }catch(err){ btn.disabled = false; showToast(socialErrText(err), 'error'); }
  };
}
function pollMyInvite(){
  clearTimeout(myInvitePoll);
  const inv = Social.outgoingInvite; if(!inv || !sbClient) return;
  myInvitePoll = setTimeout(async ()=>{
    try{ const { data } = await sbClient.from('match_invites').select('*').eq('id', inv.id).maybeSingle(); if(data) await onMyInviteUpdated(data); }catch(e){}
    if(Social.outgoingInvite && Social.outgoingInvite.id===inv.id) pollMyInvite();
  }, 4000);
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
function caveLampBaseR(){ const m = CONQUEST_MAPS.find(x=> x.id === conquestSelectedMap); return (m && mapBlotsOut(m) && caveMapCleared(m)) ? 195 : 150; }
function caveFireSpots(mapId, nodes){
  const out = [], taken = nodes.map(n=> ({x:n.x, y:n.y}));
  nodes.forEach(n=>{ const rnd = caveSeeded(mapId + ':' + n.key + ':fire'), count = Math.floor(rnd() * 3);
    for(let k = 0; k < count; k++) for(let t = 0; t < 10; t++){
      const a = rnd() * Math.PI * 2, d = 6 + rnd() * 5, x = n.x + Math.cos(a) * d, y = n.y + Math.sin(a) * d * 1.4;
      if(x < 4 || x > 96 || y < 7 || y > 93 || taken.some(q=> Math.hypot(q.x - x, (q.y - y) / 1.4) < 4.6)) continue;
      out.push({x, y, key: n.key}); taken.push({x, y}); break; } });
  if(out.length <= CAVE_FIRES_MAX) return out;
  const step = out.length / CAVE_FIRES_MAX; return Array.from({length: CAVE_FIRES_MAX}, (_, k)=> out[Math.floor(k * step + step / 2)]);
}
function settingsFlagSync(){ document.body.classList.toggle('settings-open', SETTINGS_OPEN.size > 0); }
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
function rankMerge(a, b){
  const A = rankParse(a), B = rankParse(b), n = st=> !st ? -1 : (st.games | 0) + (st.pts != null ? 9 : st.placement.games.length);
  if(A.srv !== B.srv) return JSON.stringify(A.srv ? A : B);
  RANK_KINDS.forEach(k=>{ const x = A[k], y = B[k]; if(y && (!x || y.season > x.season || y.season === x.season && n(y) > n(x))){ A[k] = y; if(B.last[k]) A.last[k] = B.last[k]; } });
  return JSON.stringify(A);
}
function rankSeek(kind){ const st = rankState(kind); return st.pts != null ? st.pts : BramblewoodRank.placementNext(st).pts; }
function rankRowsHTML(rows){
  if(!rows.length) return `<div class="empty-hint">${escapeHtml(TX('ui.rank2-empty'))}</div>`;
  const li = p=>{ const sh = p.shown || {}, t = rankText(sh, sh.top ? p.n : 0); return `<li class="${p.me ? 'is-me' : ''}"><em>${p.n <= 3 ? ['🥇','🥈','🥉'][p.n - 1] : p.n}</em>${rankHex(sh.lv, t)}<span translate="no">${escapeHtml(p.name || 'Woodland Warrior')}</span><b>${Number(p.pts) || 0}</b></li>`; };
  return `<ol class="uwr-podium">${rows.slice(0, 3).map(li).join('')}</ol><ol class="uwr-list" start="4">${rows.slice(3).map(li).join('')}</ol>`;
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
function expWhoText(f){ return TX('ui.ex-who-' + (/^skill:/.test(f) ? f.slice(6) : f)); }
function expLegend(on){ const m = document.querySelector('.ex8-map, .ex-board'); if(m) m.classList.toggle('show', on == null ? !m.classList.contains('show') : on); }