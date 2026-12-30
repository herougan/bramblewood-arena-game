
function grantToText(g){ g = g || {}; const st = (g.attack || g.health) ? [`+${Number(g.attack)||0}/+${Number(g.health)||0}`] : []; return st.concat(Object.entries(g).filter(([k])=> k !== 'attack' && k !== 'health').map(([k, v])=> v === true ? k : `${k} ${v}`)).join(', '); }
function espritWhoOf(v, e){ return (Array.isArray(v) && v[2] === 'any') || (e && e.espritWho === 'any') ? 'any' : 'kin'; }
function e22BuildText(v){ const z = e22BuildSize(v); return `${z.atk}/${z.hp} Palisade`; }
function e22ResOf(e){ const r = e && typeof e.deliveryRes === 'string' ? e.deliveryRes.toLowerCase().replace(/s$/, '') : 'lumber'; return E22_RES.includes(r) ? r : 'lumber'; }
function pvpLevelStranger(ghost, myBR){ const L = pvpStrangerLevel(ghost, myBR); if(L == null) return ghost;
  let deck = ghost.deck; try{ deck = levelledEnemyDeck({key: 'pvp', leaders: (ghost.leaders || []).slice(), enemyLevel: L, levelCap: 10}, ghost.deck); }catch(e){ deck = ghost.deck; }
  return Object.assign({}, ghost, {deck, pvpLevel: L, deckAtLevel1: ghost.deck}); }
function liegeOfApp(e){ const g = e && e.liegeGrant; return g && typeof g === 'object' && Object.keys(g).length ? g : LIEGE_DEFAULT_APP; }
function dmgWord(t){ return t && t !== 'physical' ? (DMG_LABEL[t] || t).toLowerCase() + ' ' : ''; }
function displayTypesOf(d){ return archetypesOf(d).filter(a=> !TYPE_HIDDEN.has(a)); }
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
function plainSkillDefKeys(){ const n = SKILL_DEFS.length + PASSIVE_DEFS.length; if(plainDefMemo && plainDefMemo.n === n) return plainDefMemo.set;
  const set = new Set(); SKILL_DEFS.concat(PASSIVE_DEFS).forEach(p=>{ if(p && p.key && p.label && !p.retired && !p.get) set.add(p.key); }); plainDefMemo = {n, set}; return set; }
function effectiveCardDefsForHash(){
  const out = Object.assign({}, CARD_DEFS_BASELINE, liveCards);
  try{ if(typeof matchState!=='undefined' && matchState && matchState.engine && matchState.engine.derivedDefs) Object.assign(out, matchState.engine.derivedDefs); }catch(e){}
  Object.keys(liveDeletes).forEach(id=>{ delete out[id]; });
  return out;
}
function cheat2WalletIssues(w){ const out = []; if(!w || typeof w !== 'object') return out;
  Object.keys(CHEAT2_SANE).forEach(k=>{ if(w[k] == null) return; const v = Number(w[k]); if(!isFinite(v) || v < 0 || v > CHEAT2_SANE[k]) out.push(k); }); return out; }
function cheat2SoonReport(){ if(cheat2Mem.timer || typeof setTimeout !== 'function') return; cheat2Mem.timer = setTimeout(()=>{ cheat2Mem.timer = null; cheat2Report(); }, 20000); }
function ui27GoUpdate(serverBuild){
  const r = ui27UpdateRec(), tries = r && r.to === serverBuild ? (r.tries | 0) + 1 : 1;
  try{ sessionStorage.removeItem(VERSION_SEEN_KEY); sessionStorage.setItem(UI27_UPDATE_KEY, JSON.stringify({to: serverBuild, from: BUILD_ID, at: Date.now(), tries})); }catch(e){}
  const u = new URL(location.href); u.searchParams.set('v', serverBuild);
  let went = false; const go = ()=>{ if(went) return; went = true; try{ location.replace(u.toString()); }catch(e){ location.reload(); } };
  try{ fetch(location.pathname, {cache: 'reload', credentials: 'same-origin'}).then(go, go); setTimeout(go, 2500); }catch(e){ go(); }
}
function cardSourceOf(d){
  if(d && d.source && d.source.kind) return d.source;
  if(TUTORIAL_REWARD_IDS.includes(d.id)) return {kind:'base', auto:true, tutorialReward:true};
  const rawLocked = !!((liveCards[d.id] || CARD_DEFS_BASELINE[d.id] || d).locked);
  if(d.rarity==='starter' || d.basic || d.id==='wandering-traveller' || !rawLocked) return {kind:'base', auto:true};
  return {kind:'unsorted', auto:true};
}
function packIndexReset(){ packIdxCache = null; }
function codexTierName(tier){ return CODEX_TIER_THEMES[tier-1] || `Further lands ${tier}`; }
function isHofVariant(d){ return !!(d && d.hallOfFame && (d.hallOfFame.variant==='classic' || d.hallOfFame.variant==='antique')); }
function dropCataphractOnReady(id, d){
  if(id !== 'cataphract-destrier' || !d || !d.effects || typeof d.effects !== 'object') return d;
  const e = d.effects, trs = Array.isArray(e.triggers) ? e.triggers : null;
  const legacyTrig = t=> t && t.on === 'onReady' && (t.do === 'damage' || t.do === 'missile') && Number(t.amount) === 6;
  if(!e.onReadyDamage && !(trs && trs.some(legacyTrig))) return d;
  const fx = Object.assign({}, e); delete fx.onReadyDamage; if(trs) fx.triggers = trs.filter(t=> !legacyTrig(t));
  return Object.assign({}, d, {effects: fx});
}
function ambienceFx(mapId, o){
  o = o || {}; const k = (typeof BramblewoodShaders!=='undefined' && BramblewoodShaders.MAP_KIND) ? BramblewoodShaders.MAP_KIND[mapId] : null;
  return {rain: !!o.rain, storm: !!o.sandstorm, glass: !!o.glass, sand: !o.rain && (AMB_SAND_BIOMES.has(MAP_BIOME_OF[mapId]) || !!o.sandstorm),
    rumble: AMB_RUMBLE_KINDS.has(k) || mapId === 'm22', fog: !!o.fog || MISTY_MAPS.has(mapId)};
}
function fxExplicit(){ try{ return FX_ORDER.includes(localStorage.getItem(FX_KEY)); }catch(e){ return false; } }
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
function codexSkillChoices(){ try{ const seen = new Set(); return skillBookEntries().filter(e=> e.ch === 'sk' && !e.hint).map(e=> ({key:skillFamilyId(e.key), icon:SKILL_ICON[skillFamilyId(e.key)] || e.icon, name: ['arrow', 'fireBolt', 'sleepPowder'  ].includes(skillFamilyId(e.key)) ? codexFamilyName(skillFamilyId(e.key)) : e.name})).filter(e=>{ if(seen.has(e.key)) return false; seen.add(e.key); return true; }); }catch(e){ return []; } }
function cfSortOptionsHTML(sel, extra){
  return CF_SORTS.concat(extra || []).map(([k, key])=> `<option value="${k}" ${sel===k?'selected':''}>${escapeHtml(key())}</option>`).join('');
}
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
function equipTimeOf(d){ const e = (d && d.equip) || {}; return Math.max(0, Math.round(e.turns == null ? 1 : Number(e.turns) || 0)); }
function eng28DeckLeaderLive(bopts){ try{ const lv = bopts && bopts.live; if(!lv || lv.uid == null) return false;
  const c = (typeof liveEngineCardByUid === 'function' && liveEngineCardByUid(lv.uid)) || lv; return boardIsLeader(c); }catch(e){ return false; } }
function escapeHtml(s){ return (s==null || s===false ? '' : String(s)).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function skillBookEntriesNow(){
  const met = skillBookSeen(), shown = p=> p.label && !p.retired && !p.eng35Rider   && !skillHiddenNow(p.key) && (adminModeEnabled || met.has(p.key));
  const list = PASSIVE_DEFS.filter(shown).concat(SKILL_DEFS.filter(s=> shown(s) && !PASSIVE_DEFS.some(p=> p.key === s.key))).sort((a, b)=> a.label.localeCompare(b.label));
  const ic = k=> SKILL_ICON[k] ? SKILL_ICON[k] + ' ' : '';
  const out = list.map(p=>{ let txt = ''; try{ txt = skillText(p, p.kind === 'number' && !p.blankOk   ? 1 : true, {}); }catch(e){ try{ txt = p.desc(1); }catch(_){ txt = ''; } }
    const ans = (SKILL_COUNTERS[p.key]||[]).map(k=>{ const pd = PASSIVE_DEFS.find(x=> x.key===k); return pd ? `${ic(k)}${escapeHtml(pd.label)}` : escapeHtml(SKILL_COUNTER_EXTRA[k] || k); });
    if(p.codexNote) txt += ' ' + p.codexNote;
    { const cx = typeof SKILL_CODEX_NOTE !== 'undefined' && SKILL_CODEX_NOTE[p.key]; if(cx) txt += ' ' + cx(); }
    return {ch:'sk', key:p.key, icon:SKILL_ICON[p.key] || '✨', name:p.label, legendary:!!p.legendary  , html:keywordizeHTML(escapeHtml(txt)), ans:ans.join(', '),
      find:(p.label + ' ' + p.key + ' ' + (p.legendary ? TX('ui.legendary-ability') + ' ' : '') + txt + ' ' + ans.join(' ')).replace(/<[^>]*>/g, ' ').toLowerCase()}; });
  { const seenNm = new Map(), kept = [];
    out.forEach(e=>{ const f = seenNm.get(e.name);
      if(!f){ seenNm.set(e.name, e); kept.push(e); return; }
      f.find += ' ' + e.find;
      if(/Grant$/.test(f.key) && !/Grant$/.test(e.key)){ const g = {key:f.key, html:f.html}; f.key = e.key; f.icon = e.icon; f.html = e.html; if(e.key === 'tide') f.html += ' ' + g.html; return; }
      const base = f.key, thr = typeof THR_APP !== 'undefined' && THR_APP[base];
      if(thr){ let vals = [thr.n]; try{ Object.values(getCardDefs()).forEach(d=>{ const v = d && d.effects && d.effects[base]; if(Number(v) > 0 && v !== true) vals.push(Math.round(Number(v))); }); }catch(err){}
        vals = [...new Set(vals)].sort((x, y)=> x - y);
        const pd = PASSIVE_DEFS.find(x=> x.key === base), line = THR_TX[base].line({n: thr.n, skills: grantText(thrGrantApp(base, {}))});
        f.html = keywordizeHTML(escapeHtml(line + ' ' + (pd && pd.codexNote ? pd.codexNote + ' ' : '') + TX('ui.ui24-thresholds', {list: vals.join(', ')}))); }
      });
    out.length = 0; kept.forEach(e=> out.push(e)); }
  if(!adminModeEnabled){
    const miss = BASIC_SKILL_HINTS.filter(k=> !out.some(e=> e.key === k)), intro = miss.length ? skillIntroMaps(miss) : {};
    const pr = (()=>{ try{ return loadConquestProgress(); }catch(e){ return {completed:[]}; } })();
    miss.forEach(k=>{ const m = intro[k]; let open = false; try{ open = !!(m && isMapUnlocked(m, pr)); }catch(e){} if(!open) return;
      out.push({ch:'sk', key:k, hint:true, icon: skillHiddenNow(k) ? '' : (SKILL_ICON[k] || '✨'), name:'?', html:escapeHtml(TX('ui.book-hint-q')), ans:'', find:''}); });
  }
  try{ const txts = out.filter(e=> !e.hint).map(e=> e.find).join(' ');
    STATUS_KEYWORDS.forEach(k=>{ const met = adminModeEnabled || coachSeen.has('st-' + k.k) || coachSeen.has('st-' + k.name.toLowerCase()) || new RegExp(k.re.source, 'i').test(txts); if(!met) return;
      const txt = k.text.charAt(0).toUpperCase() + k.text.slice(1) + (k.codex ? ' ' + k.codex : '');
      out.push({ch:'st', key:'st-' + k.k, icon:`<span class="bk-dot" style="--kw:${k.c}"></span>`, name:k.name, html:keywordizeHTML(escapeHtml(txt)), ans:'', find:(k.name + ' ' + txt).toLowerCase()}); }); }catch(e){}
  const pr = loadConquestProgress(), rows = new Map();
  CONQUEST_MAPS.filter(m=> !m.reserved && !m.endless && (adminModeEnabled || isMapUnlocked(m, pr))).forEach(m=> m.nodes.forEach(n=>{ if(n.kind === 'tutorial') return;
    let r = null; try{ r = fightRules(m.id, n); }catch(e){} fieldConditionRows(r).forEach(row=>{ if(!rows.has(row.key) && (adminModeEnabled || fieldRowState(row.key) !== 'unknown')) rows.set(row.key, row); }); }));
  [...rows.values()].sort((a, b)=> a.name.localeCompare(b.name)).forEach(row=> out.push({ch:'fx', key:row.key, icon:row.icon, name:row.name, html:keywordizeHTML(escapeHtml(row.text + (row.codex ? ' ' + row.codex : '')))  , ans:'', find:(row.name + ' ' + row.text).toLowerCase()}));
  plannedSkillEntries().forEach(e=> out.push(e));
  return out;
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
function bookKindOf(e){
  if(e.ch !== 'sk' || e.hint) return null;
  try{ const groups = ['damage', 'heal', 'status', 'defense', 'summon', 'movement', 'cards', 'resources', 'daynight', 'tide'].map(skillAggregateOf).filter(Boolean), keys = skillFamilyKeys(e.key);
    const named = groups.find(a=> a.re.test(e.name)); if(named) return named;
    const M = skillAggregateMembers(); return groups.find(a=> keys.some(k=> M[a.id].skills.has(k))) || null; }catch(_){ return null; }
}
function cxSideClose(now){
  if(!cxSide) return; const {el, key} = cxSide; cxSide = null;
  document.documentElement.classList.remove('cx-side-open');
  el.classList.remove('sd-ov'); el.inert = true;
  if(now === true || cxSideStill()) el.remove(); else setTimeout(()=> el.remove(), 270);
  cxSideMark();
  if(now !== true) cxSideRelayout(key);
}
function resolveLazyOrigin(o){
  if(!o || o.lazyFrom == null || o.x != null) return o;
  const el = boardCardEl(o.lazyFrom), r = el && el.getBoundingClientRect(); if(!r || !r.width) return null;
  return Object.assign({}, o, {x: r.left + r.width/2, y: r.top + r.height/2});
}
function cardRecordHTML(defId){
  const r = loadCardStats()[defId]; if(!Array.isArray(r) || !r.some(x=> x > 0)) return '';
  const tiles = CARD_STATS_FIELDS.map((f, i)=> (r[i] > 0) ? `<div class="cd-rec" title="${escapeAttr(f.label)}"><b>${Number(r[i]).toLocaleString('en-US')}</b><small>${f.icon} ${escapeHtml(f.label)}</small></div>` : '').join('');
  return `<div class="cd-record"><h3>Your record</h3><div class="cd-rec-grid">${tiles}</div></div>`;
}
function card2UnitOpts(el){
  const m = matchState; if(!m || !el) return null;
  const bc = el.closest('.board-card[data-uid]'); if(!bc || bc.classList.contains('is-fogged')) return null;
  const uid = Number(bc.getAttribute('data-uid')), mine = m.players[localPid(m)];
  if(!liveCardFromHoverEl(bc) || (mine && ['left','center','right'].some(k=> (mine.row[k] || []).some(c=> c.uid === uid)))) return null;
  const src = bc.matches('[data-defid]') ? bc : bc.querySelector('[data-defid]'); const id = src && src.getAttribute('data-defid'); if(!id || !getCardDefs()[id]) return null;
  const tile = bc.querySelector('.card-tile');
  return {id, unit: {shiny: !!(tile && tile.classList.contains('is-shiny')), skin: (tile && tile.classList.contains('has-skin') && tile.dataset.skin) || null}};
}
function isUnattainable(d){
  if(!d || d.token || d.test || d.hero || d.cardType === 'materia') return false;
  try{ const src = cardSourceOf(d); return !(cardObtainableFrom(d) || src.kind === 'event'); }catch(e){ return false; }
}
function actionFieldsHTML(t,i){
  const aDef = ACTION_DEFS.find(x=>x.key===t.do); if(!aDef) return '';
  let html = '';
  const isBuffOrDebuff = aDef.key==='buff' || aDef.key==='debuff';
  if(aDef.fields.includes('amount')) html += `<input type="number" placeholder="${isBuffOrDebuff?'attack':'amount'}" class="w-64" data-t="amount" data-i="${i}" value="${t.amount!=null&&t.amount!=='attack'?t.amount:''}">`;
  if(aDef.key==='damage' || aDef.key==='heal' || aDef.key==='rebuild'){
    const mode = t.amount==='attack' ? 'attack' : t.amount==='health' ? 'health' : 'custom';
    html += `<select data-t="amtMode" data-i="${i}" title="Use a fixed number, or an amount equal to this card's own current Attack or Health stat.">
      <option value="custom" ${mode==='custom'?'selected':''}>Custom amount</option>
      <option value="attack" ${mode==='attack'?'selected':''}>= My Attack</option>
      <option value="health" ${mode==='health'?'selected':''}>= My Health</option>
    </select>`;
  }
  if(aDef.fields.includes('amount2')) html += `<input type="number" placeholder="${isBuffOrDebuff?'health':'amount2'}" class="w-64" data-t="amount2" data-i="${i}" value="${t.amount2!=null?t.amount2:''}">`;
  if(aDef.fields.includes('nameMatch')) html += `<input type="text" placeholder="card name" class="w-110" data-t="nameMatch" data-i="${i}" value="${escapeAttr(t.nameMatch||'')}">`;
  if(aDef.fields.includes('matchMode')) html += `<select data-t="matchMode" data-i="${i}"><option value="exact" ${t.matchMode==='exact'?'selected':''}>exact name</option><option value="contains" ${t.matchMode!=='exact'?'selected':''}>name contains…</option></select>`;
  if(aDef.fields.includes('count')) html += `<input type="number" placeholder="count" class="w-56" data-t="count" data-i="${i}" value="${t.count||1}">`;
  if(FLURRY_ACTS_APP.includes(t.do)) html += `<span class="t-unit">×</span><input type="number" min="1" max="8" placeholder="1" class="w-56" title="${escapeAttr(TX('ui.sk-flurry-codex'))}" data-t="times" data-i="${i}" value="${t.times>1 ? t.times : ''}">`;
  if(aDef.fields.includes('grantSkill')){ const ks = eng50GrantChoices(), cur = t.skill && ks.includes(t.skill) ? t.skill : '', pd = PASSIVE_DEFS.find(p=> p.key === cur);
    html += `<select data-t="grantSkill" data-i="${i}"><option value="">${escapeHtml(TX('ui.act-grant-pick'))}</option>${ks.map(k=> `<option value="${k}" ${cur===k?'selected':''}>${escapeHtml((PASSIVE_DEFS.find(p=> p.key === k) || {}).label || k)}</option>`).join('')}</select>`;
    if(pd && pd.kind !== 'boolean') html += `<input type="number" min="1" placeholder="N" class="w-56" data-t="grantN" data-i="${i}" value="${typeof t[cur] === 'number' ? t[cur] : 1}">`; }
  if(aDef.fields.includes('dmgType')) html += `<select data-t="dmgType" data-i="${i}">${[...DMG_TYPES].sort().map(dt=>`<option value="${dt}" ${(t.dmgType===dt||(!t.dmgType&&dt==='physical'))?'selected':''}>${dmgTypeOptLabel(dt)}</option>`).join('')}</select>`;
  if(aDef.fields.includes('resource')){
    const opts = [
      {v:'lumber', l:'Lumber'}, {v:'grace', l:'Grace'}, {v:'stone', l:'Stone'}, {v:'metal', l:'Metal'}, {v:'uranium', l:'Uranium (Irradiated cards)'}, {v:'devilry', l:'Dark Points'},
    ];
    html += `<select data-t="resource" data-i="${i}">${opts.map(o=>`<option value="${o.v}" ${(t.resource||'lumber')===o.v?'selected':''}>${o.l}</option>`).join('')}</select>`;
  }
  if(aDef.fields.includes('tileKind')) html += `<select data-t="tileKind" data-i="${i}">${Object.keys(EQ_FLOOR_ICON).map(k=>`<option value="${k}" ${(t.kind||'trap')===k?'selected':''}>${EQ_FLOOR_ICON[k]} ${escapeHtml(EQ_KIND_NAME[k]())}</option>`).join('')}</select>`;
  const isGain = !!GRANT_ACTS[t.do] && whoOfAction(t) === 'self';
  if(aDef.fields.includes('who') && !isGain){
    const whoOptions0 = GRANT_ACTS[t.do] ? ['ally', 'kin'] : aDef.whoOptions || ['self','ally','enemy','kin','any'];
    const whoOptions = t.on === 'onDeath' && whoOptions0.includes('enemy') ? whoOptions0.concat('killer') : whoOptions0;
    const whoLabels = {self:'Self', ally:'Ally', enemy:'Opponent', kin:'Kin', any:'Any', killer:'Killer'};
    const curWho = t.who && whoOptions.includes(t.who) ? t.who : whoOptions[0];
    html += `<select data-t="who" data-i="${i}">${whoOptions.map(w=>`<option value="${w}" ${curWho===w?'selected':''}${w==='kin' ? ' title="Your own units that share a Type with this card (not itself)"' : ''}>${whoLabels[w]}</option>`).join('')}</select>`;
    if(aDef.fields.includes('sub') && curWho!=='self' && curWho!=='killer'){
      const subOptions = aDef.subOptions || ['adjacent','random','furthest'];
      const subLabels = {adjacent:'Adjacent', random:'Any distance', furthest:'Furthest', all:'All of them', beside:'Each adjacent', around:'Each around it'};
      const curSub = t.sub && subOptions.includes(t.sub) ? t.sub : subOptions[0];
      html += `<select data-t="sub" data-i="${i}">${subOptions.map(s=>`<option value="${s}" ${curSub===s?'selected':''}>${subLabels[s]}</option>`).join('')}</select>`;
      if(aDef.fields.includes('targets') && !['all', 'beside', 'around'].includes(curSub)) html += `<input type="number" min="1" max="8" placeholder="1" class="w-56" title="How many different targets" data-t="targets" data-i="${i}" value="${t.targets>1 ? t.targets : ''}"><span class="t-unit">target(s)</span>`;
    }
  }
  if(aDef.fields.includes('defId')){
    const defs = getCardDefs();
    const opts = Object.keys(defs).map(id=>({id, name:defs[id].name||id})).sort((a,b)=>a.name.localeCompare(b.name));
    html += `<select data-t="defId" data-i="${i}"><option value="">— pick a card —</option>${opts.map(o=>`<option value="${o.id}" ${t.defId===o.id?'selected':''}>${escapeAttr(o.name)}</option>`).join('')}</select>`;
  }
  if(EN6_BRAMBLE_ACTS.includes(t.do) && (t.do !== 'damage' || ((t.who || 'enemy') === 'enemy' && t.sub !== 'all'))) html += `<label class="en6-bramble-tg" title="${escapeAttr(TX('ui.en6-ed-bramble-tip'))}"><input type="checkbox" data-t="bramble" data-i="${i}"${t.bramble ? ' checked' : ''}> ${escapeHtml(TX('ui.en6-ed-bramble'))}</label>`;
  if(EN7_TIP_ACTS.includes(t.do) && (t.do !== 'damage' || ((t.who || 'enemy') === 'enemy' && t.sub !== 'all'))) ['withPoison', 'withBleed'].forEach(f=>{ const st = f === 'withPoison' ? 'poison' : 'bleed'; html += `<label class="en6-bramble-tg en7-tip-tg" title="${escapeAttr(TX('ui.en7-ed-' + st + '-tip'))}"><input type="checkbox" data-t="${f}" data-i="${i}"${t[f] ? ' checked' : ''}> ${escapeHtml(TX('ui.en7-' + st + '-dash'))}</label>`; });
  return html;
}
function achievementContext(){
  const s = loadMatchStats();
  const progress = ensureTutorialMarkersComplete(loadConquestProgress());
  const tutorialIds = CONQUEST_MAPS.flatMap(m=> m.nodes.filter(n=>n.kind==='tutorial').map(n=> conquestNodeId(m.id, n.key)));
  const clearedNodes = progress.completed.filter(id=> !tutorialIds.includes(id)).length;
  const mapsFullyCleared = CONQUEST_MAPS.filter(m=> m.nodes.some(n=> n.kind!=='tutorial') && m.nodes.filter(n=>n.kind!=='tutorial').every(n=> progress.completed.includes(conquestNodeId(m.id, n.key)))).length;
  const defs = getCardDefs();
  const ownedCards = ownedCardIds(defs).size;
  const leveledCards = Object.keys(myCardLevels).filter(id=> defs[id] && !defs[id].test && forgeLevelled(id)).length;
  return {
    wins: s.wins, bestWinStreak: s.bestWinStreak,
    ownedCards, leveledCards,
    forgeOpen: featureUnlockedSafe('forge'),
    clearedNodes, mapsFullyCleared,
    raidBossesUnlocked: progress.raidUnlocked.length,
    roadDone: conquestNodeBeaten(progress, 'm11', '20-10') ? 1 : 0,
    eyeDone: conquestNodeBeaten(progress, 'me', '20-A-4') ? 1 : 0,
    worldBoss: conquestNodeBeaten(progress, 'mx', '20-B-4') ? 1 : 0,
  };
}
function ui36AchvCards(){ try{ const o = JSON.parse(localStorage.getItem(UI36_CARDS_KEY) || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; }catch(e){ return {}; } }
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
function cloudOwnProfile(drop){
  if(drop){ cloudOwnProfileRead = null; return null; }
  const uid = cloudUserId, c = cloudOwnProfileRead;
  if(c && c.uid === uid && Date.now() - c.at < 15000) return c.p;
  const forget = ()=>{ if(cloudOwnProfileRead && cloudOwnProfileRead.p === p) cloudOwnProfileRead = null; };
  const p = sbClient.from('profiles').select('*').eq('id', uid).maybeSingle().then(r=>{ if(!r || r.error) forget(); return r; }, e=>{ forget(); throw e; });
  cloudOwnProfileRead = {uid, at: Date.now(), p};
  return p;
}
function applySessionIdentity(user){
  if(cloudIdentityJob && cloudIdentityJobUid === user.id) return cloudIdentityJob;
  cloudIdentityJobUid = user.id;
  const job = applySessionIdentityInner(user).catch(e=>{ console.warn('[Bramblewood] cloud load failed', e && e.message || e); })
    .finally(()=>{ if(cloudIdentityJob === job){ cloudIdentityJob = null; cloudIdentityJobUid = null; } cloudPendingChanged(); });
  cloudIdentityJob = job; cloudPendingChanged();
  return job;
}
function cloudShardsColumnMissing(error){ return !!error && (/raid_shards/i.test(error.message || '') || error.code === 'PGRST204' || error.code === '42703'); }
function cloudPushCardLevels(now){
  if(!sbClient || !isSignedIn() || !cloudSyncSettled()) return;
  if(!now && typeof net1Serial === 'function') return net1Serial('cards', ()=> cloudPushCardLevels(true));
  const ids = new Set(Array.from(myUnlockedCardIds||[]));
  Object.keys(myCardLevels).forEach(id=>{ if(myCardLevels[id]>0) ids.add(id); });
  if(!ids.size) return;
  const withCopies = cloudCopiesColumn !== false && copyModelReady;
  const sent = typeof net1CardSent === 'function' ? net1CardSent() : null;
  const pending = ()=>{ const rows = Array.from(ids).map(id=> Object.assign({ profile_id: cloudUserId, card_id: id, level: myCardLevels[id]||0 }, withCopies ? {copies: cloudCopiesOf(id)} : {}));
    return sent ? rows.filter(r=> sent.get(r.card_id) !== net1CardRowKey(r)) : rows; };
  let send = pending();
  if(!send.length) return Promise.resolve();
  const CHUNK = 100;
  const part = i=>{ const rows = send.slice(i, i + CHUNK); if(!rows.length) return;
    return sbClient.from('player_card_unlocks').upsert(rows).then(r=>{ const error = r && r.error;
      if(!error){ if(sent) rows.forEach(x=> sent.set(x.card_id, net1CardRowKey(x))); if(typeof sync2BaseHold === 'function') sync2BaseHold(rows); return part(i + CHUNK); }
      if(withCopies && cloudCopiesColumnMissing(error)){ cloudCopiesColumn = false; return cloudPushCardLevels(true); } }, ()=>{}); };
  if(withCopies && typeof sync2BeforePush === 'function'){ const read = new Set(send.map(r=> r.card_id));
    return sync2BeforePush(Array.from(read)).then(ok=>{ if(!ok) return; send = pending().filter(r=> read.has(r.card_id)); return part(0); }, ()=>{}); }
  return part(0);
}
function cloudCopiesColumnMissing(error){ return !!error && (/copies/i.test(error.message || '') || error.code === 'PGRST204' || error.code === '42703'); }
function deckStable(v){ if(Array.isArray(v)) return '[' + v.map(deckStable).join(',') + ']'; if(v && typeof v === 'object') return '{' + Object.keys(v).sort().map(k=> JSON.stringify(k) + ':' + deckStable(v[k])).join(',') + '}'; return JSON.stringify(v === undefined ? null : v); }
async function gsiMountButton(host, onDone, onError, onStart){
  if(!host || !sbClient) return false;
  let g; try{ g = await gsiLoad(); }catch(e){ return false; }
  try{
    const raw = gsiRandomNonce(), hashed = await gsiSha256Hex(raw);
    g.accounts.id.initialize({client_id: GOOGLE_CLIENT_ID, nonce: hashed, callback: async resp=>{ onStart && onStart();   try{ await gsiHandleCredential(resp, raw); onDone && onDone(); }catch(err){ onError && onError(err); } }});
    host.innerHTML = ''; g.accounts.id.renderButton(host, {type: 'standard', theme: 'outline', size: 'large', text: 'signin_with', shape: 'pill', logo_alignment: 'left', width: Math.max(200, Math.min(400, Math.round(host.getBoundingClientRect().width) || 320))});
    return true;
  }catch(e){ return false; }
}
async function fix3AfterSignIn(stay){
  if(cloudIdentityJob){ try{ await cloudIdentityJob; }catch(e){} }
  if(!isSignedIn() || !cloudSyncSettled() || fix3AfterSignInBusy) return; fix3AfterSignInBusy = true;
  try{ await Promise.all([cloudPushCurrencies(), cloudPushCardLevels(), cloudPushDecks(true)]); }catch(e){}
  try{ livePushProgress(true); }catch(e){}
  fix3AfterSignInBusy = false;
  let sp = null; try{ sp = JSON.parse(sessionStorage.getItem(FIX3_AUTH_RETURN_KEY) || 'null'); sessionStorage.removeItem(FIX3_AUTH_RETURN_KEY); }catch(e){}
  if(!sp && !stay && typeof currentTab !== 'undefined' && currentTab === 'profile' && fix3AuthReturn) sp = fix3AuthReturn;
  fix3AuthReturn = null;
  if(stay || !sp || !sp.tab || (typeof matchState !== 'undefined' && matchState && !matchState.over)) return;
  try{ if(sp.tab === 'play'){ if(sp.sub) playSubTab = sp.sub; if(sp.map && CONQUEST_MAPS.some(m=> m.id === sp.map)) conquestSelectedMap = sp.map; } switchTab(sp.tab); }catch(e){}
}
function rankForRating(rating){
  const r = Number(rating); const zz = isFinite(r) ? (r - RANK_MEAN) / RANK_SD : 0;
  let tierIdx = RANK_Z_EDGES.findIndex(e=> zz < e);
  if(tierIdx === -1) tierIdx = RANK_Z_EDGES.length;
  const bandWidth = 0.75;
  const lo = tierIdx===0 ? RANK_Z_EDGES[0]-bandWidth : RANK_Z_EDGES[tierIdx-1];
  const hi = tierIdx===RANK_Z_EDGES.length ? RANK_Z_EDGES[RANK_Z_EDGES.length-1]+bandWidth : RANK_Z_EDGES[tierIdx];
  const frac = Math.min(0.999, Math.max(0, (zz-lo)/(hi-lo)));
  const sub = Math.min(5, Math.floor(frac*5)+1);
  const tier = RANK_TIERS[tierIdx];
  return {tier, tierIndex:tierIdx, sub, label:`${tier} ${sub}`};
}
function energyUpgradesReady(){ return Math.max(0, energyMarksEarned() - energyUpgradesBought()); }
function ui17InfiniteEnergy(){ try{ return ui17InfEnergyStored() && adminModeEnabled === true && adminAllowed(); }catch(e){ return false; } }
function formatRaidPointCountdown(ms){
  const totalMin = Math.ceil(ms/60000);
  const h = Math.floor(totalMin/60), m = totalMin%60;
  return h>0 ? `${h}h ${m}m` : `${m}m`;
}
function saveHatchlings(){ try{ localStorage.setItem('bramblewood_hatchlings_v1', JSON.stringify([...hatchlingIds()])); }catch(e){} try{ invalidateCardDefs(); }catch(e){} }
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
function saveCardCopies(){ let t = null; try{ if(copiesOtherTab()) localStorage.removeItem(SYNC2_BASE_KEY + ':' + cloudUserId); }catch(e){}
  try{ const s = JSON.stringify(myCardCopies); localStorage.setItem('bramblewood_arena_card_copies', s); t = s; copiesSavedText = s; localStorage.setItem(CARD_DUPS_LIFETIME_KEY, JSON.stringify(myCardDupsLifetime)); }catch(e){}
  try{ if(typeof cheat2OnCopiesSave === 'function') cheat2OnCopiesSave(myCardCopies, t); }catch(e){}
  soonCheckMilestones(); }
function grandfatherBaseCopies(){
  try{ if(localStorage.getItem(PG_BASE_COPIES_KEY)) return; }catch(e){ return; }
  try{ if(typeof loadTutorialDone === 'function' && loadTutorialDone()){
      const need = {}; [].concat(myDecks || [], [{counts: myDeckCounts}]).forEach(d=> Object.entries((d && d.counts) || {}).forEach(([id, n])=>{ need[id] = Math.max(need[id] || 0, n | 0); }));
      Object.keys(need).forEach(id=>{ if(id !== HERO_ID && isBaseSourceCard(id) && (myCardCopies[id] || []).length < need[id]) materializeCopies(id, need[id]); }); }
    localStorage.setItem(PG_BASE_COPIES_KEY, '1'); }catch(e){}
}
function isQuestOrBaseCard(d){ if(!d) return false; const r = d.rarity || ''; return r === 'starter' || r === 'quest' || r === 'questunique' || d.basic || cardSourceOf(d).kind === 'base' || (d.source && (d.source.kind==='quest' || d.source.kind==='map')); }
function levelUpMats(currentLevel, defId){
  const k = levelCostTierMult(defId), to = (currentLevel||0) + 1, out = {};
  if(k >= LEVEL_COST_MULT.epic && to >= 7) out['tempering-stone'] = 1;
  if(k >= LEVEL_COST_MULT.mythic && to === 10) out['dragon-scale'] = 1;
  return out;
}
function forgeTierFor(defId, toLevel){
  if(adminModeEnabled) return 0;
  const d = getCardDefs()[defId] || {}, band = RARITY_TIER_BANDS.indexOf(d.rarity || 'common');
  const need = FORGE_TIERS.find(x=> x.cap >= Math.min(10, toLevel) && RARITY_TIER_BANDS.indexOf(x.upTo) >= band);
  return need && need.tier > forgeTier() ? need.tier : 0;
}
function rollPackCastle(){
  if(Math.random() >= 0.03) return null;
  const pr = loadConquestProgress(), pool = Object.values(CHARACTER_DEFS).filter(ch=>{ if(!ch || !ch.drop) return false; const m = CONQUEST_MAPS.find(x=> x.id === ch.drop.map); return m && isMapUnlocked(m, pr); });
  if(!pool.length) return null; const pick = pool[Math.floor(Math.random() * pool.length)];
  return {id: pick.id, kind: grantDropCastle(pick.id)};
}
function deckMiniChartsHTML(counts){
  const defs = getCardDefs(), XS = ['0','1','2','3','4+'], bin = v=> Math.min(4, Math.max(0, v|0));
  const cost = [0,0,0,0,0], wait = [0,0,0,0,0], atkSum = [0,0,0,0,0];
  Object.entries(counts||{}).forEach(([id, n])=>{ const d = defs[id]; if(!d || !(n>0)) return; cost[bin(d.cost||0)] += n; wait[bin(d.wait||0)] += n; atkSum[bin(d.wait||0)] += (d.attack||0)*n; });
  const avgAtk = atkSum.map((a, i)=> wait[i] ? a / wait[i] : 0);
  const W = 170, H = 74, P = {l:16, r:6, t:8, b:16}, iw = W - P.l - P.r, ih = H - P.t - P.b;
  const x = i=> P.l + (i + 0.5) * iw / XS.length, y = (v, max)=> P.t + ih - (max ? v / max : 0) * ih;
  const axis = XS.map((t, i)=> `<text x="${x(i)}" y="${H-4}" text-anchor="middle">${t}</text>`).join('') + `<line x1="${P.l}" x2="${W-P.r}" y1="${P.t+ih}" y2="${P.t+ih}" class="ax"/>`;
  const m1 = Math.max(1, ...cost, ...wait);
  const line = (vals, cls)=> `<polyline class="${cls}" points="${vals.map((v, i)=> `${x(i).toFixed(1)},${y(v, m1).toFixed(1)}`).join(' ')}"/>` + vals.map((v, i)=> `<circle class="${cls}" cx="${x(i).toFixed(1)}" cy="${y(v, m1).toFixed(1)}" r="2.6"><title>${v} card${v===1?'':'s'}</title></circle>`).join('');
  const m2 = Math.max(1, ...avgAtk), bw = iw / XS.length * 0.56;
  const bars = avgAtk.map((v, i)=> `<rect class="atk" x="${(x(i) - bw/2).toFixed(1)}" y="${y(v, m2).toFixed(1)}" width="${bw.toFixed(1)}" height="${(P.t + ih - y(v, m2)).toFixed(1)}" rx="2"><title>Wait ${XS[i]}: ${wait[i]} card${wait[i]===1?'':'s'}, avg attack ${v.toFixed(1)}</title></rect>`).join('');
  return `<figure class="dt-chart"><figcaption><i class="sw cost"></i>Cost <i class="sw wait"></i>Wait <small>cards per value</small></figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Cards by cost and by wait">${axis}${line(cost, 'cost')}${line(wait, 'wait')}</svg></figure>
    <figure class="dt-chart"><figcaption><i class="sw atk"></i>Attack by Wait <small>average</small></figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Average attack at each wait">${axis}${bars}</svg></figure>`;
}
function deckHeroBannerHTML(){
  const defs = getCardDefs();
  const castle = CHARACTER_DEFS[myCharacterId] || Object.values(CHARACTER_DEFS)[0];
  const leader = myLeaderId && defs[myLeaderId];
  const active = (myDecks||[]).find(d=> d.id===activeDeckId) || {};
  const d = {counts: myDeckCounts||{}, characterId: myCharacterId, leaderId: myLeaderId};
  const sig = deckSignature(d), total = deckTotal(d.counts), lvl = mainDeckLevel(d.counts, myLeaderId);
  const castleTile = matchCastleTileHTML(castle, castle ? castle.health : 30, castle ? castle.health : 30, 'preview', '');
  const leaderTile = leader ? cardTileHTML(leader, {inPlay:true, size:'full'  }) : `<span class="dt-empty-leader">👑<small>Tap to choose</small></span>`;
  const hero = (d.counts[HERO_ID] > 0 && typeof myHero !== 'undefined' && myHero) ? myHero : null;
  const info = `${total}/${DECK_SIZE} cards · Battle rating ${lvl} · ${castle ? escapeAttr(castle.name) : 'Bramble'} ${castle ? castle.health : 30} HP${leader ? ' · Leader ' + escapeAttr(leader.name) : ''}`;
  return `<div class="deck-top${deckStatsOn ? ' is-stats' : ''}" id="deckHeroBanner">
    <div class="dt-smear" aria-hidden="true"><div class="l">${castleTile}</div>${leader ? `<div class="r">${cardTileHTML(leader, {inPlay:true})}</div>` : ''}</div>
    <div class="dt-pair">
      <button type="button" class="dt-slot" data-loadout="castle" title="${escapeAttr((castle ? castle.name : 'Bramble') + ' · ' + (castle ? castle.health : 30) + ' HP — choose your bramble')}"><span class="dt-tile">${castleTile}</span><span class="dt-cap"><b>${escapeHtml(castle ? castle.name : '—')}</b></span><span class="dt-change">Change</span></button>
      <button type="button" class="dt-slot" data-loadout="leader" title="${escapeAttr(leader ? leader.name + ' — choose your leader' : 'Choose your leader')}"><span class="dt-tile">${leaderTile}</span><span class="dt-cap"><b>${leader ? escapeHtml(leader.name) : 'No leader'}</b></span><span class="dt-change">${leader ? 'Change' : 'Choose'}</span></button>
    </div>
    <div class="dt-info">
      <h2 class="dt-name" tabindex="0" role="button" title="Rename this deck" aria-label="Deck name: ${escapeAttr(active.name || 'My deck')}. Click to rename" data-rename-deck="${escapeAttr(active.id || '')}">${escapeHtml(active.name || 'My deck')}<span class="dt-edit" aria-hidden="true">✎</span></h2>
      <div class="dt-name-row"><button type="button" class="dt-info-tip dt-stats-btn" data-deck-stats aria-pressed="${deckStatsOn}">📊 ${escapeHtml(TX('ui.deck2-stats'))}</button>${total!==DECK_SIZE ? `<span class="dt-short">⚠ ${total}/${DECK_SIZE} cards</span>` : ''}</div>
      ${deckStatsOn ? `<div class="dt-stats-sec"><div class="dt-name-row"><button type="button" class="dt-info-tip" title="${info}" aria-label="Deck details: ${info}" data-deckinfo="${info}">ℹ️ Details</button></div>
      <div class="ds-arch">${sig.archetypes.length ? sig.archetypes.map(a=> `<span class="ds-arch-chip">${escapeHtml(a)}</span>`).join('') : '<span class="ds-arch-chip is-mixed">Mixed</span>'}</div>
      <div class="dt-stats">
        <span><b>${sig.avgAtk}</b><small>⚔ avg attack</small></span>
        <span><b>${sig.avgHp}</b><small>❤ avg health</small></span>
        <span><b>${sig.avgCost}</b><small>🪵 avg cost</small></span>
      </div>
      <details class="dt-charts-fold" open><summary>📊 ${escapeHtml(TX('ui.rel2-charts'))}</summary><div class="dt-charts">${deckMiniChartsHTML(d.counts)}</div></details>${''  }</div>` : ''}
      ${hero ? `<div class="dt-hero">🦸 <b>${escapeHtml(hero.name)}</b> rides with this deck · Lv ${heroLevelOf(hero).level}</div>` : ''}
    </div>
  </div>`;
}
function brambleCardHTML(e){
  const ch = e.ch, isRaid = (e.origins || []).includes('raid'), raidDesc = isRaid ? `${raidBrambleAbsHTML(raidBrambleAbilityLines(e.attacks))}<div class="desc">${escapeHtml(TX('ui.ux2-raid-hp', {hp: ch.health, parts: e.parts.join(', ')}))}</div>` : '';
  const tags = (e.origins || []).filter(k=> k !== 'player').map(k=> { const o = BRAMBLE_ORIGINS.find(x=> x.key === k); return o ? `<span class="ux2-br-tag" title="${escapeAttr(o.label())}">${o.icon}</span>` : ''; }).join('');
  return `<div class="char-card bramble-codex-card ${e.owned ? 'is-owned' : ''}" data-brid="${escapeAttr(ch.id)}">
    ${e.owned ? `<span class="ux2-br-owned" title="${escapeAttr(TX('ui.ux2-own-yes'))}">✓</span>` : ''}${tags ? `<span class="ux2-br-tags">${tags}</span>` : ''}
    ${cardTileHTML(ch, {isCastle:true, magnetic:true, extraClass:'castle-picker-tile'})}
    ${isRaid ? raidDesc : `<div class="desc">${characterDescHTML(ch)}</div>`}</div>`;
}
function saveMyDeck(){ if(deckDraftActive()) return markDeckDirty(); try{ localStorage.setItem('bramblewood_arena_deck', JSON.stringify(myDeckCounts)); }catch(e){} try{ saveDeckLooks(); }catch(e){}   if(typeof syncActiveDeckFromGlobals==='function') syncActiveDeckFromGlobals(); }
function setMainDeck(id){ if(!myDecks.find(d=> d.id===id)) return; mainDeckId = id; try{ localStorage.setItem('bramblewood_arena_main_deck', id); }catch(e){} }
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
function heroSkillValue(L){ return 1 + Math.floor(L/25); }
function socketExtraOf(d){ const v = d && d.effects && d.effects.socket; return v === true ? 1 : Math.max(0, Math.round(Number(v) || 0)); }
function socketGemOfCopy(id, c){ return c && c.uid ? copySocketGem(id, c.uid) : null; }
function socketRemoveProblem(id, uid){
  const d = getCardDefs()[id]; if(!d) return 'no-socket';
  const c = socketCopyOf(id, uid); if(!c || !c.uid) return 'no-copy';
  socketsNormalize(id); if(!copySocketGem(id, c.uid)) return 'empty';
  if(!canAffordCost(socketCost(d, 'remove'))) return 'short';
  return null;
}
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
    if(playSubTab==='arena'){ renderArenaSubTab(body); placePlayFullHud(); return; }
    if(playSubTab==='practice'){ renderPracticeSubTab(body); placePlayFullHud(); return; }
    if(playSubTab==='raid'){ renderRaidSubTab(body); placePlayFullHud(); return; }
    if(playSubTab==='autobattle'){ renderAutobattleSubTab(body); return; }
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
function saveDungeonRun(run){ try{ localStorage.setItem(DUNGEON_RUN_KEY, JSON.stringify(run)); }catch(e){} }
function startDungeonFight(){
  let run = loadDungeonRun();
  if(!run){
    if(deckTotal(myDeckCounts)!==DECK_SIZE){
      showToast(TX('toast.your-main-deck-has-cards-it', {v1: deckTotal(myDeckCounts), DECK_SIZE}), 'warn');
      return;
    }
    if(!deckRankOkOrWarn(myDeckCounts, deckLeaderIds())) return;
    run = {stage:1, deckCounts:{...myDeckCounts}, castleHp:null};
    saveDungeonRun(run);
  }
  const engine = makeSimEngine(getCardDefs(), nextMatchRng(), {recordEvents:true, battleMode:'open'});
  const sideOf = id=> id===1?'A':'B';
  const myCharacter = myCastleDef();
  const hqHp = DUNGEON_ENEMY_HQ_HP[Math.min(run.stage-1, DUNGEON_ENEMY_HQ_HP.length-1)];
  const enemyCharacter = {id:'dungeon-enemy', name:`Dungeon Foe ${run.stage}`, health:brambleHp(hqHp), effects:{}};
  const players = {
    1: engine.newPlayer(1, run.deckCounts, myCharacter),
    2: engine.newPlayer(2, randomAiDeck(), enemyCharacter),
  };
  if(run.castleHp!=null) players[1].hq.hp = Math.max(1, Math.min(run.castleHp, players[1].hq.maxHp));
  const deckTotals = {1: players[1].deck.length, 2: players[2].deck.length};
  const stats = {};
  engine.draw(players[1], 3, 'A', stats, []);
  engine.draw(players[2], 3, 'B', stats, []);
  storyBeforeFight();
  matchState = {engine, players, sideOf, stats, over:false, winner:0, selectedUid:null, log:[], round:1, resolving:false,
    mode:'dungeon', active:1, turnDone:{1:false,2:false}, awaitingPass:false, deckTotals, speedMult:1,
    dungeonStage: run.stage,
    leaderDefId: matchLeaderId(), leaderUid: null};
  lastBoardSig = {1:null, 2:null};
  knownBoardUids = new Set();
  let lv = null; try{ lv = mainDeckLevel(run.deckCounts, myLeaderId); }catch(e){}
  showVsScreen({name: (myProfile && myProfile.name) || 'You', deck: `Dungeon run · fight ${run.stage}/${DUNGEON_STAGE_COUNT}`, avatar: loadAvatar(), level: lv},
    {name: enemyCharacter.name, deck: `🗝️ bramble ${hqHp}`, avatar: randomOpponentAvatar(seededRng(run.stage * 977))}).then(()=> renderPlay());
}
function sendLiveIntent(intent){
  if(!liveMatchSub) return;
  liveMatchSub.send({type:'broadcast', event:'intent', payload: intent});
}
function liveRowToGhost(mode, r){
  const base = {owner: r.owner_id, name: r.display_name || 'Player', avatar: r.avatar || null, stage: r.stage, at: Date.parse(r.recorded_at)||0, source:'player'};
  return mode==='pvp' ? Object.assign(base, {deck: (r.payload||{}).deck || {}, rating: (r.payload||{}).rating, deckLevel: (r.payload||{}).deckLevel, format: (r.payload||{}).format || undefined  }) : Object.assign({}, r.payload||{}, base);
}
function setDialogueFlag(k, v){ const f = loadDialogueFlags(); f[k] = v; try{ localStorage.setItem(DIALOGUE_FLAGS_KEY, JSON.stringify(f)); }catch(e){} }
function saveDialogueEdits(){ try{ localStorage.setItem(DIALOGUE_EDITS_KEY, JSON.stringify(dialogueEdits)); }catch(e){} }
function s1lTx(k){ return TX('ui.s1l-' + k); }
function decorShown(mapId, key, fallback){ return decorEditing() || decorRevealed(mapId, key, fallback); }
function mapTileBlocked(el, needs){
  if(needs && needs === 'quests' && !noticeBoardUnlocked()){ lockedTileTap(el, TX('ui.map-locked-for-now')); return true; }
  if(npcDialogueActive()){ lockedTileTap(el, null); return true; }
  return false;
}
function fix3SpotAgain(b){
  const now = Date.now(), again = !!(b._fix3At && now - b._fix3At < FIX3_AGAIN_MS); b._fix3At = now;
  if(!again) return false;
  const sp = FEATURE_SPOTS.find(x=> x.key === b.dataset.spot); if(!sp || !featureUnlocked(sp.key) || (sp.needs && !featureUnlocked(sp.needs))) return false;
  b._fix3At = 0; try{ sp.go(); }catch(e){ return false; } return true;
}
function mapSkullHTML(){
  return `<span class="map-skull" style="left:31%; top:46%;" aria-hidden="true"><svg viewBox="0 0 40 28" width="40" height="28"><ellipse cx="20" cy="25" rx="16" ry="2.6" fill="rgba(70,45,20,.3)"/><path d="M9 14 C4 12 3 7 5 3 M31 14 C36 12 37 7 35 3" stroke="#efe6d0" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M9 15 C9 8 31 8 31 15 C31 20 27 22 24 22 L16 22 C13 22 9 20 9 15Z" fill="#f6efdd"/><path d="M9 15 C9 11 14 9 20 9 C14 11 12 14 13 19 C10 18 9 17 9 15Z" fill="#fffaf0" opacity=".7"/><ellipse cx="15" cy="15.5" rx="2.4" ry="2.8" fill="#5b4630"/><ellipse cx="25" cy="15.5" rx="2.4" ry="2.8" fill="#5b4630"/><path d="M20 18 L18.8 20.4 L21.2 20.4Z" fill="#5b4630"/><path d="M16.5 22 V24 M20 22 V24.4 M23.5 22 V24" stroke="#d9cdb0" stroke-width="1.2"/></svg></span>`;
}
function rel2TellMurgle(){
  if(matchState || !rel2MurgleOpen() || loadDialogueFlags()['rel2_murgle_told']) return;
  setDialogueFlag('rel2_murgle_told', true); showToast(TX('ui.rel2-murgle-open', {n: dungeonTicketsLeft(), m: mapNumberOf('m8')  }), 'ok');
}
function rel2FirstMapHint(){
  try{ if(matchState || conquestSelectedMap !== 'm1' || !loadTutorial2Done() || loadDialogueFlags()['rel2_map0_hint']) return;
    if(loadConquestProgress().completed.includes(conquestNodeId('m1', '0-1'))) return;
    setDialogueFlag('rel2_map0_hint', true); setTimeout(()=> showToast(TX('ui.rel2-map0-hint'), 'ok'), 900);
  }catch(e){}
}
function uip1Zoom(kind){
  if(reducedMotion() || !fxAtLeast('low') || typeof document === 'undefined') return 0;
  document.querySelectorAll('.uip1-zoom').forEach(e=> e.remove());
  const o = document.createElement('div'); o.className = 'uip1-zoom uip1-k-' + kind; o.setAttribute('aria-hidden', 'true');
  let anims = [];
  if(kind === 'skull'){
    o.innerHTML = UIP1_SKULL; const sk = o.firstChild;
    anims.push(sk.animate([{transform:'scale(.4) rotate(-6deg)', opacity:0}, {transform:'scale(1) rotate(0deg)', opacity:1, offset:.25}, {transform:'scale(1.15)', opacity:1, offset:.4}, {transform:'scale(34)', opacity:1}], {duration:1100, easing:'cubic-bezier(.5,0,.9,.5)', fill:'forwards'}));
    anims.push(o.animate([{opacity:1}, {opacity:1, offset:.8}, {opacity:0}], {duration:1100 + 350, fill:'forwards'}));
  } else {
    const cols = ['#0d2616', '#12301c', '#0a1c10', '#1d2c55', '#2a2260', '#3b2160', '#173a24'], N = 46; let h = '';
    for(let i = 0; i < N; i++){ const x = (i / (N - 1)) * 112 - 6, hh = 70 + ((i * 37) % 40), w = 10 + ((i * 13) % 8); h += `<i style="left:${x.toFixed(1)}%; height:${hh}%; width:${w}%; background:${cols[(i * 5) % cols.length]}; animation-delay:${((i * 53) % 700) - 700}ms"></i>`; }
    o.innerHTML = '<b class="uip1-glow"></b><div class="uip1-L">' + h + '</div><div class="uip1-R">' + h + '</div>';
    anims.push(o.querySelector('.uip1-L').animate([{transform:'none'}, {transform:'none', offset:.35}, {transform:'translateX(-105%)'}], {duration:1100, easing:'cubic-bezier(.6,0,.3,1)', fill:'forwards'}));
    anims.push(o.querySelector('.uip1-R').animate([{transform:'none'}, {transform:'none', offset:.35}, {transform:'translateX(105%)'}], {duration:1100, easing:'cubic-bezier(.6,0,.3,1)', fill:'forwards'}));
    anims.push(o.querySelector('.uip1-glow').animate([{opacity:0}, {opacity:.9, offset:.4}, {opacity:0}], {duration:1100, fill:'forwards'}));
  }
  document.body.appendChild(o); try{ SoundKit && SoundKit.play && SoundKit.play('whoosh'); }catch(e){}
  setTimeout(()=> o.remove(), 1600);
  return 1100;
}
function ruleShieldOf(node){ return Math.max(0, Math.round(shieldMapOf(node) * shieldRuleMult(node && node.kind))); }
function skirmishCardScore(d){ return ((d.attack||0)*1.6 + (d.health||0)*0.6 + Object.keys(d.effects||{}).length*2) / (1 + (d.cost||0)*0.9 + (d.devilryCost||0)*1.2 + (d.prayerReq||0)*0.4 + (d.wait||0)*0.5) * ((d.effects||{}).ritual ? 0.35 : 1); }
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
function fkLogText(ev, nm){
  if(!ev) return null;
  if(ev.type === 'lumber' && ev.fieldKind) return {cls:'gold', text: fkIcon(ev.fieldKind) + ' ' + (ev.uid != null ? TX('ui.fk-log-lumber', {kind: TX('ui.fk-' + ev.fieldKind + '-name'), name: nm(ev.defId), n: ev.amount})
    : TX(ev.side === 'A' ? 'ui.fk-log-lumber-you' : 'ui.fk-log-lumber-foe', {kind: TX('ui.fk-' + ev.fieldKind + '-name'), n: ev.amount}))};
  if(ev.type !== 'fieldTick' || ev.field !== 'fieldKind') return null;
  const kind = TX('ui.fk-' + ev.fk + '-name'), name = nm(ev.defId);
  const line = ev.dmg ? TX('ui.fk-log-dmg', {kind, name, n: ev.dmg}) : ev.heal ? TX('ui.fk-log-heal', {kind, name, n: ev.heal})
    : ev.atk && ev.hp ? TX('ui.fk-log-atkhp', {kind, name, a: ev.atk, h: ev.hp}) : ev.hp ? TX('ui.fk-log-hp', {kind, name, n: ev.hp})
    : ev.wait ? TX('ui.fk-log-wait', {kind, name, n: ev.wait}) : ev.status && ev.status.wet ? TX('ui.fk-log-wet', {kind, name}) : (ev.grant || []).includes('quick') ? TX('ui.fk-log-quick', {kind, name}) : null;
  return line ? {cls: ev.heal ? 'heal' : '', text: fkIcon(ev.fk) + ' ' + line} : null;
}
function levelForGain(g){
  if(!(g > 0)) return 1;
  const pts = FORGE_MEAN_GAIN;
  for(let i = 1; i < pts.length; i++) if(g <= pts[i][0]) return pts[i-1][1] + (g - pts[i-1][0]) / (pts[i][0] - pts[i-1][0]) * (pts[i][1] - pts[i-1][1]);
  return 11;
}
function refMultiLabel(i, n, name){
  const nm = refDeckName(name); if(nm) return typeof TX === 'function' ? TX('ui.bal13-ref-deck', {i, n, name: nm}) : 'Reference ' + i + ' of ' + n + ': ' + nm;
  return typeof TX === 'function' ? TX('ui.ref5-deck', {i, n}) : 'Reference ' + i + ' of ' + n; }
function skirmishCurveChipHTML(mapId, n, currentKey){
  const k = mapId + ':' + n.key, v = skirmishCurveCache[k], note = skirmishCurveNote[k], b = skirmishTargetBand(mapId, n), t = b.t, pc = x=> Math.round(x * 100);
  const mark = note && note.mark, cls = mark === '!' ? 'err' : mark ? 'skip' : v == null ? '' : v > b.hi + 1e-9 ? 'easy' : v < b.lo - 1e-9 ? 'hard' : 'ok';
  const where = b.curve ? (b.role === 'boss' ? 'the boss fight' : b.role === 'miniboss' ? 'a mini-boss' : `${b.role === 'elite' ? 'an elite, ' : ''}fight ${b.pos} of ${b.of} before the boss`) : 'off the road curve';
  const title = `${n.name || n.key} · target ~${pc(t)}% (green ${pc(b.lo)}–${pc(b.hi)}%, ${where})${note && note.why ? ' · ' + note.why : ''}`;
  return `<span class="se-curve-chip ${cls} ${n.key===currentKey?'is-here':''}" data-curve-key="${escapeAttr(n.key)}" title="${escapeAttr(title)}"><i>${n.icon||'⚔️'}</i><b>${mark || (v==null ? '–' : Math.round(v*100)+'%')}</b></span>`;
}
function nodeEnemyLevelOverride(node){
  const v = node && node.enemyLevel; if(v === '' || v == null || !isFinite(Number(v))) return null;
  return Math.max(0, Math.min((node && node.levelCap) || 20, Math.round(Number(v) * 100) / 100));
}
function mapPoolIds(mapId){ return [...new Set(mapPoolTiers(mapId).flatMap(t=> t.ids))]; }
function steamUnlock(id){
  try{
    const steam = typeof window !== 'undefined' && window.bwDesktop && window.bwDesktop.steam;
    if(!steam || typeof steam.unlock !== 'function' || steamAchTried.has(id) || !STEAM_ACHIEVEMENTS.some(a=> a.id === id)) return;
    if(typeof adminModeEnabled !== 'undefined' && adminModeEnabled) return;
    const done = ()=>{ try{ const d = JSON.parse(localStorage.getItem(STEAM_ACH_KEY) || '[]'); return Array.isArray(d) ? d : []; }catch(e){ return []; } };
    if(done().includes(id)) return;
    steamAchTried.add(id);
    Promise.resolve(steam.unlock(id)).then(ok=>{ if(!ok) return; const d = done(); if(!d.includes(id)){ d.push(id); try{ localStorage.setItem(STEAM_ACH_KEY, JSON.stringify(d)); }catch(e){} } }).catch(()=>{});
  }catch(e){}
}
function bumpQuestCounter(counter, n){
  if(!(n>0)) return;
  const errandsBefore = errandProgressSnapshot(counter);
  const doneBefore = questsDoneNow();
  const q = loadQuestState();
  q.daily[counter] = (q.daily[counter]||0) + n;
  q.weekly[counter] = (q.weekly[counter]||0) + n;
  saveQuestState(q);
  const st = loadLifetimeStats(); st[counter] = (st[counter]||0) + n;
  try{ localStorage.setItem(STATS_KEY, JSON.stringify(st)); }catch(e){}
  if(counter === 'wins' || counter === 'raidDamage') steamCheckProgress();
  noteErrandProgress(errandsBefore, counter);
  refreshQuestBadge(); soonCheckMilestones();
  try{ fxHook('questProgress', counter, n); }catch(e){}
  try{ const after = questsDoneNow(); let fresh = 0; after.forEach(k=>{ if(!doneBefore.has(k)) fresh++; }); questDoneDrop(fresh); }catch(e){}
  try{ res4TrailOnCounter(counter, q); }catch(e){}
}
function rollDailyQuest(day, slot, roll){
  const r = seededRng(hashStr(`dq:${day}:${slot}:${roll}`));
  let x = r()*100, rank = 'D'; for(const k of QUEST_RANKS){ x -= QUEST_RANK_WEIGHT[k]; if(x < 0){ rank = k; break; } }
  const kinds = DAILY_QUEST_KINDS.filter(k=> !k.needs || featureUnlocked(k.needs));
  const k = kinds[Math.floor(r()*kinds.length)], goal = k.goals[QUEST_RANKS.indexOf(rank)];
  return {id:`dq-${slot}-${roll}`, slot, roll, counter:k.counter, goal, rank, label:k.label(goal)};
}
function dismissErrandOffer(tid){ const e = loadErrands(); e.offers = e.offers.filter(x=> x.tid !== tid); saveErrands(e); }
function renderAbResult(body, run){
  const {res, opp, hpBefore} = abLastFight;
  const defs = getCardDefs();
  const won = res.winner===1, draw = res.winner===0;
  const me = {name:(myProfile && myProfile.name) || 'You', avatar: loadAvatar()};
  const bar = (hp, max, cls)=> `<div class="ab-castle-bar ${cls}"><div class="ab-castle-fill" style="width:100%" data-to="${Math.round(Math.max(0,hp)/max*100)}"></div><span>${Math.max(0,hp)} / ${max}</span></div>`;
  body.innerHTML = `<div class="panel ab-panel ab-center ab-result">
    <div class="ab-vs"><div class="ab-vs-side">${avatarHTML(me.avatar, 64)}<div>${escapeHtml(me.name)}</div>${bar(res.hp[0], res.maxHp[0], 'mine')}</div>
      <div class="ab-vs-mid">${TX('results.vs')}</div>
      <div class="ab-vs-side">${avatarHTML(opp.avatar || {character:'mouse', color:'night'}, 64)}<div>${escapeHtml(opp.name)}</div>${bar(res.hp[1], res.maxHp[1], 'theirs')}</div></div>
    <h2 class="ab-outcome ${won?'win':draw?'draw':'loss'}">${won?'Victory!':draw?'Draw':'Defeat'}</h2>
    <p class="ab-final">${TX('results.rounds', {rounds: res.rounds, v2: res.mvp && defs[res.mvp] ? ` ${TX('results.mvp-damage', {v1: defs[res.mvp].icon, v2: escapeHtml(defs[res.mvp].name), mvpDamage: res.mvpDamage})}` : '', v3: !won && !draw ? ` · −${hpBefore - run.hp} ❤️` : ''})}</p>
    ${abStatusBarHTML(run)}
    <div class="ab-actions">${res.frames && res.frames.length ? ('<button class="btn big" id="abWatchBtn">' + TX('results.watch-the-fight') + '</button>') : ''}<button class="btn primary big" id="abContinueBtn">${TX('results.continue')}</button></div></div>`;
  const wb = document.getElementById('abWatchBtn'); if(wb) wb.onclick = ()=> openFightReplay(res, {me: me.name, opp: opp.name});
  if(hasGsap()) body.querySelectorAll('.ab-castle-fill').forEach(el=> gsap.to(el, {width: el.dataset.to + '%', duration: 1.1, delay: .3, ease:'power2.out'}));
  else body.querySelectorAll('.ab-castle-fill').forEach(el=> el.style.width = el.dataset.to + '%');
  document.getElementById('abContinueBtn').onclick = ()=>{ abLastFight = null; run.phase = abNextPhaseAfterResult(run); saveAbRun(run); renderAutobattleSubTab(body); };
}
function savePvpTickets(t){ try{ localStorage.setItem(PVP_TICKETS_KEY, JSON.stringify(t)); }catch(e){} }
function pvpTicketsLeft(){ return Math.max(0, loadPvpTickets().count); }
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
function arenaWireModes(body, redraw){
  const $ = id=> document.getElementById(id), on = (id, fn)=>{ const b = $(id); if(b) b.addEventListener('click', fn); };
  { const ab = $('arenaAchvBtn'); if(ab) ab.addEventListener('click', ()=>{ exitConquestImmersive && exitConquestImmersive(); switchTab('achievements'); }); }
  body.querySelectorAll('[data-arena-format]').forEach(b=> b.addEventListener('click', ()=>{ setStandardFormat(b.dataset.arenaFormat==='standard'); redraw(); }));
  on('stdDeckBtn', ()=> openStandardDeckBuilder(redraw));
  on('startVsAiBtn', ()=> startMatch('ai'));
  on('openAutobattleBtn', ()=>{ playSubTab = 'autobattle'; renderPlay(); });
  on('startVsPcBtn', ()=> startMatch('pc'));
  on('startPvpBtn', ()=> startMatch('pvp', {standard:false}));
  on('startPvpStdBtn', ()=> startMatch('pvp', {standard:true}));
  on('startGauntletBtn', ()=> startMatch('gauntlet'));
  on('startCagedAiBtn', ()=> startMatch('ai', {caged:true}));
  on('startCagedPcBtn', ()=> startMatch('pc', {caged:true}));
  on('continueAsyncBtn', resumeAsyncMatch);
  on('startLiveRankedBtn', findLiveRankedMatch);
  on('cancelLiveQueueBtn', cancelLiveRankedQueue);
}
function isLumberSource(d){ const e = (d && d.effects) || {}; if(e.onSpawnGold || e.onReadyGold || e.bounty || e.stockpile) return true;
  if((e.delivery || e.deliveryEvery) && (!e.deliveryRes || /^lumber/i.test(String(e.deliveryRes)))) return true;
  return (e.triggers || []).some(t=> t && (t.do === 'gainGold' || t.do === 'gainLumber' || (t.do === 'gain' && (!t.resource || t.resource === 'lumber')))); }
function towerDeckBR(deck, levels, defs){
  defs = defs || CARD_DEFS_BASELINE; const n = Object.values(deck).reduce((a, b)=> a + b, 0) || 1;
  let t = 0; Object.entries(deck).forEach(([id, k])=>{ const d = defs[id]; if(d) t += k * ratingWeightOf(d) * ratingLevelFactor(levels[id], TOWER_LEVEL_CAP); });
  return Math.round(t * DECK_SIZE / n);
}
function lossCastleDamage(m){
  const enemy = m.players[2].hq;
  const hpDmg = Math.max(0, (enemy.maxHp||0) - Math.max(0, enemy.hp||0)), shDmg = Math.max(0, (enemy.maxShield||0) - Math.max(0, enemy.shield||0));
  return {hp:hpDmg, shield:shDmg, total:hpDmg + shDmg};
}
function rankForHqFraction(frac){
  if(frac>=0.9) return 'S';
  if(frac>=0.7) return 'A';
  if(frac>=0.5) return 'B';
  if(frac>=0.3) return 'C';
  if(frac>=0.15) return 'D';
  return 'E';
}
function deckLevelGapTip(cls){
  return ({'lv-darkred':'Far above your battle rating (75%+ higher)', 'lv-red':'Well above your battle rating (25%+ higher)', 'lv-orange':'A little above your battle rating (10%+ higher)',
    'lv-green':'About your battle rating or below', 'lv-ltgreen':'Your battle rating is twice theirs', 'lv-pink':TX('ui.i2-br-times-n', {n: 2.5}), 'lv-ltpink':TX('ui.i2-br-times-n', {n: 3})})[cls] || '';
}
function setUiFlag(k, v){ try{ const f = JSON.parse(localStorage.getItem(UI_FLAGS_KEY) || '{}'); f[k] = !!v; localStorage.setItem(UI_FLAGS_KEY, JSON.stringify(f)); }catch(e){} }
function mapGateNext(map){ const mains = mainConquestMaps(), i = mains.indexOf(map); return i < 0 || map.endless || conquestLayoutEdit ? null : mains.slice(i + 1).find(m=> !m.reserved && !m.preview) || null; }
function mapGateHTML(next, pos, open, fresh){
  const n = mapNumberOf(next.id), label = TX('ui.pg-map-n', {n}) + ' · ' + next.name, why = open ? label : mapLockReason(next);
  return `<button type="button" class="map-node map-gate${open ? '' : ' is-shut'}${fresh ? ' is-opening' : ''}" id="mapGate" data-gate="${next.id}" style="left:${pos.x}%; top:${pos.y}%;" title="${escapeAttr(why)}" aria-label="${escapeAttr(open ? label : label + '. ' + why)}"${open ? '' : ' aria-disabled="true"'}>
    <span class="map-node-ico">${next.icon}</span><b class="map-gate-n" aria-hidden="true">${n}</b>${open && !fresh ? '' : '<svg class="mg-lock" viewBox="0 0 32 40" aria-hidden="true"><path class="mgl-shackle" d="M9 20v-8a7 7 0 0 1 14 0v8"/><rect class="mgl-body" x="4" y="18" width="24" height="19" rx="5"/><path class="mgl-key" d="M16 23a3 3 0 0 1 1.6 5.5V33h-3.2v-4.5A3 3 0 0 1 16 23z"/></svg>'}<span class="map-node-tag" aria-hidden="true">${escapeHtml(next.name)}</span></button>`;
}
function mapPaidNote(m){ const r = m.conquestRewardEarned || {};
  try{ localStorage.setItem(MAP_PAID_KEY, JSON.stringify({map: m.openedMap, xp: m.xpBefore == null ? 0 : loadXp().xp - m.xpBefore, gold: r.gold || 0, gems: m.conquestGemsEarned || 0})); }catch(e){} }
function xrefPanelHTML(map, node){
  const cur = skirmYou(), ids = refSetIds(), f = findProFight(node.key), dr = f && f.entry ? skirmDrawFor(map, f.entry, node) : null;
  const defs = getCardDefs(), en = dr && dr.enemy, yo = dr && dr.you;
  const sp = en && en.special && defs[en.special] ? ` · ${escapeHtml(TX('ui.ui12-skirm-special', {name: defs[en.special].name}))}` : '';
  const pickHTML = adminModeEnabled ? ` <select data-skirm-you aria-label="${escapeAttr(TX('ui.pref-xref-you'))}"><option value="my" ${cur === 'my' ? 'selected' : ''}>${escapeHtml(TX('ui.ui10-my-deck'))}</option>${ids.map(sid=> `<option value="${escapeAttr(sid)}" ${sid === cur ? 'selected' : ''}>${escapeHtml(refSetLabelTX(sid))}</option>`).join('')}</select>` : '';
  return `<div class="pref-xref skirm-you ui12-skirm" style="margin:6px 0;">
    <p class="panel-sub skirm-enemy ui12-skirm-row" data-skirm-side="enemy">${escapeHtml(TX('ui.pref-xref-vs'))} ${en ? `<b class="ui12-skirm-id">${escapeHtml(en.id)}</b> ${skirmRankHTML(en.rank, en.of)}` : ''} <span>${escapeHtml(TX(node.weak ? 'ui.bal11-wk-enemy' : 'ui.ui10-skirm-enemy'))}</span>${sp}</p>
    <p class="panel-sub ui12-skirm-row" data-skirm-side="you"><label>${escapeHtml(TX('ui.pref-xref-you'))}${pickHTML}</label> ${yo ? `<b class="ui12-skirm-id">${escapeHtml(yo.label)}</b> ${skirmRankHTML(yo.rank, yo.of)}` : ''}</p>
    ${bal24WinLineHTML(node.key, node.weak)  }
  </div>`; 
}
function dungeonDayIndex(t){ const d = new Date(t || Date.now()); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); }
function dungeonWeekIndex(t){ return Math.floor((dungeonDayIndex(t) + 3) / 7); }
function dungeonSweepableFloor(map, node){ return !!(map && node && isDailyDungeonMap(map) && node.floor > 0 && node.floor <= dungeonBestFloor(map.id)); }
function dungeonSweepNode(map){ if(!isDailyDungeonMap(map)) return null; const best = Math.min(map.nodes.length, dungeonBestFloor(map.id)); return best > 0 ? map.nodes[best - 1] : null; }
function gdMyName(){ return (myProfile && myProfile.name) || TX('ui.ar3-you'); }
function gdFloorName(idx, id){ const f = gdType(id).floors[idx]; return f ? TX(f.nameKey) : ''; }
function gdBegin(kind, code, host, opts){
  opts = opts || {};
  let transport = opts.transport || (kind === 'live' ? CoopM.supabaseTransport(sbClient, opts.key || code, {private: !!GD.server4p, clean: netClean  }) : kind === 'local' ? CoopM.broadcastChannelTransport(opts.key || code) : null);
  if(!transport){ if(!host){ gdNote(TX('ui.ar3-not-found')); return; } GD.hub = CoopM.createHub(); kind = 'solo'; }
  const peerId = opts.peerId || (kind === 'live' ? cloudUserId : gdLocalPeerId());
  if(!transport) transport = GD.hub.connect(peerId);
  Object.assign(GD, {kind, code, paid: [], energyPaid: 0, floorEnd: null, endInfo: null, leaveArm: 0, note: ''});
  const maxHumans = kind === 'live' ? (GD.server4p ? 4 : GD_LIVE_MAX_BEFORE_SQL) : kind === 'solo' ? 1 : 4;
  gdDefs();
  GD.s = CoopM.createSession({transport, me: {peerId, name: gdMyName(), deck: publicDeck(myDeckCounts), leader: matchLeaderId(), castle: myCharacterId, castleHp: gdCastleHp(), avatar: (()=>{ try{ return loadAvatar(); }catch(e){ return null; } })()  }, host, code,
    typeId: GD.typeId || 'hollow'  , deps: gdDeps(), maxHumans, onEvent: gdOnEvent, apply: gdApply, batchMs: opts.batchMs, cpuDelay: opts.cpuDelay || gdCpuDelay});
  GD.phase = host ? 'lobby' : 'connecting'; gdPrivateClose(); if(host) GD.priv = null;
  if(!host){ clearTimeout(GD.joinTimer); GD.joinTimer = setTimeout(()=>{ if(GD.phase === 'connecting'){ gdClose(true); gdNote(TX('ui.ar3-not-found')); } }, 6000); }
  if(!opts.restore) gdShow();
}
function gdShow(){
  let ov = document.getElementById('gdOverlay');
  if(!ov){ ov = document.createElement('div'); ov.id = 'gdOverlay'; ov.className = 'gd-overlay'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); document.body.appendChild(ov); gdWireOverlay(ov); }
  if(GD.phase === 'fight'){ gdHide(); return; }
  ov.hidden = false; document.body.classList.add('gd-open');
  gdRender();
}
function markCardRewardsClaimed(nid){ const s0 = cardRewardsClaimed(); s0.add(nid); try{ localStorage.setItem(CARD_REWARD_CLAIMED_KEY, JSON.stringify([...s0])); }catch(e){} }
function starterDeckCardIds(){
  const cfg = (typeof tutorialCfg !== 'undefined' && tutorialCfg) || STARTER_CFG_DEFAULT, out = new Set();
  ['starterShared', 'starterOtters', 'starterHummingbirds', 'starterBoth', 'starterFiller'].forEach(k=> Object.keys(cfg[k] || STARTER_CFG_DEFAULT[k] || {}).forEach(id=> out.add(id)));
  return out;
}
function cardSkillCount(d){ const e = (d && d.effects) || {}; return Object.keys(e).filter(k=> e[k] != null && e[k] !== false && e[k] !== 0 && e[k] !== '').length; }
function multiSwapCandidates(inId, deckLeft, defs){
  const dIn = defs[inId]; if(!swapEligibleDef(dIn)) return [];
  const pw = k=> (defs[k].attack||0) + (defs[k].health||0);
  return Object.keys(deckLeft).filter(k=> deckLeft[k] > 0 && defs[k] && swapEligibleDef(defs[k]) && swapOutAllowed(k, inId) && (swapMuchBetterOn() ? swapClearlyBetter(dIn, defs[k], {anyCost:true}) : (swapClearlyBetter(dIn, defs[k], {anyCost:true}) || swapStrength(dIn) > swapStrength(defs[k]))))
    .sort((a, b)=> (swapClearlyBetter(dIn, defs[b]) ? 1 : 0) - (swapClearlyBetter(dIn, defs[a]) ? 1 : 0) || pw(a) - pw(b) || (defs[a].cost||0) - (defs[b].cost||0) || a.localeCompare(b));
}
function pl1SwapNeverOffer(k, defs){ const d = (defs || getCardDefs())[k]; if(!d) return true;
  return pl1SwappedOut().has(k) || starterDeckCardIds().has(k) || d.rarity === 'starter' || d.rarity === 'basic' || !!d.basic || !!d.tutorial || (d.attack||0) + (d.health||0) <= 3; }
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
function raidClaimTierLabel(t){ return t === 'top1' ? TX('ui.i2-top-n', {n: 1}) : t === 'top10' ? TX('ui.i2-top-n', {n: 10}) : t === 'top50' ? TX('ui.i2-top-n', {n: 50})   : TX('results.raid-tier-participant'); }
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
function raidShieldLineHTML(def, st){ const n = raidShieldNow(def, st); if(!(n > 0)) return '';
  return `<p class="r3-note mx-raid-shield" title="${escapeAttr(TX('ui.mx-raid-shield-tip'))}"><span aria-hidden="true">🔷</span> ${escapeHtml(TX('ui.mx-raid-shield', {n}))}</p>`; }
function raidLowFx(){ return reducedMotion() || !fxAtLeast('low'); }
function raidTelegraph(m){ const out = {cols:[], rows:[]}; if(m && m.raidPending) Object.values(m.raidPending).forEach(p=>{ if(!p) return;
  if(p.kind === 'row' && p.row != null) out.rows.push(p.row); else if(p.kind === 'column' && p.col != null) out.cols.push(p.col); }); return out; }
function tutorialPairDone(){
  try{ const done = (loadConquestProgress().completed || []).map(String);
    return (loadTutorialDone() || done.includes('mtut:tutorial')) && (loadTutorial2Done() || done.includes('mtut:tutorial2'));
  }catch(e){ return false; }
}
function basicCardIds(faction){
  const defs = getCardDefs();
  return Object.keys(defs).filter(id => defs[id].basic && (defs[id].basicSet || defs[id].faction)===faction).sort();
}
function pl1FactionStartCards(key){
  const defs = getCardDefs(), pool = pl1FactionPool(key), f = FACTION_SHOWCASE[key] || {cards:[]};
  const commons = pool.filter(id=> (defs[id].rarity||'common') === 'common').sort();
  const starters = pool.filter(id=> defs[id].rarity === 'starter').sort();
  const out = commons.slice(0, 3);
  [...starters, ...f.cards].forEach(id=>{ if(out.length < 3 && defs[id] && !out.includes(id)) out.push(id); });
  return out;
}
function tutorialDealHighlight(deck, hlId, hand){
  if(!hlId || !Array.isArray(deck) || !deck.length) return false;
  const defs = getCardDefs(), is = id=> id === hlId || !!(defs[id] && defs[id].derivedFrom === hlId);
  const lo = Math.max(0, deck.length - hand);
  for(let i = lo; i < deck.length; i++) if(is(deck[i])) return true;
  for(let j = lo - 1; j >= 0; j--) if(is(deck[j])){ const t = deck[lo]; deck[lo] = deck[j]; deck[j] = t; return true; }
  return false;
}
function tutRewardOverlay(cls){
  const ov = document.createElement('div'); ov.className = 'modal-overlay starter-step tut-reward ' + (cls || '');
  if(!reducedMotion()) ov.classList.add('is-popping');
  return ov;
}
function tutRewardClose(ov, done){
  let fin = false; const end = ()=>{ if(fin) return; fin = true; ov.remove(); done && done(); };
  if(reducedMotion() || !ov.isConnected){ end(); return; }
  ov.classList.remove('is-popping'); ov.classList.add('is-closing');
  ov.addEventListener('animationend', e=>{ if(e.target === ov) end(); });
  setTimeout(end, 400);
}
function openStarterDeckStep(pick, onDone){
  const defs = getCardDefs(), counts = Object.assign({}, starterDeckParts(pick).all);
  const rewards = grantTutorialSeriesRewardsPreview(pick).filter(id=> defs[id]);
  rewards.forEach(id=> counts[id] = (counts[id]||0) + 1);
  const ids = Object.keys(counts).filter(id=> defs[id]).sort((a,b)=> (rewards.includes(b) - rewards.includes(a)) || (defs[a].cost||0)-(defs[b].cost||0) || defs[a].name.localeCompare(defs[b].name));
  const ov = tutRewardOverlay('is-first-deck');
  ov.innerHTML = `<div class="modal starter-modal" role="dialog" aria-modal="true" aria-label="Your starter deck">
    <div class="tr-rays" aria-hidden="true"></div>
    <p class="tr-kicker">Tutorial complete</p>
    <h2>🃏 Your first deck</h2>
    <p class="panel-sub">${escapeHtml(TX('ui.rel3-deck-line', {n: deckTotal(counts)}))}</p>
    <div class="ss-grid">${ids.map((id, i)=> `<div class="ss-card is-dealt${rewards.includes(id) ? ' is-reward' : ''}" style="--i:${i}"><span class="ss-face">${cardTileHTML(defs[id], {inPlay:true})}${counts[id]>1?`<b class="dm-x">×${counts[id]}</b>`:''}</span><span class="ss-name">${escapeHtml(defs[id].name)}</span>${rewards.includes(id) ? '<span class="ss-gift" title="Tutorial reward">🎁</span>' : ''}</div>`).join('')}</div>
    <div class="tr-moment" data-moment="tutorial-xp" aria-live="polite"></div>
    <div class="ss-foot"><div class="ss-deckbox" aria-hidden="true">🌰<small>Deck</small><b class="ss-count"></b></div>
      <button type="button" class="btn primary big" id="ssAdd">🌰 ${escapeHtml(TX('ui.uxf-take-deck'))}</button></div>
  </div>`;
  document.body.appendChild(ov);
  rel3PaintMoment();
  const btn = ov.querySelector('#ssAdd'), box = ov.querySelector('.ss-deckbox'), countEl = ov.querySelector('.ss-count');
  setTimeout(()=> btn.focus(), 40);
  btn.onclick = ()=>{
    btn.disabled = true; ov.classList.remove('is-popping');
    const tiles = [...ov.querySelectorAll('.ss-card')], total = deckTotal(counts), br = box.getBoundingClientRect();
    let added = 0;
    const finish = ()=>{ try{ SoundKit.unlockChime && SoundKit.unlockChime(); }catch(e){}
      btn.textContent = '✓ Deck ready'; rel3Moment.xp = 0; rel3Moment.lvl = 0; setTimeout(()=> tutRewardClose(ov, onDone), 700); };
    if(!hasGsap() || reducedMotion()){ finish(); return; }
    tiles.forEach((t, i)=>{
      const id = ids[i];
      ssFlyTile(t, br, {scale:.25, opacity:0, duration:.45, delay:i*0.05, ease:'power2.in',
        onComplete:()=>{ added += counts[id] || 1; box.classList.remove('is-bump'); void box.offsetWidth; box.classList.add('is-bump'); try{ SoundKit.draw && SoundKit.draw(); }catch(e){} if(i === tiles.length - 1) finish(); }});
    });
  };
}
function fightRewardBegin(m, isFirstClear){
  m.fightFirstClear = !!isFirstClear;
  if(!m.fightSession || !sbClient || !isSignedIn() || fightRewardServerMissing){ m.fightReward = null; return; }
  m.fightReward = {local:{}, settled:false};
  setTimeout(()=>{ try{ fightRewardPayLocal(m); }catch(e){} }, 10000);
}
function fightRewardPayLocal(m){
  const fr = m && m.fightReward; if(!fr || fr.settled) return;
  fr.settled = true; fr.by = 'browser';
  Object.entries(fr.local).forEach(([k, v])=> grantCurrency(k, v));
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
function ui13EditFromGallery(ov, tile){
  if(!tile || !adminModeEnabled) return; const id = tile.dataset.rvId; if(!id) return;
  const box = ov.querySelector('.pk1-mc-modal'), keep = box ? box.scrollTop : 0;
  const order = [...new Set([...ov.querySelectorAll('.rv1-tile[data-rv-id]')].map(t=> t.dataset.rvId))];
  if(order.length > 1) ceNavSet(order, 'mapcards');
  const nav = ceNav;
  ceSavedIds = new Set();
  edOpenCardEditor(id, ov, ()=>{ const seen = [...new Set([id, ...(nav ? [...nav.visited] : []), ...ceSavedIds])]; seen.forEach(v=>{ ov.querySelectorAll('.rv1-tile[data-rv-id]').forEach(t=>{ if(t.dataset.rvId === v) try{ ui13RefreshTile(ov, t); }catch(e){} }); }); try{ ui37Notify(); }catch(e){}   ui32McRefreshSkills(ov);   if(box) box.scrollTop = keep; });
}
function ui28PowerOf(id){
  try{ const cp = (typeof CARD_POWER !== 'undefined') ? CARD_POWER : null; if(!cp || !cp.wr || !id || !Object.prototype.hasOwnProperty.call(cp.wr, id)) return null;
    const wr = Number(cp.wr[id]); if(!Number.isFinite(wr)) return null;
    const rel = v=>{ const n = Math.round(v - 50); return n === 0 ? 0 : n; }, a = cp.advRate || cp.adv;
    const adv = a && typeof a === 'object' && Object.prototype.hasOwnProperty.call(a, id) && a[id] != null && Number.isFinite(Number(a[id])) ? rel(Number(a[id])) : null;
    return {n: rel(wr), adv, date: cp.date || ''};
  }catch(e){ return null; }
}
function ui32PowerChange(b0){
  try{ const cp = (typeof CARD_POWER !== 'undefined') ? CARD_POWER : null, id = b0 && b0.id, fp = cp && cp.fp && id && cp.fp[id]; if(!fp) return null;
    const cur = ui32DefAtLevel(b0, fp[3]); if(!cur) return null;
    const A = Number(fp[0]) || 0, H = Number(fp[1]) || 0, cA = Number(cur.attack) || 0, cH = Number(cur.health) || 0, was = ui32FxMap(fp[2]), now = ui32FxMap(cur.effects);
    const hasTrig = !!(cur.effects && Array.isArray(cur.effects.triggers) && cur.effects.triggers.length);
    let up = false, down = false;
    const dA = cA - A, dH = cH - H; if(dA > 0 || dH > 0) up = true; if(dA < 0 || dH < 0) down = true;
    Object.keys(now).forEach(k=>{ if(!(k in was) || now[k] > was[k]) up = true; else if(now[k] < was[k]) down = true; });
    Object.keys(was).forEach(k=>{ if(!(k in now)) down = true; });
    if(hasTrig !== !!fp[4]){ if(hasTrig) up = true; else down = true; }
    if(!up && !down) return null;
    const skillsSame = !Object.keys(now).some(k=> !(k in was) || now[k] !== was[k]) && !Object.keys(was).some(k=> !(k in now)) && hasTrig === !!fp[4];
    const smallUp = skillsSame && ((dA === 1 && dH === 0) || (dA === 0 && dH >= 1 && dH <= 2)), smallDown = skillsSame && ((dA === -1 && dH === 0) || (dA === 0 && dH <= -1 && dH >= -2));
    const mark = up && down ? '~' : up ? (smallUp ? '^' : '^^') : (smallDown ? 'v' : 'vv');
    const trig = on=> on ? ' + ' + TX('ui.ui32-triggers') : '';
    const tip = TX('ui.ui32-edited', {was: A + '/' + H + ' ' + ui32SkillText(was) + trig(!!fp[4]), now: cA + '/' + cH + ' ' + ui32SkillText(now) + trig(hasTrig)});
    return {mark, tip, up, down};
  }catch(e){ return null; }
}
function ui35CodexOf(mapId){ try{ const e = UI35_CODEX[mapId]; if(!e) return null; const m = new Map(); (e.sig || []).forEach(k=>{ if(skillDefOf(k)) m.set(k, 'sig'); }); (e.side || []).forEach(k=>{ if(skillDefOf(k) && !m.has(k)) m.set(k, 'side'); }); return {map: m, e}; }catch(x){ return null; } }
function eng35GivesKeyOf(k){ const f = eng35FamilyOf(k); return (f && f.key === k && f.params && f.params.gives) || null; }
function ui32McSkillIds(top, mapId, ok){
  const secs = mapPoolSections(top), sub = typeof mpIsSub === 'function' && mpIsSub(mapId);
  const isMain = s=> sub ? (s.key !== 'special' && (s.sub === mapId || (MP_EXTRA_LISTS[s.sub] && MP_EXTRA_LISTS[s.sub].map === mapId))) : s.key === 'cards';
  const main = [], other = [];
  secs.forEach(s=>{
    let ids = (s.ids || []).filter(ok);
    if(isMain(s)){ try{ const rv = rv1ReviewOf(s, top); if(rv){ const fl = id=> !!rvFlips[top + '|' + s.key + '|' + id], cut = new Set((rv.chosen || []).filter(e=> e && fl(e.id)).map(e=> e.id));
      ids = ids.filter(id=> !cut.has(id)); (rv.maybe || []).concat(rv.cut || []).forEach(e=>{ if(e && fl(e.id) && ok(e.id) && !ids.includes(e.id)) ids.push(e.id); }); } }catch(e){} main.push(...ids); }
    else if(!(s.sub && MP_PARENT_POOL_SUBS.has(s.sub))) other.push(...ids);
  });
  rvAddedOf(top).filter(ok).forEach(id=> other.push(id));
  const yes = typeof ui47YesIds === 'function' ? ui47YesIds(top, mapId, ok) : null;
  return {main: yes ? yes : [...new Set(main)], other: [...new Set(other)]};
}
function ui38ConceptChipHTML(c){
  const tip = c.name + '|' + TX('ui.ui38-concept-tip', {animal: c.animal, element: c.element, rarity: c.rarity}) + ' ' + String(c.role || '').replace(/\|/g, '/');
  return `<span class="vis4-mc-card is-chip ui38-concept" role="img" tabindex="0" data-zoom-tip="${escapeAttr(tip)}" aria-label="${escapeAttr(c.name)}">${cardChipHTML({name: c.name, rarity: c.rarity, icon: ' '}, {noDefid: true, extraClass: 'ui38-cchip'})}</span>`;
}
function ui29PillsHTML(l, id, role, info, starterBy){
  let h = '';
  if(role === 'in' && (l.kind === 'shop' || l.kind === 'unsold') && l.pool >= 1 && l.pool <= 10){ const idx = packIndex(), f = idx.first[id];
    if(f){ const m = (()=>{ try{ return mpMapById(f.loc); }catch(e){ return null; } })(); h += `<b class="rv2-pill ui29-from is-map" data-ui29-from="map" title="${escapeAttr(TX('ui.ui29-from-map-tip', {map: m ? m.name : f.loc, n: f.n}))}">${escapeHtml(TX('ui.ui29-from-map', {n: f.n}))}</b>`; }
    else if(idx.extra[id]) h += `<b class="rv2-pill ui29-from is-extra" data-ui29-from="extra" title="${escapeAttr(TX('ui.ui29-from-extra-tip'))}">${escapeHtml(TX('ui.ui29-from-extra'))}</b>`; }
  if(role === 'in' && l.kind === 'starter' && starterBy && starterBy[id]){ const nm = {otters: TX('ui.ui29-list-otters'), hummingbirds: TX('ui.ui29-list-hummingbirds'), both: TX('ui.ui29-both')}, ic = {otters: '🦦', hummingbirds: '🐦', both: '🤝'};
    h += `<b class="rv2-pill ui29-picks" title="${escapeAttr(TX('ui.ui29-starter-tip', {picks: starterBy[id].map(p=> nm[p]).join(', ')}))}">${starterBy[id].map(p=> ic[p]).join('')}</b>`; }
  if(role === 'in' && info && info.kind === 'out') h += `<b class="rv2-pill ui29-out" data-ui29-out="1" title="${escapeAttr(info.why || '')}">${escapeHtml(info.to ? TX('ui.ui29-out-to', {pack: ui29PlanNameOf(info.to)}) : TX('ui.ui29-out'))}</b>`;
  if(role === 'in' && info && info.kind === 'zone') h += `<b class="rv2-pill ui29-zone-out" data-ui29-out="zone" title="${escapeAttr(TX('ui.ui29-zone-out-tip', {pack: ui29PlanNameOf(info.to)}))}">${escapeHtml(TX('ui.ui29-zone-out', {pack: ui29PlanNameOf(info.to)}))}</b>`;
  if(role === 'sug'){ const t = info.kind === 'move' ? TX('ui.ui29-sug-move', {pack: ui29PlanNameOf(info.from)}) : info.kind === 'zone' ? TX('ui.ui29-sug-zone') : TX('ui.ui28-suggested');
    const tip = info.kind === 'zone' ? TX('ui.ui29-zone-in-tip', {pack: info.from ? ui29PlanNameOf(info.from) : '?'}) : (info.why || '');
    h += `<b class="rv2-pill ui29-sug-pill is-${info.kind}" title="${escapeAttr(tip)}">${escapeHtml(t)}</b>`; }
  if(role === 'added') h += `<b class="rv2-pill is-owner">${escapeHtml(TX('ui.ff9-added-pill'))}</b>`;
  return h + ui29SrcHTML(id);
}
function sbCanon(){ if(SB_SC == null){ try{ SB_SC = typeof SkillCosts !== 'undefined' && SkillCosts.make ? SkillCosts.make(SKILL_COSTS_TABLE, {fallback: (k, v)=> sbSkillCost({[k]: v}, {skills: sbFbSkills || SB_DEFAULT_SKILLS}), tokenDef: id=> (typeof liveCards !== 'undefined' && liveCards[id]) || CARD_DEFS_BASELINE[id]  }) : false; }catch(e){ SB_SC = false; } } return SB_SC || null; }
function ui27PartTerm(){ return ensureGroup("admin").then(()=> ui27PartTerm.apply(this, arguments)); }
function ceSkillWarnHTML(){ return ensureGroup("admin").then(()=> ceSkillWarnHTML.apply(this, arguments)); }
function cePowerHTML(){ return ensureGroup("admin").then(()=> cePowerHTML.apply(this, arguments)); }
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
function testKitLoadPrefs(){
  const s = testKitDefaultState();
  try{ const p = JSON.parse(localStorage.getItem(TESTKIT_PREFS_KEY)||'null'); if(p && typeof p==='object') ['sel','attack','health','dmgType','skills','extraEffects','others','speed','triggers'].forEach(k=>{ if(p[k]!==undefined) s[k]=p[k]; }); }catch(e){}
  if(!TESTKIT_SPEEDS.includes(s.speed)) s.speed = 1;
  return s;
}
async function testKitPlayRound(token){
  const m = matchState; if(!m || !m.testKit || testKit.busy || m.resolving) return;
  testKit.busy = true;
  try{
    if(testKit.pendingReset){ const r = testKit.pendingReset; testKit.pendingReset = null; testKitBuildField(r); await sleep(500/(m.speedMult||1)); return; }
    const before = testKitSig(m);
    await resolveRound();
    if(matchState!==m || testKit.token!==token) return;
    testKit.round++;
    [1,2].forEach(pid=>{ m.players[pid].hq.hp = m.players[pid].hq.maxHp; });
    m.over = false; m.winner = 0;
    updateHqHpDisplay('A'); updateHqHpDisplay('B');
    if(testKit.pendingReset){ const r = testKit.pendingReset; testKit.pendingReset = null; testKitBuildField(r); return; }
    const reason = testKitResetReason(m, before);
    testKitRefreshStatus();
    if(reason){ await sleep(Math.max(250, 900/(m.speedMult||1))); if(matchState===m && testKit.token===token) testKitBuildField(reason); }
  } finally { if(testKit) testKit.busy = false; testKitRefreshTransport(); }
}
function testKitCaptureForRerender(m){
  if(!m || !m.testKit) return {};
  const panel = document.getElementById('testKitPanel');
  const a = document.activeElement;
  const focus = (a && panel && panel.contains(a) && a.id) ? {id:a.id, start:a.selectionStart, end:a.selectionEnd} : null;
  return {panel, focus, scroll: panel ? panel.scrollTop : 0, logScroll: (document.getElementById('battleLog')||{}).scrollTop||0};
}
function testKitTourGo(d){
  const all = testKitSkillDefs(); if(!all.length) return;
  testKit.tour = testKit.tour < 0 ? (d > 0 ? 0 : all.length - 1) : (testKit.tour + d + all.length) % all.length;
  const sd = all[testKit.tour]; testKit.skills = {[sd.key]: testKitSkillDefault(sd)};
  testKitRerenderPanel(); testKitSavePrefs(); testKitRequestReset(`Skill tour: ${sd.label}`);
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
function fxlEntries(){
  if(fxLib && fxLib.entries) return fxLib.entries;
  const out = [];
  Registry.skills().filter(sd=> !sd.retired).forEach(sd=> out.push({id:'skill:' + sd.key, group: sd.category === 'evergreen' ? 'evergreen' : 'passive', icon: SKILL_ICON[sd.key] || '✨', iconHTML: SKILL_ICON_HTML[sd.key] || '', name: sd.label || sd.key, key: sd.key, sd}));
  TRIGGER_DEFS.filter(t=> !t.retired).forEach(t=> out.push({id:'on:' + t.key, group:'on', icon:'🎬', name:t.label, key:t.key, desc:t.desc}));
  out.push({id:'on:onDeathKiller', group:'on', icon:'🎬', name:'On Perish → the killer', key:'onDeathKiller', desc:'An On Perish action aimed at the unit whose hit killed it (Who: Killer). Nothing happens if it died some other way.'});
  ACTION_DEFS.filter(a=> !a.retired).forEach(a=> out.push({id:'do:' + a.key, group:'do', icon:'⚙️', name:a.label, key:a.key, desc:a.desc}));
  FXL_FIELDS.forEach(f=> out.push({id:'field:' + f.key, group:'field', icon:f.icon, name:f.name, key:f.key, field:f}));
  if(fxLib) fxLib.entries = out;
  return out;
}
function fxlPopulate(E, P, so, stats, sc, events){
  const roles = {};
  [[1, sc.mine], [2, sc.foes]].forEach(([pid, list])=> list.slice().sort((a, b)=> Math.abs(a.slot) - Math.abs(b.slot)).forEach(u=>{
    if(sc.withhold === u.role || (Array.isArray(sc.withhold) && sc.withhold.includes(u.role))) return;
    const c = fxlPlace(E, P, so, pid, u.role, u.slot, stats, events); if(c) roles[u.role] = c.uid;
  }));
  [1, 2].forEach(pid=> E.allBoardCards(P[pid]).forEach(c=>{ const role = Object.keys(roles).find(r=> roles[r] === c.uid); c.wait = (role && sc.wait[role] != null) ? sc.wait[role] : 0; if(role && sc.status[role]) Object.assign(c, sc.status[role]); }));
  if(sc.lumber) P[1].lumber = sc.lumber;
  if(sc.foeLumber) P[2].lumber = sc.foeLumber;
  if(sc.hqHurt > 0) P[1].hq.hp = Math.max(1, P[1].hq.maxHp - sc.hqHurt);
  if(sc.res) Object.keys(sc.res).forEach(k=>{ P[1][k] = sc.res[k]; });
  return roles;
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
function fxlEntry(){ return fxlEntries().find(x=> x.id === fxLib.sel); }
function fxlSweep(){
  try{ clearTimeout(lightningTimer); lightningTimer = null; }catch(e){}
  try{ SoundKit.stopAll(); }catch(e){}
  if(!fxLib || !fxLib.bodyKids) return;
  [...document.body.children].forEach(el=>{ if(!fxLib.bodyKids.has(el) && el.getAttribute('aria-hidden') === 'true' && !el.id) el.remove(); });
  document.documentElement.classList.remove('bw-resolving');
}
async function fxlPlay(){
  if(!fxLib || fxLib.busy) return;
  const sc = fxLib.sc; if(!sc || sc.unsupported) return;
  if(fxLib.played){ fxlBuildStage(); renderPlay(); await sleep(250); }
  const m = matchState, token = ++fxLib.token; if(!m || !m.fxLib) return;
  fxLib.busy = true; fxLib.cap = []; fxlRenderControls(); fxlRenderLog([]);
  try{
    for(const step of sc.steps){
      if(!fxLib || fxLib.token !== token || matchState !== m) break;
      await fxlRunStep(m, step);
      fxlHqFill(m.players, sc); m.over = false; m.winner = 0;
      try{ updateHqHpDisplay('A'); updateHqHpDisplay('B'); }catch(e){}
      await sleep(Math.round(350 / (m.speedMult||1)));
    }
  } catch(e){ console.warn('Effects library play', e); if(fxLib) fxLib.cap.push({type:'error', text:String(e && e.message || e)}); }
  finally {
    if(fxLib){ fxLib.busy = false; fxLib.played = true; fxlRenderLog(fxLib.cap); fxLib.cap = null; fxlRenderControls();
      const p = fxLib.pending; fxLib.pending = null; if(p) p(); }
  }
}
function packsetPublish(){
  clearTimeout(packsetTimer);
  packsetTimer = setTimeout(async ()=>{ let ok = false;
    try{ ok = (typeof cloudCardAdmin !== 'undefined' && cloudCardAdmin) ? await cloudWriteCardOverride('__cfg:pack-set', {data: packsetRow(), deleted: false, deleted_snapshot: null}) : false; }catch(x){ ok = false; }
    packsetStatus = {ok}; const s = document.getElementById('ps1Status'); if(s) s.textContent = packsetStatusText(); }, 700);
}
function adminu1Ago(t){
  const ms = t ? Date.now() - Date.parse(t) : NaN; if(!isFinite(ms)) return TX('ui.adminu1-never');
  const m = Math.max(0, Math.round(ms/60000));
  return m < 2 ? TX('ui.adminu1-just-now') : m < 60 ? TX('ui.adminu1-min-ago', {n: m}) : m < 1440 ? TX('ui.adminu1-h-ago', {n: Math.round(m/60)}) : TX('ui.adminu1-d-ago', {n: Math.round(m/1440)});
}
function raidAttemptRowHTML(a){
  const who = a.profile_id ? 'a player' : 'a placeholder deck';
  const resultCls = a.result==='win' ? 'raid-attempt-win' : 'raid-attempt-loss';
  const when = a.fought_at ? new Date(a.fought_at).toLocaleString() : '';
  const boss = (cloudRaidBosses||[]).find(b=>b.id===a.boss_id);
  return `<div class="raid-attempt-row ${resultCls}">
    <span class="raid-attempt-result">${a.result==='win'?'🏆':'💀'}</span>
    <span class="raid-attempt-desc">${who} fought <b>${boss?escapeHtml(boss.name):escapeHtml(a.boss_id)}</b> — ${a.result==='win'?'won':'lost'}${a.rounds?` in ${a.rounds} rounds`:''}</span>
    <span class="raid-attempt-when">${when}</span>
  </div>`;
}
function deckCopyProblemText(p){ const d = getCardDefs()[p.id] || {}; return p.n > p.cap ? TX('toast.pg-deck-over-copy-limit', {name: d.name || p.id, n: p.n, cap: p.cap, rarity: _t(rarityDef(d.rarity || 'common').label)}) : TX('toast.pg-deck-over-owned', {name: d.name || p.id, n: p.n, owned: p.owned}); }
function deckLooksAll(){
  if(myDeckLooks) return myDeckLooks;
  let o = null; try{ o = JSON.parse(localStorage.getItem(DECK_LOOKS_KEY) || 'null'); }catch(e){}
  if(!o || typeof o !== 'object'){ o = legacyDeckLooks(myDeckCounts); try{ localStorage.setItem(DECK_LOOKS_KEY, JSON.stringify(o)); }catch(e){} }
  myDeckLooks = o; return o;
}
function saveDeckLooks(){ try{ localStorage.setItem(DECK_LOOKS_KEY, JSON.stringify(deckLooksAll())); }catch(e){} }
function lookStyle(id, key){ return key === 'shiny' ? `--shiny-hue:${shinyHue(id)}deg;` : ''; }
function terrainObj(biome, tier){
  const b = TERRAIN_BIOMES[biome]; tier = Math.max(0, Math.min(3, tier|0)); if(!b || !tier) return null;
  const st = TERRAIN_TIER_STATS[tier];
  return {biome, tier, name: b.name, icon: b.icon, types: b.types.slice(), atk: st.atk, hp: st.hp, grant: tier >= 2 && b.grant ? Object.assign({}, b.grant) : null, sig: tier >= 2 ? b.sig : null};
}
function portentRuleset(p){
  const rules = {}; let battleMode = 'open';
  p.effects.forEach(f=>{ if(f.rules) Object.assign(rules, f.rules); if(f.terrain) rules.terrain = f.terrain; if(f.battleMode) battleMode = f.battleMode; });
  const name = (p.holiday ? p.holiday + ': ' : p.strange ? 'Strange day: ' : '') + p.effects.map(f=> f.name).join(' · ');
  return {id:'daily-' + p.day, icon: p.effects.map(f=> f.icon).join(''), name, text: p.effects.map(f=> f.text.replace(/\.?$/, '.')).join(' ') + ' Whoever plays second starts with +1 Shield on its bramble.',
    rules, secondDraw:1, battleMode, portent: p};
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
function matchCastleTileHTML(charDef, hp, maxHp, hqSide, sideLabel){
  const def = charDef || {id:'none-castle', name:'Bramble', icon:'🏰', rarity:'common', health:maxHp};
  const visualDef = {...def, icon: def.icon || '🏰', health: maxHp};
  return cardTileHTML(visualDef, {
    isCastle: true, size: 'compact',
    liveHp: hp,
    ownHealth: def.health != null ? def.health : maxHp, armorRow: armorRowHTML(castleArmorNow(hqSide), 0, 0, 0),
    sideLabel: sideLabel,
    extraClass: 'match-castle-tile' + (def.id === 'raid-castles' || def.raidMerged ? ' raid-castles' : '')
      + (castleFallenNow(hqSide, hp) ? ' castle-fallen' : ''),
    extraAttrs: `data-hq="${hqSide}"`,
  }).replace(/<\/div>\s*$/, `${eng27FortPipsHTML(hqSide)}${coin1TokenHTML(hqSide)}</div>`);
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
function clearAutoSkipTimer(){
  const m = matchState;
  if(m && m.autoSkipTimer){ clearTimeout(m.autoSkipTimer); m.autoSkipTimer = null; }
}
function gravitySideAt(rowEl, x){
  const m = matchState; const rect = rowEl.getBoundingClientRect(); let mid = rect.left + rect.width/2;
  try{ const pl = m && m.players[viewerHandPid(m)]; const kids = [...rowEl.querySelectorAll(':scope > .board-card')];
    const c = pl && kids[pl.row.left.length]; if(c){ const r = c.getBoundingClientRect(); if(r.width) mid = r.left + r.width/2; } }catch(e){}
  return x < mid ? 'left' : 'right';
}
function speedUnlockNews(steps){
  let seen = []; try{ seen = JSON.parse(localStorage.getItem(SPEED_ANNOUNCED_KEY) || '[]') || []; }catch(e){ seen = []; }
  const fresh = (steps || []).filter(s=> s > 1 && !seen.includes(s)); if(!fresh.length) return null;
  try{ localStorage.setItem(SPEED_ANNOUNCED_KEY, JSON.stringify([...new Set(seen.concat(fresh))])); }catch(e){}
  return Math.max(...fresh);
}
function fightPaletteFromCss(bf){
  const cs = getComputedStyle(bf);
  const cols = (String(cs.backgroundImage).match(/rgba?\([^)]*\)|color\(srgb[^)]*\)/g) || []).concat([cs.backgroundColor]).map(_rgbOf)
    .filter(c=> c && c[3] > .5 && c[0] + c[1] + c[2] > 24);
  return cols.length ? [cols[0], cols[cols.length - 1]] : null;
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
function rt1Conds(c){ try{ const m = matchState, live = rt1Live(c); if(!m || !m.engine || !m.engine.ritualProgress || !live) return null;
  const pl = [m.players[1], m.players[2]].find(p=> p && [...p.row.left, ...p.row.center, ...p.row.right].includes(live)); const pr = pl && m.engine.ritualProgress(pl, live); if(!pr) return null;
  return RITUAL_CONDS.filter(q=> pr[q.k] && pr[q.k][1] > 0).map(q=>{ const [have, need] = pr[q.k]; return {k: q.k, ico: q.ico, have: Math.min(have, need), need, met: have >= need}; }); }catch(e){ return null; } }
function updateChargeBadge(uid, left, fired){
  const el = boardCardEl(uid); if(!el) return; const tile = el.querySelector('.card-tile'); if(!tile) return;
  let b = tile.querySelector('.chargebadge');
  if(!b){ const c = currentCardByUid(uid) || liveEngineCardByUid(uid); const d = c && getCardDefs()[c.defId]; const html = d ? chargeBadgeHTML(Object.assign({}, c, {chargeLeft:left}), d) : ''; if(!html) return; tile.insertAdjacentHTML('afterbegin', html); b = tile.querySelector('.chargebadge'); }
  const n = Number(b.getAttribute('data-charge-n'))||1, num = b.querySelector('.wait-num'), fg = b.querySelector('.wait-ring-fg');
  if(num) num.textContent = left; if(fg){ const circ = 2*Math.PI*8; fg.style.strokeDashoffset = (circ * (1 - Math.max(0, Math.min(1, left / n)))).toFixed(2); }
  b.classList.remove('charge-fire', 'tick-pulse'); void b.offsetWidth; b.classList.add(fired ? 'charge-fire' : 'tick-pulse'); setTimeout(()=> b.classList.remove('charge-fire', 'tick-pulse'), 700);
}
function ui30TickCls(uid, kind){ const t = uid != null && UI30_TICK[uid + ':' + kind]; return (t && Date.now() - t < 450 && ui30TickOn()) ? ' ui30-tick' : ''; }
function ui14ChipCount(b){ return String(b).replace(/([^\d+\-−])1<\/span>$/, '$1</span>'); }
function openExileCastPanel(){
  const m = matchState; if(!m || m.over || m.resolving) return;
  const pid = myPidInMatch(m), pl = m.players[pid], defs = getCardDefs();
  const rows = pl.exile.map((e, i)=>{ const d = defs[e.defId] || {name:e.defId}; const can = m.engine.canCastFromExile && m.engine.canCastFromExile(pl, e.defId) && m.mode!=='liveRanked';
    const bw = d.effects && d.effects.beware;
    return `<div class="exile-row"><span class="exile-ico">${d.icon||'🃏'}</span><span class="exile-nm">${escapeHtml(d.name||'')}</span>${bw ? `<small>Beware ${bw}</small>` : ''}${can ? `<button class="btn small primary" data-exile-cast="${i}">Cast</button>` : ''}</div>`; }).join('') || '<p class="panel-sub">Nothing here yet.</p>';
  const ov = document.createElement('div'); ov.className = 'modal-overlay exile-overlay';
  ov.innerHTML = `<div class="modal exile-modal" role="dialog" aria-modal="true" aria-label="Your Removal Zone"><h3>🌫 Your Removal Zone</h3><p class="panel-sub">Darkness ★ ${pl.devilry||0} · Echoes 🕯️ ${pl.echoes||0}. A Beware card can be cast from here while your Darkness is high enough.</p><div class="exile-list">${rows}</div><div class="modal-actions"><button class="btn" data-exile-close>Close</button></div></div>`;
  document.body.appendChild(ov);
  const close = ()=> ov.remove();
  ov.addEventListener('click', e=>{ if(e.target===ov || e.target.closest('[data-exile-close]')) close();
    const b = e.target.closest('[data-exile-cast]'); if(b){ const ev = []; if(m.engine.castFromExile(m.players, m.sideOf, pid, Number(b.getAttribute('data-exile-cast')), Math.random() < .5 ? 'left' : 'right', m.stats, ev)){ ev.forEach(x=>{ pushLog(x); try{ renderVfxForEvent(x); }catch(err){} }); close(); renderMatchUI(); } else battleToast(TX('toast.no-room-to-cast-it-or'), 'warn'); } });
}
function boardPosSnapshot(m){
  const out = new Map(); if(!m || !m.players) return out;
  [1,2].forEach(pid=>{ const pl = m.players[pid]; if(!pl || !pl.row) return;
    ['left','center','right'].forEach(lane=> (pl.row[lane]||[]).forEach((c, idx)=>{ if(c && !c.gap && c.uid != null) out.set(String(c.uid), {pid, lane, idx, card:c, hp:c.hp  }); })); });
  return out;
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
async function dbgRowContext(j){
  const head = {kind: 'debug-game', v: 1, game: j.game, build: j.build, node: j.node, seed: j.seed, mode: j.mode, at: j.at};
  let log = j.log, cut = 0;
  for(let i = 0; i < 12; i++){
    const body = JSON.stringify(Object.assign({}, j, {log, trimmed: cut || undefined}));
    const ctx = typeof CompressionStream === 'function' ? Object.assign({}, head, {z: await dbgGzip(body), trimmed: cut || undefined}) : Object.assign({}, head, {j: JSON.parse(body)});
    if(JSON.stringify(ctx).length <= DBGJ_ROW_MAX) return ctx;
    const keep = Math.floor(log.length / 2); if(keep < 20) break; cut = j.log.length - keep - 10; log = j.log.slice(0, 10).concat(j.log.slice(-keep));
  }
  return Object.assign({}, head, {j: {log: j.log.slice(-20)}, trimmed: j.log.length - 20});
}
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
function playChainBreakFlourish(uid){
  const el = boardCardEl(uid); if(!el) return;
  const chainEl = el.querySelector('.chain-overlay'); if(!chainEl){ el.classList.remove('is-chained'); return; }
  chainEl.classList.add('chain-breaking');
  setTimeout(()=>{ chainEl.remove(); el.classList.remove('is-chained'); }, 520);
}
async function castleCrumble(el){
  if(!el || !el.isConnected) return;
  if(reducedMotion() || !fxAtLeast('med')){ el.classList.add('castle-fallen'); noteCastleGone(el.getAttribute('data-hq')); return; }
  if(window.FX && FX.C && FX.C.castleSink && hasGsap()){
    const gtl = gsap.globalTimeline, ts0 = gtl.timeScale(); gtl.timeScale(1);
    try{ SoundKit.castleCollapse ? SoundKit.castleCollapse() : (SoundKit.thud && SoundKit.thud()); }catch(e){}
    await Promise.race([FX.C.castleSink(el, {host: document.querySelector('.battlefield')}), sleep(3200)]).catch(()=>{});
    if(gtl.timeScale() === 1) gtl.timeScale(ts0);
    el.classList.add('castle-fallen'); noteCastleGone(el.getAttribute('data-hq') || (el.closest('[data-hq]') || {getAttribute:()=>null}).getAttribute('data-hq')); await sleep(250); return; }
  if(window.ProcFX && ProcFX.crumble){ const tile = el.classList.contains('card-tile') ? el : el.querySelector('.card-tile');
    if(tile){ try{ SoundKit.thud ? SoundKit.thud() : (SoundKit.quick && SoundKit.quick()); }catch(e){}
      const gtl = window.gsap && gsap.globalTimeline, ts0 = gtl ? gtl.timeScale() : 1, t0 = performance.now();
      if(gtl) gtl.timeScale(1);
      await new Promise(res=>{ let done = false; const fin = ()=>{ if(!done){ done = true; res(); } };
        try{ ProcFX.crumble(tile, {seed: tile.dataset.pfxSeed || 'castle', duration: 1.8, onDone: fin}); }catch(e){ fin(); } setTimeout(fin, 3200); });
      const left = 2400 - (performance.now() - t0); if(left > 0) await sleep(left);
      if(gtl && gtl.timeScale() === 1) gtl.timeScale(ts0);
      el.classList.add('is-crumbled'); await sleep(450); return; } }
  const r = el.getBoundingClientRect(); if(!r.width) return;
  const layer = document.createElement('div'); layer.className = 'crumble-layer'; layer.setAttribute('aria-hidden', 'true');
  layer.style.cssText = `left:${r.left}px; top:${r.top}px; width:${r.width}px; height:${r.height}px;`;
  document.body.appendChild(layer);
  layer.innerHTML = '<i class="crumble-crack"></i><i class="crumble-dust"></i>' + Array.from({length:22}, (_, i)=>{
    const x = (i * 37) % 100, sz = 6 + (i * 7) % 12, dx = ((i * 53) % 60) - 30, rot = ((i * 97) % 300) - 150, dl = (i % 7) * 45 + 380;
    return `<b class="crumble-stone" style="left:${x}%; top:${10 + (i * 29) % 60}%; width:${sz}px; height:${Math.round(sz*0.8)}px; --dx:${dx}px; --rot:${rot}deg; animation-delay:${dl}ms"></b>`; }).join('');
  el.classList.add('is-crumbling');
  try{ SoundKit.thud ? SoundKit.thud() : (SoundKit.quick && SoundKit.quick()); }catch(e){}
  await sleep(1500);
  el.classList.add('is-crumbled');
  setTimeout(()=> layer.remove(), 900);
  await sleep(450);
}
function bfPillHTML(cls, ico, name, small, tipHTML, aria, newKey, newAlias){
  return `<button type="button" class="phase-pill bf-pill ${cls}" aria-expanded="false" aria-label="${escapeAttr(aria || name)}"><span aria-hidden="true">${ico}</span>${small ? `<small>${escapeHtml(small)}</small>` : ''}${newKey ? res3FieldNewHTML(newKey, newAlias)   : ''}<span class="tp-tip" role="tooltip">${tipHTML}</span></button>`;
}
function matchFieldTileHTML(def, cls, attrs, badges){
  const html = cardTileHTML(def, {inPlay:true, size:'compact'  , extraClass:'match-field-tile ' + cls, extraAttrs: attrs});
  return badges ? html.replace(/<\/div>\s*$/, badges + '</div>') : html;
}
function tideMotionPx(k){ return k === 'ebb' ? TIDE_EBB_MOTION : (k === 'flow' || k === 'high') ? TIDE_FLOOD_MOTION : TIDE_MOTION_BASE; }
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
function expProgPeek(){ if(typeof BramblewoodExProgress === 'undefined') return null; let raw = null; try{ raw = localStorage.getItem(BramblewoodExProgress.KEY); }catch(e){} return BramblewoodExProgress.parse(raw); }
function expLook(cat){ const it = COS.item(COS.worn(cat)); return it ? it.glyph : ''; }
function showVsScreen(left, right){
  return new Promise(resolve=>{
    const el = document.createElement('div');
    const raid = !!(left.allies && left.allies.length), bossy = raid || !!right.art;
    el.className = 'vs-screen vs2' + (raid ? ' is-raid' : '') + (bossy ? ' is-boss' : ''); el.setAttribute('role','dialog'); el.setAttribute('aria-label', `${left.name} versus ${right.name}`);
    const rowName = r=> r === 2 ? TX('ui.nv-vs-row-back') : r === 1 ? TX('ui.nv-vs-row-middle') : TX('ui.nv-vs-row-front');
    const sideBR = left.raidSide || null, br = n=> `⚔ ${Math.max(0, Math.round(Number(n) || 0)).toLocaleString()}`;
    const allyHTML = (a, i)=>{ const defs = getCardDefs(), ld = a.leaderId && defs[a.leaderId], av = randomOpponentAvatar(seededRng(hashStr('ally:' + (a.name || ''))));
      const top = [...new Set(a.deck || [])].filter(id=> defs[id]).sort((x, y)=> ((defs[y].attack||0) + (defs[y].health||0)) - ((defs[x].attack||0) + (defs[x].health||0))).slice(0, 3);
      const n = sideBR && sideBR.allies ? sideBR.allies[i] : a.level;
      return `<li class="vs2-sb-row"><span class="vs2-sb-av">${avatarHTML(av, 38)}</span><span class="vs2-sb-txt"><b>${escapeHtml(a.name)}</b><small class="vs-ally-row">${escapeHtml(rowName(a.row))}${top.length ? ' · ' + top.map(id=> defs[id].icon || '').join('') : ''}</small>${ld ? `<small>${escapeHtml(TX('ui.nv-vs-ally-leader', {name: ld.name}))}</small>` : ''}<small>${escapeHtml(TX('ui.nv-vs-ally-bramble', {name: (a.castle || {}).name || ''}))}</small></span><b class="vs2-sb-br">${br(n)}</b></li>`; };
    const sidePanel = ()=>{ if(!raid) return '';
      const mine = sideBR ? sideBR.mine : null, parts = [mine].concat(left.allies.map((a, i)=> sideBR && sideBR.allies ? sideBR.allies[i] : a.level)).map(v=> Math.max(0, Number(v) || 0));
      const total = sideBR ? sideBR.total : parts.reduce((t, v)=> t + v, 0), sum = parts.reduce((t, v)=> t + v, 0) || 1;
      return `<div class="vs2-sidebr" title="${escapeAttr(TX('ui.raid-br-side-tip'))}">
        <div class="vs2-sb-head">${escapeHtml(TX('ui.nv-vs-side'))}</div>
        <div class="vs2-sb-bar" aria-hidden="true">${parts.map((v, i)=> `<i class="${i ? 'is-ally' : 'is-you'}" style="flex:${Math.max(0.02, v / sum).toFixed(3)}"></i>`).join('')}</div>
        <ul class="vs2-sb-list">
          <li class="vs2-sb-row is-you"><span class="vs2-sb-av">${avatarHTML(left.avatar, 38)}</span><span class="vs2-sb-txt"><b>${escapeHtml(TX('ui.nv-vs-you'))}</b><small class="vs-ally-row">${escapeHtml(rowName(0))}</small></span><b class="vs2-sb-br">${br(mine)}</b></li>
          ${left.allies.map(allyHTML).join('')}
        </ul>
        <div class="vs2-sb-total"><span>${escapeHtml(TX('ui.nv-vs-side-total'))}</span><b>${br(total)}</b></div>
        <small class="vs2-sb-note">${escapeHtml(TX('ui.nv-vs-leaders-x2'))}</small>
      </div>`; };
    const pLook = p=> !p.art && p.avatar ? ' ' + ui16LookAttrs(p.avatar) : '';
    const card = (p, cls)=> `<div class="vs-side ${cls}"><div class="vs2-card${pLook(p) ? ' ui16-vs2' : ''}"${pLook(p)}>
        ${p.art ? `<span class="vs2-boss-frame"><img class="vs-boss-art" src="${escapeAttr(p.art)}" alt=""></span>` : `<span class="vs2-portrait">${avatarHTML(p.avatar, 110)}</span>`}
        <div class="vs2-id">${p.art ? `<div class="vs2-kicker">${escapeHtml(raid ? TX('ui.nv-vs-raid-boss') : TX('ui.nv-vs-boss'))}</div>` : ''}<div class="vs-name ui16-name">${p.avatar && !p.art ? ui16NameHTML(p.avatar, p.name) : escapeHtml(p.name)}</div>${p.avatar && p.avatar.title && !p.art ? `<div class="avatar-title-chip">${escapeHtml(avatarTitleLabel(p.avatar))}</div>`:''}<div class="vs-deck">🃏 ${escapeHtml(p.deck)}</div>${p.bramble ? `<div class="u3-bramble-line">${p.bramble.icon || '🏰'} ${escapeHtml(TX('ui.u3-bramble-vs', {name: p.bramble.name}))}</div>${raidBrambleAbsHTML(p.bramble.lines || [])}${p.bramble.shield ? `<div class="u3-bramble-line mx-raid-shield" title="${escapeAttr(p.bramble.shieldTip || '')}"><span aria-hidden="true">🔷</span> ${escapeHtml(p.bramble.shield)}</div>` : ''  }` : ''  }</div>
      </div>${cls === 'vs-left' ? sidePanel() : ''}</div>`;
    const waitMs = raid ? 9000 : 2800;
    el.innerHTML = `${card(left,'vs-left')}<div class="vs-mid"><span class="vs-word">VS</span></div>${card(right,'vs-right')}<button type="button" class="vs-start"><i class="vs-start-fill" style="animation-duration:${waitMs}ms" aria-hidden="true"></i><span class="vs-start-txt">⚔️ ${escapeHtml(TX('ui.nv-vs-start'))}</span></button>`;
    try{
      const m = matchState, defs = getCardDefs();
      const mine = left.level != null ? left.level : ui23MyBR();
      let theirs = right.level;
      if(theirs == null && m && m.players && m.players[2]){ const p2 = m.players[2], counts = {}; (p2.deck||[]).concat(p2.hand||[]).forEach(c=>{ const id = typeof c === 'string' ? c : c && c.defId; if(id) counts[id] = (counts[id]||0) + 1; }); theirs = deckLevelFrom(counts, id=> cardBaseLevel(CARD_DEFS_BASELINE[id] || defs[id]), []); }
      const chip = (n, cls, who, p)=> p.brLabel ? `<div class="vs-lvl ${cls}" title="${escapeAttr(p.brTip || '')}"><small>${escapeHtml(p.brLabel)}</small><b>⚔ ${typeof n === 'number' ? n.toLocaleString() : n}</b></div>`
        : `<div class="vs-lvl ${cls}" title="${who} battle rating"><small>${who} BR</small><b>⚔ ${n}</b></div>`;
      const myChip = raid && sideBR ? `<div class="vs-lvl is-mine vs2-you" title="${escapeAttr(TX('ui.nv-vs-you-tip'))}"><small>${escapeHtml(TX('ui.nv-vs-your-br'))}</small><b>${br(sideBR.mine)}</b><span class="vs-row-tag">${escapeHtml(rowName(0))} · ${escapeHtml(TX('ui.nv-vs-you'))}</span></div>` : chip(mine || '?', 'is-mine', 'Your', left);
      el.querySelector('.vs-left .vs2-id').insertAdjacentHTML('beforeend', myChip);
      if(theirs) el.querySelector('.vs-right .vs2-id').insertAdjacentHTML('beforeend', chip(theirs, deckLevelGapClass(theirs, mine), 'Their', right));
    }catch(e){}
    document.body.appendChild(el);
    const placeSeam = ()=>{ try{ const w = el.querySelector('.vs-word'); if(!w) return; const r = w.getBoundingClientRect(), b = el.getBoundingClientRect(); el.style.setProperty('--vs-split', Math.round(r.top - b.top + el.scrollTop + r.height / 2) + 'px'); }catch(e){} };
    placeSeam(); requestAnimationFrame(placeSeam);
    let done = false, timer = null;
    const finish = ()=>{ if(done) return; done = true; clearTimeout(timer); el.classList.add('vs-out'); setTimeout(()=>{ el.remove(); resolve(); }, 320); };
    el.addEventListener('click', finish);
    if(raid) el.addEventListener('scroll', ()=>{ if(done) return; clearTimeout(timer); timer = setTimeout(finish, waitMs); const f = el.querySelector('.vs-start-fill'); if(f){ f.style.animation = 'none'; void f.offsetWidth; f.style.animation = ''; } }, {passive:true});
    if(hasGsap()){
      gsap.from(el.querySelector('.vs-left'), {x:-260, opacity:0, duration:.5, ease:'power3.out'});
      gsap.from(el.querySelector('.vs-right'), {x:260, opacity:0, duration:.5, ease:'power3.out'});
      gsap.from(el.querySelector('.vs-word'), {scale:3, opacity:0, rotation:-12, duration:.45, delay:.35, ease:'back.out(2)'});
    }
    timer = setTimeout(finish, waitMs);
  });
}
function pickNextBattle(m, newFights){
  if(newFights && newFights.length) return newFights[0];
  const mapId = m.conquestNode && m.conquestNode.mapId; if(!mapId) return null;
  const map = CONQUEST_MAPS.find(x=>x.id===mapId); const p = loadConquestProgress();
  for(let i=0;i<map.nodes.length;i++){ const n = map.nodes[i]; if(n.kind==='tutorial') continue; if(isNodeVisible(map, n, i, p) && !p.completed.includes(conquestNodeId(map.id, n.key))) return {mapId, key:n.key, node:n}; }
  return null;
}
function isEggRewardCard(d){ return !!(d && d.hatchInto && (/^egg-/.test(d.id || '') || (d.source && d.source.egg))); }
function res3MapBannerHTML(mapId, opened){
  const map = CONQUEST_MAPS.find(x=> x.id === mapId); if(!map) return '';
  const n = (map.nodes || []).filter(x=> x.kind !== 'tutorial' && x.kind !== 'raidboss' && !x.hidden).length, num = (()=>{ try{ return mapNumberOf(mapId); }catch(e){ return null; } })();
  return `<div class="res3-map-banner map-theme-${escapeAttr(mapId)}${MAP_ART_IDS.has(mapId) ? ' has-art' : ''}" tabindex="0" data-tip="${escapeAttr(TX('results.new-conquest-region', {blurb: map.blurb || ''}))}"><span class="res3-mb-kicker">${escapeHtml(TX('results.res3-new-map'))}${num != null ? ` · ${escapeHtml(TX('results.res3-map-n', {n: num}))}` : ''}</span><b class="res3-mb-name">${map.icon ? `<span aria-hidden="true">${map.icon}</span> ` : ''}${escapeHtml(map.name)}</b><span class="res3-mb-fights">${escapeHtml(TX('results.res3-map-fights', {n: Math.max(n, opened || 0)}))}</span></div>`;
}
function liveResultHTML(m){
  if(m.mode!=='liveRanked') return '';
  const note = m.liveResultNote === 'waiting' ? 'results.secdb1-waiting' : m.liveResultNote === 'disputed' ? 'results.secdb1-disputed' : null;
  return `<div class="winloss-conquest-rewards live-result">${m.liveRankAfter ? `
      <span class="hud-pill" role="status">${escapeHtml(TX('ui.rank2-live'))}</span>
      ${m.liveOpponentName ? `<span class="hud-pill" title="${escapeAttr(TX('results.who-you-played'))}">${TX('results.vs-2', {liveOpponentName: escapeAttr(m.liveOpponentName)})}</span>` : ''}` : note ? `
      <span class="hud-pill" role="status">${TX(note)}</span>` : `
      <span class="hud-pill" role="status">${escapeHtml(TX('ui.rank2-live'))}</span>`}
    </div>`;
}
function replayGuardSnap(c){ c = c || {}; return {shield:c.shield||0, tempHp:c.tempHp||0, shellUntil:c.shellUntil, shellArmor:c.shellArmor||0, thornsBonus:c.thornsBonus||0, smoke:c.smoke||0, exposed:c.exposed||0}; }
function logChipify(row, text, ev){
  try{
    const defs = getCardDefs(), ids = [...new Set(LOG_CHIP_KEYS.map(k=> ev && ev[k]).filter(id=> typeof id === 'string' && defs[id] && defs[id].name))];
    if(!ids.length) return;
    const hits = [];
    ids.sort((a, b)=> defs[b].name.length - defs[a].name.length).forEach(id=>{ const nm = defs[id].name, ic = defs[id].icon ? defs[id].icon + ' ' : '';
      for(let i = text.indexOf(nm); i >= 0; i = text.indexOf(nm, i + nm.length)){ const pre = ic && text.slice(Math.max(0, i - ic.length), i) === ic ? ic : '', s = i - pre.length;
        if(!hits.some(h=> s < h[1] && i + nm.length > h[0])) hits.push([s, i + nm.length, id, pre]); } });
    if(!hits.length) return;
    hits.sort((a, b)=> a[0] - b[0]); row.textContent = ''; let at = 0;
    hits.forEach(([a, b, id, pre])=>{ if(a > at) row.appendChild(document.createTextNode(text.slice(at, a))); const c = cardChipEl(defs[id], {extraClass:'is-inline'});
      if(c && pre){ const h = document.createElement('span'); h.className = 'cc-pre'; h.textContent = pre; c.insertBefore(h, c.querySelector('.cc-nm')); }
      row.appendChild(c || document.createTextNode(text.slice(a, b))); at = b; });
    if(at < text.length) row.appendChild(document.createTextNode(text.slice(at)));
  }catch(e){ row.textContent = text; }
}
function playRowsSelectHTML(id, v){ v = PLAY_ROWS.includes(v) ? v : PLAY_ROWS_DEFAULT;
  return `<select id="${escapeAttr(id)}"><option value="own"${v === 'own' ? ' selected' : ''}>${escapeHtml(TX('ui.play-rows-own'))}</option><option value="any"${v === 'any' ? ' selected' : ''}>${escapeHtml(TX('ui.play-rows-any'))}</option></select>`; }
function riseUpFx(el){
  if(!el || !el.isConnected || reducedMotion() || !fxAtLeast('low') || !el.animate) return;
  let bones = false; try{ bones = uip1Bones(getCardDefs()[uip1DefOf(el)]) && !!(window.FX && FX.V && FX.V.skeletonRise); }catch(e){}
  if(bones){ const go = ()=>{ if(el.isConnected) FX.V.skeletonRise(el, {level: fxLevel(), speed: 1.6}); }; if(hasGsap()) gsap.delayedCall(.2, go); else go(); }
  else try{ if(typeof uip1RiseSound === 'function') uip1RiseSound(el); }catch(e){}
  const r = ui23Rect(el.getBoundingClientRect()); if(!r) return;
  const host = fxHostAt(el, 950, r);
  const dirt = (typeof uip1Riser === 'function' && uip1Riser(uip1DefOf(el))) ? 11 : 6;
  for(let i = 0; i < dirt; i++){ const d = document.createElement('i'); d.className = 'fx6-dust'; d.style.left = (6 + i*(88/dirt)) + '%'; host.appendChild(d);
    const dx = (i - dirt/2 + .5)*9 + (i % 2 ? 4 : -4);
    d.animate([{transform:'translate(-50%, 0) scale(.4)', opacity:0}, {transform:`translate(calc(-50% + ${dx*.4}px), -8px) scale(1)`, opacity:.75, offset:.25}, {transform:`translate(calc(-50% + ${dx}px), -26px) scale(1.7)`, opacity:0}], {duration:700 + (i % 3)*60, delay:i*35, easing:'ease-out', fill:'forwards'}); }
}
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
function ui53PlatesOn(){ if(UI53_PLATES_ON || !hasGsap()) return; UI53_PLATES_ON = true; const live = document.getElementsByClassName('has-guard'); gsap.ticker.add(()=>{
  if(!live.length) return;
  for(const b of live){ if(!b.classList.contains('board-card')) continue;
    let gp = b._ui53gp; if(!gp || gp.parentNode !== b){ gp = null; for(const c of b.children) if(c.classList.contains('guard-plates')){ gp = c; break; } b._ui53gp = gp; } if(!gp) continue;
    let t = b._ui53t; if(!t || !b.contains(t)){ t = b._ui53t = b.querySelector('.card-tile'); } if(!t) continue;
    const v = t.style.transform || ''; if(gp.style.transform !== v) gp.style.transform = v; } }); }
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
function bnHost(){
  const bf = document.getElementById('battlefieldEl'); if(!bf) return null;
  let h = bf.querySelector(':scope > .bn-host');
  if(!h){ h = document.createElement('div'); h.className = 'bn-host'; h.id = 'battleNoticeHost'; h.setAttribute('role', 'status'); h.setAttribute('aria-live', 'polite'); bf.appendChild(h); }
  if(BN.cur && BN.cur.el.parentNode !== h) h.appendChild(BN.cur.el);
  return h;
}
function flashDmg(uid, dmg, blocked, dmgType, crit, mods, attDefId, slam){
  const el = boardCardEl(uid);
  if(!el) return;
  recoilEl(el, blocked ? 0.6 : crit ? 1.5 : 0.8 + Math.min(0.6, (dmg||1)/10));
  dnFloat(el, dmg, {type: dmgType, crit, mods, blocked, fit: true, slam});
  hitExplosionVfx(uid, dmgType, attDefId);
  try{ const c = currentCardByUid(uid), d = c && getCardDefs()[c.defId]; if(d && d.effects && d.effects.flying && !blocked){ featherBurst(el); SoundKit.featherFlutter(); } }catch(e){}
}
function electricChain(ev){
  const pe = matchState && matchState.pendingElectric, a = boardCardEl(ev.attUid), t = boardCardEl(ev.targetUid);
  const mid = ev.arc && pe && String(pe.attUid) === String(ev.attUid) && pe.targetUid != null && String(pe.targetUid) !== String(ev.targetUid) ? boardCardEl(pe.targetUid) : null;
  return [a, mid, t].filter(Boolean);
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
function eqSlotMarks(pid, sl, c){
  const m = matchState; if(!m || !m.engine || !m.engine.floorAt) return '';
  const defs = getCardDefs(), pl = m.players[pid]; let out = '';
  const f = m.engine.floorAt(pid, sl);
  if(f && !f.once && !(f.hidden && tiles1Hidden(f.by))) out += `<span class="eq-floor eq-floor-${f.kind}" title="${escapeAttr((EQ_FLOOR_TIP[f.kind] || EQ_FLOOR_TIP.rubble)(f))}">${EQ_FLOOR_ICON[f.kind] || '⚠️'}${f.rounds != null ? `<small>${f.rounds}</small>` : ''}</span>` + cd1TileHTML(f.kind);
  const lone = m.engine.loneEquipAt ? m.engine.loneEquipAt(pl, sl) : null;
  if(lone){ const d = defs[lone.defId] || {}, mx = eq2DurMax(lone.defId), du = lone.dur != null ? lone.dur : mx; out += `<span class="eq-lone" title="${escapeAttr(TX('ui.eq-lone-tip', {name: d.name || lone.defId}) + ' ' + TX('ui.eq2-dur', {n: du, max: mx}))}">${d.icon || '⚒️'}${eq2PipsHTML(du, mx)}</span>`; }
  if(c) out += eq2MarksHTML(pid, c);
  out += `<span class="eq-hz-drop" data-hzcell="${pid}:${sl}" aria-hidden="true"></span>`;
  return out;
}
function pl1AuraSnap(c){ c = c || {}; return {kinBonus: c.kinBonus || 0, natureBonus: c.natureBonus || 0, packBonus: c.packBonus || 0}; }
function tf20Ring(el, color, delay){
  if(!el || !vfx7Draws()) return 0;
  vfx7Later(el, r=>{ const x = r.left + r.width/2, y = r.bottom - r.height*.12, sp = vfx7Speed();
    fx1206Node('fx1206-ring', x, y, [{transform:'scale(.3, .12)', opacity:0}, {transform:'scale(1, .38)', opacity:.9, offset:.25}, {transform:'scale(2.2, .8)', opacity:0}], 620/sp, (delay || 0)/sp).style.setProperty('--c', color); });
  return 1;
}
function ui14BoomLethal(ev){
  try{ const m = matchState; if(!m || !ev || !ev.boomerang) return false; const pid = ev.targetSide === 'A' ? 1 : 2, hq = m.players[pid] && m.players[pid].hq; if(!hq || hq.hp > 0) return false;
    const shown = m.displayHqHp && m.displayHqHp[ev.targetSide] != null ? m.displayHqHp[ev.targetSide] : null;
    return shown == null ? true : shown - (ev.dmg || 0) <= 0; }catch(e){ return false; }
}
function en8LogText(ev, nm){
  if(!ev) return null; const who = s=> s === 'A' ? TX('ui.en8-you') : TX('ui.en8-foe');
  if(ev.type === 'lumber' && ev.cause === 'windfall') return {cls:'gold', text:'🍃 ' + TX('ui.en8-log-windfall', {n: ev.amount, side: who(ev.side)})};
  if(ev.type === 'lumber' && ['scavenge', 'salvage', 'coppice', 'driftwood'].includes(ev.cause)) return {cls:'gold', text:TX('ui.en8-log-' + ev.cause, {name: nm(ev.defId), n: ev.amount})};
  if(ev.type === 'pearl') return {cls:'gold', text:TX('ui.en8-log-pearl', {name: nm(ev.defId), n: ev.amount})};
  if(ev.type === 'heal' && ev.cause === 'brambleMend') return {cls:'heal', text:TX('ui.en8-log-mend', {name: nm(ev.targetDefId), n: ev.amount, side: who(ev.side)})};
  return null;
}
function vfx7Draws(){ return fxAtLeast('med') && !reducedMotion() && !!document.body.animate && !document.hidden; }
function vfxcSkillVfx(ev){
  if(!ev || !vfx7Draws()) return; const fx = id=> (vfxcDef(id) || {}).effects || {}, T = ev.type;
  if(T === 'overwhelmHQ') vfxcLook('stampede', boardCardEl(ev.attUid), hqTileEl(ev.targetSide));
  else if(T === 'statusFx'){ if(ev.kind === 'momentum' || ev.kind === 'recoil' || ev.kind === 'bulwark') vfxcLook(ev.kind, boardCardEl(ev.attUid)); else if(ev.kind === 'shed' && ev.molt) vfxcLook('molting', boardCardEl(ev.attUid)); }
  else if(T === 'fieldTick' && ev.field === 'landslide') (ev.uids || []).slice(0, 3).forEach(u=> vfxcLook('landslide', boardCardEl(u)));
  else if(T === 'blindMiss'){ const e = fx(ev.attDefId); if(e.sunshy) vfxcLook('sunshy', boardCardEl(ev.attUid)); else if(e.purblind) vfxcLook('purblind', boardCardEl(ev.attUid)); }
  else if(T === 'play'){ const e = fx(ev.defId); if(e.pack || e.packLeader){ const mates = vfxcPackmates(ev.uid, ev.side), me = boardCardEl(ev.uid); if(me){ fx1206Later(()=>{ const m2 = mates.slice(0, e.packLeader ? 3 : 1); if(!m2.length) vfxcLook(e.packLeader ? 'packLeader' : 'pack', boardCardEl(ev.uid)); m2.forEach(o=> vfxcLook(e.packLeader ? 'packLeader' : 'pack', boardCardEl(ev.uid), o)); }, 450/vfx7Speed()); } } }
}
function vfxfFamily(defId){
  if(vfxfFams.has(defId)) return vfxfFams.get(defId);
  const d = vfxcDef(defId) || {}, sw = (d.effects || {}).swarm, X = typeof BramblewoodTaxonomy !== 'undefined' ? BramblewoodTaxonomy : null, picked = new Set();
  (Array.isArray(sw) ? sw : (sw && sw.v) || []).forEach(t=> X ? X.ancestors(t).forEach(k=> picked.add(k)) : picked.add(String(t).toLowerCase()));
  const of = s=> (VFXF_FAMILIES.find(f=> f[1].some(k=> s.has(k))) || [])[0] || null, f = of(picked) || (X ? of(X.typeSet(d)) : null);
  vfxfFams.set(defId, f); return f;
}
function simResultsRowHTML(r){
  return `<tr><td>${r.icon} ${r.name}</td><td>${r.side}</td><td>${r.drawn}</td><td>${r.played}</td><td>${r.dealt}</td><td>${r.taken}</td><td>${r.faceDamage}</td><td>${r.kills}</td><td>${r.deaths}</td><td>${r.lumberGenerated}</td><td>${r.graceGenerated}</td><td>${r.exiled}</td><td>${statSpan((r.winWhenPlayed*100).toFixed(1)+'%', statColorClassForWinPct(r.winWhenPlayed))}</td><td>${statSpan((r.influence*100).toFixed(1)+'%', statColorClassForInfluence(r.influence))}</td></tr>`;
}
function forgeAnvilHTML(id, sel, L, maxed){
  const uid = forgeUid(id);
  const now = forgeStatsAt(id, L), next = forgeStatsAt(id, Math.min(10, L+1));
  const delta = (a, b, cls, glyph)=> a==null ? '' : `<div class="forge-stat ${cls}"><span class="fs-glyph">${glyph}</span><span class="fs-now">${a}</span>${!maxed ? `<span class="fs-arrow">→</span><span class="fs-next ${b>a?'up':''}">${b}${b>a?`<small>+${b-a}</small>`:''}</span>` : ''}</div>`;
  const lbOK = canLimitBreakDef(forgeBaseDef(id)), lb = lbOK ? limitBreakState(id, uid) : null;
  const pips = Array.from({length:10}, (_,k)=> `<i class="${k<L?'on':''} ${k===L && !maxed?'next':''}"></i>`).join('') + (lbOK ? `<i class="lb ${L>=LIMIT_BREAK_LEVEL?'on':''} ${L===10?'next':''}" title="Level 11: limit break"></i>` : '');
  const baseTop = maxed && L < 10;
  const prestige = getCardPrestige(id), tier = maxed && !baseTop ? nextPrestigeTier(id) : null;
  const cost = !maxed ? levelUpCost(L, id, uid) : (tier ? tier.cost : null);
  const afford = !maxed ? canAffordLevelUp(L, id, uid) : (tier ? canAffordPrestige(id) : false);
  const noGain = !maxed && next.attack===now.attack && next.health===now.health;
  return `
    <div class="anvil-stage" id="anvilStage">
      <div class="forge-glow" aria-hidden="true"></div>
      <div class="forge-preview-wrap">${cardTileHTML(sel, {size:'full', extraClass:'forge-preview'})}</div>
      <div class="anvil-art" aria-hidden="true"></div>
      <span class="forge-hammer" aria-hidden="true">🔨</span>
    </div>
    <h3 class="forge-name">${escapeHtml(sel.name)}${sel.prestigeLabel?` <span class="forge-prestige-tag">${sel.prestigeIcon} ${escapeHtml(sel.prestigeLabel)}</span>`:''}</h3>
    ${forgeCopyPickerHTML(id)}
    <div class="forge-level-row"><span class="forge-level-label">Lv ${L}${L>=LIMIT_BREAK_LEVEL?' · Limit broken':maxed?' · Max':''}</span><span class="forge-pips" role="img" aria-label="Level ${L} of 10">${pips}</span></div>
    <div class="forge-stats">${delta(now.attack, next.attack, 'atk', '⚔')}${delta(now.health, next.health, 'hp', '❤')}</div>
    ${noGain ? `<p class="forge-note">Small stats round to the same number this level; the gain shows up at a later level.</p>` : ''}
    ${forgeCurveStripHTML(id, L)}
    ${!maxed ? `
      ${levelGateNeed(L+1) ? `<p class="forge-note forge-gate">🗺️ ${mapIsCharted(levelGateNeed(L+1)) ? `Level ${L+1} opens once you reach Map ${levelGateNeed(L+1)}.` : `Level ${L+1} ${UNCHARTED_LOCK.toLowerCase()}.`  }</p>` : forgeTierFor(id, L+1) ? `<p class="forge-note forge-gate">🏭 ${!forgeRarityOK(id) ? `Your ${escapeHtml(forgeTierInfo().name)} can't work ${escapeHtml(((RARITY_DEFS.find(r=> r.key===(sel.rarity||'common'))||{}).label) || sel.rarity)} cards yet` : `Your ${escapeHtml(forgeTierInfo().name)} tempers up to Lv ${forgeTierInfo().cap}`}: upgrade the Forge (${escapeHtml(forgeTierInfo(forgeTierFor(id, L+1)).name)}) to go on.</p>` : ''}
      ${L === 0 ? `<p class="forge-note forge-gate">🪺 The Forge tempers from Level 1. A Level-0 card is trained to Level 1 in the Nest, with Kibble.</p><button type="button" class="btn primary forge-act" id="forgeToNestBtn">🪺 Nurture it in the Nest</button>` : `<button type="button" class="btn primary forge-act" id="forgeLevelUpBtn" ${afford?'':'aria-disabled="true"'}>🔨 ${escapeHtml(_t('Temper to Lv {n}', {n:L+1}))}${btnCostHTML(cost)}</button>`}
      ${afford ? '' : `<p class="forge-note">${Object.keys(cost.mats||{}).some(mid=> ownedCount(mid) < cost.mats[mid]) ? (cost.mats['dragon-scale'] && ownedCount('dragon-scale') < 1 ? 'The last level of a Mythic card needs a Dragon Scale.' : 'The last levels of an Epic or rarer card need a Tempering Stone: bosses drop them, and the Blacksmith smelts them.') : 'Win fights or open packs for more Dust and Maple Leaves.'}</p>`}
    ` : baseTop ? `<p class="forge-note forge-done">${escapeHtml(TX('ui.bal2-base-cap'))}</p>` : `${lb && lb.why !== 'done' ? forgeLimitBreakHTML(id, lb) : ''}
      <div class="forge-medals">${PRESTIGE_TIERS.map((t,k)=> `<div class="forge-medal ${k<prestige?'owned':''} ${k===prestige?'next':''}" title="${escapeAttr(t.desc)}"><span class="fm-ico">${t.icon}</span><span class="fm-name">${escapeHtml(t.label)}</span><span class="fm-state">${k<prestige?'Owned':k===prestige?'Next':'Locked'}</span></div>`).join('')}</div>
      ${tier ? `
        <p class="forge-note">${escapeHtml(tier.desc)} Stats stay the same.</p>
        <button type="button" class="btn primary prestige-btn forge-act" id="forgePrestigeBtn" ${afford?'':'aria-disabled="true"'}>${tier.icon} Prestige: ${escapeHtml(tier.label)}${btnCostHTML(tier.cost)}</button>
      ` : `<p class="forge-note forge-done">Fully Prestiged: every finish owned. 🏆</p>`}
    `}${forgeDupMeltHTML(id, L)}${forgePromotionHTML(id, sel, L)}`;
}
function forgeLimitBreakHTML(id, lb){
  const d = forgeBaseDef(id), c = lb.cost || limitBreakCost(id, forgeUid(id)), next = forgeStatsAt(id, LIMIT_BREAK_LEVEL), now = forgeStatsAt(id, 10);
  const board = limitBreakDupBoardHTML(id, lb), short = Math.max(0, lb.dupsNeed - lb.dups);
  const gain = [now.attack!=null && next.attack>now.attack ? `⚔ ${now.attack} → ${next.attack}` : '', now.health!=null && next.health>now.health ? `❤ ${now.health} → ${next.health}` : ''].filter(Boolean).join(' · ');
  if(lb.why==='map') return `<div class="forge-limit is-locked"><div class="fl-head">💥 Limit break to Lv ${LIMIT_BREAK_LEVEL}</div>${board}<p class="forge-note">🗺️ ${mapIsCharted(lb.need) ? `Limit breaks open once you reach Map ${lb.need}, deep in the wilds.` : 'Limit breaks unlock beyond the charted maps, deep in the wilds.'  }</p></div>`;
  return `<div class="forge-limit ${lb.why==='dups'?'is-locked':''}">
    <div class="fl-head">💥 Limit break to Lv ${LIMIT_BREAK_LEVEL}</div>
    ${board}
    <p class="forge-note">${lb.why==='dups' ? `Find ${short} more duplicate${short===1?'':'s'} of ${escapeHtml(d.name)} to unlock it.` : escapeHtml(TX('ui.fg-lb-cost', {n: LIMIT_BREAK_COST_MULT}))}${gain ? ` ${gain}.` : ''}</p>
    ${lb.why==='dups' ? '' : `<button type="button" class="btn primary forge-act forge-lb-btn" id="forgeLimitBreakBtn" ${lb.ok?'':'aria-disabled="true"'}>💥 Limit break${btnCostHTML(c)}</button>`}
  </div>`;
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
function grantRaidTicketItems(n, rank){
  if(!(n > 0)) return 0; addRaidTicketItems(n);
  setTimeout(()=>{ try{ showToast(rank ? TX('toast.raid-ticket-granted', {raidRank: rank}) : TX('toast.raid-ticket-found'), 'ok'); }catch(e){} }, 1400);
  return n;
}
function shopRaidTicketCounter(el){
  const full = shopRaidTicketFull(), afford = raidTicketAffordable(), needG = Math.max(0, RAID_TICKET_ITEM_COST.gold - (myCurrencies.gold||0)), needL = Math.max(0, RAID_TICKET_ITEM_COST.gems - (myCurrencies.gems||0));
  el.innerHTML = `<div class="counter-goods"><span class="shelf-kit is-big" aria-hidden="true"><span class="sk-ico">${raidTicketItemIcon()}</span></span></div><div class="counter-info">${shopRaidTicketDetailHTML()}</div><div class="counter-act">${full ? '' : `<button class="btn primary" id="shopBuyRaidTicket" ${afford?'':'aria-disabled="true"'}>${afford ? 'Buy' : [needG ? `Need ${needG} more 🍁` : '', needL ? escapeHtml(TX('ui.rw5-need-gold-leaves', {n: needL})) : ''].filter(Boolean).join(' · ')}</button>`}</div>`;
  const b = el.querySelector('#shopBuyRaidTicket'); if(b) b.onclick = ()=>{
    if(shopRaidTicketFull() || !raidTicketAffordable()){ denyShake(b); try{ SoundKit.deny && SoundKit.deny(); }catch(e){} return; }
    myCurrencies.gold -= RAID_TICKET_ITEM_COST.gold; myCurrencies.gems -= RAID_TICKET_ITEM_COST.gems; saveCurrencies(); addRaidTicketItems(1);
    try{ localStorage.setItem(RAID_TICKET_SHOP_KEY, String(itemDay())); }catch(e){}
    try{ SoundKit.shelfPick(); SoundKit.gold && SoundKit.gold(); }catch(e){}
    showToast(TX('toast.raid-ticket-bought', {n: raidTicketItems()}), 'ok');
    renderShop(); };
}
function kitGrantsItemNode(m){ try{ const f = m && m.mode === 'conquest' && m.conquestNode && findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId); return !!(f && f.node && f.node.grantsItem); }catch(e){ return false; } }
function useItem(id){
  const m = matchState; if(!itemsUsableIn(m)) return false;
  const why = itemBlockReason(id, m);
  if(why){ if(why !== 'none' && why !== 'used'){ battleToast(why, 'warn'); try{ SoundKit.deny(); }catch(e){} } return false; }
  const o = loadItems();
  const me = m.players[1], E = m.engine, d = ITEM_DEFS[id];
  const packBtn = document.getElementById('hudPackBtn'), from = packBtn ? packBtn.getBoundingClientRect() : null;
  const r = {n:0, k:0, dead:0}; let targetUids = [], targetEls = [], deaths = [];
  if(id === 'draught'){ r.old = me.hq.hp; const h = Math.min(5, me.hq.maxHp - me.hq.hp); me.hq.hp += h; r.n = h; if(m.displayHqHp) m.displayHqHp.A = me.hq.hp; }
  else if(id === 'kindling'){ if(E.addLumber) E.addLumber(me, 1); else me.lumber = (me.lumber||0) + 1; r.n = 1; }
  else if(id === 'scoutmap'){ const h0 = me.hand.length; E.draw(me, 2, 'A', m.stats, []); r.n = Math.max(0, me.hand.length - h0); }
  else if(id === 'firepot'){ const foes = E.allBoardCards(m.players[2]).filter(c=> c.hp > 0 && !c.cageOf);
    targetUids = foes.map(t=> t.uid); r.k = foes.length;
    r.hit = {}; foes.forEach(t=>{ const d = E.damageCardFlat(t, 3, 'heat'); r.hit[t.uid] = {d, mods: E.hitModsFor ? E.hitModsFor(t.uid) : null}; });
    E.removeDeadCards(m.players, m.sideOf, {}, m.stats, deaths); r.dead = deaths.filter(ev=> ev.type === 'death').length; }
  else if(id === 'honeycake'){ const mine = E.allBoardCards(me).filter(c=> c.hp > 0 && c.hp < c.maxHp);
    r.per = {}; mine.forEach(c=>{ const h = Math.min(2, c.maxHp - c.hp); c.hp += h; r.n += h; r.per[c.uid] = h; }); targetUids = mine.map(c=> c.uid); r.k = mine.length; }
  else if(id === 'whetstone'){ const mine = E.allBoardCards(me).filter(c=> c.hp > 0 && !c.cageOf); mine.forEach(c=>{ c.inspired = (c.inspired||0) + 1; }); targetUids = mine.map(c=> c.uid); r.k = mine.length; }
  else if(id === 'caltrops'){ const w = E.allBoardCards(m.players[2]).filter(c=> c.hp > 0 && (c.wait||0) > 0); w.forEach(c=>{ c.wait += 1; }); targetUids = w.map(c=> c.uid); r.k = w.length; }
  o.counts[id] -= 1; saveItems(o); m.itemsUsed = kitUsesUsed(m) + 1;
  if(kitSpent(m)){ m.kitSpentAt = Date.now(); setTimeout(()=>{ if(matchState === m){ try{ document.getElementById('packPop')?.remove(); renderHUD(); }catch(e){} } }, KIT_FADE_MS + 60); }
  try{ SoundKit.pickup(); }catch(e){}
  try{ renderHUD(); }catch(e){}
  if(id === 'draught') try{ updateHqHpDisplay('A', r.old); }catch(e){}
  const pb = document.getElementById('hudPackBtn'); if(pb && !kitSpent(m)){ pb.classList.remove('is-bump');   void pb.offsetWidth; pb.classList.add('is-bump'); setTimeout(()=> pb.classList.remove('is-bump'), 520); }
  if(targetUids.length) targetEls = targetUids.map(u=> boardCardEl(u)).filter(Boolean);
  else if(id === 'draught') targetEls = [hqTileEl('A')].filter(Boolean);
  else if(id === 'kindling') targetEls = [document.getElementById('hudLumberPill') || hqTileEl('A')].filter(Boolean);
  else if(id === 'scoutmap') targetEls = [document.getElementById('handStrip')].filter(Boolean);
  const targets = targetEls.map(el=> ({el, rect: el.getBoundingClientRect(), uid: el.dataset ? el.dataset.uid : null}));
  const land = ()=>{ if(matchState !== m) return; itemLanded(m, id, r, targets, deaths); };
  const flyMs = itemFlight(id, from, targets.map(t=> t.rect));
  if(flyMs > 0) setTimeout(land, flyMs); else land();
  return true;
}
function openInventory(){
  if(matchState && !matchState.over) return;
  if(!tabOpen('inventory') || tutorialGateBlocks('inventory')){ showToast(TX('toast.that-opens-up-later-keep-pushing')); return; }
  const el = document.createElement('div'); el.className = 'inv-bag'; invSel = null;
  bwSheet({title: TX('ui.nav4-chest'), body: el, onOpen: ov=> ov.classList.add('inv-ov')});
  renderInventory();
}
function c18StarPathName(pathId){ try{ const t = WILDPATH_TREES.find(x=> x.id === pathId); return t ? t.name : String(pathId || ''); }catch(e){ return String(pathId || ''); } }
function tavernWeek(){ const wk = weekKey(); let st = null; try{ st = JSON.parse(localStorage.getItem(TAVERN_WEEK_KEY) || 'null'); }catch(e){}
  if(!st || st.wk !== wk || !Array.isArray(st.ids)) st = {wk, ids:[], taken:[]};
  if(st.ids.length < 3){
    const weight = id=> (myCardCopies[id]||[]).length ? TAVERN_OWNED_WEIGHT : 1;
    const draw = tavernRecruitPool().filter(id=> !st.ids.includes(id)).map(id=> [-Math.log(((hashStr(wk + ':' + id) >>> 0) % 1000003 + 1) / 1000004) / weight(id), id]).sort((a, b)=> a[0] - b[0]);
    const add = draw.slice(0, 3 - st.ids.length).map(x=> x[1]);
    if(add.length){ st.ids = st.ids.concat(add); try{ localStorage.setItem(TAVERN_WEEK_KEY, JSON.stringify(st)); }catch(e){} }
  }
  return st;
}
function tavernCanRecruit(id){ const c = tavernRecruitCost(id); return (myCurrencies.beer||0) >= 1 && canAffordCost(c) && Object.entries(c.mats||{}).every(([m, n])=> ownedCount(m) >= n); }
function bwAsk(text, okLabel){ const t = String(text), i = t.search(/[?.!]\s/); return bwConfirm({title: i < 0 ? t : t.slice(0, i + 1), body: i < 0 ? '' : t.slice(i + 2), okLabel, centre: true}); }
function bwCopy(text, okText){ const bad = ()=> bwTextDialog({title: TX('ui.modesweep1-copy-title'), value: text, readonly: true}); try{ navigator.clipboard.writeText(text).then(()=> showToast(okText, 'ok'), bad); }catch(e){ bad(); } }
function exportDeckCode(d, btnEl){
  const code = encodeDeckCode(d);
  const onCopied = ()=>{ SoundKit.codeCopy(); if(btnEl) floatText(btnEl, '📋 Copied!', 'heal'); };
  const fallback = ()=> bwTextDialog({title:'Deck code', body:'Copy this code and share it. Anyone can import it as a new deck.', value:code, readonly:true});
  if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(onCopied, fallback);
  else fallback();
}
function shopFeaturedFirst(packs){ return world1Open() ? packs.filter(p=> p.id === 'world1').concat(packs.filter(p=> p.id !== 'world1')) : packs; }
function nav1InCamp(tab){ return PAGE_SHORTCUTS.some(x=> x.here(tab)); }
function backBtnHTML(id, label){ return `<button type="button" class="pb-back" id="${id}" title="${escapeAttr(label)}" aria-label="${escapeAttr(label)}">${PB_BACK_SVG}</button>`; }
function nav3SetLayout(v){ try{ localStorage.setItem(NAV3_KEY, v); }catch(e){} nav3Apply(); try{ if(currentTab === 'home') renderHome(); refreshPageBar(); }catch(e){} }
function nav2Sync(){ requestAnimationFrame(()=>{ document.querySelectorAll(NAV2_SUBNAVS).forEach(syncSubtabsFade);
  const t = document.getElementById('pbTitle'), v = document.getElementById('view-' + currentTab); nav3Sync(); if(!t) return;
  t.textContent = nav4Title(currentTab); }); }
function nestMapReached(num){ try{ return conquestMapCleared(mapIdAt(num)); }catch(e){ return false; } }
function grantTrackCards(why, extraPool){
  const out = [];
  [extraPool || factionTrackPool(), baseTrackPool()].forEach(pool=>{ const id = trackPick(pool); if(!id) return; const before = copiesOwned(id); unlockCardForPlayer(id, why || 'progressTrack'); if(copiesOwned(id) > before) out.push(id); });
  return out;
}
function factionTrackPick(ids, rnd, ctx, weightOf){
  rnd = rnd || Math.random; const defs = getCardDefs();
  let pool = ids.filter(id=> defs[id] && !isEquipmentDef(defs[id]) && !isEasterEgg(defs[id]) && factionRarityOpen(defs[id].rarity, ctx));
  if(!pool.length) return null;
  const map = ctx && ctx.map != null ? ctx.map : trackMapReached();
  if(map <= PLAIN_REWARDS_UPTO_MAP){ const plain = pool.filter(id=> isPlainCard(defs[id])); if(plain.length) pool = plain; }
  const own = id=> ctx && ctx.owned ? (ctx.owned[id] || 0) : copiesOwned(id);
  const w = id=> (FACTION_RARITY_WEIGHT[factionRarityKey(defs[id].rarity)] || 1) * (own(id) ? 1 : FACTION_NEW_CARD_WEIGHT) * Math.max(0, weightOf ? +weightOf(id) || 0 : 1);
  const tot = pool.reduce((t, id)=> t + w(id), 0); if(!(tot > 0)) return null;
  let r = rnd() * tot; for(const id of pool){ r -= w(id); if(r <= 0) return id; } return pool[pool.length - 1];
}
function factionMilestone(node){ return !!(node && node.ender && (FACTION_REWARD_TRACK.milestone | 0) > 0); }
function grantFactionRewardCards(n){ const out = []; for(let i = 0; i < (n|0); i++){ const id = factionReward(); if(id) out.push(id); } return out; }
function faction2Reached(st){
  let hi = -1, tut = 0;
  try{ const p = loadConquestProgress(); mainConquestMaps().forEach((m, i)=>{ const k = mapRewardNodeKey(m); if(k && (p.completed || []).includes(conquestNodeId(m.id, k))) hi = Math.max(hi, i); }); }catch(e){}
  if(st && st.trackTo != null) hi = st.trackTo;
  try{ const o = JSON.parse(localStorage.getItem(TUT_FACTION_RW_KEY) || '{}') || {}; tut = (hi >= 0 || loadTutorial2Done() || Array.isArray(o[2])) ? 2 : (loadTutorialDone() || Array.isArray(o[1])) ? 1 : 0; }catch(e){}
  return {tut, hi};
}
function factionTier(st){ st = st || loadFactionPool(); let t = 0; FACTION_TIER_AT.forEach(n=>{ if(st.collected >= n) t++; }); return t; }
function faction2OwnDraw(st, rnd, taken){ return faction2Draw(st, [].concat(...faction2OwnSides().map(faction2SideIds)), rnd, null, null, taken); }
function advanceJourney(mapId, nodeKey){
  if(!journeysOpen()) return null;
  const k = journeyStepFor(mapId, nodeKey); if(!k) return null;
  const j = SUBFACTION_JOURNEYS[k], st = loadJourneys(), n = (st[k]|0) + 1; st[k] = n; saveJourneys(st);
  const cards = grantTrackCards('journey', subfactionTrackPool(k));
  const done = n >= j.steps.length; if(done && j.ends) collectSubfaction(k);
  return {journey:k, step:n, done, cards};
}
function grantEndPack(id){ const pack = endPackOf(id); if(!pack) return null;
  const o = purchasePackOnce(pack, true, {newFirst: REWARD_NEW_FIRST, gated: true}); if(!o) return null;
  saveCurrencies(); if(o.leveledId) saveCardLevels(); try{ bumpQuestCounter('packsOpened', 1); }catch(e){}
  queuePackReveal(pack, o); return o; }
function deckBaseCardIds(){ const defs = getCardDefs(); return Object.keys(myDeckCounts||{}).filter(id=> (myDeckCounts[id]|0) > 0 && isBaseCardDef(forgeBaseDef(id) || defs[id])); }
function guildRenameRpcMissing(err){
  const code = String((err && err.code) || ''), msg = String((err && (err.message || err.details || err.hint)) || '');
  return code === 'PGRST202' || code === '42883' || /could not find the function|function\b[^]*\bdoes not exist/i.test(msg);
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
function res4TrailOnWeeklyTier(idx){
  const st = res4TrailState(); if(st.weekTiers.includes(idx)) return; st.weekTiers.push(idx); res4TrailEarn(st, TRAIL_WEEK_TIER_PTS[idx] || 0, 'ui.res4-why-week', {n: idx + 1});
}
function res4TrailPayChallenges(st, q){
  q = q || loadQuestState();
  (st.ch || []).forEach(id=>{ const c = TRAIL_CHALLENGES.find(x=> x.id === id); if(!c || st.chPaid.includes(id) || res4TrailChallengeProgress(c, q) < c.goal) return;
    st.chPaid.push(id); res4TrailEarn(st, TRAIL_CH_POINTS, 'ui.res4-why-ch', {name: res4TrailChallengeLabel(c)}); });
}
function res4TrailClaimable(st){ st = st || res4TrailState(); const reached = res4TrailTier(st.pts); let n = 0; for(let t = 1; t <= reached; t++) if(!st.claimed.includes(t)) n++; return n + Math.max(0, res4TrailChestsReached(st.pts) - (st.chests || 0)); }
function wireAdminProfileTools(){
  const say = document.getElementById('pfAdminConfirm'); if(!say) return;
  const arm = (btn, label, fn)=>{ if(!btn) return; btn.onclick = ()=>{ if(btn.dataset.armed){ fn(); return; } btn.dataset.armed = '1'; const t = btn.textContent; btn.textContent = 'Tap again to ' + label.toLowerCase(); say.hidden = false; say.textContent = label + ': tap again within 4 seconds.'; setTimeout(()=>{ delete btn.dataset.armed; btn.textContent = t; say.hidden = true; }, 4000); }; };
  arm(document.getElementById('pfResetAll'), 'Reset all', adminResetAll);
  arm(document.getElementById('pfResetMap'), 'Reset to Map', ()=> adminResetToMap(document.getElementById('pfResetMapN').value));
  const rc = document.getElementById('pfResetCodex'); if(rc) rc.onclick = adminResetCodex;
  const fr = document.getElementById('pfFullReset'); if(fr) fr.onclick = ui17OpenFullReset;
  arm(document.getElementById('pfResetForge'), TX('ui.fg-reset-forge'), ()=>{ const r = resetForgeProgress(); try{ refreshDeckHeroBanner(); }catch(e){} showToast(TX('toast.fg-forge-reset', {cards: r.cards, zero: r.zero}), 'ok'); renderProfile(); });
}
function friendsListHTML(){
  if(Social.listError) return netErrorHTML(TX('net.friends-list-failed'), 'friendsList', ()=>{ socialRefresh(); });
  const b = socialBuckets();
  const sec = (title, items, kind, empty)=> items.length || empty ? `<section class="fr-section"><h3>${title}${items.length?` <span class="fr-count">${items.length}</span>`:''}</h3>${items.length ? items.map(i=>friendRowHTML(i, kind)).join('') : `<p class="fr-empty">${empty}</p>`}</section>` : '';
  return sec('Requests', b.incoming, 'incoming', '')
    + sec('Friends', b.friends, 'friend', 'No friends yet — share your friend code or search for a player above.')
    + sec('Sent', b.outgoing, 'outgoing', '')
    + sec('Blocked', b.blocked, 'blocked', '');
}
function liveBattleModes(){ return Registry.battleModes().filter(m=> m.live!==false); }
function wireLanguageSelects(){
  if(!I18nM) return;
  document.querySelectorAll('select.lang-select').forEach(sel=>{
    if(!sel.dataset.wired){
      sel.dataset.wired = '1'; sel.setAttribute('translate', 'no');
      sel.innerHTML = I18nM.LANGS.map(l=> `<option value="${l.code}">${l.flag} ${l.native}</option>`).join('');
      sel.addEventListener('change', ()=> setGameLanguage(sel.value));
    }
    sel.value = I18nM.current();
  });
}
function hasStoredCloudSession(){
  try{ return Object.keys(localStorage).some(k=> /^sb-.*-auth-token$/.test(k) && /"access_token"/.test(localStorage.getItem(k)||'') && !/"is_anonymous":true/.test(localStorage.getItem(k)||'')); }catch(e){ return false; }
}
function hasPlayedBefore(){
  try{ return loadTutorialDone() || loadTutorialStage()>1 || !!localStorage.getItem('bramblewood_arena_stats') || !!localStorage.getItem(CONQUEST_PROGRESS_KEY); }catch(e){ return false; }
}
function syncCaveScreen(){
  const canvas = document.getElementById('conquestCanvas');
  const on = !!(canvas && canvas.isConnected && canvas.querySelector(':scope > .cave-dark') && typeof currentTab !== 'undefined' && currentTab === 'play' && !matchState);
  if(!on) caveScreenOff();
  return on;
}
function caveLightSpread(canvas){
  const el = canvas && canvas.querySelector(':scope > .cave-dark'); if(!el) return;
  const R = Math.hypot(canvas.clientWidth, canvas.clientHeight), keep = {x:caveLamp.x, y:caveLamp.y};
  caveLamp.x = 0.5; caveLamp.y = 0.5;
  const o = {r: 0};
  if(typeof gsap === 'undefined' || reducedMotion()){ caveLamp.r = caveLampBaseR(); caveLamp.x = keep.x; caveLamp.y = keep.y; el._apply && el._apply(); return; }
  gsap.timeline()
    .to(o, {r: R, duration: 1.1, ease: 'power2.out', onUpdate: ()=>{ caveLamp.r = o.r; el._apply && el._apply(); }})
    .to(o, {r: caveLampBaseR(), duration: 1.4, ease: 'power2.inOut', delay: 0.5, onUpdate: ()=>{ caveLamp.r = o.r; el._apply && el._apply(); }})
    .add(()=>{ caveLamp.x = keep.x; caveLamp.y = keep.y; el._apply && el._apply(); });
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
async function rankFlush(kind){
  if(!rankOnline()) return; const s0 = rankLoad(), o = s0.open[kind];
  if(!s0.wait[kind] && o && o.out != null && !rankStarts[o.ref]){ s0.wait[kind] = {ref: o.ref, outcome: o.out}; delete s0.open[kind]; rankSave(s0); }
  const w = s0.wait[kind]; if(!w) return; const d = await rankCall('rank_report', {p_kind: kind, p_ref: w.ref, p_outcome: w.outcome}); if(d.err) return;
  const s = rankLoad(); if(rankWaitDone(kind, s, w.ref)){ rankTake(kind, s, d); rankSave(s); }
}
function rankOpen(kind, id, opponent, wins){
  const ref = rankRef(id), was = rankLoad().open[kind]; if(!ref || was && was.ref === ref && was.how === 'open') return Promise.resolve();
  return rankStarts[ref] || (rankStarts[ref] = rankLine(kind, ()=> rankOpenNow(kind, ref, opponent, wins).catch(()=>{}).then(()=>{ delete rankStarts[ref]; rankEnded.delete(ref); })));
}
function rankWaitOnce(kind){
  if(rankWaitT || rankWaited) return;
  rankWaitT = setTimeout(()=>{ rankWaitT = null; rankWaited = true; if(!sbClient && isSignedIn()) rankHomeErr[kind] = true; if(currentTab === 'ranking') renderRanking(); }, 2500);
}
function renderVillage(){ return ensureGroup("village").then(()=> renderVillage.apply(this, arguments)); }