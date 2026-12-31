
function legacyNodeKey(mapId, key){
  if(mapId === 'mm'){ const m = /^6-MM-(\d+)$/.exec(String(key)); return m ? `mm-${m[1]}` : key; }
  const r = LEGACY_NODE_KEYS_REV[mapId]; return (r && Object.prototype.hasOwnProperty.call(r, key)) ? r[key] : key;
}
function migrateLegacyNodeIds(){
  try{
    const keys = []; for(let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if(k && k.startsWith('bramblewood_')) keys.push(k); }
    keys.forEach(k=>{ try{ const raw = localStorage.getItem(k), v = migrateStoredNodeValue(k, raw); if(v !== raw) localStorage.setItem(k, v); }catch(e){} });
  }catch(e){   }
}
function chargeLabel(c){ const cp = chargeParts(c) || {n:1, act:null}; return `Charge ${cp.n} - ${cp.act ? triggerDetailText(Object.assign(cp.act.do === 'damage' ? {dmgType:'physical'} : {}, cp.act, {on:'onSpawn'})).replace(/\.$/, '') : '?'}`; }
function emojiNudgeStyle(fb){
  try{ const n = EMOJI_NUDGE[String(fb).replace(/️/g, '')]; if(!n || typeof EmojiStyle === 'undefined' || !EmojiStyle || EmojiStyle.active() !== 'fluent') return ''; return ` style="--enx:${n[0]}em;--eny:${n[1]}em"`; }catch(e){ return ''; }
}
function swimmerBonusText(e, t){
  e = e || {}; const sw = (e.swimmer === true || !e.swimmer) ? 'extraAttack' : e.swimmer, up = t === 'high' ? 2 : 1;
  const parts = sw === 'extraAttack' ? [`+${up + 1} Attack`] : [`+${up} Attack`, sw === 'quickAttack' ? 'Quick Attack' : sw === 'evade' ? 'Evasive' : '+1 Attack'];
  if(e.swimmerGrant && typeof e.swimmerGrant === 'object' && Object.keys(e.swimmerGrant).length) parts.push(grantText(e.swimmerGrant));
  if(t === 'high') parts.push('+2 Armor');
  return parts.join(', ');
}
function oneOffTagHTML(){ return ensureGroup("admin").then(()=> oneOffTagHTML.apply(this, arguments)); }
function musterWhat(t){ const f = t.fit || {}, n = Math.max(1, t.count | 0), any = !Object.keys(f).length;
  const conds = Object.keys(MUSTER_NUMS).filter(k=> f[k]).map(k=>{ const m = /^(<=|>=|==)(\d+)$/.exec(f[k]) || []; return `${MUSTER_NUMS[k]} ${MUSTER_OPS[m[1]] || ''} ${m[2] || ''}`; });
  if(f.skill) conds.push((PASSIVE_DEFS.find(p=> p.key === f.skill) || {}).label || f.skill);
  const unit = n > 1 ? (f.type ? TX('ui.muster-n-type', {n, type: f.type}) : TX('ui.muster-n', {n})) : any ? TX('ui.muster-any') : f.type ? TX('ui.muster-type', {type: f.type}) : TX('ui.muster-unit');
  return unit + (conds.length ? ` (${conds.join(', ')})` : ''); }
function eng33StatOnly(k, g){ const keys = Object.keys(g || {}); return ENG33_STAT_FORM[k].armor ? keys.every(x=> x === 'armor') : keys.every(x=> x === 'attack' || x === 'health'); }
function e22ResName(r){ return ({lumber:()=> TX('ui.e22-res-lumber'), stone:()=> TX('ui.e22-res-stone'), metal:()=> TX('ui.e22-res-metal'), uranium:()=> TX('ui.e22-res-uranium'), pearl:()=> TX('ui.e22-res-pearl'), gold:()=> TX('ui.e22-res-gold'), grace:()=> TX('ui.e22-res-grace')}[r] || (()=> TX('ui.e22-res-lumber')))(); }
function enMigrateCard(c){
  const e = c && c.effects; if(!e || !(e.spellshield != null || (e.transform && typeof e.transform === 'object' && e.transform.name === 'enraged'))) return c;
  const ne = Object.assign({}, e);
  if(ne.spellshield != null){ if(ne.spellshield && ne.spellward == null) ne.spellward = ne.spellshield; delete ne.spellshield; }
  if(ne.transform && ne.transform.name === 'enraged'){ const g = ne.transform.gain; delete ne.transform; ne.rage = true; if(g && typeof g === 'object' && Object.keys(g).length) ne.rageGrant = g; }
  return Object.assign({}, c, {effects: ne});
}
function cardTypeNames(){ return cardTypes().list; }
function rarityDef(key){ return RARITY_DEFS.find(r=>r.key===key) || RARITY_DEFS[1]; }
function deckLeaderIds(){ try{ const l = matchLeaderId(); return l ? [l] : []; }catch(e){ return []; } }
function deckRankOkOrWarn(counts, leaders){ const t = deckRankProblemText(counts, leaders); if(!t) return true; showToast(t, 'warn'); try{ SoundKit.deny && SoundKit.deny(); }catch(e){} return false; }
function sk3SpellText(sp){
  if(sp.do === 'graveCall') return TX('ui.spell3-grave-call', {cap: sp.cap || 10});
  if(sp.do === 'smokeScreen') return TX('ui.spell3-smoke-screen', {n: sp.amount || 2});
  if(sp.do === 'magnet') return TX('ui.spell3-magnet', {n: sp.amount || 2});
  return null; }
function skillText(p, v, e){ const f = SKILL_TEXT[p.key], n = p.numberKey ? (e||{})[p.numberKey] : undefined; try{ return f ? f(v, n, e) : p.desc(v, n, e); }catch(_){ return p.desc(v, n, e); } }
function skillNewTagHTML(key){ const k = skillNewKey(); if(!k || k !== key) return '';
  try{ const st = skillRevealState(), f = (st.fresh || []).find(x=> x.k === k); if(f && !f.seen){ f.seen = true; skillRevealSave(st); } }catch(e){}
  return ` <span class="sk-new">${escapeHtml(TX('results.new'))}</span>`; }
function cheat2Flags(){ return cheat2State().flags.slice(); }
function cheat2GainIssues(prev, next, granted){ const out = []; if(!prev || !next) return out;
  Object.keys(CHEAT2_GAIN_CAP).forEach(k=>{ const up = (Number(next[k]) || 0) - (Number(prev[k]) || 0) - ((granted || {})[k] || 0); if(up > CHEAT2_GAIN_CAP[k]) out.push({k, up: Math.round(up)}); });
  return out; }
function cheat2FightRecord(m){
  const f = cheat2Mem.fight || {}; let hash = ''; try{ hash = typeof currentCardDataHash === 'function' ? currentCardDataHash() : ''; }catch(e){}
  return {v: 1, seed: typeof currentMatchSeed === 'number' ? currentMatchSeed >>> 0 : null, build: cheat2Build(), cardsHash: hash,
    node: m && m.conquestNode ? m.conquestNode.mapId + ':' + m.conquestNode.nodeId : null, bm: (m && m.battleMode) || null, leader: (m && m.leaderDefId) || null,
    deck: f.deck || null, lv: f.lv || null, ms: m && m.cheat2Ms != null ? m.cheat2Ms : null, round: m ? m.round : null, winner: m ? m.winner : null,
    acts: m && Array.isArray(m.transcript) ? m.transcript.length : 0, flags: (m && m.cheat2Flags) || []};
}
async function bwSwOff(){ bwSwStop = true; try{ for(const r of await navigator.serviceWorker.getRegistrations()){ if(r.active) r.active.postMessage('off'); await r.unregister(); } for(const n of await caches.keys()) if(n.startsWith('bw-')) await caches.delete(n); }catch(e){} }
function buildCardDefs(){
  Object.keys(liveCards).forEach(id=>{ const lc = liveCards[id], b = CARD_DEFS_BASELINE[id]; if(lc && b && !lc.art && b.art) lc.art = b.art; });
  Object.keys(liveCards).forEach(id=>{ const lc = liveCards[id], b = CARD_DEFS_BASELINE[id]; if(lc && b && lc.levelBonus == null && b.levelBonus) lc.levelBonus = JSON.parse(JSON.stringify(b.levelBonus)); });
  Object.keys(liveCards).forEach(id=>{ const lc = liveCards[id], b = CARD_DEFS_BASELINE[id]; if(lc && b && lc.creatorNote == null && b.creatorNote) lc.creatorNote = b.creatorNote; });
  Object.keys(liveCards).forEach(id=>{ const m = migrateWorthyToBounty(liveCards[id]); if(m !== liveCards[id]) liveCards[id] = m; });
  Object.keys(liveCards).forEach(id=>{ const m = sk1MigrateSiege(liveCards[id]); if(m !== liveCards[id]) liveCards[id] = m; });
  Object.keys(liveCards).forEach(id=>{ const m = enMigrateCard(liveCards[id]); if(m !== liveCards[id]) liveCards[id] = m; });
  Object.keys(liveCards).forEach(id=>{ const m = eng17MigrateHatchling(liveCards[id], CARD_DEFS_BASELINE[id]); if(m !== liveCards[id]) liveCards[id] = m; });
  Object.keys(liveCards).forEach(id=>{ const m = eng23MigrateDelivery(liveCards[id]); if(m !== liveCards[id]) liveCards[id] = m; });
  Object.keys(liveCards).forEach(id=>{ const m = eng35ExpandDef(liveCards[id]); if(m !== liveCards[id]) liveCards[id] = m; });
  Object.keys(liveCards).forEach(id=>{ const m = skaud1RetireDef(liveCards[id]); if(m !== liveCards[id]) liveCards[id] = m; });
  const out = Object.assign({}, CARD_DEFS_BASELINE, liveCards);
  try{ if(typeof myHero!=='undefined' && myHero){ const hd = heroDef(); if(hd) out[HERO_ID] = skaud1RetireDef(hd); } }catch(e){}
  Object.keys(liveDeletes).forEach(id=>{ delete out[id]; });
  if(typeof testKitDefsOverlay!=='undefined' && testKitDefsOverlay) Object.assign(out, testKitDefsOverlay);
  if(myUnlockedCardIds && myUnlockedCardIds.size){
    myUnlockedCardIds.forEach(id=>{ if(out[id] && out[id].locked) out[id] = Object.assign({}, out[id], {locked:false}); });
  }
  Object.keys(out).forEach(id=>{
    const base = out[id]; if(!base || id===HERO_ID) return;
    const b = cardBaseLevel(base), hatch = b > 0 && isHatchling(id), lvl = hatch ? 0 : Math.max(b, Math.min(LIMIT_BREAK_LEVEL, myCardLevels[id]||0));
    if(hatch){ const st = statsAtLevel(base, 0); out[id] = Object.assign({}, base, {attack: st.attack, health: st.health, level: 0, baseLevel: b, hatchling: true}); out[id].effects = effectsAtLevel(base, 0); return; }
    if(lvl === b){ if(base.baseLevel !== b) out[id] = Object.assign({}, base, {baseLevel:b, level:b}); if(lvl < 1 || base.levelSkills) out[id] = Object.assign({}, out[id] || base, {effects: effectsAtLevel(base, lvl)}); return; }
    if(base.attack==null && base.health==null) return;
    const st = statsAtLevel(base, lvl);
    out[id] = Object.assign({}, base, {attack: st.attack, health: st.health, level: lvl, baseLevel: b});
    if(base.levelSkills || base.levelBonus) out[id].effects = effectsAtLevel(base, lvl);
  });
  if(typeof myCardSockets !== 'undefined' && myCardSockets) Object.keys(myCardSockets).forEach(id=>{
    const base = out[id]; if(!base || id===HERO_ID) return;
    let kind = null; try{ kind = socketGemOfBest(id); }catch(e){ kind = null; }
    if(!kind || !gemValid(kind) || !cardHasSocket(base)) return;
    out[id] = Object.assign({}, base, socketGemStats(base, kind));
  });
  Object.keys(myCardPrestige).forEach(id=>{
    const tierIdx = myCardPrestige[id];
    if(!tierIdx || !out[id]) return;
    const tier = PRESTIGE_TIERS[tierIdx-1];
    if(!tier) return;
    out[id] = Object.assign({}, out[id], {prestigeTier: tierIdx, prestigeClass: tier.cssClass, prestigeIcon: tier.icon, prestigeLabel: tier.label});
  });
  Object.keys(out).forEach(id=>{
    const d = out[id];
    if(d.hidden && !d.locked && !(myUnlockedCardIds && myUnlockedCardIds.has(id))) out[id] = Object.assign({}, d, {locked:true});
  });
  Object.keys(out).forEach(id=>{
    const d = out[id];
    if(!(d.hallOfFame && d.hallOfFame.variant==='classic')) return;
    const base = out[d.hallOfFame.baseId];
    if(!base) return;
    const mech = {};
    HOF_MECH_FIELDS.forEach(k=>{ if(base[k]!==undefined) mech[k] = base[k]; else if(d[k]!==undefined) mech[k] = undefined; });
    out[id] = Object.assign({}, d, mech);
  });
  return out;
}
function easterEggOwned(id){ try{ return !!((myCardCopies[id]||[]).length || (myUnlockedCardIds && myUnlockedCardIds.has(id))); }catch(e){ return false; } }
function rw3Want(d){ const n = (rw3State.n || {})[d.id]; return Math.max(0, Math.min(n == null ? 1 : Math.round(Number(n)) || 0, maxCopiesForRarity(d.rarity || 'common'))); }
function creatureRankText(d){
  const r = d && Number(d.creatureRank); if(!r || !CREATURE_RANK_TEXT[r]) return '';
  const fam = (d.archetypes || [])[0] || '';
  return (fam ? fam + ' — ' : '') + CREATURE_RANK_TEXT[r];
}
function mapNumberOf(mapId){
  if(mapId === 'mtut12') mapId = 'mtut';
  const all = typeof CONQUEST_MAPS!=='undefined' ? CONQUEST_MAPS : [], m = all.find(x=> x.id===mapId); if(!m) return null;
  const main = mainConquestMaps(); const i = main.indexOf(m.sub ? all.find(x=> x.id===m.parent) : m);
  return i < 0 ? null : i;
}
function packViewSourceOf(d){
  const s = cardSourceOf(d), pt = basicPackTierOf(d);
  if(isBasicPackSource(s)) return pt ? Object.assign({}, s, {tier: pt}) : {kind:'unsorted', auto:true, packless:true};
  if(pt && s.kind === 'unsorted') return {kind:'pack', tier: pt, extra:true};
  return s;
}
function cmpOrder(a,b){ for(let i=0;i<4;i++){ if(a[i]<b[i]) return -1; if(a[i]>b[i]) return 1; } return 0; }
async function logTxn(entry){
  entry.at = nowIso();
  entry.source = entry.source || 'Codex';
  if(!dbHandle){ localTxns.unshift(entry); if(localTxns.length>300) localTxns.pop(); persistLocalTxns(); return; }
  try{ await dbHandle.collection('txns').add(entry); }catch(e){   }
}
async function net1OvrSnaps(rows){
  const ids = rows.filter(r=> r && r.deleted && typeof r.id === 'string' && !r.id.startsWith('__cfg:')).map(r=> r.id);
  if(!ids.length) return rows;
  const { data, error } = await sbClient.from('card_overrides').select('id, deleted_snapshot').in('id', ids);
  if(error || !Array.isArray(data)) throw error || new Error('no snapshots');
  const m = {}; data.forEach(s=>{ if(s && s.id) m[s.id] = s.deleted_snapshot; });
  return rows.map(r=> ids.includes(r.id) ? Object.assign({}, r, {deleted_snapshot: m[r.id] == null ? null : m[r.id]}) : r);
}
function applyOverridesCopy(){
  try{ const c = JSON.parse(localStorage.getItem(NET1_OVR_CACHE_KEY) || 'null'); if(!c || c.build !== NET1_OVR_FMT || !c.rows) return; const rows = Object.values(c.rows);
    rows.forEach(r=>{ try{ applyOverrideRow(r); }catch(e){} }); ovrSince(rows); }catch(e){}
}
function applyCloudNodeEdits(mapId, r){
  const localAt = (nodeEdits[mapId] && nodeEdits[mapId]._localAt) || 0, cloudAt = Date.parse(r.updated_at || '') || 0;
  if(localAt && localAt > cloudAt){ setTimeout(()=>{ if(cloudCardAdmin) publishNodeEdits(mapId); }, 4000); return; }
  if(r.deleted || !r.data || !r.data.edits) delete nodeEdits[mapId]; else nodeEdits[mapId] = migrateNodeEditSet(mapId, r.data.edits);
  persistNodeEdits();
  try{ applyNodeEdits(); if(document.getElementById('conquestCanvas') && !conquestLayoutEdit) renderPlay(); }catch(e){}
}
function ambienceFlavorForMatch(m){ const id = m && m.conquestNode && m.conquestNode.mapId; return id && MATCH_AMBIENCE_FLAVOR.has(id) ? id : null; }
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
function cardSeriesChipHTML(d){ const k = cardSeriesOf(d); return k ? `<span class="cd-chip cd-series" title="${escapeAttr(TX('ui.packs4c-chip-tip'))}">${escapeHtml(cardSeriesLabel(k))}</span>` : ''; }
function cardKindLabel(k){ return k === 'baby' ? TX('ui.ui13-kind-baby') : k === 'faction' ? TX('ui.ui13-kind-faction') : TX('ui.ui13-kind-base'); }
function cxTab(key, em, label){ const on = codexSubTab === key, l = _t(label);
  return `<button class="btn small cx-tab ${on ? 'primary' : ''}" data-codextab="${key}" aria-label="${escapeAttr(l)}" title="${escapeAttr(l)}"${on ? ' aria-current="page"' : ''}>${em}${on ? ` <span>${escapeHtml(l)}</span>` : ''}</button>`; }
function mapCovered(){ const n = performance.now(); if(n - mapCoverAt > 250){ mapCoverAt = n; try{ mapCoverV = !!document.querySelector('.modal-overlay:not([hidden]), .ds2-overlay, #packOpenOverlay:not([hidden]), .rr-stage, .way-scene, .pz-screen'); }catch(e){ mapCoverV = false; } } return mapCoverV; }
function setFxLevel(l){
  try{ localStorage.setItem(FX_KEY, l); }catch(e){}
  applyFxLevel();
  try{ if(typeof battleWeather !== 'undefined' && battleWeather && !shadersEnabled()){ battleWeather.destroy(); battleWeather = null; } }catch(e){}
  try{ if(typeof ShaderM !== 'undefined' && ShaderM && !shadersEnabled() && ShaderM.destroyAll) ShaderM.destroyAll(); }catch(e){}
}
function u4MarkSelect(sel){ if(sel && sel.options && sel.options.length) sel.classList.toggle('u4-set', sel.selectedIndex > 0); }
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
function artWarmAffordsAll(){
  try{ const c = navigator.connection; if(!c) return !(window.matchMedia && matchMedia('(pointer: coarse)').matches); return !(c.saveData || c.type === 'cellular' || /(^|-)(2g|3g)$/.test(c.effectiveType || '')); }catch(e){ return true; }
}
function artPosOf(d){ const v = d && d.artPosY; if(v === undefined || v === null || v === '') return null; const n = Math.round(Number(v)); return Number.isFinite(n) && n !== 50 ? Math.max(0, Math.min(100, n)) : null; }
function cardIcoHTML(d, lazy){
  if(d && d.art){
    if(lazy) return `<img class="card-art-img" src="${d.art}"${artPosStyle(d)} alt="${escapeAttr(d.name||'')}" draggable="false" decoding="async" loading="lazy" onerror="bwArtFail(this)"><span class="ico-emoji-fallback" style="display:none">${escapeAttr((d && d.icon) || '❔')}</span>`;
    const icon = escapeAttr((d && d.icon) || '❔');
    return `<img class="card-art-img" src="${d.art}"${artPosStyle(d)} alt="${escapeAttr(d.name||'')}" draggable="false" decoding="sync" loading="eager" onerror="bwArtFail(this)"><span class="ico-emoji-fallback" style="display:none">${icon}</span>`;
  }
  if(d && Array.isArray(d.archetypes) && d.archetypes.includes('Shadow')) return `<span class="ico-shadow">${d.icon || '❔'}</span>`;
  return (d && d.icon) || '❔';
}
function biomeClass(d){
  const tags = archetypesOf(d);
  if(tags.includes('River')) return 'biome-river';
  if(tags.some(t=>FOREST_BIOME_TAGS.includes(t))) return 'biome-forest';
  if(tags.some(t=>STEEL_BIOME_TAGS.includes(t))) return 'biome-steel';
  if(tags.some(t=>FROST_BIOME_TAGS.includes(t))) return 'biome-frost';
  if(tags.includes('Volcanic')) return 'biome-volcanic';
  if(tags.includes('Desert')) return 'biome-desert';
  return '';
}
function archMarkHTML(d, waitShown, live){
  if(!d || d.isCastle || d.field || d.cardType==='materia') return '';
  const key = cardArchetypeKey(d); if(!key) return '';
  if(cardFrameArch(d, cardBackingKind(d))) return '';
  let [t, icon] = CARD_ARCHETYPE_MARK[key];
  const ww = !waitShown ? 0 : live ? 24 : (Math.min(3, Math.max(1, d.wait|0)) * 11 + 14);
  return `<div class="archmark ${waitShown ? 'with-wait' : ''}" style="--ww:${ww}px" title="${escapeAttr(t + ' archetype')}" aria-hidden="true">${icon}</div>`;
}
function armorRowHTML(now, own, magic, ownMagic){ const h = shieldRunHTML(now, own, false) + shieldRunHTML(magic, ownMagic, true); return h ? `<span class="armor-row">${h}</span>` : ''; }
function armorRowOf(d, live){
  const e = (maskHiddenSkills(d).effects) || {}, o = (ownDefOf(d).effects) || {};
  if(d._foe && ['armor', 'magicArmor'].some(k=> (d.effects||{})[k] && !e[k])) return '';
  const own = armorN(o.armor), ownM = armorN(o.magicArmor);
  return armorRowHTML(live ? live.armor : armorN(e.armor), e.armor === undefined && !live ? 0 : own, live ? live.magic : armorN(e.magicArmor), e.magicArmor === undefined && !live ? 0 : ownM);
}
function triggerSpent(t, live, trs){
  if(!live) return false;
  if(t.on === 'onSpawn' || t.on === 'onPlay' || t.on === 'onDiscard') return true;
  if(t.on === 'onReady') return (live.wait|0) <= 0;
  if(t.once){ const i = trs.filter(x=> x.on === t.on).indexOf(t); return !!(live.firedOnce && live.firedOnce['once:' + t.on + ':' + i]); }
  return false;
}
function en20RememberSpent(bopts){ try{ const lv = bopts && bopts.live; if(!lv || lv.uid == null) return false; const lc = currentCardByUidSafe(lv.uid); return !!((lc && lc.rememberSpent) || lv.rememberSpent); }catch(e){ return false; } }
function eng28FightDark(){ try{ const m = matchState; if(!m) return false; if(matchDarkLevel(m)) return true;
  return [1, 2].some(pid=> m.players && m.players[pid] && ['left', 'center', 'right'].some(sd=> (m.players[pid].row[sd] || []).some(c=> c && c.hp > 0 && ((getCardDefs()[c.defId] || {}).effects || {}).castDarkness))); }catch(e){ return false; } }
function cp1Prog(players, pid, c, k){ try{ const eng = matchState && matchState.engine; return eng && eng.pipProgress && players ? (eng.pipProgress(players, pid, c).find(x=> x.key === k) || null) : null; }catch(err){ return null; } }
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
async function cloudLook(gap){
  const uid = cloudUserId; if(!sbClient || !isSignedIn() || !cloudSyncSettled() || document.hidden || cloudLooking || Math.abs(Date.now() - cloudLookAt) < (gap || 0)) return;
  cloudLooking = true; cloudLookAt = Date.now();
  try{
    const { data: d, error } = cloudJoined ? await cloudMe(uid, CLOUD_LOOK) : {error: {code: 'off'}}; if(uid !== cloudUserId) return;
    if(cloudCannot(error)){ cloudJoined = false; await Promise.all([sbClient.from('profiles').update({last_seen_at: new Date().toISOString()}).eq('id', uid), deckSyncPull('wake'), walletRead()]); return; }
    if(error || !d) return;
    const w = cloudOne(d.wallet), rec = walletRec(uid); if(w && rec && walletAt(w.updated_at) === walletAt(rec.at) && walletSame(rec.b, w)) walletSeenAt = Date.now();
     else if(w && rec && !cloudCurPushInFlight) walletRead();
    const seen = deckSyncRead(deckSyncKey(DECK_SYNC_SEEN_KEY)), there = (d.decks || []).filter(x=> !x.deleted_at);
    if(there.length !== Object.keys(seen).length || there.some(x=> Number(seen[x.id]) !== Date.parse(x.updated_at)) || (d.decks || []).some(x=> x.deleted_at && (myDecks || []).some(m=> m.id === x.id))) deckSyncPull('wake');
    else if(deckSyncDirty || deckSyncPending(myDecks, seen).length || Object.keys(deckSyncRead(deckSyncKey(DECK_SYNC_TOMBS_KEY))).length) deckSyncFlush();
    const sig = l=> l.map(x=> x.id + x.status).sort().join(), rows = (d.asked || []).concat(d.got || []);
    if(Social.ready && sig(rows) !== sig(Social.rows)){ const asks = (d.got || []).some(x=> x.status === 'pending' && !Social.rows.some(y=> y.id === x.id)); await socialRefresh(); if(asks) showToast(TX('toast.new-friend-request-open-friends-to')); }
    if(cloudGood(d.invites).some(x=> !Social.incomingInvites.some(y=> y.id === x.id))) socialLoadInvites();
  }catch(e){}finally{ cloudLooking = false; }
}
async function cloudSignOut(){
  try{ await Promise.race([Promise.all([cloudPushCurrencies(), cloudPushCardLevels(), cloudPushDecks(true)]), new Promise(res=> setTimeout(res, 3000))]); }catch(e){}
  if(sbClient){ try{ await sbClient.auth.signOut({scope:'local'}); }catch(e){} }
  try{ Object.keys(localStorage).filter(k=> /^sb-.*-auth-token/.test(k)).forEach(k=> localStorage.removeItem(k)); }catch(e){}
  resetCloudIdentity();
  refreshAuthGateUI();
}
function walletPut(v){ walletMem = v; try{ if(v) localStorage.setItem(WALLET_KEY, JSON.stringify(v)); else localStorage.removeItem(WALLET_KEY); }catch(e){ try{ localStorage.removeItem(WALLET_KEY); }catch(e2){} } }
function walletLeft(g, was, is){ const o = {}; Object.keys(g || {}).forEach(k=>{ o[k] = Math.max(0, (Number(g[k]) || 0) - Math.max(0, (Number(is[k]) || 0) - (Number(was[k]) || 0))); }); return o; }
async function sync2ReadBeforeSpend(ids){
  try{ if(!(sbClient && isSignedIn() && cloudSyncSettled() && cloudCopiesColumn !== false && copyModelReady && ids && ids.length)) return;
    const read = sync2BeforePush(ids).catch(()=> false); let late = true;
    await Promise.race([read.then(()=>{ late = false; }), new Promise(r=> setTimeout(r, SYNC2_SPEND_WAIT_MS))]);
    if(late) read.then(ok=>{ if(ok && typeof cloudPushCardLevels === 'function') cloudPushCardLevels(); }); }catch(e){}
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
function tutorialFullyDone(){
  if(!loadTutorialDone()) return false;
  if(typeof matchState!=='undefined' && matchState && matchState.mode==='tutorial') return false;
  for(const id of ['factionScreen','tutorialDeckPickerScreen','splashScreen']){
    const el = document.getElementById(id);
    if(el && !el.hidden) return false;
  }
  return true;
}
function raidShardsClean(v){ const out = {}; if(v && typeof v === 'object' && !Array.isArray(v)) Object.keys(v).forEach(k=>{ const n = Math.floor(Number(v[k])); if(k && n > 0 && isFinite(n)) out[String(k).slice(0, 64)] = n; }); return out; }
function placeStamina(where){ const P = STAMINA_PLACES[where]; return P ? staminaSteps(P.key, P.costs.length) : 0; }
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
function refreshEnergyButtons(){ const e = currentEnergy(); document.querySelectorAll('button[data-energy-cost]').forEach(b=>{ const short = e < (+b.dataset.energyCost||0); b.disabled = !!b.dataset.edLocked;   b.classList.toggle('is-energy-short', short); if(short || b.dataset.noKeys) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled'); }); }
function currentRaidPoints(){ return settleRaidPoints(); }
function msUntilNextRaidPointTick(){
  const RM = raidTicketModel(); if(!RM) return null; settleRaidPoints();
  return RM.nextTicketIn(raidTicketBox(), Date.now(), {cap: RAID_POINTS_MAX, regenMs: RAID_POINTS_REGEN_MS});
}
function getCardLevel(defId){ if(isHatchling(defId)) return 0; const d = (typeof CARD_DEFS_BASELINE!=='undefined' && CARD_DEFS_BASELINE[defId]) || (typeof liveCards!=='undefined' && liveCards[defId]) || null; return Math.max(cardBaseLevel(d), Math.min(LIMIT_BREAK_LEVEL, myCardLevels[defId]||0)); }
function leaderRuleScript(haveAny){ return {lines:[{who:'traveller', text:LEADER_RULE_TEXT},
  {who:'traveller', text: haveAny ? TX('tutorial.you-have-one-already-tap-it') : TX('tutorial.you-don-t-have-one-yet')}]}; }
function pl1LeaderLessonWaitSave(id){ try{ if(id) localStorage.setItem(PL1_LEADER_LESSON_KEY, id); else localStorage.removeItem(PL1_LEADER_LESSON_KEY); }catch(e){} }
function copyByUid(id, uid){ const i = copyIndexByUid(id, uid); return i >= 0 ? myCardCopies[id][i] : null; }
function copiesBeyondCap(owned, cap){ return Math.max(0, (owned | 0) - Math.max(1, cap | 0)); }
function copyFinishClass(d, copy){
  const p3 = p3WornFinish(d, copy); if(p3) return p3;
  if(!copy || !copy.foil) return '';
  return copy.finish && copy.finish !== 'auto' ? 'is-holo holo-' + copy.finish + (copy.finish === 'cosmos' ? ' holo-starlight' : '') : holoClass(d);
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
function setTestRule(k, on){
  const s = testRulesStored(); s[k] = !!on; try{ localStorage.setItem('bramblewood_test_rules_v1', JSON.stringify(s)); }catch(e){}
  syncTestRules();
  try{ const r = TEST_RULE_DEFS.find(x=> x.key === k); showToast(`${r ? r.icon + ' ' + r.name : k} (test) ${testRuleOn(k) ? 'on' : 'off'}.`, 'ok'); }catch(e){}
  try{ if(typeof matchState !== 'undefined' && matchState && typeof renderHUD === 'function') renderHUD(); }catch(e){}
}
function forgeSetCopyLevel(defId, uid, L){
  if(copyModelOn()){ if(!(myCardCopies[defId] || []).length) materializeCopies(defId, 1); if(setCopyLevel(defId, uid, L)) return true; }
  myCardLevels[defId] = L; saveCardLevels(); return true;
}
function loadForgeTierEdits(){ try{ return JSON.parse(localStorage.getItem(FORGE_TIER_EDITS_KEY) || '{}') || {}; }catch(e){ return {}; } }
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
function restoreMainDeck(){ if(mainDeckId && activeDeckId !== mainDeckId && myDecks.find(d=> d.id===mainDeckId)) switchActiveDeck(mainDeckId); }
function heroPointsForLevel(L){ return (L-1) + 3*Math.floor(L/10); }
function socketCost(d, what){ const t = ((typeof UPGRADE_COSTS !== 'undefined' && UPGRADE_COSTS.materiaSocket) || {})[socketRankOf(d)], c = t && t[what];
  return {dust: c ? Math.max(0, c.dust|0) : 0, gold: c ? Math.max(0, c.gold|0) : 0}; }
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
function ratingWeightOf(d){ if(!d) return 0; const r = d.rarity || 'common', as = (RARITY_DEFS.find(x=> x.key===r) || {}).as; return RATING_WEIGHT[r] || RATING_WEIGHT[as] || 1; }
function ratingLevelFactor(L, cap){ L = Math.max(0, Math.min(cap || 11, Number(L)||0)); return L <= 0 ? 0.7 : 1 + (L - 1) * 0.31; }
function mainDeckLevel(counts, leaderId){
  if(copyModelOn()){ const defs = getCardDefs(); let t = 0;
    Object.keys(counts||{}).forEach(id=>{ const n = counts[id]|0, d = defs[String(id).split('~')[0]]; if(n <= 0 || !d) return; const w = ratingWeightOf(d);
      const ls = (myCardCopies[id]||[]).length ? deckCopyLevels(id, n) : null; for(let k = 0; k < n; k++) t += w * ratingLevelFactor(ls ? ls[k] : getCardLevel(id)); });
    if(leaderId && defs[leaderId]) t += 2 * ratingWeightOf(defs[leaderId]) * ratingLevelFactor(getCardLevel(leaderId));
    return Math.max(0, Math.round(t)); }
  return deckLevelFrom(counts, id=> getCardLevel(id), leaderId ? [leaderId] : []);
}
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
function liveCopyOkOrWarn(counts){ const t = liveCopyProblemText(counts); if(t) showToast(t, 'warn'); return !t; }
async function liveDispute(m){
  if(matchState !== m || m.over || m.liveReported) return;
  const d = await liveDisputeSend(m);
  if(matchState !== m) return;
  showToast(d && d.status === 'done' && !d.winner_id ? TX('toast.secrev3-disputed') : TX('dialog.your-opponent-left-the-match'), 'warn');
  cleanupLiveMatch(); matchState = null; renderPlay();
}
function saveAsyncRun(r){ try{ if(r) localStorage.setItem(ASYNC_RUN_KEY, JSON.stringify(r)); else localStorage.removeItem(ASYNC_RUN_KEY); }catch(e){} }
function snapshotHash(d){ return String(hashStr(JSON.stringify(d))); }
function sf1Device(){ let d = null; try{ d = localStorage.getItem(SF1_DEVICE_KEY); }catch(e){} if(!d){ d = sf1DeviceMem = sf1DeviceMem || Math.random().toString(36).slice(2, 8); try{ localStorage.setItem(SF1_DEVICE_KEY, d); }catch(e){} } return d; }
function sf1ProgressMark(v){ const was = v && v.k && sf1ProgressMarkOf(v.uid, true); if(was && was.k) Object.keys(was.k).forEach(n=>{ if(!(n in v.k) && !PROGRESS_KEYS.includes(n)) v.k[n] = was.k[n]; }); sf1Mem = v; try{ if(v) localStorage.setItem(SAVEFAST1_PROGRESS_KEY, JSON.stringify(v)); else localStorage.removeItem(SAVEFAST1_PROGRESS_KEY); }catch(e){ try{ localStorage.removeItem(SAVEFAST1_PROGRESS_KEY); }catch(e2){} } }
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
function progressShrinkOk(){ try{ return localStorage.getItem(PROGRESS_SHRINK_OK_KEY) === '1'; }catch(e){ return false; } }
function stackFree(el, b, free){
  const ctl = [...document.querySelectorAll('button, a[href], input, select, [role="button"], .card-tile')].filter(c=> !c.closest('.dialogue-dock, .toast-host, .signin-banner' + (free || ''))).map(c=> c.getBoundingClientRect()).filter(r=> r.width && r.height && r.right > b.left && r.left < b.right && r.bottom > 0 && r.top < innerHeight);
  for(let y = b.top, i = 0; y >= 0; i++){ const hit = ctl.filter(r=> r.top < y + b.height && r.bottom > y); if(!hit.length) return y; y = i ? Math.min(...hit.map(r=> r.top)) - b.height - 4 : innerHeight - b.height - 4; }
  return null;
}
function speakerFor(who){
  if(DIALOGUE_SPEAKERS[who]) return DIALOGUE_SPEAKERS[who];
  const defs = getCardDefs(), w = String(who||'').trim(), lw = w.toLowerCase();
  const id = defs[w] ? w : defs[lw] ? lw : Object.keys(defs).find(k=> (defs[k].name||'').toLowerCase() === lw);
  return id ? {name: defs[id].name, card: id, icon: defs[id].icon || '💬'} : {name: w || '…', icon:'💬'};
}
function storyGuideArrive(map, o){
  try{ if(!map || !loadTutorialDone() || s1lRun) return; const n = map.sub ? null : mapNumberOf(map.id);
    { const f0 = loadDialogueFlags(); if(f0['tw:pending'] && !f0['seen:training_wheels_off'] && !dialoguesPending.has('training_wheels_off')){
        s1lWhenFree(map).then(ok=>{ if(ok) playDialogue('training_wheels_off', {stage:true, once:true}); }); return; } }
    if(n === 0 && !(o && o.now) && !loadDialogueFlags()['seen:outskirts_reveal']) return;
    if(!(o && o.now) && storyTwoArrive(map)) return;
    const fl = loadDialogueFlags(), rows = S1L.filter(r=> s1lAt(r, map) && !fl['s1l:' + r[0]] && (r[2] === 'arr' || (r[2] === 'clr' && s1lEnderDone(map) && !storyTwoHere(map.id))));
    return rows.length ? s1lPlay(map, rows, o) : null; }catch(e){ return null; }
}
function mapIdAt(n){ const m = mainConquestMaps()[n]; return m ? m.id : '~map' + n; }
function saveUnlocks(u){ try{ localStorage.setItem(UNLOCKS_KEY, JSON.stringify(u)); }catch(e){} }
function spotAfter(spot){ const a = spotAfterRaw(spot); return Array.isArray(a) ? (a[a.length - 1] || null) : a; }
function spotAfterRaw(spot){ try{ return decorAfter(spot.map, '~spot:' + spot.key, spot.after); }catch(e){ return spot.after; } }
function migrateFeatureUnlocks(){
  const u = {unlocked:{}, migrated: Date.now(), sched1012: Date.now()};
  if(loadTutorialDone()){ const pr = loadConquestProgress(); FEATURE_SPOTS.forEach(sp=>{ if(spotAvailable(sp, pr)) u.unlocked[sp.key] = true; }); }
  saveUnlocks(u);
  return u;
}
function unlockFeature(key){ const u = loadUnlocks() || {unlocked:{}}; u.unlocked[key] = true; saveUnlocks(u); try{ nav3Sync(); }catch(e){} }
function decorGateNote(map, key, fallback){
  if(!decorEditing()) return '';
  const a0 = decorAfter(map.id, key, fallback), a = Array.isArray(a0) ? a0[a0.length - 1] : a0, n = a && map.nodes.find(x=> x.key === a);
  return n ? ` · appears after ${skirmishCode(map.id, a) || a} ${n.name}` : ' · always there';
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
function mapCaveHTML(){
  const m2 = CONQUEST_MAPS.find(m=> m.id==='m2'), gate = firstFightKey(m2);
  if(!decorShown('m2', '~cave', gate)) return '';
  const n = Number(loadDialogueFlags()['cave_m2_talks']||0), done = n >= CAVE_M2_LINES.length;
  const p = decorPos('m2', '~cave', {x:22, y:30}), gated = !decorRevealed('m2', '~cave', gate);
  return `<button type="button" class="map-cave ${done ? 'is-done' : 'is-new'} ${gated ? 'is-gated' : ''}" id="mapCave" data-lkey="~cave" style="left:${p.x}%; top:${p.y}%;" title="${escapeAttr('A small cave' + (m2 ? decorGateNote(m2, '~cave', gate) : ''))}" aria-label="A small cave">
    ${waySpriteHTML(done ? 'dweller' : 'cave', '🕳️')}${n ? '' : '<span class="map-spot-new">!</span>'}</button>`;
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
function addSkirmishToMap(){ return ensureGroup("admin").then(()=> addSkirmishToMap.apply(this, arguments)); }
function nodeShowcaseId(node){
  const defs = getCardDefs(), deck = (node && node.deck) || {};
  if(node && node.showcase && deck[node.showcase] && defs[node.showcase]) return node.showcase;
  if(node && node.tutShowcase && defs[node.tutShowcase]) return node.tutShowcase;
  if(node && node.mapShowcase && defs[node.mapShowcase]) return node.mapShowcase;
  const ids = Object.keys(deck).filter(id=> defs[id]);
  ids.sort((a,b)=> (RARITY_TIER_BANDS.indexOf(defs[b].rarity||'common') - RARITY_TIER_BANDS.indexOf(defs[a].rarity||'common')) || (((defs[b].attack||0) + (defs[b].health||0)*0.5) - ((defs[a].attack||0) + (defs[a].health||0)*0.5)));
  return ids[0] || null;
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
function mapIdOfNode(node){ if(!node) return null; const m = CONQUEST_MAPS.find(mp=> (mp.nodes||[]).includes(node)); return m ? m.id : null; }
function mapFieldsOf(mid, node){ const m = mid && node && MAP_FIELDS_BASE.maps[mid]; return (m && m.fights[node.key]) || null; }
function bumpFightSerial(){ try{ localStorage.setItem(FIGHT_SERIAL_KEY, String(fightSerial() + 1)); }catch(e){} }
function fieldRowHidden(key){ return fieldRowState(key) === 'unknown' && !(typeof adminModeEnabled !== 'undefined' && adminModeEnabled); }
function volcanoRulesOn(r){ return !!(r && (VOLCANO_LEVELS[r.volcano] || r.lavaTideChance != null || r.petrifyChance != null || r.eruptionChance != null)); }
function fieldAsActive(key){ try{ const r = key && matchState && matchFieldRules(matchState), id = r && r[key + 'As']; return (id && FIELD_AS[id]) || null; }catch(e){ return null; } }
function matchFieldRules(m){ const r = matchFieldRulesBase(m);
  let cast = false; try{ cast = !!(m && !m.over && m.engine && m.engine.darkCastNow && m.engine.darkCastNow(m.players)); }catch(e){}
  return cast && !(r && r.dark) ? Object.assign({}, r || {}, {dark:'dark', darkCast:true}) : r; }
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
  } finally { matchDefsOverlay = savedOverlay; matchLeaderGrantMap = savedGrant; invalidateCardDefs(true); }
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
function noteMatchResultDecided(m){
  if(!m) return true; if(m.resultDecided) return !m.rewardDuplicate;
  const uid = matchUidOf(m), was = matchAlreadyResolved(uid);
  m.resultDecided = true; m.resultDecidedAt = Date.now(); m.rewardDuplicate = was;
  if(!was){ try{ const a = resolvedMatchIds().filter(x=> x !== uid); a.push(uid); localStorage.setItem(RESOLVED_MATCH_KEY, JSON.stringify(a.slice(-60))); }catch(e){} }
  try{ const snap = JSON.parse(localStorage.getItem(RESUME_KEY) || 'null'); if(snap && (!snap.matchUid || snap.matchUid === uid)) clearResumeSnapshot(); }catch(e){}
  if(m.mode === 'async') try{ clearAsyncMatchState(); }catch(e){}
  return !was;
}
function openMapCardsEditor(){ return ensureGroup("admin").then(()=> openMapCardsEditor.apply(this, arguments)); }
function levelFromXp(xp){ let level = 1, rest = xp; while(rest >= xpToNext(level)){ rest -= xpToNext(level); level++; } return {level, into: rest, need: xpToNext(level)}; }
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
function pl2SaveMoments(l){ try{ if(l.length) localStorage.setItem(PL2_MOMENTS_KEY, JSON.stringify(l.slice(-30))); else localStorage.removeItem(PL2_MOMENTS_KEY); }catch(e){} }
function pl2TakeMapMoments(mapId){ const l = pl2LoadMoments(), mine = l.filter(x=> x.map === mapId); if(mine.length) pl2SaveMoments(l.filter(x=> x.map !== mapId)); return mine; }
function pl2MapViewed(){ try{ if(pl1XpPending) pl1XpOnMapSoon(); }catch(e){} }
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
function abNextPhaseAfterResult(run){ return run.over ? 'over' : (run.wins >= AutoB.AB.WIN_GOAL && !run.endless ? 'goal' : 'boon'); }
function localDayKey(d){ d = d || new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function pvpStageForRating(r){ const max = Ghosts ? Ghosts.ASYNC.MAX_WINS-1 : 6; return Math.max(0, Math.min(max, Math.round(((r||RANK_MEAN) - 1300) / 70))); }
function pvpGhostIsStd(g){ return !!g && (g.format === 'standard' || (g.stage | 0) >= PVP_STD_STAGE); }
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
function towerFloorDeck(f, defs){
  if(!defs && typeof CARD_DEFS_BASELINE === 'undefined') return {deck:{}, levels:{}, br:0, target: towerTargetBR(f)};
  defs = defs || CARD_DEFS_BASELINE;
  const target = towerTargetBR(f), p = (f - 1) / (TOWER_FLOORS - 1), boss = f % 10 === 0, lvGoal = 11 + 9 * p;
  const used = new Set(), deck = {}, pick = tier=>{ const pool = (TOWER_POOLS[tier] || []).filter(id=> defs[id] && !used.has(id)); if(!pool.length) return null;
    const id = pool[Math.floor(seededUnit(`tower:${f}${TOWER_RESEED[f] || ''}:${tier}:${used.size}`) * pool.length)]; used.add(id); return id; };
  const wantAvg = target / ratingLevelFactor(lvGoal, TOWER_LEVEL_CAP) / DECK_SIZE;
  let count = 0, wsum = 0;
  if(boss){ const id = pick('legendary'); if(id){ deck[id] = 1; count += 1; wsum += ratingWeightOf(defs[id]); } }
  const tiers = ['rare', 'veryrare', 'superrare', 'epic', 'heroic', 'unique'];
  while(count < 12){
    const k = Math.min(2, 12 - count);
    let best = null, bestErr = Infinity; tiers.forEach(t=>{ if(!(TOWER_POOLS[t] || []).some(id=> defs[id] && !used.has(id))) return; const w = RATING_WEIGHT[t], err = Math.abs((wsum + k*w) / (count + k) - wantAvg); if(err < bestErr){ bestErr = err; best = t; } });
    const id = best && pick(best); if(!id) break; deck[id] = k; count += k; wsum += k * ratingWeightOf(defs[id]);
  }
  if(towerNeedsLumber(deck, defs)){
    const ids = Object.keys(deck).filter(id=> !TOWER_POOLS.legendary.includes(id)).sort((a, b)=> ratingWeightOf(defs[a]) - ratingWeightOf(defs[b]) || ((defs[a].attack||0) + (defs[a].health||0)) - ((defs[b].attack||0) + (defs[b].health||0)) || a.localeCompare(b));
    const out = ids[0], w = out ? ratingWeightOf(defs[out]) : 0;
    const gen = TOWER_LUMBER_POOL.filter(id=> defs[id] && !deck[id]).sort((a, b)=> Math.abs(ratingWeightOf(defs[a]) - w) - Math.abs(ratingWeightOf(defs[b]) - w))[0];
    if(out && gen){ deck[gen] = 1; if(--deck[out] <= 0) delete deck[out]; used.add(gen); }
  }
  const at11 = ()=> towerDeckBR(deck, Object.fromEntries(Object.keys(deck).map(id=> [id, 11])), defs);
  for(let guard = 0; guard < 12 && at11() > target; guard++){
    const ids = Object.keys(deck).filter(id=> !TOWER_POOLS.legendary.includes(id)).sort((a, b)=> ratingWeightOf(defs[b]) - ratingWeightOf(defs[a])), hi = ids[0], lo = ids[ids.length - 1];
    if(hi === lo || ratingWeightOf(defs[hi]) === ratingWeightOf(defs[lo])) break;
    if(--deck[hi] <= 0) delete deck[hi]; deck[lo] += 1;
  }
  const levels = {}; Object.keys(deck).forEach(id=> levels[id] = Math.max(cardBaseLevel(defs[id]), Math.round(lvGoal)));
  for(let guard = 0; guard < 200; guard++){
    const cur = towerDeckBR(deck, levels, defs), diff = target - cur; if(diff === 0) break;
    let best = null, bestAbs = Math.abs(diff);
    Object.keys(deck).forEach(id=>{ [-1, 1].forEach(s=>{ const L = levels[id] + s; if(L < 11 || L > TOWER_LEVEL_CAP) return; levels[id] = L; const a = Math.abs(target - towerDeckBR(deck, levels, defs)); levels[id] -= s; if(a < bestAbs){ bestAbs = a; best = [id, s]; } }); });
    if(!best) break; levels[best[0]] += best[1];
  }
  return {deck, levels, br: towerDeckBR(deck, levels, defs), target};
}
function c13NodeIsAdminTest(mapId){ return C13_ADMIN_SUBMAPS.some(m=> m.id === mapId); }
function ambushPopHTML(hb){ return `<div class="ambush-pop-card"><div class="ambush-pop-ico" aria-hidden="true">${hb ? '🐦' : '🦦'}⚔️</div><h3>Ambush!</h3><p>${hb ? 'A Sunfeather war-band drops out of the canopy.' : 'A Rivergate shield-line rises out of the shallows.'}</p><small>Lose, and they run off with some of your Maple Leaves.</small></div>`; }
function mapsk3PayOwed(){ const p = loadConquestProgress(), o = p.mapsk3Owed; if(!o || !o.length) return 0;
  if(o.includes('pack3')) holdPackForArmoury({kind:'free', id: MAP_FREE_PACKS[3] || 'bronze'});
  if(o.includes('egg') && !loadDialogueFlags()['egg:first']){ setDialogueFlag('egg:first', true); grantEgg('water', 'mq'); }
  delete p.mapsk3Owed; saveConquestProgress(p); return o.length; }
function saveConquestProgress(p){ try{ localStorage.setItem(CONQUEST_PROGRESS_KEY, JSON.stringify(p)); }catch(e){} soonCheckMilestones(); }
function lossRankHeadlineHTML(m){
  if(!m || m.mode !== 'conquest' || m.winner === 1 || !/^F+$/.test(m.conquestRankEarned || '')) return '';
  const d = (()=>{ try{ return lossCastleDamage(m); }catch(e){ return null; } })();
  const note = d ? `Their bramble took ${d.total} damage${d.shield ? ` (${d.shield} of it to its Armour)` : ''}.` : '';
  return `<div class="wl-loss-rank" title="${escapeAttr(rankExplain(m.conquestRankEarned, m))}"><span class="rank-hex wl-rank rank-${m.conquestRankEarned}" role="img" aria-label="${escapeAttr(TX('results.rank', {conquestRankEarned: m.conquestRankEarned}))}"><i aria-hidden="true"></i><b aria-hidden="true">${m.conquestRankEarned}</b></span>${ ''}${note ? `<small>${escapeHtml(note)}</small>` : ''}</div>`;
}
function distToSeg(px,py, ax,ay, bx,by){ const dx=bx-ax, dy=by-ay; const L=dx*dx+dy*dy||1; let t=((px-ax)*dx+(py-ay)*dy)/L; t=Math.max(0,Math.min(1,t)); const x=ax+t*dx, y=ay+t*dy; return Math.hypot(px-x, py-y); }
function isDarkMap(map){ return isCaveMap(map) || map.id === 'm8'; }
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
function refDefaultSet(){ const ids = refSetIds(); return ids.find(id=> (REF_DECK_SETS[id] || {}).perMap) || 'map'; }
function pl2ProNodeOn(map, key){ if(!map || !PRO_KEY_RE.test(key || '')) return null; const f = findProFight(key); if(!f || f.map.id !== map.id) return null;
  if(f.node.skirm && !(skirmDraw && skirmDraw.key === f.node.key && skirmDraw.choice === skirmYou())){ skirmDrawFor(f.map, f.entry, f.node); const f2 = findProFight(key); return f2 ? f2.node : f.node; }
  return f.node; }
function mapTrailDepths(map){
  const idx = {}; map.nodes.forEach((n,i)=>{ idx[n.key] = i; }); const memo = {};
  const dep = i=>{ if(memo[i] != null) return memo[i]; memo[i] = 0; const n = map.nodes[i], rq = (Array.isArray(n.requires) ? n.requires : (i > 0 ? [map.nodes[i-1].key] : [])).map(k=> idx[k]).filter(j=> j != null && j !== i && !map.nodes[j].secret);
    return memo[i] = rq.length ? 1 + Math.max(...rq.map(dep)) : 0; };
  return map.nodes.map((n,i)=> (n.secret || n.jumper || n.ambush || n.kind === 'tutorial' || n.chance > 0) ? -1 : dep(i));
}
function mapTrailPositions(map, raw){
  const dp = mapTrailDepths(map), bi = map.nodes.indexOf(mapBossNode(map)), by = {}; dp.forEach((d,i)=>{ if(d >= 0 && i !== bi) (by[d] = by[d] || []).push(i); });
  const ds = Object.keys(by).map(Number).sort((a, b)=> a - b), per = innerWidth < 768 ? 4 : 6, rows = Math.max(1, Math.ceil(ds.length / per)), cols = Math.min(per, ds.length);
  const out = raw.slice();
  ds.forEach((d, r)=>{
    const row = Math.floor(r / per), c = r % per, col = row % 2 ? cols - 1 - c : c, ids = by[d];
    const up = i=>{ const ys = (map.nodes[i].requires || []).map(k=> map.nodes.findIndex(n=> n.key === k)).filter(j=> j >= 0 && out[j]).map(j=> out[j].y); return ys.length ? ys.reduce((a, b)=> a + b, 0) / ys.length : 50; };
    ids.sort((a, b)=> up(a) - up(b));
    const x = cols === 1 ? 50 : 11 + col * 78 / (cols - 1), y = 100 * (rows - row - .5) / rows + (c % 2 ? -1 : 1) * (rows === 1 ? 7 : 9 / rows);
    const gap = rows === 1 ? 72 / Math.max(2, ids.length) : Math.min(64 / rows, 80 / rows / Math.max(1, ids.length - 1));
    ids.forEach((i, j)=>{ out[i] = Object.assign({}, raw[i], {x: x + (ids.length > 2 && j % 2 ? 6 : 0), y: Math.min(88, Math.max(8, y + (j - (ids.length - 1) / 2) * gap))}); });
  });
  if(bi >= 0) out[bi] = Object.assign({}, raw[bi], {x: 50, y: 0});
  const taken = out.filter((p, i)=> dp[i] >= 0 && i !== bi), far = p=> Math.min(100, ...taken.map(q=> Math.hypot(p.x - q.x, (p.y - q.y) * .8)));
  map.nodes.forEach((n, i)=>{ if(dp[i] >= 0 || n.ambush || n.kind === 'tutorial') return;
    let at = out[i]; if(far(at) < 18) [12, 32, 52, 72, 88].forEach(y=> [11, 24, 37, 50, 63, 76, 89].forEach(x=>{ if(far({x, y}) > far(at)) at = {x, y}; }));
    out[i] = Object.assign({}, raw[i], {x: at.x, y: at.y}); taken.push(out[i]); });
  return ambushOnRoad(map, out);
}
function mapPawnDropIn(pawn){
  const body = pawn.querySelector('.mp-body'), shadow = pawn.querySelector('.mp-shadow');
  gsap.timeline()
    .fromTo(body, {scale:0, y:-34, opacity:0}, {scale:1.25, y:-30, opacity:1, duration:.22, ease:'back.out(3)'})
    .to(body, {scale:1, duration:.08})
    .to(body, {y:0, duration:.32, ease:'power2.in'})
    .to(body, {scaleY:.78, scaleX:1.18, duration:.07, ease:'power1.out'})
    .to(body, {scaleY:1, scaleX:1, duration:.18, ease:'back.out(3)'});
  if(shadow) gsap.fromTo(shadow, {scale:.2, opacity:0}, {scale:1, opacity:1, duration:.6, ease:'power2.in'});
  try{ setTimeout(()=>{ try{ SoundKit.pawnStep && SoundKit.pawnStep(); }catch(e){} }, 600); }catch(e){}
}
function refreshTopbarDungeonKey(tab){
  const b = document.getElementById('dungeonKeyBtnTop'); if(!b) return;
  const show = dailyDungeonsOpen() || tabOpen('raid'); b.hidden = !show; if(!show) return;
  const k = dungeonKeyBadge(dungeonTicketsLeft());
  b.title = k.tip; b.setAttribute('aria-label', k.tip); b.classList.toggle('is-empty', k.empty); const c = b.querySelector('.dk-n'); if(c) c.textContent = k.text;
}
function openDungeonsFromKey(){
  if(typeof matchState !== 'undefined' && matchState && !matchState.over) return;
  if(!dailyDungeonsOpen() && !tabOpen('raid')) return;
  if(nav4Of(currentTab) === 'dungeons') return;
  try{ SoundKit.woodKnock(); }catch(e){}
  playSubTab = dailyDungeonsOpen() ? 'dungeons' : 'raid'; try{ exitConquestImmersive(); }catch(e){}
  if(currentTab !== 'play') switchTab('play'); else renderPlay();
}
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
function noteSwapOfferShown(){ try{ localStorage.setItem(SWAP_OFFERS_KEY, String(swapOffersShown() + 1)); }catch(e){} }
function swapCostBracket(d){ const c = (+(d && d.cost) || 0) + 2 * (+(d && d.stoneCost) || 0) + 3 * (+(d && d.metalCost) || 0); return c <= 0 ? 0 : c <= 2 ? 1 : c <= 4 ? 2 : 3; }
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
function maybeOfferDeckSwap(){
  if(pendingDeckSwap && pendingDeckSwap.length && !(typeof matchState !== 'undefined' && matchState) && (mapTitleHold() || document.querySelector('.way-scene, .pz-screen')  )){ setTimeout(maybeOfferDeckSwap, 400); return; }
  if(!pendingDeckSwap || !pendingDeckSwap.length || (typeof matchState !== 'undefined' && matchState) || document.getElementById('deckSwapOverlay') || document.querySelector('.starter-step') || tutorialRewardPopPending) return;
  if(packRevealBusy()) return;
  const defs = getCardDefs(); let item = pendingDeckSwap.shift(); if(typeof item === 'string') item = {id:item};
  if(item.multi){ if(!openMultiDeckSwap(item)) setTimeout(maybeOfferDeckSwap, 50); return; }
  const id = item.id, d = defs[id]; if(!d){ maybeOfferDeckSwap(); return; }
  if((myDeckCounts[id]||0) > 0 && (myDeckCounts[id]||0) >= Math.min(maxCopiesForRarity(d.rarity), copiesOwned(id))){ setTimeout(maybeOfferDeckSwap, 50); return; }
  const sOpts = swapOptsFor(item);
  const out = item.forced ? weakestDeckCard(id, sOpts) : dominatedDeckCard(id); if(!out){ setTimeout(maybeOfferDeckSwap, 50); return; }
  const od = defs[out];
  if(!item.forced){
    if(swapOffersShown() >= SWAP_OFFERS_MAX || !swapTutorialDone() || (d.cost||0) > 0 && !pitchingUnlocked()){ setTimeout(maybeOfferDeckSwap, 50); return; }
    noteSwapOfferShown();
  }
  const pw = k=> (defs[k].attack||0) + (defs[k].health||0);
  const pitchOk = k=> !((defs[k].cost||0) > 0 && !pitchingUnlocked());
  const deckIds = Object.keys(myDeckCounts).filter(k=> myDeckCounts[k] > 0 && defs[k] && swapEligibleDef(defs[k]));
  const inList = [id].concat(item.forced ? [] : Object.keys(myCardCopies || {}).filter(k=> k !== id && copiesOwned(k) > 0 && !(myDeckCounts[k] > 0) && defs[k] && swapEligibleDef(defs[k]) && pitchOk(k) && !pl1SwapNeverOffer(k, defs) && deckIds.some(o=> swapOutAllowed(o, k) && swapClearlyBetter(defs[k], defs[o])))
    .sort((a, b)=> pw(b) - pw(a) || (defs[a].cost||0) - (defs[b].cost||0) || a.localeCompare(b)).slice(0, 2));
  const outListFor = inId=>{ const o2 = inId === id ? sOpts : null, rec = inId === id ? out : (dominatedDeckCard(inId) || weakestDeckCard(inId, o2));
    const rest = deckIds.filter(k=> k !== inId && k !== rec && swapOutAllowed(k, inId) && swapClearlyBetter(defs[inId], defs[k], o2))
    return (rec ? [rec] : []).concat(rest).slice(0, 3); };
  let inSel = id, outList = outListFor(id), outSel = out;
  const whyFor = (dIn, dOut)=> item.teach && dIn.id === id ? (item.teach === 'lumber' ? TX('ui.swap-teach-lumber') : (TEACH_SAY[item.teach] || '')) : '';
  const colHTML = (side, list, sel)=>{ const many = list.length > 1;
    return `<div class="ds2-col is-${side}" data-col="${side}"><div class="ds2-col-h">${side === 'out' ? 'Your deck' : 'Not in your deck'}</div>
      <div class="ds2-pick">${many ? `<button type="button" class="ds2-nav" data-nav="${side}" data-dir="-1" aria-label="${side === 'out' ? 'Previous deck card' : 'Previous card'}">‹</button>` : ''}<div class="ds2-${side === 'out' ? 'old' : 'new'}">${cardTileHTML(defs[sel], {inPlay:true})}</div>${many ? `<button type="button" class="ds2-nav" data-nav="${side}" data-dir="1" aria-label="${side === 'out' ? 'Next deck card' : 'Next card'}">›</button>` : ''}</div>
      ${many ? `<div class="ds2-thumbs">${list.map((k, i)=> `<button type="button" class="ds2-thumb ${k === sel ? 'is-on' : ''}" data-pick="${side}" data-id="${escapeAttr(k)}" aria-label="${escapeAttr(defs[k].name)}" aria-pressed="${k === sel}">${cardTileHTML(defs[k], {inPlay:true})}</button>`).join('')}</div>` : ''}</div>`; };
  const sayHTML = ()=> `<b>${item.teach && inSel === id ? 'New card!' : inSel === id ? TX('ui.rw4-swap-good') : 'Your pick!'}</b> Swap <b>${escapeHtml(defs[outSel].name)}</b> for <b>${escapeHtml(defs[inSel].name)}</b>?${whyFor(defs[inSel], defs[outSel]) ? `<br><span>${escapeHtml(whyFor(defs[inSel], defs[outSel]))}</span>` : ''}`;
  const ov = document.createElement('div'); ov.id = 'deckSwapOverlay'; ov.className = 'ds2-overlay';
  ov.innerHTML = `<div class="ds2" role="dialog" aria-modal="true" aria-label="Swap a card">
    <div class="ds2-stage">${colHTML('out', outList, outSel)}<span class="ds2-arrows" aria-hidden="true">⇄</span>${colHTML('in', inList, inSel)}</div>
    <p class="ds2-say">${sayHTML()}</p>
    <div class="ds2-actions">${item.forced ? '<button type="button" class="btn ghost small" id="dsCancel">Cancel</button>' : '<button type="button" class="btn ghost small" id="dsKeep" aria-label="Keep my deck">Keep<span class="ds2-lbl-x"> my deck</span></button>'}<button type="button" class="btn primary big" id="dsSwap">🔁 Swap</button></div></div>`;
  document.body.appendChild(ov);
  const redrawCol = side=>{ const col = ov.querySelector(`[data-col="${side}"]`); if(!col) return; col.outerHTML = side === 'out' ? colHTML('out', outList, outSel) : colHTML('in', inList, inSel); const say = ov.querySelector('.ds2-say'); if(say) say.innerHTML = sayHTML();
    const nc = ov.querySelector(`[data-col="${side}"] .ds2-${side === 'out' ? 'old' : 'new'}`); if(nc && hasGsap() && !reducedMotion()) gsap.fromTo(nc, {scale:.9, opacity:.4}, {scale:1, opacity:1, duration:.25, ease:'back.out(2)'}); };
  const choose = (side, k)=>{ if(ov.classList.contains('is-done')) return;
    if(side === 'out'){ if(!outList.includes(k) || k === outSel) return; outSel = k; redrawCol('out'); }
    else { if(!inList.includes(k) || k === inSel) return; inSel = k; outList = outListFor(inSel); if(!outList.includes(outSel)) outSel = outList[0]; redrawCol('in'); redrawCol('out'); }
    try{ SoundKit.quick && SoundKit.quick(); }catch(e){} };
  ov.addEventListener('click', e=>{ const nv = e.target.closest('[data-nav]'); if(nv){ const side = nv.dataset.nav, list = side === 'out' ? outList : inList, cur = side === 'out' ? outSel : inSel; choose(side, list[(list.indexOf(cur) + (+nv.dataset.dir) + list.length) % list.length]); return; }
    const pk = e.target.closest('[data-pick]'); if(pk) choose(pk.dataset.pick, pk.dataset.id); });
  const close = ()=>{ ov.classList.add('is-out'); if(item.forced) setDialogueFlag(SWAP_TUTORIAL_FLAG, true); setTimeout(()=>{ ov.remove(); setTimeout(maybeOfferDeckSwap, 300); }, reducedMotion() ? 60 : 240); };
  const keep = ov.querySelector('#dsKeep'); if(keep) keep.onclick = ()=>{ try{ localStorage.setItem(SWAP_DECLINES_KEY, String((+localStorage.getItem(SWAP_DECLINES_KEY) || 0) + 1)); }catch(e){} close(); };
  const cancel = ov.querySelector('#dsCancel'); if(cancel) cancel.onclick = ()=>{ cancel.disabled = true; close(); };
  ov.addEventListener('keydown', e=>{ if(e.key === 'Escape'){ e.stopPropagation(); (keep || cancel) && (keep || cancel).click(); } });
  const sw = ov.querySelector('#dsSwap'); setTimeout(()=>{ try{ sw.focus(); }catch(e){} }, 60);
  sw.onclick = ()=>{ sw.disabled = true; if(keep) keep.disabled = true; if(cancel) cancel.disabled = true; ov.classList.add('is-done');
    const tIn = inSel, tOut = outSel, dIn = defs[tIn], dOut = defs[tOut];
    myDeckCounts[tOut] -= 1; if(myDeckCounts[tOut] <= 0) delete myDeckCounts[tOut]; myDeckCounts[tIn] = (myDeckCounts[tIn]||0) + 1; saveMyDeck(); pl1NoteSwappedOut(tOut);
    try{ SoundKit.draw && SoundKit.draw(); }catch(e){}
    ov.querySelector('.ds2-stage').classList.add('is-swapped');
    ds2CrossSwap(ov);
    { const say = ov.querySelector('.ds2-say'); if(say) say.innerHTML = '<b class="ds2-nice">Nice!</b>'; }
    const rm = reducedMotion();
    setTimeout(()=> ov.classList.add('is-happy'), rm ? 0 : 420);
    setTimeout(()=>{ try{ showToast(TX('toast.is-in-your-deck-in-place', {name: dIn.name, name2: dOut.name}), 'ok'); }catch(e){} close(); }, rm ? 200 : 1000); };
}
function mapBossHTML(map, progress, visibleFlags){
  const bn = mapBossNode(map); if(!bn) return '';
  const idx = map.nodes.indexOf(bn), ready = !!visibleFlags[idx], won = progress.completed.includes(conquestNodeId(map.id, bn.key));
  const lead = (()=>{ try{ return leadersShownFor(bn, map.id)[0] || null; }catch(e){ return null; } })(), d = lead && getCardDefs()[lead];
  const face = d && d.art ? cardIcoHTML(d, true) : `<span class="mb-emoji">${bn.icon || '👑'}</span>`;
  const name = escapeHtml(bn.name || '');
  return `<section class="map-boss ${ready ? 'is-ready' : 'is-locked'}${won ? ' is-won' : ''}" id="mapBoss" data-boss="${escapeAttr(bn.key)}"${ready ? ` role="button" tabindex="0" aria-label="${escapeAttr(TX('ui.uiux1d-ready', {name: bn.name || ''}))}"` : ` role="img" aria-label="${escapeAttr(TX('ui.uiux1d-locked'))}"`}>
    ${ready ? `<p class="mb-kicker">${escapeHtml(won ? TX('ui.nv-vs-boss') : TX('ui.nav6-boss'))}</p><b class="mb-name">${name}</b>` : ''}
    <div class="mb-face">${face}<span class="mb-eyes" aria-hidden="true"><i></i><i></i></span><span class="mb-mist" aria-hidden="true"><b class="ml"></b><b class="mr"></b></span></div>
    ${ready ? '' : `<p class="mb-sub">${escapeHtml(TX('ui.uiux1d-locked'))}</p>`}</section>`;
}
function raidBossArt(b){ if(!b) return ''; if(b.art) return b.art; const c = RAID_BOSSES.find(x=> x.id === b.id); return (c && c.art) || ''; }
async function confirmAdminRestartRaid(def){
  if(!adminModeEnabled || !def) return false;
  const go = await bwConfirm({title: TX('dialog.raid-restart-title', {name: def.name}), body: TX('dialog.raid-restart-body'), okLabel: TX('ui.raid-restart'), centre: true});
  if(!go) return false;
  const r = await adminRestartRaid(def);
  showToast(r.live ? TX('toast.raid-restarted-live', {name: def.name}) : TX('toast.raid-restarted-local', {name: def.name}), 'ok');
  return true;
}
async function raidStruckSince(){
  try{ if(typeof sbClient === 'undefined' || !sbClient || LiveData.available === false) return null;
    const cycle = RaidM.cycleOf(Date.now()); let seen = null; try{ seen = JSON.parse(localStorage.getItem(RAID_STRUCK_KEY) || 'null'); }catch(e){} if(!seen || seen.cycle !== cycle) seen = null;
    let q = sbClient.from('raid_week_attempts').select('fought_at').eq('cycle', cycle); if(seen) q = q.gt('fought_at', seen.at);
    const { data, error } = await q.order('fought_at', {ascending: false}).limit(1); return error || !data || !data[0] ? null : {cycle, at: data[0].fought_at};
  }catch(e){ return null; }
}
function raidOwnAttempts(def, cycle){ const me = myGhostOwnerId(); return loadRaidPartAttempts().filter(a=> a.raidId === def.id && a.cycle === cycle).map(a=> a.owner === 'local-player' && me !== a.owner ? Object.assign({}, a, {owner: me}) : a); }
function raidPhaseOf(ps){ const bars = Math.max(1, ps.def.bars|0); return ps.defeated ? bars : Math.max(1, Math.min(bars, bars - Math.ceil(ps.barsLeft - 1e-9) + 1)); }
function raidParticipationText(p){
  if(p.leading) return TX('ui.raid-leading');
  if(p.strong) return TX('ui.raid-strong');
  if(p.participant) return TX('ui.raid-in');
  return TX('ui.raid-part-progress', {fights: p.fights, nf: p.rules.fights, damage: p.damage.toLocaleString(raidLocale()), nd: p.rules.damage.toLocaleString(raidLocale())});
}
function raidLastCycle(def, cyc){ const c = cyc - 1; if(raidRowsRead(def, c) === 'yes' || !raidOwnAttempts(def, c).length) return Promise.resolve(false);
  return liveRefreshRaidParts(def.id, c).then(ch=>{ if(ch && raidRowsRead(def, c) === 'wait') setTimeout(()=>{ if(playSubTab === 'raid' && !matchState && document.querySelector('.raid-hub, .raid2-panel')) renderRaidSubTab(document.getElementById('playSubBody')); }, 61000); return ch; }); }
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
function countsFromIds(ids, copies){ const c={}; ids.forEach(id=> c[id]=(c[id]||0)+copies); return c; }
function tutorialCuratedPool(pick){
  const wait0 = tutorialBasicsByWait(pick, 0), wait1 = tutorialBasicsByWait(pick, 1);
  return wait0.slice(0, 5).concat(wait1.slice(0, 5));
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
function fightPayRead(){ try{ const v = JSON.parse(localStorage.getItem(FIGHT_PAY_KEY) || 'null'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }catch(e){ return {}; } }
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
function expV4Side(x, round){ return {v: BramblewoodRogue.ROUND_V, round, army: Object.assign({}, x.army || {}), patches: x.patches || {}, relics: x.relics || [], field: x.field || [], fx: x.fx || [],
  br: x.br || {}, hp: Number.isFinite(x.hp) ? x.hp : BramblewoodRogue.EX.HP, maxHp: Number.isFinite(x.maxHp) ? x.maxHp : BramblewoodRogue.EX.HP, rest: x.rest | 0, twist: x.twist || null, leader: x.leader || null, boons: [], levels: {}}; }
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
function ui28SkillMeet(r, defs, n, lv){
  let met = false, minLvl = Infinity;
  const keysOf = typeof ux8CardSkillKeys === 'function' ? ux8CardSkillKeys : ui18CardSkillKeys, baseOf = d=> Math.max(typeof cardBaseLevel === 'function' ? cardBaseLevel(d) : 0, lv || 0);
  (r.ids || []).forEach(id=>{ const d = defs[id]; if(!d) return; const x = keysOf(d).find(q=> q.key === r.key); if(!x) return;
    if(x.lvl > baseOf(d)) minLvl = Math.min(minLvl, x.lvl); else if(!ui28SkillHiddenOnMap(r.key, d, n)) met = true; });
  return {met, lvl: Number.isFinite(minLvl) ? minLvl : 0};
}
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
function rw3Row(){ const s = rw3State, o = x=> (x && typeof x === 'object' && !Array.isArray(x)) ? x : {}; return {kind: 'reward3', r: o(s.r), f: o(s.f), node: o(s.node), n: o(s.n)}; }
function rw3PillHTML(id, d){ return rw3IsReward(d) ? `<b class="rv2-pill is-rw3" title="${escapeAttr(TX('ui.rw3-elsewhere', {code: rw3CodeOf(id)}))}">🎁 ${escapeHtml(TX('ui.ui22-role-reward'))}</b>` : ''; }
function mc3TutSet(){ if(!mc3TutMemo || Date.now() - mc3TutMemo.at > 400) mc3TutMemo = {at: Date.now(), set: new Set(mc3TutList())}; return mc3TutMemo.set; }
function ar1WantsOf(mapId){ const e = ar1Local[mapId]; return e && Array.isArray(e.wants) ? e.wants.filter(w=> w && typeof w.skill === 'string' && w.skill) : []; }
function ui29Plan(){ const p = (typeof PACK_PLAN !== 'undefined' && PACK_PLAN) || null; return p && p.packs ? p : {packs: {}, sources: {}, zones: [], achievements: {}}; }
function ui29ListCards(l, defs){
  const ok = ui29Ok(defs);
  if(l.kind === 'shop' || l.kind === 'unsold') return ui29Sort([...new Set(packCardPool(defs, l.pool, true))].filter(ok), defs);
  if(l.kind === 'faction'){ const want = {otters: '', hummingbirds: 'tribes', shared: 'shared'}[l.key];
    return ui29Sort(Object.keys(defs).filter(id=>{ if(!ok(id) || isUnattainable(defs[id])) return false; const s = cardSourceOf(defs[id]); if(s.kind !== 'pack' || Number(s.tier) !== 11) return false; const side = s.side === 'tribes' || s.side === 'shared' ? s.side : ''; return side === want; }), defs); }
  if(l.kind === 'starter') return ui29Sort(Object.keys(ui29StarterPicks()).filter(ok), defs);
  if(l.kind === 'base') return ui29Sort(Object.keys(defs).filter(id=> ok(id) && cardSourceOf(defs[id]).kind === 'base' && defs[id].cardType !== 'spell' && defs[id].cardType !== 'field'), defs);
  return [];
}
function flairLairMap(map){ return !!(map && map.finalBoss === true); }
function flairLairNode(map, node){ return flairLairMap(map) && !!(node && node.finalBoss === true); }
function showVersusOpener(map, node, myChar, enemyChar){
  const host = document.getElementById('view-play'); if(!host || !node) return;
  host.querySelectorAll('.vs-opener').forEach(e=> e.remove());
  const isBoss = /boss/.test(baseKind(node.kind||'')) || node.kind==='dungeon', isElite = baseKind(node.kind)==='elite';
  const kindLabel = isBoss ? 'Boss' : isElite ? 'Elite' : 'Skirmish';
  const deck = myDecks.find(d=> d.id===activeDeckId);
  const tauntLine = rivalTauntFor(map, node);
  const rivalPeople = node.people || peopleOfDeck(node.deck) || 'folk';
  const lair = flairLairNode(map, node);
  const el = document.createElement('div');
  el.className = 'vs-opener' + (isBoss ? ' is-boss' : isElite ? ' is-elite' : '') + (lair ? ' is-lair' : '');
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', `You versus ${node.name}`);
  const bgArt = (()=>{ try{ const bf = document.getElementById('battlefieldEl'); const u = bf && (/url\("?([^")]+)"?\)/.exec(getComputedStyle(bf).backgroundImage) || [])[1]; return u || ''; }catch(e){ return ''; } })();
  const bgStyle = bgArt ? ` style="--ui14-vs-art:url('${escapeAttr(bgArt)}')"` : '';
  const hold = ui14OpenerHold(map, node, isBoss, isElite, lair);
  const myAv = loadAvatar();
  const ui16Stage = ui16VsArtStageHTML(map, node, enemyChar);
  el.innerHTML = `
    <div class="vs-side vs-me ui14-vs-card"${bgStyle} ${ui16LookAttrs(myAv, ['border', 'font'])}>
      <div class="ui14-vs-kicker">${escapeHtml(TX('ui.ui14-vs-you-kicker'))}</div>
      <div class="vs-portrait ui14-vs-round">${avatarHTML(myAv, 84)}</div>
      <div class="vs-name ui16-name">${ui16NameHTML(myAv, myProfile ? myProfile.name : 'You')}</div>
      <div class="ui14-vs-map">🏰 ${escapeHtml(myChar && myChar.name || 'Bramble')}${deck ? ' · ' + escapeHtml(deck.name) : ''}</div>
      ${(()=>{ try{ return `<div class="vs-lvl is-mine" title="Your battle rating"><small>Your BR</small><b>⚔ ${ui23MyBR()}</b></div>`; }catch(e){ return ''; } })()}
    </div>
    <div class="vs-mid"><span class="vs-mark">VS</span></div>
    <div class="vs-side vs-them ui14-vs-card ui16-vs-them${ui16Stage ? ' has-art' : ''}"${bgStyle}>
      ${map ? `<div class="ui14-vs-map ui16-vs-map">${escapeHtml(map.icon || '')} ${escapeHtml(map.name || '')}</div>` : ''}
      <div class="ui14-vs-kicker vs-kind${isBoss ? ' vis3-kind-boss' : isElite ? ' vis3-kind-elite' : ''}">${map ? escapeHtml(skirmishCode(map.id, node.key)) + ' · ' : ''}${kindLabel}</div>
      ${ui16Stage || `<div class="vs-portrait vs-rival-ico ui14-vs-round" aria-hidden="true">${escapeHtml(node.icon || (enemyChar && enemyChar.icon) || '⚔️')}${isBoss && !/raid|final|world|mega/.test(node.kind || '') ? '<span class="vis3-skull-frame"></span>' : isElite ? '<span class="vis3-elite-frame"></span>' : ''}</div>`}
      <div class="vs-name">${escapeHtml(node.name)}</div>
      ${(()=>{ try{ const ev = enemyDeckLevel(node), mine = ui23MyBR(); return `<div class="vs-lvl ${deckLevelGapClass(ev, mine)}" title="Enemy battle rating"><small>Their BR</small><b>⚔ ${ev}</b></div>`; }catch(e){ return ''; } })()}
      ${''  }
      <div class="vs-taunt">“${escapeHtml(tauntLine)}”</div>
      <i class="ui14-vs-timer" aria-hidden="true"><i style="animation-duration:${hold}ms"></i></i>
    </div>
    ${lair ? flairLairBannerHTML() : ''}<div class="vs-skip">Tap to skip</div>`;
  host.appendChild(el);
  const repeat = ui14OpenerHold.repeat;
  let gone = false;
  const close = ()=>{ if(gone) return; gone = true; el.classList.add('is-leaving'); setTimeout(()=> el.remove(), 380); if(isBoss) setTimeout(()=> bossEntrance(node, lair), 360); else if(isElite) setTimeout(()=>{ try{ fxHook('eliteEntrance', node); }catch(e){} }, 360); };
  el.addEventListener('click', close);
  setTimeout(close, hold);
  try{ if(isBoss){ if(SoundKit.bossSting) SoundKit.bossSting(); else if(SoundKit.castleCollapse) SoundKit.castleCollapse(); } else if(SoundKit.pitchChime) SoundKit.pitchChime(); }catch(e){}
  if(!repeat) setTimeout(()=>{ if(!gone) try{ SoundKit.babble(rivalPeople, tauntLine); }catch(e){} }, isBoss ? 700 : 380);
  if(isBoss && hasGsap()){ const bf = document.getElementById('battlefieldEl'); if(bf) gsap.fromTo(bf, {x:-6}, {x:0, duration:.5, ease:'elastic.out(1,0.3)', delay:.35}); }
}
function sbRarityRank(k){ const ladder = RARITY_DEFS.filter(r=> !r.as).map(r=> r.key), d = RARITY_DEFS.find(r=> r.key === k); return Math.max(0, ladder.indexOf(d && d.as ? d.as : (k || 'common'))); }
function sbBudget(d, cfg){ return sbBudgetAt(d, cfg, cardBaseLevel(d)); }
function sbAttackOf(){ return ensureGroup("admin").then(()=> sbAttackOf.apply(this, arguments)); }
function ceBudgetHTML(){ return ensureGroup("admin").then(()=> ceBudgetHTML.apply(this, arguments)); }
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
function wireTestKitTransport(){
  const m = matchState;
  const play = document.getElementById('tkPlayBtn'); if(play) play.onclick = ()=>{ testKit.running = !testKit.running; testKitRefreshTransport(); testKitRefreshStatus(); };
  const step = document.getElementById('tkStepBtn'); if(step) step.onclick = ()=>{ if(!testKit.running) testKitPlayRound(testKit.token); };
  const reset = document.getElementById('tkResetBtn'); if(reset) reset.onclick = ()=> testKitRequestReset('Manual reset');
  document.querySelectorAll('[data-tkspeed]').forEach(b=> b.onclick = ()=>{
    testKit.speed = Number(b.getAttribute('data-tkspeed')); if(matchState) matchState.speedMult = testKit.speed; testKitSavePrefs(); testKitRefreshTransport();
  });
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
function poolCardForEditor(){ return ensureGroup("admin").then(()=> poolCardForEditor.apply(this, arguments)); }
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
function skinsOwnedFor(id){ try{ return window.UnitFX ? UnitFX.skinsFor(id).filter(k=> k.owned) : []; }catch(e){ return []; } }
function legacyDeckLooks(counts){
  const o = {};
  Object.keys(counts || {}).forEach(id=>{ const n = counts[id] | 0; if(n <= 0) return; const l = {};
    const sh = Math.min(n, shinyCopiesOwned(id)); if(sh) l.shiny = sh;
    let sk = null; try{ sk = window.UnitFX && UnitFX.equippedSkin(id); }catch(e){} if(sk && n - sh > 0) l['skin:' + sk] = 1;
    if(Object.keys(l).length) o[id] = l; });
  return o;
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
function wireLeaderDragDelegation(){
  if(leaderDragDelegationWired) return;
  leaderDragDelegationWired = true;
  document.addEventListener('dragstart', e=>{
    const el = e.target && e.target.closest && e.target.closest('#leaderWidget.summonable');
    if(!el) return;
    e.dataTransfer.setData('text/plain', LEADER_DRAG_PAYLOAD);
    el.classList.add('dragging');
  });
  document.addEventListener('dragend', e=>{
    const el = e.target && e.target.closest && e.target.closest('#leaderWidget');
    if(el) el.classList.remove('dragging');
    setTimeout(()=>{ document.querySelectorAll('.row-dragover, .drag-side-left, .drag-side-right, .drag-center').forEach(r=> r.classList.remove('row-dragover','drag-side-left','drag-side-right','drag-center'));
      try{ if(typeof clearPlacementPreview==='function' && !(matchState && matchState.resolving)) clearPlacementPreview({instant:true}); }catch(err){} }, 0);
  });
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
function castleFallenNow(side, hp){ try{ const m = matchState; return !!(m && !(hp > 0) && m.mode !== 'sandbox' && (m.over || (m._castleGone && m._castleGone[side]))); }catch(e){ return false; } }
function leaderSummonableNow(m, me){
  try{ if(!m || !me || !m.leaderDefId || m.leaderUid!=null || m.caged) return false; if(me.id && me.id !== myPidInMatch(m)) return false;
    return m.engine.canPlay(me, m.leaderDefId, null); }catch(e){ return false; }
}
function fightPaletteFromArt(url){
  return new Promise(res=>{
    const img = new Image(); img.decoding = 'async';
    img.onload = ()=>{ try{ const c = document.createElement('canvas'); c.width = c.height = 8; const g = c.getContext('2d', {willReadFrequently:true}); g.drawImage(img, 0, 0, 8, 8);
      const d = g.getImageData(0, 0, 8, 8).data, avg = (y0, y1)=>{ const s = [0, 0, 0]; let n = 0; for(let y = y0; y < y1; y++) for(let x = 0; x < 8; x++){ const i = (y*8 + x)*4; s[0] += d[i]; s[1] += d[i+1]; s[2] += d[i+2]; n++; } return s.map(v=> v/n).concat(1); };
      res([avg(0, 4), avg(4, 8)]); }catch(e){ res(null); } };
    img.onerror = ()=> res(null); img.src = url; });
}
function initiativeSideOf(m){ if(!m) return null; return firstPidOf(m) === 1 ? 'A' : 'B'; }
function syncInitiativeCoin(){
  const m = matchState, bf = document.getElementById('battlefieldEl');
  if(!bf){ return; }
  let c = bf.querySelector(':scope > .init-coin');
  if(!m || m.over || m.mode==='sandbox'){ if(c) c.remove(); return; }
  const side = initiativeSideOf(m), mine = side === (viewerHandPid(m)===2 ? 'B' : 'A');
  if(!c){ c = document.createElement('div'); c.className = 'init-coin'; c.setAttribute('role', 'img'); bf.appendChild(c); }
  const was = c.dataset.side; c.dataset.side = mine ? 'mine' : 'theirs';
  try{ const mood = initCoinMood(m); if(mood) c.dataset.mood = mood; else delete c.dataset.mood; }catch(e){}
  c.title = mine ? 'Initiative: you strike first when two units face off evenly this round' : 'Initiative: the enemy strikes first when two units face off evenly this round';
  c.setAttribute('aria-label', mine ? 'Initiative: yours' : 'Initiative: the enemy\'s');
  if(was && was !== c.dataset.side && c.animate && !reducedMotion()){
    const dist = bf.getBoundingClientRect().height * 0.5, turns = dist / (Math.PI * (c.offsetWidth || 20)), deg = Math.round(turns * 360) * (mine ? 1 : -1);
    c.animate([{transform:'translateY(-50%) rotate(0deg)'}, {transform:`translateY(-50%) rotate(${deg}deg)`}], {duration:900, easing:'cubic-bezier(.65,0,.35,1)'});
    try{ fxHook('initCoin', c, side); }catch(e){}
  }
}
function fitBfDivider(){
  const bf = document.getElementById('battlefieldEl'), inner = document.getElementById('battlefieldInner'); if(!bf || !inner) return;
  const dv = inner.querySelector(':scope > .battlefield-divider'); if(!dv) return;
  const T = battlefieldLeanX + battlefieldPanX, S = Math.max(0.2, battlefieldScale || 1), W = inner.offsetWidth, L0 = inner.offsetLeft, BW = bf.clientWidth, pad = 10 + Math.ceil(Math.abs(battlefieldTilt || 0) * 5);
  const xAt = sx=> W/2 + (sx - L0 - W/2 - T)/S;
  const sxL = Math.max(pad, L0 + 10), sxR = Math.min(BW - pad, L0 + W - 10);
  const ml = Math.ceil(xAt(sxL)), mr = Math.ceil(W - xAt(sxR));
  dv.style.marginLeft = ml + 'px'; dv.style.marginRight = mr + 'px';
}
function wireBattlefieldPan(){
  if(battlefieldPanWired) return;
  battlefieldPanWired = true;
  const THRESH = 8;
  let tracking = false, dragging = false, startX = 0, startPanX = 0;
  const getBattlefield = ()=> document.querySelector('.battlefield');
  const shouldIgnore = (target)=> !!(target.closest && target.closest('[draggable="true"], button, .discardzone, .skipzone, a, input, select, textarea'));
  function tryStart(target, clientX){
    const battlefield = getBattlefield();
    if(!battlefield || !battlefield.classList.contains('pannable')) return false;
    if(!battlefield.contains(target) || shouldIgnore(target)) return false;
    tracking = true; dragging = false; startX = clientX; startPanX = battlefieldPanX;
    return true;
  }
  function moveTo(clientX){
    if(!dragging){
      if(Math.abs(clientX-startX) < THRESH) return;
      dragging = true;
      cancelBattlefieldRecenter();
      const battlefield = getBattlefield();
      if(battlefield) battlefield.classList.add('panning');
      const inner = document.getElementById('battlefieldInner');
      if(inner) inner.style.transition = 'none';
    }
    battlefieldPanX = startPanX + (clientX-startX);
    applyBattlefieldTransform();
  }
  function finish(){
    if(!tracking) return;
    tracking = false;
    if(dragging){
      dragging = false;
      const battlefield = getBattlefield();
      if(battlefield) battlefield.classList.remove('panning');
      const inner = document.getElementById('battlefieldInner');
      if(inner) inner.style.transition = '';
      recenterBattlefieldPan();
    }
  }
  document.addEventListener('mousedown', e=>{ if(e.button===0) tryStart(e.target, e.clientX); });
  document.addEventListener('mousemove', e=>{ if(tracking) moveTo(e.clientX); });
  document.addEventListener('mouseup', ()=> finish());
  document.addEventListener('touchstart', e=>{
    if(!e.touches || !e.touches[0]) return;
    tryStart(e.target, e.touches[0].clientX);
  }, {passive:true});
  document.addEventListener('touchmove', e=>{
    if(!tracking || !e.touches || !e.touches[0]) return;
    moveTo(e.touches[0].clientX);
  }, {passive:true});
  document.addEventListener('touchend', ()=> finish());
  document.addEventListener('touchcancel', ()=> finish());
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
function mb2OccupiedSlots(m){
  let lo = Infinity, hi = -Infinity;
  const see = s=>{ s = +s; if(Number.isFinite(s)){ if(s < lo) lo = s; if(s > hi) hi = s; } };
  [1, 2].forEach(pid=>{ const pl = m && m.players && m.players[pid]; if(!pl) return;
    ['left', 'center', 'right'].forEach(k=> ((pl.row && pl.row[k]) || []).forEach(c=>{ if(c && Number.isInteger(c.slot)) see(c.slot); }));
    (pl.reserve || []).forEach(row=>{ if(row) Object.keys(row).forEach(sl=>{ if(row[sl]) see(sl); }); }); });
  return lo <= hi ? [lo, hi] : null;
}
function deckHasEcclesia(m, pl){
  if(!pl) return false; if(pl._hasEcclesia !== undefined) return pl._hasEcclesia;
  const defs = getCardDefs(), isE = x=>{ const d = defs[x && (x.defId || x)]; return !!(d && (d.prayerReq > 0 || (d.effects && d.effects.prayer) || d.mechanicLine==='grace' || (d.archetypes||[]).includes('Ecclesia'))); };
  const any = (pl.deck||[]).some(isE) || (pl.hand||[]).some(isE) || (pl.graveyard||[]).some(isE) || (pl.exile||[]).some(isE) || ['left','center','right'].some(l=> (pl.row[l]||[]).some(isE));
  pl._hasEcclesia = any; return any;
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
function nodeTreatmentKind(node){ const k = node ? baseKind(node.kind||'') : ''; return (k==='boss' || k==='finalboss' || k==='raidboss') ? 'boss' : k==='elite' ? 'elite' : ''; }
function fightTreatmentClass(pid){ return fightTreatmentKind(pid)==='elite' ? 'elite-polish' : ''; }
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
function eng33PlayingDeadChip(){ const t = escapeAttr(TX('ui.eng33-playing-dead')); return `<span class="abadge playing-dead" title="${t}" aria-label="${t}">😵</span>`; }
function ui30StackTick(uid, kind){ UI30_TICK[uid + ':' + kind] = Date.now(); if(!ui30TickOn() || typeof boardCardEl !== 'function') return false;
  const el = boardCardEl(uid), pip = el && el.querySelector('.abadge.' + kind); if(!pip) return false;
  pip.classList.remove('ui30-tick'); void pip.offsetWidth; pip.classList.add('ui30-tick'); setTimeout(()=> pip.classList.remove('ui30-tick'), 460); return true; }
function isAngelDef(d){ if(!d) return false; const all = [].concat(d.archetypes || [], d.species || [], d.subtype || [], d.subtypes || [], d.type || []);
  return all.some(x=> /^(arch)?angel(s|ic)?$/i.test(String(x).trim())); }
function syncLeaderAfford(){ try{ const m = matchState, el = document.getElementById('leaderWidget'); if(!m || !el || !el.classList.contains('summonable')) return; el.classList.toggle('is-unaffordable', !m.engine.canPlay(m.players[myPidInMatch(m)], m.leaderDefId, null)); }catch(e){} }
function applyHandPreviewStats(m, me, strip){
  try{
    if(!m || !m.engine || !m.engine.previewPlayStats || m.over || !strip) return;
    const pid = viewerHandPid(m), defs = getCardDefs();
    strip.querySelectorAll('[data-handuid]').forEach(el=>{
      const uid = Number(el.getAttribute('data-handuid')), hc = me.hand.find(h=> h.uid === uid); if(!hc) return;
      const d = defs[hc.defId]; if(!d) return;
      const pa = Math.max(0, (d.attack|0) - (hc.consterned|0)), ph = Math.max(1, (d.health|0) - (hc.consterned|0));
      const pv = m.engine.previewPlayStats(m.players, pid, uid); if(!pv) return;
      const setNum = (sel, val, printed, kind)=>{ const sp = el.querySelector('.stats ' + sel); if(!sp || val === printed) return;
        const ic = sp.querySelector('i.sg'), icHTML = ic ? ic.outerHTML : '';
        sp.innerHTML = `${icHTML}<span class="sim-stat ${amendCls(val, kind === 'atk' ? d.attack : d.health)}">${val}</span>`;
        sp.title = TX(kind === 'atk' ? 'ui.ui4-sim-atk' : 'ui.ui4-sim-hp', {n: val, printed}); el.classList.add('has-sim'); };
      setNum('.atk', pv.atk, pa, 'atk'); setNum('.hp', pv.hp, ph, 'hp');
    });
  }catch(e){}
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
function needsPrayerOffer(m, pl, hc){
  const E = m && m.engine; if(!E || !E.prayerOf || !pl || !hc) return false;
  return !E.canPlay(pl, hc.defId, hc.uid) && E.isEcclesiaDef(hc.defId) && E.prayerOfferReady(pl) && pl.hand.length > 1 && E.canPlay(pl, hc.defId, hc.uid, 0, 1);
}
function pitchSpentNow(){ const m = matchState; if(!m || !m.players) return false; const me = m.players[viewerHandPid(m)]; return !!(me && me.discardUsedThisTurn); }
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
function fieldResSideHTML(m, mine){
  if(!m || !m.players) return '';
  const mePid = viewerHandPid(m), pid = mine ? mePid : (mePid === 1 ? 2 : 1);
  const hold = m._resHold && m._resHold[pid], p0 = m.players[pid];
  const p = hold ? Object.assign({}, p0, Object.fromEntries(Object.keys(hold).map(k=> [k, Math.max(0, (p0[k]||0) - hold[k])]))) : p0;
  const pills = sideResourcePillsHTML(m, p, mine);
  try{ fxHook('fieldRes', m, pid, p0, mine); }catch(e){}
  return mine ? `<div class="field-res mine" id="fieldResMine">${pills}</div>` : `<div class="field-res enemy" id="fieldResEnemy">${pills}</div>`;
}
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
function currentCardByUid(uid){
  const m = matchState; if(!m) return null;
  const live = loose=>{ for(const pid of [1,2]){ const pl = m.players[pid]; if(!pl) continue;
    for(const side of ['left','center','right']){ const c = (pl.row[side]||[]).find(x=> loose ? String(x.uid)===String(uid) : x.uid===uid); if(c) return c; } } return null; };
  if(m.replayCards && m.replayCards[uid]){ if(m.replayRows) return m.replayCards[uid]; return live(true) || m.replayCards[uid]; }
  if(!m.replayRows && (m._arrivalShown || m._arrivalHold)){ const k = String(uid), s = m._arrivalShown && m._arrivalShown.get(k); if(s) return s;
    const lv = live(false); if(lv) return lv; const h = m._arrivalHold && m._arrivalHold.get(k); return (h && h.card) || null; }
  return live(false);
}
function atkPlateCls(d){ const k = atkElementOf(d); return k ? ' atk-el atk-' + (k === 'heat' ? 'fire' : k) : ''; }
function pl2StatNum(el){ const m = /(-?\d+)\s*$/.exec((el && el.textContent || '').trim()); return m ? Number(m[1]) : null; }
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
function deckPileStyle(n){
  const k = Math.min(6, Math.ceil((n||0) / 4)); if(!k) return '';
  const edges = Array.from({length:k}, (_, i)=> `${i+1}px ${i+1}px 0 ${i % 2 ? 'rgba(60,40,20,.85)' : 'rgba(236,214,170,.95)'}`);
  return `box-shadow:${edges.join(', ')}, ${k}px ${k+3}px 0 rgba(0,0,0,.22); top:${-k}px; left:${-k}px; margin-top:0;`;
}
function skyClassFor(tone, shade){ return 'sky-fx tone-' + tone + (shade ? ' nstep-' + shade : ''); }
function syncSkyFx(m, phase){
  const bf = document.getElementById('battlefieldEl'); if(!bf) return;
  const misty = !!(m && !m.over && (matchFieldRules(m) || {}).misty);
  const ph = phase || (m && m.engine && m.engine.getPhase && m.engine.getPhase());
  const tone = misty ? 'misty' : (m && !m.over && ph && dayNightOn(m) && matchPhaseMatters(m)) ? skyToneOf(m, ph) : null;
  let sky = bf.querySelector(':scope > .sky-fx:not(.sky-out):not(.sky-creep)');
  if(!tone){ bf.querySelectorAll(':scope > .sky-fx').forEach(x=> x.remove()); skyToneLast = null; skyShadeLast = null; skyStepEase = null; skyPhaseEase = null; return; }
  const shade = skyShadeOf(m, ph, tone);
  if(!sky){ sky = document.createElement('div'); sky.setAttribute('aria-hidden', 'true'); bf.insertBefore(sky, bf.firstChild);
    { const pe = skyPhaseEase, gone = pe ? performance.now() - pe.t0 : 1e9;
      if(pe && gone < SKY_PHASE_MS && pe.to === skyClassFor(tone, shade) && !reducedMotion()){ skyPhaseLayers(bf, sky, pe, gone); skyToneLast = tone; skyShadeLast = shade; return; } }
    const se = skyStepEase, left = se ? SKY_STEP_MS - (performance.now() - se.t0) : 0;
    if(se && left > 0 && se.to === skyClassFor(tone, shade)){ sky.className = se.from; void sky.offsetWidth; skyStepApply(sky, se.to, SKY_STEP_MS - left); skyToneLast = tone; skyShadeLast = shade; return; }
    if(skyToneLast && (skyToneLast !== tone || skyShadeLast !== shade)){ sky.className = skyClassFor(skyToneLast, skyShadeLast); void sky.offsetWidth; } }
  { const cur = (sky.className.match(/tone-(\w+)/) || [])[1], curShade = (sky.className.match(/nstep-(\d)/) || [])[1] || '';
    if(skyPhaseEase && performance.now() - skyPhaseEase.t0 < SKY_PHASE_MS && skyPhaseEase.to === skyClassFor(tone, shade) && sky.className.indexOf(skyPhaseEase.to) === 0){ skyToneLast = tone; skyShadeLast = shade; return; }
    if(cur && !sky.classList.contains('sky-sweep') && skyStepFamily(cur) && skyStepFamily(cur) === skyStepFamily(tone) && (cur !== tone || curShade !== shade) && !reducedMotion()){
      const from = skyClassFor(cur, curShade), to = skyClassFor(tone, shade);
      skyStepEase = {from, to, t0: performance.now()}; skyStepApply(sky, to, 0); skyToneLast = tone; skyShadeLast = shade; return; }
    if(cur === tone && curShade === shade && !sky.classList.contains('sky-sweep')){ skyToneLast = tone; skyShadeLast = shade; return; } }
  const curTone = (sky.className.match(/tone-(\w+)/) || [])[1], curShade = (sky.className.match(/nstep-(\d)/) || [])[1] || '';
  if(curTone && curTone !== tone && tone !== 'misty' && curTone !== 'misty' && !reducedMotion() && sky.isConnected){
    skyStepEase = null; skyPhaseEase = {from: skyClassFor(curTone, curShade), to: skyClassFor(tone, shade), t0: performance.now()};
    skyPhaseLayers(bf, sky, skyPhaseEase, 0); skyToneLast = tone; skyShadeLast = shade; return;
  }
  sky.className = skyClassFor(tone, shade); skyToneLast = tone; skyShadeLast = shade;
  if(tone === 'misty') sky.style.animationDelay = (-((performance.now() / 1000) % 90)).toFixed(2) + 's';
}
function flyerWindPips(e, lw){
  const out = [];
  if(e.flying){
    if(lw && lw.k === 'cross') out.push(`<span class="ab-windpair wind-live wind-cross${lw.heavy ? ' is-heavy' : ''}" title="${escapeAttr(TX(lw.heavy ? 'ui.eng20-wind-heavy-cross' : 'ui.eng20-wind-cross'))}"><span class="ab-wing">${iconHTML('flying', '🪽')}</span><b class="wind-x2 wind-cross-hp">+0/${lw.hp}</b></span>`);
    else if(lw && lw.k === 'tail') out.push(`<span class="ab-windpair wind-live wind-tail${lw.heavy ? ' is-heavy' : ''}" title="${escapeAttr(TX('ui.wind-tail-wing') + ' ' + TX('ui.wind-tail-quick') + (lw.heavy ? ' ' + TX('ui.eng20-float-heavy-tail') : ''))}"><span class="ab-wing">${iconHTML('flying', '🪽')}</span><span class="ab-quick ab-wind-quick">${iconHTML('quick', '👢')}</span>${lw.heavy ? '<b class="wind-x2 wind-ff">+⏩</b>' : ''}</span>`);
    else out.push(`<span class="ab-wing">${iconHTML('flying', '🪽')}</span>`);
  }
  if(e.quick && !(e.flying && lw && lw.k === 'tail')) out.push(`<span class="ab-quick">${iconHTML('quick', '👢')}</span>`);
  return out;
}
function fieldArtOf(key){ const a = key && FIELD_ART[key]; return a && a.art && !/^art\//.test(a.art) ? a.art : ''; }
function tideSceneSet(m, k){
  if(!m || !TIDE_SCENE_Y[k]) return; const cur = m._tideScene; if(cur && cur.k === k) return;
  m._tideScene = {k, from: cur ? cur.k : 'none', at: cur ? Date.now() : 0, tilt: tideRiseTilt()};
}
function maybeShowCoachTip(){
  const m = matchState;
  if(m && m.fxLib) return;
  if(m && (m.mode === 'liveRanked' || m.liveReplaying)) return;
  try{ tutorialAllyRemarks(m); }catch(e){}
  try{ if(m && !m.resolving && m.mode !== 'tutorial') lumberDrawNudges(m); }catch(e){}
  try{ if(m && !m.over && !m.resolving && !coachOpen && !coachSeen.has('castle-shield') && COACH_MODES.has(m.mode) && m.mode !== 'tutorial' && (m.players[2].hq.shield||0) > 0 && !(m.conquestNode && m.conquestNode.mapId === 'm1' && (()=>{ const f = CONQUEST_MAPS.find(x=> x.id==='m1').nodes.filter(n=> n.kind !== 'tutorial'); return m.conquestNode.nodeId !== (f[f.length-1]||{}).key; })())){ const el = hqTileEl('B');
    if(el){ showCoachTip({id:'castle-shield', html:'🔷 This bramble has a <b class="kw-jargon">Shield</b>: the blue number. Hits break the Shield first, then its Health.', text:TX('coach.this-castle-has-a-shield-hits'), anchor:()=> hqTileEl('B')}, el); return; } } }catch(e){}
  try{ if(m && !m.over && !m.resolving && !coachOpen && m.conquestNode){ const fn = findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId), nd = fn && fn.node;
    if(nd && nd.lesson === 'rank'){
      if(!coachSeen.has('rank-pay')){ const el = hqTileEl('B'); if(el){ showCoachTip({id:'rank-pay', text:TX('coach.tougher-fights-pay-more-elites-and'), anchor:()=> hqTileEl('B')}, el); return; } }
      const me = m.players[1].hq; if(!coachSeen.has('rank-hp') && me.hp < me.maxHp){ const el = hqTileEl('A'); if(el){ showCoachTip({id:'rank-hp', text:TX('coach.the-less-health-your-castle-loses'), anchor:()=> hqTileEl('A')}, el); return; } }
    } } }catch(e){}
  if(!m || m.over || !COACH_MODES.has(m.mode) || m.resolving || coachOpen) return;
  const g = guidedStepActive(m);
  if(g){ const el = g.anchor(); if(el){ showCoachTip(g, el); return; } if(g.action) return; }
  matchNumberOf(m);
  const pl = pitchLessonTip(m);
  if(pl){ const el = pl.anchor(); if(el){ showCoachTip(pl, el); return; } }
  const tl = triggerLessonTip(m);
  if(tl){ const el = tl.anchor(); if(el){ showCoachTip(tl, el); return; } }
  const pg = peekGateTip(m);
  if(pg){ lastPeekUid = null; const el = pg.anchor(); if(el){ showCoachTip(pg, el); return; } }
  if(m.mode==='tutorial' && guidedStepsFor(m).some(st=> !coachSeen.has(st.id) && !st.optional)) return;
  if(m.mode==='tutorial' && m._tipRound === m.round) return;
  const cands = passiveTipCandidates(); if(coachPendingId){ const i = cands.findIndex(t=> t.id === coachPendingId); if(i > 0) cands.unshift(cands.splice(i, 1)[0]); }
  for(const tip of cands){
    if(coachSeen.has(tip.id)) continue;
    const el = tip.anchor(); if(!el) continue;
    m._tipRound = m.round; showCoachTip(tip, el); return;
  }
}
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
function p3SendLook(ch, reply){ try{ if(ch) ch.send({type: 'broadcast', event: 'look', payload: Object.assign({reply: !!reply}, COS.publicLook())}); }catch(e){} }
function visibleFightKeys(){
  const p = loadConquestProgress(); const out = [];
  CONQUEST_MAPS.forEach(map=>{ if(!isMapUnlocked(map, p)) return; map.nodes.forEach((n,i)=>{ if(n.kind!=='tutorial' && isNodeVisible(map, n, i, p)) out.push(map.id+'|'+n.key); }); });
  return out;
}
function bossEmbersHTML(){ return `<div class="wl-embers" aria-hidden="true">${Array.from({length:14}, (_, k)=> `<i style="left:${(k*31 + 5)%100}%; --dx:${((k%5) - 2)*14}px; animation-delay:-${(k*0.55).toFixed(2)}s; animation-duration:${(4.5 + (k*1.3)%3.5).toFixed(1)}s"></i>`).join('')}</div>`; }
function uxgBump(k){ try{ const o = JSON.parse(localStorage.getItem(UXG_KEY) || '{}'); o[k] = (o[k] || 0) + 1; localStorage.setItem(UXG_KEY, JSON.stringify(o)); }catch(e){} }
function loot1Roll(m, events, rnd){
  if(!loot1Eligible(m) || !Array.isArray(events)) return; rnd = rnd || Math.random; const L = m.loot1 || (m.loot1 = {drops: [], gold: 0, shards: 0, paid: false});
  events.forEach(ev=>{ if(L.paid || L.drops.length >= LOOT1.max || !ev || ev.type !== 'death' || ev.side !== 'B' || ev.revives || ev.uid == null || rnd() >= LOOT1.chance) return;
    const d = {uid: String(ev.uid), gold: rnd() < .5 ? 1 : 2, shard: rnd() < LOOT1.shard}; L.drops.push(d); L.gold += d.gold; if(d.shard) L.shards++; });
}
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
function sharpBoard(){ return !!(typeof matchState!=='undefined' && matchState && isSlotMatch(matchState)); }
function settleRestPose(el, n){
  if(!el || !el.isConnected || !hasGsap()) return;
  const parts = [el, el.querySelector('.card-tile')].filter(Boolean);
  if(el.matches('.falling, .burning, .bleeding, .dying, .is-scattering')) return;
  if(parts.some(x=> gsap.isTweening(x)) || el.style.position || el.matches('.is-entering, .is-attacking, .landing-impact, .ready-pulse')){ if((n || 0) < 15) setTimeout(()=> settleRestPose(el, (n || 0) + 1), 120); return; }
  parts.forEach(x=>{ if(x.style.transform || x.style.scale || x.style.translate || x.style.rotate) gsap.set(x, {clearProps:'transform,translate,rotate,scale'}); });
}
function uip1Riser(defId){ try{ const d = getCardDefs()[defId]; return !!d && (uip1Bones(d) || /worm|grub|maggot|mole|larva|burrow|meerkat|skeleton|revenant|ghoul|lich\b/i.test(String(d.animal || '') + ' ' + defId)); }catch(e){ return false; } }
function ironWillVfx(el){ fx7Run(el, 1100, (add, r)=>{ add('rim', '--c:#b4c2d8;', [{opacity:0, transform:'scale(1.06)'}, {opacity:1, transform:'scale(1)', offset:.35}, {opacity:.5, offset:.75}, {opacity:0}], {still:true, ms:950, peak:.85});
  add('sheen', `left:${-r.width*.3}px; width:${r.width*.28}px;`, [{transform:'translateX(0) skewX(-18deg)', opacity:0}, {opacity:.9, offset:.25}, {transform:`translateX(${r.width*1.2}px) skewX(-18deg)`, opacity:0}], {ms:650, delay:80, ease:'ease-in-out'}); }); }
function ui53Plate(t){ if(!t.classList.contains('card-tile')) return; const b = t.closest('.board-card.has-guard'); if(!b) return;
  for(const gp of b.children) if(gp.classList.contains('guard-plates')){ const v = t.style.transform || ''; if(gp.style.transform !== v) gp.style.transform = v; return; } }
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
function w2HazardMark(h){
  if(!h) return '';
  const out = [];
  if(h.hiddenBy != null && tiles1Hidden(h.hiddenBy)) return '';
  if(h.trap > 0) out.push(vis3TrapRingHTML() + `<span class="w2-hazard-mark trap" title="${escapeAttr(EQ_FLOOR_TIP.trap({n: h.trap, once: true}))}">🪤 ${h.trap}</span>`);
  if(h.scorch > 0) out.push(`<span class="w2-hazard-mark scorch" title="${escapeAttr(EQ_FLOOR_TIP.scorch({n: h.scorch, once: true}))}">🔥 ${h.scorch}</span>`);
  return out.join('');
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
function en3Vfx(ev){
  if(!ev || !matchState) return; en3PatchGuardPull();
  if(ev.type === 'boomerangThrow' && ev.miss) en3BoomMissThrow(ev);
  if(ev.type === 'rampart') en3RampartVfx(ev);
  if(ev.type === 'brambleArmor') en3BrambleArmorVfx(ev);
}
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
function vfxcMapNo(){ try{ const m = matchState, mid = m && m.conquestNode && m.conquestNode.mapId; return mid ? (mapNumberOf(mid) | 0) : 0; }catch(e){ return 0; } }
function vfxdScree(el){
  if(!el || !vfx7Draws()) return 0;
  vfx7Later(el, r=>{ const sp = vfx7Speed(), x = r.left + r.width/2, y = r.bottom - 2, z = Math.max(6, r.width*.08);
    for(let i = 0; i < vfxcK(5); i++){ const s = i % 2 ? 1 : -1, dx = s*r.width*(.3 + .1*(i >> 1)); vfxcN('vfxc-chip', x + s*r.width*.1, y, [[0, 0, .5, 0, 0], [dx*.5, -6 - 3*i, 1, 1, s*90], [dx, 14 + 3*i, .8, 0, s*220]], 560/sp, (40 + i*25)/sp, {c:'#8b7f70', w:z, h:z*.8}); }
    vfxcN('vfxd-puff', x, y, [[0, 0, .8, 0], [0, -4, 2.4, .9], [0, -10, 3.4, 0]], 600/sp, 60/sp); });
  return 1;
}
function overlayDelegateChanges(){
  document.getElementById('editorOverlay').addEventListener('change', e=>{
    const i = e.target.getAttribute('data-i');
    if(i===null) return;
    const idx = Number(i);
    if(!editingCard.effects.triggers[idx]) return;
    const key = e.target.getAttribute('data-t');
    const t = editingCard.effects.triggers[idx];
    if(key==='on') t.on = e.target.value;
    if(['times', 'every', 'at'].includes(key)){ if(Number(e.target.value) > 0) t[key] = Number(e.target.value); else delete t[key]; }
    if(/^(musterWho|fitn?-)/.test(key || '')){ const row = e.target.closest('.trigger-row'), now = row && readTriggerRow(row); if(now){ ['who', 'fit'].forEach(k=>{ if(now[k]) t[k] = now[k]; else delete t[k]; }); renderEditor(); } return; }
    if(['whose', 'status'].includes(key)){ if(e.target.value) t[key] = e.target.value; else delete t[key]; }
    if(key==='amount') t.amount = e.target.value===''?undefined:Number(e.target.value);
    if(key==='amtMode') t.amount = e.target.value==='custom' ? undefined : e.target.value;
    if(key==='amount2') t.amount2 = e.target.value===''?undefined:Number(e.target.value);
    if(key==='nameMatch') t.nameMatch = e.target.value;
    if(key==='matchMode') t.matchMode = e.target.value;
    if(key==='count') t.count = Number(e.target.value)||1;
    if(key==='dmgType') t.dmgType = e.target.value;
    if(key==='target') t.target = e.target.value;
    if(key==='defId') t.defId = e.target.value;
    if(key==='grantSkill'){ if(t.skill) delete t[t.skill]; const k = e.target.value, pd = PASSIVE_DEFS.find(p=> p.key === k); if(k){ t.skill = k; t[k] = pd && pd.kind === 'boolean' ? true : 1; } else delete t.skill; renderEditor(); return; }
    if(key==='grantN' && t.skill) t[t.skill] = Math.max(1, Number(e.target.value) || 1);
    if(key==='bramble'){ if(e.target.checked) t.bramble = true; else delete t.bramble; }
    if(key==='withPoison' || key==='withBleed'){ if(e.target.checked) t[key] = true; else delete t[key]; }
  });
}
function applyMyriad(){
  const ids = getMyriadIds();
  ['A','B'].forEach(side=>{ simDecks[side] = {}; ids.forEach(id=> simDecks[side][id]=1); });
  renderSimPools();
}
function forgeDeckIds(scope){
  const set = new Set(), add = d=>{ if(!d) return; Object.entries(d.counts||{}).forEach(([id, n])=>{ if(n > 0) set.add(id); }); if(d.leaderId) set.add(d.leaderId); };
  if(scope === 'main') add(myDecks.find(d=> d.id === mainDeckId) || getActiveDeck()); else (myDecks||[]).forEach(add);
  return set;
}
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
async function forgeFuse(btn, all){
  if(forgeBusy || !forgeSelectedId) return;
  const id = forgeSelectedId, d = getCardDefs()[id], p = fusePreview(id, all ? null : 1);
  if(!d || !p || !p.n){ denyShake(btn); return; }
  forgeBusy = true; btn.disabled = true;
  await sync2ReadBeforeSpend([id]);
  const p2 = fusePreview(id, all ? null : 1); if(!p2 || !p2.n){ forgeBusy = false; btn.disabled = false; renderForge(); return; }
  const v = fuseCopies(id, p2.n);
  let centred = false;
  if(v){ try{ centred = await forgeCentreStage(()=> fuseStageAnimation(v.n), {burst: {kind: 'levelUp', text: TX('ui.fg-fuse-burst', {dust: v.dust})}, hold: 700}); }catch(e){} }
  forgeBusy = false; renderForge();
  if(!v){ return; }
  if(!centred) metaFx('levelUp', '#forgeDetail .card-tile', {text: TX('ui.fg-fuse-burst', {dust: v.dust})});
  showToast(TX('toast.fg-fused', {n: v.n, plural_ies: v.n === 1 ? 'y' : 'ies', name: d.name, dust: v.dust}), 'ok');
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
function expMenuLine(){ try{ const R = BramblewoodRogue, run = expeditionLoad().run;
  if(run && !run.over && expIsV4(run)) return TX('ui.ex4-note', {r: run.round, w: run.wins, max: R.EX.WIN});
  const tw = expTwistInfo(R.dayOf(dungeonDayIndex()).twist); return tw.icon + ' ' + tw.name + ' · ' + expChangesIn(); }catch(e){ return ''; } }
function vlT(k, o){ const s = TX(k, o); try{ return BramblewoodI18n.translate(s) || s; }catch(e){ return s; } }
function villageRoad(){ const nf = homeNextFight(); if(nf){ conquestSelectedMap = nf.map.id; conquestSelectedNodeKey = null; } homeGo('play'); }
function featureUnlockedSafe(k){ try{ return featureUnlocked(k); }catch(e){ return false; } }
function itemCount(id){ return (loadItems().counts[id]||0); }
function raidTicketItemName(){ return TX('ui.raid-ticket-item-name'); }
function raidTicketUseBtnHTML(cls){
  const n = raidTicketsHeld(); if(!n) return '';
  return `<button type="button" class="btn small ${cls || ''}" data-raid-use-ticket>${raidBonusTickets() ? raidBonusTicketIcon() : raidTicketItemIcon()} ${escapeHtml(TX('ui.raid-ticket-use', {n}))}</button>`;
}
function shopRaidTicketStock(){ const day = itemDay(); if(!shopRaidTicketInStockDay(day)) return 0; return shopRaidTicketSoldDay() === day ? 0 : 1; }
function shopRaidTicketSoldOut(){ const day = itemDay(); return shopRaidTicketInStockDay(day) && shopRaidTicketSoldDay() === day; }
function shopRaidTicketDetailHTML(){
  return `<b class="sd-name">${raidTicketItemIcon()} ${escapeHtml(raidTicketItemName())}</b><span class="sd-line">${escapeHtml(TX('ui.raid-ticket-shop-line', {cap: RAID_POINTS_MAX}))}</span><span class="sd-line">${escapeHtml(TX('ui.rename-ticket-you-carry', {n: raidTicketItems(), cap: RAID_TICKET_ITEM_CAP}))}</span><span class="sd-line">${escapeHtml(TX('ui.rw3-rt-stock', {n: shopRaidTicketStock()}))}</span><span class="sd-price">${shelfPriceHTML(RAID_TICKET_ITEM_COST)  }</span>${shopRaidTicketStock() < 1 ? `<span class="sd-why">${escapeHtml(TX(shopRaidTicketSoldOut() ? 'ui.rw3-rt-sold-out-why' : 'ui.rw3-rt-not-today-why'))}</span>` : shopRaidTicketFull() ? `<span class="sd-why">${escapeHtml(TX('ui.rename-ticket-full', {cap: RAID_TICKET_ITEM_CAP}))}</span>` : ''}`;
}
function kitSpent(m){ return kitUsesUsed(m) >= kitUsesMax(m); }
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
function shopKitSold(day){ try{ return localStorage.getItem(SHOP_KIT_KEY) === String(day); }catch(e){ return false; } }
function shelfStatus(p){
  if(packOnSale(p)) return null;
  if(p.id === MYSTERY_PACK_ID && !p.anytime) return {tape:'🧭 Wandering trader', why: (wanderingMerchantToday() && wandererState().found && (wandererState().mystery||0) >= MYSTERY_PER_VISIT) ? `Sold out: ${MYSTERY_PER_VISIT} a visit. The trader comes back another day.` : `Only the wandering trader sells these, ${MYSTERY_PER_VISIT} a visit. Find their barrow on the map.`};
  const sp = packMerchantLocked(p) ? packMerchant(p) : null;
  if(sp) return {tape:`${sp.icon} ${sp.name}`, why:`Arrives with the ${sp.name}, further along the Conquest map.`};
  return {tape:'Coming soon', why:'Not on sale yet.'};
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
function isBaseCardDef(d){ return !!(d && !d.token && !d.hero && cardBaseLevel(d) === 0); }
function packPressClose(){ const ov = document.getElementById('packOpenOverlay'); if(ov && !ov.querySelector('#poStrip')){ ov.hidden = true; ov.innerHTML = ''; document.documentElement.classList.remove('po2-open'); } }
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
function res4TrailRead(){ try{ const v = JSON.parse(localStorage.getItem(RES4_TRAIL_KEY) || 'null'); return v && v.v === 1 ? v : null; }catch(e){ return null; } }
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
function socialBuckets(){
  const me = cloudUserId, out = {friends:[], incoming:[], outgoing:[], blocked:[]};
  Social.rows.forEach(r=>{
    const otherId = r.requester_id===me ? r.addressee_id : r.requester_id;
    const p = Registry.users._cache.get(otherId) || {id:otherId, display_name:'Player'};
    const item = {row:r, other:p};
    if(r.status==='accepted') out.friends.push(item);
    else if(r.status==='blocked' && r.requester_id===me) out.blocked.push(item);
    else if(r.status==='pending') (r.addressee_id===me ? out.incoming : out.outgoing).push(item);
  });
  out.friends.sort((a,b)=> (Social.online.has(b.other.id)-Social.online.has(a.other.id)) || String(a.other.display_name).localeCompare(String(b.other.display_name)));
  return out;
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
function triggerEntranceAnimation(instant){
  if(entranceStarted) return; entranceStarted = true;
  const splashEl = document.getElementById('splashScreen');
  if(instant===true && splashEl){ splashEl.hidden = true; }
  const splash = instant===true ? null : splashEl;
  try{ sessionStorage.setItem('bramblewood_seen_splash', '1'); }catch(e){}
  let watchdogFired = false;
  const watchdog = setTimeout(()=>{
    if(splash && !splash.hidden){
      watchdogFired = true;
      console.error('[Bramblewood] entrance watchdog: splash was still visible 4s after Enter the Grove was clicked — forcing it away.');
      splash.hidden = true; splash.classList.remove('leaving');
      try{ if(typeof currentTab==='undefined' || !currentTab) switchTab('home'); }catch(e2){ console.error('[Bramblewood] watchdog fallback switchTab(home) also failed:', e2); }
    }
  }, 4000);
  function clearWatchdog(){ clearTimeout(watchdog); }
  try{
    try{ healTutorial2Flag(); }catch(eHeal){}
    const needsFactionPick =!loadTutorialDone() && !loadFactionChoice() && !loadResumeSnapshot();
    const needsTutorialResume = !loadTutorialDone() && !!loadFactionChoice() && !loadResumeSnapshot();
    function enterTutorialFlow(){ try{ if(matchState) return; if(needsFactionPick && !loadFactionChoice()) showFactionScreen(); else if(needsTutorialResume) beginTutorialStage(loadTutorialStage()); }catch(eTut){ console.error('[Bramblewood] enterTutorialFlow failed, falling back to Home:', eTut); try{ switchTab('home'); }catch(eHome){} } }
    if((needsFactionPick || needsTutorialResume) && ui12CloudLoading()){
      const inner = enterTutorialFlow;
      enterTutorialFlow = ()=> ui12WhenCloudSettles(()=>{ try{ healTutorial2Flag(); }catch(e){} if(loadTutorialDone() || matchState) { try{ if(!matchState) switchTab('home'); }catch(e){} return; }
        const fp = !loadFactionChoice() && !loadResumeSnapshot(), tr = !!loadFactionChoice() && !loadResumeSnapshot();
        try{ if(fp) showFactionScreen(); else if(tr) beginTutorialStage(loadTutorialStage()); }catch(e){ inner(); } });
    }
    if(!splash){ if(needsFactionPick || needsTutorialResume) enterTutorialFlow(); else if(!tryResumeAbandonedMatch()){ switchTab('home'); maybeRemindSignIn(); } clearWatchdog(); return; }
    switchTab('home');
    splash.classList.add('leaving');
    setTimeout(()=>{
      try{
        splash.hidden = true; splash.classList.remove('leaving');
        enterTutorialFlow();
        if(!needsFactionPick && !needsTutorialResume && !tryResumeAbandonedMatch()) maybeRemindSignIn();
      }catch(eInner){
        console.error('[Bramblewood] entrance animation callback failed:', eInner);
        splash.hidden = true; splash.classList.remove('leaving');
      }finally{
        clearWatchdog();
      }
    }, 2100);
  }catch(eOuter){
    console.error('[Bramblewood] triggerEntranceAnimation failed, forcing entry anyway:', eOuter);
    if(splash){ splash.hidden = true; splash.classList.remove('leaving'); }
    clearWatchdog();
    try{ switchTab('home'); }catch(eRetry){ console.error('[Bramblewood] fallback switchTab(home) also failed:', eRetry); }
  }
}
function loadAtmosphere(){ try{ return localStorage.getItem(ATMO_KEY) || 'live'; }catch(e){ return 'live'; } }
function mountMapShader(host, mapId){
  if(!host || !shadersEnabled()) return null;
  const kind = ShaderM.MAP_KIND[mapId]; if(kind == null) return null;
  const rain = (typeof loadAtmosphere==='function' && loadAtmosphere()==='rain') || (worldRaining() && mapIsOutdoors(mapId));
  try{ fxHook('mapRain', host, rain, mapId); }catch(e){}
  const key = mapId + ':' + (rain ? 11 : kind);
  if(conquestMapLayer && conquestMapLayer.key===key && ShaderM.reattach && ShaderM.reattach(conquestMapLayer.layer, host, true)){
    host.querySelectorAll(':scope > canvas.bw-shader-map').forEach(c=>{ if(c !== conquestMapLayer.layer.cv) c.remove(); });
    return conquestMapLayer.layer;
  }
  host.querySelectorAll(':scope > canvas.bw-shader-map').forEach(c=> c.remove());
  const layer = ShaderM.mount(host, {preset:'map', kind: rain ? 11 : kind, prepend: true, className: 'bw-shader-map'});
  conquestMapLayer = layer ? {key, layer} : null;
  return layer;
}
function caveScreenOff(){ document.body.classList.remove('cave-screen'); const o = document.getElementById('caveScreenDark'); if(o) o.remove(); }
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
function rankMerge(a, b){
  const A = rankParse(a), B = rankParse(b), n = st=> !st ? -1 : (st.games | 0) + (st.pts != null ? 9 : st.placement.games.length);
  if(A.srv !== B.srv) return JSON.stringify(A.srv ? A : B);
  RANK_KINDS.forEach(k=>{ const x = A[k], y = B[k]; if(y && (!x || y.season > x.season || y.season === x.season && n(y) > n(x))){ A[k] = y; if(B.last[k]) A.last[k] = B.last[k]; } });
  return JSON.stringify(A);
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