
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
function ritualShapeHTML(corners, opts){ opts = opts || {}; const n = corners.length, W = opts.w || 120, H = opts.h || 104, cx = W / 2, R = opts.r || Math.min(W, H) * 0.36, cy = n === 3 ? H * 0.58 : H / 2;
  const pts = corners.map((_, i)=>{ const t = -Math.PI / 2 + i * 2 * Math.PI / Math.max(1, n); return [cx + (n === 2 ? (i ? 1 : -1) * R : R * Math.cos(t)), n === 2 ? cy : cy + R * Math.sin(t)]; });
  const shape = n >= 3 ? `<polygon points="${pts.map(p=> p.map(x=> x.toFixed(1)).join(',')).join(' ')}"/>` : n === 2 ? `<line x1="${pts[0][0]}" y1="${cy}" x2="${pts[1][0]}" y2="${cy}"/>` : '';
  return `<span class="ritual-shape${opts.cls ? ' ' + opts.cls : ''}" style="width:${W}px; height:${H}px" role="group" aria-label="${escapeAttr(opts.label || 'Ritual')}"><svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${shape}</svg>${corners.map((c, i)=> `<span class="rs-pt" style="left:${pts[i][0].toFixed(1)}px; top:${pts[i][1].toFixed(1)}px">${c.html}</span>`).join('')}</span>`; }
function eng23CrepHead(v){ const [da, dh, na, nh] = eng23CrepVals(v);
  if(da === 0 && dh === 0 && na === 0 && nh === 1) return 'Crepuscular'; if(da === na && dh === nh) return `Crepuscular +${da}/+${dh}`;
  return TX('ui.eng23-crep-head', {day: `+${da}/+${dh}`, night: `+${na}/+${nh}`}); }
function en6SeasonName(k){ return TX('ui.en6-season-' + (EN6_SEASONS_APP.includes(k) ? k : 'winter')); }
function eng27UnfortifyParts(v){ const out = {}; if(v === true) return {vulnerable: 1}; if(!v) return out;
  if(typeof v === 'object'){ ['vulnerable', 'health'].forEach(k=>{ const n = Math.abs(Math.round(Number(v[k])||0)); if(n > 0) out[k] = n; }); return out; }
  String(v).split(/[,;&]/).forEach(x=>{ const t = x.trim().toLowerCase(); if(!t) return; const m = /([+-]?\d+)/.exec(t), n = m ? Math.abs(Number(m[1])) : 1;
    const k = /health|hp/.test(t) ? 'health' : /vulnerab/.test(t) ? 'vulnerable' : null; if(k && n > 0) out[k] = (out[k]||0) + n; }); return out; }
function s3bAttuneHead(p, e){ const a = s3bAttune(null, e); return `${TX('ui.skn-attunement-' + a.el)} ${a.n}`; }
function roadRarityStep(r){ r = r || 'common'; const i = ROAD_RARITY_STEPS.indexOf(ROAD_RARITY_ALIAS[r] || r); return i < 0 ? 0 : i; }
function roadRarityOk(rarity, n, kind, mapId){ const cap = roadRarityCap(n, kind, mapId); return !cap || roadRarityStep(rarity) <= roadRarityStep(cap); }
function cardBackingKind(d){
  if(typeof d === 'string'){ try{ d = getCardDefs()[d] || null; }catch(e){ d = null; } }
  if(!d) return 'unit';
  if(d.isCastle || (d.archetypes||[]).includes('Castle')) return 'castle';
  if(d.field) return 'field';
  try{ if(isStructure(d)) return 'structure'; }catch(e){}
  return 'unit';
}
function kwGlossOf(key){
  if(_kwG.has(key)) return _kwG.get(key);
  const kw = keywordRegistry().list.find(x=> x.key === key); let g = null;
  if(kw && kw.gloss) g = {name: kw.gloss.name, c: kw.gloss.c || kw.c, text: kw.gloss.text};
  else if(kw && key.indexOf('res:') === 0 && KW_RES_TIP[key.slice(4)]) g = {name: key.slice(4), c: kw.c, text: TX(KW_RES_TIP[key.slice(4)])};
  _kwG.set(key, g); return g;
}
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
function noteMapEnteredForReveal(mapId){ let n = null; try{ const em = typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS.find(x=> x.id === mapId) : null; if(!(em && em.endless && !em.sub)) n = mapNumberOf(mapId); }catch(e){} if(n == null) return;
  const st = skillRevealState(); if(n > st.maxMap) st.maxMap = n;
  try{ const mp = CONQUEST_MAPS.find(x=> x.id === mapId); if(DARK_MAPS.has(mapId) || (mp && subMapIsDark(mp))) Object.keys(SKILL_REVEAL_MAP).forEach(k=>{ if(SKILL_REVEAL_MAP[k].darkMap && !st.keys.includes(k)) st.keys.push(k); }); }catch(e){}
  st.fresh = (st.fresh || []).filter(x=> !x.seen);
  Object.keys(SKILL_REVEAL).forEach(k=>{ if(SKILL_REVEAL[k] <= n && !st.keys.includes(k)){ st.keys.push(k); if(!SKILL_NEW_SKIP.has(k) && !st.fresh.some(x=> x.k === k)) st.fresh.push({k, seen:false}); } }); skillRevealSave(st); }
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
function skillQChipHTML(){ return `<span class="skill-q" title="${escapeAttr(SKILL_Q_TIP)}" aria-label="${escapeAttr(SKILL_Q_TIP)}">?</span>`; }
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
function cheat2Build(){ try{ return (typeof BUILD_ID !== 'undefined' && !String(BUILD_ID).startsWith('__')) ? BUILD_ID : 'dev'; }catch(e){ return 'dev'; } }
function invalidateCardDefs(){ _cardDefsCache = null; }
function ui23CardTagsHTML(seenNew, got, cls){ return (seenNew ? `<span class="${cls}" aria-hidden="true">${escapeHtml(TX('results.new'))}</span>` : '') + (got ? `<span class="${cls} ui23-get${seenNew ? ' ui23-late' : ''}" aria-hidden="true">${escapeHtml(TX('ui.ui23-get'))}</span>` : ''); }
function rw3MapOf(id){ return rw3Keys().find(k=> rw3List(k).includes(id)) || ''; }
function codexSmithSection(){ return {key:'smith', order:[9991,0,0,''], label:TX('ui.cx-sec-smith'), tip:TX('ui.cx-sec-smith-tip')}; }
function codexSeparateStored(){ try{ const v = localStorage.getItem('bramblewood_codex_separate'); return v == null ? null : v === '1'; }catch(e){ return null; } }
function phylaUnlocked(){
  if(adminModeEnabled) return true;
  try{ const sp = FEATURE_SPOTS.find(x=> x.key==='codex'), n = sp ? mapNumberOf(sp.map) : null; return n != null && playerMapReach() >= n + 5; }catch(e){ return false; }
}
function cardPowerScore(d){
  const e = d.effects || {};
  const skills = Object.keys(e).filter(k=> k!=='triggers' && e[k]).length + (Array.isArray(e.triggers) ? e.triggers.length : 0);
  return (Number(d.attack)||0) + (Number(d.health)||0)/3 + skills*1.5 - (Number(d.wait)||0)*0.5;
}
function antiqueCheck(d, defs){
  const hof = d.hallOfFame || {};
  if(!hof.improvement || !String(hof.improvement).trim()) return {ok:false, reason:'Antique needs an "improvement" note describing what was improved.'};
  if(maxCopiesForRarity(d.rarity) > 1) return {ok:false, reason:'Antique must use a 1-copy rarity (Unique/Legendary/Mythic/Ancient) so it can’t be stacked.'};
  const peers = Object.values(defs).filter(x=> x.id!==d.id && !x.test && !x.token && !isHofVariant(x) && (x.cost||0)===(d.cost||0)).map(cardPowerScore).sort((a,b)=>a-b);
  if(peers.length){
    const median = peers[Math.floor(peers.length/2)];
    const p = cardPowerScore(d);
    if(p > median) return {ok:false, reason:`Too strong for an Antique (power ${p.toFixed(1)} vs median ${median.toFixed(1)} at cost ${d.cost||0}). Antiques err on the lousy side.`};
  }
  return {ok:true};
}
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
function lvl11LaterRows(d){ const b = (typeof copyBaseDef === 'function' && copyBaseDef(d.derivedFrom || d.id)) || d, ls = (b && b.levelSkills) || d.levelSkills; if(!ls) return [];
  const L = Number.isFinite(Number(d.level)) ? Number(d.level) : cardBaseLevel(b); return ui18CardSkillKeys({levelSkills: ls}).filter(x=> x.lvl > L); }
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
function cardKindChipHTML(d){ const k = cardKindOf(d); return `<span class="cd-chip cd-kind kind-${k}" title="${escapeAttr(cardKindTip(k))}">${CARD_KIND_ICON[k]} ${escapeHtml(cardKindLabel(k))}</span>`; }
function codexStatsHTML(defs){
  const list = Object.values(defs);
  const n = list.length || 1;
  if(!codexStatsOpen) return codexStatsBoxHTML(n, '');
  const mechArchCounts = {};
  list.forEach(d=>{ const label = MECH_LINE_LABEL[inferMechanicLine(d)] || 'None'; mechArchCounts[label] = (mechArchCounts[label]||0)+1; });
  const animalCounts = {};
  list.forEach(d=>{
    const match = archetypesOf(d).find(t=>ANIMAL_TYPE_ARCHETYPES.includes(t));
    const label = match || 'None (no broad animal type)';
    animalCounts[label] = (animalCounts[label]||0)+1;
  });
  const geoCounts = {};
  list.forEach(d=>{
    const match = archetypesOf(d).find(t=>GEO_TYPE_ARCHETYPES.includes(t));
    const label = match || 'None (no geographical type)';
    geoCounts[label] = (geoCounts[label]||0)+1;
  });
  const waitCounts = {};
  list.forEach(d=>{ const w = d.wait||0; const label = w>=4 ? '4+' : String(w); waitCounts[label]=(waitCounts[label]||0)+1; });
  const atkBucket = v=> v<=2?'0–2' : v<=5?'3–5' : v<=8?'6–8' : v<=12?'9–12' : '13+';
  const atkCounts = {}; list.forEach(d=>{ const b=atkBucket(d.attack||0); atkCounts[b]=(atkCounts[b]||0)+1; });
  const costCounts = {}; list.forEach(d=>{ const c=d.cost||0; const label = c>=5?'5+':String(c); costCounts[label]=(costCounts[label]||0)+1; });
  const goldBucket = v=> v<=0?'0 (none)' : v<=2?'1–2' : v<=5?'3–5' : '6+';
  const goldCounts = {}; list.forEach(d=>{ const g=(d.effects&&d.effects.bounty)||0; const b=goldBucket(g); goldCounts[b]=(goldCounts[b]||0)+1; });
  const ratioBucket = v=> v<0.25?'<0.25' : v<0.5?'0.25–0.5' : v<1?'0.5–1' : v<1.5?'1–1.5' : '1.5+';
  const ratioCounts = {}; list.forEach(d=>{ const r=(d.attack||0)/Math.max(1,d.health||1); const b=ratioBucket(r); ratioCounts[b]=(ratioCounts[b]||0)+1; });
  const skillCounts = {};
  list.forEach(d=>{
    const eff = d.effects||{};
    SKILL_DEFS.forEach(s=>{
      const v = s.get(eff);
      const has = Array.isArray(v) ? v.length>0 : (v!==undefined && v!==null && v!==false && v!=='');
      if(has) skillCounts[s.label] = (skillCounts[s.label]||0)+1;
    });
    if(Array.isArray(eff.triggers) && eff.triggers.length) skillCounts['Custom Trigger(s)'] = (skillCounts['Custom Trigger(s)']||0)+1;
  });
  const skillEntries = Object.entries(skillCounts).sort((a,b)=>b[1]-a[1]);
  const topSkills = {}; let otherTotal=0;
  skillEntries.forEach(([k,v],i)=>{ if(i<11) topSkills[k]=v; else otherTotal+=v; });
  if(otherTotal>0) topSkills['Other (long tail)'] = otherTotal;
  const rarityCounts = {}; list.forEach(d=>{ const r = (RARITY_DEFS.find(x=> x.key===(d.rarity||'common'))||{label:d.rarity||'Common'}).label; rarityCounts[r]=(rarityCounts[r]||0)+1; });
  const hpBucket = v=> v<=3?'1–3' : v<=6?'4–6' : v<=10?'7–10' : v<=20?'11–20' : '21+';
  const hpCounts = {}; list.forEach(d=>{ const b=hpBucket(d.health||0); hpCounts[b]=(hpCounts[b]||0)+1; });
  const PEOPLE_LABEL = {legion:'Rivergate Legion', tribes:'Sunfeathers', road:'Road-folk', beast:'Beasts', hive:'The Hive', deep:'The Deep', folk:'Woodland folk'};
  const peopleCounts = {}; list.forEach(d=>{ const ps = [...peopleOfCard(d)]; const label = PEOPLE_LABEL[ps[0]] || 'Woodland folk'; peopleCounts[label]=(peopleCounts[label]||0)+1; });
  const SOURCE_LABEL = {base:'Starter / base', map:'Conquest maps', pack:'Card packs', event:'Events', unsorted:'Not obtainable yet'};
  const sourceCounts = {}; list.forEach(d=>{ const k = (cardSourceOf(d)||{}).kind || 'unsorted'; const label = SOURCE_LABEL[k] || k; sourceCounts[label]=(sourceCounts[label]||0)+1; });
  const CHARTS = [
    ['rarity','Rarity', rarityCounts], ['people','People', peopleCounts], ['source','Where to get them', sourceCounts],
    ['attack','Attack', atkCounts], ['health','Health', hpCounts], ['cost','Cost', costCounts], ['wait','Wait Time', waitCounts],
    ['ratio','Attack / Health Ratio', ratioCounts], ['skills','Skills / Passive Abilities', topSkills],
    ['animal','Type — Animal (broad classes)', animalCounts], ['geo','Type — Geographical', geoCounts],
    ['arch','Archetype (Ecclesia / Scrapper / Devilry)', mechArchCounts], ['bounty','Lumber Given (Reward) on Kill', goldCounts],
  ];
  const avg = k=> (list.reduce((t,d)=> t + (d[k]||0), 0) / n).toFixed(1);
  const pctOf = f=> Math.round(list.filter(f).length / n * 100) + '%';
  const facts = [['Cards', list.length], ['Avg attack', avg('attack')], ['Avg health', avg('health')], ['Avg cost', avg('cost')],
    ['Flying', pctOf(d=> (d.effects||{}).flying)], ['With abilities', pctOf(d=> Object.keys(d.effects||{}).some(k=> k!=='triggers') || ((d.effects||{}).triggers||[]).length)],
    ['Unlocked by you', pctOf(d=> !d.locked && !isCardHiddenForPlayer(d))]];
  const pick = CHARTS.find(c=> c[0]===codexStatsChart) || CHARTS[0];
  return codexStatsBoxHTML(n, `<div class="cx-facts">${facts.map(([k,v])=> `<div class="cx-fact"><b>${v}</b><span>${k}</span></div>`).join('')}</div>
      <label class="cx-chart-pick">Chart <select onchange="setCodexStatsChart(this.value)" aria-label="Choose a chart">${CHARTS.map(c=> `<option value="${c[0]}" ${c===pick?'selected':''}>${escapeHtml(c[1])}</option>`).join('')}</select></label>
      <div class="pie-one">${svgPieChart(pick[1], pick[2])}</div>`);
}
function codexKindCounts(ids, defs, brambles){
  const out = {creature:0, structure:0, spell:0, equipment:0, bramble: brambles | 0};
  (ids || []).forEach(id=>{ const k = codexCardKind(defs[id]); out[k] = (out[k] || 0) + 1; });
  return out;
}
function ui18MysteryCount(){ try{ if(adminModeEnabled) return 0; const defs = getCardDefs(), seen = ui18SeenSkillKeys(); let n = 0;
  Object.keys(defs).forEach(id=>{ const d = defs[id]; if(!d || d.test || d.token || easterEggMasked(d)) return; if(ui18CardHasMystery(d, seen)) n++; }); return n; }catch(e){ return 0; } }
function codexSkillName(key){ const p = skillDefOf(key); return (p && p.label) || key; }
function skillFamilies(){
  if(skillFamMemo) return skillFamMemo;
  const all = PASSIVE_DEFS.concat(SKILL_DEFS.filter(s=> !PASSIVE_DEFS.some(p=> p.key === s.key))), byKey = new Map(), byLabel = new Map(), fam = new Map();
  const B = typeof BramblewoodBudget !== 'undefined' ? BramblewoodBudget : {}, shotFams = [B.ARROW_FAMILY, B.BOLT_FAMILY, B.POWDER_FAMILY  ];
  all.forEach(p=>{ if(!p || !p.key) return;
    const base = /^(.+?)(Grant|When|Count|Hp|N|Who)$/.exec(p.key), lab = skillBareLabel(p.label);
    let id = base && all.some(x=> x.key === base[1]) ? base[1] : (lab && byLabel.has(lab) ? byLabel.get(lab) : p.key);
    if(byKey.has(id)) id = byKey.get(id);
    const shotFam = shotFams.find(f=> f && f.includes(p.key)); if(shotFam) id = shotFam[0];
    byKey.set(p.key, id); if(lab && !byLabel.has(lab)) byLabel.set(lab, id);
    if(!fam.has(id)) fam.set(id, []); fam.get(id).push(p.key); });
  skillFamMemo = {byKey, fam}; return skillFamMemo;
}
function skillPickerChipsHTML(list, on){
  return `<div class="cx-skill-groups"><b>${escapeHtml(TX('ui.tx-skill-groups'))}</b><small>${escapeHtml(TX('ui.tx-skill-groups-hint'))}</small></div>`
    + `<div class="cx-skill-chips is-groups">${(ui18MysteryCount() || on.has(UI18_MYSTERY)) ? `<button type="button" class="chip cx-sk-chip is-group is-mystery" data-cxskill="${UI18_MYSTERY}" aria-pressed="${on.has(UI18_MYSTERY)}" title="${escapeAttr(TX('ui.codex-skill-mystery-tip'))}">? ${escapeHtml(TX('ui.codex-skill-mystery'))}</button>` : ''}${SKILL_AGGREGATES.map(a=> `<button type="button" class="chip cx-sk-chip is-group" data-cxskill="agg:${a.id}" aria-pressed="${on.has('agg:' + a.id)}">${a.icon} ${escapeHtml(a.label())}</button>`).join('')}</div>`
    + (list.length ? `<div class="cx-skill-chips">${list.map(s=> `<button type="button" class="chip cx-sk-chip" data-cxskill="${escapeAttr(s.key)}" aria-pressed="${on.has(s.key)}">${s.icon} ${s.key === 'fireBolt'   ? escapeHtml(s.name) : skillNameHTML(s.key, s.name)}</button>`).join('')}</div>` : `<p class="cx-skill-none">${escapeHtml(TX('ui.codex-skill-none'))}</p>`);
}
function albumLayout(){
  const host = document.getElementById('codexBody'), w = (host && host.clientWidth) || window.innerWidth || 1200;
  return w >= 960 ? {pages:2, cols:4, rows:4, key:'2x16'} : {pages:1, cols:4, rows:4, key:'1x16'};
}
function hallOfFameTabHTML(){
  const defs = getCardDefs();
  const every = Object.values(defs).filter(d=> isHofVariant(d) && d.hallOfFame.variant === 'antique' && (adminModeEnabled || !isCardHiddenForPlayer(d)));
  const list = every.filter(d=> adminModeEnabled || !d.hallOfFame.draft).reverse();
  const entry = d=>{
    const base = defs[d.hallOfFame.baseId], chk = antiqueCheck(d, defs);
    return `<div class="hof-entry">
      <div class="hof-tile">${cardTileHTML(d, {extraClass: 'hof-antique', inPlay: true})}<span class="hof-ribbon hof-ribbon-antique">🏺 Antique</span></div>
      <div class="hof-meta">
        ${base ? `<div>Revived from <b>${escapeHtml(base.name)}</b></div>` : ''}
        ${d.hallOfFame.improvement ? `<div class="hof-improve">⬆ ${escapeHtml(d.hallOfFame.improvement)}</div>` : ''}
        ${d.hallOfFame.draft ? `<div class="hof-draft">Draft — not live yet</div>` : ''}
        ${adminModeEnabled && !chk.ok ? `<div class="hof-warn">⚠ ${escapeHtml(chk.reason)}</div>` : ''}
      </div></div>`;
  };
  const slot = `<div class="hof-slot" aria-hidden="true">?</div>`, waiting = Math.max(3, every.length - list.length);
  return `<div class="panel hof-panel"><div class="hof-first">${list[0] ? entry(list[0]) : `<div class="hof-slot is-big" role="img" aria-label="${escapeAttr(TX('ui.codex2-hof-soon'))}">🏺</div>`}<p class="hof-soon">${escapeHtml(TX('ui.codex2-hof-soon'))}</p></div>
    <div class="hof-grid">${list.slice(1).map(entry).join('') + slot.repeat(waiting)}</div></div>`;
}
function rarityTierClass(key){
  const idx = RARITY_TIER_BANDS.indexOf(key||'common');
  const i = idx<0 ? 1 : idx;
  if(i<=1) return 'rarity-tier-low';
  if(i===2) return 'rarity-tier-uncommon';
  if(i<=6) return 'rarity-tier-mid';
  if(i<=10) return 'rarity-tier-high';
  return 'rarity-tier-top';
}
function pipsHTML(glyph, n, kind){
  n = Math.max(0, n|0);
  if(n > 4) return `<span class="pips pips-${kind} is-num${kind === 'wait' ? '' : ' is-res-num'}" data-n="${n}" aria-label="${n}"><i>${glyph}</i><b>${n}</b></span>`;
  return `<span class="pips pips-${kind}${n>=3 ? ' can-num' : ''}" data-n="${n}" aria-label="${n}">${Array.from({length:n}, ()=> `<i>${glyph}</i>`).join('')}</span>`;
}
function cp1Sig(m, rows, pid){ try{ const eng = m.engine; if(!eng || !eng.pipProgress) return ''; let o = '';
  [].concat(rows.left, rows.center, rows.right).forEach(c=>{ if(c && c.hp > 0 && c.defId) o += eng.pipProgress(m.players, pid, c).map(r=> r.left).join(',') + ';'; }); return o.replace(/[;,]/g, '') ? o : ''; }catch(e){ return ''; } }
function genUUID(){
  if(window.crypto && crypto.randomUUID) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, ch=>{
    const r = Math.random()*16|0, v = ch==='x'?r:(r&0x3|0x8);
    return v.toString(16);
  });
}
function cardStatsTrim(r){ const a = (Array.isArray(r) ? r : []).map(x=> Math.max(0, Math.round(Number(x)) || 0)); let n = a.length; while(n && !a[n-1]) n--; return a.slice(0, n); }
function card2View(defId, opts){
  const d0 = getCardDefs()[defId];
  if(opts.unit){ const d = d0; return d && {kind:'unit', d, id: d.derivedFrom || defId, level: d.level != null ? Number(d.level) : cardBaseLevel(d)}; }
  if(!d0) return null;
  if(opts.shownLevel != null && isFinite(opts.shownLevel)) return {kind:'enemy', d: defAtShownLevel(defId, opts.shownLevel), id: defId, level: Number(opts.shownLevel)};
  if(!opts.codex && !opts.generic){
    try{ if(copyModelOn()) copyModelSync(defId); }catch(e){}
    const a = (myCardCopies[defId] || []).filter(Boolean), c = (opts.copy && a.find(x=> x.uid === opts.copy)) || a[bestCopyIdx(defId)];
    if(c){ const level = copyLevel(defId, c), gem = socketGemOfCopy(defId, c); return {kind:'copy', d: copyDefAt(defId, level, gem) || d0, id: defId, level, gem, copy: c}; }
  }
  const b = copyBaseDef(defId); if(!b) return {kind:'card', d: d0, id: defId};
  const hi = card2MaxLevel(defId), lo = Math.min(cardBaseLevel(b), hi), pick = opts.level != null ? opts.level : codexLevelMode() === 'best' ? hi : lo, level = Math.max(lo, Math.min(hi, pick));
  return {kind:'card', d: Object.assign({}, defAtShownLevel(defId, level), {locked: d0.locked}), id: defId, level, lo, hi};
}
function rawCardDef(id){ return JSON.parse(JSON.stringify(liveCards[id] || CARD_DEFS_BASELINE[id] || null)); }
function nodeRewardCardIds(mapId, nodeKey){
  const defs = getCardDefs();
  return Object.keys(defs).filter(id=>{ const s = cardSourceOf(defs[id]); return s.kind==='map' && s.id===mapId && s.node===nodeKey && !isUnattainable(defs[id]) && !isEquipmentDef(defs[id]) && !isEasterEgg(defs[id]); });
}
function ceNavSet(ids, from){ const list = [...new Set((ids || []).filter(Boolean))]; ceNav = list.length > 1 ? {ids: list, from, visited: new Set(), base: null, armed: null} : null; }
function liveFirstSeat(round){ return round % 2 === 0 ? 1 : 2; }
function mechLineOnEitherBoard(m, line){
  if(!m || !m.players) return false;
  const defs = getCardDefs();
  for(const pid of [1,2]){
    const pl = m.players[pid]; if(!pl || !pl.row) continue;
    if((pl[line]||0) > 0) return true;
    const cards = [...pl.row.left, ...pl.row.center, ...pl.row.right];
    for(const c of cards){
      const def = defs[c.defId]; if(!def) continue;
      if(inferMechanicLine(def)===line) return true;
    }
  }
  return false;
}
async function trimMatchHistory(){
  if(!sbClient || !cloudUserId) return;
  try{
    const { data } = await sbClient.from('match_history').select('id').eq('profile_id', cloudUserId).order('played_at', {ascending:false});
    if(!data || data.length<=30) return;
    const staleIds = data.slice(30).map(r=>r.id);
    if(staleIds.length) await sbClient.from('match_history').delete().in('id', staleIds);
  }catch(e){   }
}
async function loadMatchHistory(){
  if(!sbClient || !isSignedIn()){ matchHistoryList = []; return; }
  try{
    const { data, error } = await sbClient.from('match_history').select('*').eq('profile_id', cloudUserId).order('played_at', {ascending:false}).limit(30);
    if(error) throw error;
    matchHistoryList = data || []; matchHistoryError = false;
  }catch(e){ matchHistoryList = []; matchHistoryError = true; }
  if(currentTab==='profile') renderProfile();
}
function mapleLeafIconHTML(){
  return `<svg class="coin-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c.6 2 1.8 3.4 3.4 4.2-.4 1-.3 1.9.3 2.6 1-0.1 1.9-.5 2.6-1.2-.2 1.7-1.1 3-2.6 3.7.8.5 1.8.7 2.8.6-1 1.3-2.5 2-4.1 1.9.3 1 .2 2-.3 2.9L12 22l-2.1-5.3c-.5-.9-.6-1.9-.3-2.9-1.6.1-3.1-.6-4.1-1.9 1 .1 2-.1 2.8-.6-1.5-.7-2.4-2-2.6-3.7.7.7 1.6 1.1 2.6 1.2.6-.7.7-1.6.3-2.6C10.2 5.4 11.4 4 12 2Z" fill="#c4501f" stroke="#7a2e10" stroke-width="0.6" stroke-linejoin="round"/></svg>`;
}
function newAchievementsChipHTML(m){
  try{
    if(!m || !m.over) return '';
    if(m.mode==='tutorial') return '';
    if(!m.newAchv){
      let seen; try{ seen = new Set(JSON.parse(localStorage.getItem(ACHV_ANNOUNCED_KEY) || '[]')); }catch(e){ seen = new Set(); }
      const ctx = achievementContext();
      const ready = ACHIEVEMENT_DEFS.filter(d=> achievementStatus(d, ctx).claimable);
      m.newAchv = ready.filter(d=> !seen.has(d.id));
      ready.forEach(d=> seen.add(d.id)); try{ localStorage.setItem(ACHV_ANNOUNCED_KEY, JSON.stringify([...seen])); }catch(e){}
    }
    if(!m.newAchv.length) return '';
    const names = m.newAchv.slice(0, 2).map(d=> (d.icon ? d.icon + " " : "") + escapeHtml(d.title || d.id)).join(', ') + (m.newAchv.length > 2 ? ` +${m.newAchv.length - 2}` : '');
    return `<div class="winloss-achv" role="status"><span class="wa-ico">🏆</span><span><b>${m.newAchv.length === 1 ? _t('New achievement') : _t('New achievements')}</b> ${names}</span></div>`;
  }catch(e){ return ''; }
}
function cloudSyncSettled(){ return !!cloudUserId && cloudSyncSettledUid === cloudUserId; }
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
async function gsiSha256Hex(text){ const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)); return [...new Uint8Array(buf)].map(b=> b.toString(16).padStart(2, '0')).join(''); }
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
function canAffordPrestige(defId){
  const tier = nextPrestigeTier(defId);
  if(!tier) return false;
  return myCurrencies.dust>=tier.cost.dust && myCurrencies.gold>=tier.cost.gold;
}
function loadCardCopies(){
  try{ const raw = localStorage.getItem('bramblewood_arena_card_copies'); if(raw){ const obj = JSON.parse(raw); if(obj && typeof obj==='object') return obj; } }catch(e){}
  return {};
}
function canDisenchantCard(d){ if(!d || d.token || d.hero || d.cardType === 'materia') return false; const r = d.rarity || 'common'; return !(cardSourceOf(d).kind === 'base' || isFactionPoolDef(d)   || r === 'starter' || r === 'quest' || r === 'questunique' || isEventCard(d) || (d.source && d.source.kind === 'quest')); }
function levelCostTierMult(defId){ return LEVEL_COST_MULT[cardRarityTier(forgeBaseDef(defId))] || 1; }
function canLimitBreakDef(d){ return !!(d && !d.token && !d.hero && !d.test && d.cardType !== 'materia' && cardMaxLevel(d) === 10 && !isBaseLevelCapped(d)); }
function fuseCastleDuplicates(id){
  const n = castleDupsOf(id); if(!n) return null;
  const road = castleRoadCost(id), v = {n, blossoms: Math.round(road.blossoms/8)*n, dust: Math.round(road.dust/8)*n, gold: Math.round(road.gold/8)*n};
  const d = loadJSONKey(CASTLE_DUPS_KEY); d[id] = 0; try{ localStorage.setItem(CASTLE_DUPS_KEY, JSON.stringify(d)); }catch(e){}
  const c = castleCreditOf(id); castleCreditSave(id, {blossoms: c.blossoms + v.blossoms, dust: c.dust + v.dust, gold: c.gold + v.gold});
  return v;
}
function loadMyDeck(){
  try{
    const raw = localStorage.getItem('bramblewood_arena_deck');
    if(raw) return JSON.parse(raw);
  }catch(e){}
  return {'otter-centurion':3,'bee-knight':5,'bee-drone':3,'dolphin-knight':3,'caustic-scorpion':3,'ent':1,'yeti':1,'scraper-of-skies':1}  ;
}
function deckTotal(counts){ return Object.values(counts||{}).reduce((a,b)=> a + (typeof b === 'number' ? b : 0), 0); }
function deckSlotAffordable(step){ const c = step && step.cost; return !!c && (myCurrencies.dust||0) >= (c.dust||0) && (myCurrencies.gold||0) >= (c.gold||0) && Object.entries(c.mats||{}).every(([id, n])=> ownedCount(id) >= n); }
function wireDeckSlots(root, rerender){ (root || document).querySelectorAll('[data-deck-slot-buy]').forEach(b=> b.onclick = ()=>{ const r = buyDeckSlot();
  if(r === 'ok'){ neSlotJustOpened = Date.now(); setTimeout(()=>{ neSlotJustOpened = 0; }, 1500); showToast(TX('toast.ui4-slot-bought', {n: deckSlotsOwned()}), 'ok'); try{ SoundKit.unlockChime && SoundKit.unlockChime(); }catch(e){} rerender && rerender(); }
  else { denyShake(b); showToast(r === 'locked' ? TX('toast.ui4-slot-locked') : TX('toast.ui4-slot-cost'), 'warn'); } }); }
function socketPay(cost){ if(!canAffordCost(cost)) return false; myCurrencies.dust = (myCurrencies.dust||0) - (cost.dust||0); myCurrencies.gold = (myCurrencies.gold||0) - (cost.gold||0); saveCurrencies(); return true; }
function refineStepOpen(st){ return !!st && res3ForgeTabOpen('refine', st.map); }
function deckSignature(d){
  const defs = getCardDefs(), counts = d.counts || {};
  let n = 0, atk = 0, hp = 0, cost = 0; const arch = {};
  Object.entries(counts).forEach(([id, c])=>{
    const x = defs[id]; if(!x || !(c > 0)) return;
    n += c; atk += (x.attack||0)*c; hp += (x.health||0)*c; cost += (x.cost||0)*c;
    (x.archetypes||[]).forEach(a=>{ if(a && a!=='Misc') arch[a] = (arch[a]||0) + c; });
  });
  const archetypes = Object.entries(arch).sort((a,b)=> b[1]-a[1]).filter(([,c])=> c >= Math.max(3, n*0.15)).slice(0,3).map(([a])=> a);
  const fmt = v=> n ? (Math.round(v/n*10)/10).toFixed(1) : '–';
  return {n, archetypes, avgAtk: fmt(atk), avgHp: fmt(hp), avgCost: fmt(cost)};
}
function renderArenaSubTabIfOpen(){
  if(document.getElementById('playSubBody') && playSubTab==='arena' && !matchState) renderArenaSubTab(document.getElementById('playSubBody'));
}
function progressPushAllowed(localScore, cloudScore, shrinkOk){ return !!shrinkOk || !(Number(cloudScore) > Number(localScore)); }
function stackBusy(){ const h = document.getElementById('toastHost'); return !!(h && h.firstElementChild) || !!document.querySelector('.coach-tip') || [...document.querySelectorAll('.modal-overlay:not([hidden]):not(#dialogueEditorOverlay), .way-scene, .pz-screen'  )].some(o=> o.getClientRects().length); }
function s1lBusy(){ try{ return !!(storyWindowUp() || mapTitleHold() || window.__pl2MapReturnBusy || (matchState && !matchState.over) || (window.StoryUI && StoryUI.staging && StoryUI.staging()) || dialoguesPending.size); }catch(e){ return false; } }
function storyTwoKind(n){ return STORY2_SIZES[n] || ''; }
function ui6SpotOffMap(sp){ if(!sp || !sp.mapHidden) return false; try{ return !decorEditing(); }catch(e){ return true; } }
function decorEditing(){ return !!(adminModeEnabled && (conquestLayoutEdit || conquestLinkEdit)); }
function subMapIris(rect, cx, cy){
  document.querySelectorAll('.submap-iris').forEach(e=> e.remove());
  const w = document.createElement('div'); w.className = 'submap-iris'; w.setAttribute('aria-hidden', 'true');
  w.style.cssText = `left:${rect.left}px; top:${rect.top}px; width:${rect.width}px; height:${rect.height}px;`;
  w.innerHTML = `<span style="left:${cx}px; top:${cy}px;"></span>`;
  document.body.appendChild(w); return w;
}
function cpuAiLevelForNode(mapId, node){ const k = node && CPU_AI_KEYS.indexOf(node.ai); return k >= 0 ? k : cpuAiAutoLevel(mapId, node); }
function armourLayerNow(layers, left){
  if(!layers || !layers.length) return {k:0, inLayer:left, size:Math.max(1, left)};
  let below = 0;
  for(let k = 0; k < layers.length; k++){ if(left <= below + layers[k]) return {k, inLayer: left - below, size: layers[k]}; below += layers[k]; }
  const k = layers.length - 1; return {k, inLayer: layers[k], size: layers[k]};
}
function prepareLeaderGrants(node){
  const g = node && (node.leaderGrant || (node.rules && node.rules.leaderGrant)); if(!g || !Object.keys(g).length) return null;
  const defs = getCardDefs(), map = {};
  skirmishLeadersOf(node).forEach(id=>{ const d = defs[id]; if(!d) return; const did = id + '~grant';
    matchDefsOverlay[did] = Object.assign({}, d, {id: did, derivedFrom: id, effects: Object.assign({}, d.effects || {}, g), granted: Object.keys(g), locked: false});
    map[id] = did; });
  return map;
}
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
function fieldRowGated(key){ try{ const f = FIELD2[key]; return !!(f && f.revealAfter && !revealAfterMet(f.revealAfter)); }catch(e){ return false; } }
function volcanoOddsOf(r, round){ if(!volcanoRulesOn(r)) return null; const t = (VOLCANO_LEVELS[r.volcano] || {odds:[0,0,0]}).odds, up = r.volcano === 'even' ? 2 * Math.max(0, (Number(round)||2) - 2) : 0;
  const pick = (ov, base, f)=> Math.max(0, Math.min(100, (ov != null && ov !== '') ? (Number(ov)||0) : (base ? (base + up) * (f || 1) : 0)));
  return {lavaTide: pick(r.lavaTideChance, t[0], LAVA_TIDE_FACTOR), petrify: pick(r.petrifyChance, t[1]), eruption: pick(r.eruptionChance, t[2])}; }
function volcanoEruptionHit(r){ const n = Number(r && r.eruption); return n > 0 ? Math.min(3, n) : 2; }
function skirmishFieldHTML(mapId, node){
  if(!node || node.virtual) return ''; let r = null; try{ r = fightRules(mapId, node); }catch(e){ return ''; }
  let fkDefs = null; try{ fkDefs = fieldKindDefsOf(node.deck, myDeckCounts); }catch(e){}
  const rows = fieldConditionRows(r, fkDefs); rows.forEach(row=>{ if(row.selfish) boonRowWithCount(row, boonCountOf(node.deck, row.selfish)); });
  const chal = node.challenge ? `<li class="cnp-fpill is-challenge" tabindex="0" aria-expanded="false"><span>${escapeHtml(TX('ui.df3-challenge'))}</span><span class="sr-only">: ${escapeHtml(TX('ui.df3-challenge-tip'))}</span><span class="tp-tip" role="tooltip">${pillTipHTML(TX('ui.df3-challenge'), [TX('ui.df3-challenge-tip')])}</span></li>` : '';
  if(!rows.length && !chal) return '';
  return `<ul class="cnp-field cnp-field-pills" role="note" aria-label="Field">${chal}${rows.map(row=>{ const hid = fieldRowHidden(row.key), st = hid ? 'unknown' : fieldRowState(row.key);
    const tip = hid ? TX('ui.uxh-field-q')   : (row.tip ? row.tip + ' ' : '') + (row.text || '');
    return `<li class="cnp-fpill ${hid ? 'is-unknown' : ''} ${st === 'new' ? 'is-new' : ''}${row.selfish ? ' is-selfish' : ''}" tabindex="0" aria-expanded="false"><span>${row.icon} ${escapeHtml(row.name)}</span>${hid ? '<b class="fcr-q" aria-hidden="true">?</b>' : ''}${res3FieldNewHTML(row.key)}<span class="sr-only">: ${escapeHtml(tip)}</span><span class="tp-tip" role="tooltip">${pillTipHTML(row.name, [tip])}</span></li>`; }).join('')}</ul>`;
}
function artRejectedIds(){ const defs = getCardDefs(); return Object.keys(defs).filter(id=> artReviewOf(defs[id])).sort((a, b)=> String(defs[a].name).localeCompare(String(defs[b].name))); }
function matchAlreadyResolved(uid){ return !!uid && resolvedMatchIds().includes(uid); }
function mpIsSub(mapId){ const m = mpMapById(mapId); return !!(m && m.sub); }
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
function fmtRushNum(n){ return Math.round(n).toLocaleString(); }
function errandsOpen(){ return featureUnlocked('questboard') || (typeof adminModeEnabled !== 'undefined' && adminModeEnabled); }
function errandReward(t){ const k = ERRAND_PAY_MULT; return {dust: econScale('errands', 'dust', Math.round(MU(t.mu) * k)), gold: econScale('errands', 'gold', Math.round(MATERIA_UNIT.gold * t.mu * k))}; }
function abandonErrand(id){ const e = loadErrands(); e.active = e.active.filter(x=> x.id !== id); saveErrands(e); }
function errandScript(t){
  DIALOGUES['errand:' + t.id] = {lines:[
    {who:t.who, text:t.ask, options:[{label:'I’ll do it.', goto:'yes'}, {label:'Not now.', goto:'no'}], silent:'no'},
    {label:'yes', who:t.who, text:'Thank you! I’ll pin it on the Notices so you don’t forget.', goto:'__end'},
    {label:'no', who:t.who, text:'I’ll leave a note on the Quest Board, in case you change your mind.'},
  ]};
}
function questSeenSet(){ try{ const a = JSON.parse(localStorage.getItem(QUEST_SEEN_KEY) || '[]'); return new Set(Array.isArray(a) ? a : []); }catch(e){ return new Set(); } }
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
function raidResumeEngineOpts(snap){ return Object.assign({recordEvents:true, suddenDeathCastles:false, rules: snap.raidFieldRules || undefined}, snap.raidFull ? {aiAim:true, battleMode:'open', reserveRows:2, reserveActs:true} : {}); }
function arenaFormatToggleHTML(std){
  return `<div class="arena-format ar3-format" role="radiogroup" aria-label="Deck format" title="${escapeAttr(std ? 'Every card at Level 1, no foils. Applies to Quick Battle, Pass & Play, Gauntlet and friend invites.' : 'Your own cards, levels and foils.')}">
    <button type="button" class="tk-speed-btn ${std?'':'is-on'}" role="radio" aria-checked="${!std}" data-arena-format="collection">📚 Collection</button>
    <button type="button" class="tk-speed-btn ${std?'is-on':''}" role="radio" aria-checked="${std}" data-arena-format="standard">🃏 Standard</button></div>`;
}
function c13ApplyTexts(m){
  if(typeof TX !== 'function' || !m || m.id !== 'mdg') return;
  m.name = TX('map.c13-name'); m.blurb = TX('map.c13-blurb'); if(m.entry) m.entry.label = TX('map.c13-entry');
  const T = {'SK-1': ['map.c13-1-name', 'map.c13-1-flavor'], 'SK-2': ['map.c13-2-name', 'map.c13-2-flavor']};
  (m.nodes || []).forEach(n=>{ const t = T[n.key]; if(t){ n.name = TX(t[0]); n.flavor = TX(t[1]); } });
}
function ambushState(){ try{ return JSON.parse(localStorage.getItem(AMBUSH_KEY) || 'null') || {}; }catch(e){ return {}; } }
function ambushLinks(map){ const at = map && map.nodes.find(n=> !n.ambush && skirmishCode(map.id, n.key) === AMBUSH_AT); return at && Array.isArray(at.requires) ? at.requires.slice() : []; }
function secretEntryOf(mapId, key){
  const h = HIDDEN_SKIRMISHES.find(x=> x.map === mapId && x.node.key === key); if(h) return {type:'hidden', e:h};
  const j = JUMPER_SKIRMISHES.find(x=> x.map === mapId && x.node.key === key); return j ? {type:'jumper', e:j} : null;
}
function ambushTheftCap(){ let n = 0; try{ n = Math.max(0, furthestMapReached()); }catch(e){} return Math.min(100, 15 + 5*n); }
function conquestDeckRevealed(map, node, progress){
  if(conquestDeckFree(map, node)) return true;
  if(node && node.pro) return true;
  return rankAtLeast(progress.ranks[conquestNodeId(map.id, node.key)], conquestDeckNeed(node));
}
function mfxFireToggle(f, canvas){
  const now = performance.now(); if(f._fxUntil && now < f._fxUntil) return; f._fxUntil = now + 450;
  const out = f.classList.contains('is-out'), camp = f.classList.contains('map-campfire'), vis = mfxVisual(), key = 'fire:' + (f.dataset.fireNode || 'camp');
  const dark = canvas.querySelector(':scope > .cave-dark'), apply = ()=>{ try{ if(dark && dark._apply) dark._apply(); }catch(e){} };
  if(f._lit == null) f._lit = 1;
  const ease = (to, ms, done)=>{
    const tok = f._litTok = (f._litTok || 0) + 1, from = f._lit, t0 = performance.now();
    if(!vis){ f._lit = to; apply(); if(done) done(); return; }
    const step = ()=>{ if(f._litTok !== tok) return; const k = Math.min(1, (performance.now() - t0) / ms), e = to < from ? k * k : 1 - (1 - k) * (1 - k); f._lit = from + (to - from) * e; apply();
      if(k < 1) requestAnimationFrame(step); else if(done) done(); };
    requestAnimationFrame(step);
  };
  if(!out){
    mfxPlay('fireOut', f, null, key);
    f.classList.add('is-out'); f.classList.remove('is-igniting');
    if(vis) mfxSmoke(f);
    ease(0, 600, ()=>{ f.classList.remove('is-lit'); apply(); });
  } else {
    mfxPlay('fireIgnite', f, null, key);
    f.classList.remove('is-out'); if(!camp) f.classList.add('is-lit', 'is-igniting');
    if(!camp) setTimeout(()=> f.classList.remove('is-igniting'), 1600);
    ease(1, 800);
  }
}
function mapGateUnlock(el){
  return el._run || (el._run = (async ()=>{
    const lay = document.getElementById('conquestLayout'), lock = el.querySelector('.mg-lock'), r = el.getBoundingClientRect(), l = lay.getBoundingClientRect(), dark = document.createElement('div'), all = [];
    dark.className = 'mg-dark'; dark.style.setProperty('--x', r.left + r.width / 2 - l.left + 'px'); dark.style.setProperty('--y', r.top + r.height / 2 - l.top + 'px'); lay.appendChild(dark);
    const go = (e, frames, o)=>{ const a = e.animate(frames, Object.assign({fill: 'forwards'}, o)); all.push(a); return a; }, snd = (k, at)=> setTimeout(()=>{ try{ if(el.isConnected) SoundKit[k](); }catch(e){} }, at);
    go(dark, [{opacity: 0}, {opacity: 1, offset: .2}, {opacity: 1, offset: .8}, {opacity: 0}], {duration: 2100});
    go(lock, [{rotate: '0deg'}, {rotate: '-11deg'}, {rotate: '10deg'}, {rotate: '-7deg'}, {rotate: '0deg'}], {duration: 420, delay: 480}); snd('woodKnock', 480);
    go(lock.querySelector('.mgl-shackle'), [{transform: 'none'}, {transform: 'translateY(-6px)', offset: .4}, {transform: 'translateY(-6px) rotate(38deg)'}], {duration: 380, delay: 940, easing: 'cubic-bezier(.3,1.6,.5,1)'}); snd('nodeUnlock', 940);
    go(lock, [{translate: '0 0', opacity: 1}, {translate: '0 34px', opacity: 0}], {duration: 380, delay: 1420, easing: 'ease-in'});
    go(el, [{scale: 1}, {scale: 1.28}, {scale: 1}], {duration: 460, delay: 1420, easing: 'ease-out'}); snd('unlockChime', 1420);
    const skip = e=>{ if(!e.target.closest('.map-gate')) all.forEach(a=>{ try{ a.finish(); }catch(_){} }); };   lay.addEventListener('pointerdown', skip, {once: true, capture: true});
    await Promise.race([Promise.allSettled(all.map(a=> a.finished)), sleep(2600)]);
    lay.removeEventListener('pointerdown', skip, true); dark.remove(); lock.remove(); el.classList.remove('is-opening'); setDialogueFlag('gate:' + el.dataset.gate, true);
  })());
}
function skirmDecksOf(ent){ const b = (ent && ent.bpro) || []; return b.length ? b : ((ent && ent.pro) || []); }
function skirmYou(){ if(!adminModeEnabled) return refDefaultSet(); let v = null; try{ v = localStorage.getItem(SKIRM_YOU_KEY); }catch(e){}
  return v === 'my' ? 'my' : (v && refSetIds().includes(v) ? v : refDefaultSet()); }
function proFightsOf(){ return ensureGroup("admin").then(()=> proFightsOf.apply(this, arguments)); }
function openMapEditsList(){ return ensureGroup("admin").then(()=> openMapEditsList.apply(this, arguments)); }
function mapTrailOn(map){ return !conquestLayoutEdit && !adminModeEnabled && !(map.id === 'm1' && !loadTutorial2Done()) && !map.endless && !map.tower && !map.sub && map.id !== 'mtut' && !isDailyDungeonMap(map) && !!map.sequential; }
function tutSideCentred(map, pos){
  try{
    if(!map || map.id !== 'mtut' || (typeof conquestLayoutEdit !== 'undefined' && conquestLayoutEdit)) return pos;
    if(!map.nodes.some(n=> tutSideNodeHidden(map, n))) return pos;
    return tutPairCentred(map, pos);
  }catch(e){ return pos; }
}
function dailyDungeonPay(mapId){ return DAILY_DUNGEON_PAY[mapId] || null; }
function isDailyDungeonMap(map){ return !!(map && map.endless && !map.tower); }
function dungeonGoldLeavesFor(mapId, floor, firstClear){
  const map = CONQUEST_MAPS.find(m=> m.id === mapId); if(!isDailyDungeonMap(map) || !(floor > 0)) return 0;
  const dd = DAILY_DUNGEONS.find(x=> x.mapId === mapId);
  return (firstClear ? 10 : 0) + (dd && dd.goldLeavesEveryClear ? econScale('dungeonEvery', 'gems', 20 + floor) : 0);
}
function dungeonTicketLineHTML(map){
  const s = loadDungeonTickets(), f = dungeonFloorProgress(map), best = dungeonBestFloor(map.id), h = Math.max(1, Math.round(dungeonNextTicketMs() / 3600000));
  return `<p class="dungeon-ticket-line ${s.n > 0 ? '' : 'is-empty'}" title="${escapeAttr(dungeonKeyRuleText())}"><span>${escapeHtml(TX('ui.dungeon-keys-count', {n: s.n, cap: dungeonKeyCap()}))}</span> · ${f.done ? `<span class="dtl-run">${escapeHtml(TX('ui.dungeon-keep-climbing', {floor: f.done + 1}))}</span>` : `<span>${escapeHtml(TX('ui.dungeon-each-floor-key'))}</span>`}${best ? ` · <span>${escapeHtml(TX('ui.dungeon-best-floor', {floor: best}))}</span>` : ''} · <span>${escapeHtml(TX('ui.dungeon-refill-in', {h}))}</span></p>`;
}
function dungeonTabLabel(progress){ const u = unlockedDailyDungeons(progress); return (u.length === 1 && fix9DungeonMembers() <= 1) ? u[0].name : TX('ui.ui6-dailies'); }
function gdNote(msg){ const e = document.getElementById('gdPrivErr'); if(e){ e.textContent = msg; return; } if(GD.priv){ gdPrivateOpen(GD.priv.typeId, GD.priv.code, msg); return; } showToast(msg, 'warn'); }
async function gdCreate(solo, typeId, custom){
  if(!CoopM) return; if(GD.s) return gdShow();
  if(solo && expeditionGuardStart(()=> gdCreate(solo, typeId, custom))) return;
  GD.typeId = CoopM.DUNGEONS[typeId] ? typeId : 'hollow';
  if(!gdDeckOk() || !gdEnergyOk()) return;
  const code = custom || CoopM.newRoomCode(), key = gdRoomKey(code);
  let kind = solo ? 'solo' : gdWantLocal() ? 'local' : 'live';
  if(custom && kind === 'local' && gdLocalTaken(key)) return gdNote(TX('ui.up1-code-taken'));
  if(kind === 'live'){
    try{ if(custom) try{ await sbClient.rpc('free_coop_code', {p_code: key}); }catch(e0){}
      const { data, error } = await sbClient.from('coop_rooms').insert({code: key, casual: false, plan_seconds: 30}).select('id').maybeSingle(); if(error) throw error; GD.roomId = data && data.id; await gdProbeServer4p(); }
    catch(e){ if(custom && e && (e.code === '23505' || /duplicate|unique/i.test(String(e.message || '')))) return gdNote(TX('ui.up1-code-taken'));   console.warn('coop_rooms', e); kind = 'local'; showToast(TX('ui.ar3-live-off'), 'warn'); }
  }
  if(custom && kind === 'local') gdLocalTake(key);
  gdBegin(kind, code, true, {key});
}
async function gdJoin(code){
  if(!CoopM) return; if(GD.s) return gdShow();
  if(!/^[A-Z0-9]{4,6}$/.test(code)){ gdNote(TX('ui.up1-code-bad')); return; }
  const key = gdRoomKey(code);
  if(!gdDeckOk()) return;
  let kind = gdWantLocal() ? 'local' : 'live';
  if(kind === 'live'){
    let res; try{ res = await sbClient.rpc('join_coop_room_v2', {p_code: key}); if(res.error && rpcMissing(res.error)){ GD.server4p = false; res = await sbClient.rpc('join_coop_room', {p_code: key}); } else if(!res.error) GD.server4p = true; }catch(e){ res = {error: e}; }
    if(res && res.error){ const m = String(res.error.message || '');
      if(/friends only/i.test(m)) return gdNote(TX('ui.ar3-friends-only'));
      if(/full/i.test(m)) return gdNote(TX('ui.ar3-full'));
      if(/sign in/i.test(m)) return requireSignIn(TX('ui.ar-group-name'), ()=> gdJoin(code));
      if(/not found/i.test(m)) kind = 'local';
      else return showToast(TX('ui.ar3-live-off'), 'warn'); }
    else GD.roomId = res && res.data;
  }
  GD.typeId = 'hollow';
  gdBegin(kind, code, false, {key});
}
async function gdLeaveAsk(){
  const m = matchState; if(await bwConfirm({title: TX('ui.ar3-leave'), body: TX('ui.rp1-leave-run'), okLabel: TX('ui.ar3-leave'), focusCancel: true, centre: true}) && matchState === m && !m.over && !m.resultDecided) gdLeaveRun();
}
function dungeon1StrikeRow(ev){ return ev.type === 'fieldTick' ? (ev.fromSide || '') + ':' + (ev.row || 0) : (ev.side || '') + ':' + (ev.volley ? ev.row || 0 : 0); }
function gdClose(silent, keepRun){
  const S = GD.s;
  if(S && S.T && GD.phase === 'fight' && !keepRun && !S.T.over){ try{ S.leave(); }catch(e){} gdRunEnded('left'); }
  if(S && S.isHost && GD.kind === 'local' && GD.code) gdLocalFree(gdRoomKey(GD.code));
  const toArena = !silent && !!S && (GD.phase === 'end' || GD.phase === 'floorEnd' || GD.phase === 'fight');
  if(S){ try{ S.leave(); }catch(e){} if(GD.kind === 'live' && GD.roomId && GD.server4p) try{ sbClient.rpc('leave_coop_room', {p_room: GD.roomId}).then(()=>{}, ()=>{}); }catch(e){} if(GD.kind === 'live' && S.isHost && GD.roomId && S.room && S.room.status === 'lobby') try{ sbClient.from('coop_rooms').update({status: 'closed', updated_at: new Date().toISOString()}).eq('id', GD.roomId).then(()=>{}, ()=>{}); }catch(e){} }
  clearTimeout(GD.joinTimer); GD.s = null; GD.hub = null; GD.phase = 'closed'; GD.roomId = null; gdRewardsClose();
  gdHide(); const bar = document.getElementById('coopBar'); if(bar) bar.remove();
  if(matchState && matchState.coop) endMatch({coopKeep: true, keepResume: !!keepRun});
  try{ const body = document.getElementById('playSubBody'); if(body && currentTab === 'play' && playSubTab === 'dungeons' && !matchState) renderDungeonsSubTab(body); }catch(e){}
  if(toArena){ try{ const mid = gdMapId(GD.typeId); if(mid){ conquestSelectedMap = mid; conquestSelectedNodeKey = null; conquestWorldView = false; } playSubTab = 'conquest'; }catch(e){} try{ exitConquestImmersive(); }catch(e){} try{ if(currentTab !== 'play') switchTab('play'); else renderPlay(); }catch(e){} }
}
function gdKindLine(){ const k = GD.kind; return `<span class="gd-kind gd-kind-${k}">${escapeHtml(TX(k === 'live' ? 'ui.ar3-live-tag' : k === 'solo' ? 'ui.ar3-solo-tag' : 'ui.ar3-local-tag'))}</span>`; }
function mapCentred(pos, shown){
  const on = pos.filter((p, i)=> p && shown(i)); if(!on.length) return pos;
  const mid = k=> (Math.min(...on.map(p=> p[k])) + Math.max(...on.map(p=> p[k]))) / 2, dx = 50 - mid('x'), dy = 50 - mid('y');
  return pos.map(p=> p && Object.assign({}, p, {x: Math.min(96, Math.max(4, p.x + dx)), y: Math.min(95, Math.max(5, p.y + dy))}));
}
function cardRewardsClaimed(){ try{ const raw = localStorage.getItem(CARD_REWARD_CLAIMED_KEY); if(raw) return new Set(JSON.parse(raw)); }catch(e){}
  const s0 = new Set((loadConquestProgress().completed||[])); try{ localStorage.setItem(CARD_REWARD_CLAIMED_KEY, JSON.stringify([...s0])); }catch(e){} return s0; }
function swapOffersShown(){ try{ return +localStorage.getItem(SWAP_OFFERS_KEY) || 0; }catch(e){ return SWAP_OFFERS_MAX; } }
function swapClearlyBetter(d, o, opts){
  if(!d || !o || d.id === o.id || typeof d.attack !== 'number' || typeof o.attack !== 'number') return false;
  if(!(opts && opts.anyCost) && swapCostBracket(d) > swapCostBracket(o)) return false;
  if((+d.wait || 0) > (+o.wait || 0)) return false;
  const a = swapStrength(d), b = swapStrength(o); if(!(a > b)) return false;
  if(!(opts && opts.legacy) && swapMuchBetterOn()) return a - b >= Math.max(SWAP_MUCH_BETTER_MIN_GAIN, b * SWAP_MUCH_BETTER_MARGIN);
  return strictlyDominates(d, o) || a - b >= Math.max(1, b * SWAP_CLEAR_MARGIN);
}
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
  if(ok(sel) && visibleFlags[idx(sel)]) return sel;
  const cur = fogShown.map(o=> o.n).find(n=> visibleFlags[idx(n)] && ok(n)), boss = mapBossNode(map);
  return cur || (ok(boss) && visibleFlags[idx(boss)] ? boss : null);
}
function loadRaidPartAttempts(){ try{ return JSON.parse(localStorage.getItem(RAID_PART_ATTEMPTS_KEY)||'[]') || []; }catch(e){ return []; } }
function raidAutoDone(){ try{ return JSON.parse(localStorage.getItem(RAID_AUTO_KEY) || '{}') || {}; }catch(e){ return {}; } }
function raidAutoOpen(def){ return !!(def && RaidM && RaidM.autoUnlocked(raidAutoDone(), def.id)); }
function leaderCostPoints(d){ return d ? Math.max(0, Number(d.cost) || 0) + 2 * Math.max(0, Number(d.stoneCost) || 0) + 3 * Math.max(0, Number(d.metalCost) || 0) : 0; }
function raidAtkRange(a){ const hi = Math.max(0, (a && a.dmg)|0), lo = a && a.dmgMin != null ? Math.max(0, Math.min(hi, a.dmgMin|0)) : hi; return {lo, hi}; }
function raidSmackDmg(m, round, i, a){ const {lo, hi} = raidAtkRange(a); return hi > lo ? lo + Math.min(hi - lo, Math.floor(raidSmackRoll(m, round, i, 3) * (hi - lo + 1))) : hi; }
function saveTutorialDone(){ try{ localStorage.setItem('bramblewood_arena_tutorial_done', '1'); }catch(e){} }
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
function babyCopyLevel0(id){
  try{ if(!copyModelOn()) return; const d = copyBaseDef(id); if(!isBabyLevelDef(d)) return;
    const a = myCardCopies[id] || [], c = a[a.length - 1]; if(!c) return;
    c.level = 0; c.lv0 = 1; if(cardBaseLevel(d) > 0) c.hatch = 1;
    tutorialHatchlingIfAllZero(id); saveCardCopies(); }catch(e){}
}
function syncDungeonChip(){
  const m = typeof matchState !== 'undefined' ? matchState : null; let chip = document.getElementById('dungeonChip');
  if(!m || m.over || !m.dungeon){ if(chip) chip.remove(); return; }
  if(!chip){ chip = document.createElement('div'); chip.id = 'dungeonChip'; chip.className = 'dungeon-chip'; chip.setAttribute('role', 'status'); document.body.appendChild(chip); }
  chip.textContent = dungeonChipHTML(m);
}
function roadLevelIntroSteps(){ const S = ROAD_LEVEL_CURVE.enemySchedule; return Object.keys(S.intro).map(Number).sort((a, b)=> a - b).map(L=> [L, S.intro[L]]); }
function expeditionLoad(){ let raw = null; try{ raw = localStorage.getItem(BramblewoodRogue.KEY); }catch(e){} return BramblewoodRogue.parseSave(raw); }
function expeditionArmyDeck(run, base, overlay){
  const out = {};
  Object.keys(run.army).sort().forEach(id=>{ const n = run.army[id] | 0, b = base[id]; if(n <= 0 || !b) return;
    const L = Math.max(0, Math.round(Number(run.levels[id]) || (run.v === BramblewoodRogue.ROUND_V ? 10 : 1))), p = run.patches[id] || {}, did = id + '~rg' + L;
    const st = b.attack == null && b.health == null ? b : statsBeyondLevel(b, Math.max(cardBaseLevel(b), L));
    const m = BramblewoodRogue.cardMods(base, run, id);
    const o = Object.assign({}, b, {id: did, derivedFrom: id, level: L, baseLevel: cardBaseLevel(b), locked: false, effects: BramblewoodRogue.mergeEffects(Object.assign(effectsAtLevel(b, L), p.add || {}), m)});
    if(b.attack != null) o.attack = Math.max(0, st.attack + (p.atk || 0) + m.atk); if(b.health != null) o.health = Math.max(1, st.health + (p.hp || 0) + m.hp);
    overlay[did] = o; out[did] = (out[did] || 0) + n; });
  return out;
}
function expeditionFightLost(runId){ return expeditionUpdate(s=> !!s.run && s.run.id === runId && BramblewoodRogue.fightDone(expeditionCtx(), s.run, false, 0, Date.now())) ? 'lost' : false; }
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
function peopleOfDeck(deck){
  const defs = getCardDefs(), tally = {};
  let otters = 0;
  Object.entries(deck||{}).forEach(([id, n])=>{ const d = defs[id]; if(d && (d.archetypes||[]).includes('Otter')) otters += n; });
  Object.entries(deck||{}).forEach(([id, n])=>{
    const d = defs[id]; if(!d) return;
    peopleOfCard(d).forEach(p=>{
      if(p==='legion' && !(d.archetypes||[]).includes('Otter') && !otters) p = 'deep';
      tally[p] = (tally[p]||0) + n;
    });
  });
  const best = Object.entries(tally).sort((a,b)=> b[1]-a[1])[0];
  return best ? best[0] : 'folk';
}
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
function ui30SuggTilesHTML(sugg, shown, early, arr){
  if(!sugg || !sugg.size) return ''; let h = '';
  sugg.forEach((why, key)=>{ if(shown.has(key)) return; const p = skillDefOf(key); if(!p) return; let text = ''; try{ text = ui19McSkillText({key, fx: {[key]: true}}); }catch(e){}
    const ctx = TX('ui.ui30-sugg-missing') + (why ? ' (' + why + ')' : '');
    h += `<li class="ui19-sk ui30-sugg-tile${early && !early.has(key) ? ' is-sug-new' : ''}" data-ui19-skill="${escapeAttr(key)}" data-ui30-sugg="1" ${typeof eng35TileAttrs === 'function' ? eng35TileAttrs(key, p.label, text, ctx) : `title="${escapeAttr(p.label + (text ? ': ' + text : '') + (why ? ' (' + why + ')' : ''))}"`}><span class="ui19-sk-ico" aria-hidden="true">${escapeHtml((typeof SKILL_ICON !== 'undefined' && SKILL_ICON[key]) || '•')}</span><span class="ui19-sk-main"><b>${escapeHtml(p.label)}</b>${ui30SuggPillHTML(key, sugg, early)}</span></li>`;
    if(arr) arr.push({key, html: h.slice(h.lastIndexOf('<li'))}); });
  return h;
}
function ui31GreyQHTML(lvl){
  const tip = lvl > 0 ? TX('ui.eng28-later') + ' (' + TX('ui.codex-skill-lvl', {n: lvl}) + ')' : SKILL_Q_TIP;
  return ` <span class="skill-q${lvl > 0 ? ' eng28-later' : ''} ui31-grey-q" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">?</span>`;
}
function eng35Lib(){ return (typeof BramblewoodSkillParams !== 'undefined' && BramblewoodSkillParams) || null; }
function eng35ExpandDef(d){ const L = eng35Lib(); return L && d ? L.expandDef(d) : d; }
function rw3NodeOf(id){
  const k = rw3MapOf(id); if(!k) return ''; const set = (rw3State.node || {})[id]; if(set) return set;
  const fights = rw3Fights(k), list = rw3List(k), i = list.indexOf(id); if(!fights.length) return '';
  return k + ':' + fights[Math.min(fights.length - 1, Math.floor((i + 0.5) * fights.length / Math.max(list.length, 2)))].key;
}
function rw3Refresh(){
  try{ ui37Notify(); }catch(e){}
  try{ const ov = document.getElementById('pk1MapCardsOverlay'), c = ov && !ov.hidden && ov._ui32Skills; if(c){ const defs = getCardDefs();
    [['ui22McRewards', ui22McRewardsHTML(c.mapId, defs, c.ok)], ['rw3Free', rw3FreeHTML(c.mapId, defs)]].forEach(([id, html])=>{ const old = ov.querySelector('#' + id); if(!old || !html) return; const t = document.createElement('div'); t.innerHTML = html; old.replaceWith(t.firstElementChild); wireRewardZoom(t); }); } }catch(e){}
  try{ if(packsetLive) packsetLive.draw(); }catch(e){}
}
function ui37Ent(top){ const e = ui37Picks[top] || {}; return {yes: ui37Arr(e.yes), no: ui37Arr(e.no), t: (e.t && typeof e.t === 'object') ? e.t : {}, after: typeof e.after === 'string' ? e.after : ''  , localAt: e.localAt || 0}; }
function ui37FlagOf(top, id){ const e = ui37Ent(top); return e.yes.includes(id) ? 'yes' : e.no.includes(id) ? 'no' : ui47IsAdminAdded(top, id) ? 'yes' : ''; }
function ui29MainHTML(l){
  const defs = getCardDefs(), P = ui29Plan(), live = ui29ListCards(l, defs), pr = ui29Proposal(l, live), pk = pr.pk, starterBy = l.kind === 'starter' ? ui29StarterPicks() : null;
  const picks = ui29PicksOf(l.plan), added = picks.added.filter(id=> defs[id] && !live.includes(id)), sug = pr.sug.filter(s=> defs[s.id]);
  const mine = live.length - picks.cut.filter(id=> live.includes(id)).length + picks.accept.filter(id=> sug.some(s=> s.id === id)).length + added.length;
  const zone = (P.zones || []).find(z=> z.pack === l.plan);
  const info = [];
  if((l.kind === 'shop' || l.kind === 'unsold') && l.pool >= 1 && l.pool <= 10) info.push(ui29MapsLine(l.pool));
  if(zone) info.push(`<p class="panel-sub ui29-zone" data-ui29-zone="${escapeAttr(zone.id)}">${escapeHtml(TX('ui.ui29-zone', {id: zone.id, a: zone.maps[0], b: zone.maps[1], name: zone.name}))}${zone.submaps && zone.submaps.length ? ' · ' + escapeHtml(TX('ui.ui29-side-maps', {maps: zone.submaps.join(', ')})) : ''}</p>`);
  if(pk && pk.rule) info.push(`<p class="panel-sub ui29-rule">${escapeHtml(pk.rule)}</p>`);
  if(pk && pk.note) info.push(`<p class="panel-sub ui29-rule">${escapeHtml(pk.note)}</p>`);
  if(!P.packs || !Object.keys(P.packs).length) info.push(`<p class="panel-sub">${escapeHtml(TX('ui.ui29-no-plan'))}</p>`);
  const counts = TX('ui.ui29-counts', {now: live.length, mine, proposed: pk && pk.proposed != null ? pk.proposed : '–'});
  const tiles = live.map(id=> ui29TileHTML(l, id, defs, 'in', pr.out[id], starterBy)).join('');
  const sTiles = sug.map(s=> ui29TileHTML(l, s.id, defs, 'sug', s)).join('');
  const aTiles = added.map(id=> ui29TileHTML(l, id, defs, 'added', null)).join('');
  return `<div class="ui29-head"><h3 id="ui29ListTitle">${escapeHtml(l.icon + ' ' + l.name)}</h3><span class="ui29-counts" id="ui29Counts">${escapeHtml(counts)}</span></div>${info.join('')}
    <section class="pk1-mc-sec rv2-panel ui29-sec" data-ui29-sec="in"><h3>${escapeHtml(TX('ui.ui29-in-list'))} <small>${live.length}</small></h3><div class="vis4-mc-row rv1-row">${tiles || `<span class="panel-sub">${escapeHtml(TX('ui.ui29-empty'))}</span>`}</div></section>
    ${l.kind === 'faction' ? packfac1SkillsHTML(l, live, defs) : ''}
    ${sug.length ? `<section class="pk1-mc-sec rv2-panel ui29-sec ui29-sug-sec" data-ui29-sec="sug"><h3>${escapeHtml(TX('ui.ui28-suggested'))} <small>${sug.length}</small></h3><p class="panel-sub">${escapeHtml(TX('ui.ui29-suggested-sub'))}</p><div class="vis4-mc-row rv1-row">${sTiles}</div></section>` : ''}
    <section class="pk1-mc-sec rv2-panel ui29-sec" data-ui29-sec="special" data-rv-special="1"><h3>${escapeHtml(TX('ui.ui29-special-title'))} <small>${added.length}</small></h3><div class="ui28-sp-add"><button type="button" class="btn small" id="ui29Add" title="${escapeAttr(TX('ui.ui29-add-tip'))}">${escapeHtml(TX('ui.ff9-add-special'))}</button></div><div class="vis4-mc-row rv1-row">${aTiles || `<span class="panel-sub">–</span>`}</div></section>`;
}
function ui29OpenPackEditor(){ return ensureGroup("admin").then(()=> ui29OpenPackEditor.apply(this, arguments)); }
function flairLairMatch(m){ try{ const cn = m && m.mode === 'conquest' && m.conquestNode; if(!cn) return false; const map = CONQUEST_MAPS.find(x=> x.id === cn.mapId); return flairLairNode(map, map && map.nodes.find(n=> n.key === cn.nodeId)); }catch(e){ return false; } }
function flairLairEntranceHTML(){ return '<span class="fl1-entry-ring" aria-hidden="true"></span><span class="fl1-entry-crown" aria-hidden="true">👑</span>'; }
function renderStatBudget(){ return ensureGroup("admin").then(()=> renderStatBudget.apply(this, arguments)); }
function renderSandboxResults(){
  const el = document.getElementById('sbxResults'); if(!el) return;
  el.innerHTML = sandboxResultsHTML();
  el.querySelectorAll('.sbx-pick').forEach(row=>{
    row.addEventListener('click', ()=> sandboxSpawn(row.getAttribute('data-sbxdef')));
    row.addEventListener('keydown', e=>{ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); sandboxSpawn(row.getAttribute('data-sbxdef')); } });
  });
}
function testKitResetReason(m, beforeSig){
  const mine = testKitAllCards(m,1), theirs = testKitAllCards(m,2);
  const subjectAlive = mine.some(c=> c.uid===testKit.subjectUid);
  const others = mine.filter(c=> c.uid!==testKit.subjectUid).length + theirs.length;
  if(!subjectAlive) return 'Test card died';
  if(others===0) return 'All other cards died';
  if(!theirs.length) return 'Enemy side wiped out';
  testKit.stall = (testKitSig(m)===beforeSig) ? testKit.stall+1 : 0;
  if(testKit.stall>=TESTKIT_STALL_ROUNDS) return 'Stalemate';
  if(testKit.round>=TESTKIT_ROUND_CAP) return `Round cap (${TESTKIT_ROUND_CAP})`;
  return '';
}
function testKitPanelHTML(){
  const isTest = testKit.sel===TESTKIT_CARD_ID;
  return `<aside class="testkit-panel" id="testKitPanel" aria-label="Test Kit controls">
    <div class="tk-head"><h2>🧪 Test Kit</h2></div>
    <div class="tk-transport" id="tkTransport">${testKitTransportHTML()}</div>
    <div class="tk-status" id="tkStatus" aria-live="polite">${testKitStatusHTML()}</div>
    ${testKitManualHTML()}
    <section class="tk-section">
      <h3>Card under test</h3>
      <div class="tk-combo">
        <input data-text-filter autocomplete="off" type="search" id="tkSearch" placeholder="Filter cards…" value="${escapeAttr(testKit.search)}" role="combobox" aria-controls="tkOptions" aria-expanded="true">
        <div class="tk-options" id="tkOptions" role="listbox" aria-label="Cards">${testKitPickerRowsHTML()}</div>
      </div>
      <div id="tkSummary">${isTest ? '' : testKitSelectedSummaryHTML()}</div>
      ${isTest ? '' : `<button type="button" class="btn small" id="tkCloneBtn" title="Copy this card's stats and skills into the Test Card so you can tweak them">✏️ Tweak as Test Card</button>`}
    </section>
    ${isTest ? `<section class="tk-section" id="tkTestEditor">
      <h3>Test Card</h3>
      <div class="tk-stat-row">
        <label>⚔ Attack <input type="number" id="tkAtk" min="0" value="${testKit.attack}"></label>
        <label>❤ Health <input type="number" id="tkHp" min="1" value="${testKit.health}"></label>
        <label>Damage <select id="tkDmg">${Registry.damageTypes().map(t=>`<option value="${t}" ${testKit.dmgType===t?'selected':''}>${t}</option>`).join('')}</select></label>
      </div>
      ${Object.keys(testKit.extraEffects||{}).length ? `<div class="tk-extra">+ copied extras: ${Object.keys(testKit.extraEffects).map(escapeHtml).join(', ')} <button type="button" class="tk-link" id="tkClearExtra">clear</button></div>` : ''}
      <div class="tk-skill-head"><span>Skills <small id="tkSkillCount">(${Object.keys(testKit.skills).length} on)</small></span>${Object.keys(testKit.skills).length?'<button type="button" class="tk-link" id="tkClearSkills">clear all</button>':''}</div>
      ${testKitTourHTML()}
      <input data-text-filter autocomplete="off" type="search" id="tkSkillSearch" placeholder="Filter skills…" value="${escapeAttr(testKit.skillSearch)}">
      <div class="tk-skills" id="tkSkills">${testKitSkillListHTML()}</div>
      ${testKitTriggersHTML()}
    </section>` : ''}
    <section class="tk-section">
      <h3>Everyone else</h3>
      <div class="tk-seg" role="radiogroup" aria-label="Other cards">
        <button type="button" class="tk-speed-btn ${testKit.others==='random'?'is-on':''}" role="radio" aria-checked="${testKit.others==='random'}" data-tkothers="random">🎲 Random cards</button>
        <button type="button" class="tk-speed-btn ${testKit.others==='dummy'?'is-on':''}" role="radio" aria-checked="${testKit.others==='dummy'}" data-tkothers="dummy">🎯 Training dummies</button>
      </div>
      <p class="tk-hint">1 ally + 3 enemies around your card. Brambles are practice walls (they never fall). The field resets when your card dies, everything else dies, nothing changes for ${TESTKIT_STALL_ROUNDS} rounds, or after ${TESTKIT_ROUND_CAP} rounds.</p>
    </section>
  </aside>`;
}
function closeEffectsLibrary(){
  if(!fxLib) return;
  if(fxLib.busy){ fxLib.pending = closeEffectsLibrary; fxLib.token++; return; }
  fxlSweep(); fxLib.token++;
  matchDefsOverlay = {}; invalidateCardDefs();
  if(matchState && matchState.fxLib){ matchState = null; }
  try{ if(battleWeather){ battleWeather.destroy(); battleWeather = null; } }catch(e){}
  const root = document.getElementById('view-play'); if(root) root.classList.remove('fxlib-mode');
  fxLib = null;
  switchTab('admin');
}
function packsetResetCuts(){ return ensureGroup("admin").then(()=> packsetResetCuts.apply(this, arguments)); }
function shinyCopiesOwned(id){ return (myCardCopies[id]||[]).filter(c=> c && c.shiny).length; }
function lookTileClass(id, key){ if(key === 'shiny') return 'is-shiny'; if(key && key.startsWith('skin:')){ const k = window.UnitFX && UnitFX.SKINS[key.slice(5)]; return 'has-skin ' + ((k && k.tileClass) || ''); } return ''; }
function stackHTML(tile, depth, badge, extra, limitChip){
  const d = Math.max(1, Math.min(3, depth));
  return `<div class="pool-stack depth-${d} ${extra||''}">${tile}${badge ? `<b class="ps-count">${badge}</b>` : ''}${limitChip || ''}</div>`;
}
function pvpPortentHTML(){
  let today, next; try{ const day = arenaDayNumber(); today = todaysArenaRuleset(); next = dailyPortent(day + 1); }catch(e){ return ''; }
  const p = today.portent; if(!p) return '';
  const ms = 86400000 - ((Date.now() - new Date().getTimezoneOffset()*60000) % 86400000), hrs = Math.max(1, Math.round(ms / 3600000));
  const tip = p.effects.map(f=> `${f.icon} ${f.name}: ${f.text}`).join('\n');
  return `<span class="pvp-portent${p.strange ? ' is-strange' : ''}${p.holiday ? ' is-holiday' : ''}" title="${escapeAttr((p.holiday ? p.holiday + '\n' : p.strange ? 'A strange day\n' : "Today's portent\n") + tip)}" aria-label="${escapeAttr("Today's portent: " + p.effects.map(f=> f.name).join(', '))}">
    <span class="pvp-portent-k">${p.holiday ? escapeHtml(p.holidayIcon + ' ' + p.holiday) : p.strange ? '✷ Strange day' : 'Portent'}</span>
    <span class="pvp-portent-icons">${p.effects.map(f=> `<i class="pp-fx pp-w${f.weird}">${f.icon}</i>`).join('')}</span>
    <span class="pvp-portent-next" title="${escapeAttr('Tomorrow: ' + next.effects.map(f=> f.name).join(', '))}">next in ${hrs}h ${next.effects.map(f=> f.icon).join('')}</span>
  </span>`;
}
function finalTurnPillHTML(m){ const n = Math.max(1, m.round || 1); return `<span class="bf-turn-pill" title="The fight ended on turn ${n}">Turn ${n}</span>`; }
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
function facingOf(m, uid){
  for(const pid of [1,2]){
    const mine = boardOrderOf(m, pid), me = mine.find(x=> String(x.uid)===String(uid)); if(!me) continue;
    const foes = boardOrderOf(m, pid===1?2:1).filter(x=> Math.abs(x.p - me.p) < 0.75);
    return {pid, foes: foes.map(x=> x.uid)};
  }
  return null;
}
function tryFacingHover(c, n){
  clearTimeout(facingRetryT);
  if(!c || !c.isConnected || facingHoverUid !== c.dataset.uid) return;
  if(!facingCardBusy(c)){ showFacing(c.dataset.uid); return; }
  if(n < FACING_RETRY_MAX) facingRetryT = setTimeout(()=>{ const cur = facingHoverUid != null ? boardCardEl(facingHoverUid) : null; tryFacingHover(cur && cur.matches(':hover') ? cur : null, n + 1); }, FACING_RETRY_MS);
}
function dragToRow(row, type, e){ const ev = new Event(type, {bubbles: true, cancelable: true}); ev.dataTransfer = e.dataTransfer; ev.clientX = e.clientX; ev.clientY = e.clientY; ev.relatedTarget = e.relatedTarget; if(!row.dispatchEvent(ev)) e.preventDefault(); }
function speedUnlockBanner(m, ffBtn){
  if(!m || adminModeEnabled || !(m.mode === 'conquest' || m.mode === 'dungeon')) return;
  const sp = speedUnlockNews(speedSteps()); if(!sp) return;
  const b = document.createElement('div'); b.className = 'rw5-speed-banner'; b.setAttribute('role', 'status');
  b.innerHTML = `<b>${escapeHtml(TX('ui.rw5-speed-unlocked', {speed: sp}))}</b><small>${escapeHtml(TX('ui.rw5-speed-unlocked-tip'))}</small>`;
  document.body.appendChild(b);
  try{ if(ffBtn) ffBtn.classList.add('rw5-ff-new'); }catch(e){}
  setTimeout(()=>{ b.classList.add('is-out'); setTimeout(()=>{ b.remove(); try{ ffBtn && ffBtn.classList.remove('rw5-ff-new'); }catch(e){} }, 700); }, 3200);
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
function mb2FitRaidCards(m, battlefield, inner){
  const app = document.getElementById('appWrap');
  if(!app || !battlefield || !inner || !m || !m.raidFull) return null;
  const phone = mb2IsPhone(), k = phone ? 'phone' : 'pc', win = mb2SpanWindow(m);
  const gap = phone ? 4 : 8, padX = 4;
  const rowsA = MB2_RAID.frontRows + MB2_RAID.reserveRows*MB2_RAID.reserveScale;
  inner.style.transform = '';
  app.classList.remove('battlefield-zoomed');
  let bh = parseFloat(app.style.getPropertyValue('--mb2-bh')) || (phone ? 80 : 90);
  let ch = parseFloat(app.style.getPropertyValue('--mb2-ch')) || (phone ? 81 : 110);
  let rgap = 0, all = false;
  const th = ()=> Math.max(MB2_RAID.topMinH[k], Math.round(ch*MB2_RAID.topScale));
  const write = ()=>{
    app.style.setProperty('--mb2-bh', bh.toFixed(2) + 'px'); app.style.setProperty('--mb2-gap', gap + 'px');
    app.style.setProperty('--mb2-rgap', rgap.toFixed(2) + 'px');
    app.style.setProperty('--mb2-ch', ch.toFixed(2) + 'px'); app.style.setProperty('--mb2-th', th() + 'px');
  };
  for(let pass = 0; pass < 5; pass++){
    write();
    const cs = getComputedStyle(battlefield);
    const availH = battlefield.clientHeight - (parseFloat(cs.paddingTop)||0) - (parseFloat(cs.paddingBottom)||0);
    const availW = inner.clientWidth;
    const fixedH = Math.max(0, inner.offsetHeight - rowsA*bh - 12*rgap);
    const cols = mb2ColumnsFor(m, win, n=> ((availW - padX - (n - 1)*gap) / n) / 0.8);
    const hFromH = (availH - fixedH) / rowsA;
    let nbh = Math.max(MB2_RAID.minH[k], Math.min(MB2_RAID.maxH[k], cols.wV, hFromH));
    nbh = Math.floor(nbh*2)/2;
    all = cols.wN >= nbh - 0.5;
    const spare = Math.max(0, availH - fixedH - rowsA*nbh);
    const nrgap = Math.min(spare/12, nbh*0.22);
    const last = pass >= 4;
    const nch = last ? ch : Math.max(MB2_RAID.handMinH[k], nbh);
    const done = Math.abs(nbh - bh) < 0.6 && Math.abs(nch - ch) < 0.6 && Math.abs(nrgap - rgap) < 0.6;
    bh = nbh; rgap = nrgap; ch = last ? ch : pass < 3 ? (ch + nch)/2 : nch;
    if(done || last) break;
  }
  write();
  const N = 2*Math.max(1, m._slotRange|0) + 1;
  return {win, cols: all ? N : win.hi - win.lo + 1, mid: all ? 0 : (win.lo + win.hi)/2, pitch: bh*0.8 + gap};
}
function bfEffScale(){ const m = matchState, z = m && m._rz && m._rz.z > 0 ? m._rz.z : 1; return (battlefieldScale > 0 ? battlefieldScale : 1) * z; }
function rzOutView(g){ return g.lo === 1 ? {z: 1, tx: 0, ty: 0} : rzFocus(g, g.lo); }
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
function fb2PermafrostChip(c){ const t = TX('ui.fb2-permafrost-tip', {n: c.permafrost}); return `<span class="abadge permafrost" title="${escapeAttr(t)}" aria-label="${escapeAttr(t)}">🧊${c.permafrost}</span>`; }
function fogVeilHTML(f){
  const cls = f.hidden ? (f.entering != null ? ' is-entering' : '') : ' is-clearing', t = f.hidden ? f.entering : f.clearing;
  return `<span class="fog-veil${cls}"${t != null ? ` style="animation-delay:-${Math.round(t)}ms"` : ''} aria-hidden="true"></span>`;
}
function unmaskChangeling(m, uid){
  const c = m && m.engine && m.engine.allBoardCards ? [...m.engine.allBoardCards(m.players[1]), ...m.engine.allBoardCards(m.players[2])].find(x=> String(x.uid)===String(uid)) : null;
  if(!c) return false;
  const d = getCardDefs()[c.defId]; if(!d || !d.effects || !d.effects.changeling) return false;
  if(!m.unmasked) m.unmasked = new Set();
  if(m.unmasked.has(String(uid))) return false;
  m.unmasked.add(String(uid));
  return true;
}
function ui11ShieldChip(tile){ return tile ? tile.querySelector('.badges .ab-unit-shield.is-live:not(.vis4-shield-out)') : null; }
function unitLightKindOf(c, d){
  const e = (d && d.effects) || {};
  if(Number(e.immolation) > 0) return 'fire';
  if(e.illuminate || e.lantern) return 'aura';
  if(c && (c.isLeader || c.gladiatorLeader || (matchState && c.uid === matchState.leaderUid))) return 'leader';
  return null;
}
function trTfName(d){ const tf = d && d.effects && d.effects.transform; return tf && tf.name && TRANSFORM_ICON[tf.name] && tf.name !== 'lycanthropy' ? tf.name : null; }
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
function releaseArrivalHold(m, uid){
  if(!m || !m._arrivalHold || !m._arrivalHold.delete(String(uid))) return false;
  if(!m._arrivalHold.size) m._arrivalCollapse = null;
  return true;
}
function showResourceTipAbove(targetEl, defId, cx, cy){
  if(!pitchAllowedIn(typeof matchState!=='undefined' ? matchState : null)){ try{ hideResourceTip(); }catch(e){} return; }
  const tip = document.getElementById('graveyardDragTip');
  if(!tip || !defId || (!targetEl && cx==null)) return;
  const {resource, amount} = pitchYieldOf(defId);
  const meta = PITCH_RESOURCE_META[resource] || PITCH_RESOURCE_META.lumber;
  const spent = pitchSpentNow();
  tip.classList.toggle('is-spent', spent);
  tip.innerHTML = spent ? `<b>+${amount} ${meta.glyph}</b><small>${_t('Already pitched this turn')}</small>` : `<b>+${amount} ${meta.glyph}</b><small>${escapeHtml(RESOURCE_LABEL[resource] || 'Lumber')}</small>`;
  tip.hidden = false;
  positionResourceTipAbove(targetEl, cx, cy);
}
function hideResourceTip(){
  const tip = document.getElementById('graveyardDragTip');
  if(tip) tip.hidden = true;
  const z = document.getElementById('dropDiscard'); if(z) z.classList.remove('pitch-hot');
}
function dbgJ(kind, data){ try{
  if(!dbgOn()) return; const m = typeof matchState !== 'undefined' ? matchState : null;
  if(m && m.players && !m.fxLib && !m.testKit) dbgStart(m); if(!dbgCur) return;
  const e = [Date.now() - dbgCur.t0, kind, m ? m.round || 0 : 0, dbgPhase(m)]; if(data !== undefined) e.push(data);
  dbgCur.log.push(e); if(dbgCur.log.length > 4000) dbgCur.log.splice(100, 1000);
  if(!dbgSaveT) dbgSaveT = setTimeout(dbgSave, 1500);
}catch(e){} }
function ribShieldBreakVfx(rib, track, k, atFrac){
  const col = ARMOUR_LAYER_COLOURS[Math.min(ARMOUR_LAYER_COLOURS.length - 1, k)], x = Math.max(4, Math.min(96, atFrac * 100));
  const v = document.createElement('span'); v.className = 'bf-sh-break'; v.setAttribute('aria-hidden', 'true'); v.style.left = x.toFixed(1) + '%'; v.style.setProperty('--sh-a', col[0]); v.style.setProperty('--sh-b', col[1]);
  const dir = rib.classList.contains('bf-hp-mine') ? -1 : 1;
  v.innerHTML = Array.from({length: 9}, (_, i)=> `<i class="bsb-shard" style="--dx:${Math.round((Math.random() * 2 - 1) * 34)}px; --dy:${dir * -Math.round(10 + Math.random() * 26)}px; --rot:${Math.round(Math.random() * 360)}deg; --s:${(.6 + Math.random() * .7).toFixed(2)}"></i>`).join('');
  rib.appendChild(v);
  if(v.animate){
    v.querySelectorAll('.bsb-shard').forEach(sh=> sh.animate([{opacity:1, transform:'translate(-50%,-50%) scale(var(--s)) rotate(0)'}, {opacity:0, transform:'translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) scale(0) rotate(var(--rot))'}], {duration:520 + Math.random() * 220, easing:'cubic-bezier(.2,.7,.4,1)', fill:'forwards'}));
  }
  setTimeout(()=> v.remove(), 900);
}
function ui31ShellPop(el){
  if(!el || ui27Away() || (typeof fxLevel === 'function' && fxLevel() === 'none')) return null;
  try{ el.querySelectorAll(':scope > .ui31-shell-pop').forEach(x=> x.remove()); }catch(e){}
  const s = document.createElement('div'); s.className = 'ui31-shell-pop'; s.setAttribute('aria-hidden', 'true');
  s.innerHTML = typeof EmojiStyle !== 'undefined' && EmojiStyle ? EmojiStyle.html('🐢') : '🐢';
  el.appendChild(s); setTimeout(()=>{ try{ s.remove(); }catch(e){} }, 1100); return s;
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
function burnAwayVfx(el, ms){
  if(!el || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return false;
  el.style.setProperty('--burn-ms', ms + 'ms');
  el.style.setProperty('--burn-mask', BURN_MASKS.mask);
  el.style.setProperty('--burn-glow', BURN_MASKS.glow);
  const glow = document.createElement('span'); glow.className = 'burn-glow'; glow.setAttribute('aria-hidden', 'true');
  for(let i = 0; i < 6; i++){
    const f = 0.15 + i*0.12, e = document.createElement('i');
    e.style.left = (8 + ((i*37)%84) + Math.random()*6) + '%'; e.style.bottom = Math.max(2, (1.2*f - 0.1)*100) + '%';
    e.style.animationDelay = Math.round(ms*f) + 'ms'; glow.appendChild(e);
  }
  el.appendChild(glow);
  el.classList.add('burning');
  return true;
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
      .add(()=>{ biomePuff(el); impactDust(el); try{ SoundKit.knockOut(); }catch(e){} }, fall*.94);
  }
  return true;
}
async function resolveRoundCore(opts){
  const m = matchState; if(!m||m.over||m.resolving||m._coachWait) return;
  m._rrCombatDone = false;
  const retry = (m._rrFails||0) > 0;
  if(!retry) await waitForBlockingCoach(m);
  if(m.forcedWinner == null && !retry) await waitForMatchFx(m);
  if(matchState !== m || m.over || m.resolving) return;
  m.resolving = true; document.documentElement.classList.add('bw-resolving'); syncFightTimeScale(m); updateControlsDisabled();
  const gen = m._rrGen = (m._rrGen || 0) + 1; m._rrRound0 = m.round; m._rrBeat = performance.now();
  dbgJ('phase', 'fight');
  fightSafe(()=> ui14SyncFumes(m), 'ui14SyncFumes');
  const events = [];
  m.displayHqHp = {A: m.players[1].hq.hp, B: m.players[2].hq.hp};
  m.displayHqShield = {A: m.players[1].hq.shield||0, B: m.players[2].hq.shield||0};
  m.replayCards = {};
  m.replayRows = {
    1: {left: m.players[1].row.left.map(c=>c.uid), center: m.players[1].row.center.map(c=>c.uid), right: m.players[1].row.right.map(c=>c.uid)},
    2: {left: m.players[2].row.left.map(c=>c.uid), center: m.players[2].row.center.map(c=>c.uid), right: m.players[2].row.right.map(c=>c.uid)},
  };
  [1,2].forEach(pid=>{
    ['left','center','right'].forEach(side=>{
      m.players[pid].row[side].forEach(c=>{
        m.replayCards[c.uid] = {slot:c.slot, gladiatorLeader:!!c.gladiatorLeader, isLeader:!!c.isLeader  , atk:c.atk, rallyBonus:c.rallyBonus||0, worshipBonus:c.worshipBonus||0, phaseAtk:c.phaseAtk||0, ...pl1AuraSnap(c)  , shellUntil:c.shellUntil, shellArmor:c.shellArmor||0, armorLoss:c.armorLoss||0, tempered:c.tempered||0, magicArmorLoss:c.magicArmorLoss||0  , readyDone:!!c.readyDone, devoured:!!c.devoured, carnageSeen:c.carnageSeen||0  , bloomDeath:!!c.bloomDeath  , momentumKills:c.momentumKills||0  , tempHp:c.tempHp||0, shield:c.shield||0, thornsBonus:c.thornsBonus||0, inspired:c.inspired||0, dauntN:c.dauntN||0  , daunts:(c.daunts||[]).map(x=> ({n:x.n}))  , hp:c.hp, maxHp:c.maxHp, poison:c.poison||0, bleed:c.bleed||0, scar:c.scar||0, stunned:!!c.stunned, defId:c.defId, wait:c.wait||0, chained:!!c.chained, chains:c.chains||0  , frozen:c.frozen||0, permafrost:c.permafrost||0  , asleep:c.asleep||0, paralyzed:c.paralyzed||0, blind:c.blind||0, smoke:c.smoke||0, tipsy:c.tipsy||0, confused:c.confused||0, shocked:c.shocked||0, corrode:c.corrode||0, exposed:c.exposed||0, creativity:c.creativity||0, prayerTokens:c.prayerTokens||0, staggered:c.staggered||0, bound:c.bound||0, webbed:c.webbed||0, pinDown:c.pinDown||0  , lassoed:c.lassoed||0, cowering:!!c.cowering  , brittle:c.brittle||0  , hardened:c.hardened||0, emboldened:c.emboldened||0  , exploit:c.exploit||0, sk1Atk:c.sk1Atk||0, vulnerable:c.vulnerable||0, feeble:c.feeble||0  , ffCounters:c.ffCounters||0  , inspTokens:c.inspTokens||0, pounceSpent:!!c.pounceSpent, helmetGone:!!c.helmetGone      , _hasteQuick:!!c._hasteQuick  , ...sk3Snap(c)  , toxin:c.toxin||0, gpoison:c.gpoison||0  , en5On:c._en5On||''  , ctxOn:c._ctxOn||''  , hibernating:!!c.hibernating  , invisible:c.invisible||0, invincible:c.invincible||0, irradiation:c.irradiation||0, inBloom:!!c.inBloom, bloomed:!!c.bloomed, bloomCopy:!!c.bloomCopy  , packChain:c.packChain||0, packChainBonus:c.packChainBonus||0, revivedOnce:!!c.revivedOnce, rememberSpent:!!c.rememberSpent, water:c.water||0, burn:c.burn||0  , crowned:!!c.crowned, transformed:!!c.transformed  , ...eq2Snap(c)  };
      });
    });
  });
  [1,2].forEach(pid=> ['left','center','right'].forEach(side=> m.players[pid].row[side].forEach(c=>{ const rc = m.replayCards[c.uid]; if(rc){ rc.sk2Berries = c.sk2Berries||0; rc.sk2Scavenge = c.sk2Scavenge||0; rc.sk2Salvage = c.sk2Salvage||0; } })));
  m.replayReserve = null; m._replayResUids = [];
  if(reserveRowsOf(m)){ m.replayReserve = {};
    [1, 2].forEach(pid=>{ const pl = m.players[pid]; m.replayReserve[pid] = (pl.reserve || []).map(rw=>{ const o = {};
      Object.keys(rw).forEach(sl=>{ const c = rw[sl]; if(!c) return; o[sl] = c.uid; m.replayCards[c.uid] = Object.assign({}, c, {slot:Number(sl), reserveCard:c}); m._replayResUids.push(c.uid); }); return o; }); }); }
  if(m.engine.setSuddenDeath) m.engine.setSuddenDeath(m.round >= SUDDEN_DEATH_ROUND && !(m.raidRoundCap && m.raidRoundCap <= SUDDEN_DEATH_ROUND) && !m.coop  , m.round >= SUDDEN_DEATH_CASTLE_ROUND ? 2 : 1);
  setupEnemyBehaviour(m);
  const eng19HandPid = viewerHandPid(m), eng19Before = new Set(((m.players[eng19HandPid] || {}).hand || []).map(h=> h.uid));
  m._coinRound = m.engine.coinHolder ? m.engine.coinHolder() : null;
  let over = (m.forcedWinner!=null) ? true : (opts && opts.run) ? !!opts.run(events) : m.engine.resolveCombat(m.players, m.sideOf, m.stats, events, firstPidOf(m));
  if(over && m.mode === 'rogue') expeditionDecideNow(m);
  m._eng19HandHold = new Set(((m.players[eng19HandPid] || {}).hand || []).map(h=> h.uid).filter(u=> !eng19Before.has(u)));
  m._rrCombatDone = true; m._needsCommit = false; m._rrFails = 0;
  if(QUEST_COUNTING_MODES.has(m.mode)) bumpQuestCounter('unitsDefeated', events.filter(ev=> ev.type==='death' && ev.side==='B').length);
  fightSafe(()=> loot1Roll(m, events), 'loot1Roll');
  if(QUEST_COUNTING_MODES.has(m.mode) && events.some(ev=> ev.type==='hatch' && ev.side==='A' && ev.fromDefId==='egg-red-dragon')) steamUnlock('RED_DRAGON_HATCHED');
  if(m.mode !== 'sandbox') (m._csEv || (m._csEv = [])).push(events);
  const mainEvents = settleDeathsEarly(groupForkLines(events.filter(ev=> ev.type!=='waitTick' && ev.type!=='ready' && ev.type!=='hatch' && !emptyHealEvent(ev))));
  anim2MarkMultiStrike(mainEvents);
  clearArrivalHold(m);
  const waitEvents = events.filter(ev=> ev.type==='waitTick' || ev.type==='ready' || ev.type==='hatch');
  if(events.some(ev=> ev.type==='hit' || ev.type==='hitHQ')) await showFightSign();
  const removeUidFromReplayRow = (side, uid)=>{
    const rr = m.replayRows[side==='A'?1:2];
    ['left','center','right'].forEach(lane=>{
      const idx = rr[lane].indexOf(uid);
      if(idx!==-1) rr[lane].splice(idx,1);
    });
  };
  let lastVfxKind = null;
  battlefieldCameraFollowedThisRound = false;
  m._cl = null;
  m.movedUids = new Set();
  m._replayEvents = mainEvents;
  for(let evIdx=0; evIdx<mainEvents.length; evIdx++){
    const ev = mainEvents[evIdx];
    if(m._rrGen !== gen) return; m._rrBeat = performance.now();
    m._replayIdx = evIdx;
    if(ev.type==='triggerFired' && ev.hook==='onKill' && !ev._early && killMarks.has(String(ev.uid))){ await Promise.race([launchKillMark(ev.uid), sleep(600)]); if(matchState !== m) return; }
    if(ev._early){ lastVfxKind = vfxKindOf(ev); continue; }
    if(ev.type==='hit' || ev.type==='hitHQ'){ panCameraToShowUid(ev.attUid); if(ev.attUid!=null) m.movedUids.add(String(ev.attUid)); }
    if((ev.type==='hit' && ev.targetUid!=null && unmaskChangeling(m, ev.targetUid)) || (ev.type==='hit' && ev.attUid!=null && unmaskChangeling(m, ev.attUid))){
      const who = ev.type==='hit' && m.unmasked.has(String(ev.targetUid)) ? ev.targetUid : ev.attUid;
      setTimeout(()=>{ try{ if(matchState===m) renderBoard({}); const el = boardCardEl(who); if(el){ floatText(el, '🎭 Changeling!', 'ft-reveal'); el.classList.add('changeling-unmask'); setTimeout(()=> el.classList.remove('changeling-unmask'), 900); } }catch(e){} }, 380);
    }
    if(!m.lastHurtBy) m.lastHurtBy = {};
    if(ev.type==='hit' && ev.targetUid!=null) m.lastHurtBy[ev.targetUid] = ev.dmgType || ((getCardDefs()[ev.attDefId]||{}).dmgType) || 'physical';
    else if(ev.type==='poisonTick') m.lastHurtBy[ev.uid] = 'poison';
    else if(ev.type==='bleedTick') m.lastHurtBy[ev.uid] = 'bleed';
    if(ev.type==='death' && ev.uid!=null && m._pendingImpacts && m._pendingImpacts[String(ev.uid)]){
      const pr = m._pendingImpacts[String(ev.uid)]; delete m._pendingImpacts[String(ev.uid)];
      if(!pr.landed){ await Promise.race([pr, sleep(1600)]); await sleep(Math.max(60, Math.round(220 / ((matchState && matchState.speedMult) || 1)))); }
      if(matchState !== m) return;
    }
    if(cleaveIsSide(ev) && !(m._cl && String(m._cl.att)===String(ev.attUid) && evIdx <= m._cl.ri)){
      const pl = cleavePlan(mainEvents, evIdx);
      if(pl){ const slots = cleaveSlots(ev, mainEvents[pl.mi], pl.ri >= 0 ? mainEvents[pl.ri] : null);
        if(slots){ m._cl = {att:ev.attUid, t0:performance.now(), mi:pl.mi, ri:pl.ri, slots, step:Math.max(18, Math.round(200 / ((matchState && matchState.speedMult) || 1)))}; ev._cleave = 'L'; ev._cleaveSlots = slots; ev._cleaveSlot = slots[0]; } }
    } else if(m._cl && (evIdx === m._cl.mi || evIdx === m._cl.ri)){
      const k = evIdx === m._cl.mi ? 1 : 2; ev._cleave = k === 1 ? 'M' : 'R'; ev._cleaveSlot = m._cl.slots[k];
      const wait = m._cl.t0 + k*m._cl.step - performance.now(); if(wait > 0) await sleep(wait);
      if(matchState !== m) return;
    }
    if(av1CineOf(ev)){ const a = av1CinePlay(ev, m); if(a.on){ await a.climax; if(matchState !== m || m._rrGen !== gen) return; } }
    if(ev.type==='death' && m.loot1) fightSafe(()=> loot1Spawn(m, ev.uid, boardCardEl(ev.uid), true), 'loot1Spawn');
    pushLog(ev); renderVfxForEvent(ev);
    if(ev._cleave === 'L' || (ev._cleave === 'M' && m._cl && m._cl.ri >= 0)){   }
    else { const nx = mainEvents[evIdx+1]; const rapid = nx && nx.sweep && (nx.type==='hit' || nx.type==='evaded') && nx.attUid === ev.attUid && (ev.type==='hit' || ev.type==='evaded');
      const forkNext = !!(nx && ev.forkSwing != null && nx.forkSwing === ev.forkSwing && FORK_LINE_TYPES.has(nx.type));
      if(forkNext){ await sleep(Math.max(16, Math.round(30 / ((matchState && matchState.speedMult) || 1)))); } else {
      const killNow = !rapid && !ev._cleave && ev.type==='hit' && ev.targetUid!=null && lethalDeathFollows(mainEvents, evIdx);
      const pi = killNow && m._pendingImpacts && m._pendingImpacts[String(ev.targetUid)];
      const stag = !pi && m.raidFull ? raidStaggerNext(ev, nx, over) : 0;
      if(pi){ if(!pi.landed) await Promise.race([pi, sleep(1600)]); await sleep(Math.max(16, Math.round(40 / ((matchState && matchState.speedMult) || 1)))); }
      else if(stag) await sleep(stag);
      else if(m.raidFull && raidStrikeEv(ev) && nx && nx.type==='death' && m._pendingImpacts && m._pendingImpacts[String(nx.uid)]){
        const rpi = m._pendingImpacts[String(nx.uid)]; if(!rpi.landed) await Promise.race([rpi, sleep(1600)]); await sleep(Math.max(16, Math.round(40 / raidSpeedOf()))); }
      else if(m.raidFull && raidStrikeEv(ev)) await sleep(raidStrikeBeatMs());
      else if(m.raidFull && ev.type==='death') await sleep(raidDeathBeatMs());
      else if(m.coop && !rapid) await sleep(dungeon1GapMs(ev, nx, delayForEvent(ev, lastVfxKind), m.speedMult || 1, raidLowFx()));
      else await sleep(rapid ? Math.max(18, Math.round(300 / ((matchState && matchState.speedMult) || 1))) : delayForEvent(ev, lastVfxKind)); } }
    if(ev._cleave === 'R' || (ev._cleave === 'M' && m._cl && m._cl.ri < 0)) m._cl = null;
    lastVfxKind = vfxKindOf(ev);
    if(over && (ev.type==='hitHQ' || (ev.type==='fieldTick' && ev.field==='volleyCastle')) && m.displayHqHp && (m.displayHqHp.A<=0 || m.displayHqHp.B<=0)){
      await cd1FinaleHold(m);
      const rest = mainEvents.slice(evIdx+1); rest.forEach(e=> pushLog(e));
      const lateDeaths = rest.filter(e=> e.type==='death' && !e.revives && e.uid!=null && boardCardEl(e.uid));
      if(lateDeaths.length){
        lateDeaths.forEach(e=>{ fightSafe(()=> loot1Spawn(m, e.uid, boardCardEl(e.uid), true), 'loot1Spawn'); try{ renderVfxForEvent(e); }catch(_){} });
        await sleep(Math.round(650 / Math.max(1, m.speedMult||1)));
        lateDeaths.forEach(e=>{ fightSafe(()=> loot1Spawn(m, e.uid, boardCardEl(e.uid)), 'loot1Spawn'); removeUidFromReplayRow(e.side, e.uid); });
      }
      break;
    }
    if(ev.type==='death' && !ev.revives){
      const dyingEl = boardCardEl(ev.uid);
      if(dyingEl){
        const r = dyingEl.getBoundingClientRect();
        lastDeathOrigin = {x:r.left+r.width/2, y:r.top+r.height/2};
        fightSafe(()=> loot1Spawn(m, ev.uid, dyingEl), 'loot1Spawn');
      }
      removeUidFromReplayRow(ev.side, ev.uid);
      if(m.replayReserve) raidReplayReserveDrop(m, ev.side, ev.uid);
      renderBoard({collapseLandingUids:[]});
    } else if(ev.type==='collapseIn'){
      const rr = m.replayRows[ev.side==='A'?1:2];
      const idx = rr[ev.fromSide].indexOf(ev.uid);
      if(idx!==-1) rr[ev.fromSide].splice(idx,1);
      rr.center.push(ev.uid);
      renderBoard({collapseLandingUids:[ev.uid]});
    } else if(ev.type==='spawn' && ev.cause==='shieldCall'){
      const pid = ev.side==='A'?1:2, rr = m.replayRows[pid], u = ev.uids && ev.uids[0];
      if(rr && u!=null){
        let lane = ev.lane, idx = rr[lane] ? rr[lane].indexOf(ev.nearUid) : -1;
        if(idx===-1){ for(const ln of ['left','center','right']){ const k = rr[ln].indexOf(ev.nearUid); if(k!==-1){ lane = ln; idx = k; break; } } }
        if(idx!==-1){
          rr[lane].splice(idx, 1, u);
          if(ev.toLane===lane) rr[lane].splice(idx + 1, 0, ev.nearUid);
          else if(ev.toLane==='left' && lane==='center') rr.left.unshift(ev.nearUid);
          else rr[ev.toLane].push(ev.nearUid);
          if(m.replayCards[ev.nearUid] && ev.toSlot!=null) m.replayCards[ev.nearUid].slot = ev.toSlot;
        }
        if(!m.replayCards[u]){
          const liveCard = ['left','center','right'].map(ln=> (m.players[pid].row[ln]||[]).find(c=>c.uid===u)).find(Boolean);
          if(liveCard) m.replayCards[u] = {slot: ev.fromSlot!=null ? ev.fromSlot : liveCard.slot, atk:liveCard.atk, rallyBonus:0, worshipBonus:0, phaseAtk:0, hp:liveCard.hp, maxHp:liveCard.maxHp, poison:0, bleed:0, scar:0, stunned:false, defId:liveCard.defId, wait:0, chained:false, frozen:0, asleep:0, paralyzed:0, blind:0, shocked:0, corrode:0, staggered:0, ...replayGuardSnap(liveCard)};
        }
        const originEl = ev.dogUid!=null ? boardCardEl(ev.dogUid) : null;
        if(originEl){ const r = originEl.getBoundingClientRect(); pendingEntranceOrigins.set(String(u), {x:r.left + r.width/2, y:r.top + r.height/2, rotate:0, kind:'spawn'}); }
        renderBoard({attackSpawnLandingUids:[u]});
      }
    } else if(ev.type==='spawn' && (ev.cause==='onAttackedSpawn' || ev.cause==='onDeathSpawn' || ev.cause==='triggerSpawn')){
      try{ noteShinySpawn(matchState, ev); }catch(e){}
      const pid = ev.side==='A'?1:2;
      const rr = m.replayRows[pid];
      let placements = ev.placements || (ev.uids ? ev.uids.map(u=>({uid:u, lane:ev.lane, row:ev.row, slot:ev.slot})) : []);
      const rowPl = placements.filter(p=> p && p.lane == null && p.row != null);
      if(rowPl.length){
        const nearEl = ev.nearUid != null ? boardCardEl(ev.nearUid) : null, nr = nearEl && nearEl.getBoundingClientRect();
        const from = nr && nr.width ? {x: nr.left + nr.width/2, y: nr.top + nr.height/2, rotate: Math.random()*16-8} : (ev.cause === 'onDeathSpawn' && lastDeathOrigin ? Object.assign({rotate: 0}, lastDeathOrigin) : null);
        if(ev.cause === 'onDeathSpawn') lastDeathOrigin = null;
        rowPl.forEach(p=>{ try{ raidReplayReserveSpawn(m, pid, p, ev, from); }catch(e){} });
        rowPl.forEach(p=> pendingEntranceOrigins.delete(String(p.uid)));
        await sleep(spawnEntranceSettleMs(rowPl.length, m.speedMult));
        if(matchState !== m) return;
      }
      placements = placements.filter(p=> p && rr && p.lane != null && rr[p.lane]);
      if(placements.length){
        placements.forEach(({uid:u, lane}, i)=>{
          let at = rr[lane].length;
          if(ev.nearUid!=null){
            const nearIdx = rr[lane].indexOf(ev.nearUid);
            if(nearIdx!==-1) at = nearIdx + 1 + i;
          }
          rr[lane].splice(at, 0, u);
          if(!m.replayCards[u] && !['left','center','right'].some(ln=> (m.players[pid].row[ln]||[]).some(c=> c.uid===u))){
            const sd = getCardDefs()[ev.defId] || {}, near = ev.nearUid!=null ? m.replayCards[ev.nearUid] : null;
            if(sd.id || ev.defId) m.replayCards[u] = {slot: near && near.slot!=null ? near.slot + (near.slot < 0 ? -1 : 1) * (i + 1) : null, atk:sd.attack||0, rallyBonus:0, worshipBonus:0, phaseAtk:0, hp:sd.health||1, maxHp:sd.health||1, poison:0, bleed:0, scar:0, stunned:false, defId:ev.defId, wait:sd.wait||0, chained:false, frozen:0, asleep:0, paralyzed:0, blind:0, tipsy:0, confused:0, shocked:0, corrode:0, staggered:0, shield: ((sd.effects||{}).shield ? (+(sd.effects||{}).shield || 1) : 0)};
          }
          if(!m.replayCards[u]){
            const liveCard = (m.players[pid].row[lane]||[]).find(c=>c.uid===u);
            if(liveCard) m.replayCards[u] = {slot:liveCard.slot, atk:liveCard.atk, rallyBonus:liveCard.rallyBonus||0, worshipBonus:liveCard.worshipBonus||0, phaseAtk:liveCard.phaseAtk||0, ...pl1AuraSnap(liveCard)  , hp:liveCard.hp, maxHp:liveCard.maxHp, poison:liveCard.poison||0, bleed:liveCard.bleed||0, scar:liveCard.scar||0, stunned:!!liveCard.stunned, defId:liveCard.defId, wait:liveCard.wait||0, chained:!!liveCard.chained, frozen:liveCard.frozen||0, asleep:liveCard.asleep||0, paralyzed:liveCard.paralyzed||0, blind:liveCard.blind||0, tipsy:liveCard.tipsy||0, confused:liveCard.confused||0, shocked:liveCard.shocked||0, corrode:liveCard.corrode||0, staggered:liveCard.staggered||0, ...replayGuardSnap(liveCard)};
          }
        });
        const spawnUids = (ev.cause==='onAttackedSpawn' || ev.cause==='triggerSpawn') ? placements.map(p=>p.uid) : [];
        if((ev.cause==='onAttackedSpawn' || ev.cause==='triggerSpawn') && ev.nearUid!=null){
          const originEl = boardCardEl(ev.nearUid);
          if(originEl){
            const r = originEl.getBoundingClientRect();
            const cx = r.left + r.width/2, cy = r.top + r.height/2;
            placements.map(p=>p.uid).forEach(u=> pendingEntranceOrigins.set(String(u), {x:cx, y:cy, rotate: Math.random()*16-8, kind: ev.kind === 'bulwark' ? 'rise' : 'spawn'  }));
          }
        } else if(ev.cause==='onDeathSpawn' && lastDeathOrigin){
          const {x:cx, y:cy} = lastDeathOrigin;
          placements.map(p=>p.uid).forEach(u=> pendingEntranceOrigins.set(String(u), {x:cx, y:cy, rotate: Math.random()*16-8, kind:'spawn'}));
          lastDeathOrigin = null;
        }
        noteSpawnOrigins([ev]);
        renderBoard({collapseLandingUids:[], attackSpawnLandingUids: spawnUids});
        await sleep(spawnEntranceSettleMs(placements.length, m.speedMult));
      }
    }
  }
  m._replayEvents = null;
  if(battlefieldCameraFollowedThisRound) recenterBattlefieldPan(0);
  if(!over && matchState === m) await roundEndSettle(m);
  if(matchState !== m) return;
  if(waitEvents.length && !over){
    const laneOfUid = (pid, uid)=>{
      const rr = m.replayRows && m.replayRows[pid];
      if(rr) for(const lane of ['left','center','right']) if(rr[lane].includes(uid)) return lane;
      return 'center';
    };
    const LANE_RANK = {left:0, center:1, right:2};
    const sortedWaitEvents = waitEvents.slice().sort((a,b)=>{
      const sideRank = (ev)=> ev.side==='B' ? 0 : 1;
      if(sideRank(a)!==sideRank(b)) return sideRank(a)-sideRank(b);
      const pidOf = (ev)=> ev.side==='A' ? 1 : 2;
      const laneRank = (ev)=> LANE_RANK[laneOfUid(pidOf(ev), ev.uid)] ?? 1;
      return laneRank(a)-laneRank(b);
    });
    const waitReplayPromise = (async ()=>{
      let lastWaitVfxKind = null;
      for(const ev of sortedWaitEvents){
        if(m._rrGen !== gen) return; m._rrBeat = performance.now();
        pushLog(ev); renderVfxForEvent(ev);
        await sleep(delayForEvent(ev, lastWaitVfxKind));
        lastWaitVfxKind = vfxKindOf(ev);
      }
    })();
    await Promise.all([showNextTurnBanner(), waitReplayPromise]);
  }
  m.replayRows = null;
  raidReplayReserveEnd(m);
  if(m.displayHqHp){ m.displayHqHp.A = Math.max(0, m.players[1].hq.hp); m.displayHqHp.B = Math.max(0, m.players[2].hq.hp); }
  if(m.displayHqShield){ m.displayHqShield.A = m.players[1].hq.shield||0; m.displayHqShield.B = m.players[2].hq.shield||0; }
  if(m.displayHqHp) try{ updateHqHpDisplay('A'); updateHqHpDisplay('B'); }catch(e){}
  let dungeonAdvanced = false;
  if(m.dungeon && m.players[1].hq.hp > 0 && m.dungeon.wave < m.dungeon.waves.length - 1 && m.forcedWinner == null){
    const killed = m.players[2].hq.hp <= 0, timeUp = (m.round - m.dungeon.startRound + 1) >= m.dungeon.cfg.roundLimit;
    if(killed || timeUp){ advanceDungeonWave(m, killed ? 0 : Math.max(0, m.players[2].hq.hp)); over = false; dungeonAdvanced = true; }
  }
  if(m.coop && over && !dungeonAdvanced && m.forcedWinner == null && m.players[1].hq.hp > 0 && m.players[2].hq.hp <= 0 && fightSafe(()=> dungeon1Advance(m), 'dungeon1Advance')){
    over = false; dungeonAdvanced = true;
    fightSafe(gdRenderCoopBar, 'gdRenderCoopBar');
    await dungeon2Clear(m); if(matchState !== m) return;
    fightSafe(()=> dungeon2Travel(m), 'dungeon2Travel');
    await dungeon1PartBanner(m.coop.T); if(matchState !== m) return;
    try{ updateHqHpDisplay('B'); const castle = hqTileEl('B'); if(castle){ castle.classList.remove('castle-pop'); void castle.offsetWidth; castle.classList.add('castle-pop'); } }catch(e){}
  }
  m.ending = !!over;
  const finalRender = renderBoard({collapseLandingUids:[]});
  if(finalRender && finalRender.hadNewEntrants) await sleep(420);
  if(over) revealBoardCardsAtEnd();
  if(dungeonAdvanced){ try{ dungeonWaveVfx(m); }catch(e){} await sleep(900); if(m.coop) await dungeon2Recycle(m); }
  requestAnimationFrame(()=> settleStrayBoardCards()); setTimeout(settleStrayBoardCards, 900);
  if(m._rrGen !== gen) return; m._rrBeat = performance.now();
  if(!over && !dungeonAdvanced && m.forcedWinner==null && m.enemyBehaviour && m.enemyBehaviour!=='neverSurrender' && enemyIsSpent(m, events)){
    if(m.enemyBehaviour==='surrender'){ if(enemySurrendersNow(m)){ m.forcedWinner = 1; m.endReason = 'surrender'; over = true; } }
    else if(!m.drawOffered){ m.drawOffered = true; setTimeout(()=>{ if(matchState===m && !m.over) showDrawOffer(m); }, 200); }
  }
  if(!over && m.mode!=='tutorial' && m.mode!=='sandbox' && !m.testKit && !m.coop){
    const sig = boardSignature(m.players);
    m.stallRounds = (sig===m.lastBoardSigForDraw && noActionsLeft(m.players)) ? (m.stallRounds||0)+1 : 0;
    m.lastBoardSigForDraw = sig;
    if((m.stallRounds >= STALL_ROUNDS_FOR_DRAW && (m.round >= STALL_DRAW_FROM_ROUND || m.raidRoundCap)) || m.round >= DRAW_ROUND_CAP){ m.forcedWinner = 0; m.endReason = m.round >= DRAW_ROUND_CAP ? 'cap' : 'stalled'; over = true; }
    if(!over && m.raidRoundCap && m.round >= m.raidRoundCap){ m.forcedWinner = 0; m.endReason = 'raidTime'; over = true; }
  }
  if(!over && m.coop && m.raidRoundCap && m.round >= m.raidRoundCap){ m.forcedWinner = 0; m.endReason = 'raidTime'; over = true; }
  if(over){
    noteMatchResultDecided(m);
    const p1dead = m.players[1].hq.hp<=0, p2dead = m.players[2].hq.hp<=0;
    m.winner = (m.forcedWinner!=null) ? m.forcedWinner : ((p1dead&&p2dead)?0:(p1dead?2:1));
    if(m.mode === 'rogue') settleExpeditionFight(m);
    dbgJ('end', {winner: m.winner, reason: m.endReason || null}); dbgUpload('end');
    if(m.xpBefore == null) m.xpBefore = loadXp().xp;
    try{ if(!m.resultLogged){ m.resultLogged = true; pushLog({type:'matchResult', winner:m.winner, reason:m.endReason || null, castle: m.forcedWinner==null && (p1dead || p2dead)}); } }catch(e){}
    let castleFall = null;
    if(m.winner===1 && p2dead && m.forcedWinner==null && m.mode!=='sandbox'){ try{ castleFall = castleCrumble(hqTileEl('B')).catch(()=>{}); m._crumbling = 'B'; await sleep(380); }catch(e){} }
    else if(m.winner===2 && p1dead && m.forcedWinner==null && m.mode!=='sandbox'){ const h = {wait:0}; fxHook('castleFallMine', hqTileEl('A'), h); if(h.wait){ castleFall = sleep(h.wait); m._crumbling = 'A'; await sleep(Math.min(h.wait, 380)); } }
    if(m.mode!=='sandbox') await showEndSign(m);
    if(castleFall){ await castleFall; if(m._crumbling) noteCastleGone(m._crumbling); m._crumbling = null; }
    m.over = true; expQuestSay();
    try{ cos2FightEnd(m); }catch(e){}
    try{ recordCardStatsForMatch(m); }catch(e){}
    setTimeout(revealBoardCardsAtEnd, 60); setTimeout(revealBoardCardsAtEnd, 700);
    if(m.reopenSkirmishEditor) pendingSkirmishReopen = m.reopenSkirmishEditor;
    if(m.mode!=='pc' && m.mode!=='sandbox' && m.mode!=='tutorial' && m.mode!=='coop' && m.mode!=='rogue'   && !(m.mode==='conquest' && (m.adminTest || m.proFight))) recordMatchResult(m.winner, m.mode);
    try{ if(!['pc','sandbox','tutorial','liveRanked','rogue'].includes(m.mode) && !m.adminTest && !m.towerReplay && !m.rewardDuplicate && !(m.freeRetry && m.winner !== 1)) heroAwardBattle(m); }catch(e){}
    if(QUEST_COUNTING_MODES.has(m.mode) && m.mode!=='liveRanked'){
      try{ recordRecentOpponent({name: m.opponentName || (m.conquestNode && m.conquestNode.name) || (m.raidBoss && m.raidBoss.name) || 'Computer', mode: m.mode, deck: opponentDeckFromMatch(m), result: m.winner===1 ? 'win' : (m.winner===2 ? 'loss' : 'draw'), standard: !!m.standard || undefined, myDeck: m.standard ? 'Standard deck' : ((getActiveDeck() || {}).name || undefined)}); }catch(e){}
    }
    if(m.winner===1 && QUEST_COUNTING_MODES.has(m.mode) && !m.towerReplay && !m.rewardDuplicate && !m.proFight){
      awardXp(3);
      bumpQuestCounter('wins', 1);
      if(m.mode==='conquest') bumpQuestCounter('conquestWins', 1);
      if(m.mode==='pvp') bumpQuestCounter('pvpWins', 1);
      try{ const nd = m.mode==='conquest' && m.conquestNode, bk = nd ? baseKind(nd.kind || 'skirmish') : '';
        if(nd && nd.challenge) bumpQuestCounter('challengeClears', 1);
        if(bk === 'elite' || bk === 'boss' || bk === 'finalboss') bumpQuestCounter('bossWins', 1);
        res4TrailNoteDeckWin(activeDeckId); }catch(e){}
    }
    if(m.winner!==1 && QUEST_COUNTING_MODES.has(m.mode) && !m.towerReplay && !m.rewardDuplicate && !m.proFight && !m.adminTest && !m.freeRetry  ) awardXp(1);
    if(m.mode!=='pc' && m.mode!=='conquest' && m.mode!=='sandbox' && m.mode!=='tutorial' && m.mode!=='coop' && m.mode!=='rogue'  ) logMatchHistory(m);
    if(m.mode==='tutorial' && m.winner!==1 && !m.adminTest) noteTutorialProgress({level:3, lostAt:Date.now()});
    if(m.mode==='tutorial' && m.winner===1){
      const firstTime = !loadTutorialDone();
      const m1 = CONQUEST_MAPS.find(x=>x.id==='m1');
      if(firstTime){
        const pick = m.tutorialFaction || loadFactionChoice() || 'both';
        m.rewardCardIds = tutorialRewardIds();
        m.unlockedFights = m1.nodes.filter(n=> (n.requires||[]).includes('tutorial')).map(n=>({mapId:'m1', key:n.key, node:n}));
        m.unlockedActivities = [
          {icon:'🗺️', label:'Conquest', tip:'The campaign map: fight your way across regions, earn cards and currency, and unlock new areas.'},
          {icon:'🃏', label:'Your starter deck', tip:'A 20-card deck built from your faction’s cards — tweak it any time in Deck.'},
          {icon:'⛺', label:'What comes next', tip:'Win on the Outskirts to find the Camp (your deck). The Nest waits further down the road on Map 3, the Notices on Map 4.'},
        ];
      } else {
        m.unlockedFights = []; m.unlockedActivities = [];
      }
      const p = loadConquestProgress();
      const nxt = m1.nodes.find(n=> n.kind!=='tutorial' && (n.requires||[]).includes('tutorial') && !p.completed.includes(conquestNodeId('m1', n.key)));
      m.nextBattle = nxt ? {mapId:'m1', key:nxt.key, node:nxt} : null;
    }
    try{ if(m.mode==='conquest' && typeof cheat2FightEnd === 'function') cheat2FightEnd(m); }catch(e){}
    if(m.mode==='conquest' && m.fightSession) setTimeout(()=> handInFight(m), 0);
    if(m.mode==='conquest' && m.winner!==1 && m.conquestNode && !m.adminTest){ try{ m.conquestRankEarned = lossRankFor(m); }catch(e){} freeRetryNote(m); }
    if(m.mode==='conquest' && m.winner!==1 && m.conquestNode && !m.adminTest && !m.dungeonOutcome){ try{ const dm = CONQUEST_MAPS.find(x=> x.id === m.conquestNode.mapId);
      if(isDailyDungeonMap(dm)){ const reached = dungeonFloorProgress(dm).done + 1; dungeonRunLost(dm.id); m.dungeonOutcome = {lost:true, keyLost: !!m.dungeonKeyStaked, floor: reached, best: dungeonBestFloor(dm.id)}; try{ refreshTopbarDungeonKey(currentTab); }catch(e){} } }catch(e){} }
    if(m.mode==='conquest' && m.winner!==1 && m.towerEnergyPaid > 0 && !m.towerRefunded && !m.rewardDuplicate){ m.towerRefunded = m.towerEnergyPaid;
      try{ const st = settleEnergy(); st.current += m.towerEnergyPaid; saveEnergyState(st); refreshEnergyHud(); }catch(e){} }
    if(m.mode==='conquest' && m.winner===2 && m.conquestNode && !m.adminTest && !m.raidersTook){ try{ const fn = findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId);
      if(fn && fn.node && fn.node.ambush && !loadDialogueFlags()['raiders_ran_off']){ setDialogueFlag('raiders_ran_off', true); const want = ambushTheftRoll(), have = Math.max(0, Math.floor(myCurrencies.gold || 0)), n = Math.min(have, want);
        if(n > 0){ myCurrencies.gold = have - n; saveCurrencies(); } m.raidersTook = {n, want}; } }catch(e){} }
    if(m.mode==='conquest' && m.winner===1 && m.conquestNode && !m.adminTest && m.towerReplay){
      try{ const rank = conquestRankFor(m, (findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node || m.conquestNode); completeConquestNode(m.conquestNode, rank); m.conquestRankEarned = rank; }catch(e){}
      m.unlockedFights = []; m.unlockedActivities = []; m.nextBattle = null;
    }
    try{ settleBlossoms(m); }catch(e){}
    if(m.rewardDuplicate){   }
    else if(m.mode==='conquest' && m.winner===1 && m.conquestNode && !m.adminTest && !m.towerReplay){
      const preProgress = loadConquestProgress();
      const preId = conquestNodeId(m.conquestNode.mapId, m.conquestNode.nodeId);
      const dunMap = CONQUEST_MAPS.find(x=> x.id === m.conquestNode.mapId), dunNode = isDailyDungeonMap(dunMap) ? dunMap.nodes.find(n=> n.key === m.conquestNode.nodeId) : null;
      const isFirstClear = dunNode ? (dunNode.floor || 0) > dungeonBestFloor(dunMap.id) : !preProgress.completed.includes(preId);
      m.conquestFirstClearNow = !!isFirstClear;
      fightRewardBegin(m, isFirstClear);
      if(m.towerEnergyPaid > 0) bumpQuestCounter('energyConquest', m.towerEnergyPaid);
      if(dunNode && !m.dungeonOutcome){ try{ const gl = dungeonGoldLeavesFor(dunMap.id, dunNode.floor, isFirstClear); if(gl > 0){ fightGrant(m, 'gems', gl); m.conquestGemsEarned = gl; } }catch(e){} }
      if(dunNode && !m.dungeonOutcome){ try{ dungeonFloorWon(dunMap.id, dunNode.floor); m.dungeonOutcome = {won:true, floor: dunNode.floor}; refreshTopbarDungeonKey(currentTab); }catch(e){} }
      try{ cardRewardsClaimed(); }catch(e){}
      const rank = conquestRankFor(m, (findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node || m.conquestNode);
      const unlockBefore = snapshotUnlocks();
      completeConquestNode(m.conquestNode, rank);
      if(m.autoplay && rankAtLeast(rank, 'S')) noteAutoS(preId);
      try{ markBeaten(Object.keys(((findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node||{}).deck || {})); }catch(e){}
      m.conquestRankEarned = rank;
      const rewardTier = nodeRewardTier((findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node || m.conquestNode);
      if(rewardTier){
        const base = isFirstClear ? rewardTier.first : rewardTier.repeat;
        const bm = isFirstClear || rewardTier.dungeonPay ? 0 : ((RANK_MULT[rank] || 1) - 1), bonus = {gold: Math.round((base.gold||0)*bm), dust: Math.round((base.dust||0)*bm)};
        if(base.blossoms > 0){ grantCurrency('blossoms', base.blossoms); m.conquestBlossomsEarned = (m.conquestBlossomsEarned||0) + base.blossoms; }
        const payout = {gold: (base.gold||0) + bonus.gold, dust: (base.dust||0) + bonus.dust};
        if(payout.gold>0) fightGrant(m, 'gold', payout.gold);
        if(payout.dust>0) fightGrant(m, 'dust', payout.dust);
        m.conquestRewardEarned = {gold:payout.gold, dust:payout.dust, isFirstClear, rankBonus: (bonus.gold || bonus.dust) ? Object.assign({rank}, bonus) : null};
        if(!isFirstClear) m.conquestFirstClearPast = {gold: rewardTier.first.gold, dust: rewardTier.first.dust, cards: nodeFirstClearCardIds(m.conquestNode.mapId, m.conquestNode.nodeId)};
      }
      const claimedSet = cardRewardsClaimed();
      const openNode = (findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node || m.conquestNode;
      const opening = isFirstClear && openNode && (openNode.firstOneCard || openNode.firstFactionPack) ? openNode : null;
      if(!claimedSet.has(preId) && !(opening && opening.firstFactionPack)){
        const cardIds = nodeFirstClearCardIds(m.conquestNode.mapId, m.conquestNode.nodeId).slice(0, opening ? 1 : Infinity), gotBefore = cardRewardGotIds(preId), rwNode = (findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node || m.conquestNode;
        const give = [], wait = [];
        cardIds.filter(id=> !gotBefore.includes(id)).forEach(id=>{ const need = cardRewardRankFor(m.conquestNode.mapId, rwNode, id); (!need || rankAtLeast(rank, need) ? give : wait).push({id, rank: need}); });
        give.forEach(g=> unlockCardForPlayer(g.id, 'conquestReward'));
        if(give.length){ m.conquestCardsEarned = give.map(g=> g.id); markCardRewardGot(preId, m.conquestCardsEarned); }
        if(wait.length) m.conquestCardsNeedRank = wait;
        else markCardRewardsClaimed(preId);
      }
      if(isFirstClear){
        if(mapIdAt(3) && m.conquestNode.mapId===mapIdAt(3) && !loadDialogueFlags()['egg:first']){ setDialogueFlag('egg:first', true); grantEgg('water', mapIdAt(3)); }
      }
      try{ const bn = (findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node; const bk = bn && baseKind(bn.kind||'');
        if(isFirstClear && bn && (bk === 'boss' || bk === 'finalboss' || bn.ender)){ const defs = getCardDefs();
          const base = Object.keys(defs).filter(id=>{ const d = defs[id]; if(!d || d.token || d.test || d.hero || id === 'wandering-traveller' || d.cardType === 'materia' || (d.cost||0) > 0) return false; const src = cardSourceOf(d); return src && src.kind === 'base' && !isUnattainable(d); });
          if(base.length){ const n = id=> ((myCardCopies && myCardCopies[id]) || []).length; base.sort((a,b)=> n(a) - n(b) || a.localeCompare(b));
            const few = base.filter(id=> n(id) === n(base[0])), pickId = few[Math.floor(Math.random()*few.length)];
            if(unlockCardForPlayer(pickId, 'bossBaseGift')){ m.conquestCardsEarned = (m.conquestCardsEarned||[]).concat(pickId); m.conquestBaseGift = pickId; } } } }catch(e){}
      try{ const bn = (findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node;
        const sure = guaranteedMap1Egg(bn, m.conquestNode.mapId, isFirstClear);
        const egg = sure || rollEggDrop(bn, m.conquestNode.mapId, isFirstClear); if(egg) m.conquestEggDrop = egg; }catch(e){}
      try{ const bn = (findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node, bk = bn && baseKind(bn.kind||'');
        if(!isFirstClear && bn && (bk === 'boss' || bk === 'finalboss' || bn.ender) && RANK_ORDER.indexOf(rank) >= RANK_ORDER.indexOf('S')){
          const cs = Object.values(CHARACTER_DEFS).filter(ch=> ch && ch.unlockMap === m.conquestNode.mapId);
          cs.forEach(ch=> addCastleDuplicate(ch.id, 1)); if(cs.length) m.conquestCastleDrops = (m.conquestCastleDrops||[]).concat(cs.map(ch=> ({id:ch.id, kind:'spare'}))); } }catch(e){}
      try{ const en = mapEnderNodeOf(m.conquestNode.mapId); const hn = (findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node; if(isFirstClear && en && hn && en.key === hn.key){ const cs = Object.values(CHARACTER_DEFS).filter(ch=> ch && !ch.drop && ch.unlockMap === m.conquestNode.mapId); if(cs.length) m.conquestCastleDrops = (m.conquestCastleDrops||[]).concat(cs.map(ch=> ({id:ch.id, kind:'new', why:'ender'}))); } }catch(e){}
      try{ const cd = rollCastleDrop(m.conquestNode.mapId, (findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node); if(cd && CHARACTER_DEFS[cd.id]) m.conquestCastleDrops = (m.conquestCastleDrops||[]).concat([{id:cd.id, kind:cd.kind === 'new' ? 'new' : 'spare'}]); }catch(e){}
      try{ const kb = rollKibble((findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node, isFirstClear); if(kb){ myCurrencies.kibble = (myCurrencies.kibble||0) + kb; saveCurrencies(); m.conquestKibbleEarned = kb; } }catch(e){}
      try{ const ki = grantSkirmishKitItem(m.energyPaid); if(ki) m.conquestKitItem = ki; }catch(e){}
      try{ const bn = (findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node; if(isFirstClear && bn && bn.grantsItem){ const bi = grantBossKitItem(); if(bi) m.conquestBossKitItem = bi; } }catch(e){}
      try{ const bt = rollBabyRescue((findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node || m.conquestNode); if(bt) m.conquestBabyEarned = bt; }catch(e){}
      try{ const sc = rollDragonScale(m.conquestNode.mapId, m.conquestNode.nodeId, rank); if(sc){ m.conquestScaleEarned = sc; setTimeout(()=>{ try{ showToast(TX('toast.a-dragon-scale', {index: sc.index, total: sc.total, line: sc.line}), 'ok'); }catch(e){} }, 1600); } }catch(e){}
      try{ const md = rollMateriaDrops((findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node || m.conquestNode, isFirstClear, rank); if(Object.keys(md).length) m.conquestMateriaEarned = md; }catch(e){}
      if(!opening) try{ const drops = rollConquestPackDrops((findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node || m.conquestNode, isFirstClear); if(drops.pack) m.conquestPackEarned = drops.pack; if(drops.newSub) m.conquestSubCollected = drops.pack; if(drops.cards && drops.cards.length) m.conquestCardsEarned = (m.conquestCardsEarned||[]).concat(drops.cards); }catch(e){}
      try{ const mapNo = mapNumberOf(m.conquestNode.mapId);
        if(opening && opening.firstOneCard){
          if(!(m.conquestCardsEarned||[]).length){ let id = teachingCardPick(); if(id && !grantOne(id, 'map0Win')) id = null; if(!id){ id = factionReward(); } if(!id){ id = trackPick(baseTrackPool()); if(id && !grantOne(id, 'map0Win')) id = null; } if(id) m.conquestCardsEarned = [id]; }
          const one = (m.conquestCardsEarned||[])[0];
          if(one){ m.conquestCardsEarned = [one]; const tk = teachingKeyOf(one); queueDeckSwap({id:one, teach:tk, forced:true, first:true}); if(tk) setDialogueFlag('teach:' + tk, true); }
        } else if(opening && opening.firstFactionPack){
          const fid = FACTION_PACKS[opening.firstFactionPack] ? opening.firstFactionPack : myFactionPackId();
          if(grantFactionPack(fid, 1).length || loadFactionPacks()[fid] > 0) m.conquestFactionPack = fid;
        } else if(mapNo != null && mapNo <= 1){
          const tid = teachingCardPick();
          if(tid && grantOne(tid, 'map0Win')){ m.conquestCardsEarned = (m.conquestCardsEarned||[]).concat([tid]); queueDeckSwap({id:tid, teach:teachingKeyOf(tid), forced:true}); setDialogueFlag('teach:' + teachingKeyOf(tid), true); }
          else if(mapNo === 0){
            if(isFirstClear && !(m.conquestCardsEarned||[]).length){ let id = factionReward(); if(!id){ id = trackPick(baseTrackPool()); if(id && !grantOne(id, 'map0Win')) id = null; } if(id) m.conquestCardsEarned = [id]; }
            (m.conquestCardsEarned||[]).forEach(id=> queueDeckSwap({id, natural:true})); }
          else (m.conquestCardsEarned||[]).forEach(id=> queueDeckSwap({id, natural:true}));
        } else (m.conquestCardsEarned||[]).forEach(id=> queueDeckSwap({id, natural:true}));
      }catch(e){}
      try{ if(isFirstClear && /elite|champion/.test(m.conquestNode.kind||'') && (wildpathRanks().b3||0) > 0 && wildpathsOpen()){ unlockCardForPlayer('iron-shard', 'materia'); setTimeout(()=>{ try{ showToast(TX('toast.prospector-1-iron-shard'), 'ok'); }catch(e){} }, 2000); } }catch(e){}
      try{ const bn = (findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node; if(isFirstClear && bn){ const got = grantItemRewardTokens(bn); if(got.length){ m.conquestItemTokens = got;
        if(got.includes('energyCapsule')) setTimeout(()=>{ try{ showToast(TX('toast.you-found-an-energy-capsule-tap', {ENERGY_CAPSULE_AMOUNT}), 'ok'); }catch(e){} }, 1800); } } }catch(e){}
      try{ const jr = advanceJourney(m.conquestNode.mapId, m.conquestNode.nodeId); if(jr){ m.conquestCardsEarned = (m.conquestCardsEarned||[]).concat(jr.cards); m.conquestJourney = jr; const J = SUBFACTION_JOURNEYS[jr.journey]; setTimeout(()=>{ try{ showToast((journeysAdminOnly() ? '🙈 [hidden] ' : '') + TX('toast.step-of', {icon: J.icon, name: J.name, step: jr.step, length: J.steps.length, v5: jr.done ? (J.ends ? '. Journey complete!' : '. The trail goes on past the Peak.') : ''}), 'ok'); }catch(e){} }, 1400); } }catch(e){}
      try{ const mi = mainConquestMaps().findIndex(mm=> mm.id === m.conquestNode.mapId); const bn = (findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node;
        void mi; void bn; }catch(e){}
      if(!opening) try{ const drop = rollSRankFind(m.conquestNode.mapId, rank); if(drop){ unlockCardForPlayer(drop, 'conquestRareFind'); m.conquestCardsEarned = (m.conquestCardsEarned||[]).concat(drop); m.conquestRareFind = drop; } }catch(e){}
      if(!opening) try{ const cd = rollCardDrop((findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node || m.conquestNode, m.conquestNode.mapId, {rank, firstClear: !!isFirstClear});   if(cd){ m.conquestCardsEarned = (m.conquestCardsEarned||[]).concat(cd); m.conquestCardDrop = cd; } }catch(e){}
      try{ lastMapEndPacks = null; const fp = grantMapFreePack(m.conquestNode.mapId, m.conquestNode.nodeId, isFirstClear); if(fp && fp.held) m.conquestPackHeld = fp.id; else if(fp) m.conquestFreePack = fp; if(lastMapEndPacks) m.conquestEndPacks = lastMapEndPacks;   }catch(e){}
      try{ const bx = baseCardBossGrowth((findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node || m.conquestNode, isFirstClear); if(bx) m.conquestBaseGrowth = bx; }catch(e){}
      setTimeout(()=>{ try{ maybeOfferErrand(); }catch(e){} }, 2600);
      setTimeout(()=>{ try{ maybeOpenPitching(); }catch(e){} }, 3400);
      try{ const nWon = (m.conquestCardsEarned||[]).length + ((m.conquestBaseGrowth && m.conquestBaseGrowth.copies) || []).length; if(nWon > 0) setTimeout(()=>{ try{ showToast(TX('toast.card-added-to-your-collection', {n: nWon, s: nWon===1?'':'s'}), 'ok'); }catch(e){} }, 1200); }catch(e){}
      { const d = diffUnlocks(unlockBefore, snapshotUnlocks(), m); m.unlockedFights = d.fights; m.unlockedActivities = d.acts; m.nextBattle = pickNextBattle(m, d.fights);
        m.openedMap = (d.acts.map(a=> CONQUEST_MAPS.find(x=> x.id === a.mapId)).find(x=> x && !x.sub) || {}).id || null; }
      if(['boss','raidboss','finalboss'].includes(baseKind(m.conquestNode.kind))){
        const metalFull = m.conquestNode.kind==='finalboss' ? 3 : 1, metalAmt = m.conquestFirstClearNow ? metalFull : econPay('conquestRepeat', 'metal', metalFull);
        fightGrant(m, 'metal', metalAmt);
        m.conquestMetalEarned = metalAmt;
      }
    } else if(m.mode==='raidOnline' && m.raidBoss){
      const won = m.winner===1;
      const strength = m.raidBoss.strength || 7;
      const { newRating, delta } = updateRatingForRaid(myRating, strength, won);
      myRating = newRating; saveRatingLocal(); cloudPushRating();
      m.raidRatingDelta = delta;
      m.raidRankAfter = rankForRating(myRating);
      if(won){
        const rGold = econPay('onlineRaid', 'gold', 30 + strength*13), rDust = econPay('onlineRaid', 'dust', 3 * (6 + Math.round(strength*2.2))), rMetal = econPay('onlineRaid', 'metal', 1);
        grantCurrency('gold', rGold); grantCurrency('dust', rDust); grantCurrency('metal', rMetal);
        m.raidRewardEarned = {gold:rGold, dust:rDust, metal:rMetal};
      }
      const bossDamageDealt = m.players[2] && m.players[2].hq ? Math.max(0, m.players[2].hq.maxHp - Math.max(0, m.players[2].hq.hp)) : 0;
      logRaidAttempt(m.raidBoss, won, m.round, bossDamageDealt);
    } else if(m.mode==='pvp'){
      settlePvpAfterMatch(m);
    } else if(m.mode==='async'){
      settleAsyncRunAfterMatch(m);
    } else if(m.mode==='raidOffline' && m.raidPart){
      settleRaidPartAfterMatch(m);
    } else if(m.mode==='raidOffline' && m.raidBoss){
      settleOfflineRaidAfterMatch(m);
    } else if(m.mode==='gauntlet'){
      const won = m.winner===1;
      let streak = won ? loadGauntletStreak()+1 : 0;
      const peakStreak = streak;
      if(won){
        const gGold = econPay('gauntlet', 'gold', 15 + streak*5), gDust = econPay('gauntlet', 'dust', 3 + streak);
        grantCurrency('gold', gGold); grantCurrency('dust', gDust);
        m.gauntletRewardEarned = {gold:gGold, dust:gDust};
        if(streak >= GAUNTLET_GOAL){
          const xg = econPay('gauntlet', 'gold', 100), xm = econPay('gauntlet', 'metal', 2);
          grantCurrency('gold', xg); grantCurrency('metal', xm);
          m.gauntletRunComplete = true;
          m.gauntletRewardEarned.gold += xg;
          m.gauntletRewardEarned.metal = xm;
          streak = 0;
        }
      }
      saveGauntletStreak(streak);
      const best = Math.max(loadGauntletBest(), peakStreak);
      saveGauntletBest(best);
      m.gauntletStreakAfter = streak;
      m.gauntletBestAfter = best;
    } else if(m.mode==='dungeon'){
      const run = loadDungeonRun();
      if(run){
        m.log.filter(ev=>ev && ev.type==='death' && ev.side==='A').forEach(ev=>{
          const defId = ev.defId;
          if(run.deckCounts[defId]>0){
            run.deckCounts[defId] -= 1;
            if(run.deckCounts[defId]<=0) delete run.deckCounts[defId];
          }
        });
        run.castleHp = Math.max(1, m.players[1].hq.hp);
        if(m.winner===1){
          if(run.stage >= DUNGEON_STAGE_COUNT){
            const dr = econPayAll('arenaDungeon', {gold:150, dust:30, metal:2});
            grantCurrency('gold', dr.gold); grantCurrency('dust', dr.dust); grantCurrency('metal', dr.metal);
            m.dungeonRunComplete = true;
            m.dungeonRewardEarned = dr;
            clearDungeonRun();
          } else {
            run.stage += 1;
            saveDungeonRun(run);
            m.dungeonStageAfter = run.stage;
            m.dungeonDeckLeft = dungeonDeckCount(run);
          }
        } else {
          m.dungeonRunFailed = true;
          m.dungeonStageReached = run.stage;
          clearDungeonRun();
        }
      }
    } else if(m.mode==='liveRanked' && m.liveRole==='host' && m.liveFriendly){
      if(sbClient && m.liveMatchId) sbClient.rpc('report_live_match_result', {p_match_id: m.liveMatchId, p_winner_id: m.winner===0 ? null : (m.winner===m.liveMySeat ? cloudUserId : m.liveOpponentId), p_player1_new_rating: null, p_player2_new_rating: null}).then(()=>{}, ()=>{});
    } else if(m.mode==='liveRanked' && m.liveRole==='host'){
      liveReportResult(m);
    }
    m.rewardRecorded = true;
  } else if(!(opts && opts.manual)){
    m.players[1].playedThisTurn=false; m.players[1].discardUsedThisTurn=false;
    m.players[2].playedThisTurn=false; m.players[2].discardUsedThisTurn=false;
    if(m.mode==='pc' || m.mode==='liveRanked'){ m.turnDone = {1:false,2:false}; m.active = m.mode==='liveRanked' ? liveFirstSeat(m.round + 1) : 1; }
    m.round += 1;
    if((m.round === SUDDEN_DEATH_ROUND || m.round === SUDDEN_DEATH_CASTLE_ROUND) && m.mode!=='tutorial' && !m.coop   && !(m.raidRoundCap && m.raidRoundCap <= m.round)){ const st = m.round >= SUDDEN_DEATH_CASTLE_ROUND ? 2 : 1; showSuddenDeathBanner(m, st);
      if(!(st >= 2 && (m.mode==='raidOnline' || m.mode==='raidOffline'))) try{ pushLog({type:'suddenDeath', stage:st, round:m.round}); }catch(e){} }
    const drawEvents = [];
    if(m.raidRoundCap && m.round === m.raidRoundCap && !m.raidLastTurnShown){ m.raidLastTurnShown = true; try{ pushLog({type:'raidLastTurn', round:m.round, coop: !!m.coop}); raidLastTurnBanner(m); }catch(e){} }
    fieldEffectOf(m);
    if(m.engine.roundStart && m.mode!=='tutorial' && m.mode!=='liveRanked') m.engine.roundStart(m.players, m.round, m.sideOf || (id=> id===1?'A':'B'), m.stats, drawEvents);
    if(m.raidFull) try{ raidSpecials(m, drawEvents); }catch(e){}
  if(m.raidFull) m._raidAlliesDue = true;
  if(m.raidFull) try{ raidBossUnit(m, drawEvents); }catch(e){}
  if(m.raidFull) try{ raidBossCommons(m, drawEvents); }catch(e){}
    { const chilled = drawEvents.filter(ev=> ev.type==='fieldTick' && ev.field==='frozen').map(ev=> ev.uid); if(chilled.length){ m._fieldChilled = chilled; try{ SoundKit.freezeChime(); }catch(e){} } }
    m.engine.draw(m.players[1], 1, 'A', m.stats, drawEvents);
    m.engine.draw(m.players[2], 1, 'B', m.stats, drawEvents);
    if(m._rogueRng) m._rogueRng.round(m.round);
    noteSpawnOrigins(drawEvents);
    try{ fieldGapStamp(drawEvents, m); }catch(e){}
    try{ funkyStamp(drawEvents, m); }catch(e){}
    try{ raidTideStamp(drawEvents, m); }catch(e){}
    const smackSt = m.raidFull ? fightSafe(()=> raidSmackStage(drawEvents, m)) : null;
    const tideAfter = smackSt && drawEvents.some(ev=> ev && ev.type === 'raidSmack') ? drawEvents.filter(raidTideEv) : [], tideHeld = new Set(tideAfter);
    const av1 = av1CineUpkeep(drawEvents, m); if(av1.on){ await av1.climax; if(matchState !== m || m._rrGen !== gen) return; }
    floatDetachDepth++; try{ drawEvents.forEach(ev=>{ pushLog(ev); if(smackSt && smackSt.defer(ev)) return; if(tideHeld.has(ev)) return; renderVfxForEvent(ev); if(smackSt) smackSt.played(ev); }); } finally { floatDetachDepth--; }
    if(!tideAfter.length) fightSafe(()=> raidTideCrests(drawEvents, m), 'raidTideCrests');
    try{ envCardsFire(drawEvents, m); }catch(e){}
    { const upMs = upkeepHoldMs(drawEvents, m);
      if((upMs > 0 || tideAfter.length || av1.on) && matchState === m){ m._upkeep = true; m._rrBeat = performance.now();   document.documentElement.classList.add('bw-upkeep'); showUpkeepChip();
        try{ await Promise.all([sleep(upMs), smackSt ? smackSt.wait().catch(()=>{}) : null, av1.done]);
          if(tideAfter.length && matchState === m){
            fightSafe(()=> raidTideCrests(tideAfter, m), 'raidTideCrests');
            floatDetachDepth++; try{ tideAfter.forEach(ev=> renderVfxForEvent(ev)); } finally { floatDetachDepth--; }
            await sleep(Math.round(900 / Math.max(1, m.speedMult || 1)) + fieldGapMaxMs(tideAfter, m)); } }
        finally { m._upkeep = false; document.documentElement.classList.remove('bw-upkeep'); hideUpkeepChip(); } }
      if(smackSt) fightSafe(()=> smackSt.end(), 'raidSmackStage'); }
    if(m.mode==='pvp'){ aiActNow(); setTimeout(()=>{ if(matchState===m && m.aiArrivalEvents) waitForBoardEntrances(1400).then(()=> replayAiArrivalEvents(m)); }, 0); }
  }
  if(m._rrGen !== gen) return;
  SoundKit.stopAll({graceMs: 450});
  if(m.over) battle1Finishing(m, false);
  if(m.over && m.loot1 && !m.loot1.paid){ try{ await loot1Gather(m); }catch(e){ console.warn('loot1', e); } if(matchState !== m) return; }
  if(m.over && m.winner === (m.mode==='liveRanked' ? m.liveMySeat : 1)){ try{ if(!(chest1ForMatch(m) && await chest1Play(chest1ItemsOfMatch(m)))) await playRewardReveal(m); }catch(e){ console.warn('reward reveal', e); } }
  m.resolving = false; document.documentElement.classList.remove('bw-resolving'); syncFightTimeScale(m); dbgJ('phase', 'turn');
  renderMatchUI();
  if(m._raidAlliesDue){ m._raidAlliesDue = false; if(m.raidFull && !m.over && matchState === m) try{ raidAlliesTurn(m, null); }catch(e){} }
  if(m._fieldChilled){ const ids = m._fieldChilled; m._fieldChilled = null; const wait = coldWaveVfx(m); setTimeout(()=> ids.forEach(icePulseVfx), 120 + wait); }
  if(!m.over) fightSafe(()=> ui14TurnGlow(), 'ui14TurnGlow');
  if(!m.over) [1, 2].forEach(p=>{ if((m.players[p].skipTurns||0) > 0) fxHook('turnSkipped', p===1 ? 'A' : 'B'); });
  if(!m.over && m.raidRoundCap) try{ u3TurnFlash(m); }catch(e){}
  if(!m.over && document.querySelector('.bounty-bubble')) bountyPeek();
  syncBountyHolding();
}
function roundEndPauseMs(m){ try{ if(!m || m.mode === 'sandbox' || m.testKit) return 0; if(navigator.webdriver && !window.__bwRoundPause) return 0; }catch(e){} return Math.round(ROUND_END_PAUSE_MS / Math.max(0.25, (m && m.speedMult) || 1)); }
function matchHasMoonCards(m){ return matchHasDefWhere(m, '_hasMoon', e=> e.moonborn || e.fullMoon || e.fullMoonGrant || (e.transform && transformCondsOf(e.transform).includes('fullmoon'))); }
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
function fieldArtKeyOfRow(row, fr){
  fr = fr || {}; const k = row && row.key;
  if(row && row.as) return (FIELD_AS[row.as] || {}).art || null;
  if(k === 'dark') return fr.dark === 'absolute' ? 'absolute' : fr.dark === 'pitch' ? 'pitch' : 'darkness';
  if(k === 'permaTide') return fr.rapids ? 'rapids' : 'permatide';
  if(k === 'boon' && row.selfish) return String(row.selfish).toLowerCase();
  if(k === 'lumberEvery' && /every 2 rounds/.test(row.text || '')) return 'lumberrush';
  const map = {gale:'gale', wind:'wind', cloudy:'cloudy', misty:'misty', night:'night', twilight:'twilight', highTide:'hightide', tideSpout:'tidespout',
    swampFever:'swampfever', freezing:'freezing', frost:'frost', frostbite:'frostbite', sandstorm:'sandstorm', heatwave:'scorching', scorching:'scorching',
    eruption:'eruption', lavaTide:'lavatide', petrify:'petrify', bossSurge:'surge', enemyOre:'mines', ashyAfter:'ashy', volcanoGlow:'volcanoglow', awash:'awash',
    lumberEvery:'timber', midsummer:'midsummer', dusk:'dusk', restless:'restless', firstBlood:'firstblood', actions:'doubletime', collapse:'collapse'};
  if(FIELD2[k]) return FIELD2[k].editor;
  if(k === 'eruption'){ let v = false; try{ v = volcanoRulesOn(fr); }catch(e){} if(!v) return 'scorched'; }
  return map[k] || null;
}
function tideSceneY(k){ return k === 'ebb' ? `calc(100% - ${12 - TIDE_EBB_OFFSET}px)` : (k === 'flow' || k === 'high') ? `-${TIDE_FLOOD_LIFT}px` : TIDE_SCENE_Y[k]; }
function tideSceneTarget(m){
  try{ if(!m || !m.engine || !m.engine.getTide || m.mode === 'tutorial' || m.mode === 'liveRanked' || !matchHasTide(m)) return 'none'; const t = m.engine.getTide(); return TIDE_SCENE_Y[t] ? t : 'none'; }catch(e){ return 'none'; }
}
function pitchLessonTip(m){
  if(!m || m.mode==='tutorial' || m.mode==='sandbox' || m.adminTest || !pitchAllowedIn(m)) return null;
  const next = PITCH_LESSON.find(t=> !coachSeen.has(t.id)); if(!next) return null;
  if(activePlayerId(m) !== viewerHandPid(m) || m.awaitingPass) return null;
  const me = pitchLessonMine(m);
  if(next.id === 'pl-need'){
    if(me.discardUsedThisTurn || !me.hand.length) return null;
    if(!pitchLessonCostly(m)) return null;
    if(!m._toldPitch){ m._toldPitch = true; try{ playDialogue(loadFactionChoice() === 'hummingbirds' ? 'pitch_lesson_h' : 'pitch_lesson_o'); }catch(e){} }
  }
  if(next.id === 'pl-do' && me.discardUsedThisTurn){ markCoachSeen('pl-do'); return PITCH_LESSON[2]; }
  if(next.id === 'pl-do' && !me.hand.length) return null;
  if(next.id === 'pl-do' && !pitchLessonSpare(m)){ if(m._plWaitRound === m.round) return null; m._plWaitRound = m.round; return PITCH_WAIT_TIP; }
  return next;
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
function ui16LookUnlocked(o){
  if(!o) return false;
  try{
    if(o.map && !conquestMapCleared(o.map)) return false;
    if(o.level && (playerLevelInfo().level || 0) < o.level) return false;
    if(o.firstWin && !(loadConquestProgress().completed || []).some(id=> !/tutorial/.test(id))) return false;
    if(o.cards && Object.keys(myCardCopies || {}).filter(k=> (myCardCopies[k] || []).length).length < o.cards) return false;
  }catch(e){ return false; }
  return true;
}
function avatarCustomizerHTML(){
  const av = loadAvatar();
  return `<div class="panel avatar-panel" id="avatarPanel">
    <h3>🎨 Your character</h3>
    ${ui16PlayerCardHTML(av, myProfile ? myProfile.name : 'Guest', {size: 84, cls: 'ui16-preview'})  }
    <button type="button" class="btn small cos2-wardrobe-btn" data-cos2-open="avatar">🎨 ${escapeHtml(TX('ui.cos2-wardrobe'))}</button>${''  }
    <div class="inv-label">Colour</div>
    <div class="avatar-swatches">${Registry.avatarColors().map(c=>`<button type="button" class="avatar-swatch ${c.id===av.color?'is-on':''}" data-av-color="${c.id}" style="--sw:${c.hex}" title="${escapeAttr(c.name)}" aria-label="${escapeAttr(c.name)}" aria-pressed="${c.id===av.color}"></button>`).join('')}</div>
    ${ui16LookPickerHTML(av)  }
    <p class="tk-hint">${escapeHtml(TX('ui.ui16-more-hint'))}</p>
  </div>`;
}
function wireAvatarCustomizer(){
  const panel = document.getElementById('avatarPanel'); if(!panel) return;
  panel.onclick = e=>{
    const b = e.target.closest('button'); if(!b || b.disabled) return;
    if(b.dataset.cos2Open){ const x = document.getElementById('pfCharClose'); if(x) x.click(); cos2OpenWardrobe(b.dataset.cos2Open); return; }
    const av = loadAvatar();
    if(b.dataset.avColor) av.color = b.dataset.avColor;
    else if(b.dataset.ui16Pick){ const [k, id] = b.dataset.ui16Pick.split(':'); if(!UI16_LOOK_KINDS.includes(k) || !ui16LookUnlocked(UI16_LOOKS[k].find(o=> o.id === id))) return; av[k] = id; }
    else return;
    saveAvatar(av);
    try{ livePushProgress(false); }catch(e){}
    const tmp = document.createElement('div'); tmp.innerHTML = avatarCustomizerHTML(); panel.replaceWith(tmp.firstElementChild); wireAvatarCustomizer();
    const top = document.querySelector('.profile-avatar'); if(top) top.innerHTML = avatarHTML(av, 72);
  };
}
function cos2DecoHTML(av){
  av = av || {}; const out = [];
  (Array.isArray(av.decor) ? av.decor : []).slice(0, 3).forEach((slug, i)=>{ const it = typeof slug === 'string' ? COS.item('decor:' + slug) : null; if(it) out.push(`<span class="cos2-deco is-d${i + 1}" aria-hidden="true">${cos2GlyphHTML(it)}</span>`); });
  const pet = typeof av.pet === 'string' ? COS.item('pet:' + av.pet) : null;
  if(pet) out.push(`<span class="cos2-deco is-pet${fxAtLeast('med') && !reducedMotion() ? ' is-idle' : ''}" aria-hidden="true">${cos2GlyphHTML(pet)}</span>`);
  return out.join('');
}
function cos2CloseWardrobe(){ const ov = document.getElementById('cos2Overlay'); if(!ov) return; ov.hidden = true; ov.innerHTML = ''; if(currentTab === 'profile') renderProfile(); }
function cos2WardrobeChange(e){
  const el = e.target;
  if(el.matches('[data-cos2-coll]')) COS.setProfile({showCollectionLevel: !!el.checked});
  else if(el.matches('[data-cos2-gstop],[data-cos2-gthree]')){ const ov = document.getElementById('cos2Overlay'), vals = [...ov.querySelectorAll('[data-cos2-gstop]')].map(x=> x.value), three = ov.querySelector('[data-cos2-gthree]').checked;
    cos2SetGrad(three ? vals : vals.slice(0, 2)); cos2RenderWardrobe(); return; }
  else if(el.matches('[data-cos2-showcase]')) COS.setProfile({showcaseCard: el.value || null});
  else return;
  try{ livePushProgress(false); }catch(err){}
}
function p3LookOf(pid, m){ m = m || matchState; return m && pid != null && pid !== localPid(m) ? p3Rival(m) : COS.myLook(); }
function isBossResults(m){ return !!(m && m.winner === 1 && !m.raidFull && m.mode !== 'pc' && m.mode !== 'tutorial' && m.conquestNode && CRIMSON_RESULT_KINDS.has(m.conquestNode.kind) && !towerResultsFloor(m)); }
function res3FanHTML(tiles, kind){
  const order = [], by = new Map();
  (tiles || []).forEach(t=>{ if(!by.has(t.key)){ by.set(t.key, []); order.push(t.key); } by.get(t.key).push(t); });
  const groups = order.map(k=>{ const g = by.get(k), n = g.length;
    if(n === 1) return `<div class="res3-g">${g[0].html}</div>`;
    const behind = Math.min(n - 1, 3), copy = g[0].copy || '';
    return `<div class="res3-g is-stack" style="--c:${behind}" role="group" aria-label="${escapeAttr(g[0].name + ' ×' + n)}">${Array.from({length: behind}, (_, i)=> `<div class="res3-copy" style="--k:${behind - i}" aria-hidden="true">${copy}</div>`).join('')}${g[0].html}<b class="res3-n" aria-hidden="true">×${n}</b></div>`; });
  return `<div class="rw-cards res3-fan res3-fan-${kind}" style="--g:${groups.length}">${groups.join('')}</div>`;
}
function uxgSeen(k, max){ try{ const o = JSON.parse(localStorage.getItem(UXG_KEY) || '{}'); return (o[k] || 0) >= (max || 1); }catch(e){ return false; } }
function logText(ev){
  if(emptyHealEvent(ev)) return null;
  if(ev && ev.type === 'climb') return null;
  { const fa = ev && ev.type === 'fieldTick' && ev.uid == null && ev.defId == null && fieldAsActive(ev.field); if(fa) return {cls:'', text:`${fa.icon} ${fa.name}`}; }
  if(ev && !ev.__t12 && revealTut12()) return tut12LogMask(logText(Object.assign({}, ev, {__t12: true})));
  const defs = getCardDefs();
  const nm = id=> defs[id] ? `${defs[id].icon} ${defs[id].name}` : id;
  { const w7 = en7LogText(ev, nm); if(w7) return w7; }
  { const w5 = en5LogText(ev, nm); if(w5) return w5; }
  { const w8 = en8LogText(ev, nm); if(w8) return w8; }
  { const w6 = en6LogText(ev, nm); if(w6) return w6; }
  { const g3 = sk3LogText(ev, nm); if(g3) return g3; }
  { const t20 = tf20LogText(ev, nm); if(t20) return t20; }
  { const q = eqLogText(ev, nm); if(q) return q; }
  { const q = eq2LogText(ev, nm); if(q) return q; }
  { const f3 = field3LogText(ev, nm); if(f3) return f3; }
  { const fk = fkLogText(ev, nm); if(fk) return fk; }
  { const g = giLogText(ev, nm); if(g) return g; }
  { const k = sk1LogText(ev, nm); if(k) return k; }
  { const k = sknew1LogText(ev, nm); if(k) return k; }
  { const k = sknew2LogText(ev, nm); if(k) return k; }
  { const k27 = eng27LogText(ev, nm); if(k27) return k27; }
  if(ev.type === 'mimic') return {cls:'', text:TX('ui.log-mimic', {name: nm(ev.fromDefId || ev.defId), ally: nm(ev.allyDefId), atk: ev.atk, hp: ev.maxHp})};
  if(ev.type === 'evolve') return {cls:'gold', text:TX('ui.log-evolve', {name: nm(ev.defId), base: nm(ev.fromDefId), atk: ev.atk, hp: ev.hp})};
  { const k2 = sk2LogText(ev, nm); if(k2) return k2.text ? k2 : null; }
  { const w = w2LogText(ev, nm); if(w) return w; }
  { const w = en4LogText(ev, nm); if(w) return w; }
  { const w = s17LogText(ev, nm); if(w) return w; }
  if(ev.type === 'rebuild') return rebuildLogText(ev, nm);
  { const f2 = field2LogText(ev, nm); if(f2) return f2; }
  switch(ev.type){
    case 'play': return {cls:'', text:`${sideLabel(ev.side)} played ${nm(ev.defId)}.`};
    case 'statusEnd': return {cls:'', text: ev.woke ? `${nm(ev.defId)} wakes up.` : `${nm(ev.defId)}: ${STATUS_END_NAMES[ev.status] || ev.status} wears off.`};
    case 'discard': {
      const meta = PITCH_RESOURCE_META[ev.resource] || PITCH_RESOURCE_META.lumber;
      const amt = ev.amount!=null ? ev.amount : 1;
      return {cls:'', text:`${sideLabel(ev.side)} discarded ${nm(ev.defId)} for +${amt} ${meta.glyph}.`};
    }
    case 'draw': return {cls:'', text: ev.side==='A' ? `${sideLabel(ev.side)} drew ${nm(ev.defId)}.` : `${sideLabel(ev.side)} drew a card.`};
    case 'phase': return {cls:'', text: ev.phase==='night' ? '🌙 Night falls.' : ev.phase==='twilight' ? '🌆 Twilight: day and night creatures are both awake.' : '☀️ Day breaks.'};
    case 'wind': return !ev.windy ? {cls:'', text:'🍂 The wind drops for a round.'} : {cls:'', text: `🌬️ Strong wind from side ${ev.from}: Tailwind for its Flyers (Speed 2).`};
    case 'dawn': return {cls:'', text:'🌅 Dawn: both sides draw a card.'};
    case 'remember': return {cls:'gold', text:`🕯️ ${sideLabel(ev.side)} spent ${ev.spent} Echo${ev.spent===1?'':'es'}: ${nm(ev.defId)} returns from the Removal Zone, +${ev.spent}/+${ev.spent}.`};
    case 'cage': return {cls:'', text:`⛓️ ${nm(ev.leaderDefId)} is caged on ${ev.side==='A' ? 'your' : 'the enemy'} board (${ev.hp} HP).`};
    case 'cageBroken': return {cls:'gold', text: ev.owner==='A' ? `🔓 The cage breaks: ${nm(ev.leaderDefId)} is free and joins your side!` : `🔓 The enemy breaks their leader's cage: ${nm(ev.leaderDefId)} joins them.`};
    case 'equip': return {cls:'gold', text:`⚒️ ${nm(ev.defId)} takes up ${nm(ev.equipDefId)}: +${ev.attack}/+${ev.health}.`};
    case 'devour': return {cls:'gold', text:`🫦 ${nm(ev.defId)} devours ${nm(ev.eatenDefId)}: +${ev.attack}/+${ev.health}.`};
    case 'sacrifice': return {cls:'poison', text:`⛧ ${sideLabel(ev.side)} sacrifices ${nm(ev.defId)} to summon ${nm(ev.forDefId)} (${ev.discount} cheaper).`};
    case 'beware': return {cls:'poison', text:`👁️ ${nm(ev.defId)} crawls out of the Removal Zone (${ev.darkness} Darkness).`};
    case 'mindControl': return {cls:'poison', text:`🎭 ${nm(ev.attDefId)} takes control of ${nm(ev.targetDefId)}.`};
    case 'stunPlayer': return {cls:'poison', text:`🔔 ${nm(ev.attDefId)}: ${ev.side==='A' ? 'the enemy skips' : 'you skip'} ${ev.turns>1 ? ev.turns + ' turns' : 'a turn'}.`};
    case 'curse': return {cls:'poison', text:`🜏 The ground under ${nm(ev.targetDefId)} is desecrated: ${ev.total} damage a round to whoever stands there.`};
    case 'curseTick': return {cls:'poison', text:`🜏 ${nm(ev.defId)} burns on cursed ground (${dnLogNum(ev.dmg, ev)}).`};
    case 'exaltTick': return {cls:'heal', text: '✨ ' + TX('ui.eng30-exalt-log', {name: nm(ev.defId), n: ev.heal})};
    case 'tide': if(ev.moonpull) return {cls:'', text:`🌙🌊 ${nm(ev.defId)}'s Moonpull: the Tide comes in. Flood!`};
      return {cls:'', text: ev.tide==='high' ? '🌊🌊 High Tide!' : ev.tide==='flow' ? '🌊 Flood: the tide goes in.' : '🐚 Ebb: the tide goes out.'};
    case 'wash': return ev.spout ? {cls:'', text:`⛲ The spout washes ${nm(ev.targetDefId)} back: +1 Wait${ev.dmg ? `, and ${dnLogNum(ev.dmg, ev)} 💧 water damage` : ''}.`} : {cls:'', text:`🌊 ${nm(ev.defId)} washes ${nm(ev.targetDefId)} back: +1 Wait.`};
    case 'irradiation': { const pts = (ev.points||[]).map(p=> p.kind==='hp' ? '−1 max Health' : p.kind==='atk' ? '−1 Attack' : p.what==='removed' ? `lost ${irrSkillName(p)}` : p.what==='weakened' ? `${irrSkillName(p)} weakened` : p.what==='narrowed' ? `${irrSkillName(p)} narrowed` : `${irrSkillName(p)} −1`);
      return {cls:'', text:`☢️ Radiation eats at ${nm(ev.defId)}: ${pts.join(', ') || 'nothing'}. ${ev.left} token${ev.left===1?'':'s'} left.`}; }
    case 'pounce': return {cls:'', text:`🐾 ${nm(ev.defId)} pounces (${ev.amount}).`};
    case 'positionBeam': return {cls:'', text: ev.lane === 'centre' ? TX('ui.log-position-beam-centre', {name: nm(ev.defId), n: ev.amount}) : ev.lane === 'edge' ? TX('ui.log-position-beam-edge', {name: nm(ev.defId), n: ev.amount}) : TX('ui.log-position-beam-side', {name: nm(ev.defId), n: ev.amount})};
    case 'spell': return {cls:'gold', text:`${sideLabel(ev.side)} cast ${nm(ev.defId)}: ${spellText(getCardDefs()[ev.defId])}`};
    case 'darkCast': return {cls:'', text: ev.on ? TX('ui.log-dark-cast', {name: nm(ev.defId)}) : TX('ui.log-dark-lift')};
    case 'fieldSet': return {cls:'gold', text:`${sideLabel(ev.side)} played ${nm(ev.defId)}: the field changes for ${ev.rounds} rounds.`};
    case 'fieldEnd': return {cls:'', text: ev.back ? 'The played field ends; the ground returns to how it was.' : 'The field clears.'};
    case 'fieldTick': return ev.field==='lavaTide' ? {cls:'', text:`🌋 A lava tide floods the column: ${nm(ev.defId)} takes ${dnLogNum(ev.dmg, ev)} 🔥 fire damage.`} : ev.field==='petrify' ? {cls:'', text:`🪨 ${nm(ev.defId)} turns to stone: no attack this round, and it takes half damage.`} : ev.field==='irradiated' ? {cls:'', text: ev.self ? `☢️ ${nm(ev.defId)} soaks in its own glow: +${ev.tokens||1} Irradiation.` : `☢️ ${nm(ev.srcDefId)} irradiates ${nm(ev.defId)}: +${ev.tokens||0} Irradiation.`} : ev.field==='tideSpout' ? {cls:'', text:`⛲ A tide-spout bursts up through the column${ev.tideIn ? ', and the Tide comes in' : ''}.`} : ev.field==='eruption' ? {cls:'', text:`🌋 The mountain erupts: ${nm(ev.defId)} takes ${dnLogNum(ev.dmg, ev)} 🔥 fire damage.`} : ev.field==='wildfireSweep' || ev.field==='scorchedSweep' ? {cls:'', text: TX('ui.fx-wildfire-sweep-log')}   : ev.field==='wildfire' ? {cls:'', text: TX('ui.fx-wildfire-log', {name: nm(ev.defId), n: dnLogNum(ev.dmg, ev)})}   : ev.field==='scorched' ? {cls:'', text:`🔥 The scorched ground burns ${nm(ev.defId)}: ${dnLogNum(ev.dmg, ev)} 🔥 fire damage.`} : ev.field==='comet' ? {cls:'', text:`☄️ A comet strikes ${nm(ev.defId)}: ${dnLogNum(ev.dmg, ev)} 🔥 fire damage.`} : ev.field==='cometRain' ? {cls:'', text:`☄️ Comets rain down${ev.left ? ` (${ev.left} more round${ev.left===1?'':'s'})` : ' (the last of them)'}.`} : ev.field==='eruptionReset' ? {cls:'', text:`🌋 The mountain settles: its odds reset, and comets will fall for ${ev.comets||3} rounds.`} : ev.field==='immolation' ? {cls:'', text:`🔥 ${nm(ev.srcDefId)} burns ${nm(ev.defId)} for ${dnLogNum(ev.dmg, ev)}.`} : ev.field==='frozen' ? {cls:'', text:`❄️ ${nm(ev.defId)} is chilled: a freeze counter, +${ev.freeze||ev.wait||1} on its clock.`} : ev.field==='heatwave' ? {cls:'', text:`🔥 ${nm(ev.defId)} wilts in the heat (${ev.dmg != null ? dnLogNum(ev.dmg, ev) : 1}).`} : ev.field==='swampFever' ? {cls:'', text:`🤢 ${nm(ev.defId)} catches swamp fever: +1 Poison.`} : ev.field==='freezing' ? {cls:'', text:`🧊 ${nm(ev.defId)} arrives frozen: a freeze counter, +1 on its clock.`} : {cls:'heal', text:`🌧️ ${nm(ev.defId)} heals ${ev.heal}.`};
    case 'overdraw': return {cls:'', text: `${sideLabel(ev.side)} had a full hand — ${nm(ev.defId)} went to the graveyard for +${ev.lumber||1} 🪵.`};
    case 'hit': {
      if(ev.source) return {cls:'', text:`🧪 ${ev.source} dealt ${ev.dmg} to ${nm(ev.targetDefId)}.`};
      if(ev.attDefId === 'castle') return {cls: ev.dmgType==='poison' ? 'poison' : '', text:`🏰 ${ev.side==='A' ? 'Your' : 'The enemy'} bramble hit ${nm(ev.targetDefId)} for ${DMG_NAME[ev.dmgType] ? dmgLogText(ev.dmg, ev.dmgType, ev) : dnLogNum(ev.dmg, ev) + (ev.dmgType && ev.dmgType!=='physical' ? ' ' + ev.dmgType + ' damage' : '')}.`};
      let elemNote = '';
      if(ev.elementalConvert==='poison') elemNote = ` — converted to ${ev.elementalAmount} Poison ☠ instead of direct damage`;
      else if(ev.elementalConvert==='decay') elemNote = ` (also -${ev.elementalAmount} Attack, Decay 🦠)`;
      return {cls:ev.armorBlocked?'armor':'', text:`${nm(ev.attDefId)} hit ${nm(ev.targetDefId)} for ${dmgLogText(ev.dmg, ev.dmgType, ev)}${ev.wet ? ` (Wet ${ev.wet}: +${ev.wet} 💧)` : ''}${ev.armorBlocked?' — blocked to 0 by Armor! 🛡':''}${ev.pierced?' (Pierce — Armor bypassed) 🗡':''}${ev.crit && ev.ambush?' 💥 Crit!':''}${ev.backstab?` 🗡️ Backstab +${ev.backstab}`:''}${ev.festerBonus?` (+${ev.festerBonus} Fester ☠)`:''}${ev.ruptureBonus?` (+${ev.ruptureBonus} Rupture 🩸)`:''}${ev.swipe?' (swipe)':''}${ev.sweep?' (sweep)':''}${elemNote}.`};
    }
    case 'hitHQ': return {cls:'', text:`${nm(ev.attDefId)} struck ${matchState&&matchState.mode==='pc' ? (ev.targetSide==='A'?"Player 1's":"Player 2's") : (ev.targetSide==='A'?'your':'the enemy')} bramble for ${dmgLogText(ev.dmg, ev.dmgType, ev)}${ev.swipe?' (swipe)':''}.`};
    case 'thorns': return {cls:'', text:`${nm(ev.fromDefId)}'s Thorns reflected ${dnLogNum(ev.dmg, ev)} onto ${nm(ev.targetDefId)}. 🌵`};
    case 'reflect': return {cls:'', text:`${nm(ev.fromDefId)}'s Reflect threw ${dnLogNum(ev.dmg, ev)} damage back at ${nm(ev.targetDefId)}. 🪞`};
    case 'pierceHQ': return {cls:'', text:`${nm(ev.attDefId)}'s Puncture went through for ${ev.dmg} bonus damage to ${matchState&&matchState.mode==='pc' ? (ev.targetSide==='A'?"Player 1's":"Player 2's") : (ev.targetSide==='A'?'your':'the enemy')} bramble. 🗡`};
    case 'overwhelmHQ': return {cls:'', text:`${nm(ev.attDefId)}'s Stampede carried ${ev.dmg} bonus damage into ${matchState&&matchState.mode==='pc' ? (ev.targetSide==='A'?"Player 1's":"Player 2's") : (ev.targetSide==='A'?'your':'the enemy')} bramble. 🐘`};
    case 'gash': return {cls:'bleed', text:`${nm(ev.attDefId)}'s Gash tore into ${nm(ev.targetDefId)} for +${ev.amount} bleed. 🩸`};
    case 'dynamite': return {cls:'', text:`🧨 ${nm(ev.defId)}'s dynamite goes off: ${ev.amount} damage to ${ev.hits} card${ev.hits===1?'':'s'} around it!`};
    case 'deflect': return {cls:'', text: ev.helmetGone ? TX('ui.eng27-log-helmet', {name: nm(ev.defId)}) : `🪖 The shot glances off ${nm(ev.defId)}'s helmet.`};
    case 'fuse': return null;
    case 'blindMiss': return {cls:'', text: ev.night ? `${nm(ev.attDefId)} can't see in the dark and misses! 🌙` : `${nm(ev.attDefId)} swings blindly and misses! 👁`};
    case 'tipsySwing': return {cls:'', text: ev.miss ? `${nm(ev.attDefId)} stumbles ${ev.drift<0?'left':'right'} into thin air 🍺` : `${nm(ev.attDefId)} lurches ${ev.drift<0?'left':'right'} and swings there instead 🍺`};
    case 'confusedWhiff': return {cls:'', text:TX('ui.log-confused-fumbles', {name: nm(ev.defId)})};
    case 'poisonTick': return {cls:'poison', text:`${nm(ev.defId)} took ${dnLogNum(ev.dmg, ev)} ☠️ poison damage. 🫧`};
    case 'penance': return {cls:'poison', text:`⛧ Penance for ${nm(ev.defId)}: ${ev.side==='A' ? 'your' : 'the enemy'} bramble pays ${ev.dmg != null ? ev.dmg : ev.amount}.`};
    case 'bloodTithe': return {cls:'bleed', text: ev.castle ? `⛧ Blood Tithe for ${nm(ev.defId)}: ${ev.side==='A' ? 'your' : 'the enemy'} bramble pays ${ev.dmg != null ? ev.dmg : ev.amount}.` : `⛧ Blood Tithe for ${nm(ev.defId)}: ${nm(ev.targetDefId)} takes ${ev.dmg != null ? ev.dmg : ev.amount}.`};
    case 'decayTick': return {cls:'poison', text:`${nm(ev.defId)} decayed for ${dnLogNum(ev.dmg, ev)} damage and -${ev.atk} Attack. 🦠`};
    case 'bleedTick': return {cls:'bleed', text:`${nm(ev.defId)} took ${dnLogNum(ev.dmg, ev)} 🩸 bleed damage. 🩸`};
    case 'rampart': return {cls:'', text:TX('ui.en3-log-rampart', {name: nm(ev.defId), n: ev.dmg != null ? ev.dmg : ev.share, b: ev.bramble != null ? ev.bramble : 0})};
    case 'brambleArmor': return {cls:'', text:TX('ui.en3-log-bramble-armor', {name: nm(ev.defId)})};
    case 'fortify': return {cls:'', text:TX('ui.e22-log-fortify', {name: nm(ev.defId), x: e22FortifyText(ev.parts)})};
    case 'boomerangThrow': return {cls:'quick', text:TX('ui.en3-log-boom-miss', {name: nm(ev.defId)})};
    case 'arrow': if(ev.style === 'drop') return {cls:'', text: ev.targetDefId ? TX('ui.bx-log-drop', {name: nm(ev.defId), target: nm(ev.targetDefId)}) : TX('ui.bx-log-drop-bramble', {name: nm(ev.defId)})};
      return {cls:'', text:`${nm(ev.defId)} looses ${ev.fire ? 'a flaming arrow 🔥🏹' : ev.ice ? 'an icy arrow 🧊🏹' : ev.volley ? 'a volley arrow 🏹' : ev.twin ? 'a twin shot 🏹🏹' : 'an arrow 🏹'}${ev.targetDefId ? ' at ' + nm(ev.targetDefId) : ' at the bramble'}`};
    case 'bolt': return {cls:'', text:`${nm(ev.defId)} spits ${({fire:'a fire bolt 🔥', acid:'an acid bolt 🧪', poison:'venom 🐍'  , ice:'an ice bolt ❄️', shock:'a shock bolt ⚡', water:'a water bolt 💧'  })[ev.element] || 'a bolt'}${ev.targetDefId ? ' at ' + nm(ev.targetDefId) : ' at the bramble'}`};
    case 'powder': return {cls: ev.element === 'poison' ? 'poison' : '', text:TX(ev.element === 'poison' ? 'ui.powder-log-poison' : ev.element === 'paralysis' ? 'ui.powder-log-paralysis'   : 'ui.powder-log-sleep', {name: nm(ev.defId), target: nm(ev.targetDefId)})};
    case 'boonFire': return {cls:'', text:TX('ui.df3-log', {boon: boonName(ev.boon), name: nm(ev.defId)})};
    case 'bossGimmick': return {cls:'', text:TX('ui.c11-' + ev.gimmick + '-log', {name: ev.defId ? nm(ev.defId) : '', n: ev.dmg || ev.heal || ev.shield || ev.shieldLost || ''})};
    case 'revive': return {cls:'gold', text:TX('ui.log-revive', {name: nm(ev.defId)})};
    case 'quiet': return ev.defId ? {cls:'', text:TX('ui.log-quiet-stills', {name: nm(ev.defId)})} : null;
    case 'collapseIn': return {cls:'', text:`${nm(ev.defId)} falls into the center from the ${ev.fromSide}. ➡`};
    case 'death': return {cls:'', text:`${nm(ev.defId)} died.`};
    case 'spawn': return ev.cause==='shieldCall' ? {cls:'', text:`A ${nm(ev.defId)} drops into place. 🛡️`} : {cls:'', text:`${nm(ev.defId)} ×${ev.count} spawned. 🐝`};
    case 'gold': return {cls:'gold', text:`${nm(ev.defId)} generated +${ev.amount} 🪙.`};
    case 'grace': return {cls:'grace', text:`${nm(ev.defId)} generated +${ev.amount} 🕊️.`};
    case 'devilry': return {cls:'devilry', text:`${nm(ev.defId)} generated +${ev.amount} ★.`};
    case 'stone': return {cls:'gold', text:`${nm(ev.defId)} generated +${ev.amount} 🪨.`};
    case 'lumber': return ev.rule ? {cls:'gold', text:`🪵 Timber Fair: ${sideLabel(ev.side)} gains +${ev.amount} Lumber.`} : ev.cause==='worthyDeath' ? {cls:'gold', text:`${nm(ev.defId)}'s fall gives ${sideLabel(ev.side)} +${ev.amount} 🪵.`}   : {cls:'gold', text:`${nm(ev.defId)} generated +${ev.amount} 🪵.`};
    case 'metal': return {cls:'gold', text:`${nm(ev.defId)} brought up +${ev.amount} 🔩 Metal.`};
    case 'uranium': return {cls:'gold', text:`${nm(ev.defId)} gave off +${ev.amount} ☢️ Uranium.`};
    case 'friction': return {cls:'', text:`${nm(ev.attDefId)} ground against ${nm(ev.targetDefId)} for ${dnLogNum(ev.dmg, ev)} (Friction ⚙️).`};
    case 'elementalEnergy': return {cls:'gold', text:`${nm(ev.defId)} generated +${ev.amount} ✨.`};
    case 'heal': if(ev.cause === 'nurse' || ev.cause === 'nursing') return {cls:'heal', text:TX('ui.eng52-log-nurse', {name: nm(ev.attDefId), target: nm(ev.targetDefId), n: ev.amount})};
      return {cls:'heal', text:`${ev.source ? '🧪 ' + ev.source : nm(ev.attDefId)} healed ${nm(ev.targetDefId)} for ${ev.amount} HP. 💚`};
    case 'chainBreak': return {cls:'gold', text:`${nm(ev.defId)}'s chains snapped — free to act again! ⛓`};
    case 'bounty': return {cls:'gold', text:`Bounty: ${nm(ev.fromDefId)} fell, ${sideLabel(ev.side)} gains +${ev.amount} 🪵.`};
    case 'suddenDeath': return {cls:'', text: ev.stage >= 2 ? `☠️ Sudden death II (round ${ev.round}): any damage to a bramble destroys it.` : `☠️ Sudden death (round ${ev.round}): any hit on a unit kills it, even one Armor would stop.`};
    case 'fullMoonRise': return {cls:'', text:'🌕 The full moon rises.'};
    case 'sap': return {cls:'heal', text:`${nm(ev.attDefId)} drained ${ev.amount} HP from the hit. 🩹`};
    case 'exile': return {cls:'exile', text:`${nm(ev.defId)} was exiled from ${ev.zone}. 🌫`};
    case 'render': return ev.daunt ? {cls:'', text:'😨 ' + TX('ui.en8-log-render', {name: nm(ev.attDefId), target: nm(ev.targetDefId), n: ev.amount})}   : {cls:'', text:`${nm(ev.attDefId)} lowered ${nm(ev.targetDefId)}'s Attack by ${ev.amount}. 📉`};
    case 'evaded': return {cls:'', text: ev.reason === 'smoke' ? `${nm(ev.attDefId)} swings into the smoke and misses ${nm(ev.targetDefId)}! 🌫️` : `${nm(ev.targetDefId)} evaded ${nm(ev.attDefId)}'s attack! 🌀`};
    case 'statusFx': {
      { const castleTxt = {logjam: ()=> `🪵 The Logjam holds up ${nm(ev.targetDefId)}: +${ev.amount} Wait.`, castleBolt: ()=> `🏹 A ballista bolt flies at ${nm(ev.targetDefId)} (${ev.amount}).`,
          castleThorns: ()=> `🌿 The Thorn Cage cuts ${nm(ev.targetDefId)} (${ev.amount}).`, herbHeal: ()=> `⚗️ The Herb Refinery mends ${nm(ev.targetDefId)} (+${ev.amount}).`,
          herbBane: ()=> TX('ui.eng28-herb-log', {name: nm(ev.targetDefId), n: ev.amount})  , castleSpawn: ()=> `🏰 ${ev.amount > 1 ? ev.amount + '× ' : ''}${nm(ev.targetDefId)} ${ev.amount > 1 ? 'pour' : 'slips'} out of the bramble.`}[ev.kind];
        if(castleTxt) return {cls: ev.kind==='herbHeal' ? 'heal' : '', text: castleTxt()}; }
      if(ev.kind === 'ctxSkill') return null;
      if(ev.kind === 'hugeLock') return {cls:'', text: TX(ev.gorge ? 'ui.sknew1-log-gorge' : 'ui.bloom2-log-huge', {name: nm(ev.targetDefId)})};
      if(ev.kind === 'exposedHit') return {cls:'', text:`🎯 ${nm(ev.targetDefId)} is Exposed: ${ev.crit === false ? 'the swing had crit already' : 'a crit'}, 1 counter used${ev.amount ? ` (${ev.amount} left)` : ' (none left)'}.`};
      if(ev.kind === 'creativity') return {cls:'', text:TX('ui.creativity-log', {who: nm(ev.attDefId), target: nm(ev.targetDefId), n: ev.amount||1})};
      if(ev.kind === 'prayer') return ev.offering ? {cls:'', text:TX('ui.prayer-offer-log', {name: nm(ev.targetDefId)})} : null;
      if(ev.kind === 'exposeFade') return {cls:'', text:`🎯 No enemy units left to strike ${nm(ev.targetDefId)}: its Expose ${ev.amount > 1 ? ev.amount + ' counters fade' : 'counter fades'}.`};
      { const u = ui32FieldLog(ev, nm); if(u) return u; }
      const kindText = {
        surge: `surges with the mountain's fire: +${ev.atk} Attack, +${ev.hp} Health 🌋`,
        poison: `poisoned ${nm(ev.targetDefId)} (+${ev.amount} ☠)`,
        expose: `exposed ${nm(ev.targetDefId)} 🎯 (+1 damage from its next ${ev.amount||1} hit${(ev.amount||1)===1 ? '' : 's'}, and they can't miss)`,
        stun: `stunned ${nm(ev.targetDefId)} 💫`,
        debuffAttack: `lowered ${nm(ev.targetDefId)}'s Attack by ${ev.amount}`,
        scar: `scarred ${nm(ev.targetDefId)} (+${ev.amount} 🗡)`,
        armorShred: `stripped ${ev.amount} Armor from ${nm(ev.targetDefId)} for good 🛡`,
        daunt: `daunted ${nm(ev.targetDefId)}: −${ev.amount} Attack until the end of next round 😨`,
        recoil: `took ${dnLogNum(ev.amount, ev)} recoil from its own swing 💢`,
        spite: `lashed back at ${nm(ev.targetDefId)} for ${ev.amount} (Spiteful) 😠`,
        counter: `counterattacked ${nm(ev.targetDefId)} for ${ev.amount} ↩️`,
        cleanse: ev.amount ? `cleansed ${ev.amount} ailment${ev.amount===1?'':'s'} ✨` : `cleansed itself of all ailments ✨`,
        stanch: `stopped ${ev.amount} Bleed with its healing 🩹`,
        healPoison: `healed away ${ev.amount} Poison${ev.left ? ` (${ev.left} left)` : ''} before any Health ☠`,
        shieldCall: `called a Guardian shield in front of ${nm(ev.targetDefId)} 🛡️`,
        grit: `toughened up from the fight (+${ev.amount}⚔) 💪`,
        shellUp: TX('ui.fix9-shell-log', {n: ev.amount}),
        unitShield: ev.attUid === ev.targetUid ? `raised a Shield: +${ev.amount} temporary Health (${ev.total} in all) 💠` : `shielded ${nm(ev.targetDefId)}: +${ev.amount} temporary Health 💠`,
        cower: ev.mode === 'flee' ? `was hit last turn and backs off${ev.amount ? ` (+${ev.amount} Health)` : ''} 🫣` : `was hit last turn and hides in its shell: attacks can't hurt it this turn 🫣`,
        ichor: `splashed ${nm(ev.targetDefId)} with corrosive blood: ${dnLogNum(ev.amount, ev)} 🧪 acid${ev.armor ? ', −1 Armor' : ''}, Bleed 1 🧪`,
        shellDown: `came out of its shell 🐚`,
        swimmer: skillHiddenNow('swimmer') ? `strikes again, quick as a flash ❔` : `rode the Flood for a quick attack 🏊`,
        phaseGrow: (()=>{ const ph = ev.phase, hid = ph === 'night' ? skillHiddenNow('nocturnal') : ph === 'twilight' ? (skillHiddenNow('crepuscular') || skillHiddenNow('nocturnal') || skillHiddenNow('diurnal')) : skillHiddenNow('diurnal'), st = `+${ev.amount||0}⚔${ev.hp ? ' +' + ev.hp + '❤' : ''}`;
          return hid ? `grows stronger (${st}) ❔` : `grows stronger ${ph === 'night' ? 'in the night' : ph === 'twilight' ? 'in the twilight' : 'in the sun'} (${st}) ${ph === 'night' ? '🌙' : ph === 'twilight' ? '🌆' : '☀️'}`; })(),
        phaseFade: `loses that extra strength again`,
        tailwind: ev.quick ? `caught the Tailwind: Speed 2 this round 🪁` : `caught the Tailwind for an extra turn 🪁`,
        coffee: ev.twice ? TX('ui.e11-log-coffee') : `downed a coffee (Wait −${ev.amount}) ☕`,
        chilli: `ate a chilli: +${ev.amount}⚔, and its attacks burn now 🌶️🔥`,
        chilliBurn: `is very hot from its chilli: ${dnLogNum(ev.amount, ev)} damage 🌶️`,
        rocket: `launched a rocket 🚀`,
        shed: `shed its skin and came out stronger (+1/+1) 🐍`,
        wither: `withered ${nm(ev.targetDefId)} (−${ev.amount} max Health a round for 3 rounds, no healing) 💀`,
        avalancheWait: `buried ${nm(ev.targetDefId)} in snow (+${ev.amount} Wait) 🏔️`,
        bludgeon: `bludgeoned ${nm(ev.targetDefId)}: its ${({armor:'Armor', flying:'Flying', swimmer:'Swimmer', burrow:'Burrow'})[ev.broke] || ev.broke} is broken 🔨`,
        coffeeCrash: `crashed after its coffee and dozes off 😴`,
        inspired: TX('ui.eng21-log-inspired', {target: nm(ev.targetDefId), n: ev.tokens != null ? ev.tokens : ev.amount, atk: ev.amount}),
        inspiredSpent: TX('ui.eng21-log-insp-spent', {atk: ev.amount}),
        frostbite: `grew stronger in the frost (+${ev.amount}/+${ev.amount}) 🥶`,
        permafrost: ev.held ? TX('ui.fb2-log-held') : TX('ui.fb2-log-lay', {name: nm(ev.targetDefId)}),
        firstBlood: `drew first blood this round (+${ev.amount}) 🩸`,
        octolash: `lashed out at ${ev.amount} units 🐙`,
        blind: `blinded ${nm(ev.targetDefId)} 👁 (its attacks miss half the time)`,
        tipsy: `made ${nm(ev.targetDefId)} Tipsy 🍺`,
        confuse: `Confused ${nm(ev.targetDefId)} ❓`,
        shock: `shocked ${nm(ev.targetDefId)} ⚡ (+50% damage taken)`,
        corrode: `corroded ${nm(ev.targetDefId)}'s Attack by ${ev.amount} 🧪`,
        freeze: `froze ${nm(ev.targetDefId)} ❄ (skips its next action)`,
        sleep: `put ${nm(ev.targetDefId)} to sleep 💤 (skips its next action, breaks on damage)`,
        paralyze: `paralyzed ${nm(ev.targetDefId)} ⚡ (may skip each round while active)`,
        stunOnHit: `stunned ${nm(ev.targetDefId)} 💫 (skips this round)`,
        stagger: `staggered ${nm(ev.targetDefId)} 💢 (-50% damage dealt)`,
        berserk: `flew into a berserk rage (+${ev.amount}⚔) 😡`,
        momentum: `surged with Momentum after the kill (+${ev.amount}⚔) ⌰`,
        bloodlust: `drew blood and its Bloodlust grows (+${ev.amount}⚔${ev.total != null ? `, ${ev.total}/${ev.max} so far` : ''}) 🩸`,
        bleed: `bled ${nm(ev.targetDefId)} (+${ev.amount} 🩸)`,
        esprit: `grew stronger from a new ally's arrival (+${ev.amount}⚔${ev.hp ? ' +'+ev.hp+'❤' : ''}) 🤝`,
        pack: `arrives with its pack (+${ev.amount}❤) 🐺`,
        sacrificed: `is sacrificed 🦷`,
        nullify: `nullifies ${nm(ev.targetDefId)}: no reaction from that hit${ev.killed ? `, and it goes to the ${EXILE_ZONE_NAME}` : ''} 🚫`,
        thaw: ev.left ? `thaws a little (${ev.left} freeze counter${ev.left===1?'':'s'} left) ❄` : `thaws out ❄`,
      }[ev.kind] || ev.kind;
      if(kindText === ev.kind) return null;
      const cls = ev.kind==='poison' || ev.kind==='corrode' ? 'poison' : ev.kind==='bleed' ? 'bleed' : (ev.kind==='cleanse' || ev.kind==='grit' || ev.kind==='berserk' || ev.kind==='momentum' || ev.kind==='esprit') ? 'heal' : '';
      return {cls, text:`${nm(ev.attDefId)} ${kindText}.`};
    }
    case 'explode': return {cls:'exile', text:`${nm(ev.defId)}'s fuse ran out — 💣 ${ev.dmg} damage to ${ev.targetUid? nm(ev.targetDefId) : (ev.targetSide==='A'?'your bramble':'the enemy bramble')}!`};
    case 'namedBuff': if(!(ev.amount > 0) && ev.amount2 > 0) return {cls:'gold', text:TX('ui.fxaud2-log-armourer', {a: nm(ev.attDefId), t: nm(ev.targetDefId), hp: ev.amount2})};
      return {cls:'gold', text:`${nm(ev.attDefId)} buffed ${nm(ev.targetDefId)} +${ev.amount}⚔${ev.amount2?`/+${ev.amount2}❤`:''}. 🐝`};
    case 'ready': return {cls:'', text:`${nm(ev.defId)} is ready to fight.`};
    case 'frenzy': return {cls:'quick', text:ev.twin ? `${nm(ev.attDefId)} strikes twice! ⚔⚔` : `${nm(ev.attDefId)} is in a frenzy: it strikes again! 🔥`};
    case 'skipTurn': {
      const reasonText = {
        reload: 'is still reloading and sits this round out. 🔃',
        stunned: 'is stunned and can\'t act this round. 💫',
        frozen: 'is frozen solid and can\'t act. ❄',
        asleep: 'is fast asleep and can\'t act. 💤',
        paralyzed: 'is paralyzed and fails to act this round. ⚡',
        chained: 'is still chained and can\'t act. ⛓',
        shell: 'is recovering in its shell and can\'t act. 🐚',
        cower: 'was hit last turn and cowers this turn. 🫣',
        petrified: 'is turned to stone and can\'t act. 🪨',
        bound: 'is Bound and can\'t attack this round. 🪢',
        pinned: TX('ui.e14-log-pinned-skip'),
        lassoed: TX('ui.eng15-log-lassoed-skip'),
        playingDead: TX('ui.eng33-log-playing-dead-skip'),
        constricted: TX('ui.eng36-log-constricted-skip'),
        zeroAttack: 'has no Attack left to swing with.',
      }[ev.reason] || 'can\'t act this round.';
      return {cls:'', text:`${nm(ev.defId)} ${reasonText}`};
    }
    case 'raidAlly': return {cls:'gold', text:`🤝 ${ev.name} plays ${nm(ev.defId)} into your ${ev.where}.`};
    case 'raidBossUnit': return {cls:'', text:`👑 The boss sends in ${nm(ev.defId)}: ${ev.hp} Health${ev.bonus ? ` (+${ev.bonus} from the raid's might)` : ''} (less the more the raid has pounded it).`};
    case 'raidCommons': return {cls:'', text:`🐙 The boss calls in ${(ev.defIds||[]).map(nm).join(' and ')} behind its lines.`};
    case 'raidBossPlay': return {cls:'', text: ev.row === 2 ? TX('ui.raid-boss-play-back', {card: nm(ev.defId)}) : TX('ui.raid-boss-play-mid', {card: nm(ev.defId)})};
    case 'boomerangReturn': return {cls:'quick', text:`${nm(ev.defId)}'s boomerang comes back around! 🪃`};
    case 'raidLastTurn': return {cls:'gold', text: ev.coop ? '🌊 ' + TX('ui.rb2-last-turn')   : `🌊 Last turn (${ev.round}): the tide turns after this one and the raid ends, whatever the brambles' Health.`};
    case 'raidSmack': { if(ev.front) return {cls:'', text: `💥 ${ev.name} sweeps your front row for ${ev.dmg} each.`};
      const name = ev.name, dmg = ev.dmg, hits = ev.hits, s = ev.hits === 1 ? '' : 's';
      return {cls:'', text: !hits ? TX('ui.raid-smack-bramble', {name, dmg}) : ev.kind !== 'row' ? TX('ui.raid-smack-column', {name, dmg, hits, s})
        : ev.row === 2 ? TX('ui.raid-smack-row-back', {name, dmg, hits, s}) : ev.row === 1 ? TX('ui.raid-smack-row-middle', {name, dmg, hits, s}) : TX('ui.raid-smack-row-front', {name, dmg, hits, s})}; }
    case 'advance': return {cls:'', text:`⬆ ${sideLabel(ev.side)==='You' ? 'Your' : sideLabel(ev.side)+"'s"} ${nm(ev.defId)} steps up to the ${ev.to === 0 ? 'front' : 'middle'} row.`};
    case 'boomerangWhiff': return {cls:'', text:`🪃 Whiff! ${nm(ev.defId)}'s boomerang finds nothing on the way back.`};
    case 'boomerangCaught': return {cls:'', text:`🪃 ${nm(ev.defId)} catches the boomerang.`};
    case 'fastForward': return {cls:'', text:`${nm(ev.defId)} fast-forwards ${ev.n} turn${ev.n===1?'':'s'}! ⏩`};
    case 'sweepWhiff': return {cls:'', text:`${nm(ev.attDefId)} sweeps at the empty ${ev.dir} side and hits nothing. 🧹`};
    case 'swipeLumber': return {cls:'', text:`${nm(ev.attDefId)} swipes ${ev.amount} Lumber! 🫳🪵`};
    case 'converge': return {cls:'', text:`${nm(ev.defId)} pulls ${ev.targetSide===ev.side ? 'its own' : 'the enemy'} line together! 🧲`};
    case 'roundStart': return {cls:'', text:`— Round ${ev.round} —`};
    case 'swapPositions': return {cls:'', text:`${nm(ev.attDefId)} scurries ${nm(ev.aDefId)} and ${nm(ev.bDefId)} out of position! 🔀`};
    case 'forkSwing': { const k = ev.kind === 'pitchfork' ? '🔱 Pitchfork' : ev.kind === 'trident' ? '🔱 Trident' : '⇔ Fork', n = (ev.lines||[]).filter(l=> l.targetUid != null).length;
      return {cls:'', text:`${k}: ${nm(ev.attDefId)} swings once${ev.aim ? ` (aimed ${ev.aim})` : ''}, ${ev.kind === 'pitchfork' ? 4 : ev.kind === 'trident' ? 3 : 2} prongs${n ? `, ${n} striking a unit` : ''}${(ev.lines||[]).some(l=> l.castle) ? ', the middle one at the bramble' : ''}.`}; }
    case 'crabClaw': return {cls:'', text: ev.whiff ? `🦞 ${nm(ev.attDefId)} pinches at thin air: nobody beside the unit in front.` : ev.dir === 'castle' ? `🦞 ${nm(ev.attDefId)} has nobody to either side: its claws reach past into the bramble!` : `🦞 ${nm(ev.attDefId)} pinches to the ${ev.dir}!`};
    case 'charge': return {cls: ev.fired ? 'gold' : '', text: ev.start ? `⏲️ ${nm(ev.defId)} starts charging (${ev.left}).` : ev.fired ? `⏲️ ${nm(ev.defId)}'s charge goes off!` : `⏲️ ${nm(ev.defId)} charges… ${ev.left} to go.`};
    case 'restless': return {cls:'', text:`👣 ${nm(ev.defId)} can't keep still: it moves ${ev.to > ev.from ? 'right' : 'left'}${ev.swapUid != null ? ', swapping places' : ''}.`};
    case 'tornado': return {cls:'', text:`🌪️ ${nm(ev.attDefId)}'s Tornado whirls the enemy row${(ev.hits||[]).length ? ` and flings ${(ev.hits||[]).length} unit${(ev.hits||[]).length===1?'':'s'}` : ''}!`};
    case 'avalanche': return {cls:'', text:`🏔️ ${nm(ev.attDefId)}'s Avalanche buries ${(ev.hits||[]).length} enemy unit${(ev.hits||[]).length===1?'':'s'}: ${ev.n} cold damage and +1 Wait.`};
    case 'tsunami': return {cls:'', text:`🌊 ${nm(ev.attDefId)}'s Tsunami washes the enemy back (+1 Wait)${(ev.hits||[]).length ? `; ${(ev.hits||[]).length} that can't swim take${(ev.hits||[]).length===1?'s':''} ${ev.n}` : ''}.${ev.tideStarted ? ' The Tide starts.' : ''}`};
    case 'dragonLightning': return {cls:'', text:`🐉⚡ Red lightning from ${nm(ev.attDefId)} strikes ${(ev.uids||[]).length} unit${(ev.uids||[]).length===1?'':'s'} for ${ev.n} each!`};
    case 'burnTick': return {cls:'poison', text: '🔥 ' + TX('ui.eng20-log-burn', {name: nm(ev.defId), n: ev.dmg||0})};
    case 'witherTick': return {cls:'poison', text:`💀 ${nm(ev.defId)} withers: −${ev.n} max Health${ev.left ? ` (${ev.left} more round${ev.left===1?'':'s'})` : ' (the Wither fades)'}.`};
    case 'hatch': return {cls:'', text:`🥚 ${sideLabel(ev.side)==='You' ? 'Your' : sideLabel(ev.side)+"'s"} ${nm(ev.fromDefId)} cracks open: out comes ${nm(ev.defId)}!`};
    case 'wave': { const who = ev.awash ? TX('ui.fxaud2-who-currents') : `${nm(ev.attDefId)}'s Wave`, cols = ev.cols > 1 ? ` ${ev.cols} columns` : '';
      return {cls:'', text: ev.bob ? `〰️ ${who} lifts ${nm(ev.targetDefId)}, but it's boxed in: it bobs in place.` : ev.blocked ? `〰️ ${who} breaks on ${nm(ev.targetDefId)}: no room to push it ${ev.dir}.`
        : ev.crashUid != null && !(ev.cols > 0) ? `〰️ ${who} slams ${nm(ev.targetDefId)} ${ev.dir} into the unit beside it!`
        : `〰️ ${who} ${ev.awash ? 'washes' : 'pushes'} ${nm(ev.targetDefId)} ${ev.dir}${cols}${ev.bounced ? ' (the edge turned it back)' : ''}${ev.swapUid != null ? ' (they swap places)' : ''}${ev.crashUid != null ? ', into another unit' : ''}!`}; }
    case 'anchorHold': return null;
    case 'washCrash': return {cls:'', text:`💥 Crash! ${nm(ev.defId)} and ${nm(ev.otherDefId)} each take ${ev.n} (${dnLogNum(ev.dmg, ev)} and ${dnLogNum(ev.otherDmg, ev, ev.otherMods || null)}).`};
    case 'fireball': return {cls:'', text: ev.castle ? `🟠 ${nm(ev.attDefId)} hurls a fireball at the bramble!` : `🟠 ${nm(ev.attDefId)} hurls a fireball: it bursts over ${(ev.uids||[]).length} enemy unit${(ev.uids||[]).length===1?'':'s'} for ${ev.n} fire each!`};
    case 'meteor': return {cls:'', text: ev.castle ? `☄️ ${nm(ev.attDefId)} calls down a meteor on the bramble!` : `☄️ ${nm(ev.attDefId)} calls down a meteor: ${ev.n} to the unit it lands on${(ev.sideUids||[]).length ? `, ${ev.sideN} to ${(ev.sideUids||[]).length} beside it` : ''}. The crater burns.`};
    case 'meteorBurn': return {cls:'', text: ev.uid != null ? `☄️ The meteor's crater burns ${nm(ev.defId)} for ${dnLogNum(ev.dmg, ev)}${ev.left ? '' : ' (the fire goes out)'}.` : `☄️ The meteor's crater smoulders${ev.left ? '' : ' out'}.`};
    case 'banana': return {cls: ev.action === 'eat' ? 'heal' : '', text: ev.action === 'eat' ? `🍌 ${nm(ev.defId)} ${ev.bananarang ? 'catches its bananarang and eats it' : 'eats its banana'}${ev.amount > 0 ? ` (+${ev.amount} Health)` : ''}.` : `🍌 ${nm(ev.defId)} throws a banana at ${ev.castle ? 'the bramble' : nm(ev.targetDefId)} (${ev.n})!`};
    case 'durian': return {cls:'', text:`${nm(ev.defId)} eats a durian: Thorns +1 (Thorns ${ev.thorns} now). 🌵`};
    case 'psychic': return {cls:'', text: ev.immune ? `💭 ${nm(ev.attDefId)}'s psychic blast finds no mind in ${nm(ev.targetDefId)}.` : `💭 ${nm(ev.attDefId)}'s mind lashes ${nm(ev.targetDefId)} for ${dnLogNum(ev.dmg, ev, ev.dampened ? ['resist'] : null)} 💭 psychic damage.`};
    case 'smokeBomb': return {cls:'', text: ev.ally ? `💣💨 ${nm(ev.defId)} throws a smoke bomb: ${nm(ev.targetDefId)} hides in the smoke (attacks at it miss 1 in 2).` : ev.effect === 'blind' ? `💣💨 ${nm(ev.defId)} throws a smoke bomb in ${nm(ev.targetDefId)}'s face: Blinded!` : `💣💨 ${nm(ev.defId)} throws a smoke bomb at ${nm(ev.targetDefId)}, who sniffs its way through it.`};
    case 'electricity': return {cls:'', text:`🔌 ${nm(ev.attDefId)}'s hit ${ev.arcUid != null ? 'arcs to the unit beside it' : 'crackles'}!`};
    case 'chainLightning': return {cls:'', text:`🌩️ Chain lightning from ${nm(ev.attDefId)}'s hit ${(ev.uids||[]).length ? `jumps to ${(ev.uids||[]).length} more unit${(ev.uids||[]).length===1?'':'s'}` : 'finds nobody beside it'}!`};
    case 'shieldSoak': if(ev.crack) return {cls:'', text: TX('ui.m1e-log-crack', {a: nm(ev.attDefId), t: nm(ev.defId), n: ev.soaked})}; return {cls:'', text:`💠 ${nm(ev.defId)}'s Shield soaks ${ev.soaked}${ev.left ? ` (${ev.left} left)` : ' and breaks'}.`};
    case 'earthquake': return ev.landslide ? {cls:'', text:`⛰️ ${nm(ev.defId)} falls in a Landslide: ${ev.amount} damage to the enemy facing it and both its neighbours.`}
      : {cls:'', text:`🌋 ${nm(ev.defId)}'s Earthquake shakes the field: ${ev.amount} damage to every other unit on the ground (Flyers are spared).`};
    case 'itemUsed': { const d = ITEM_DEFS[ev.item] || {icon:'🎒', name:'an item'}; return {cls: ev.item === 'firepot' || ev.item === 'caltrops' ? '' : 'heal', text:`🎒 You use ${d.icon} ${d.name}: ${itemResultText(ev.item, ev.r)}`}; }
    case 'matchResult': {
      const pc = matchState && matchState.mode === 'pc', why = {surrender:' The enemy surrenders.', cap:' The round limit is reached.', stalled:' Neither side can break through.', raidTime:' The raid’s time is up.'}[ev.reason] || '';
      if(ev.reason === 'raidTime') return {cls:'gold', text: matchState && matchState.coop ? `🌊 ${TX('ui.ar3-floor-time')}` : `🌊 The tide turns: the raid ends after ${(matchState && matchState.raidRoundCap) || ev.round || ''} turns. You score what you dealt.`};
      if(ev.winner === 0) return {cls:'gold', text:`🤝 Draw.${why}`};
      if(pc) return {cls:'gold', text:`🏆 ${ev.winner === 1 ? 'Player 1' : 'Player 2'} wins!${why}`};
      return ev.winner === 1 ? {cls:'gold', text:`🏆 Victory! ${ev.castle ? 'The enemy bramble falls.' : 'You win.'}${why}`} : {cls:'', text:`💀 Defeat. ${ev.castle ? 'Your bramble falls.' : 'The enemy wins.'}${why}`};
    }
    case 'bleedFade': return ev.left > 0 ? null : {cls:'', text:`${nm(ev.defId)}: ${STATUS_END_NAMES.bleed || 'Bleed'} wears off.`};
    case 'moon': { const mp = MOON_PHASES[ev.phase] || MOON_PHASES[0]; return {cls:'', text:`${mp[0]} ${mp[1]} tonight.`}; }
    case 'castleRegen': return {cls:'heal', text:TX('ui.bugsweep1-log-mend', {n: ev.amount})};
    case 'rally': { const k = (ev.uids || []).length; return {cls:'', text:TX('ui.bugsweep1-log-rally', {name: nm(ev.defId), n: k, s: k === 1 ? '' : 's', atk: ev.amount})}; }
    case 'dampened': return {cls:'', text:TX('ui.bugsweep1-log-dampened')};
    case 'kingSlayer': case 'tempSoak': case 'triggerCapped': return null;
    default: return (ev.dmg > 0 && (ev.defId || ev.targetDefId)) ? {cls:'', text:`${nm(ev.targetDefId || ev.defId)} took ${ev.dmg} damage.`} : {cls:'', text: ev.type};
  }
}
function pushNeighborCards(el, opts){
  opts = opts || {};
  if(!hasGsap() || !el) return;
  const row = el.closest('.board-row'); if(!row) return;
  const cards = [...row.querySelectorAll('.board-card[data-uid]')];
  const idx = cards.indexOf(el);
  const mult = (matchState && matchState.speedMult) || 1;
  const dist = opts.distance || 8;
  const dur = Math.max(.06, (opts.durationMs||220)/mult/1000);
  const shove = (target, dir)=>{
    const shoveUid = target.getAttribute && target.getAttribute('data-uid');
    if(shoveUid && flippingEls.has(shoveUid)) return;
    gsap.killTweensOf(target, 'x');
    if(shoveUid) shovedUids.add(shoveUid);
    gsap.timeline({
      onComplete: ()=>{ if(shoveUid) shovedUids.delete(shoveUid); settleRestPose(target);   },
    })
      .to(target, {x: dir*dist, duration:dur*0.42, ease:'power2.out'})
      .to(target, {x:0, duration:dur*0.7, ease:'back.out(2.4)', clearProps:'x'});
  };
  if(idx>0) shove(cards[idx-1], -1);
  if(idx>=0 && idx<cards.length-1) shove(cards[idx+1], 1);
}
function handFlightProxy(el, uid, origin){
  if(!el || !origin || !hasGsap() || reducedMotion() || playGoTo()) return false;
  const tile = el.querySelector('.card-tile'); if(!tile) return false;
  try{ applySkinClasses(el); }catch(e){}
  const w0 = tile.offsetWidth, h0 = tile.offsetHeight; if(!w0 || !h0) return false;
  const leader = !!origin.leader, fl = handFlightSec(leader);
  const p = tile.cloneNode(true); p.removeAttribute('id'); p.querySelectorAll('[id]').forEach(n=> n.removeAttribute('id'));
  p.classList.remove('holo-active', 'holo-tilt'); p.classList.add('hand-flight-proxy'); p.setAttribute('aria-hidden', 'true');
  [['position','fixed'], ['left','0'], ['top','0'], ['margin','0'], ['width', w0 + 'px'], ['height', h0 + 'px'], ['box-sizing','border-box'], ['pointer-events','none'], ['z-index','1300'], ['transition','none'], ['animation','none']]
    .forEach(([k, v])=> p.style.setProperty(k, v, 'important'));
  document.body.appendChild(fxShown(p));
  let back = null; if(origin.flip){ back = document.createElement('div'); back.className = 'ally-card-back'; back.setAttribute('aria-hidden', 'true'); p.appendChild(back); }
  let trailAt = 0;
  const s0 = origin.w ? Math.max(.4, Math.min(1.6, origin.w / w0)) : .7, r0 = origin.rotate != null ? origin.rotate : (Math.random()*14 - 7);
  const key = String(uid), land = leader ? 1.16 : 1.08;
  let last = tile.getBoundingClientRect(), cur = el;
  handFlightsLive.add(key);
  const st = {k:0};
  const hide = c=>{ if(c && c.style.visibility !== 'hidden') c.style.visibility = 'hidden'; };
  const place = ()=>{
    const c = boardCardEl(uid); if(c && c !== cur){ if(cur) cur.style.visibility = ''; cur = c; } hide(cur);
    const ct = cur && cur.isConnected && cur.querySelector('.card-tile'); if(ct){ const q = ct.getBoundingClientRect(); if(q.width) last = {left:q.left + q.width/2 - q.width*land/2, top:q.top + q.height/2 - q.height*land/2, width:q.width*land, height:q.height*land}; }
    const k = st.k, tx = last.left + last.width/2, ty = last.top + last.height/2, s1 = last.width / w0;
    const x = origin.x + (tx - origin.x)*k, y = origin.y + (ty - origin.y)*k - (leader ? Math.sin(Math.max(0, Math.min(1, k))*Math.PI)*28 : 0);
    gsap.set(p, {x: x - w0/2, y: y - h0/2, scale: s0 + (s1 - s0)*k, rotation: r0*(1 - Math.max(0, Math.min(1, k))), transformOrigin:'50% 50%', opacity: origin.fadeIn ? Math.max(0, Math.min(1, k / origin.fadeIn)) : 1});
    if(back){ const f = Math.max(0, Math.min(1, (k - 0.3) / 0.3)), sc = s0 + (s1 - s0)*k;
      gsap.set(p, {scaleX: sc * Math.max(0.04, Math.abs(Math.cos(f * Math.PI))), scaleY: sc}); back.style.opacity = f < 0.5 ? '1' : '0'; }
    if(origin.trail && k > 0.04 && k < 0.97){ const now = performance.now(); if(now - trailAt > 34){ trailAt = now; allyTrailDot(x, y); } }
  };
  let done = false; const gone = landed=>{ if(done) return; done = true; try{ gsap.killTweensOf(st); }catch(e){} p.remove(); handFlightsLive.delete(key);
    const c = boardCardEl(uid) || cur; if(!c) return; c.style.visibility = '';
    if(!landed || !c.isConnected) return;
    const t = c.querySelector('.card-tile'); if(t){ const sq = gsap.fromTo(t, {scale:land}, {scale:1, duration: leader ? .32 : .2, ease: leader ? 'back.out(5)' : 'back.out(4)', clearProps:'scale'});
      handFlightDue.set(key + ':squash', {due: performance.now() + (leader ? 320 : 200) + 250, land: ()=>{ try{ if(sq.progress() < 1){ sq.progress(1); return true; } }catch(e){} return false; }, squash: true}); }
    try{ playLandingImpact(uid); playHandSummonGlow(uid); if(leader) pushNeighborCards(c, {distance:16, durationMs:300}); if(origin.dust) impactDust(c); }catch(e){} };
  place();
  const tw = gsap.to(st, {k:1, duration:fl, paused:true, ease: leader ? 'back.in(1.6)' : (sharpBoard() ? 'power3.in' : 'power2.in'), onUpdate:place, onComplete:()=>{ place(); gone(true); }});
  handFlightDue.set(key, {due: performance.now() + 1500 + fl*1000 + 250, land: ()=>{ if(done) return; st.k = 1; try{ place(); }catch(e){} gone(true); }});
  armOnFrames(()=>{ if(done) return; try{ tw.play(0); }catch(e){} const f = handFlightDue.get(key); if(f) f.due = performance.now() + fl*1000 + 250; });
  setTimeout(()=>{ handFlightDue.delete(key); gone(false); }, 1500 + fl*1000 + 800);
  return true;
}
function hasteStreakVfx(el){ fx7Run(el, 900, (add, r, dir)=>{ add('rim', '--c:#ffe27a;', [{opacity:0}, {opacity:.8, offset:.2}, {opacity:0}], {still:true, ms:550, peak:.6});
  for(let i = 0; i < 6; i++){ const h = r.height*(.3 + (i % 3)*.1), y0 = dir > 0 ? -h : r.height;
    add('streak', `left:${r.width*(.1 + i*.15)}px; top:0; height:${h}px;`, [{transform:`translateY(${y0 + (dir > 0 ? -h*.2 : h*.2)}px)`, opacity:0}, {opacity:.9, offset:.3}, {transform:`translateY(${dir > 0 ? r.height : -h}px)`, opacity:0}], {ms:420, delay:(i*53) % 160, ease:'ease-in'}); } }); }
function fx9GuardUp(c){ return !!c && !(c.wait > 0) && !c.stunned && !(c.frozen > 0) && !(c.asleep > 0) && !(c.playingDead != null && c.playingDead !== false) && !c.petrified && !(c.bound > 0) && !c.chained && !c.hibernating && c.diveAloft == null; }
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
function hitStop(ms){
  if(!hasGsap() || reducedMotion()) return;
  if(matchState && (matchState.speedMult||1) > 1) return;
  if(typeof fxStyle === 'function' && fxStyle() === 'minimal') return;
  const now = performance.now(); if(now < hitStopUntil) return;
  hitStopUntil = now + ms + 120;
  gsap.globalTimeline.timeScale(0.06); const tok = ++hitStopTok;
  setTimeout(()=>{ if(tok === hitStopTok) gsap.globalTimeline.timeScale(1); }, ms);
}
function dnHsl(c){
  const m = String(c || '').trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i), r = String(c || '').match(/rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/i);
  let R, G, B;
  if(m){ const h = m[1].length === 3 ? m[1].split('').map(x=> x + x).join('') : m[1]; R = parseInt(h.slice(0, 2), 16); G = parseInt(h.slice(2, 4), 16); B = parseInt(h.slice(4, 6), 16); }
  else if(r){ R = +r[1]; G = +r[2]; B = +r[3]; } else return null;
  R /= 255; G /= 255; B /= 255; const mx = Math.max(R, G, B), mn = Math.min(R, G, B), l = (mx + mn) / 2, d = mx - mn;
  let h = 0, s = 0;
  if(d){ s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === R ? (G - B) / d + (G < B ? 6 : 0) : mx === G ? (B - R) / d + 2 : (R - G) / d + 4; h *= 60; }
  return {h, s, l};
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
function cleaveIsSide(ev){ return !!ev && (ev.type==='sweepWhiff' || ((ev.type==='hit' || ev.type==='evaded') && !!ev.sweep)); }
function raidTideEv(ev){ return !!ev && (ev.type === 'tide' || (ev.type === 'fieldTick' && (ev.field === 'crushingDepths' || ev.field === 'crushingHit'))); }
function quickStrikeCastle(attEl, targetSide){
  if(!attEl || !window.SkillFX || !SkillFX.quickStrike) return;
  const a = attEl.getBoundingClientRect(), rib = document.querySelector(`.battlefield .bf-hp[data-hpribbon="${targetSide}"]`);
  const rr = rib && rib.getClientRects().length ? rib.getBoundingClientRect() : null;
  const up = targetSide === 'B' ? -1 : 1, y = rr ? (up < 0 ? rr.bottom + 6 : rr.top - 6) : a.top + a.height/2 + up*a.height*1.6;
  const dot = document.createElement('div'); dot.setAttribute('aria-hidden', 'true');
  dot.style.cssText = `position:fixed; left:${(a.left + a.width/2 - 1).toFixed(1)}px; top:${(y - 1).toFixed(1)}px; width:2px; height:2px; pointer-events:none; opacity:0;`;
  document.body.appendChild(dot);
  try{ SkillFX.quickStrike(attEl, dot); }catch(e){}
  setTimeout(()=> dot.remove(), 900);
}
function sixthPassVfx(ev){
  if(!ev || !matchState) return;
  const F = window.SkillFX || null, rcs = matchState.replayCards || {};
  const sfx = name=>{ try{ SoundKit[name] && SoundKit[name](); }catch(e){} };
  if(ev.type==='fireball'){
    const a = boardCardEl(ev.attUid), t = ev.castle ? hqTileEl(ev.targetSide) : boardCardEl(ev.targetUid), sides = (ev.uids||[]).filter(u=> u !== ev.targetUid).map(boardCardEl).filter(Boolean);
    if(F && F.fireball && a && t) F.fireball(a, t, {sides}); else if(t) try{ floatText(t, '🟠 Fireball!', 'dmg'); }catch(e){}
    sfx('burnAway');
  }
  if(ev.type==='meteor'){
    const t = ev.castle ? hqTileEl(ev.targetSide) : boardCardEl(ev.targetUid), sides = (ev.sideUids||[]).map(boardCardEl).filter(Boolean);
    if(F && F.meteor && t) F.meteor(t, {sides, host:null}); else if(t) try{ floatText(t, '☄️ Meteor!', 'dmg'); }catch(e){}
    try{ battlefieldShake(Math.min(1, 0.35 + (ev.n||20)/60)); }catch(e){}
    if(t && !ev.castle){ t.classList.add('meteor-crater'); matchState.meteorCraters = Object.assign(matchState.meteorCraters || {}, {[ev.targetUid]: true}); }
    sfx('knockOut');
  }
  if(ev.type==='meteorBurn'){
    const el = ev.uid != null ? boardCardEl(ev.uid) : null;
    if(el){ try{ dnFloat(el, ev.dmg, {type:'heat', mods: ev.mods}); }catch(e){}   if(F && F.scorch && fxAtLeast('low') && !ui27Away())   try{ F.scorch(el, {}); }catch(e){} }
    if(!ev.left){ const c = boardCardEl(ev.craterUid); if(c) c.classList.remove('meteor-crater'); if(el) el.classList.remove('meteor-crater'); if(matchState.meteorCraters) delete matchState.meteorCraters[ev.craterUid]; }
  }
  if(ev.type==='banana'){
    const me = boardCardEl(ev.uid);
    if(ev.action === 'eat'){ if(F && F.munch && me) F.munch(me, {glyph:'🍌'}); if(me) try{ floatText(me, ev.bananarang ? '🍌🪃 Munch!' : '🍌 Munch!', 'heal'); }catch(e){} }
    else { const t = ev.castle ? hqTileEl(ev.targetSide) : boardCardEl(ev.targetUid); if(F && F.bananaThrow && me && t) F.bananaThrow(me, t, {}); sfx('boomerangWhirr'); }
  }
  if(ev.type==='durian'){
    const rc = rcs[ev.uid]; if(rc) rc.thornsBonus = ev.bonus; try{ updateCardStatusDisplay(ev.uid); }catch(e){}
    const el = boardCardEl(ev.uid); if(el){ if(F && F.munch) F.munch(el, {glyph:'<i class="ico-durian big"></i>'}); try{ floatText(el, '🌵 Thorns +1', 'buff'); }catch(e){} }
  }
  if(ev.type==='psychic'){
    const t = boardCardEl(ev.targetUid);
    if(t){ if(F && F.mindWave) try{ F.mindWave(boardCardEl(ev.attUid), t, {immune:!!ev.immune}); }catch(e){} try{ dnFloat(t, ev.immune ? 0 : ev.dmg, {type:'psychic', mods: ev.immune ? ['immune'] : ev.dampened ? ['resist'] : null}); }catch(e){} }
    if(!ev.immune){ const rc = rcs[ev.targetUid]; if(rc) rc.hp = Math.max(0, (rc.hp||0) - (ev.dmg||0)); try{ updateCardHpDisplay(ev.targetUid); }catch(e){} }
  }
  if(ev.type==='smokeBomb'){
    const me = boardCardEl(ev.uid), t = boardCardEl(ev.targetUid), rc = rcs[ev.targetUid];
    if(rc){ if(ev.effect === 'smoke') rc.smoke = 1; else if(ev.effect === 'blind') rc.blind = Math.max(rc.blind||0, 1); }
    const land = ()=>{ try{ updateCardStatusDisplay(ev.targetUid); }catch(e){} if(t) try{ floatText(t, ev.effect === 'smoke' ? '🌫️ Smoke' : ev.effect === 'blind' ? '👁 Blinded' : '👃 Sniffs it off', ev.effect === 'blind' ? 'debuff' : 'buff'); }catch(e){} };
    const C = window.FX && FX.C;
    if(C && C.smokeBomb && me && t && fxAtLeast('med') && !reducedMotion()) C.smokeBomb(me, t, {onImpact: land, effect: ev.effect});
    else if(F && F.smokeBomb && me && t) F.smokeBomb(me, t, {onImpact: land}); else land();
    sfx('boomerangWhirr');
  }
  if(ev.type==='statusFx' && ev.kind==='unitShield'){
    const rc = rcs[ev.targetUid]; if(rc) rc.shield = ev.total; try{ updateCardStatusDisplay(ev.targetUid); }catch(e){} try{ SoundKit.shieldTone(); }catch(e){}
    const el = boardCardEl(ev.targetUid); if(el){ try{ floatText(el, '💠 +' + ev.amount, 'buff'); }catch(e){} if(F && F.shieldUp) try{ F.shieldUp(el, {}); }catch(e){} }
  }
  if(ev.type==='shieldSoak'){
    vis4PatchShieldFx(); const am = animMs(), at = matchState.resolving ? am.windup + am.impactPad : 0;
    const rc = rcs[ev.uid]; if(rc) rc.shield = ev.left;
    setTimeout(()=>{ try{ updateCardStatusDisplay(ev.uid); }catch(e){}
      const el = boardCardEl(ev.uid); if(el) try{ floatText(el, ev.left ? '💠 -' + ev.soaked : '💠 Shield breaks', 'debuff'); }catch(e){}
      try{ ev.left ? SoundKit.shield() : SoundKit.iceShatter(); }catch(e){} }, at);
  }
  if(ev.type==='electricity'){
    matchState.pendingElectric = {attUid: ev.attUid, targetUid: ev.targetUid};
    if(ev.arcUid == null) sfx('shockTone');
  }
}
function eq2MarksHTML(pid, c){
  if(!c || c.uid == null) return ''; const defs = getCardDefs(), d = defs[c.defId] || {}; let out = '';
  if(c.equipment){ const e = defs[c.equipment] || {}, max = eq2DurMax(c.equipment), dur = c.equipDur != null ? c.equipDur : max, g = eqGrantText((e.equip || {}).grant);
    const tip = (c.equipOn ? TX('ui.eq-equipped', {name: e.name || c.equipment, a: e.attack || 0, h: e.health || 0, grant: g ? ', ' + g : ''}) : TX('ui.eq-equipping', {name: e.name || c.equipment})) + ' ' + TX('ui.eq2-dur', {n: dur, max});
    const lmax = eqHardyOf(e), lv = c.equipLives != null ? c.equipLives : lmax;
    const rings = lmax > 1 ? `<span class="e10-rings" aria-hidden="true" style="display:block; line-height:1; font-size:7px; color:#ffd56a; letter-spacing:-1px;">${'◯'.repeat(Math.max(0, lv))}</span>` : '';
    out += `<span class="eq-under${c.equipOn ? '' : ' is-equipping'}${dur <= 1 ? ' is-worn' : ''}" title="${escapeAttr(tip + (lmax > 1 ? ' ' + TX('ui.e10-hardy-left', {n: lv, max: lmax}) : ''))}">${rings}${e.icon || '⚒️'}${eq2PipsHTML(dur, max)}</span>`; }
  out += eq2HpBarHTML(c, d);
  if(c.diveAloft != null) out += en7DiveMarksHTML(c);
  if(c.parasite){ const pd = defs[c.parasite.defId] || {};
    out += `<span class="eq2-para" title="${escapeAttr(TX('ui.eq2-para-tip', {name: pd.name || c.parasite.defId, a: c.parasite.atk, h: c.parasite.hp}))}">${pd.icon || '🪱'}<small>${c.parasite.atk}</small></span>`; }
  const m = matchState; if(m && pid != null && pid !== viewerHandPid(m)) out += `<span class="eq2-para-drop" data-parauid="${c.uid}" title="${escapeAttr(TX('ui.eq2-para-target'))}" aria-hidden="true"></span>`;
  return `<span class="eq2-marks" data-eq2pid="${pid}">${out}</span>`;
}
function tf20LogText(ev, nm){
  if(!ev) return null;
  if((ev.type === 'floorSet' || ev.type === 'floorEnd') && ev.field) return {cls:'', text:''};
  if(ev.type !== 'fieldTick' || !TF20_FIELDS.has(ev.field)) return null; const n = (ev.cols || []).length;
  switch(ev.field){
    case 'gatorChannels': return {cls:'', text:TX('ui.tf20-log-gator', {n})};
    case 'highBranches': return {cls:'', text:TX('ui.tf20-log-branches', {n})};
    case 'mudFlats': return {cls:'', text:TX('ui.tf20-log-mud', {n})};
    case 'stalactites': return {cls:'', text:TX(ev.clear ? 'ui.tf20-log-stalactite-clear' : 'ui.tf20-log-stalactite', {name: nm(ev.defId)})};
    case 'stalactiteHit': return {cls:'', text:TX('ui.tf20-log-stalactite-hit', {name: nm(ev.defId), n: dnLogNum(ev.dmg, ev)})};
    case 'timberfall': return {cls:'', text:TX('ui.tf20-log-timber')};
    case 'timberfallHit': return {cls:'', text:TX('ui.tf20-log-timber-hit', {name: nm(ev.defId), n: dnLogNum(ev.dmg, ev)})};
    case 'desertChill': return {cls:'', text:TX('ui.tf20-log-chill', {name: nm(ev.defId)})};
  }
  return null;
}
function devilPayLogText(ev, nm){
  const yours = ev.side === 'A' ? 'your' : 'the enemy\'s', mode = matchState && matchState.mode === 'pc';
  const who = mode ? (ev.side === 'A' ? "Player 1's" : "Player 2's") : yours;
  if(ev.type === 'penance') return {cls:'', text:`⛧ Penance: ${nm(ev.defId)} is paid for with ${who} bramble (−${ev.dmg}${ev.dmg < ev.amount ? ` of ${ev.amount}: a bramble never pays below 1` : ''}).`};
  if(ev.type === 'bloodTithe') return {cls:'', text: ev.castle ? `⛧ Blood Tithe: no ally to pay for ${nm(ev.defId)}, so ${who} bramble pays (−${ev.dmg}).` : `⛧ Blood Tithe: ${nm(ev.targetDefId)} pays for ${nm(ev.defId)} in blood (−${ev.dmg}).`};
  if(ev.type === 'ambush') return {cls:'', text:`👀 ${nm(ev.defId)} ambushes ${nm(ev.targetDefId)} as it ${ev.moved ? 'moves in' : 'arrives'} (${ev.amount}).`};
  if(ev.type === 'amore') return {cls:'heal', text:`💕 ${nm(ev.defId)} and ${nm(ev.mateDefId)} fall in love: +0/+${ev.hp} and Regenerate ${ev.regen} each.`};
  if(ev.type === 'amoreBroken') return {cls:'', text:`🤎 ${nm(ev.defId)} is heartbroken: ${nm(ev.deadDefId)} is gone. It keeps +0/+3, but loses Regenerate 3.`};
  if(ev.type === 'lumberBurn') return {cls:'', text:`🔥 ${nm(ev.defId)} burns 1 Lumber (${ev.left} left).`};
  if(ev.type === 'fireHit') return {cls:'', text: ev.castle ? `🔥 ${nm(ev.attDefId)}'s hit burns ${ev.targetSide === 'A' ? 'your' : "the enemy's"} bramble for ${ev.dmg} more.` :`🔥 ${nm(ev.attDefId)}'s hit burns ${nm(ev.targetDefId)} for ${ev.dmg} more fire damage.`};
  return null;
}
function devilPulse(el){
  if(!el || typeof el.getBoundingClientRect !== 'function' || reducedMotion() || fxLevel() === 'none') return;
  const r = el.getBoundingClientRect(); if(!(r.width > 0)) return;
  const d = document.createElement('div'); d.className = 'devil-pay-pulse'; d.setAttribute('aria-hidden', 'true'); d.textContent = '⛧';
  Object.assign(d.style, {position:'fixed', left:(r.left + r.width/2) + 'px', top:(r.top + r.height/2) + 'px', zIndex:9990, pointerEvents:'none', font:'900 46px/1 system-ui',
    color:'#b04fd0', textShadow:'0 0 10px #6b1f8a, 0 0 22px #3a0a52', transform:'translate(-50%,-50%)'});
  document.body.appendChild(d);
  const ring = document.createElement('div'); ring.setAttribute('aria-hidden', 'true');
  Object.assign(ring.style, {position:'fixed', left:(r.left + r.width/2) + 'px', top:(r.top + r.height/2) + 'px', width:Math.max(40, Math.min(r.width, 140)) + 'px', height:Math.max(40, Math.min(r.width, 140)) + 'px',
    borderRadius:'50%', border:'3px solid #8b3fbf', boxShadow:'0 0 14px #6b1f8a, inset 0 0 12px #6b1f8a', zIndex:9989, pointerEvents:'none', transform:'translate(-50%,-50%)'});
  document.body.appendChild(ring);
  const done = ()=>{ d.remove(); ring.remove(); };
  try{
    d.animate([{opacity:0, transform:'translate(-50%,-140%) scale(1.6) rotate(-40deg)'}, {opacity:1, transform:'translate(-50%,-50%) scale(1) rotate(0deg)', offset:.45}, {opacity:0, transform:'translate(-50%,-50%) scale(.4) rotate(30deg)'}], {duration:900, easing:'ease-in'});
    ring.animate([{opacity:0, transform:'translate(-50%,-50%) scale(1.5)'}, {opacity:.9, transform:'translate(-50%,-50%) scale(.9)', offset:.5}, {opacity:0, transform:'translate(-50%,-50%) scale(.3)'}], {duration:900, easing:'ease-in'});
    setTimeout(done, 950);
  }catch(e){ done(); }
}
function floatGlyphs(fromEl, toEl, glyphs, opts){
  if(!fromEl || reducedMotion() || fxLevel() === 'none') return;
  opts = opts || {}; const a = fromEl.getBoundingClientRect(), b = (toEl || fromEl).getBoundingClientRect(); if(!(a.width > 0)) return;
  glyphs.forEach((g, i)=>{ const d = document.createElement('div'); d.textContent = g; d.setAttribute('aria-hidden', 'true');
    const x0 = a.left + a.width/2, y0 = a.top + a.height*0.4, x1 = b.left + b.width/2, y1 = b.top + b.height*0.4, dx = (Math.random() - .5) * 30;
    Object.assign(d.style, {position:'fixed', left:x0 + 'px', top:y0 + 'px', zIndex:9990, pointerEvents:'none', font:`${opts.size || 22}px/1 system-ui`, transform:'translate(-50%,-50%)', opacity:0});
    document.body.appendChild(d);
    try{ const an = d.animate([{opacity:0, transform:'translate(-50%,-50%) scale(.4)'}, {opacity:1, transform:`translate(calc(-50% + ${(x1 - x0)/2 + dx}px), calc(-50% + ${(y1 - y0)/2 - (opts.rise || 40)}px)) scale(1.1)`, offset:.5},
        {opacity:0, transform:`translate(calc(-50% + ${x1 - x0}px), calc(-50% + ${y1 - y0 - (opts.rise2 || 10)}px)) scale(.8)`}], {duration:(opts.ms || 1100) + i*90, delay:i*110, easing:'ease-in-out', fill:'forwards'});
      an.onfinish = ()=> d.remove(); setTimeout(()=> d.remove(), 2600); }catch(e){ d.remove(); } });
}
function en2Ring(x, y, size){ if(!hasGsap()) return; const r = en2Layer('', 'sfx-ring sfx-ring-dust'); gsap.set(r, {x, y, xPercent:-50, yPercent:-50, width:8, height:8, opacity:.95}); gsap.to(r, {width:size||60, height:size||60, opacity:0, duration:.42, ease:'power2.out', onComplete:()=> r.remove()}); }
function en4HemorrhageVfx(ev){
  const rc = matchState.replayCards && matchState.replayCards[ev.targetUid]; if(rc) rc.bleed = ev.total|0;
  setTimeout(()=>{ const el = boardCardEl(ev.targetUid); if(!el) return; try{ updateCardStatusDisplay(ev.targetUid); }catch(e){}
    try{ floatText(el, TX('ui.en4-float-hemorrhage'), 'bleed'); tintPulse(el, 'en4-hemo-pulse'); SoundKit.bleedApply && SoundKit.bleedApply(); }catch(e){}
    if(hasGsap() && !reducedMotion() && fxAtLeast('low')){ const c = en2Ctr(el);
      [-1, 1].forEach(dir=>{ const d = en2Layer('🩸', 'en4-hemo-drop'); gsap.set(d, {x:c.x, y:c.y - c.h*.1, xPercent:-50, yPercent:-50, scale:.6, opacity:0});
        gsap.timeline({onComplete:()=> d.remove()}).to(d, {opacity:1, scale:1, duration:.1}).to(d, {x:c.x + dir * c.w * .32, y:c.y + c.h * .18, rotation:dir * 25, duration:.36, ease:'power2.out'}).to(d, {opacity:0, y:'+=10', duration:.24}); }); } }, en4ImpactMs());
}
function en6StatusBadges(c, badges){ if(!c || !c.hibernating) return; badges.push(`<span class="abadge en6-hib" title="${escapeAttr(TX('ui.en6-hib-tip'))}">🛌</span>`); }
function fx10Vfx(ev){
  const F = window.SkillFX, m = matchState; if(!ev || !m || document.hidden) return;
  const el = uid=> uid == null ? null : boardCardEl(uid);
  const go = (fn, uid, cue, pre)=>{ const t0 = performance.now(); requestAnimationFrame(()=>{ if(performance.now() - t0 > 600) return; const e = el(uid), r = e && e.isConnected ? e.getBoundingClientRect() : null;
    if(cue) try{ SoundKit.at(r ? ((r.left + r.width/2)/Math.max(1, innerWidth))*2 - 1 : 0, ()=> SoundKit[cue]()); }catch(err){}
    if(!r || !(r.width > 0) || !F || !F[fn] || !fxAtLeast('low') || matchState !== m) return;
    try{ const x = pre ? pre(e) : null; F[fn](e, Object.assign({host: fxHostAt(e, 1500, r), rect: r, speed: m.speedMult || 1, calm: !fxAtLeast('med') || reducedMotion()}, x)); }catch(err){} }); };
  const box = uid=>{ const e = el(uid), r = e && e.isConnected ? e.getBoundingClientRect() : null; return r && r.width > 0 ? r : null; };
  const t = ev.type, k = ev.kind;
  if(t === 'statusFx' && k === 'avalancheWait') go('snowBury', ev.targetUid, skillFxOnce('fx10snow' + ev.attUid) ? 'snowThump' : null);
  else if(t === 'statusFx' && k === 'en20Ignite') go('igniteFlare', ev.targetUid, 'igniteWhoosh');
  else if(t === 'burnTick') setTimeout(()=> go('burnLick', ev.uid, 'burnCrackle'), 60);
  else if(t === 'skillSpent'){ const sel = (ev.keys || []).map(s=> /^triggers/.test(s) ? '.ab-trig' : /^\w+$/.test(s) ? `[data-sk="${s}"], .ab-${s}` : '').filter(Boolean).join(', ');
    go('spentPuff', ev.uid, 'spentPuff', e=>{ let c = null; try{ c = (sel && e.querySelector(sel)) || e.querySelector('.badges'); }catch(err){} return {chipRect: c ? c.getBoundingClientRect() : null}; }); }
  else if(t === 'spawn' && k === 'brood') (ev.uids || []).slice(0, 3).forEach((u, i)=>{ if(skillFxOnce('fx10brood' + u)) setTimeout(()=> go('broodDrop', u, null, ()=> ({fromRect: box(ev.nearUid)})), 140 + i*60); });
  else if(t === 'statusFx' && k === 'confuse') go('confuseSpin', ev.targetUid);
  else if(t === 'statusFx' && k === 'carrion') go('carrionFeed', ev.targetUid, 'carrionCaw', ()=> ({fromRect: box(ev.fromUid)}));
  else if(ev.cause === 'delivery' && ev.uid != null && /^(lumber|stone|metal|uranium|pearl|grace)$/.test(t)) go('deliveryCrate', ev.uid, 'crateThunk');
  else if(t === 'statusFx' && k === 'skitter') go('skitterDash', ev.attUid, 'skitterPatter');
  else if(t === 'statusFx' && k === 'thanatosis') go('playDead', ev.targetUid, 'playDeadFlop');
}
function fx1206Node(cls, x, y, kf, ms, delay, text, easing){
  const e = document.createElement('div'); e.className = 'fx1206 ' + cls; e.setAttribute('aria-hidden', 'true'); if(text) e.textContent = text;
  e.style.left = x.toFixed(1) + 'px'; e.style.top = y.toFixed(1) + 'px'; document.body.appendChild(e);
  try{ const a = e.animate(kf, {duration:Math.max(60, ms), delay:Math.max(0, delay || 0), easing:easing || 'cubic-bezier(.2,.7,.3,1)', fill:'both'}); a.onfinish = a.oncancel = ()=> e.remove(); }catch(err){ e.remove(); }
  setTimeout(()=> e.remove(), (Math.max(60, ms) + Math.max(0, delay || 0))*4 + 3000);
  return e; }
function vfx7Later(el, draw){ vfx7Q.a.push([el, draw]); if(vfx7Q.a.length > 1) return;
  Promise.resolve().then(()=>{ const q = vfx7Q.a.splice(0), rs = q.map(([e])=>{ const t = (e.querySelector && e.querySelector('.card-tile')) || e; return t.getBoundingClientRect(); });
    q.forEach(([e, d], k)=>{ if(rs[k].width) try{ d(rs[k]); }catch(err){} }); }); }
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
function av1CinePlay(ev, m){
  const name = av1CineOf(ev), none = {climax: Promise.resolve(), done: Promise.resolve(), on: false};
  if(!name || !av1CineFight(m) || (m._av1Played && m._av1Played.has(name))) return none;
  const plan = av1CinePlan(m, name), host = document.getElementById('battlefieldEl'); (m._av1Played || (m._av1Played = new Set())).add(name); BramblewoodCinematic.omenEnd(host);
  if(!plan || !host) return none;
  let hit; const climax = new Promise(r=> hit = r), reduced = reducedMotion();
  const p = BramblewoodCinematic[name](host, {cut: plan === 'cut', speed: Math.max(1, m.speedMult || 1), reduced, onImpact: hit, passive: !m.resolving});
  if(plan === 'full' && !reduced){ const s = av1CineSeen(); s.add(name); try{ localStorage.setItem(AV1_CINE_SEEN_KEY, JSON.stringify([...s])); }catch(e){} }
  m._rrBeat = performance.now();
  return {climax: Promise.race([climax, p, sleep(plan === 'cut' ? 2500 : 5000)]), done: Promise.race([p, sleep(8000)]), on: true, name, plan, p};
}
function showSimRunError(msg){
  const el = document.getElementById('simRunError'); if(!el) return;
  el.textContent = msg; el.hidden = false;
  shakeEl(el);
}
function renderSimResults(){
  const {wins, n, aggregate, cardDefs} = simResults;
  const pctA = (100*wins[1]/n).toFixed(1), pctB = (100*wins[2]/n).toFixed(1), pctD = (100*wins[0]/n).toFixed(1);
  document.getElementById('resultsPanel').hidden = false;
  document.getElementById('winBar').innerHTML = `
    <div style="width:${pctA}%; background:var(--p1);">Deck A ${pctA}%</div>
    <div style="width:${pctB}%; background:var(--p2);">Deck B ${pctB}%</div>
    ${wins[0]?`<div style="width:${pctD}%; background:var(--grave);">Draw ${pctD}%</div>`:''}`;
  document.getElementById('resultsSummary').textContent = `${n.toLocaleString()} games simulated.`;
  const rows = Object.values(aggregate).map(s=>{
    const overallWinPct = s.side==='A' ? wins[1]/n : wins[2]/n;
    const winWhenPlayed = s.gamesWithPlay ? s.gamesWonWithPlay/s.gamesWithPlay : 0;
    const influence = s.gamesWithPlay ? (winWhenPlayed-overallWinPct) : 0;
    return Object.assign({}, s, {winWhenPlayed, influence, name: (cardDefs[s.defId]||{}).name || s.defId, icon:(cardDefs[s.defId]||{}).icon||''});
  }).sort((a,b)=> b.influence-a.influence);
  const cols = [['name','Card'],['side','Side'],['drawn','Drawn'],['played','Played'],['dealt','Dealt'],['taken','Taken'],['faceDamage','Face Dmg'],['kills','Kills'],['deaths','Deaths'],['lumberGenerated','Lumber'],['graceGenerated','Grace'],['exiled','Exiled'],['winWhenPlayed','Win% Played'],['influence','Influence']];
  const table = document.getElementById('resultsTable');
  table.innerHTML = `<thead><tr>${cols.map(([k,l])=>`<th data-sort="${k}">${l}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(simResultsRowHTML).join('')}</tbody>`;
  table.querySelectorAll('th').forEach(th=> th.addEventListener('click', ()=>{
    const key = th.getAttribute('data-sort');
    rows.sort((a,b)=> typeof a[key]==='string' ? String(a[key]).localeCompare(String(b[key])) : (b[key]-a[key]));
    document.getElementById('resultsTable').querySelector('tbody').innerHTML = rows.map(simResultsRowHTML).join('');
  }));
}
function forgeUid(id){ if(!id || forgeCopyPick.id !== id || !forgeCopyPick.uid) return null; return (myCardCopies[id]||[]).some(c=> c && c.uid === forgeCopyPick.uid) ? forgeCopyPick.uid : null; }
function scaleFlagKey(n){ return 'scale:' + n.map + ':' + n.key; }
function scalesFound(){ const f = loadDialogueFlags(); return DRAGON_SCALE_NODES.filter(n=> f[scaleFlagKey(n)]); }
function scaleTrailEggFx(el){
  const F = (typeof window !== 'undefined' && window.FX) ? window.FX.F : null, g = typeof gsap !== 'undefined' ? gsap : null;
  if(!F || !g || !el || !F.layer || !F.pt || reducedMotion() || fxLevel() === 'none') return Promise.resolve();
  const c = F.pt(el), h = F.layer('fxf-degg', ''), s = {a:0, r:120}, n = DRAGON_SCALE_NODES.length; h.style.zIndex = 10070;
  const sc = Array.from({length:n}, ()=>{ const e = document.createElement('i'); e.className = 'fxf-scale'; h.appendChild(e); return e; });
  return new Promise(res=> g.timeline({onComplete:()=>{ h.remove(); res(); }})
    .to(s, {a:Math.PI*3, r:6, duration:1.3, ease:'power2.in', onUpdate:()=> sc.forEach((e, i)=>{ const a = s.a + i/n*Math.PI*2; g.set(e, {x:c.x - 17 + Math.cos(a)*s.r, y:c.y - 21 + Math.sin(a)*s.r, scale:.6}); })})
    .add(()=>{ try{ if(F.vignette) F.vignette('rgba(160,20,0,.6)', {peak:.7}); if(F.ring) F.ring(c.x, c.y, {color:'#ff3b1a', size:160}); if(F.burst) F.burst(c.x, c.y, {n:16, colors:['#ff6a2a', '#ffcf6a'], dist:[40, 110], glow:true, size:5}); }catch(e){} }, 1.3)
    .to(sc, {opacity:0, duration:.1}, 1.3));
}
function forgeReadyFor(id){
  if(forgeMode==='smith' || forgeMode==='facility' || forgeMode==='raid') return false;
  if(forgeMode==='fuse'){ const d = getCardDefs()[id]; return !!d && fuseAllCountFor(id, maxCopiesForRarity(d.rarity)) > 0; }
  if(forgeMode==='refine'){ const i = bestCopyIndex(id); if(i < 0) return false; const nx = REFINE_LADDER[copyRefineRank(myCardCopies[id][i]) + 1]; return !!(nx && refineStepOpen(nx) && canAffordCost(nx.cost)); }
  if(forgeMode==='enchant'){ const d = getCardDefs()[id]; if(!d || !cardHasSocket(d)) return false; socketsNormalize(id); const st = materiaStore(), m = myCardSockets[id] || {};
    const cap = socketSlotsOf(d); return (myCardCopies[id]||[]).some(c=> c && c.uid && gemParts(m[c.uid]).length < cap) && socketGemChoices().some(k=> (st[k.id]||0) > 0) && canAffordCost(socketCost(d, 'apply')); }
  const L = getCardLevel(id); return L < 10 ? canAffordLevelUp(L, id) : (limitBreakState(id).ok || (nextPrestigeTier(id) ? canAffordPrestige(id) : false));
}
function raidRecipeReady(raid, id){ const d = getCardDefs()[id]; return !!d && raidCardRevealed(id, d) && !RaidM.raidRecipeShort(myCurrencies, raid.id, raidRecipeOf(raid, id)).length; }
function forgeGemFuse(btn){
  if(forgeBusy) return; const kind = btn.dataset.gemFuse, r = btn.getAttribute('aria-disabled')==='true' ? null : gemFuse(kind);
  if(!r){ denyShake(btn); return; }
  try{ SoundKit.materiaForm(); materiaBurstVfx(socketKind(kind)); }catch(e){}
  renderForge();
  showToast(TX('toast.c3-fused', {gem: socketGemName(r.into)}), 'ok');
}
function fuseSpareCount(id){ try{ if(!copyModelOn() || isFactionPoolDef(getCardDefs()[id])  ) return 0; copyModelSync(id); return copySpareIdx(id).length; }catch(e){ return 0; } }
function reinforceStageAnimation(afterHTML, lvText){
  return new Promise(resolve=>{
    const st = document.getElementById('rfStage'), big = st && st.querySelector('.fg-rf-big');
    const swap = ()=>{ if(big && afterHTML){ big.innerHTML = afterHTML; } const lv = st && st.querySelector('.fg-rf-lv'); if(lv && lvText) lv.textContent = lvText; };
    if(!st || !big || reducedMotion() || !big.animate){ swap(); resolve(); return; }
    const w = big.offsetWidth, h = big.offsetHeight;
    const spots = [[.12, .05], [.88, .08], [.05, .48], [.95, .55], [.3, .96], [.72, .96]];
    spots.forEach(([fx, fy], k)=> setTimeout(()=>{
      const b = document.createElement('i'); b.className = 'fg-rf-stone'; b.style.left = (fx * w) + 'px'; b.style.top = (fy * h) + 'px'; big.appendChild(b);
      b.animate([{transform:'translate(-50%, -220%) rotate(-25deg)', opacity:0}, {transform:'translate(-50%, -50%) rotate(4deg)', opacity:1, offset:.7}, {transform:'translate(-50%, -50%) rotate(0deg)', opacity:1}], {duration: 300, easing:'cubic-bezier(.5,0,.8,.4)', fill:'forwards'})
        .onfinish = ()=>{ big.animate([{transform:'translateY(0)'}, {transform:'translateY(3px)'}, {transform:'translateY(0)'}], {duration: 140});
          const p = document.createElement('i'); p.className = 'fg-rf-dust'; p.style.left = b.style.left; p.style.top = b.style.top; big.appendChild(p);
          p.animate([{transform:'translate(-50%, -50%) scale(.3)', opacity:.9}, {transform:'translate(-50%, -50%) scale(1.8)', opacity:0}], {duration: 520, easing:'ease-out', fill:'forwards'}).onfinish = ()=> p.remove();
          try{ SoundKit.clang && SoundKit.clang(); }catch(e){} };
    }, k * 150));
    setTimeout(()=>{ big.querySelectorAll('.fg-rf-stone').forEach(x=> x.animate([{opacity:1}, {opacity:0}], {duration: 300, fill:'forwards'})); st.classList.add('is-set'); }, spots.length * 150 + 300);
    setTimeout(()=>{ swap(); st.classList.remove('is-set'); resolve(); }, spots.length * 150 + 700);
  });
}
function wireRaidViewer(v){
  if(!v || v._rv) return; v._rv = 1;
  const card = v.querySelector('.fg-rv-card'), front = v.querySelector('.fg-rv-front .card-tile'); if(!card) return;
  const rm = ()=> reducedMotion();
  let face = 0, rx = 0, ry = 0, drag = null;
  const set = (x, y, gx, gy)=>{ rx = x; ry = y; { const fc = Math.cos(y * Math.PI / 180) < -0.000001 ? 'back' : 'front'; if(card.dataset.facing !== fc) card.dataset.facing = fc; }   card.style.setProperty('--rvx', x.toFixed(2) + 'deg'); card.style.setProperty('--rvy', y.toFixed(2) + 'deg');
    if(gx != null){ card.style.setProperty('--gx', gx.toFixed(1) + '%'); card.style.setProperty('--gy', gy.toFixed(1) + '%');
      if(front){ front.style.setProperty('--hx', gx.toFixed(1) + '%'); front.style.setProperty('--hy', gy.toFixed(1) + '%'); front.style.setProperty('--hbx', (50 + (gx - 50) * .6).toFixed(1) + '%'); front.style.setProperty('--hby', (50 + (gy - 50) * .6).toFixed(1) + '%'); } } };
  const showFace = ()=> v.classList.toggle('is-back', Math.round(((face % 360) + 360) % 360) === 180);
  const turn = by=>{ face += by; card.classList.remove('is-live', 'is-drag'); set(0, face); showFace(); try{ SoundKit.gadget && SoundKit.gadget(); }catch(e){} };
  v.addEventListener('pointermove', e=>{
    const r = card.getBoundingClientRect(); if(!r.width) return;
    const px = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), py = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
    if(drag){ const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved = Math.max(drag.moved, Math.abs(dx)); if(rm()) return;
      set(Math.max(-28, Math.min(28, drag.rx - dy * .3)), drag.ry + dx * .65, px * 100, py * 100); return; }
    if(e.pointerType === 'touch' || rm()) return;
    card.classList.add('is-live'); set((.5 - py) * 20, face + (px - .5) * 28, px * 100, py * 100);
  });
  v.addEventListener('pointerleave', ()=>{ if(drag) return; card.classList.remove('is-live'); set(0, face); });
  v.addEventListener('pointerdown', e=>{ if(e.target.closest('button')) return; drag = {x: e.clientX, y: e.clientY, rx, ry, moved: 0, id: e.pointerId}; card.classList.add('is-drag'); try{ v.setPointerCapture(e.pointerId); }catch(err){} });
  const end = ()=>{ if(!drag) return; const d = drag; drag = null; card.classList.remove('is-drag', 'is-live');
    if(rm()){ if(d.moved > 40) face += 180; } else face = Math.round(ry / 180) * 180;
    set(0, face); showFace(); };
  v.addEventListener('pointerup', end); v.addEventListener('pointercancel', end);
  v.addEventListener('keydown', e=>{ if(e.key === 'ArrowLeft'){ e.preventDefault(); turn(-180); } else if(e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' '){ e.preventDefault(); turn(180); } });
  const tb = v.querySelector('[data-rv-turn]'); if(tb) tb.addEventListener('click', e=>{ e.stopPropagation(); turn(180); });
}
function shopTicketShelfHTML(i, selected){
  const k = 'ticket:1', full = shopTicketFull(), tilt = ((i*37) % 7) - 3;
  return `<button type="button" class="shelf-item is-kit ${full?'is-off':''} ${k===selected?'is-selected':''}" data-shelfitem="${k}" aria-pressed="${k===selected}" aria-label="${escapeAttr(RENAME_TICKET.name)}"><span class="shelf-kit" aria-hidden="true"><span class="sk-ico">${RENAME_TICKET.icon}</span></span><span class="shelf-tape" style="--tilt:${tilt}deg">${escapeHtml(RENAME_TICKET.name)}</span><span class="shelf-tag">${full ? escapeHtml(TX('ui.rename-ticket-full-tag')) : shelfPriceHTML({gold:RENAME_TICKET_PRICE, gems:0})}</span></button>`;
}
function wildpathSpent(){ const r = wildpathRanks(); let t = 0; WILDPATH_TREES.forEach(tr=> tr.nodes.forEach(n=>{ t += (r[n.id]||0) * wildpathCost(n); })); return t; }
function wildpathCanLearn(n){ const r = wildpathRanks(); if((r[n.id]||0) >= (n.ranks||1)) return 'max'; if(!(n.req||[]).every(q=> (r[q]||0) > 0) && (n.req||[]).length) return 'locked'; return wildpathAvailable() >= wildpathCost(n) ? 'ok' : 'points'; }
function stompStateHTML(kind){
  if(kind === 'loading') return `<section class="panel stomp-state is-loading" role="status" aria-live="polite"><div class="ss-skel" aria-hidden="true"><span class="ss-card"></span><span class="ss-lines"><i></i><i></i><i></i></span></div><p class="ss-msg">${escapeHtml(TX('ui.stomp-loading'))}</p></section>`;
  return `<section class="panel stomp-state is-error" role="alert"><span class="ss-ico" aria-hidden="true">🐾</span><h3>${escapeHtml(TX('ui.stomp-error'))}</h3><p class="panel-sub">${escapeHtml(TX('ui.stomp-error-hint'))}</p><button type="button" class="btn primary" id="stompRetryBtn">↻ ${escapeHtml(TX('ui.stomp-retry'))}</button></section>`;
}
function renderStomp(){
  const root = document.getElementById('view-stomp'); if(!root) return;
  root.classList.add('stomp-scene', 'map-theme-marena');
  const title = TX('ui.stomp-title');
  root.dataset.sign = '🐾 ' + (window.i18 ? i18(title) : title);
  if(!root.querySelector(':scope > #stompBody')){
    root.innerHTML = `<div class="stomp-dust" aria-hidden="true">${Array.from({length:12}, (_, k)=> `<i style="left:${(k*37)%94 + 3}%; animation-delay:${-((k*1.3)%7).toFixed(1)}s; animation-duration:${7 + (k*0.9)%5}s"></i>`).join('')}</div>
      <header class="stomp-head"><h2 class="sr-only">🐾 ${escapeHtml(title)}</h2><p class="stomp-sub">${escapeHtml(TX('ui.stomp-sub'))}</p></header>
      <div id="stompBody"></div>`;
  }
  const body = document.getElementById('stompBody');
  if(!stompDataReady()){
    body.innerHTML = stompStateHTML(stompLoadTries < 20 ? 'loading' : 'error');
    if(stompLoadTries++ < 20) setTimeout(()=>{ if(typeof currentTab !== 'undefined' && currentTab === 'stomp') renderStomp(); }, 250);
    else { const rb = document.getElementById('stompRetryBtn'); if(rb) rb.onclick = ()=>{ stompLoadTries = 0; renderStomp(); }; }
    return;
  }
  stompLoadTries = 0;
  try{ renderHeroHall(body); }
  catch(e){
    try{ console.error('[Bramblewood] Stomping Grounds failed to draw:', e); }catch(_){}
    body.innerHTML = stompStateHTML('error');
    const rb = document.getElementById('stompRetryBtn'); if(rb) rb.onclick = ()=>{ root.innerHTML = ''; renderStomp(); };
  }
}
function heroPreviewDef(k){
  const P = HERO_PEOPLES[k], ad = CARD_DEFS_BASELINE[P.art] || {};
  return {id:HERO_ID, name:P.label, icon:P.icon, art:ad.art || '', hero:true, heroLevel:1, attack:P.base.attack, health:P.base.health,
    cost:1, wait:1, rarity:heroRarityForLevel(1), archetypes:P.archetypes.slice(), effects:{}, locked:false};
}
function packOnSale(p){ if(p && p.id === 'world1') return world1Open() && p.available !== false; if(p && p.id === 'hamper' && world1Open()) return false;   if(p && p.id === MYSTERY_PACK_ID && !p.anytime) return mysteryPacksLeft() > 0; return p && (packMerchant(p) || !(p.comingSoon === undefined ? SHOP_PACKS_COMING_SOON.has(p.id) : p.comingSoon))   && p.available!==false && !packMerchantLocked(p); }
function resetShopPacksOverride(){ return ensureGroup("admin").then(()=> resetShopPacksOverride.apply(this, arguments)); }
function refreshShopAfford(){
  document.querySelectorAll('#shopPackGrid [data-buypack]').forEach(btn=>{
    const pack = shopPacksAll().find(p=>p.id===btn.getAttribute('data-buypack'));
    btn.disabled = !canAffordPacks(pack, +(btn.dataset.qty||1));
  });
  const row = document.getElementById('shopCurrencyRow');
  if(row) row.innerHTML = shopCurrencyRowInnerHTML();
}
function nestBuildRowHTML(){
  const n = nestState(), nx = nextNestUnlock(n), open = nestSlotsOpen(n), max = Math.min(NEST_SLOTS, NEST_UNLOCKS.length);
  return `<div class="forge-upgrade upg-row nest-build-row" role="group" aria-label="${escapeAttr(TX('ui.nest-upg-title'))}"><div class="fu-now"><b>${escapeHtml(TX('ui.nest-upg-title'))}</b> <small>${escapeHtml(TX('ui.nest-upg-built', {open, max}))}</small></div>
    <div class="fu-next">${!nx ? `<span>${escapeHtml(TX('ui.nest-upg-all'))}</span>` : !nx.reached ? `<span class="fu-gate">🔒 ${escapeHtml(TX('ui.ui21-nest-discovery'))}</span>`  
      : `<button type="button" class="btn small primary" data-nest-build="1" ${nx.affordable ? '' : 'aria-disabled="true"'}>${escapeHtml(TX('ui.nest-upg-btn'))}${btnCostHTML(nx.cost)}</button>`}</div></div>`;
}
function nestPlaced(n){ return (n || nestState()).eggs.filter(e=> e.placed !== false); }
function nestSlotFor(n, slot){
  const L = nestSlotLayout(n);
  if(slot == null || slot === ''){ const i = L.slots.indexOf(null); return i >= 0 ? {ok:true, slot:i} : {ok:false, why:'full'}; }
  slot = Number(slot); if(!Number.isInteger(slot) || slot < 0 || slot >= NEST_SLOTS) return {ok:false, why:'locked'};
  if(slot >= L.open) return {ok:false, why:'locked'};
  if(L.slots[slot]) return {ok:false, why:'taken'};
  return {ok:true, slot};
}
function nurtureCandidates(){ const defs = getCardDefs(), busy = new Set(nestState().eggs.filter(e=> e.kind === 'nurture').map(e=> e.cardId));
  return Object.keys(defs).filter(id=> defs[id] && !defs[id].token && !defs[id].test && defs[id].cardType !== 'materia' && (myCardCopies[id]||[]).length && nestHasLevel0Copy(id) && !busy.has(id)); }
function nestHasLevel0Copy(id){ if(getCardLevel(id) === 0) return true; if(!copyModelOn()) return false; copyModelSync(id); return (myCardCopies[id]||[]).some(c=> copyLevel(id, c) === 0); }
function hatchEgg(eggId){
  const n = nestState(); const egg = n.eggs.find(e=> e.id===eggId); if(!egg || Date.now() < egg.hatchAt) return null;
  let pool = nestPoolFor(nestItemType(egg)); if(!pool.length) pool = nestPoolFor('woodland');
  if(!pool.length) return null;
  const w = d=> ({common:6, uncommon:3, rare:1})[d.rarity || 'common'] || 1, tot = pool.reduce((a, d)=> a + w(d), 0);
  let r = Math.random()*tot, d = pool[pool.length-1]; for(const x of pool){ r -= w(x); if(r <= 0){ d = x; break; } }
  n.eggs = n.eggs.filter(e=> e.id!==eggId); saveNestState(n);
  const isNew = !myUnlockedCardIds.has(d.id) && !(myCardCopies[d.id]||[]).length, wasLevelled = myCardLevels[d.id] > 0;
  unlockCardForPlayer(d.id, 'egg'); try{ noteNestSpecies(d.id); }catch(e){}
  if(isNew && cardBaseLevel(d) > 0 && !wasLevelled){ if(myCardLevels[d.id] === cardBaseLevel(d)) delete myCardLevels[d.id];
    try{ const a = myCardCopies[d.id] || [], c = a[a.length - 1]; if(c && copyModelOn()){ c.level = 0; c.hatch = 1; c.lv0 = 1; saveCardCopies(); } }catch(e){} }
  if(egg.kind === 'baby'){ myCurrencies.kibble = (myCurrencies.kibble||0) + 2; saveCurrencies(); }
  return d.id;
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
function holdPacksForReplay(){ if(packRevealQueue.length) packHoldForReplay = Date.now(); }
function openFactionPack(id){
  const fp = FACTION_PACKS[id]; if(!fp) return false;
  const busy = document.getElementById('packOpenOverlay'); if(busy && !busy.hidden) return false;
  if(!factionPackPool(fp, 'own').length){ showToast(TX('toast.this-pack-is-empty-right-now'), 'error'); return false; }
  const inv = loadFactionPacks(); if(!(inv[id] > 0)) return false;
  const c = creditFactionPack(id); if(!c) return false;
  inv[id]--; saveFactionPacks(inv);
  queuePackReveal(c.pack, c.o);
  return true;
}
function faction2Copies(d){ return (d && d.rarity || 'common') === 'common' ? 2 : 1; }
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
function openFreePack(id){
  const busy = document.getElementById('packOpenOverlay'); if(busy && !busy.hidden) return false;
  const inv = loadFreePacks(); if(!((inv[id]|0) > 0)) return false;
  const c = creditFreePack(id); if(!c) return false;
  inv[id] = (inv[id]|0) - 1; saveFreePacks(inv);
  queuePackReveal(c.pack, c.o);
  return true;
}
function openPackAnimation(){ return ensureGroup("pack").then(()=> openPackAnimation.apply(this, arguments)); }
async function loadMyGuild(){
  guildDataLoaded = false; guildLoadError = false;
  if(!sbClient || !cloudUserId){ myGuild=null; myGuildMembers=null; guildDataLoaded=true; if(currentTab==='guild') renderGuild(); return; }
  try{
    const { data: membership, error: memErr } = await sbClient.from('guild_members').select('guild_id').eq('profile_id', cloudUserId).maybeSingle();
    if(memErr) throw memErr;
    if(!membership){
      myGuild = null; myGuildMembers = null; noteGuildOwner(false);
      resetGuildSkills();
      loadGuildBrowseList();
    } else {
      const { data: guild, error: gErr } = await sbClient.from('guilds').select('*').eq('id', membership.guild_id).maybeSingle();
      if(gErr) throw gErr;
      const { data: members, error: mErr } = await sbClient.from('guild_members').select('profile_id, role, joined_at, profiles(display_name, rating)').eq('guild_id', membership.guild_id).order('joined_at', {ascending:true});
      if(mErr) throw mErr;
      myGuild = guild;
      myGuildMembers = members || [];
      const me = myGuildMembers.find(m=> m.profile_id===cloudUserId);
      noteGuildOwner(!!(me && me.role === 'owner'));
      if(me && me.role==='owner' && giftFounderRenameTicket(guild)) setTimeout(()=>{ try{ showToast(TX('toast.rename-ticket-gift'), 'ok'); }catch(e){} }, 600);
      loadGuildSkills(guild.id).then(()=>{ if(currentTab==='guild' && myGuild && myGuild.id === guild.id) renderGuild(); });
    }
  }catch(e){ myGuild=null; myGuildMembers=null; guildLoadError = true; }
  guildDataLoaded = true;
  if(currentTab==='guild') renderGuild();
}
function guildNameProblem(raw, current){
  const name = String(raw == null ? '' : raw).trim().replace(/\s+/g, ' '), n = Array.from(name).length;
  if(n < GUILD_NAME_MIN || n > GUILD_NAME_MAX) return {name, err: TX('ui.guild-name-length', {min: GUILD_NAME_MIN, max: GUILD_NAME_MAX, n})};
  if(current != null && name === String(current)) return {name, err: TX('ui.guild-name-unchanged')};
  return {name, err: ''};
}
function guildBrambleHpPct(){ return GuildM ? GuildM.brambleHpPct(guildRaidLevels().levels) : 0; }
function socialTeardown(){
  Social.beat = null; Social.seenAt = 0;
  ['presence','friendSub','inviteSub'].forEach(k=>{ try{ if(Social[k] && sbClient) sbClient.removeChannel(Social[k]); }catch(e){} Social[k] = null; });
  if(Social.heartbeat){ Social.heartbeat.stop(); Social.heartbeat = null; }
  try{ if(GD.inviteSub && sbClient) sbClient.removeChannel(GD.inviteSub); }catch(e){} try{ GD.inviteSub = null; GD.invites = []; }catch(e){}
  Social.rows = []; Social.online = new Set(); Social.incomingInvites = []; Social.myCode = null; Social.outgoingInvite = null; Social.listError = false;
  hideInviteBanner();
}
function wireFriendsExtras(root){
  const box = root.querySelector('#frExtras'); if(!box) return;
  box.onclick = e=>{
    const t = e.target.closest('button'); if(!t) return;
    if(t.dataset.npcAdd){ const k = t.dataset.npcAdd, mine = loadNpcFriends(); if(!mine.includes(k)){ mine.push(k); saveNpcFriends(mine); }
      const pick = NPC_FRIEND_PICKS.find(p=> p.who === k) || {hi:['Friends!']}, sp = DIALOGUE_SPEAKERS[k] || {};
      try{ SoundKit.unlockChime ? SoundKit.unlockChime() : SoundKit.buffUp(); }catch(_){}
      showToast(`${sp.icon || '🌿'} ${sp.name || k}: “${pick.hi[0]}”`, 'ok');
      npcSuggestRevealed = true; renderFriends(); return; }
    if(t.dataset.npcHi){ const k = t.dataset.npcHi, pick = NPC_FRIEND_PICKS.find(p=> p.who === k) || {hi:['Hello!']}, sp = DIALOGUE_SPEAKERS[k] || {};
      const line = pick.hi[Math.floor(Math.random() * pick.hi.length)];
      DIALOGUES['npcfriend:' + k] = {lines:[{who:k, text:line}]};
      try{ playDialogue('npcfriend:' + k); }catch(_){ showToast(`${sp.icon || '🌿'} ${sp.name || k}: “${line}”`); }
      return; }
    if(t.dataset.frRo != null) openRecentOpponentDeck(+t.dataset.frRo);
  };
  const sug = box.querySelector('#frSuggest.is-waiting');
  if(sug) setTimeout(()=>{ if(!sug.isConnected) return; npcSuggestRevealed = true; sug.hidden = false; sug.classList.remove('is-waiting'); sug.classList.add('is-in'); }, 1000);
}
function renderFriends(){
  const root = document.getElementById('view-friends'); if(!root) return;
  if(!isSignedIn()){
    root.innerHTML = `<div class="panel fr-panel"><h2>👥 Friends</h2><p class="panel-sub">Add friends, see who’s online, and invite them to private matches.</p><button type="button" class="btn primary" id="frSignInBtn">Sign in to use Friends</button>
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
  net1RefreshFriendsSeen();
  root.innerHTML = `<div class="panel fr-panel">
      <div class="fr-head"><h2>👥 Friends</h2>
        <div class="fr-code" title="Share this so friends can add you">Your code <b id="frMyCode">${escapeHtml(Social.myCode||'——')}</b> <button type="button" class="btn small ghost" id="frCopyCode">Copy</button></div></div>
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
function marketGrantBought(l, data){
  const esc = marketEscrowOf(data), n0 = (myCardCopies[l.card_id] || []).length, h0 = loadPitchHeld().length;
  unlockCardForPlayer(l.card_id, 'market', esc ? {shiny: !!esc.s} : undefined);
  if(esc) return marketTakeCopy(l.card_id, esc, n0, h0);
  const c = myCardCopies[l.card_id]; if(l.foil && c && c.length){ c[c.length-1].foil = true; saveCardCopies(); }
}
function barkVoiceFor(d){
  d = d || {}; const arch = d.archetypes || [], sp = d.species || [];
  let v = null; for(const a of arch){ if(BARK_VOICE_BY_ARCH[a]){ v = BARK_VOICE_BY_ARCH[a]; break; } }
  if(!v) for(const s of sp){ if(BARK_VOICES[s]){ v = BARK_VOICES[s]; break; } }
  v = Object.assign({base:360, rate:12, wave:'triangle', spread:.2, formant:2.4}, v || {});
  let h = 0; const id = String(d.id || d.name || ''); for(let i = 0; i < id.length; i++) h = (h*31 + id.charCodeAt(i)) >>> 0;
  v.base = v.base * (0.93 + (h % 15) / 100);
  return v;
}
function rankSave(s){ try{ localStorage.setItem(RANK_KEY, JSON.stringify(s)); }catch(e){} }
function expIsV4(run){ return !!run && run.v === BramblewoodRogue.ROUND_V; }