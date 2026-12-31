
function transformWhenText(tf){ const w = transformCondsOf(tf).map(k=> transformCondName(k, tf)); return w.join(tf && tf.mode === 'or' ? ' or ' : ' & ') || '?'; }
function eng23CrepApply(e, vals){ const [da, dh, na, nh] = eng23CrepVals(vals); if(!(da || dh || na || nh)) return;
  delete e.crepuscularDay; delete e.crepuscularNight; delete e.crepuscularHp;
  if(da === na && dh === nh){ e.crepuscular = da; if(dh > 0) e.crepuscularHp = dh; return; }
  e.crepuscular = true; if(da === 1 && dh === 0 && na === 0 && nh === 1) return;
  if(da || dh) e.crepuscularDay = [da, dh]; if(na || nh) e.crepuscularNight = [na, nh]; }
function giHunterText(v, e){ const h = giHunterParts(v, e); return GI_HUNTER_TX[h.vs](h.n); }
function eng27GrantN(g){ return Math.max(1, Math.round(Number(g && g.n) || 2)); }
function bloom2HugeLockFx(ev, el){ try{ if(el) floatText(el, (ev.gorge ? '🍗 ' : '🦣 ') + TX('ui.bloom2-huge-pill'), 'faded');
  const m = matchState; if(m && ev.side === (viewerHandPid(m) === 2 ? 'B' : 'A')) battleToast(TX(ev.gorge ? 'ui.sknew1-toast-gorge' : 'ui.bloom2-toast-huge'), 'warn'); }catch(e){} }
function rarityRevealedForPlayer(r, reach){
  const k = ROAD_RARITY_STEPS[roadRarityStep(r)], at = RARITY_INTRO[k] || 0;
  if(reach == null){ try{ reach = trackMapReached(); }catch(e){ reach = 0; } }
  const side = Object.keys(SIDE_RARITY_INTRO).find(id=> SIDE_RARITY_INTRO[id] === k);
  if(roadNever(r)) return false;
  if(side){ if(reach >= (ROAD_MAIN_FROM[k] || ROAD_EPIC_HEROIC_FROM)) return true; try{ return typeof conquestMapCleared === 'function' && conquestMapCleared(side); }catch(e){ return false; } }
  return reach >= at;
}
function cardBackClass(d, who){ let p3 = ''; try{ p3 = p3BackCls(who === 'rival' ? p3Rival() : who === 1 || who === 2 ? p3LookOf(who) : COS.myLook()); }catch(e){} return 'bw-back bk-' + (CARD_BACKINGS[d] ? d : cardBackingKind(d)) + p3; }
function pounceMode(v){ v = Array.isArray(v) ? (v[0] === 'n' ? v[1] : v[0]) : v; return v === 'attack' || v === 'health' ? v : null; }
function pounceWords(v){ const m = pounceMode(v); return m === 'attack' ? '&lt;Att&gt;' : m === 'health' ? '&lt;Hp&gt;' : String(numOr(Array.isArray(v) ? v[1] : v, 1)); }
function stunRounds(v){ const n = v === true ? 1 : Number(v) || 0; return n > 5 ? 1 : Math.max(1, Math.round(n)); }
function skillRevealState(){ try{ const s = JSON.parse(localStorage.getItem(SKILL_REVEAL_KEY) || '{}') || {}; return {maxMap: Number.isFinite(Number(s.maxMap)) && s.maxMap != null ? Number(s.maxMap) : -1, keys: Array.isArray(s.keys) ? s.keys.slice() : [], fresh: Array.isArray(s.fresh) ? s.fresh.slice() : []}; }catch(e){ return {maxMap:-1, keys:[], fresh:[]}; } }
function cardRevealAfter(d){ if(!d) return null; if(d.revealAfter) return d.revealAfter;
  try{ const b = typeof CARD_DEFS_BASELINE !== 'undefined' && CARD_DEFS_BASELINE[d.derivedFrom || d.id]; return (b && b.revealAfter) || null; }catch(e){ return null; } }
function skillOrderRank(k){ k = String(k == null ? '' : k); const b = k.replace(/(Grant|Hp)$/, ''), r = SKILL_ORDER_RANK[k] != null ? SKILL_ORDER_RANK[k] : SKILL_ORDER_RANK[b]; return r != null ? r : 2; }
function ui23DarkBlindPip(c){ try{ const m = matchState; if(!c || !m || m.over || !m.engine || !m.engine.darkMissOf || !m.players) return '';
  let pid = null; [1, 2].forEach(p=>{ const pl = m.players[p]; if(pl && pl.row && [...pl.row.left, ...pl.row.center, ...pl.row.right].some(x=> x && x.uid === c.uid)) pid = p; }); if(pid == null) return '';
  const x = m.engine.darkMissOf(c, pid, m.players); if(!(x > 0)) return '';
  const tip = x >= 1 ? TX('ui.dark-miss-all') : TX('ui.dark-miss-share', {share: x >= 0.5 ? '1/2' : '1/4'});
  return `<span class="abadge blind ui23-darkblind" title="${escapeAttr(tip)}">${iconHTML('blind-now', '🕶️')}</span>`; }catch(e){ return ''; } }
function baselineCardHash(){ if(_baselineHash === null) _baselineHash = IntegrityM ? IntegrityM.cardDataHash(CARD_DEFS_BASELINE) : ''; return _baselineHash; }
function cardDataIntact(){ return !BUILD_CARD_HASH || BUILD_CARD_HASH.startsWith('__') || !baselineCardHash() || baselineCardHash() === BUILD_CARD_HASH; }
function standardPoolIds(){
  const defs = buildStandardDefs();
  return Object.keys(defs).filter(id=>{ const d = defs[id]; return !d.token && !d.test && !d.hero && !d.hallOfFame && d.cardType!=='materia' && !(SPELLS_SHELVED && d.cardType==='spell') && !/^dev|^event/.test(d.rarity||''); });
}
function isEasterEgg(d){ return !!(d && (d.easterEgg || EASTER_EGG_IDS.includes(d.derivedFrom || d.id) || (d.source && d.source.kind === 'easteregg'))); }
function packListSkipped(m){ return !m || m.id === 'mtut' || !!m.endless || !!m.tower || !!m.reserved; }
function rw3IsReward(d){ return !!d && !!rw3State && rw3Keys().length > 0 && !!rw3MapOf(d.derivedFrom || d.id); }
function skirmishCode(mapId, nodeKey){
  const all = typeof CONQUEST_MAPS!=='undefined' ? CONQUEST_MAPS : [], m = all.find(x=> x.id===mapId); if(!m) return '';
  const n = mapNumberOf(mapId); if(n===null) return '';
  const node = m.nodes.find(x=> x.key===nodeKey); if(!node) return '';
  if(node.code) return node.code;
  if(node.kind==='tutorial') return `T-${Math.max(1, node.stage||1)}`;
  if(node.kind==='raidboss') return `${n}-R`;
  const fights = m.nodes.filter(x=> x.kind!=='tutorial' && x.kind!=='raidboss');
  const k = fights.indexOf(node) + 1;
  if(m.sub){ const sibs = all.filter(x=> x.sub && x.parent === m.parent); return `${n}-${String.fromCharCode(65 + Math.max(0, sibs.indexOf(m)))}-${k}`; }
  return `${n}-${k}`;
}
function nowIso(){ return new Date().toISOString(); }
function cloudCardData(r){ const d = cloudCardData0(r); if(d && d.source && d.source.kind === 'map' && typeof d.source.node === 'string'){ const k = migrateNodeKey(d.source.id, d.source.node); if(k !== d.source.node) return Object.assign({}, d, {source: Object.assign({}, d.source, {node: k})}); } return d; }
function cloudCardData0(r){ return keepNewBaselineFields(r && r.id, dropCataphractOnReady(r && r.id, cloudCardData00(r))); }
function keepNewBaselineFields(id, d){
  const base = id && CARD_DEFS_BASELINE[id]; if(!d || !base) return d;
  const add = BASELINE_ONLY_FIELDS.filter(k=> base[k] != null && d[k] == null); if(!add.length) return d;
  const out = Object.assign({}, d); add.forEach(k=> out[k] = base[k]); return out;
}
function cloudCardData00(r){
  const d0 = r && r.data; if(!d0 || !d0.__patch) return migrateWorthyToBounty(dropStaleArtPath(r && r.id, d0));
  const d = d0;
  const base = CARD_DEFS_BASELINE[r.id]; if(!base) return null;
  const out = Object.assign({}, base);
  Object.keys(d).forEach(k=>{ if(k !== '__patch' && k !== '__ledger') out[k] = d[k]; });
  return migrateWorthyToBounty(out);
}
function bwAudioWake(){ try{ if(document.hidden || SoundKit.getMasterVolume() <= 0) return; const c = SoundKit.audioContext();
  if(c && c.state !== 'running' && c.state !== 'closed') c.resume().then(()=> bwLoopWake(false), ()=>{}); }catch(e){} }
function eng27FortOf(side){ const m = matchState; if(!m || (side !== 'A' && side !== 'B')) return null; if(m.eng27Fort && m.eng27Fort[side] !== undefined) return m.eng27Fort[side]; const pl = m.players && m.players[side === 'A' ? 1 : 2]; return (pl && pl.eng27Fort) || null; }
function sk1StatusBadges(c, badges){
  if(c.ffCounters > 0) badges.push(`<span class="abadge ff-tokens" data-ff="${c.ffCounters}" title="${escapeAttr(TX('ui.eng23-ff-tip', {n: c.ffCounters}))}">⏩${c.ffCounters}</span>`);
  if(c.exploit > 0) badges.push(`<span class="abadge exploit" title="${escapeAttr(TX('ui.exploit-tip', {n: c.exploit, s: c.exploit === 1 ? '' : 's'}))}">🩻${c.exploit}</span>`);
  if(c.vulnerable > 0) badges.push(`<span class="abadge exploit vulnerable" title="${escapeAttr(TX('ui.vulnerable-tip', {n: c.vulnerable, s: c.vulnerable === 1 ? '' : 's'}))}">💔${c.vulnerable}</span>`);
  if(c.feeble > 0) badges.push(`<span class="abadge exploit feeble" title="${escapeAttr(TX('ui.feeble-tip', {n: c.feeble, s: c.feeble === 1 ? '' : 's'}))}">🪶${c.feeble}</span>`);
  if(c.scared > 0) badges.push(`<span class="abadge exploit scared" title="${escapeAttr(TX('ui.skin3-scared-tip', {n: c.scared}))}">😱${c.scared}</span>`);
  if(c.hardened > 0) badges.push(`<span class="abadge hardened" title="${escapeAttr(TX('ui.focus2-hardened-tip', {n: c.hardened}))}">🗻${c.hardened}</span>`);
  if(c.emboldened > 0) badges.push(`<span class="abadge emboldened" title="${escapeAttr(TX('ui.focus2-emboldened-tip', {n: c.emboldened}))}">💪${c.emboldened}</span>`);
  const a = c.sk1Atk || 0; if(a > 0) badges.push(`<span class="abadge formation" title="${escapeAttr(TX('ui.aura-formation-tip', {n: a}))}">🔗+${a}</span>`);
  else if(a < 0) badges.push(`<span class="abadge isolation" title="${escapeAttr(TX('ui.aura-isolation-tip', {n: -a}))}">🏝️${a}</span>`);
}
function liveStatusGlossHTML(c){
  if(!c) return '';
  const rows = [];
  LIVE_STATUS_ROWS.forEach(([f, k, name, text, showN])=>{
    const v = c[f]; if(!(v === true || Number(v) > 0)) return;
    const n = v === true ? 0 : Number(v) || 0, kw = k ? STATUS_KEYWORDS.find(x=> x.k === k) : null;
    const head = `${name}${showN && n ? ' ' + n : ''}`;
    const rounds = !showN && n > 0 && LIVE_STATUS_ROUNDS.has(f) ? ` <small>(${n} round${n === 1 ? '' : 's'})</small>` : '';
    let t = ''; try{ t = text(n, c); }catch(e){ t = kw ? kw.text : ''; }
    rows.push(`<div>${kw && kw.c ? `<b class="kw" style="--kw:${kw.c}">${head}</b>` : `<b class="kw kw-term">${head}</b>`}${rounds}: ${escapeHtml(t)}</div>`);
  });
  { const dn = (c.daunts || []).reduce((t, x)=> t + (x.n || 0), 0); if(dn > 0) rows.push(`<div><b class="kw kw-term">Daunted ${dn}</b>: deals ${dn} less Attack until the end of next round.</div>`); }
  if(c.amoreWith != null) rows.push(c.amoreBroken ? `<div><b class="kw" style="--kw:#8a5a3b">Heartbroken</b>: its partner died. It keeps +0/+3; Regenerate 3 is gone.</div>` : `<div><b class="kw" style="--kw:#d6457a">In love</b>: +0/+3 and Regenerate 3 while its partner lives.</div>`);
  try{ ui32CounterRows(c).forEach(r=> rows.push(r)); }catch(e){}
  return rows.length ? `<div class="kw-gloss live-status-gloss" role="note" aria-label="Its statuses right now">${rows.join('')}</div>` : '';
}
function liveCardFromHoverEl(el){
  const m = matchState; if(!m) return null;
  const uidEl = el.closest('[data-uid]'); if(!uidEl) return null;
  const uid = Number(uidEl.getAttribute('data-uid'));
  for(const pid of [1,2]){
    const pl = m.players[pid]; if(!pl) continue;
    for(const side of ['left','center','right']){
      const found = (pl.row[side]||[]).find(c=>c.uid===uid);
      if(found) return found;
    }
  }
  return null;
}
function uiStickyNoText(o){ const out = Object.assign({}, o || {}); UI_STICKY_TEXT_KEYS.forEach(k=> delete out[k]); return out; }
function uiSticky(page){ const o = uiStickyAll()[page]; return o && typeof o === 'object' ? uiStickyNoText(o) : {}; }
function stickyControls(page, ids){
  const saved = uiSticky(page);
  ids.forEach(id=>{ const el = document.getElementById(id); if(!el || el.matches(TEXT_FILTER_SEL)) return;
    const v = saved[id];
    if(v != null){ if(el.type === 'checkbox') el.checked = !!v; else if(el.tagName === 'SELECT'){ if([...el.options].some(o=> o.value === String(v))) el.value = String(v); } else el.value = String(v); }
    const save = ()=> uiStickySave(page, {[id]: el.type === 'checkbox' ? el.checked : el.value});
    el.addEventListener('input', save); el.addEventListener('change', save); });
}
function cardKindOf(d){ if(!d) return 'base'; if(d.kind === 'baby') return 'baby'; return isFactionPoolDef(d) ? 'faction' : 'base'; }
function advancementKey(d){
  const src = packViewSourceOf(d) || {}  , pad = n=> String(Math.max(0, Math.min(9999, n|0))).padStart(4, '0');
  if(src.kind==='base') return '0';
  if(src.kind==='map'){ const m = CONQUEST_MAPS.find(x=> x.id===src.id), num = mapNumberOf(src.id) ?? 999; const ni = m ? m.nodes.findIndex(n=> n.key===src.node) : 999;
    return '1' + pad(num) + (m && m.sub ? '1' : '0') + pad(ni < 0 ? 999 : ni); }
  if(src.kind==='pack'){ const t = Number(src.tier) || 1; return (t === 99 ? '3' : '2') + pad(t); }
  if(src.kind==='event') return '4' + String(src.name || src.theme || '').toLowerCase();
  return '9';
}
function fxStyle(){
  if(fxStyleCache) return fxStyleCache;
  let v = null; try{ v = localStorage.getItem(FX_STYLE_KEY); }catch(e){}
  return (fxStyleCache = FX_STYLES.includes(v) ? v : 'classic');
}
function codexCardKind(d){
  if(!d) return 'creature';
  if(d.cardType === 'equipment') return 'equipment';
  if(d.cardType === 'spell' || d.field) return 'spell';
  if(d.isCastle || (d.archetypes || []).includes('Castle')) return 'bramble';
  if(isStructure(d)) return 'structure';
  return 'creature';
}
function codexClearFilters(){
  Object.assign(codexFilter, {archetype:'', animal:'', phylum:'', rarity:'', series:'', sub:'', mechLine:'', kind:'', skills:[]});
  ['cxArch', 'cxAnimal', 'cxPhylum', 'cxRarity', 'cxSeries', 'cxSub', 'cxMechLine'].forEach(id=>{ const e = document.getElementById(id); if(e){ e.value = ''; u4MarkSelect(e); } });
  document.querySelectorAll('[data-cxkind]').forEach(x=>{ const on = x.dataset.cxkind === ''; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
  try{ codexSkillUI(); }catch(e){}
  codexFilterBadge(); renderCodexGrid();
}
function renderCodexGrid(keepPage){
  if(keepPage !== true) codexPage = 0;
  saveCodexFilters();
  const defs = getCardDefs();
  let ids = Object.keys(defs);
  ids = ids.filter(id=> !!defs[id].test === !!codexFilter.showTest);
  if(codexFilter.q){ const q = codexFilter.q.toLowerCase(); ids = ids.filter(id=> defs[id].name.toLowerCase().includes(q) || (defs[id].animal || '').includes(q)); }
  if(codexFilter.archetype) ids = ids.filter(id=> taxIsA(defs[id], codexFilter.archetype));
  if(codexFilter.mechLine) ids = ids.filter(id=> inferMechanicLine(defs[id])===codexFilter.mechLine);
  if(codexFilter.phylum && phylaUnlocked()) ids = ids.filter(id=> phylumOf(defs[id]).split(' & ').includes(codexFilter.phylum));
  if(codexFilter.animal) ids = ids.filter(id=> animalGroupOf(defs[id].animal) === codexFilter.animal);
  if(codexFilter.rarity) ids = ids.filter(id=> (defs[id].rarity || 'common') === codexFilter.rarity);
  if(codexFilter.sub) ids = ids.filter(id=> defs[id].subfaction === codexFilter.sub);
  if(codexFilter.series) ids = ids.filter(id=> cardSeriesOf(defs[id]) === codexFilter.series);
  { const want = codexSkillsChosen(); if(want.length){ ids = ids.filter(id=> want.every(k=> ui18CardMatchesPick(defs[id], k))); } }
  const keyMemo = new Map(), memoKey = (kind, id, f)=>{ const k = kind + id; let v = keyMemo.get(k); if(v === undefined){ v = f(defs[id]); keyMemo.set(k, v); } return v; };
  const numCmp = cfSortFn(codexFilter.sort, codexFilter.dir === 'asc' ? 'asc' : 'desc', defs);
  function cmp(a,b){
    const A=defs[a], B=defs[b];
    let base;
    if(codexFilter.sort==='name') base = A.name.localeCompare(B.name);
    else if(codexFilter.sort==='phylum') base = (memoKey('p', a, phylumOf)||'~').localeCompare(memoKey('p', b, phylumOf)||'~') || ((A.species||[])[0]||'').localeCompare((B.species||[])[0]||'') || A.name.localeCompare(B.name);
    else if(codexFilter.sort==='advance') base = memoKey('a', b, advancementKey).localeCompare(memoKey('a', a, advancementKey)) || B.name.localeCompare(A.name);
    else return numCmp(a, b);
    return codexFilter.dir==='asc' ? -base : base;
  }
  const visMemo = new Map();
  const codexVisible = id=>{ let v = visMemo.get(id); if(v === undefined){ v = defs[id].cardType !== 'materia' && !(SPELLS_SHELVED && defs[id].cardType === 'spell') && (isEasterEgg(defs[id]) ? (easterEggsShown() || easterEggOwned(id)) : ((adminModeEnabled && codexShowUnseen) || (!isCardHiddenForPlayer(defs[id]) && codexRevealedForPlayer(id, defs[id])))); visMemo.set(id, v); } return v; };
  if(codexFilter.q || codexSkillsChosen().length) ids = ids.filter(id=> !easterEggMasked(defs[id]));
  ids = ids.filter(id=> !isHofVariant(defs[id]) && codexVisible(id));
  const eggsOnly = !adminModeEnabled && !Object.keys(defs).some(id=> !defs[id].test && !isHofVariant(defs[id]) && !isEasterEgg(defs[id]) && codexVisible(id));
  if(eggsOnly) ids = ids.filter(id=> !easterEggMasked(defs[id]));
  { let nb = 0; try{ nb = Object.keys(CHARACTER_DEFS).length; }catch(e){}
    codexKindRowUpdate(codexKindCounts(ids, defs, nb), ids.length);
    if(codexFilter.kind && codexFilter.kind !== 'bramble') ids = ids.filter(id=> codexCardKind(defs[id]) === codexFilter.kind); }
  const totalVisible = Object.keys(defs).filter(id=> !defs[id].test && !isHofVariant(defs[id]) && codexVisible(id) && !(eggsOnly && easterEggMasked(defs[id]))).length;
  const unlockedCount = ids.filter(id=>!defs[id].locked).length;
  document.getElementById('codexResultCount').textContent = `${ids.length} of ${totalVisible} cards (${unlockedCount} unlocked)`;
  codexLadderUpdate(defs, Object.keys(defs), codexVisible); filterSheetSync(ids.length);
  const view = !(codexGrouped() && codexSeparateAllowed()) ? 'all' : adminModeEnabled ? (codexFilter.groupBy || 'advance') : 'bands';
  const groups = new Map();
  ids.forEach(id=>{
    const sec = codexViewSectionOf(defs[id], view);
    if(!sec) return;
    if(!groups.has(sec.key)) groups.set(sec.key, {sec, ids:[]});
    groups.get(sec.key).ids.push(id);
  });
  if(view==='skirmish' && adminModeEnabled && !codexFilter.q){
    CONQUEST_MAPS.forEach((map, mi)=> map.nodes.forEach((node, ni)=>{
      if(node.virtual || !node.deck) return;
      const key = `sk-${map.id}-${node.key}`;
      if(!groups.has(key)) groups.set(key, {sec:{key, order:[mi,ni,0,''], label:conquestNodeLabel(map.id, node.key), mapId:map.id, nodeKey:node.key}, ids:[]});
    }));
  }
  if(codexFlatById){ groups.clear(); groups.set('all-by-id', {sec:{key:'all-by-id', order:[0], label:'All cards by number', bare:true}, ids:ids.slice()}); }
  const ordered = [...groups.values()].sort((a,b)=> cmpOrder(a.sec.order, b.sec.order));
  let tileEnv = ''; try{ tileEnv = (adminModeEnabled ? 'A' : '-') + EmojiStyle.active() + '|' + ((window.BramblewoodI18n && window.BramblewoodI18n.current()) || 'en') + '|' + [...hiddenSkillSet()].join(',') + '|'; }catch(e){ tileEnv = String(Math.random()); }
  const tileFor = id=>{
    const d = codexShownDef(id, defs[id]);
    const owned = (myCardCopies[id]||[]).length > 0;
    let sig = ''; try{ const ra = cardRevealAfter(d); sig = tileEnv + (owned ? 'o' : '-') + (liveCards[id] ? 'e' : '-') + (ra ? (revealAfterMet(ra) ? 'R' : 'r') : '-') + '|' + ui18LateSkillFlags(id, d) + '|' + JSON.stringify(d); }catch(e){ sig = ''; }
    if(easterEggMasked(d) && easterEggsShown()){ let mh = `<div class="cx-tile-wrap cx-unowned cx-ee-mask" title="${escapeAttr(TX('ui.ee-mask-tip'))}">${cardTileHTML(easterEggMaskDef(d), {lazyArt:true, extraClass:'ee-masked', size:'full'})}</div>`; try{ mh = EmojiStyle.htmlBlock(mh); }catch(e){} return mh; }
    const hit = sig && codexTileCache.get(id);
    if(hit && hit.sig === sig) return hit.html;
    const tags = [];
    if(adminModeEnabled && isEasterEgg(d)) tags.push(`<span class="cx-tag cx-tag-unob cx-tag-sym" title="${escapeAttr(TX('ui.ee-admin-tip'))}" aria-label="${escapeAttr(TX('ui.ee-tag'))}">🥚<span class="cx-tag-words"> ${escapeHtml(TX('ui.ee-tag'))}</span></span>`);
    else if(adminModeEnabled && isUnattainable(d)) tags.push('<span class="cx-tag cx-tag-unob cx-tag-sym" title="Not obtainable yet: the card editor\'s Obtainable box" aria-label="Not obtainable">🚫<span class="cx-tag-words"> Not obtainable</span></span>');
    const lateFlags = ui18LateSkillFlags(id, d);
    const src = d.source && d.source.kind==='event' && d.source.name ? `<span class="cx-tag cx-tag-event">${escapeHtml(d.source.name)}</span>` : '';
    let html = `<div class="cx-tile-wrap${owned ? '' : ' cx-unowned'}${d.locked ? ' cx-locked' : ''}">${cardTileHTML(d, {editable:true, lazyArt:true, extraClass:'cx-editable' + (owned ? p3TileCls(id, 'tile') : '')  , size:'full'  })}${d.locked ? '<span class="cx-lock" aria-label="Locked">🔒</span>' : ''}${tags.join('')}${src}${lateFlags}</div>`;
    try{ html = EmojiStyle.htmlBlock(html); }catch(e){}
    if(sig) codexTileCache.set(id, {sig, html});
    return html;
  };
  { const gEl = document.getElementById('codexGrid'), album = codexViewMode === 'album';
    gEl.classList.toggle('grid-view', !album); gEl.classList.toggle('al-host', album);
    if(album){
      const sortG = g=> g.ids.slice().sort(codexFlatById ? ((x, y)=> (Number(defs[x].numericId)||1e9) - (Number(defs[y].numericId)||1e9) || x.localeCompare(y)) : cmp);
      const gIds = {}; ordered.forEach(g=>{ gIds[g.sec.key] = g.ids; });
      { const al = ordered.map(g=> ({sec:g.sec, ids:sortG(g), all:g.ids})); codexNavIds = al.flatMap(g=> g.ids);   codexDrawAlbum(gEl, al, tileFor, gIds, keepPage === true); }
      return;
    }
    codexTurnFn = null; codexAlbumState = null; }
  const pages = [];
  { let cur = [], n = 0;
    ordered.forEach(g=>{
      const sorted = g.ids.slice().sort(codexFlatById ? ((x, y)=> (Number(defs[x].numericId)||1e9) - (Number(defs[y].numericId)||1e9) || x.localeCompare(y)) : cmp);
      if(g.sec.bare || sorted.length > CODEX_PAGE_SIZE){ for(let i = 0; i < sorted.length; i += CODEX_PAGE_SIZE){ if(cur.length){ pages.push(cur); cur = []; n = 0; } pages.push([{sec:g.sec, ids:sorted.slice(i, i + CODEX_PAGE_SIZE), all:g.ids, cont:i > 0}]); } if(!sorted.length) cur.push({sec:g.sec, ids:[], all:g.ids}); return; }
      if(cur.length && n + sorted.length > CODEX_PAGE_SIZE){ pages.push(cur); cur = []; n = 0; }
      cur.push({sec:g.sec, ids:sorted, all:g.ids}); n += sorted.length; });
    if(cur.length) pages.push(cur); }
  if(codexPage >= pages.length) codexPage = Math.max(0, pages.length - 1);
  codexNavIds = pages.flat().flatMap(g=> g.ids || []);
  const {first: firstN, step: stepN} = codexChunkSizes(document.getElementById('codexGrid'));
  const items = [];
  (pages[codexPage] || []).forEach(({sec, ids:gIds, all, cont})=>{
    const un = all.filter(id=>!defs[id].locked);
    const editBtn = adminModeEnabled && sec.nodeKey ? `<button type="button" class="btn small ghost cx-edit-rewards" data-map="${escapeAttr(sec.mapId)}" data-node="${escapeAttr(sec.nodeKey)}">✏️ Edit rewards</button>` : '';
    const getAll = adminModeEnabled && all.length ? `<button type="button" class="btn small ghost cx-get-all" data-getall="${escapeAttr(sec.key)}" title="Admin: add one copy of every card in this section to your collection">🎁 Get all</button>` : '';
    if(!sec.bare){ const head = `<div class="cx-section-head${sec.event?' cx-section-event':''}"><span${sec.tip ? ` title="${escapeAttr(sec.tip)}"` : ''  }>${escapeHtml(sec.label)}${cont ? ' (cont.)' : ''}</span><span class="cx-section-right">${all.length ? `<span class="cx-section-count">${un.length}/${all.length} unlocked</span>` : '<span class="cx-section-count">No reward cards yet</span>'}${editBtn}${getAll}</span></div>`; items.push({tiles:0, html:()=> head}); }
    gIds.forEach(id=> items.push({tiles:1, html:()=> tileFor(id)}));
  });
  const chunks = [];
  { let cur = [], n = 0, lim = firstN;
    items.forEach(it=>{ if(it.tiles && n >= lim){ chunks.push(cur); cur = []; n = 0; lim = stepN; } cur.push(it); n += it.tiles; });
    if(cur.length) chunks.push(cur); }
  const chunkHTML = c=> c.map(it=> it.html()).join('');
  const pagerHTML = (where)=> pages.length > 1 ? `<div class="cx-pager cx-pager-${where}" role="navigation" aria-label="Codex pages${where === 'top' ? ' (top)' : ''}"><button type="button" class="btn small" data-cxpage="${codexPage - 1}" ${codexPage === 0 ? 'disabled' : ''}>‹ Back</button>${pages.map((_, i)=> `<button type="button" class="btn small ${i === codexPage ? 'primary' : 'ghost'}" data-cxpage="${i}" aria-current="${i === codexPage ? 'page' : 'false'}">${i + 1}</button>`).join('')}<button type="button" class="btn small" data-cxpage="${codexPage + 1}" ${codexPage >= pages.length - 1 ? 'disabled' : ''}>Next ›</button></div>` : '';
  let html = '';
  if(items.length) html = pagerHTML('top') + chunkHTML(chunks[0]) + (chunks.length > 1 ? '<div class="cx-more" aria-hidden="true"></div>' : '') + pagerHTML('bottom');
  const groupIds = {}; ordered.forEach(g=>{ groupIds[g.sec.key] = g.ids; });
  const hints = {
    skirmish: 'Cards here are granted the first time a player clears that node. Edit a node with ✏️ Edit rewards, or set a card’s source in its detail view.',
    pack: 'Shop packs can only unlock cards placed in a pack. Set a card’s source to Pack in its detail view.',
    event: 'Event cards are grouped by theme. There’s no live event system yet, so these aren’t obtainable until one exists.',
    unassigned: 'These locked cards can’t be obtained anywhere yet. Open one to choose where it comes from.',
  };
  const hint = adminModeEnabled && hints[view] ? `<div class="cx-view-hint">${hints[view]}</div>` : '';
  const gridEl = document.getElementById('codexGrid');
  if(gridEl._cxMore){ try{ gridEl._cxMore(); }catch(e){} gridEl._cxMore = null; }
  gridEl.innerHTML = hint + (html ? html : `<div class="cx-view-hint">No cards in this view yet.</div>`);
  const tok = gridEl._cxTok = (gridEl._cxTok || 0) + 1;
  codexWireGridClick(gridEl);
  wireCodexGrid(groupIds);
  if(chunks.length > 1) codexDrawRest(gridEl, tok, chunks.slice(1).map(c=> ()=> chunkHTML(c)), groupIds, Math.ceil(12 / stepN));
}
function codexSkillsChosen(){ return Array.isArray(codexFilter.skills) ? codexFilter.skills.filter(k=> typeof k === 'string') : []; }
function skillAggregateMembers(){
  if(skillAggMemo) return skillAggMemo;
  const text = p=>{ let t = (p.label || '') + ' ' + p.key.replace(/([A-Z])/g, ' $1'); try{ t += ' ' + skillText(p, p.kind === 'number' ? 1 : p.kind === 'twoNumber' ? [1, 1] : true, {}); }catch(e){ try{ t += ' ' + p.desc(1); }catch(_){} } return t.replace(/<[^>]*>/g, ' '); };
  const all = PASSIVE_DEFS.concat(SKILL_DEFS.filter(s=> !PASSIVE_DEFS.some(p=> p.key === s.key))).filter(p=> p && p.key && p.label && !p.reserved);
  const out = {}; SKILL_AGGREGATES.forEach(a=> out[a.id] = {skills:new Set(), actions:new Set()});
  all.forEach(p=>{ const t = text(p); SKILL_AGGREGATES.forEach(a=>{ if(a.re.test(t)) out[a.id].skills.add(p.key); }); });
  (typeof ACTION_DEFS !== 'undefined' ? ACTION_DEFS : []).forEach(x=>{ if(!x || !x.key || x.key === 'gain') return; const t = (x.label || '') + ' ' + x.key + ' ' + (typeof x.desc === 'string' ? x.desc : '');
    SKILL_AGGREGATES.forEach(a=>{ if(a.re.test(t)) out[a.id].actions.add(x.key); }); });
  skillAggMemo = out; return out;
}
function skillAggregateOf(id){ return SKILL_AGGREGATES.find(a=> a.id === id) || null; }
function codexEdgeTabsHTML(first, per, total){
  const atStart = first <= 0, atEnd = first + per >= total;
  const tab = (turn, cls, glyph, label, off)=> `<button type="button" class="pg-tab ${cls}" data-turn="${turn}" ${off ? 'disabled' : ''} aria-label="${escapeAttr(label)}" title="${escapeAttr(label)}"><span aria-hidden="true">${glyph}</span></button>`;
  const grp = 'role="group" aria-label="' + escapeAttr(TX('ui.codex-page-nav')) + '"';
  return `<div class="pg-edge pg-edge-l" ${grp}><div class="pg-edge-in">${tab(-1, 'pg-corner pg-prev', '‹', TX('ui.codex-prev-page'), atStart)}${tab('first', 'pg-corner pg-first', '«', TX('ui.codex-first-page'), atStart)}</div></div>`
    + `<div class="pg-edge pg-edge-r" ${grp}><div class="pg-edge-in">${tab(1, 'pg-corner pg-next', '›', TX('ui.codex-next-page'), atEnd)}${tab('last', 'pg-corner pg-last', '»', TX('ui.codex-last-page'), atEnd)}</div></div>`;
}
function syncSceneFx(bf){
  if(!bf) return; const want = bf.classList.contains('map-mabyss') ? 'abyss' : bf.classList.contains('map-marena') ? 'arena' : bf.classList.contains('map-mpd') ? 'paledesert' : null;
  let el = bf.querySelector(':scope > .scene-fx'); if(el && el.dataset.k !== want){ el.remove(); el = null; }
  if(!want || el) return;
  el = document.createElement('div'); el.className = 'scene-fx scene-' + want; el.dataset.k = want; el.setAttribute('aria-hidden', 'true');
  const fall = Math.round((bf.clientHeight || 600) + 16);
  el.innerHTML = want === 'abyss' ? '<i class="ab-murk"></i>' + Array.from({length:16}, (_, k)=> `<i class="ab-dot" style="left:${(k * 37 + 11) % 100}%; --fall:${fall}px; animation-duration:${14 + (k * 7) % 13}s; animation-delay:-${(k * 3.7) % 20}s; opacity:${(.35 + ((k * 13) % 6) / 10).toFixed(2)}"></i>`).join('')
    : want === 'paledesert' ? '<i class="pd-sun"></i><i class="pd-haze" style="top:38%"></i><i class="pd-haze" style="top:68%; animation-delay:-5s"></i>'
    : '<i class="ar-bunting"></i>';
  bf.insertBefore(el, bf.firstChild);
}
function art19Cls(id, m){
  try{ art19Css(); }catch(e){}
  id = ART19_REUSE[id] || id;
  const fr = ART19_FRAME[id] ? ' bff bff-' + ART19_FRAME[id] : '';
  if(!ART19_BF.has(id)) return sceneCls(id) + fr;
  const n = 1 + (ART19_BF_ALT[id] || 0);
  if(n > 1 && m && !m.bf19v) m.bf19v = 1 + Math.floor(performance.now()) % n;
  const v = n > 1 && m ? m.bf19v : 1;
  return ' bf19 bf19-' + id + (v > 1 ? '-' + v : '') + (ART_V['grounds/' + id] || TENT_FLOOR.has(id) ? ' bfg bfg-' + id : '') + fr;
}
function equipTimeBadgeHTML(d){ if(!d || d.cardType !== 'equipment') return '';
  const n = equipTimeOf(d), tip = TX('ui.c3-equip-time', {n}) + (d.equip && d.equip.tamperProof ? ' · ' + TX('ui.c3-tamper') : ''), spin = (()=>{ try{ return reducedMotion(); }catch(e){ return true; } })() ? '' : 'animation:c3EqSpin 6s linear infinite;';
  return `<span class="c3-eq-time" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}" role="img" style="position:absolute; z-index:5; top:3px; right:3px; display:flex; align-items:center; gap:1px; padding:1px 4px; border-radius:9px; background:#1d1a14d9; color:#ffe7a8; font:700 clamp(8px, 9cqw, 12px)/1.2 system-ui, sans-serif; box-shadow:0 0 0 1px #c9a24a;"><span style="display:inline-block; ${spin}">⚔️</span>${n}${d.equip && d.equip.tamperProof ? '🔒' : ''}</span>`; }
function ui3SightBlindNow(e, lv){
  try{ const m = (typeof matchState !== 'undefined') ? matchState : null; if(!m || m.over || !m.engine || !dayNightOn(m)) return false;
    const ph = m.engine.getPhase(); if(!((ph === 'day' && e.sunshy) || (ph === 'night' && e.nightblind))) return false;
    if(e.trueStrike) return false;
    const pl = lv && m.players[lv.pid]; if(!pl) return true;
    const defs = getCardDefs(), lit = [].concat(pl.row.left || [], pl.row.center || [], pl.row.right || []).some(c=> c && c.hp > 0 && defs[c.defId] && defs[c.defId].effects && (defs[c.defId].effects.illuminate || defs[c.defId].effects.lantern));
    return !lit;
  }catch(err){ return false; }
}
function eng21PounceSpent(bopts){ try{ const lv = bopts && bopts.live; if(!lv || lv.uid == null) return false; const lc = currentCardByUidSafe(lv.uid); return !!((lc && lc.pounceSpent) || lv.pounceSpent); }catch(e){ return false; } }
function eng28PipHandled(k){ if(eng28PipSeen.has(k)) return eng28PipSeen.get(k);
  if(eng28PipSrc == null){ try{ eng28PipSrc = (String(abilityBadges) + String(triggerBadges) + JSON.stringify(CHIP_FALLBACK_SKILLS)).replace(/\bk\.k === '[^']*'/g, ''); }catch(e){ eng28PipSrc = ''; } }
  const esc = k.replace(/[$]/g, '\\$'), r = new RegExp('\\be\\.' + esc + '\\b|[\'"]' + esc + '[\'"]').test(eng28PipSrc); eng28PipSeen.set(k, r); return r; }
function eng28GenericPips(e, out, bopts, n1){
  try{ const params = (typeof BramblewoodBudget !== 'undefined' && BramblewoodBudget.PARAMS) || [];
    Object.keys(e || {}).forEach(k=>{ const v = e[k]; if(k === 'triggers' || !skillValOn(v) || ENG28_PIP_OPT_OUT.has(k) || params.includes(k) || UI18_NOT_SKILL.has(k)) return;
      const p = skillDefOf(k); if(!p || !p.label || p.retired || p.hidden || p.reserved) return;
      if(eng28PipHandled(k)) return;
      if(k === 'leader' && eng28DeckLeaderLive(bopts)) return;
      if(out.some(h=> String(h).includes(`data-ik="${k}"`) || String(h).includes(`ab-${k}"`))) return;
      const num = typeof v === 'number' || /^\d+$/.test(String(v)) ? n1(v) : '', tip = eng28PipTip(k, v, e, num);
      out.push(`<span class="ab-sk eng28-pip" data-sk="${k}" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">${iconHTML(k, SKILL_ICON[k] || '✦')}${num}</span>`); });
  }catch(err){}
}
function pips3Hazard(m){ try{ const r = matchFieldRules(m) || {}, f = String(r.field || ''), eng = m.engine, hz = ['hail', 'freezing', 'wildfire', 'lavaSpout', 'eruption', 'volcano', 'landslide', 'icefall', 'ashRain', 'quicksand', 'terrain', 'frostbite', 'hotMap', 'coldMap'];
  if(f === 'frozen' || f === 'heatwave' || hz.some(k=> r[k])) return true; if(eng && eng.getField){ const g = eng.getField(); if(g && (g.id === 'frozen' || g.id === 'heatwave')) return true; }
  return matchHasDefWhere(m, '_hasHazard', e=> e.landslide || e.earthquake || e.avalanche || e.scorchedGround); }catch(e){ return true; } }
function openSkillDetails(key){
  const S = skillDetails(key); if(!S) return;
  if(!cxSideWide()){
    bwSheet({title: S.e.name, body: skillDetailsHTML(S), onOpen: ov=>{
      ov.classList.add('sd-ov'); ov.querySelector('.bws-head h2').innerHTML = skillNameHTML(S.e.key, S.e.name);
      skillDetailsWire(ov);
      try{ wireCardTileFlourish(ov); }catch(_){}
    }});
    return;
  }
  bwSheetClose();
  const fresh = !cxSide;
  if(fresh){
    document.querySelectorAll('.cx-side').forEach(x=> x.remove());
    const el = document.createElement('aside'); el.className = 'cx-side sd-ov'; document.body.appendChild(el);
    skillDetailsWire(el); cxSide = {el};
  }
  cxSide.key = S.e.key;
  const el = cxSide.el; el.setAttribute('aria-label', S.e.name);
  el.innerHTML = `<header class="bws-head"><h2>${skillNameHTML(S.e.key, S.e.name)}</h2><button type="button" class="modal-close-btn" data-cxclose aria-label="${escapeAttr(_t('Close'))}">✕</button></header><div class="cx-side-body">${skillDetailsHTML(S)}</div>`;
  try{ wireCardTileFlourish(el); }catch(_){}
  if(fresh){ void el.offsetWidth; document.documentElement.classList.add('cx-side-open'); cxSideRelayout(); }
  el.querySelector('[data-cxclose]').focus({preventScroll: true});
  cxSideMark();
}
function mcxFirstMaps(){
  if(mcxFirstMemo) return mcxFirstMemo; const out = new Map();
  mainConquestMaps().forEach(m=>{ const n = mapNumberOf(m.id); if(n == null) return; try{ mpEntry(m.id).cards.forEach(id=>{ if(!out.has(id) || out.get(id) > n) out.set(id, n); }); }catch(e){} });
  return (mcxFirstMemo = out);
}
function mcxFights(m, pr){ const f = m.nodes.filter(n=> n.kind !== 'tutorial'); return {n: f.length, done: f.filter(n=> pr.completed.includes(conquestNodeId(m.id, n.key))).length}; }
function mcxArtClass(id){ const a = MAP_ART_ALIAS[id]; return `map-theme-${id}${a ? ' map-theme-' + a : ''}`; }
function ui14BroodEggHop(a, b, delayMs){
  const egg = document.createElement('div'); egg.className = 'sfx ui14-brood-egg'; egg.setAttribute('aria-hidden', 'true'); egg.textContent = '🐣'; document.body.appendChild(egg);
  const s = {t: 0}, peak = Math.min(a.y, b.y) - 60, dur = .42;
  gsap.set(egg, {x: a.x, y: a.y, xPercent: -50, yPercent: -50, scale: .5, opacity: 0});
  const tl = gsap.timeline({delay: (delayMs || 0) / 1000, onComplete: ()=> egg.remove()});
  tl.to(egg, {opacity: 1, scale: 1, duration: .08})
    .to(s, {t: 1, duration: dur, ease: 'none', onUpdate: ()=>{ const q = s.t, x = a.x + (b.x - a.x) * q, y = (1-q)*(1-q)*a.y + 2*(1-q)*q*peak + q*q*b.y; gsap.set(egg, {x, y, rotation: (b.x >= a.x ? 1 : -1) * 220 * q}); }}, 0)
    .to(egg, {scaleX: 1.35, scaleY: .7, duration: .07, ease: 'power2.out'}, dur)
    .to(egg, {scaleX: 1, scaleY: 1.1, opacity: 0, duration: .22, ease: 'power1.in'}, dur + .07);
  egg.dataset.landMs = String(Math.round((dur + (delayMs || 0) / 1000) * 1000));
  setTimeout(()=> egg.remove(), 1600 + (delayMs || 0));
  return Math.round(dur * 1000) + (delayMs || 0);
}
function cardStatsLater(fn){ try{ if(typeof requestIdleCallback === 'function'){ requestIdleCallback(()=>{ try{ fn(); }catch(e){} }, {timeout:4000}); return; } }catch(e){} setTimeout(()=>{ try{ fn(); }catch(e){} }, 900); }
function neInspectDetailHTML(d){
  let lines = []; try{ lines = describeEffects(d, null, {terse:true}); }catch(e){}
  const rar = rarityLabelOf(d.rarity || 'common');
  const chips = [`<span class="cd-chip cd-rar rar-${escapeAttr(String(d.rarity || 'common'))}">${escapeHtml(rar)}</span>`, cardSeriesOf(d) === 'series0' ? '' : cardSeriesChipHTML(d)]
    .concat((d.species || []).slice(0, 2).map(sp=> `<span class="cd-chip cd-species">${speciesIcon(sp)} ${escapeHtml(sp)}</span>`)).join('');
  let where = ''; try{ where = cardWhereToGetText(d); }catch(e){}
  let wherePill = ''; try{ const src = packViewSourceOf(d)  , tier = Number(src && src.tier) || 0;
    if(src && src.kind === 'pack' && d.faction !== 'base' && tier >= 1 && tier <= 6){ const nm = typeof packTierName === 'function' ? packTierName(tier) : '';
      wherePill = `<span class="pl2-where-pill" title="${escapeAttr(nm || where)}">📦 ${escapeHtml(TX('ui.pl2-pack-n', {n: tier}))}</span>`; }
    else if(src && src.kind === 'starpath') wherePill = `<span class="pl2-where-pill c18-sp-pill" title="${escapeAttr(where)}">⭐ ${escapeHtml(TX('ui.c18-pill-starpath'))}</span>`;
    else if(where) wherePill = `<span class="pl2-where-pill is-text">${escapeHtml(where)}</span>`; }catch(e){}
  return `<aside class="ci-detail" aria-label="${escapeAttr(d.name || '')}">
    <div class="cd-chips">${chips}</div>
    <div class="cd-abilities"><h3>Abilities</h3>${lines.length ? abilityListHTML(lines) : '<p class="panel-sub">No special abilities — a plain stat card.</p>'}</div>
    ${d.flavor ? `<div class="flavor">${d.flavor}</div>` : ''}
    ${wherePill ? `<div class="pl2-where" aria-label="${escapeAttr(where)}">${wherePill}</div>` : ''}
  </aside>`;
}
function openCardInspector(defId, opts){
  opts = opts || {};
  const d = getCardDefs()[defId]; if(!d) return;
  if(!opts.pull && !opts.over && document.getElementById('cardDetailOverlay')){ openCardDetail(defId, {returnFocus: opts.returnFocus}); return; }
  if(cardInspectStop) cardInspectStop();
  const st = {finish: opts.foil ? holoClass(d).replace('is-holo','').trim().split(/\s+/)[0] : '', shiny: !!(opts.pull && opts.pull.shiny)};
  if(opts.pull){ st.finish = opts.pull.foil ? ((copyFinishClass(d, {foil:true, finish: opts.pull.finish}).match(/holo-[a-z]+/) || [''])[0]) : ''; }
  const ov = document.createElement('div');
  ov.className = 'card-inspect ci-split'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true');
  ov.setAttribute('aria-label', 'Inspect: ' + (d.name||''));
  ov.innerHTML = `<button type="button" class="ci-x" aria-label="${'Close'}">✕</button>
    <div class="ci-stage"><div class="dc-slot"></div></div>
    ${detailBarHTML(d, Object.assign(st, {skins: window.UnitFX ? UnitFX.skinsFor(defId) : [], skin: window.UnitFX ? UnitFX.equippedSkin(defId) : null}), {name: true})}${neInspectDetailHTML(d)}`;
  document.body.appendChild(ov);
  const ctl = mountDetailView(ov, d, st);
  neInspectFlyIn(ov, opts.returnFocus);
  const onKey = e=>{
    if(e.key === 'Escape'){ e.stopImmediatePropagation(); e.preventDefault(); close(); }
    else if((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !(e.target && e.target.closest && e.target.closest('.dc-stage'))){ e.preventDefault(); ctl.flip(e.key === 'ArrowLeft' ? -1 : 1); }
  };
  const unInert = bwInertOthers(ov);
  const close = ()=>{
    ctl.destroy(); window.removeEventListener('keydown', onKey, true); unInert(); ov.remove(); cardInspectStop = null;
    if(opts.returnFocus && opts.returnFocus.focus) opts.returnFocus.focus();
  };
  cardInspectStop = close;
  window.addEventListener('keydown', onKey, true);
  ov.querySelector('.ci-x').addEventListener('click', close);
  ov.addEventListener('click', e=>{ if(e.target === ov) close(); });
  ov.querySelector('.ci-x').focus();
}
function eng39KindSelectHTML(){ return ensureGroup("admin").then(()=> eng39KindSelectHTML.apply(this, arguments)); }
function recordMatchResult(winner, mode){
  const s = loadMatchStats();
  s.played += 1;
  if(winner===1){
    s.wins += 1;
    s.curStreak = s.curStreakType==='win' ? s.curStreak+1 : 1;
    s.curStreakType = 'win';
    if(s.curStreak > s.bestWinStreak) s.bestWinStreak = s.curStreak;
    if(!mode || mode === 'ai'){ grantCurrency('gold', econPay('quickMatch', 'gold', 10)); grantCurrency('dust', econPay('quickMatch', 'dust', 2)); }
  } else if(winner===2){
    s.losses += 1;
    s.curStreak = s.curStreakType==='loss' ? s.curStreak+1 : 1;
    s.curStreakType = 'loss';
  } else {
    s.draws += 1;
    s.curStreak = 0; s.curStreakType = null;
  }
  saveMatchStats(s);
}
function conquestNodeBeaten(progress, mapId, key){ const id = conquestNodeId(mapId, key); return !!(progress && progress.clearedAt && progress.clearedAt[id] && (progress.completed||[]).includes(id)); }
function ui36SaveAchvCards(id, ids){ try{ const o = ui36AchvCards(); o[id] = (o[id] || []).concat(ids); localStorage.setItem(UI36_CARDS_KEY, JSON.stringify(o)); }catch(e){} }
function nameLongEnough(name){ return Array.from(String(name || '').trim()).length >= NAME_MIN_LEN; }
async function walletRead(){
  const uid = cloudUserId; if(!sbClient || !isSignedIn() || !cloudSyncSettled()) return;
  try{ await walletIdle(); const { data, error } = await walletAsk(uid);
    if(error || !data || uid !== cloudUserId || cloudCurPushInFlight) return;
    await walletSettle(data, uid); }catch(e){}
}
function net1CardSeed(rows){ const m = net1CardSent(); m.clear(); (rows || []).forEach(r=>{ if(r && r.card_id) m.set(r.card_id, net1CardRowKey(r)); }); }
function sync2BaseHold(rows, whole, uid){
  uid = ((rows || []).find(r=> r && r.profile_id) || {}).profile_id || uid; if(!uid) return;
  const k = SYNC2_BASE_KEY + ':' + uid, b = (!whole && sync2BaseRead(uid)) || {};
  (rows || []).forEach(r=>{ if(!r || !r.card_id || !('copies' in r) || (r.profile_id && r.profile_id !== uid)) return;
    const m = {}; (Array.isArray(r.copies) ? r.copies : []).forEach(e=>{ if(e && typeof e.u === 'string') m[e.u] = e.l | 0; }); b[r.card_id] = m; });
  try{ localStorage.setItem(SYNC2_BASE_KEY + ':synced:' + uid, '1'); localStorage.setItem(k, JSON.stringify(b)); }catch(e){ try{ localStorage.removeItem(k); }catch(e2){} }
}
function deckFromRow(r){
  const raw = (r.counts && typeof r.counts === 'object' && !Array.isArray(r.counts)) ? r.counts : {}, counts = {};
  Object.keys(raw).forEach(k=>{ if(k !== DECK_META_KEY && typeof raw[k] === 'number') counts[k] = raw[k]; });
  const meta = raw[DECK_META_KEY] && typeof raw[DECK_META_KEY] === 'object' ? raw[DECK_META_KEY] : null;
  const d = {id: r.id, name: r.name || 'Deck', characterId: r.character_id || null, leaderId: r.leader_id || null,
    counts, updatedAt: Date.parse(r.updated_at) || 0};
  if(r.looks && typeof r.looks === 'object') d.looks = r.looks;
  else if(meta && meta.looks && typeof meta.looks === 'object' && !Array.isArray(meta.looks)) d.looks = meta.looks;
  if(r.deleted_at) d.deletedAt = Date.parse(r.deleted_at) || 1;
  return d;
}
function deckSyncNetError(error){ return !error || error.name === 'TypeError' || /fetch|network|timeout|offline|Load failed/i.test(String(error.message || error)) || error.status === 0; }
function fix3AuthRedirectUrl(){ try{ return BW.packed ? BW_SITE :   location.href.split('#')[0].split('?')[0]; }catch(e){ return undefined; } }
function gsiRandomNonce(){ const a = new Uint8Array(16); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach((_, i)=>{ a[i] = Math.floor(Math.random() * 256); }); return [...a].map(b=> b.toString(16).padStart(2, '0')).join(''); }
function authErrorText(err, mode){
  const raw = ((err && err.message) || '').toLowerCase();
  if(!BW.google && /invalid login credentials|already (been )?registered|already exists/.test(raw)) return TX('ui.plat-login-help');
  if(raw.includes('invalid login credentials')) return 'Wrong email or password. If you signed up with Google, use “Sign in with Google” — you can add a password from your Profile afterwards.';
  if(raw.includes('already registered') || raw.includes('already been registered') || raw.includes('already exists')) return 'That email already has an account — use Login (or Sign in with Google if that’s how you signed up).';
  if(raw.includes('email not confirmed')) return 'Check your inbox and confirm your email first, then Login.';
  if(raw.includes('password')) return (err && err.message) || 'Password must be at least 8 characters.';
  return (err && err.message) || (mode==='create' ? 'Could not create your account — try again.' : 'Login failed — try again.');
}
function wireAuthForm(prefix, onSuccess){
  const msgEl = document.getElementById(prefix+'Msg');
  const showMsg = (text, isError)=>{ if(!msgEl) return; msgEl.hidden = false; msgEl.textContent = text; msgEl.classList.toggle('error', !!isError); };
  const formEl = document.getElementById(prefix + 'AuthForm'), gate = formEl && formEl.closest('#authGateOverlay'); let workingOn = false;
  const working = on=>{ if(on === workingOn) return; workingOn = on; if(formEl) formEl.inert = on; if(gate) gate.hidden = on; cloudAuthBusyAdd(on ? 1 : -1);
    if(on && !gate) showMsg(TX('ui.ui12-loading-save'), false); else if(!on && !gate && msgEl && !msgEl.classList.contains('error')) msgEl.hidden = true;
    const sp = document.getElementById('splashScreen'); if(on && gate && (!sp || sp.hidden)) showToast(TX('ui.ui12-loading-save')); };
  const g = document.getElementById(prefix+'GoogleBtn');
  if(g) g.addEventListener('click', async ()=>{ if(g.disabled) return; try{ await cloudSignInWithGoogle(); }catch(err){ showMsg(authErrorText(err), true); } });
  { const host = document.getElementById(prefix + 'GsiHost');
    if(g && host && !g.disabled){ g.hidden = true;
      gsiMountButton(host, ()=>{ working(false); onSuccess('login'); }, err=>{ working(false); showMsg(authErrorText(err), true); }, ()=> working(true)).then(ok=>{
        if(!document.body.contains(g)) return;
        if(ok){ g.classList.remove('gsi-btn'); g.classList.add('auth-other-link'); g.textContent = TX('ui.ui10-other-signin'); g.hidden = false; host.hidden = false; }
        else { host.hidden = true; g.hidden = false; } }); } }
  const vals = ()=> ({email:(document.getElementById(prefix+'Email')||{}).value?.trim()||'', password:(document.getElementById(prefix+'Password')||{}).value||''});
  const form = document.getElementById(prefix+'EmailForm');
  if(form) form.addEventListener('submit', async e=>{
    e.preventDefault();
    const {email, password} = vals();
    if(!email || !password){ showMsg('Enter your email and password.', true); return; }
    if(!(await bwAsk(TX('dialog.logging-in-loads-that-account-s')))) return;
    working(true);
    try{ await cloudSignIn(email, password); matchHistoryList = null; working(false); onSuccess('login'); }
    catch(err){ working(false); showMsg(authErrorText(err,'login'), true); }
  });
  const create = document.getElementById(prefix+'CreateBtn');
  if(create) create.addEventListener('click', async ()=>{
    const {email, password} = vals();
    if(!email || password.length<8){ showMsg('Enter an email and a password of 8+ characters.', true); return; }
    working(true);
    try{
      const data = await cloudLinkEmail(email, password);
      working(false);
      if(data && data.user && Array.isArray(data.user.identities) && data.user.identities.length===0){ showMsg(authErrorText({message:'already registered'}), true); return; }
      if(data && !data.session && data.user && !data.user.email_confirmed_at){ showMsg(TX('ui.fix3-confirm-email'), false); return; }
      onSuccess('create');
    }catch(err){ working(false); showMsg(authErrorText(err,'create'), true); }
  });
}
async function maybeRemindSignIn(){
  if(signInReminderShownThisLoad) return;
  try{ if(sessionStorage.getItem('bw_signin_later')) return; }catch(e){}
  if(!tutorialFullyDone()) return;
  try{ if(cloudInitPromise) await cloudInitPromise; }catch(e){}
  if(isSignedIn() || !sbClient || !BW.signIn || !(isHostedOnline() || BW.packed)) return;
  if(!tutorialFullyDone()) return;
  if(typeof matchState!=='undefined' && matchState) return;
  const overlay = document.getElementById('authGateOverlay');
  if(!overlay || !overlay.hidden) return;
  signInReminderShownThisLoad = true;
  try{ sessionStorage.setItem('bw_signin_later', '1'); }catch(e){}
  showSignInBanner();
}
function showSignInBanner(){
  hideSignInBanner();
  const bar = document.createElement('div');
  bar.id = 'signInBanner';
  bar.className = 'signin-banner';
  bar.setAttribute('role', 'region');
  bar.setAttribute('aria-label', 'Sign in reminder');
  bar.innerHTML = `<span class="signin-banner-text">🌰 Sign in to keep your progress safe and play online.</span>
    <span class="signin-banner-actions">
      <button type="button" class="btn small google-btn" id="signInBannerGoogle">🔵 Sign in with Google</button>
      <button type="button" class="btn small ghost" id="signInBannerLater">It's okay</button>
    </span>`;
  document.body.appendChild(bar);
  document.body.classList.add('has-signin-banner'); document.body.style.setProperty('--signin-h', (bar.offsetHeight + 90) + 'px');
  requestAnimationFrame(()=> bar.classList.add('show')); stackSync();
  try{ fxHook('banner', bar); }catch(e){}
  document.getElementById('signInBannerLater').addEventListener('click', ()=>{ try{ sessionStorage.setItem('bw_signin_later', '1'); }catch(e){} hideSignInBanner(); });
  document.getElementById('signInBannerGoogle').addEventListener('click', async ()=>{
    try{ await cloudSignInWithGoogle(); }
    catch(err){ showToast((err && err.message) || TX('toast.google-sign-in-failed-try-again'), 'error'); }
  });
}
function blossomsShown(){ try{ return blossomsOpen() || ((myCurrencies && myCurrencies.blossoms) || 0) > 0; }catch(e){ return false; } }
function staminaAffordable(c){ return !!c && (myCurrencies.dust||0) >= (c.dust||0) && Object.entries(c.mats||{}).every(([id, n])=> ownedCount(id) >= n); }
function nodeEnergyCost(mapOrId, node){
  if(!node || node.kind==='tutorial') return 0;
  const map = typeof mapOrId === 'string' ? CONQUEST_MAPS.find(m=> m.id===mapOrId) : (mapOrId || CONQUEST_MAPS.find(m=> (m.nodes||[]).includes(node)));
  const main = mainConquestMaps(), parent = map && map.sub ? CONQUEST_MAPS.find(m=> m.id===map.parent) : null;
  const idx = Math.max(0, main.indexOf(parent || map));
  const [first, rest] = mapEnergyBase(idx);
  if(/boss/.test(baseKind(node.kind||''))) return rest * 2;
  const real = map ? map.nodes.filter(n=> n.kind!=='tutorial') : [];
  return real[0] && real[0].key === node.key ? first : rest;
}
function lumberDrawNudges(m){
  if(!m || m.over || m.adminTest || m.mode==='sandbox' || !pitchAllowedIn(m) || m.players[1] == null) return;
  const me = m.players[viewerHandPid(m)] || m.players[1], defs = getCardDefs();
  const costly = me.hand.filter(h=> ((defs[h.defId]||{}).cost||0) > (me.lumber||0));
  if(!costly.length) return;
  if(!loadDialogueFlags()[LUMBER_LESSON_FLAG] && !adminModeEnabled){ if(!PITCH_LESSON.every(t=> coachSeen.has(t.id))) return; setDialogueFlag(LUMBER_LESSON_FLAG, true); }
  let n = 0; try{ n = +localStorage.getItem(LUMBER_NUDGE_KEY) || 0; }catch(e){}
  if(n >= 8) return;
  m._lumberNudged = m._lumberNudged || new Set();
  costly.forEach(h=>{ if(m._lumberNudged.has(h.uid)) return; const el = document.querySelector(`#handStrip [data-handuid="${h.uid}"]`); if(!el) return;
    m._lumberNudged.add(h.uid); n++; try{ localStorage.setItem(LUMBER_NUDGE_KEY, String(n)); }catch(e){}
    const tag = document.createElement('span'); tag.className = 'lumber-nudge'; tag.setAttribute('aria-hidden', 'true'); tag.textContent = '🪵 Needs Lumber';
    el.appendChild(tag); setTimeout(()=> tag.remove(), 3600); });
}
function maybeRarityLesson(){
  if(loadDialogueFlags()[RARITY_LESSON_FLAG]) return;
  if(typeof matchState !== 'undefined' && matchState && !matchState.over) return;
  if(typeof currentTab !== 'undefined' && currentTab !== 'codex') return; if(typeof codexSubTab !== 'undefined' && codexSubTab === 'forge') return;
  const d = rarityLessonPick(); if(!d) return;
  setDialogueFlag(RARITY_LESSON_FLAG, true);
  DIALOGUES.lesson_rarity = rarityLessonScript(d);
  try{ playDialogue('lesson_rarity', {force:true}); }catch(e){}
}
function loadLockedReceivedCardIds(){
  try{ const raw = localStorage.getItem('bramblewood_arena_locked_received'); if(raw){ const arr = JSON.parse(raw); if(Array.isArray(arr)) return new Set(arr); } }catch(e){}
  return new Set();
}
function lifetimeDuplicates(id){ return Math.max(myCardDupsLifetime[id]|0, Math.max(0, (myCardCopies[id]||[]).filter(c=> !(c && c.m)).length - 1)); }
function copyFoilRank(c){ let r = 0; try{ r = c && c.foil ? copyRefineRank(c) : 0; }catch(e){ r = c && c.foil ? 1 : 0; } return r + (c && c.shiny ? 0.5 : 0); }
function copyRekey(id, c, u){ const old = c.uid; c.uid = u; if(!old || old === u) return;
  const m = typeof myCardSockets !== 'undefined' && myCardSockets[id]; if(m && m[old] != null && m[u] == null){ m[u] = m[old]; delete m[old]; try{ saveCardSockets(); }catch(e){} }
  try{ const p = typeof deckLooksAll === 'function' && deckLooksAll()['~picks']; if(p && Array.isArray(p[id]) && p[id].includes(old)){ p[id] = p[id].map(x=> x === old ? u : x); saveDeckLooks(); } }catch(e){} }
function cloudApplyCopyLevels(rows, base){
  if(!copyModelOn()) return 0; let changed = 0; const otherTab = typeof copiesOtherTab === 'function' && copiesOtherTab();
  const lv = x=> Math.max(0, Math.min(LIMIT_BREAK_LEVEL, x | 0)), fin = e=> typeof e.f === 'string' && /^[a-z]{2,12}$/.test(e.f) ? e.f : undefined;
  const looks = (c, e)=>{ let up = !c.foil; try{ up = up || copyRefineRank({foil: true, finish: fin(e)}) > copyRefineRank(c); }catch(x){}
    if(e.f && up){ c.foil = true; if(fin(e)) c.finish = fin(e); else delete c.finish; changed++; } if(e.s && !c.shiny){ c.shiny = true; changed++; } };
  const take = (id, c, e)=>{ const l = lv(e.l), i = Math.min(l, lv(e.i)); c.level = l; if(l < copyBaseLevelOf(id)) c.hatch = 1; else delete c.hatch; if(i > 0) c.free = i; else delete c.free; changed++; };
  (rows || []).forEach(r=>{ const id = r && r.card_id; if(!id || id === HERO_ID) return;
    const bm = base ? (base[id] && typeof base[id] === 'object' ? base[id] : {}) : null, list = Array.isArray(r.copies) ? r.copies : null;
    const a = myCardCopies[id] || [], n0 = a.length; if(n0) copyModelSync(id);
    if(!list){ const lvl = lv(r.level); if(n0 && lvl > topCopyLevel(id)){ const c = a[bestCopyIdx(id)]; c.level = lvl; if(lvl > 0) delete c.hatch; changed++; syncBestLevel(id); } return; }
    const S = new Map(); list.forEach(e=>{ if(e && typeof e.u === 'string' && /^[\w-]{1,40}$/.test(e.u) && !S.has(e.u)) S.set(e.u, e); });
    const ours = !list.length || !!(list[0] && list[0].v === 1), add = [];
    a.forEach(c=>{ const e = S.get(c.uid); if(!e) return; const L = copyLevel(id, c), l = lv(e.l), b = bm && c.uid in bm ? lv(bm[c.uid]) : null;
      const cloudWins = b == null || (L !== b && l !== b) ? l > L : (L === b && l !== L); if(cloudWins) take(id, c, e); looks(c, e); });
    const mine = copyOrder(id).map(i=> a[i]).filter(c=> !S.has(c.uid)), theirs = Array.from(S.values()).filter(e=> !a.some(c=> c.uid === e.u));
    if(bm){
      if(ours && !otherTab && S.size < 200) mine.forEach(c=>{ if(c.uid in bm && !(typeof socketGemByUid === 'function' && socketGemByUid(c.uid))){ a.splice(a.indexOf(c), 1); changed++; } });
      theirs.forEach(e=>{ if(!(e.u in bm)) add.push(e); });
    } else {
      const spare = mine.filter(c=> copyIsPlain(c) && !c.m && !copyPaidLevels(id, c)), rest = mine.filter(c=> !spare.includes(c));
      theirs.sort((x, y)=> lv(y.l) - lv(x.l)).forEach(e=>{ const l = lv(e.l), k = spare.findIndex(c=> copyLevel(id, c) <= l);
        if(k >= 0){ const c = spare.splice(k, 1)[0]; copyRekey(id, c, e.u); take(id, c, e); looks(c, e); return; }
        const c = rest.shift() || spare.shift(); if(!c){ add.push(e); return; }
        if(l > copyLevel(id, c)){ copyRekey(id, c, e.u); c.level = l; if(l > 0) delete c.hatch; c.free = Math.max(c.free | 0, l); changed++; } });
    }
    add.forEach(e=>{ const c = {foil: false, uid: e.u}; take(id, c, e); looks(c, e); a.push(c); });
    if(add.length && !n0) myCardCopies[id] = a;
    syncBestLevel(id); });
  if(changed){ saveCardCopies(); try{ invalidateCardDefs(); }catch(e){} }
  return changed;
}
function disenchantSummary(){
  const defs = getCardDefs(); let copies = 0, dust = 0; const per = [];
  Object.keys(myCardCopies).forEach(id=>{ const idx = disenchantableCopies(id); if(!idx.length) return; const d = defs[id]; const each = idx.reduce((t, i)=> t + disenchantValue(d, myCardCopies[id][i]), 0); copies += idx.length; dust += each; per.push({id, n:idx.length, dust:each}); });
  return {copies, dust, per};
}
function limitBreakDupsNeeded(d){ const r = (d && d.rarity) || 'common'; if(LIMIT_BREAK_DUPS[r] != null) return LIMIT_BREAK_DUPS[r]; const as = (RARITY_DEFS.find(x=> x.key===r) || {}).as; return LIMIT_BREAK_DUPS[as] || 10; }
function limitBreakState(defId, uid){
  const d = forgeBaseDef(defId), L = forgeCopyLevel(defId, uid), dups = lifetimeDuplicates(defId), dupsNeed = limitBreakDupsNeeded(d);
  if(!canLimitBreakDef(d)) return {ok:false, why:'none'};
  const base = {dups, dupsNeed};
  if(L >= LIMIT_BREAK_LEVEL) return Object.assign({ok:false, why:'done'}, base);
  if(levelGateNeed(LIMIT_BREAK_LEVEL)) return Object.assign({ok:false, why:'map', need: levelGateNeed(LIMIT_BREAK_LEVEL)}, base);
  if(L < 10) return Object.assign({ok:false, why:'level'}, base);
  if(dups < dupsNeed) return Object.assign({ok:false, why:'dups'}, base);
  const c = limitBreakCost(defId, uid);
  return Object.assign({ok: (myCurrencies.dust||0) >= c.dust && (myCurrencies.gold||0) >= c.gold, why: 'cost', cost: c}, base);
}
function resetForgeProgress(){
  try{ copyModelOn(); }catch(e){}
  const ids = new Set(Object.keys(myCardLevels || {}).concat(Object.keys(myCardCopies || {})));
  let cards = 0, zero = 0;
  ids.forEach(id=>{ if(id === HERO_ID) return;
    const base = cardBaseLevel(copyBaseDef(id)), a = myCardCopies[id] || [], was = getCardLevel(id);
    const L = a.some(c=> c && (c.tut || c.lv0 || c.hatch)) ? 0 : base;
    a.forEach(c=>{ if(!c || typeof c !== 'object') return; c.level = L; delete c.cr; delete c.free; if(L < base) c.hatch = 1; else delete c.hatch; });
    delete myCardLevels[id];
    if(L < base){ hatchlingIds().add(id); zero++; }
    if(was !== L) cards++; });
  Object.keys(myForgeCredit || {}).forEach(k=> delete myForgeCredit[k]);
  Object.keys(myCardPrestige || {}).forEach(k=> delete myCardPrestige[k]);
  saveCardCopies(); saveCardLevels(); saveForgeCredit(); saveCardPrestige(); saveHatchlings();
  try{ invalidateCardDefs(); }catch(e){}
  return {cards, zero};
}
function forgeTier(){
  let t = 0; try{ t = +localStorage.getItem(FORGE_TIER_KEY) || 0; }catch(e){}
  if(!t){
    let hi = 0; try{ Object.keys(myCardCopies||{}).forEach(id=>{ const L = getCardLevel(id)||0; if(L > hi) hi = L; }); }catch(e){}
    t = (FORGE_TIERS.find(x=> x.cap >= Math.min(10, hi)) || FORGE_TIERS[FORGE_TIERS.length-1]).tier;
    try{ localStorage.setItem(FORGE_TIER_KEY, String(t)); }catch(e){}
  }
  return Math.max(1, Math.min(FORGE_TIERS.length, t));
}
function ownedDropCastles(){ try{ return new Set(JSON.parse(localStorage.getItem(CASTLES_OWNED_KEY)||'[]')); }catch(e){ return new Set(); } }
function wireDeckTop(){
  { const st = document.querySelector('#deckHeroBanner [data-deck-stats]'); if(st) st.onclick = ()=>{ deckStatsOn = !deckStatsOn; refreshDeckHeroBanner(); const n = document.querySelector('#deckHeroBanner [data-deck-stats]'); if(n) n.focus({preventScroll: true}); }; }
  document.querySelectorAll('#deckHeroBanner [data-loadout]').forEach(b=> b.addEventListener('click', ()=> openLoadoutPicker(b.dataset.loadout)));
  const nm = document.querySelector('#deckHeroBanner [data-rename-deck]');
  if(nm){ nm.addEventListener('click', ()=> startDeckRename(nm, nm.dataset.renameDeck));
    nm.addEventListener('keydown', e=>{ if((e.key==='Enter' || e.key===' ') && !nm.querySelector('input')){ e.preventDefault(); startDeckRename(nm, nm.dataset.renameDeck); } }); }
}
function characterDescHTML(ch){
  const e = ch.effects||{};
  const bits = [];
  if(e.startGold) bits.push(`Start with +${e.startGold} 🪵`);
  if(e.firstUnitAtkBonus) bits.push(`1st unit played: +${e.firstUnitAtkBonus} ⚔`);
  if(e.unitHpBonus) bits.push(`Every unit played: +${e.unitHpBonus} ❤`);
  if(e.unitAtkBonus) bits.push(TX('ui.eng27-unit-atk-desc', {n: e.unitAtkBonus}));
  if(e.flyerAtkBonus) bits.push(`Flying units played: +${e.flyerAtkBonus} ⚔`);
  if(e.habitatBonus && typeof e.habitatBonus === 'object'){ const hb = e.habitatBonus; bits.push(TX('ui.c18-habitat-desc', {kin: [].concat(hb.kin || []).map(k=> _t(k)).join(' / '), a: hb.atk || 0, h: hb.hp || 0})); }
  if(e.leaderBoon){ const b = e.leaderBoon === true ? {atk:2, hp:3} : e.leaderBoon; bits.push(TX('ui.eng26-leader-boon-desc', {a: b.atk||0, h: b.hp||0})); }
  if(e.castleRegen) bits.push(TX('ui.en8-castle-regen', {n: e.castleRegen}));
  if(e.enemyWaitBonus) bits.push(`The enemy's first 3 units arrive with +${e.enemyWaitBonus} ⏳ Wait`);
  if(e.castleBolt) bits.push(`Each round a ballista bolt hits a random enemy unit for ${e.castleBolt}`);
  if(e.aimedBolt) bits.push(TX('ui.eng23-bolt-desc', {n: e.aimedBolt}));
  if(e.feed){ const f = eng23FeedCfgApp(e.feed); bits.push(TX('ui.eng23-feed-desc', {n: f.repair, a: f.attack, k: f.feeds})); }
  if(e.castleLumberEvery) bits.push(`+${Number(e.castleLumberAmount) > 0 ? Math.round(e.castleLumberAmount) : 1} 🪵 every ${e.castleLumberEvery} rounds`);
  if(e.castleThorns) bits.push(`A unit that hits this bramble takes ${e.castleThorns}`);
  if(e.herbRefinery){ const hb = Object.assign({heal:3, damage:2, lumber:1}, typeof e.herbRefinery === 'object' ? e.herbRefinery : {}); bits.push(TX('ui.eng28-herb-line', {heal: hb.heal, n: hb.damage, lumber: hb.lumber})); }
  if(e.castleSpawn){ const sp = e.castleSpawn, d = getCardDefs()[sp.defId]; bits.push(`${(sp.count||1) > 1 ? (sp.count + '× ') : ''}${d ? d.name : sp.defId} join${(sp.count||1) > 1 ? '' : 's'} you on round ${sp.first||2}${sp.every ? ' and every ' + sp.every + ' rounds after' : ''}`); }
  return bits.length ? bits.join(' · ') : 'No passive — a plain, sturdy baseline.';
}
function brambleCounts(list){
  const o = {}, fx = {}; (list || []).forEach(e=>{ (e.origins || []).forEach(k=>{ o[k] = (o[k] || 0) + 1; }); brambleFxKeys(e).forEach(k=>{ fx[k] = (fx[k] || 0) + 1; }); });
  return {origins: o, fx};
}
function brambleRaidEntries(){
  const out = [], byName = new Map();
  let defs = []; try{ defs = liveRaidDefs(); }catch(e){ defs = []; }
  defs.forEach(def=> (def.parts || []).forEach(p=>{ let br = null; try{ br = raidBrambleOf(def, p.id); }catch(e){ br = null; } if(!br) return;
    let atks = []; try{ atks = (TrenchM.trenchConfig(def, p, null) || {}).attacks || []; }catch(e){ atks = (p.trench && p.trench.attacks) || []; }
    let e = byName.get(br.name);
    if(!e){ e = {ch: {id: 'raid-bramble-' + out.length, name: br.name, icon: br.icon, art: br.art, health: 0, rarity: 'mythic', archetypes: ['Castle'], effects: {}}, origins: ['raid'], owned: false, attacks: [], parts: [], raid: def.name || ''}; byName.set(br.name, e); out.push(e); }
    e.ch.health = Math.max(e.ch.health, Number((p.fight || {}).castleHp) || 0); e.parts.push(p.name || p.id);
    atks.forEach(a=>{ if(!e.attacks.some(x=> x.pattern === a.pattern && x.every === a.every && x.dmg === a.dmg && x.name === a.name)) e.attacks.push(a); }); }));
  return out;
}
function getActiveDeck(){ return myDecks.find(d=>d.id===activeDeckId) || myDecks[0]; }
function saveHero(){ try{ invalidateCardDefs(); }catch(e){} try{ localStorage.setItem(HERO_KEY, JSON.stringify(myHero)); }catch(e){} try{ soonCheckMilestones(); }catch(e){} }
function heroDef(){
  const h = myHero; if(!h) return null;
  const P = HERO_PEOPLES[h.people], L = heroLevelOf(h).level;
  const effects = {};
  Object.values(h.picks).forEach(k=>{
    const sd = heroSkillDef(k); if(!sd) return;
    if(sd.build) Object.assign(effects, sd.build(heroSkillValue(L)));
    else effects[k] = sd.kind==='boolean' ? true : heroSkillValue(L);
  });
  const artDef = CARD_DEFS_BASELINE[P.art] || {};
  return {id:HERO_ID, name: h.name || P.label, icon: P.icon, art: artDef.art || '', hero:true, heroLevel:L,
    attack: P.base.attack + h.alloc.atk, health: P.base.health + h.alloc.hp,
    cost: 1 + (L>=20) + (L>=50) + (L>=80), wait: Math.max(0, 1 - h.alloc.speed),
    rarity: heroRarityForLevel(L), archetypes: P.archetypes.slice(), effects, locked:false,
    flavor: `${P.label} · Level ${L}. Built by your own hand, one battle at a time.`};
}
function saveCardSockets(){ try{ invalidateCardDefs(); }catch(e){} try{ localStorage.setItem(SOCKETS_KEY, JSON.stringify(myCardSockets)); }catch(e){} }
function gemFuseProblem(kind){ if(!MATERIA_KINDS.some(m=> m.id === kind)) return 'no-gem'; if((materiaStore()[kind]||0) < 2) return 'few'; if(!canAffordCost(GEM_FUSE_COST)) return 'short'; return null; }
function socketsNormalize(id){
  const m = myCardSockets[id]; if(!m) return m; const a = myCardCopies[id] || [], have = new Set(a.map(c=> c && c.uid).filter(Boolean));
  let changed = false;
  Object.keys(m).forEach(u=>{ if(!gemValid(m[u])){ delete m[u]; changed = true; } });
  const orphans = Object.keys(m).filter(u=> !have.has(u));
  if(orphans.length && a.length){ const order = copyOrder(id);
    orphans.forEach(u=>{ const i = order.find(k=> a[k] && a[k].uid && !m[a[k].uid]); if(i == null) return; m[a[i].uid] = m[u]; delete m[u]; changed = true; }); }
  if(!Object.keys(m).length){ delete myCardSockets[id]; changed = true; }
  if(changed) saveCardSockets();
  return myCardSockets[id];
}
function socketRemove(id, uid){
  if(socketRemoveProblem(id, uid)) return null;
  const d = getCardDefs()[id], c = socketCopyOf(id, uid), cost = socketCost(d, 'remove'), gems = gemParts(copySocketGem(id, c.uid)), kind = gems.pop();
  if(!socketPay(cost)) return null;
  if(gems.length) myCardSockets[id][c.uid] = gems.join('+'); else delete myCardSockets[id][c.uid]; if(!Object.keys(myCardSockets[id]).length) delete myCardSockets[id]; saveCardSockets();
  if(SOCKET_REMOVE_RETURNS){ const st = materiaStore(); st[kind] = (st[kind]||0) + 1; saveMateria(); }
  invalidateCardDefs();
  return {id, uid: c.uid, kind, cost, returned: SOCKET_REMOVE_RETURNS};
}
function wireDeckListDrop(){
  const listEl = document.getElementById('myDeckList');
  if(!listEl) return;
  listEl.addEventListener('dragover', e=>{ e.preventDefault(); listEl.classList.add('dragover'); });
  listEl.addEventListener('dragleave', ()=> listEl.classList.remove('dragover'));
  listEl.addEventListener('drop', e=>{
    e.preventDefault(); listEl.classList.remove('dragover');
    const defId = e.dataTransfer.getData('text/plain');
    const defs = getCardDefs();
    if(!defId || !defs[defId] || defs[defId].locked) return;
    if(editionCapReached(myDeckCounts, defId, defs) || defId === myLeaderId || (myDeckCounts[defId]||0) >= ownedCopiesOf(defId)){
      denyShake(listEl);
      try{ fxHook('deckFull', listEl); }catch(e){}
      return;
    }
    { const rb = deckRankBlockFor(myDeckCounts, defId, defs, deckLeaderIds());
      if(rb){ denyShake(listEl); floatText(listEl, deckRankLimitText(rb), 'debuff'); try{ fxHook('deckFull', listEl); }catch(e){} return; } }
    myDeckCounts[defId] = (myDeckCounts[defId]||0) + 1;
    saveMyDeck();
    renderMyDeckPanels();
    try{ vis4CapTip(defId, myDeckCounts, '#myDeckList'); }catch(e){}
  });
}
function loadAsyncRun(){ try{ const r = JSON.parse(localStorage.getItem(ASYNC_RUN_KEY)||'null'); return r && typeof r.wins==='number' ? r : null; }catch(e){ return null; } }
function settleAsyncRunAfterMatch(m){
  if(!Ghosts) return;
  const run = loadAsyncRun() || Ghosts.newAsyncRun(Date.now());
  const won = m.winner===1;
  const stage = (m.asyncStage!=null) ? m.asyncStage : run.wins;
  if(won){
    run.wins++;
    saveAsyncGhosts(Ghosts.recordAsyncGhost(loadAsyncGhosts(), {owner: myGhostOwnerId(), name: (myProfile && myProfile.name) || 'You', avatar: loadAvatar(), deck: Object.assign({}, myDeckCounts), leaders: deckLeaderIds(), stage, at: Date.now(), source:'player'}));
    const g = econPay('ghostRun', 'gold', 12 + stage*6), d = econPay('ghostRun', 'dust', 2 + stage);
    grantCurrency('gold', g); grantCurrency('dust', d);
    m.asyncRewardEarned = {gold:g, dust:d};
  } else run.losses++;
  m.asyncRunAfter = {wins: run.wins, losses: run.losses};
  if(Ghosts.asyncRunOver(run)){
    if(run.wins >= Ghosts.ASYNC.MAX_WINS){ const bg = econPay('ghostRun', 'gold', 150), bmt = econPay('ghostRun', 'metal', 2); grantCurrency('gold', bg); grantCurrency('metal', bmt); m.asyncRewardEarned = Object.assign({gold:0, dust:0}, m.asyncRewardEarned); m.asyncRewardEarned.gold += bg; m.asyncRewardEarned.metal = bmt; }
    m.asyncRunComplete = true;
    saveAsyncRun(null);
  } else saveAsyncRun(run);
}
function expeditionLateDraw(){ try{ if(expeditionOpen() && !matchState){ if(currentTab === 'home') renderHome(); else if(currentTab === 'play') renderPlay(); } }catch(e){} }
function dialogueDock(){
  let dock = document.getElementById('dialogueDock');
  if(!dock){
    dock = document.createElement('div'); dock.id = 'dialogueDock'; dock.className = 'dialogue-dock'; dock.setAttribute('aria-live','polite');
    dock.innerHTML = `<button type="button" class="dlg-hide" title="Hide the conversation" aria-label="Hide the conversation">▾</button><button type="button" class="dlg-chip" title="Show the conversation" aria-label="Show the conversation">💬<b></b></button><div class="dlg-lines" id="dialogueLines"></div>`;
    document.body.appendChild(dock);
    let idleTimer = 0;
    const wake = ()=>{ dock.classList.remove('is-idle'); clearTimeout(idleTimer); idleTimer = setTimeout(()=> dock.classList.add('is-idle'), 20000); };
    dock._wake = wake; wake();
    const setCollapsed = on=>{ dialogueDockCollapsed = on; dock.classList.toggle('is-collapsed', on); if(!on) dock.querySelector('.dlg-chip b').textContent = ''; wake(); };
    dock._setCollapsed = setCollapsed;
    dock.querySelector('.dlg-hide').onclick = ()=> setCollapsed(true);
    dock.querySelector('.dlg-chip').onclick = ()=> setCollapsed(false);
    dock.classList.toggle('is-collapsed', dialogueDockCollapsed);
    const lines = dock.querySelector('.dlg-lines');
    new MutationObserver(muts=>{
      stackLater();
      dock.classList.toggle('has-lines', lines.children.length > 0);
      const max = dialogueMaxLines(); while(lines.children.length > max) lines.firstElementChild.remove();
      const chipB = dock.querySelector('.dlg-chip b');
      if(!lines.children.length) chipB.textContent = '';
      if(muts.some(mu=> mu.addedNodes.length)) wake();
      dock.classList.toggle('has-question', !!lines.querySelector('.dlg-to-you'));
    }).observe(lines, {childList:true, subtree:true, attributes:true, attributeFilter:['class']});
    let peekTimer = 0;
    const overLine = (x, y)=> [...lines.children].some(el=>{ const r = el.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; });
    const peek = (on, ms)=>{ clearTimeout(peekTimer); dock.classList.toggle('is-peek', on); if(on && ms) peekTimer = setTimeout(()=> dock.classList.remove('is-peek'), ms); };
    document.addEventListener('pointermove', e=>{ if(e.pointerType !== 'mouse' || !lines.children.length) return; const t = e.target; if(t && t.closest && t.closest('.dlg-reply, .dlg-hide, .dlg-chip')) return peek(false); peek(overLine(e.clientX, e.clientY)); }, {passive:true});
    document.addEventListener('pointerdown', e=>{ if(e.pointerType === 'mouse' || !lines.children.length) return; const t = e.target; if(t && t.closest && t.closest('.dlg-reply, .dlg-hide, .dlg-chip')) return; if(overLine(e.clientX, e.clientY)) peek(true, 2500); }, {passive:true, capture:true});
    let dragTimer = 0;
    const endDrag = ()=>{ clearTimeout(dragTimer); dock.classList.remove('is-dragging'); };
    document.addEventListener('dragstart', ()=>{ dock.classList.add('is-dragging'); clearTimeout(dragTimer); dragTimer = setTimeout(endDrag, 8000); }, true);
    ['dragend','drop','pointerup','pointerdown','touchend','mouseup'].forEach(ev=> document.addEventListener(ev, endDrag, true));
    document.addEventListener('mouseleave', ()=> peek(false));
    window.addEventListener('blur', ()=>{ peek(false); endDrag(); });
    dock.addEventListener('pointerdown', wake, true);
    document.addEventListener('click', e=>{ if(!lines.children.length || dock.classList.contains('is-collapsed')) return; const t = e.target; if(t && t.closest && t.closest('.dlg-reply, .dlg-hide, .dlg-chip')) return; if(!overLine(e.clientX, e.clientY)) return; if(window.StoryUI && StoryUI.complete()) return; if(dialogueAdvance) dialogueAdvance(true); }, true);
  }
  return dock.querySelector('.dlg-lines');
}
function speakerPortraitHTML(sp){
  if(sp.art) return `<img class="dlg-portrait" src="${sp.art}" alt="">`;
  const d = sp.card && getCardDefs()[sp.card];
  return d && d.art ? `<img class="dlg-portrait" src="${d.art}" alt="">` : `<span class="dlg-portrait dlg-portrait-ico">${sp.icon||'💬'}</span>`;
}
function afkLineFor(who){ let h = 0; String(who||'').split('').forEach(ch=> h = (h*31 + ch.charCodeAt(0)) >>> 0); return AFK_LINES[h % AFK_LINES.length]; }
function dialogueScript(id){
  const base = DIALOGUES[id]; if(!base) return null; const ed = dialogueEdits[id]; if(!ed) return base;
  return Object.assign({}, base, {lines: base.lines.map((l, i)=>{ const e = ed[i]; if(!e) return l; const o = Object.assign({}, l); if(e.text != null) o.text = e.text; if(e.who) o.who = e.who;
    if(e.options && Array.isArray(o.options)) o.options = o.options.map((op, k)=> e.options[k] != null ? Object.assign({}, op, {label: e.options[k]}) : op); return o; })});
}
function storyBossPrefetch(mapId, node){ try{ if(storyBossPending(mapId, node) && window.StoryUI && StoryUI.prefetch){ const id = storyFightScriptId(mapId, node), s = id && dialogueScript(id); if(s) StoryUI.prefetch(storyStageLines(storyStageRun(s))); } }catch(e){} }
function storyGuideEnder(map, node){
  try{ const e = node && mapEnderNodeOf(map.id); if(!e || e.key !== node.key || s1lRun || !loadTutorialDone()) return; if(s1lEnderDone(map) || storyTwoHere(map.id)) return;
    const fl = loadDialogueFlags(), rows = S1L.filter(r=> r[2] === 'end' && s1lAt(r, map) && !fl['s1l:' + r[0]]); if(rows.length) s1lPlay(map, rows); }catch(err){}
}
function storyBaronDue(round, every){ return round >= 2 && (round + 1) % every === 0; }
function storyTwoShelf(body){ if(Object.keys(loadDialogueFlags()).some(k=> /^s2:\d/.test(k))) ensureGroup('story2').then(()=> BramblewoodStory2.shelf(body)).catch(()=>{}); }
function activateSpot(spot, gifts){
  if(spot.needs && !featureUnlocked(spot.needs)) return;
  const first = !featureUnlocked(spot.key);
  if(first){ unlockFeature(spot.key); try{ if(SoundKit.unlock) SoundKit.unlock(); }catch(e){}
    if(spot.key === 'deck') setTimeout(()=>{ try{ const n = releaseHeldPacks(); if(n) fxHook('heldPacks', n); }catch(e){} }, 1200);
    pzCall('waySpot', spot, gifts); return; }
  spot.go();
}
function decorAfter(mapId, key, fallback){
  const o = (mapLayoutOf(mapId)||{})[key];
  return (o && Object.prototype.hasOwnProperty.call(o, 'after')) ? (o.after || null) : ((Array.isArray(fallback) ? fallback.length : fallback) ? fallback : null);
}
function firstFightKey(map){ const n = map && map.nodes.find(x=> x.kind!=='tutorial'); return n ? n.key : null; }
function npcDialogueActive(){ try{ if(tutorialLessonOn()) return false; for(const id of dialoguesPending){ if(!EN5_LESSON_DIALOGUE.test(String(id))) return true; } return false; }catch(e){ return false; } }
function lockedTileTap(el, label){
  if(!el) return;
  try{ SoundKit.dullTap(); }catch(e){}
  el.classList.remove('tile-dull-shake'); void el.offsetWidth; el.classList.add('tile-dull-shake'); setTimeout(()=> el.classList.remove('tile-dull-shake'), 420);
  if(label){ el.querySelectorAll('.map-lock-label').forEach(x=> x.remove()); const l = document.createElement('span'); l.className = 'map-lock-label'; l.textContent = label; l.setAttribute('role', 'status'); el.appendChild(l); setTimeout(()=> l.remove(), 1700); }
}
function mapLandmarksOffStops(cv){
  if(!cv.classList.contains('trail-b1')) return; const C = cv.getBoundingClientRect(), k = e=> [e].concat([...e.querySelectorAll('.map-node-tag, .msc-name, .map-spot-name')]).map(x=> x.getBoundingClientRect()), one = e=>{ const r = k(e), m = (f, p)=> f(...r.map(x=> x[p])); return [{left: m(Math.min, 'left') - 2, right: m(Math.max, 'right') + 2, top: m(Math.min, 'top') - 2, bottom: m(Math.max, 'bottom') + 2}]; };
  const taken = [...cv.querySelectorAll('.map-node, .map-fog-tag')].filter(e=> e.offsetParent).flatMap(k);
  [...cv.querySelectorAll('.map-subcave, .map-spot:not(.ui6-map-hidden):not(.pz-stop)'), ...cv.querySelectorAll('.map-curio, .map-well, #mapCave, .map-courier, .map-wanderer')]  .forEach(e=>{
    const mine = one(e), hit = (dx, dy)=> mine.some(a=> a.left + dx < C.left || a.right + dx > C.right || a.bottom + dy > C.bottom || taken.some(b=> a.left + dx < b.right && a.right + dx > b.left && a.top + dy < b.bottom && a.bottom + dy > b.top));
    if(!hit(0, 0)){ taken.push(...mine); return; } const x0 = parseFloat(e.style.left) || 0, y0 = parseFloat(e.style.top) || 0, at = [];
    for(let y = 8; y <= 92; y += 7) for(let x = 8; x <= 92; x += 7) at.push({x, y, dx: (x - x0) * C.width / 100, dy: (y - y0) * C.height / 100});
    const to = at.sort((a, b)=> Math.hypot(a.dx, a.dy) - Math.hypot(b.dx, b.dy)).find(p=> !hit(p.dx, p.dy)); if(!to) return;
    e.style.left = to.x + '%'; e.style.top = to.y + '%'; taken.push(...one(e)); const ln = e.dataset.lkey && cv.querySelector(`.map-spot-links line[data-b="${CSS.escape(e.dataset.lkey)}"]`); if(ln){ ln.setAttribute('x2', to.x); ln.setAttribute('y2', to.y); } });
}
function rel2MurgleOpen(){ try{ const mm = CONQUEST_MAPS.find(m=> m.id === 'mm'); return !!(mm && !dungeonHiddenFromPlayer(mm) && isMapUnlocked(mm, loadConquestProgress())); }catch(e){ return false; } }
function isCaveSubMap(map){ return !!(map && (map.cave || CAVE_SUBMAPS.has(map.id))); }
function fix3QuietTip(el, icon, name, flag){ try{ if(flag) setDialogueFlag(flag, true); }catch(e){} if(el) el.classList.remove('is-new'); try{ fadeNewBang(el); }catch(e){}
  showSpeechBubble(el, `${icon || ''} ${name || ''}`.trim(), 'fix3-quiet-tip', {hold: 2.2}); }
function wandererDealCost(p){ return {gold: Math.round((p.cost.gold||0)*(1 - WANDERER_DISCOUNT)), gems: Math.round((p.cost.gems||0)*(1 - WANDERER_DISCOUNT))}; }
function nodePatchFor(mapId, key){ const e = nodeEdits[mapId] = nodeEdits[mapId] || {}; e.patches = e.patches || {}; e._localAt = Date.now(); return e; }
function nodeCastleId(node){
  if(!node) return null; if(node.characterId) return node.characterId;
  const m = mapOfNode(node); if(!m) return null;
  if(!m.sub && m.id === 'm1') return null;
  const id = (m.sub && MAP_CASTLE[m.id]) || MAP_CASTLE[m.sub ? m.parent : m.id];
  return id && CHARACTER_DEFS[id] ? id : null;
}
function brambleChar(ch){ return ch && Number(ch.health) > 0 ? Object.assign({}, ch, {health: brambleHp(ch.health)}) : ch; }
function applySkirmishSetup(players, node){
  const sc = skirmishCastle(node);
  players[2].hq.shield = sc.shield; players[2].hq.maxShield = sc.shield; players[2].hq.shieldLayers = sc.layers;
  const defs = getCardDefs();
  const leaders = skirmishLeadersOf(node).map(id=> (matchLeaderGrantMap && matchLeaderGrantMap[id]) || id).filter(id=> defs[id]);
  if(leaders.length) players[2].reserveLeaders = leaders.slice();
  if(node && baseKind(node.kind || '') === 'elite' && node.kind !== 'dungeon') players[2].openingExtra = node.kind === 'miniboss' ? 2 : 1;
}
function skirmishTargetWinRate(mapId, node){
  const rc = roadCurveTarget(mapId, node); if(rc) return rc.t;
  const bk = baseKind(node.kind); if(bk==='elite') return .45; if(bk==='boss' || bk==='finalboss') return .35; if(bk==='raidboss') return .2;
  const map = CONQUEST_MAPS.find(m=> m.id===mapId), sk = map ? map.nodes.filter(n=> n.kind==='skirmish') : [];
  const i = Math.max(0, sk.findIndex(n=> n.key===node.key));
  return .85 - .25 * (i / Math.max(1, sk.length - 1));
}
function terrainOfMatch(m){ try{ const r = m && m.engine && m.conquestNode ? fightRules(m.conquestNode.mapId, findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId).node) : (m && m.engine && m.arenaRuleset && m.arenaRuleset.rules) || null;   return r && r.terrain ? {t: r.terrain, rules: r} : (r && Number(r.eruption) > 0 && !volcanoRulesOn(r) ? {t: null, rules: r} : null);   }catch(e){ return null; } }
function scorchedGroundText(){ return TX('ui.fx-scorched'); }
function boonText(id){ return TX('ui.df3-' + id); }
function boonCountLine(st){ return st ? TX(st.on ? 'ui.df3-on' : 'ui.df3-off', {have: st.have, total: st.total, need: st.need}) : ''; }
function boonCountOfMatch(m){ try{ return m && m.engine && m.engine.boonState ? m.engine.boonState(m.players) : null; }catch(e){ return null; } }
function boonShortText(id){ return TX('ui.pl1-boon-' + id) + ' ' + TX('ui.pl1-boon-theirs', {theme: boonTheme(id)}); }
function boonRowWithCount(row, st){ if(!row || !st) return row; row.short = row.selfish ? boonTheme(row.selfish)     : boonCountLine(st); row.boonOn = !!st.on; return row; }
function bwDataInit(name, key){ const f = typeof __BW_DATA !== 'undefined' ? __BW_DATA[name] : null; if(f) BW_DATA_LOADED[name] = true; return Object.assign({}, (key ? f && f[key] : f) || {}); }
function bwAdminTables(){ return {CARD_POWER, MAP_REVIEW, UI38_PROS, CLAUDE_NEW, PACK_PLAN, PACKSET_SUG, MAP_PICKS_BASE, MAP_SWAPS, UI44_SIDE, POOL_CARD_DEFS, BAL24_PRO_MARKS, REF6_LABELS, MAP_INTRO_SUGG, UI35_CODEX, SKILL_CLASSES, CARRY1_PICKS}; }
function bwFx(){
  return bwFxP || (bwFxP = ['fx-a', 'fx-b', 'fx-c', 'fx-d', 'fx-e', 'fx-f', 'fx-g', 'fx-h', 'boardfx'].reduce((p, k)=> p.then(()=> ensureGroup(k)), typeof bwLateAll === 'function' ? bwLateAll() : Promise.resolve()).then(()=>{
    if(!BW_GROUP_URLS['fx-a']) return;
    [fx9PatchFx, en2PatchInFlight, vis4PatchShieldFx, ui23InstallSkyFx, ui4PatchCastleShieldFx, installFxStylePicks, en3PatchGuardPull, res3InstallRankFlight, fix3WrapSproutPop].forEach(f=>{ try{ f(); }catch(e){} });
    try{ const cv = document.getElementById('conquestCanvas'), map = CONQUEST_MAPS.find(m=> m.id === conquestSelectedMap); if(currentTab === 'play' && playSubTab === 'conquest' && !matchState && cv && cv.offsetParent && map) fxHook('mapShown', conquestShaderHost(), map, cv, loadConquestProgress()); }catch(e){}
  }).catch(()=>{ setTimeout(()=>{ bwFxP = null; }, 30000); }));
}
function refMultiMapNo(mapId, node, r){ const m = mapOfNode(node) || CONQUEST_MAPS.find(x=> x.id === mapId) || null; if(m && m.sub && !m.tower){ const u = mapUnlockNumberOf(m.id); if(u != null) return u; } return r.mapNo; }
function artReviewBadgeHTML(d){
  const r = (typeof adminModeEnabled !== 'undefined' && adminModeEnabled) ? artReviewOf(d) : null; if(!r) return '';
  return `<div class="ed-art-badge" title="${escapeAttr(TX('ui.ed-art-rejected-tip', {reason: r.reason || '-'}))}" aria-label="${escapeAttr(TX('ui.ed-art-rejected'))}">🚫</div>`;
}
function edRealNode(node){ if(!node) return node; try{ if(mapOfNode(node)) return node; }catch(e){} try{ return CONQUEST_MAPS.flatMap(m=> m.nodes || []).find(n=> n.key === node.key) || node; }catch(e){ return node; } }
function resolvedMatchIds(){ try{ const a = JSON.parse(localStorage.getItem(RESOLVED_MATCH_KEY) || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } }
function lockResultButtonsUntilRecorded(m){
  if(matchRewardSettled(m)) return;
  const btns = [...document.querySelectorAll('.winloss-card .winloss-actions button, .winloss-card .wl-corner-btn')]; if(!btns.length) return;
  btns.forEach(b=>{ if(b.dataset.edLocked) return; b.dataset.edLocked = '1'; b.disabled = true; b.setAttribute('aria-busy', 'true'); });
  const card = document.querySelector('.winloss-card'); if(card && !card.querySelector('.ed-saving')) card.querySelector('.winloss-actions') && card.querySelector('.winloss-actions').insertAdjacentHTML('beforebegin', `<p class="ed-saving" role="status">${escapeHtml(TX('results.ed-saving'))}</p>`);
  const guard = e=>{ const t = e.target && e.target.closest && e.target.closest('[data-ed-locked]'); if(t){ e.stopImmediatePropagation(); e.preventDefault(); } };
  if(card) card.addEventListener('click', guard, true);
  const t0 = Date.now(), tick = ()=>{ if(matchState !== m){ if(card) card.removeEventListener('click', guard, true); return; }
    if(matchRewardSettled(m) || Date.now() - t0 > 15000){ btns.forEach(b=>{ if(!b.isConnected) return; b.disabled = false; b.removeAttribute('aria-busy'); delete b.dataset.edLocked; }); if(card) card.removeEventListener('click', guard, true); const s = document.querySelector('.winloss-card .ed-saving'); if(s) s.remove(); try{ refreshEnergyButtons(); }catch(e){} return; }
    btns.forEach(b=>{ if(b.isConnected && b.dataset.edLocked) b.disabled = true; });
    setTimeout(tick, 150); };
  setTimeout(tick, 150);
}
function mapPoolTiers(mapId){
  const sc = mapPoolScope(mapId), out = (sc.sub && !MP_PARENT_POOL_SUBS.has(mapId)) ? [] : [{key: 'cards', ids: sc.ent.cards, label: TX('ui.mp-t-map')}];
  if(sc.sub){ const sm = mpMapById(mapId); out.push({key: 'sub:' + mapId, sub: mapId, ids: sc.ent.submaps[mapId] || [], label: TX('ui.mp-t-submap', {name: sm ? sm.name : mapId})}); }
  out.push({key: 'special', ids: sc.ent.special, label: TX('ui.mp-t-special')});
  return out;
}
function pl2HasMapMoments(mapId){ return pl2LoadMoments().some(x=> x.map === mapId); }
function nextNoticeMs(){ const n = new Date(), h = n.getHours(); const nh = DAILY_QUEST_SLOTS.find(x=> x > h); if(nh == null) return null; const t = new Date(n.getFullYear(), n.getMonth(), n.getDate(), nh); return t - n; }
function questRewardFlight(fromRect, res){
  if(!res) return;
  const items = Object.entries(res.reward||{}).map(([k, v])=> ({glyph: (CURRENCY_META[k]||{}).glyph || '🎁', text: `+${v}`, label: (CURRENCY_META[k]||{label:k}).label}));
  if(res.xp) items.push({glyph:'⭐', text:`+${res.xp}`, label:'XP'});
  const live = document.createElement('div'); live.className = 'sr-only'; live.setAttribute('role', 'status'); live.textContent = `${res.title} ${items.map(i=> i.text + ' ' + i.label).join(', ')}`; document.body.appendChild(live); setTimeout(()=> live.remove(), 4000);
  try{ SoundKit.rewardClaim(); }catch(e){}
  const cx = fromRect.left + fromRect.width/2, cy = fromRect.top + fromRect.height/2;
  try{ if(window.starFallVfx){ const o = document.createElement('div'); o.style.cssText = `position:fixed; left:${fromRect.left}px; top:${fromRect.top}px; width:${fromRect.width}px; height:${fromRect.height}px; pointer-events:none`; document.body.appendChild(o); starFallVfx.celebrate(o, 5); setTimeout(()=> o.remove(), 2500); } }catch(e){}
  const rib = document.createElement('div'); rib.className = 'qf-ribbon'; rib.textContent = '🏆 ' + res.title; rib.style.left = cx + 'px'; rib.style.top = (cy - 30) + 'px'; document.body.appendChild(rib);
  setTimeout(()=> rib.remove(), 1900);
  rewardRush(fromRect, res.reward || {}, {xp: res.xp});
}
function questNoteFall(g){
  if(!g || !g.animate){ if(g) g.remove(); return null; }
  const h = g.offsetHeight || 160, side = Math.random() < .5 ? -1 : 1;
  g.classList.add('qn-falling'); g.style.transformOrigin = '50% 4%';
  const a = g.animate([
    {transform:'translate(0, 0) rotate(0deg)', opacity:1, offset:0},
    {transform:`translate(${side*4}px, 2px) rotate(${side*7}deg)`, opacity:1, offset:.18},
    {transform:`translate(${side*-3}px, ${h*.12}px) rotate(${side*-5}deg)`, opacity:1, offset:.34},
    {transform:`translate(${side*26}px, ${h*1.5}px) rotate(${side*24}deg)`, opacity:0, offset:1},
  ], {duration: ECON3_NOTE_FALL_MS, easing:'cubic-bezier(.45,0,.75,.4)', fill:'forwards'});
  const done = ()=>{ try{ g.remove(); }catch(e){} };
  a.onfinish = done; a.oncancel = done;
  const t0 = Date.now(), iv = setInterval(()=>{ if(!g.isConnected){ clearInterval(iv); return; } const st = a.playState;
    if(st === 'finished' || st === 'idle' || (st !== 'paused' && Date.now() - t0 > ECON3_NOTE_FALL_MS + 600)){ clearInterval(iv); done(); } }, 250);
  try{ SoundKit.pageTurn && SoundKit.pageTurn(); }catch(e){}
  return a;
}
function abDeckSummaryHTML(run){
  const ids = Object.keys(run.deck||{}), bench = Object.keys(run.bench||{});
  if(!ids.length && !bench.length) return '';
  return `<div class="ab-deck"><div class="ab-deck-h">Deck · ${AutoB.deckTotal(run.deck)} / ${AutoB.AB.DECK_SIZE} cards <span class="ab-note">+ 2 leaders</span></div>
    <div class="ab-deck-grid">${ids.map(id=> abCardChip(run, id, run.deck[id], 'deck')).join('')}</div>
    <div class="ab-deck-h ab-bench-h">Bench · ${AutoB.deckTotal(run.bench||{})} / ${AutoB.AB.BENCH_SIZE} <span class="ab-note">stored cards don't fight — swap them in between fights</span></div>
    <div class="ab-deck-grid ab-bench">${bench.length ? bench.map(id=> abCardChip(run, id, run.bench[id], 'bench')).join('') : '<div class="ab-note">Empty — duplicates land here when your deck is full.</div>'}</div></div>`;
}
function wireAbDeckMoves(body, run){
  body.querySelectorAll('[data-move-bench]').forEach(b=> b.onclick = ()=>{ AutoB.moveToBench(run, b.dataset.moveBench); saveAbRun(run); renderAutobattleSubTab(body); });
  body.querySelectorAll('[data-move-deck]').forEach(b=> b.onclick = ()=>{ if(!AutoB.moveToDeck(run, b.dataset.moveDeck, getCardDefs())){ const df = getCardDefs(), rb = deckRankBlockFor(Object.assign({}, run.deck), AutoB.baseId(b.dataset.moveDeck), df, [run.leader, run.subLeader].filter(Boolean)); if(rb) showToast(deckRankLimitText(rb), 'warn'); } saveAbRun(run); renderAutobattleSubTab(body); });
}
function abFight(body, run){
  const pool = abPool(run.wins);
  const faced = run.history.map(h=> h.oppOwner).filter(Boolean);
  const opp = AutoB.pickOpponent(pool, AutoB.hashStr(run.id + ':' + run.fights), faced);
  const mySnap = AutoB.snapshotOf(run, myGhostOwnerId(), (myProfile && myProfile.name) || 'You', loadAvatar(), Date.now());
  try{ localStorage.setItem(AB_GHOSTS_KEY, JSON.stringify(AutoB.recordGhost(loadAbGhosts(), mySnap))); }catch(e){}
  livePushGhost('autobattle', run.wins, {castle: mySnap.castle, leader: mySnap.leader, subLeader: mySnap.subLeader, deck: mySnap.deck, patches: mySnap.patches, bench: mySnap.bench||{}});
  const res = AutoB.simulateFight({makeSimEngine, boardSignature, noActionsLeft}, getCardDefs(), CHARACTER_DEFS, run, opp, AutoB.hashStr(run.id + ':fight:' + run.fights));
  const hpBefore = run.hp;
  AutoB.afterFight(run, res, opp.name);
  run.history[run.history.length-1].oppOwner = opp.owner;
  if(res.winner===1){ bumpQuestCounter('wins', 1); awardXp(3); } else awardXp(1);
  { const st = loadLifetimeStats(); if((st.abBestWins||0) < run.wins){ st.abBestWins = run.wins; try{ localStorage.setItem(STATS_KEY, JSON.stringify(st)); }catch(e){} } }
  bumpQuestCounter('unitsDefeated', res.events.filter(e=> e.type==='death' && e.side==='B').length);
  { const st = res.stats, evs = res.events; cardStatsLater(()=> addCardStats(tallyCardStats('A', st, [evs]))); }
  abLastFight = {res, opp, hpBefore};
  recordRecentOpponent({name: opp.name, mode:'autobattle', deck: Object.fromEntries(Object.entries(opp.deck||{}).map(([k,v])=> [AutoB.baseId(k), v])), result: res.winner===1 ? 'win' : (res.winner===2 ? 'loss' : 'draw')});
  run.phase = 'result';
  saveAbRun(run);
  renderAutobattleSubTab(body);
}
function myPvpDeckLevel(){ return deckPowerLevel(myDeckCounts, myLeaderId) || 1; }
function pickPvpStranger(seed, std){
  let recent = []; try{ recent = JSON.parse(localStorage.getItem(PVP_RECENT_KEY)||'[]'); }catch(e){}
  const lvl = std ? (deckPowerLevel(std, null) || 1) : myPvpDeckLevel();
  const res = Ghosts.matchPvp({rating: rankPoolRating()  , deckLevel: lvl}, pvpCandidates(std ? true : false), seed, recent);
  if(res.opponent){ recent = [res.opponent.owner].concat(recent.filter(o=> o!==res.opponent.owner)).slice(0, 5); try{ localStorage.setItem(PVP_RECENT_KEY, JSON.stringify(recent)); }catch(e){} }
  return res;
}
function saveAndExitAsyncMatch(){ if(matchResultPending(matchState)){ showToast(TX('toast.ed-result-saving')); return; } if(matchState && matchState.resultDecided && !matchState.over){ endMatch(); return; }   SoundKit.stopAll(); saveAsyncMatchState(); matchState = null; renderPlay(); }
function arenaStateHTML(kind){
  if(kind === 'loading') return `<section class="ar3-panel ar3-state is-loading" role="status" aria-live="polite"><div class="ar3-skel" aria-hidden="true"><span></span><span></span></div><div class="ar3-skel-cards" aria-hidden="true"><i></i><i></i><i></i></div><p class="ar3-state-msg">${escapeHtml(TX('ui.ar-loading'))}</p></section>`;
  return `<section class="ar3-panel ar3-state is-error" role="alert"><span class="ar3-state-ico" aria-hidden="true">🏟️</span><h3>${escapeHtml(TX('ui.ar-error'))}</h3><p class="panel-sub">${escapeHtml(TX('ui.ar-error-hint'))}</p><button type="button" class="btn primary" id="arenaRetryBtn">↻ ${escapeHtml(TX('ui.stomp-retry'))}</button></section>`;
}
function arenaFieldShowcaseHTML(rs){
  const rows = arenaAllRows(rs);
  if(!rows.length) return `<p class="ar3-classic">${escapeHtml(TX('ui.ar-classic'))}</p>`;
  return rows.map((row, i)=>{
    const artKey = row.art || fieldArtKeyOfRow(row, (rs && rs.rules) || {});
    const def = {id:'__fieldcond', name: row.name.replace(/ · .*$/, ''), icon: row.icon, art: fieldArtOf(artKey), rarity:'common', field:{label:'🌿 <span class="fl-w">Environment</span>', title: row.text}};
    const card = matchFieldTileHTML(def, `field-cond env-card biome-${fieldEnvBiome(String(row.key).replace(/^field:/, ''))}`, `aria-hidden="true" style="--i:${i}"`, `<div class="env-line">${escapeHtml(row.short || '')}</div><div class="env-ribbon" aria-hidden="true">Environment</div>`);
    return `<div class="ar3-field" tabindex="0" role="button" aria-expanded="false" data-ar3-field aria-label="${escapeAttr(row.name + ': ' + row.text)}" style="--i:${i}">
      ${card}
      <span class="ar3-tip" role="tooltip"><b>${row.icon} ${escapeHtml(row.name)}</b><span class="ar3-tip-t">${keywordizeHTML(escapeHtml(row.text))}</span></span></div>`;
  }).join('');
}
function applyNodeEdits(){
  try{ const p1 = nodeEdits.m1 && nodeEdits.m1.patches; if(p1 && (p1.tutorial || p1.tutorial2)){ const t = nodeEdits.mtut = nodeEdits.mtut || {}; t.patches = t.patches || {}; ['tutorial','tutorial2'].forEach(k=>{ if(p1[k] && !t.patches[k]) t.patches[k] = p1[k]; delete p1[k]; }); } }catch(e){}
  CONQUEST_MAPS.forEach((map, mi)=>{
    const bmap = c13IsAdminMap(map) ? C13_ADMIN_BASE.find(x=> x.id === map.id) : CONQUEST_MAPS_BASELINE[mi];
    const base = !bmap ? [] : bmap === CONQUEST_MAPS_BASELINE[mi] ? bmap.nodes : JSON.parse(JSON.stringify(bmap.nodes));
    const ed = nodeEdits[map.id] || {};
    const nodes = base.slice(); JSON.parse(JSON.stringify(ed.added||[])).forEach(a=>{ const b = a && nodes.find(n=> n.key === a.key); if(b) Object.assign(b, a); else nodes.push(a); });
    nodes.forEach(n=>{ const p = (ed.patches||{})[n.key]; if(p) Object.assign(n, stripRuntimeNodeFields(JSON.parse(JSON.stringify(p)))); });
    map.nodes.length = 0; nodes.forEach(n=> map.nodes.push(n));
    if(c13IsAdminMap(map)) c13ApplyTexts(map);
  });
  try{ applyRoadKinds(); }catch(e){}
  try{ applyAmbushNode(); }catch(e){}
  try{ refreshHiddenSkirmishes(); }catch(e){}
  try{ applyJumperSkirmishes(); }catch(e){}
}
function cleanSecretPatch(p){
  if(!p || typeof p !== 'object') return {};
  const c = stripRuntimeNodeFields(JSON.parse(JSON.stringify(p))), legacy = SECRET_RUNTIME_FIELDS.some(k=> k in c);
  SECRET_RUNTIME_FIELDS.forEach(k=>{ delete c[k]; });
  if(legacy && Array.isArray(c.requires) && !c.requires.length) delete c.requires;
  return c;
}
function applyRoadKinds(){
  const mains = CONQUEST_MAPS.filter(m=> !m.sub);
  mains.forEach((m, i)=>{ if(m.endless) return;   const nodes = (m.nodes||[]).filter(n=> n.ender || (n.kind !== 'tutorial' && !/raidboss|worldboss|megaraid|dungeon/.test(n.kind||''))); if(!nodes.length) return;
    const old = nodes.find(n=> n.ender) || nodes.slice().reverse().find(n=> /^(boss|finalboss|subboss)$/.test(n.kind||'')) || nodes[nodes.length - 1];
    (m.nodes||[]).forEach(n=>{ if(n.ender && n !== old) delete n.ender; if(n.preEnder && n !== old) delete n.preEnder; });
    old.ender = true; old.kind = roadEnderKind(i);
    if(i >= 50 && i % 10 === 0){ const before = nodes.filter(n=> n !== old).pop(); if(before){ before.preEnder = true; before.kind = 'boss'; } } });
}
function isMapUnlocked(map, progress){
  if(map.reserved) return false;
  if(!map.sub && map.preview && !(typeof adminModeEnabled !== 'undefined' && adminModeEnabled)) return false;
  if((progress.keepOpen || []).includes(map.id)) return true;
  if(map.sub){
    if(map.nodes.some(n=> progress.completed.includes(conquestNodeId(map.id, n.key)))) return true;
    const parent = CONQUEST_MAPS.find(m=> m.id===((map.entry && map.entry.host) || map.parent));
    if(!parent || !isMapUnlocked(parent, progress)) return false;
    if(map.entry && map.entry.quest && !loadDialogueFlags()['quest_done:' + map.entry.quest]) return false;
    if(map.entry && map.entry.afterMapCleared && !conquestMapCleared(map.entry.afterMapCleared)) return false;
    if(map.entry && map.entry.afterDays && map.entry.after){ const t = (progress.clearedAt||{})[conquestNodeId(parent.id, map.entry.after)]; if(t && Date.now() - t < map.entry.afterDays * 86400000) return false; }
    return !(map.entry && map.entry.after) || progress.completed.includes(conquestNodeId(parent.id, map.entry.after));
  }
  if(!map.unlockAfter) return true;
  if(map.nodes.some(n=> progress.completed.includes(conquestNodeId(map.id, n.key)))) return true;
  const prev = CONQUEST_MAPS.find(m=>m.id===map.unlockAfter);
  if(!prev) return true;
  return prev.nodes.filter(n=> baseKind(n.kind||'')!=='raidboss' && n.kind!=='tutorial' && !(n.chance > 0) && !n.secret && !n.ambush  ).every(n=> progress.completed.includes(conquestNodeId(prev.id, n.key)));
}
function wireRewardZoom(root){
  if(!root) return;
  const show = el=>{
    hide();
    const z = document.createElement('div'); z.className = 'cnp-rw-zoom'; z.setAttribute('aria-hidden', 'true');
    if(el.dataset.zoomTip){ const [t1, t2] = el.dataset.zoomTip.split('|'); z.classList.add('cnp-rw-tip'); z.innerHTML = `<b>${escapeHtml(t1||'')}</b>${t2 ? `<small>${escapeHtml(t2)}</small>` : ''}`; }
    else { const d = el.dataset.zoomBase ? eng23MapDef(el.dataset.zoom) : getCardDefs()[el.dataset.zoom]; if(!d) return; z.innerHTML = cardTileHTML(d, {inPlay:true, size:'full'  })
        + cardPopTextHTML(d); z.classList.add('cp-sheet');
      if(el.dataset.zoomWhy) z.insertAdjacentHTML('beforeend', `<span class="cnp-rw-why">${escapeHtml(el.dataset.zoomWhy)}</span>`); }
    if(el.closest && el.closest('.modal-overlay')) z.classList.add('cnp-rw-above');
    document.body.appendChild(z);
    const r = el.getBoundingClientRect(), zw = z.offsetWidth, zh = z.offsetHeight;
    let left = Math.max(8, Math.min(innerWidth - zw - 8, r.left + r.width/2 - zw/2));
    let top = r.top - zh - 10 >= 8 ? r.top - zh - 10 : Math.min(innerHeight - zh - 8, r.bottom + 10);
    if(r.top - zh - 10 < 8 && r.bottom + 10 + zh > innerHeight - 8){
      const right = r.right + 10, leftSide = r.left - zw - 10;
      if(right + zw <= innerWidth - 8) left = right; else if(leftSide >= 8) left = leftSide;
      top = Math.max(8, Math.min(innerHeight - zh - 8, r.top + r.height / 2 - zh / 2)); }
    top = Math.max(8, top);
    z.style.left = left + 'px'; z.style.top = top + 'px';
    requestAnimationFrame(()=> z.classList.add('is-in'));
  };
  const hide = ()=> document.querySelectorAll('.cnp-rw-zoom').forEach(z=> z.remove());
  root.querySelectorAll('[data-zoom], [data-zoom-tip]').forEach(el=>{
    el.addEventListener('pointerenter', ()=> show(el)); el.addEventListener('pointerleave', hide);
    el.addEventListener('focus', ()=> show(el)); el.addEventListener('blur', hide);
  });
}
function mapGatePos(taken, from){
  let at = from, best = -Infinity;
  for(let y = 10; y <= 90; y += 8) for(let x = 10; x <= 90; x += 8){ const s = 4 * Math.min(22, ...taken.map(q=> Math.hypot(x - q.x, (y - q.y) * .8))) - Math.hypot(x - from.x, (y - from.y) * .8); if(s > best){ best = s; at = {x, y}; } }
  return at;
}
function mapPaidTake(id){
  let p = null; try{ p = JSON.parse(localStorage.getItem(MAP_PAID_KEY) || 'null'); }catch(e){} if(!p || p.map !== id) return [];
  localStorage.removeItem(MAP_PAID_KEY);
  return [['xp', p.xp], ['gold', p.gold], ['gems', p.gems]].filter(x=> x[1] > 0).map(([k, n])=> k === 'xp' ? {html: escapeHtml(TX('results.xp-gain', {n})), text: TX('results.xp-gain', {n})} : {html: `+${n} ${CURRENCY_META[k].glyph}`, text: `+${n} ${_t(CURRENCY_META[k].label)}`});
}
function bal24PillHTML(key){ const m = adminModeEnabled ? bal24Mark(key) : null; if(!m || !m.flag) return '';
  const r = BAL24_PRO_MARKS.rule || {}, tip = TX(m.flag === 'weak' ? 'ui.bal24-sk-tip' : 'ui.bal24-wk-tip', {key, decks: (m.flagDecks || []).join(', '), pct: Math.round((m.flagRef != null ? m.flagRef : m.mapRef) * 100), cut: Math.round((m.flag === 'weak' ? r.skEasy : r.wkStrong) * 100)});
  return `<span class="bal24-pill" data-flag="${m.flag}" title="${escapeAttr(tip)}">${escapeHtml(TX(m.flag === 'weak' ? 'ui.bal24-too-weak' : 'ui.bal24-too-strong'))}</span>`; }
function refSetLabelTX(id){ if(!id || id === 'map') return TX('ui.pref-set-map'); const mu = refMultiOf(id); if(mu) return mu.pick == null ? TX('ui.ref5-random') : refMultiLabel(mu.pick, mu.set.n || 0); return (REF_DECK_SETS[id] || {}).label || id; }
function startProFight(key){
  const f = findProFight(key); if(!f){ showToast(TX('ui.pro-unknown', {key: String(key || '')}), 'warn'); return false; }
  if(matchState && !matchState.over){ showToast(TX('ui.pro-busy'), 'warn'); return false; }
  if(expeditionGuardStart(()=> startProFight(key))) return false;
  if(matchState && matchState.over) endMatch();
  { const o = document.getElementById('skirmishEditorOverlay'); if(o && !o.hidden){ o.hidden = true; o.innerHTML = ''; } }
  playSubTab = 'conquest'; switchTab('play');
  let pick = null, you = null;
  if(f.node.skirm){ const dr = skirmDrawFor(f.map, f.entry, f.node); if(dr){ pick = dr.enemy; you = dr.you; } else pick = drawSkirmEnemy(f.map.id, f.entry); skirmPending = pick ? {key: f.node.key, pick} : null; }
  const refSet = f.node.skirm ? (you ? you.set : skirmYou()) : undefined;
  let ok = false; try{ ok = startConquestMatch(f.map.id, f.node.key, {skipEnergyCost: true, noAmbush: true, refSet}); }finally{ skirmPending = null; skirmDraw = null; }
  if(ok && matchState){ matchState.adminTest = true; matchState.proFight = f.node.key; if(pick) matchState.skirm = {deck: pick.id, special: pick.special || null, rank: pick.rank != null ? pick.rank : null, you: you ? {set: you.set, rank: you.rank} : null}; }
  return ok;
}
function loadPawnSpots(){ try{ return JSON.parse(localStorage.getItem(MAP_PAWN_KEY) || '{}') || {}; }catch(e){ return {}; } }
function mapPawnRoute(graph, positions, map, fromKey, toKey){
  if(fromKey === toKey) return {path:[fromKey], len:0};
  const len = pts=>{ let s = 0; for(let i = 1; i < pts.length; i++) s += Math.hypot(pts[i].x - pts[i-1].x, pts[i].y - pts[i-1].y); return s; };
  const dist = {[fromKey]:0}, prev = {}, done = new Set();
  for(;;){
    let u = null; Object.keys(dist).forEach(k=>{ if(!done.has(k) && (u === null || dist[k] < dist[u])) u = k; });
    if(u === null) return null; if(u === toKey) break; done.add(u);
    (graph[u] || []).forEach(e=>{ const nd = dist[u] + len(e.pts); if(dist[e.to] == null || nd < dist[e.to]){ dist[e.to] = nd; prev[e.to] = u; } });
  }
  const path = [toKey]; while(path[0] !== fromKey) path.unshift(prev[path[0]]);
  return {path, len: dist[toKey]};
}
function dungeonHiddenFromPlayer(map){ return !!(map && map.preview) && !(typeof adminModeEnabled !== 'undefined' && adminModeEnabled); }
function dungeonKeyCap(){ let c = 0; try{ c = parseInt(localStorage.getItem(DUNGEON_KEY_CAP_KEY), 10) || 0; }catch(e){} return Math.max(DUNGEON_TICKETS_CAP, Math.min(DUNGEON_KEY_CAP_MAX, c)); }
function dungeonGateOk(mapId){ return loadDungeonTickets().n > 0; }
function dungeonSweepBtnHTML(map){
  const node = dungeonSweepNode(map); if(!node) return '';
  if(!isPremiumPlayer()) return `<button type="button" class="btn dg-sweep is-locked" data-dungeon-sweep="${escapeAttr(map.id)}" aria-disabled="true" title="${escapeAttr(TX('ui.dungeon-sweep-locked'))}">${escapeHtml(TX('ui.dungeon-sweep'))} <span class="premium-badge">${escapeHtml(TX('ui.premium-badge'))}</span></button>`;
  if(dungeonTicketsLeft() <= 0) return `<button type="button" class="btn dg-sweep is-nokeys" data-dungeon-sweep="${escapeAttr(map.id)}" data-nokeys="1" aria-disabled="true" title="${escapeAttr(dungeonNoKeysText())}">${escapeHtml(TX('ui.dungeon-sweep'))}</button>`;
  return `<button type="button" class="btn dg-sweep" data-dungeon-sweep="${escapeAttr(map.id)}" aria-haspopup="true" title="${escapeAttr(TX('ui.dungeon-sweep-tip', {floor: node.floor, e: nodeEnergyCost(map, node) || 1}))}">${escapeHtml(TX('ui.dungeon-sweep'))}</button>`;
}
function dungeonStakeKey(mapId){ const s = loadDungeonTickets(); if(s.n <= 0) return false; s.n -= 1; saveDungeonTickets(s); return true; }
function sw2ArenaPane(){ return pl2ArenaPane === 'casual' ? 'casual' : 'modes'; }
function gdDefOf(id){ return gdDefs()[id] || (matchState && matchState.coop && matchState.coop.T.defs[id]) || null; }
function gdDeps(){ return {makeSimEngine, defs: gdDefs(), defsHash: GD.defsHash, partyCastle: gdPartyCastle, brambleHp}; }
function groupDungeonCardsHTML(){ const ids = gdOpenTypes(); return (ids.length ? ids : ['hollow']).map(id=> groupDungeonCardHTML(id)).join(''); }
function gdCodeClean(v){ return String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); }
function gdRoomKey(code){ return String(code || '').padEnd(6, '0'); }
function gdLocalTaken(key){ return !!gdLocalCodes()[key]; }
function gdPayEnergy(seed){ const was = gdLedger()[seed]; if(was && was.energy != null){ GD.energyPaid = was.energy; return; } GD.energyPaid = spendEnergy(gdCost()) ? gdCost() : 0; gdLedgerSet(seed, {energy: GD.energyPaid}); }
function dungeon1GapMs(ev, nx, current, speed, low){
  if(!raidStrikeEv(ev)) return current;
  const sp = Math.max(0.25, Number(speed) || 1), base = low ? RAID_COLUMN_STAGGER_LOW_MS : RAID_COLUMN_STAGGER_MS;
  const same = raidStrikeEv(nx) && raidStrikerOf(nx) !== raidStrikerOf(ev) && dungeon1StrikeRow(nx) === dungeon1StrikeRow(ev);
  const want = base * (same ? DUNGEON1_PACE.sameRow : DUNGEON1_PACE.nextRow), single = low ? DUNGEON1_PACE.singleBeatLow : DUNGEON1_PACE.singleBeat;
  return Math.max(current, Math.max(18, Math.round(Math.min(want, single) / sp)));
}
function gdMyDone(m){ const S = GD.s; if(!m || !m.coop || !S) return false; return CoopM.seatDone(m.coop.T, m.coop.seat) || Object.values(S.pending).some(p=> p.kind === 'pass' || p.kind === 'play'); }
function gdRowLabel(m, r){ const s = CoopM.seatOfRow(m.coop.T.typeId, r); return s == null ? '' : (s === m.coop.seat ? TX('ui.coop2-row-yours') : TX('ui.coop2-row-of', {name: gdSeatName(s)})); }
function fightEnergyCost(mapOrId, node){ if(towerFloorCleared(node) || freeRetry(mapOrId, node)) return 0; return nodeEnergyCost(mapOrId, node) || 1; }
function weakestDeckCard(exceptId, opts){
  const defs = getCardDefs(), ids = Object.keys(myDeckCounts).filter(k=> myDeckCounts[k] > 0 && defs[k] && k !== exceptId && !defs[k].isLeader && (!exceptId || (swapOutAllowed(k, exceptId) && swapClearlyBetter(defs[exceptId], defs[k], opts))));
  const one = d=> (d.attack||0) <= 1 || (d.health||0) <= 1 ? 0 : 1;
  return ids.sort((a, b)=> one(defs[a]) - one(defs[b]) || ((defs[a].attack||0) + (defs[a].health||0)) - ((defs[b].attack||0) + (defs[b].health||0)) || (defs[a].cost||0) - (defs[b].cost||0))[0] || null;
}
function raidRestartsFor(def, cycle, inst){
  const live = (liveRaidRestarts[def.id + ':' + cycle] || {}).rows || [], local = loadRaidLocalRestarts().filter(r=> r.raidId === def.id && r.cycle === cycle);
  return live.concat(local).filter(r=> r.instance == null || (r.instance | 0) === (inst || 1)).map(r=> r.at);
}
function raidInstanceMap(){ try{ return JSON.parse(localStorage.getItem(RAID_INSTANCE_KEY) || '{}') || {}; }catch(e){ return {}; } }
function raidNoTicketsText(){ const ms = msUntilNextRaidPointTick(); return TX('toast.raid-no-tickets', {span: raidSpanText(ms == null ? 0 : ms)}); }
function raidRowsRead(def, cycle){ const c = liveRaidParts[def.id + ':' + cycle]; if(c && c.full) return 'yes'; return typeof sbClient !== 'undefined' && sbClient && LiveData.available !== false && !(c && c.failed >= RAID_READ_TRIES) ? 'wait' : 'no'; }
function raidStageFieldName(k){ try{ const row = fieldConditionRows({[k]: true})[0]; return row ? String(row.name).replace(/ · .*$/, '') : ''; }catch(e){ return ''; } }
function raidShardName(def){ return (def && def.shardName) || TX('ui.rc-shard-name', {name: String((def && (def.name || def.id)) || '').replace(/^the\s+/i, '')}); }
function grantRaidShards(raidId, n){
  if(!raidId || !(n > 0)) return 0;
  myCurrencies.raidShards = Object.assign({}, myCurrencies.raidShards || {}); myCurrencies.raidShards[raidId] = raidShardsOf(raidId) + Math.round(n);
  saveCurrencies(); return Math.round(n);
}
function raidClaimScreenSpec(def, claim, all, cardsGot, xp, shards){
  const rw = claim.reward, defs = getCardDefs(), name = def.name || '', rewards = [];
  rewards.push({kind:'xp', icon:'⭐', amount:'+' + xp, label:TX('results.raid-claim-xp'), weight:1});
  Object.entries(all).forEach(([k, v])=>{ if(!(v > 0) || !CURRENCY_META[k]) return;
    rewards.push({kind:'currency', id:k, icon:CURRENCY_META[k].glyph, amount:'+' + v.toLocaleString(raidLocale()), label:CURRENCY_META[k].label, weight:RAID_CLAIM_CUR_WEIGHT[k] || 2}); });
  if(shards > 0) rewards.push({kind:'currency', id:'raidShards', icon: raidShardIcon(def), amount:'+' + shards.toLocaleString(raidLocale()), label: raidShardName(def), weight:3});
  (cardsGot || []).forEach(c=>{ const id = typeof c === 'string' ? c : c.id, from = typeof c === 'string' ? 'raid' : c.from, d = defs[id]; if(!d) return;
    const ci = raidRewardCardInfo(id, from) || {};
    rewards.push({kind:'card', id, icon:cardTileHTML(d, {inPlay:true}), amount:'', label: raidRewardFromLabel(from), name: ci.name || d.name || id, rarity: ci.rarity || '', rarityColor: ci.color || '', open: id, tip: ci.tip || '', weight:RAID_CLAIM_CARD_WEIGHT[d.rarity || 'common'] || 3}); });
  if(rw.extra && rw.extra.title) rewards.push({kind:'title', icon:'🏷️', amount:`“${rw.extra.title}”`, label:TX('results.raid-claim-title'), weight:5});
  const kill = rw.kind === 'kill';
  const rk = claim.rank && claim.rank.rank ? {letter: claim.rank.rank, emblem: !!claim.rank.won, label: TX('results.raid-rank', {rank: claim.rank.rank}), tip: claim.rank.won ? TX('results.raid-rank-won-tip') : TX('results.raid-rank-tip')} : null;
  return {kind: kill ? 'kill' : 'compensation', tier: rw.tier, contribution: claim.mine || 0, boss:{name, art: raidBossArt(def), icon: def.icon || '🐙'}, rewards, rank: rk,
    totalRankHTML: `<small class="fix3-rcs-total-lbl">${escapeHtml(TX('ui.fix3-overall-raid-rank'))}</small>${raidTotalRankBadgeHTML(claim.mine || 0, {none: true})}`,
    text:{kicker:TX('results.raid-claim-kicker'), title: kill ? TX('results.raid-claim-fell', {name}) : TX('results.raid-claim-held', {name}),
      sub: kill ? TX('results.raid-claim-sub-kill') : TX('results.raid-claim-sub-comp'), tier: raidClaimTierLabel(rw.tier) + (rw.leading ? ' · ' + TX('results.raid-leading') : rw.strong ? ' · ' + TX('results.raid-strong') : ''), damage:TX('results.raid-claim-damage'),
      collect:TX('results.raid-claim-collect'), skip:TX('results.tap-to-skip')}};
}
function showRaidClaimScreen(spec){
  if(!raidClaimScreenReady()) return Promise.resolve();
  const calm = reducedMotion() || !fxAtLeast('med') || !hasGsap();
  try{ return window.FX.F.raidClaimScreen(spec, {calm, locale: raidLocale(), openCard: openRaidRewardCard, covered: raidRewardCardOpen  , sound:(n, ...a)=>{ try{ if(typeof SoundKit[n] === 'function') SoundKit[n](...a); }catch(e){} }}); }catch(e){ console.warn('raid claim screen', e); return Promise.resolve(); }
}
function raidRewardFromLabel(from){ return from === 'pack' ? TX('results.rc-claim-pack-card') : from === 'faction' ? TX('results.rc-claim-faction-card') : TX('results.raid-claim-card'); }
function raidRewardCardOpen(){ const ov = typeof document !== 'undefined' && document.getElementById('cardDetailOverlay'); return !!(ov && !ov.hidden && ov.classList.contains('rw3-over')); }
function startRaidFullBattle(def, partId, f, st){
  if(!deckSizeOkOrWarn()) return;
  { const lc = raidLeaderCapCheck(def, matchLeaderId()); if(!lc.ok){ showToast(lc.text, 'error'); return; } }
  if(!payRaidAttempt(def, partId, st)) return;
  bumpQuestCounter('raidsJoined', 1);
  const rng = nextMatchRng(), raidRand = seededRng((currentMatchSeed ^ 0x5A1DF00D) >>> 0);
  const allies = (m0=> m0)(trenchAllies(def, [], (raidRand()*0xFFFFFFFF)>>>0)).slice(0, 2).map((a, i)=> raidAllyOf(a, i, raidRand));
  const b = buildRaidFullFight(def, partId, f, st, {rng, rand: raidRand, allies, myCastle: myCastleDef(), myDeck: ownedDeckForMatch(myDeckCounts), leaderId: matchLeaderId()});
  matchDefsOverlay = b.overlay;
  const {engine, players, sideOf, stats, cfg, mine} = b, bossHpBonus = b.bossHpBonus;
  storyBeforeFight();
  matchState = {engine, players, sideOf, stats, over:false, winner:0, selectedUid:null, log:[], round:1, resolving:false, battleMode:'open',
    mode:'raidOffline', active:1, turnDone:{1:false,2:false}, awaitingPass:false, deckTotals: b.deckTotals, speedMult:1, raidFull:true,
    raidBoss: {id: def.id+':'+partId, name: `${def.name} — ${f.part.name}`, strength: 6, deck: f.deck}, raidDef: def, raidPart: partId, raidCycle: st.cycle,
    raidCastleStart: cfg.castleHp, raidRoundCap: f.rounds || cfg.rounds, opponentName: f.part.name, leaderDefId: matchLeaderId(), leaderUid: b.leaderUid,
    raidAttacks: cfg.attacks || [], raidPending: {}, raidAllies: allies, raidCastleNames: [mine.name || 'Your bramble'].concat(allies.map(a=> a.castle.name)),
    raidFieldRules: b.raidRules, raidCommonPool: b.commonPool, raidBossUnitId: b.bossUnitId, raidBossHpBonus: bossHpBonus, raidBossRowDecks: b.rowDecks,
    raidStage: f.stage || null, raidStageText: st.stage ? raidStageText(st.stage) : '', raidExtraVolley: f.extraVolley || 0,
    raidSeed: currentMatchSeed, raidRand};
  if(allies.length) matchState._alliesOpening = true;
  (cfg.attacks||[]).forEach((a, i)=>{ if(a.pattern === 'column' && 2 % Math.max(1, a.every||1) === 0) matchState.raidPending[i] = raidSmackTarget(matchState, 2, i, a); });
  lastBoardSig = {1:null, 2:null}; knownBoardUids = new Set();
  const me = {name: (myProfile && myProfile.name) || 'You', deck: (getActiveDeck()||{}).name || 'My Deck', avatar: loadAvatar(), allies};
  const m0 = matchState;
  let bossBR = null, sideBR = null; try{ bossBR = raidBossBR(def, f, b); sideBR = raidSideBR(mainDeckLevel(myDeckCounts, matchLeaderId()), allies); allies.forEach((a, i)=>{ a.level = sideBR.allies[i]; });
    m0.raidBossBR = bossBR; m0.raidSideBR = sideBR; Object.assign(me, {level: sideBR.total, brLabel: TX('ui.raid-br-side'), brTip: TX('ui.raid-br-side-tip')});
    me.raidSide = sideBR; }catch(e){} saveResumeSnapshot();
  const vsBramble = raidBrambleOf(def, f.part && f.part.id);
  showVsScreen(me, Object.assign({name: `${f.part.icon||''} ${f.part.name}`, deck: `${def.name}${f.stage ? ' · ' + String(f.stage).toUpperCase() : ''} · three rows a side · bramble ${cfg.castleHp} · ${f.rounds || cfg.rounds} turns`, avatar: {character:'otter', color:'night', title:'newcomer'}, art: raidBossArt(def),
    bramble: vsBramble ? {name: vsBramble.name, icon: vsBramble.icon, lines: raidBrambleAbilityLines(cfg.attacks), shield: b.raidShield && b.raidShield.shield > 0 ? TX('ui.mx-raid-shield', {n: b.raidShield.shield}) : '', shieldTip: TX('ui.mx-raid-shield-tip')} : null},
    bossBR ? {level: bossBR.total, brLabel: TX('ui.raid-br-boss'), brTip: TX('ui.raid-br-boss-tip')} : {})).then(()=>{ renderPlay(); raidScrollToHand(m0); setTimeout(()=>{ if(matchState === m0) raidAlliesTurn(m0, null, true); }, 700); setTimeout(()=>{ try{ u3TurnFlash(m0); }catch(e){} }, 600);
      setTimeout(()=>{ try{ if(matchState === m0) fxHook('raidEntrance', def); }catch(e){} }, 350); });
}
function raidShieldNow(def, st){ if(!RaidM || !RaidM.raidShield || !def) return 0; let n = 0;
  ((st && st.parts) || []).forEach(ps=>{ if(ps.locked || ps.defeated) return; n = Math.max(n, RaidM.raidShield(raidDefScaled(def), st, ps.id).shield); }); return n; }
function buildRaidFullFight(def, partId, f, st, opts){
  opts = opts || {}; const rand = opts.rand || Math.random, allies = opts.allies || [];
  const cfg = TrenchM.trenchConfig(def, f.part, st.stage);
  cfg.castleHp = brambleHp(f.castleHp || cfg.castleHp);
  const partShare = RaidM.weakenShare ? RaidM.weakenShare(st, partId) : 1;
  const weaken = RaidM.bossWeakening ? RaidM.bossWeakening(def, partShare) : 1, wk = d=> RaidM.weakenCard ? RaidM.weakenCard(d, weaken) : d;
  const bAtk = raidTune(def, 'bossAtkPct'), bHp = raidTune(def, 'bossHpPct');
  const defs = Object.assign({}, getCardDefs()), illusory = (cfg.rules && cfg.rules.illusory) || 0, bossDeck = {};
  Object.keys(cfg.deck).forEach(id=>{ if(!defs[id]) return;
    const nid = id + (cfg.strip ? '~exposed' : illusory ? '~illusory' : '~raid'), src = defs[id];
    defs[nid] = wk(RaidM.stageCard(Object.assign({}, src, {id:nid, attack: Math.max(1, Math.round((src.attack||0) * bAtk)), health: Math.max(1, Math.round((src.health||1) * bHp)), effects: cfg.strip ? {} : illusory ? Object.assign({}, src.effects || {}, {illusory}) : (src.effects || {})}), f));
    bossDeck[nid] = cfg.deck[id]; });
  const entIds = cfg.entities.map((e, i)=>{ const id = 'raid-ent-' + (e.id || i); const fx = {armor: e.armor || 0}; if(illusory) fx.illusory = illusory;
    defs[id] = wk(RaidM.stageCard({id, name: e.name || 'Guard', icon: e.icon || '🦑', attack: e.attack || 0, health: e.health || 20, wait:0, cost:0, token:true, effects:fx, rarity:'common'}, f)); return id; });
  const commonPool = (RaidM.raidCommonPool ? RaidM.raidCommonPool(def, f.part, defs) : []).map(id=>{ const nid = id + '~raid', src = defs[id];
    if(!defs[nid]) defs[nid] = wk(RaidM.stageCard(Object.assign({}, src, {id:nid, attack: Math.max(1, Math.round((src.attack||0) * bAtk)), health: Math.max(1, Math.round((src.health||1) * bHp)), effects: cfg.strip ? {} : (src.effects || {})}), f));
    return nid; });
  let bossUnitId = null; { const ids = Object.keys(bossDeck).filter(id=> defs[id]).sort((a, b)=> ((defs[b].attack||0) + (defs[b].health||0)) - ((defs[a].attack||0) + (defs[a].health||0)));
    if(ids.length){ const src = defs[ids[0]], base = String(ids[0]).replace(/~\w+$/, ''); let r = 1; try{ const ps = st.byId[String(partId)]; if(ps && ps.total) r = Math.max(0, Math.min(1, ps.remaining / ps.total)); }catch(e){}
      bossUnitId = base + '~boss'; defs[bossUnitId] = Object.assign({}, src, {id: bossUnitId, name: raidBossUnitName(base, src.name), attack: (src.attack||0) + 1, health: Math.max(1, Math.round((src.health||1) * (1.5 + 1.5 * r))), bossUnitOf: base, rarity: 'epic'}); } }
  const bossHpBonus = (bossUnitId && RaidM.bossHpBonus) ? RaidM.bossHpBonus(raidDefScaled(def), st, defs[bossUnitId].health).bonus : 0;
  const raidRules = f.fieldRules || raidFieldRulesOf(def, f.part);
  const engine = makeSimEngine(defs, opts.rng || seededRng(1), {recordEvents: opts.recordEvents !== false, aiAim:true, battleMode:'open', reserveRows:2, reserveActs:true, suddenDeathCastles:false, rules: raidRules});
  const sideOf = id=> id===1?'A':'B';
  const mine = opts.myCastle || {}, merged = mergeRaidCastles([mine].concat(allies.map(a=> brambleChar(a.castle))));
  const myHp = guildScaledBramble(Math.max(merged.health || brambleHp(30), brambleHp(cfg.wallHp || 45) * 2), f.castleHpPct) + brambleHp(raidTune(def, 'raiderCastleBonus') || 0);
  const bramble = typeof raidBrambleOf === 'function' ? raidBrambleOf(def, partId) : null;
  const players = {1: engine.newPlayer(1, opts.myDeck || {}, Object.assign({}, merged, {health: myHp})), 2: engine.newPlayer(2, bossDeck, Object.assign({id:'raid-'+def.id+'-'+partId, name: f.part.name, health: cfg.castleHp, effects:{}},
    bramble ? {name: bramble.name, icon: bramble.icon, art: bramble.art || undefined, raidBramble: true, partName: f.part.name} : {}))};
  players[2].loopCards = [];
  const raidShield = (RaidM && RaidM.raidShield) ? RaidM.raidShield(raidDefScaled(def), st, partId) : {max:0, share:1, shield:0};
  { const q = players[2].hq; q.shield = raidShield.shield; q.maxShield = raidShield.shield; q.shieldLayers = raidShield.shield > 0 ? [raidShield.shield] : []; }
  const order = [0, -1, 1, -2, 2, -3, 3], stats = {};
  entIds.forEach((id, i)=> engine.debugSpawnCard(players, sideOf, 2, id, order[i], stats, []));
  const pool = Object.keys(bossDeck).flatMap(id=> Array(Math.max(1, bossDeck[id]|0)).fill(id));
  const take = ()=> pool.length ? pool.splice(Math.floor(rand()*pool.length), 1)[0] : null;
  if(!entIds.length){ [0, -1, 1].forEach(sl=>{ const id = take(); if(id) engine.debugSpawnCard(players, sideOf, 2, id, sl, stats, []); }); }
  const rowDecks = {};
  { const ids = Object.keys(bossDeck), n = ids.reduce((t, id)=> t + Math.max(0, bossDeck[id]|0), 0), size = 20;
    [1, 2].forEach(r=>{ const out = [];
      if(n) ids.forEach(id=>{ const k = Math.max(0, Math.round((bossDeck[id]|0) * size / n)); for(let i = 0; i < k; i++) out.push(id); });
      for(let k = out.length - 1; k > 0; k--){ const j = Math.floor(rand() * (k + 1)); [out[k], out[j]] = [out[j], out[k]]; }
      rowDecks[r] = out; }); }
  if(cfg.shieldWhileEntities && entIds.length) players[2].onHqHit = ()=> engine.allBoardCards(players[2]).some(c=> c.hp > 0 && entIds.includes(c.defId)) ? 0 : undefined;
  const deckTotals = {1: players[1].deck.length, 2: players[2].deck.length};
  engine.draw(players[1], 3, 'A', stats, []); engine.draw(players[2], 3, 'B', stats, []);
  let leaderUid = null;
  try{ const lid = opts.leaderId, E = engine; if(lid && defs[lid]){ const ev = []; E.debugSpawnCard(players, sideOf, 1, lid, 0, stats, ev); const c = E.allBoardCards(players[1]).find(x=> x.defId === lid);
      if(c){ c.isLeader = true; leaderUid = c.uid; } }
    allies.forEach((a, i)=>{ const id = raidAllyLeaderOf(a); if(!id) return; const c = E.fillReserve(players[1], a.row, i === 0 ? -1 : 1, id); if(c){ c.allyOf = a.name; c.allyRow = a.row; c.holdRow = true; c.isLeader = true; a.leaderId = id; } }); }catch(e){}
  const overlay = {}; Object.keys(defs).forEach(id=>{ if(/~(raid|exposed|illusory|boss|cp\d+(?:g[a-z]+)?)$/.test(id) || id.startsWith('raid-ent-')) overlay[id] = defs[id]; });
  return {engine, players, sideOf, stats, deckTotals, cfg, mine, overlay, raidRules, commonPool, bossUnitId, bossHpBonus, leaderUid, rowDecks, weaken, partShare, raidShield};
}
function mergeRaidCastles(list){
  const first = list.find(Boolean) || {};
  const out = {id: first.id || 'raid-castles', name: (first.name || 'Your bramble') + ' & Co.', icon: first.icon || '🏰', art: first.art, rarity: first.rarity, raidMerged:true, health:0, effects:{}};
  if(!out.art) delete out.art; if(!out.rarity) delete out.rarity;
  list.forEach(c=>{ if(!c) return; out.health += (c.health || c.hp || 30);
    Object.entries(c.effects||{}).forEach(([k, v])=>{ if(typeof v === 'number' && typeof out.effects[k] === 'number') out.effects[k] += v; else if(out.effects[k] === undefined) out.effects[k] = v; }); });
  return out;
}
function raidAlliesTurn(m, events, first){
  if(m && first){ if(m._alliesOpening === false) return; m._alliesOpening = false; }
  if(!m || !m.raidFull || m.over || !(m.raidAllies||[]).length) return;
  const n = Math.max(1, Math.min(m.raidAllies.length, Math.round(raidTune(m.raidDef, 'alliesPerTurn')) || 1));
  for(let k = 0; k < n; k++) raidAllyPlays(m, m.raidAllies[(m.round - 1 + k) % m.raidAllies.length], events);
}
function settleRaidPartAfterMatch(m){
  const def = m.raidDef;
  m.raidCycle = Math.max(m.raidCycle | 0, RaidM.cycleOf(Date.now()));
  const dealt = Math.max(0, (m.raidCastleStart||0) - Math.max(0, m.players[2].hq.hp));
  const overwhelmed = m.players[2].hq.hp <= 0 && m.endReason!=='forfeit';
  m.raidRank = m.raidFull ? raidFightRank(m) : null;
  { const part = (def.parts||[]).find(p=> p.id===m.raidPart), sc = Object.assign({}, def.scoring || {}, (part && part.scoring) || {});
    m.raidBrambleDealt = dealt; m.raidPerHp = sc.perInFightHp || 50; m.raidCap = sc.cap || 5000; m.raidRankMult = (RaidM.raidRankMult ? RaidM.raidRankMult(m.raidRank) : 1); }
  if(m.adminWin){ m.raidAdminTest = true; m.raidDamageDealt = RaidM.contributionFor(def, dealt, overwhelmed, (def.parts||[]).find(p=> p.id===m.raidPart), m.raidRank); m.raidOverwhelmed = overwhelmed;
    try{ m.raidRemainingAfter = Math.round((currentRaidStateFor(def).byId[m.raidPart]||{remaining:0}).remaining); }catch(e){ m.raidRemainingAfter = 0; }
    try{ m.raidTotalAfter = Math.round((currentRaidStateFor(def).contributors || {})[myGhostOwnerId()] || 0); }catch(e){}
    return; }
  const r = recordRaidAttempt(def, m.raidPart, m.raidCycle, dealt, overwhelmed, m.raidRank);
  m.raidRewardEarned = {gold:r.gold, dust:r.dust}; m.raidInk = r.ink; m.raidBelow = r.below; m.raidMinDamage = r.minDamage;
  { const hq = m.players[1].hq, mine = hq.hp > 0 && m.endReason !== 'forfeit';
    const o = {killed: m.winner === 1, survived: m.winner !== 2 && mine, rank: m.raidRank || (mine ? rankForHqFraction(hq.maxHp > 0 ? hq.hp / hq.maxHp : 0) : null)};
    if(o.killed || o.survived){ try{ const cd = raidFightCardDrop(def, o); if(cd) m.raidCardDrop = cd; }catch(e){} } }
  if(m.winner === 1){ try{ const egg = rollEggDrop({kind:'raidWin', deck: (m.raidBoss||{}).deck || {}}, null, true); if(egg) m.raidEggDrop = egg; }catch(e){} }
  m.raidDamageDealt = r.contribution; m.raidOverwhelmed = overwhelmed;
  m.raidRemainingAfter = r.remainingAfter;
  m.raidTotalAfter = r.myTotal;
}
function starterDeckTarget(pick){ let r = 0; try{ r = typeof TUTORIAL_FACTION_REWARDS !== 'undefined' && TUTORIAL_FACTION_REWARDS ? TUTORIAL_FACTION_REWARDS[0] + TUTORIAL_FACTION_REWARDS[1]   : tutorialRewardIds().length + tutorialRewards2(pick || 'both').length; }catch(e){} return Math.max(STARTER_SHOWN, DECK_SIZE - r); }
function tutorialBasicsByWait(pick, wantWait){
  const defs = getCardDefs();
  const forFaction = f => [...basicCardIds(f), ...sharedBasicIds()].filter(id => (defs[id].wait||0)===wantWait);
  if(pick!=='both') return forFaction(pick);
  const o = forFaction('otters'), h = forFaction('hummingbirds');
  return o.slice(0, Math.ceil(o.length/2)).concat(h.slice(0, Math.ceil(h.length/2)));
}
async function publishTutorialCfg(){
  saveTutorialCfg();
  if(!cloudCardAdmin) return false;
  try{ await cloudWriteCardOverride('__cfg:tutorial', {data:{kind:'tutorial', cfg: tutorialCfg}, deleted:false, deleted_snapshot:null}); return true; }catch(e){ return false; }
}
function guidedStepText(st){ return (tutorialCfg.steps && tutorialCfg.steps[st.id]) || st.text; }
function openTutorialRewardsEditor(mapId, nodeKey, node){
  let overlay = document.getElementById('nodeRewardsOverlay');
  if(!overlay){ overlay = document.createElement('div'); overlay.id = 'nodeRewardsOverlay'; overlay.className = 'modal-overlay'; document.body.appendChild(overlay); }
  const st = node.stage === 2 ? 2 : 1, sides = st === 2 ? ['otters', 'hummingbirds', 'both'] : [null];
  let q = '', side = st === 2 ? (loadFactionChoice() || 'both') : null;
  const listOf = sd=> st === 1 ? (tutorialRewardIds('peek') || []).slice() : (tutorialRewards2Cfg()[sd] || []).filter(id=> getCardDefs()[id]);
  const save = async (sd, ids)=>{ const next = Object.assign({}, tutorialCfg);
    if(st === 1) next.rewards = ids; else next.rewards2 = Object.assign({}, tutorialRewards2Cfg(), {[sd]: ids});
    tutorialCfg = Object.assign({}, TUTORIAL_CFG_DEFAULT, next); const pub = await publishTutorialCfg();
    showToast(pub ? TX('toast.tu2-tut-rewards-published') : TX('toast.tu2-tut-rewards-saved'), 'ok'); };
  const close = ()=>{ overlay.hidden = true; overlay.innerHTML = ''; if(currentTab === 'play' && !matchState) renderPlay(); };
  const render = ()=>{
    const defs = getCardDefs(), cur = listOf(side);
    const matches = q.trim().length < 2 ? [] : Object.keys(defs).filter(id=> !defs[id].test && !defs[id].token && !isEquipmentDef(defs[id]) && !isEasterEgg(defs[id]) && !cur.includes(id) && defs[id].name.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 24);
    overlay.innerHTML = `<div class="modal node-rewards-modal tu2-tut-rewards" role="dialog" aria-label="${escapeAttr(TX('ui.tu2-tut-rw-title', {name: node.name}))}">
      <div class="modal-head-row"><h2>✏️ ${escapeHtml(TX('ui.tu2-tut-rw-title', {name: node.name}))}</h2><button class="modal-close-btn" id="nrClose" aria-label="Close">✕</button></div>
      <p class="panel-sub">${escapeHtml(conquestNodeLabel(mapId, nodeKey))}. ${escapeHtml(st === 1 ? TX('ui.tu2-tut-rw-sub1') : TX('ui.tu2-tut-rw-sub2'))} ${escapeHtml(cloudCardAdmin ? TX('ui.tu2-tut-rw-live') : TX('ui.tu2-tut-rw-local'))}</p>
      ${st === 2 ? `<div class="facility-tabs" role="tablist">${sides.map(sd=> `<button type="button" role="tab" class="chip facility-tab ${sd === side ? 'on' : ''}" data-tu2-side="${sd}" aria-selected="${sd === side}">${escapeHtml(({otters: TX('ui.tu2-tut-rw-side-otters'), hummingbirds: TX('ui.tu2-tut-rw-side-hummingbirds'), both: TX('ui.tu2-tut-rw-side-both')})[sd])}</button>`).join('')}</div>` : ''}
      <div class="nr-current">${cur.length ? cur.map((id, i)=>`<div class="nr-card">${cardTileHTML(defs[id], {inPlay:true})}<button type="button" class="btn small ghost nr-remove" data-i="${i}">Remove</button></div>`).join('') : `<p class="panel-sub">${escapeHtml(TX('ui.tu2-tut-rw-none'))}</p>`}</div>
      <input data-text-filter autocomplete="off" type="text" id="nrSearch" placeholder="Search a card to add…" value="${escapeAttr(q)}">
      <div class="nr-results">${matches.map(id=>`<button type="button" class="nr-result" data-id="${escapeAttr(id)}"><span>${defs[id].icon||''} ${escapeHtml(defs[id].name)}</span></button>`).join('')}</div>
    </div>`;
    overlay.hidden = false;
    overlay.querySelector('#nrClose').onclick = close;
    overlay.querySelectorAll('[data-tu2-side]').forEach(b=> b.onclick = ()=>{ side = b.dataset.tu2Side; render(); });
    const search = overlay.querySelector('#nrSearch');
    search.addEventListener('input', ()=>{ q = search.value; const pos = search.selectionStart; render(); const s2 = overlay.querySelector('#nrSearch'); s2.focus(); s2.setSelectionRange(pos, pos); });
    overlay.querySelectorAll('.nr-result').forEach(b=> b.onclick = async ()=>{ await save(side, listOf(side).concat(b.dataset.id)); q = ''; render(); });
    overlay.querySelectorAll('.nr-remove').forEach(b=> b.onclick = async ()=>{ const a = listOf(side); a.splice(+b.dataset.i, 1); await save(side, a); render(); });
  };
  overlay.onclick = e=>{ if(e.target === overlay) close(); };
  render();
}
function tutorialKeepSkills(st){
  const cfg = tutorialCfg || {}, k = st >= 2 ? cfg.keepSkills2 : cfg.keepSkills1;
  return Array.isArray(k) ? k : (st >= 2 ? ['swarm', 'hiveMind'] : []);
}
function tutorialLevel0Def(id){
  const d = getCardDefs()[id], b = copyBaseDef(id) || d; if(!d || !b || (b.attack == null && b.health == null)) return null;
  const base = cardBaseLevel(b), lvl = Number.isFinite(d.level) ? d.level : base, ls = b.levelSkills || d.levelSkills || {}, fx = Object.assign({}, d.effects || {});
  let later = 0; Object.keys(ls).map(Number).filter(k=> k > 0).forEach(k=> Object.keys(ls[k] || {}).forEach(x=>{ if(x in fx){ delete fx[x]; later++; } }));
  ['hatchling', 'regen'].forEach(x=>{ if(x in fx){ delete fx[x]; later++; } });
  if(lvl <= 0 && !later) return null;
  const st0 = statsAtLevel(b, 0), o = Object.assign({}, d, {id: id + '~tut0', derivedFrom: id, attack: st0.attack, health: st0.health, level: 0, baseLevel: base, effects: fx, locked: false});
  delete o.socketGem; delete o.enchant; if(base > 0) o.hatchling = true; return o; }
function recordFightAction(m, a){ dbgJ('act', a);   if(m && Array.isArray(m.transcript) && m.transcript.length < 2000) m.transcript.push(Object.assign({r: m.round||0}, a)); }
function advanceDungeonWave(m, carry){
  const d = m.dungeon, P2 = m.players[2], E = m.engine; if(!d) return;
  d.wave++; d.startRound = m.round + 1;
  const w = d.waves[d.wave];
  P2.hq.maxHp = w.hp + (carry||0); P2.hq.hp = P2.hq.maxHp; P2.hq.shield = w.shield || 0; P2.hq.maxShield = P2.hq.shield;
  { const wd = fitEnemyDeckRankCaps(null, (d.cfg.waveDecks||[])[d.wave]); const ids = []; if(wd) Object.entries(wd).forEach(([id, n])=>{ if(getCardDefs()[id]) for(let i = 0; i < (n|0); i++) ids.push(id); });
    const waveRand = seededRng(((typeof currentMatchSeed === 'number' ? currentMatchSeed : 0) ^ (0x0D0E0A00 + (d.wave|0))) >>> 0);
    if(ids.length){ for(let i = ids.length - 1; i > 0; i--){ const j = Math.floor(waveRand()*(i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
      P2.graveyard = (P2.graveyard||[]).concat(P2.hand.map(h=> ({defId: h.defId}))); P2.hand = []; P2.deck = ids; } }
  const plan = planWaveSummons(P2, d.cfg.setupTurns, d.cfg.pitches, ()=> E.draw(P2, 1, 'B', m.stats, []));
  P2.graveyard = (P2.graveyard||[]).concat(plan.pitchedCards.map(h=> ({defId: h.defId})));
  const defs = getCardDefs();
  const fresh = plan.plays.map(p=>{ const c = E.makeBoardCard(p.card.defId);
    c.wait = Math.max(0, (c.wait||0) - (d.cfg.setupTurns - p.turn));
    if(P2.unitHpBonus){ c.hp += P2.unitHpBonus; c.maxHp += P2.unitHpBonus; }
    if(P2.unitAtkBonus){ c.atk += P2.unitAtkBonus; c.baseAtk += P2.unitAtkBonus; }
    const fx = (defs[c.defId]||{}).effects || {}; if(P2.flyerAtkBonus && fx.flying){ c.atk += P2.flyerAtkBonus; c.baseAtk += P2.flyerAtkBonus; }
    try{ if(E.c18HabitatBonus) E.c18HabitatBonus(P2, c); }catch(e){}
    return c; });
  const oldC = P2.row.center.slice(), oldL = P2.row.left.slice(), oldR = P2.row.right.slice();
  const newC = fresh.length ? [fresh[0]] : oldC.splice(0, 1), newL = [], newR = [];
  fresh.slice(1).forEach((c, i)=> (i % 2 === 0 ? newL : newR).push(c));
  oldC.forEach((c, i)=> (i % 2 === 0 ? newL : newR).push(c));
  P2.row.center = newC; P2.row.left = newL.concat(oldL); P2.row.right = newR.concat(oldR);
  P2.row.center.forEach(c=> c.slot = 0); P2.row.left.forEach((c, i)=> c.slot = -(i + 1)); P2.row.right.forEach((c, i)=> c.slot = i + 1);
  try{ E.syncSlots(P2); }catch(e){}
  E.draw(P2, d.cfg.drawAfter, 'B', m.stats, []);
  d.justSpawned = fresh.map(c=> c.uid);
  d.lastCarry = carry || 0;
}
function roadEnemyLevelExact(node){
  { const ov = nodeEnemyLevelOverride(node); if(ov != null) return ov; }
  { const e = earlyEnemyLevel(node); if(e != null) return e; }
  const no = roadMapOfFight(node), C = ROAD_LEVEL_CURVE;
  if(C.enemySchedule && !C.enemyKeepsPace){ if(no == null) return 0; const cap = node.floor > 1 && !node.tower ? ENDLESS_FLOOR_CURVE.levelCap : 10;
    const mega = /^(finalboss|worldboss)$/.test(node.kind || '') && no >= ROAD_LEVEL_CURVE.enemySchedule.intro[10];
    return mega ? ROAD_LEVEL_CURVE.enemySchedule.megaBoss : Math.min(cap, Math.round(roadEnemyScheduleLevel(no, roadFightHardness(node)) * 100) / 100); }
  if(no == null || no <= C.enemyFrom) return 0;
  const cap = node.floor > 1 && !node.tower ? ENDLESS_FLOOR_CURVE.levelCap : 10;
  const g = (no - C.enemyFrom) * C.enemyGainPerMap;
  if(C.enemyKeepsPace){ const L = enemyLevelKeepingPace(node, g, cap); if(L != null) return L; }
  return Math.min(cap, Math.round(levelForGain(g) * 100) / 100);
}
function legacyLevelForGain(g){ if(!(g > 0)) return 1; const pts = LEGACY_LEVEL_GAIN;
  for(let i = 1; i < pts.length; i++) if(g <= pts[i][0]) return pts[i-1][1] + (g - pts[i-1][0]) / (pts[i][0] - pts[i-1][0]) * (pts[i][1] - pts[i-1][1]); return 11; }
function bosslvl1Exp(L){ let e = 0, l = 0; for(; l + 1 <= L; l++) e += bosslvl1StepDust(l); return e + (L - l) * bosslvl1StepDust(l); }
function expeditionStartV4(runId){
  let run = expeditionLoad().run; if(!run || run.id !== runId) return false;
  if(run.pending.kind === 'fight' && !run.pending.foe){ if(!expeditionV4Foe(runId)) return false; run = expeditionLoad().run; }
  const f = expeditionV4Setup(run); if(!f) return false;
  rankOpen('expedition', run.id, null, run.wins);
  const rogue = {run: run.id, kind: f.kind, seed: f.seed, rules: f.rules, v4: true, dl: [], first: f.first}, rng = expeditionRng(rogue);
  const engine = makeSimEngine(getCardDefs(), rng, {recordEvents: true, battleMode: f.mode, rules: f.rules, aiLevel: f.cpu}), stats = {};
  const players = expeditionV4Deal(engine, f, stats, []); engine.setCoin(f.first); const count = d=> Object.values(d).reduce((a, b)=> a + b, 0);
  rng.round(1); currentMatchSeed = f.seed;
  storyBeforeFight();
  matchState = {engine, players, sideOf: id=> id === 1 ? 'A' : 'B', stats, over: false, winner: 0, selectedUid: null, log: [], round: 1, resolving: false,
    mode: 'rogue', active: 1, turnDone: {1: false, 2: false}, awaitingPass: false, deckTotals: {1: count(f.A.deck), 2: count(f.B.deck)},
    speedMult: 2, aiLevel: f.cpu, battleMode: f.mode, opponentName: f.name, leaderDefId: f.A.leader, leaderUid: null, _rogueRng: rng, rogue,
    conquestNode: f.node && f.mapId ? {mapId: f.mapId, nodeId: f.node.key, kind: f.node.kind, name: f.node.name} : null};
  expeditionWatch(matchState);
  const uid = matchUidOf(matchState);
  if(!expeditionUpdate(s=>{ const p = s.run && s.run.id === run.id && s.run.pending; if(!p || p.k !== 'fight' || p.live) return false;
    p.live = uid; s.run.updatedAt = Math.max(Date.now(), (s.run.updatedAt || 0) + 1); return true; })){ matchState = null; return false; }
  lastBoardSig = {1: null, 2: null}; knownBoardUids = new Set();
  renderPlay();
  if(f.boss) try{ showVersusOpener(CONQUEST_MAPS.find(x=> x.id === f.mapId), f.node, f.castle(f.hpA), f.castle(f.hpB)); }catch(e){}
  return 'started';
}
function rvAddedOf(top){ const a = rvSpecialAdd[top]; return Array.isArray(a) ? a.filter(x=> typeof x === 'string') : []; }
function ui19McEarlierSkillKeys(top, defs, ok){
  const n = mapNumberOf(top), keys = new Set(); keys.uses = new Map(); if(n === null) return keys;
  (typeof mainConquestMaps === 'function' ? mainConquestMaps() : []).forEach(mm=>{ const k = mapNumberOf(mm.id); if(k === null || k >= n) return;
    let secs = []; try{ secs = mapPoolSections(mm.id); }catch(e){}
    secs.filter(s=> s.key === 'cards').forEach(s=>{ const ids = (s.ids || []).filter(ok).filter(id=> defs[id]);
      if(typeof ui28SkillMeet !== 'function'){ ids.forEach(id=> ui18CardSkillKeys(defs[id]).forEach(x=> keys.add(x.key))); return; }
      ui19McSkillRows(ids, defs).forEach(r=>{ if(ui28SkillMeet(r, defs, k).met){ keys.add(r.key); if(typeof ui35UseSigs === 'function') r.ids.forEach(id=>{ const u = ui35UseSigs(defs[id]).get(r.key); if(u){ if(!keys.uses.has(r.key)) keys.uses.set(r.key, new Set()); u.forEach(x=> keys.uses.get(r.key).add(x)); } }); } }); }); });
  return keys;
}
function ui28PowerBadgeHTML(id){
  const r = ui28PowerOf(id); if(!r) return '';
  const sg = n=> n > 0 ? '+' + n : String(n), tip = TX('ui.ui24-power', {n: sg(r.n)}) + (r.adv != null ? ' · ' + TX('ui.ui28-power-adv', {n: sg(r.adv)}) : '') + (r.date ? ' · ' + TX('ui.ui24-power-date', {date: r.date}) : '');
  let mk = ''; try{ const b0 = (typeof liveCards !== 'undefined' && liveCards[id]) || CARD_DEFS_BASELINE[id]; mk = ui32PowerMarkHTML(b0); }catch(e){}
  return `<b class="ui28-pow ${r.n > 0 ? 'is-up' : r.n < 0 ? 'is-down' : 'is-zero'}" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">${escapeHtml(sg(r.n))}</b>`.replace(/^(.*)$/, m=> mk ? `<span class="ui32-pw">${m}${mk}</span>` : m);
}
function ui35UseSigs(d){
  const out = new Map(); if(!d || typeof eng35FusedKey !== 'function') return out;
  const add = (k0, v)=>{ if(!skillValOn(v)) return; const f = eng35FusedKey(k0), gk = typeof eng35GivesKeyOf === 'function' ? eng35GivesKeyOf(f) : null; if(f === k0 && !(gk === k0 || (v && typeof v === 'object'))) return; if(!out.has(f)) out.set(f, new Set()); out.get(f).add(k0 + ':' + JSON.stringify(v)); };
  const e = d.effects || {}; Object.keys(e).forEach(k=> add(k, e[k]));
  const ls = d.levelSkills || {}; Object.keys(ls).forEach(L=>{ const o = ls[L] || {}; Object.keys(o).forEach(k=> add(k, o[k])); });
  return out;
}
function eng35AliasOf(k){ const L = eng35Lib(); return L ? L.aliasOf(k) : null; }
function eng35GivesText(o){
  if(o == null || typeof o !== 'object' || Array.isArray(o)) return Array.isArray(o) ? '[' + o.join(', ') + ']' : String(o);
  const ks = Object.keys(o);
  if(ks.length && ks.every(k=> o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]))) return ks.map(k=> k + ' ' + eng35GivesText(o[k])).join(' · ');
  const parts = []; if('attack' in o || 'health' in o) parts.push('+' + (Number(o.attack) || 0) + '/+' + (Number(o.health) || 0));
  ks.filter(k=> k !== 'attack' && k !== 'health').forEach(k=>{ let lb = k; try{ const p = skillDefOf(k); if(p && p.label) lb = p.label; }catch(e){} parts.push(lb + (o[k] === true ? '' : ' ' + (typeof o[k] === 'object' ? eng35GivesText(o[k]) : o[k]))); });
  return '{' + parts.join(', ') + '}';
}
function eng35TipHide(t){ if(eng35TipEl) eng35TipEl.hidden = true; if(t && t.removeAttribute) t.removeAttribute('aria-describedby'); }
function ms1Act(){ return ensureGroup("admin").then(()=> ms1Act.apply(this, arguments)); }
function mapskClash(top){ const own = mapTableSet(top), fit = mapskAff(top), keep = MAPSK_KEEP[top] || [], n = mapNumberOf(top); return new Set((MAPSK_CLASH[MAP_BIOME_OF[top]] || []).filter(k=> !own.has(k) && !fit.has(k) && !keep.includes(k)).concat(n != null && n <= 40 ? Object.keys(MAPSK_DNI) : [])); }
function mapskUnique(key){ const C = SKILL_CLASSES || {}, has = l=> (l || []).some(e=> (e && e.id || e) === key); return has(C.lord) ? 'lord' : has(C.signature) ? 'sig' : ''; }
function ui34ClaudePicks(mapId, defs, exclude, room){
  const maps = typeof ui22McMaps === 'function' ? ui22McMaps(mapId).filter(Boolean) : [], cn = (typeof CLAUDE_NEW !== 'undefined' && CLAUDE_NEW) || {}, picks = [], seen = new Set();
  const add = (id, theme)=>{ const d = defs[id]; if(id && !seen.has(id) && d && !d.token && !d.test){ seen.add(id); picks.push({id, d, theme: theme || ''}); } };
  maps.forEach(m=> ((cn.theme5 || {})[m.id] || []).forEach(e=> add(e.id, '')));
  const labels = new Set(maps.map(m=>{ if(!m.sub){ const n = mapNumberOf(m.id); return n == null ? '' : String(n); } const k = ((m.nodes || [])[0] || {}).key || ''; return k.replace(/-[^-]+$/, ''); }).filter(Boolean));
  Object.keys(cn.skillrec || {}).filter(l=> labels.has(l)).forEach(l=> cn.skillrec[l].forEach(e=> add(e.id, '')));
  maps.forEach(m=>{ const e = (cn.content17 || {})[m.id]; ((e && e.groups) || []).slice().sort((a, b)=> (b.current ? 1 : 0) - (a.current ? 1 : 0)).forEach(g=> (g.picks || []).forEach(q=> add(q.id, g.theme))); });
  const by = new Map();
  picks.forEach(pk=> ui18CardSkillKeys(pk.d).forEach(({key})=>{ if(exclude.has(key) || !ui34DefOk(key)) return; let e = by.get(key); if(!e){ e = {key, p: skillDefOf(key), n: 0, card: pk.d.name || pk.id, theme: pk.theme, at: by.size}; by.set(key, e); } e.n++; }));
  return [...by.values()].sort((a, b)=> (b.n - a.n) || (a.at - b.at)).slice(0, Math.max(0, room || 0));
}
function ui22McRewardsHTML(mapId, defs, ok){
  const roleLabel = {reward: TX('ui.ui22-role-reward'), first: TX('ui.ui22-role-first'), challenge: TX('ui.ui22-role-challenge')};
  const fights = [];
  [mpIsSub(mapId) ? mpMapById(mapId) : mpMapById(mpTopOf(mapId))].filter(Boolean).forEach(map=> (map.nodes || []).forEach(node=>{
    const own = nodeRewardCardIds(map.id, node.key).concat(rw3NodeIds(map.id, node.key)).filter(ok), pack = nodeFirstPackCardIds(map.id, node.key).filter(id=> ok(id) && !own.includes(id));
    const items = own.map(id=> ({id, role: cardRewardIsChallenge(map.id, node, id) ? 'challenge' : 'reward'})).concat(pack.map(id=> ({id, role: 'first'})));
    if(items.length) fights.push({code: skirmishCode(map.id, node.key), name: node.name || '', icon: node.icon || '', items});
  }));
  const body = fights.length ? `<div class="vis4-mc-row rv1-row ui40-row ui22-row">${fights.map(f=> f.items.map(x=> ui22McTile(x.id, defs, x.role, roleLabel[x.role], f)).join('')).join('')}</div>` : '';
  return `<section class="pk1-mc-sec rv2-panel ui22-rewards" id="ui22McRewards"><h3>${escapeHtml(TX('ui.ui22-rewards-title'))} <small>${fights.length}</small></h3>${body || `<p class="panel-sub">–</p>`}</section>`;
}
function ui47AdminOf(top){ const l = UI47_ADMIN_ADD[top]; return Array.isArray(l) ? l.filter(x=> typeof x === 'string' && x) : []; }
function rw3Fights(key){ const m = mpMapById(key); return ((m && m.nodes) || []).filter(n=> (n.kind || 'skirmish') === 'skirmish' && !n.tower && !n.virtual); }
function rw3FreeTileHTML(r, defs){
  const d = defs[r.id], s = r.src, pill = (cls, t, tip)=> `<b class="rv2-pill ${cls}"${tip ? ` title="${escapeAttr(tip)}"` : ''}>${t}</b>`;
  const chip = !s ? pill('rw3-none', '⚠ ' + escapeHtml(TX('ui.rw3-no-free'))) : s.general ? pill('rw3-src', '🍼 ' + escapeHtml(TX('ui.rw3-general')), TX('ui.rw3-where-general')) : s.code ? pill('rw3-src', '📍 ' + escapeHtml(s.code), TX('ui.rw3-elsewhere', {code: s.code})) : pill('rw3-src', escapeHtml(s.txt), s.tip || s.txt);
  const add = s ? '' : `<button type="button" class="btn small rw3-add" data-rw3-free="${escapeAttr(r.id)}">➕ ${escapeHtml(TX('ui.rw3-add'))}</button>`;
  return `<div class="ui37-tile ui39-tile rw3-ftile${s ? '' : ' is-noFree'}" data-rw3-fid="${escapeAttr(r.id)}">${ui39PlainTileHTML(r.id, defs, '')}<span class="ui37-pills">${chip}</span>${add}${rw3IsReward(d) || rw3IsBaby(d) ? rw3CtlHTML(RW3_FREE_MAP, r.id, d, true) : ''}</div>`;
}
function rw3FreeHTML(mapId, defs){
  if(!adminModeEnabled || (mapId !== RW3_FREE_MAP && mapId !== 'mtut')) return '';
  const rows = rw3FreeRows(defs).sort((a, b)=> (a.src ? 1 : 0) - (b.src ? 1 : 0) || String(defs[a.id].name).localeCompare(defs[b.id].name)), none = rows.filter(r=> !r.src).length;
  return `<section class="pk1-mc-sec rv2-panel rw3-free" id="rw3Free"><h3>${escapeHtml(TX('ui.rw3-free-title'))} <small>${rows.length}</small>${none ? ` <small class="rw3-none-n">⚠ ${none}</small>` : ''}</h3><div class="vis4-mc-row rv1-row ui40-row">${rows.map(r=> rw3FreeTileHTML(r, defs)).join('')}</div></section>`;
}
function ui37StatusText(){ return !ui37Status ? '' : ui37Status.ok ? '☁️ ' + TX('ui.ui37-saved-cloud') : '💾 ' + TX('ui.ui37-saved-local'); }
function ui14OpenerHold(map, node, isBoss, isElite, lair){
  const key = (map ? map.id : '') + ':' + (node && node.key), now = Date.now(), last = showVersusOpener.last;
  const repeat = !!(last && last.key === key && now - last.t < 5*60*1000); showVersusOpener.last = {key, t: now}; ui14OpenerHold.repeat = repeat;
  return repeat ? 1200 : lair ? 5000 : isBoss ? 4200 : isElite ? 3800 : 3400;
}
function sbLoad(){ const def = Object.assign({}, SB_V3_DEFAULTS, {skills:SB_DEFAULT_SKILLS, halfMiss:SB_HALF_MISS});
  let saved = null; try{ saved = JSON.parse(localStorage.getItem(SB_KEY)||'null'); }catch(e){}
  if(!saved){ for(const k of [SB_KEY_V5, SB_KEY_V3, SB_KEY_V2]){ try{ const old = JSON.parse(localStorage.getItem(k)||'null'); if(old){ saved = {}; if(old.skills) saved.skills = old.skills; if(old.halfMiss) saved.halfMiss = old.halfMiss; break; } }catch(e){} } }
  const out = Object.assign(def, saved && typeof saved === 'object' ? saved : {});
  if(Array.isArray(SKILL_COSTS_TABLE.halfMiss)) out.halfMiss = SKILL_COSTS_TABLE.halfMiss.slice();
  return out; }
function sbBudgetAt(d, cfg, lv){
  const g = k=> cfg[k] == null ? SB_V3_DEFAULTS[k] : cfg[k], L = Math.max(0, Number(lv)||0), c = {};
  ['base', 'perRarity', 'perWait', 'perWait2', 'perLumber', 'perLumber2', 'perRitual', 'perMap', 'levelLinDiv', 'levelDiv', 'zeroPenalty', 'scale', 'plainBonus', 'lightBonus', 'fragileUse'  ].forEach(k=> c[k] = g(k));
  let om = 0; try{ om = cardObtainMap(d); }catch(e){}
  return Math.round(BramblewoodBudget.nAt(BramblewoodBudget.baseOf(Object.assign({}, d, {obtainMap: om}), c), L, c) * BramblewoodBudget.nMultOf((d && d.effects) || {}, c) * 100) / 100;
}
function testKitPickFiller(pool){
  if(testKit.others==='dummy' || !pool.length) return TESTKIT_DUMMY_ID;
  return pool[Math.floor(Math.random()*pool.length)];
}
function testKitLogDivider(text){ pushLog({type:'tkDivider', text}); }
function fxlRetype(v, to){ const T = fxlKnownTypes(); if(typeof v === 'string') return T.has(v) ? to : v; if(Array.isArray(v)) return v.map(x=> fxlRetype(x, to)); if(v && typeof v === 'object'){ const o = {}; Object.keys(v).forEach(k=> o[k] = fxlRetype(v[k], to)); return o; } return v; }
function fxlSkillEffects(sd){
  const e = {}; let from = null;
  const real = fxlRealSkillValue(sd);
  const chance = (()=>{ try{ return /%/.test(String(sd.desc(50, 1, {}))); }catch(_){ return false; } })();
  if(FXL_CHANCE_TWO.has(sd.key)) sd.apply(e, [100, 2]);
  else if(sd.key === 'explode') sd.apply(e, [1, 5]);
  else if(real){ Object.assign(e, fxlRetype(real.raw, sd.key === 'defiance' ? FXL_FOE_TYPE : FXL_MY_TYPE)); from = real.from; if(chance && sd.kind === 'number') e[sd.key] = 100; }
  else {
    const opts = (()=>{ try{ const o = typeof sd.selectOptions === 'function' ? sd.selectOptions() : sd.selectOptions; return Array.isArray(o) ? o : []; }catch(_){ return []; } })();
    const v = sd.kind === 'boolean' ? true : sd.kind === 'number' ? (chance ? 100 : (FXL_NUMBER_DEFAULTS[sd.key] || 3)) : sd.kind === 'twoNumber' ? [2, 2] : sd.kind === 'select' ? ((opts[0] && opts[0].value) || true)
      : sd.kind === 'grant' ? (sd.key === 'diurnalGrant' ? 'evasive, thorns 1' : sd.key === 'nocturnalGrant' ? 'evasive, regen 2' : 'regen 2, thorns 2') : sd.kind === 'grant2' ? ['+2/+2, evasive', 'armor 2']   : sd.kind === 'transform' ? ['', 'night', 'regen 2, thorns 2'] : sd.kind === 'ritual' ? [1, 1, 1]
      : sd.kind === 'selectNumber' ? [(opts[0] && opts[0].value) || 'damage', 3] : sd.kind === 'text' ? (()=>{ const pd = PASSIVE_DEFS.find(p=> p.key === sd.key); return pd && pd.placeholder ? String(pd.placeholder).split('·')[0].trim() : undefined; })() : sd.kind === 'types' ? [sd.key === 'defiance' ? FXL_FOE_TYPE : FXL_MY_TYPE] : sd.kind === 'cardCount' ? {defId: FXL_IDS.ally2, count: 1} : undefined;
    if(v === undefined) return {e, from, unsupported:`No card uses it yet and its value (${sd.kind}) can't be guessed.`};
    try{ sd.apply(e, v, 2); }catch(err){ return {e, from, unsupported:'Its value could not be applied.'}; }
  }
  if(!Object.keys(e).length) return {e, from, unsupported:'It writes nothing onto a card.'};
  return {e, from};
}
function fxlPrepare(entry){
  const sc = fxlScenario(entry);
  if(!sc.unsupported && sc.steps && sc.steps[0] && sc.steps[0].spawn === 'subject' && !sc.withhold) sc.withhold = 'subject';
  if(!sc.unsupported && !(entry.field && (!sc.rules || !Object.keys(sc.rules).length || entry.field.visual))){
    const seeds = [4242, 777, 1234]; let same = true;
    for(const s of seeds){ const w = fxlProbe(sc, false, null, s), wo = entry.field ? fxlProbe(Object.assign({}, sc, {rules:null}), false, null, s) : fxlProbe(sc, true, null, s); if(w.error){ sc.unsupported = 'The engine threw: ' + w.error.message; break; } if(w.both !== wo.both){ same = false; break; } }
    if(!sc.unsupported && same) sc.quiet = true;
  }
  return sc;
}
function fxlReset(){ fxlRequest(()=>{ fxlBuildStage(); renderPlay(); }); }
async function fxlRunStep(m, step){
  const E = m.engine, P = m.players, so = m.sideOf, roles = fxLib.roles, sc = fxLib.sc;
  if(step === 'round'){ await resolveRound(); return; }
  if(step.spawn){
    const u = [...sc.mine.map(x=> [1, x]), ...sc.foes.map(x=> [2, x])].find(([, x])=> x.role === step.spawn); if(!u) return;
    const events = [];
    const c = fxlPlace(E, P, so, u[0], step.spawn, u[1].slot, m.stats, events); if(!c) return;
    roles[step.spawn] = c.uid; c.wait = sc.wait[step.spawn] != null ? sc.wait[step.spawn] : 0;
    SoundKit.play();
    renderBoard(); renderHUD();
    await sleep(Math.round(500 / (m.speedMult||1)));
    for(const ev of events){ pushLog(ev); try{ renderVfxForEvent(ev); }catch(e){} await sleep(delayForEvent(ev, null)); }
    renderBoard(); renderHand(); renderHUD();
    await sleep(Math.round(400 / (m.speedMult||1)));
    return;
  }
  await resolveRound({manual:true, run: events=>{
    if(step.kill) E.debugDamage(P, so, roles[step.kill], 99999, m.stats, events);
    else if(step.dmg) E.debugDamage(P, so, roles[step.dmg], step.n || 5, m.stats, events);
    else if(step.heal) E.debugHeal(P, so, roles[step.heal], step.n || 3, m.stats, events);
    else if(step.attack) E.debugAttack(P, so, roles[step.attack], m.stats, events);
    else if(step.fire) E.debugFireTrigger(P, so, roles.subject, step.fire, m.stats, events);
    return false;
  }});
}
function packsetSetCut(){ return ensureGroup("admin").then(()=> packsetSetCut.apply(this, arguments)); }
function adminu1Level(r){ if(r.tutorial_done === false) return 0; if(r.xp == null || isNaN(Number(r.xp))) return null; try{ return levelFromXp(Number(r.xp)).level; }catch(e){ return null; } }
function adminu1Map(r){
  const ids = Array.isArray(r.maps_cleared) ? r.maps_cleared : []; let best = -1, map = null;
  (typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : []).forEach((m, i)=>{ if(ids.includes(m.id) && i > best){ best = i; map = m; } });
  return {idx: best, label: map ? (map.icon || '') + ' ' + map.name : ''};
}
function onlineRaidBossCardHTML(boss){
  const deckLine = boss.stats && boss.stats.deck ? Object.keys(boss.stats.deck).length + ' card types' : '';
  const locked = !isSignedIn();
  const maxHp = (boss.stats&&boss.stats.hqHp) || 200;
  const curHp = boss.current_hp!=null ? boss.current_hp : maxHp;
  const hpPct = Math.max(0, Math.min(100, Math.round((curHp/maxHp)*100)));
  return `<div class="conquest-node kind-raidboss online-raid-node" data-bossid="${escapeHtml(boss.id)}">
    <div class="cn-ico">${raidBossIconHTML(boss, '🐲')}</div>
    <div class="cn-kind">Strength ${boss.strength}</div>
    <div class="cn-name">${escapeHtml(boss.name)}</div>
    <div class="cn-hp">🏰 ${curHp}/${maxHp} HP</div>
    <div class="raid-boss-hp-bar" title="${curHp}/${maxHp} HP remaining"><div class="raid-boss-hp-bar-fill" style="width:${hpPct}%"></div></div>
    <div class="rp-blurb">${escapeHtml(boss.blurb||'')}</div>
    <button class="btn small primary cn-fight" data-bossid="${escapeHtml(boss.id)}">${locked?'🔒 Sign in to fight':`⚔️ Fight (${escapeHtml(rankLabel('collection'))})`}</button>
  </div>`;
}
function deckCopyLimit(id, defs){
  defs = defs || getCardDefs(); const d = defs[id]; if(!d) return 0;
  return Math.max(0, Math.min(maxCopiesForRarity(((defs[editionRootId(d)] || d).rarity)), maxCopiesForRarity(d.rarity), ownedCopiesOf(id)));
}
function lookLabel(id, key){ if(key === 'shiny') return '✦ Shiny'; const sk = key.slice(5), k = window.UnitFX && UnitFX.SKINS[sk]; return '🎨 ' + ((k && k.name) || 'Alt art'); }
function lookStock(id){
  const total = ownedCopiesOf(id), shiny = Math.min(shinyCopiesOwned(id), total === Infinity ? 99 : total), skins = {};
  skinsOwnedFor(id).forEach(k=> skins[k.id] = 1);
  return {total, shiny, skins, plain: total === Infinity ? Infinity : Math.max(0, total - shiny)};
}
function deckLimitChipHTML(id, used){
  const d = getCardDefs()[id]; if(!d || id === HERO_ID) return '';
  const cap = maxCopiesForRarity(d.rarity), tip = TX('ui.pg-limit-tip', {n: used | 0, cap, rarity: _t(rarityDef(d.rarity || 'common').label), owned: ownedCopiesOf(id)});
  return `<span class="pg-limit ${(used|0) >= cap ? 'is-max' : ''}" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">${used|0}/${cap}</span>`;
}
function neFanRefresh(){
  if(!neFanState || !neFanState.el || !neFanState.el.isConnected){ neFanState = null; return; }
  const host = document.querySelector(`#myDeckPool [data-ne-fan="${cssEsc(neFanState.id)}"]`); if(!host){ neFanClose(); return; }
  neFanState.host = host; neFanState.el.innerHTML = neFanHTML(neFanState.id); try{ decorateHolo(neFanState.el); }catch(e){} neFanPlace(neFanState.el, host);
}
function neWirePoolFan(pool){
  if(!pool) return;
  pool.querySelectorAll('[data-ne-fan]').forEach(host=>{ const id = host.dataset.neFan; let lp = null, sx = 0, sy = 0;
    host.addEventListener('pointerenter', e=>{ if(e.pointerType !== 'mouse') return; if(neFanState && neFanState.id === id){ clearTimeout(neFanState.t); return; }
      clearTimeout(host._neT); host._neT = setTimeout(()=> neFanOpen(id, host), 260); });
    host.addEventListener('pointerleave', e=>{ if(e.pointerType !== 'mouse') return; clearTimeout(host._neT); if(neFanState && neFanState.id === id) neFanLater(); });
    host.addEventListener('pointerdown', e=>{ if(e.pointerType === 'mouse') return; sx = e.clientX; sy = e.clientY; clearTimeout(lp);
      lp = setTimeout(()=>{ lp = null; host._neLP = Date.now(); neFanOpen(id, host); try{ navigator.vibrate && navigator.vibrate(12); }catch(_){} }, 450); });
    host.addEventListener('pointermove', e=>{ if(lp && Math.hypot(e.clientX - sx, e.clientY - sy) > 10){ clearTimeout(lp); lp = null; } });
    ['pointerup', 'pointercancel'].forEach(k=> host.addEventListener(k, ()=>{ clearTimeout(lp); lp = null; }));
    host.addEventListener('click', e=>{ if(Date.now() - (host._neLP || 0) < 700){ e.stopPropagation(); e.preventDefault(); } }, true);
    host.addEventListener('contextmenu', e=>{ if(Date.now() - (host._neLP || 0) < 1500){ e.stopPropagation(); e.preventDefault(); } }, true); });
}
function ui35PoolTileHTML(id, defs){
  const d = defs[id], owned = ownedCopiesOf(id), used = neDeckUsed(id), left = owned === Infinity ? Infinity : Math.max(0, owned - used), full = neDeckFull(id, defs);
  const tip = d.name + (owned === Infinity ? '' : ' \u00b7 ' + TX('ui.ui35-pool-left', {left, owned})) + ' \u00b7 ' + TX('ui.ui35-pool-how');
  return `<button type="button" class="ui35-pool-tile${full ? ' is-spent ne-full' : ''}${(myDeckCounts[id] | 0) > 0 ? ' has-in' : ''}" draggable="true" data-defid="${escapeAttr(id)}" title="${escapeAttr(tip)}" aria-label="${escapeAttr(d.name + (owned === Infinity ? '' : ', ' + TX('ui.ui35-pool-left', {left, owned})))}">${cardChipHTML(d, {noDefid: true})}<b class="ui35-n">\u00d7${left === Infinity ? '\u221e' : left}</b></button>`;
}
function startMatch(mode, opts){
  opts = opts || {};
  if(expeditionGuardStart(()=> startMatch(mode, opts))) return;
  const standard = opts.standard != null ? !!opts.standard : (standardFormatOn() && (mode==='ai' || mode==='pc' || mode==='gauntlet'));
  if(standard){
    const sd = loadStandardDeck();
    if(deckTotal(sd)!==DECK_SIZE){ showToast(TX('toast.your-standard-deck-has-cards-it', {v1: deckTotal(sd), DECK_SIZE}), 'warn'); openStandardDeckBuilder(); return; }
    standardMatchActive = true; _stdDefsCache = null;
    return startMatchInner(mode, opts, sd);
  }
  standardMatchActive = false;
  return startMatchInner(mode, opts, null);
}
function startMatchInner(mode, opts, standardDeck){
  const myDeckCounts = standardDeck || window.__bwMainDeck();
  if(deckTotal(myDeckCounts)!==DECK_SIZE){
    showToast(TX('toast.your-main-deck-has-cards-it-3', {v1: deckTotal(myDeckCounts), DECK_SIZE}), 'warn');
    return;
  }
  if(!deckRankOkOrWarn(myDeckCounts, deckLeaderIds())) return;
  const arenaRuleset = todaysArenaRuleset();
  const arenaMode = opts.caged ? 'open' : (arenaRuleset.battleMode || 'open');
  const myFightDeck = standardDeck ? myDeckCounts : ownedDeckForMatch(myDeckCounts);
  let asyncGhost = null, asyncStage = null;
  if(mode==='pvp'){
    if(!Ghosts) return;
    if(!usePvpTicket()){ if(standardDeck){ standardMatchActive = false; _stdDefsCache = null; } showToast(TX('toast.no-pvp-tickets-left-one-comes', {PVP_TICKETS_PER_DAY}), 'warn'); return; }
    asyncStage = pvpStageForRating(rankPoolRating());
    try{ fxHook('pvpTicketUsed'); }catch(e){}
    try{ dialogueDock(); const dk = document.getElementById('dialogueDock'); if(dk && dk._setCollapsed) dk._setCollapsed(true); }catch(e){}
    setDialogueFlag('rel2_pvp_seen', true);
    asyncGhost = pickPvpStranger(currentMatchSeed, standardDeck || null).opponent;
    if(asyncGhost && !standardDeck) asyncGhost = pvpLevelStranger(asyncGhost, mainDeckLevel(myDeckCounts, matchLeaderId()));
    recordMyPvpDeck(standardDeck || null);
  }
  if(mode==='async' && Ghosts){
    const run = loadAsyncRun() || Ghosts.newAsyncRun(Date.now());
    asyncStage = run.wins;
    asyncGhost = Ghosts.pickOpponent(asyncStagePool(asyncStage), currentMatchSeed, run.faced);
    if(asyncGhost){ run.faced = (run.faced||[]).concat([asyncGhost.owner]); saveAsyncRun(run); }
  }
  const engine = makeSimEngine(getCardDefs(), nextMatchRng(), {recordEvents:true, rules: arenaRuleset.rules, battleMode: arenaMode});
  const sideOf = id=> id===1?'A':'B';
  const myCharacter = myCastleDef();
  const DEFAULT_DECK = {'otter-centurion':3,'bee-knight':5,'bee-drone':3,'dolphin-knight':3,'caustic-scorpion':3,'ent':1,'yeti':1,'scraper-of-skies':1}  ;
  const players = {
    1: engine.newPlayer(1, myFightDeck, myCharacter),
    2: null,
  };
  players[2] = engine.newPlayer(2, (mode==='ai'||mode==='gauntlet') ? randomAiDeck() : (asyncGhost ? asyncGhost.deck : DEFAULT_DECK), brambleChar(CHARACTER_DEFS['castle']));
  if(asyncGhost && Array.isArray(asyncGhost.leaders) && asyncGhost.leaders.length && canLeadDef(getCardDefs()[asyncGhost.leaders[0]])) dealPlayerLeader(players[2], asyncGhost.leaders[0], getCardDefs());
  const deckTotals = {1: players[1].deck.length, 2: players[2].deck.length};
  const stats = {};
  engine.draw(players[1], 3, 'A', stats, []);
  engine.draw(players[2], 3, 'B', stats, []);
  if(arenaRuleset.secondDraw || (arenaRuleset.rules && arenaRuleset.rules.actions > 1)){ const second = mode==='pvp' ? 1 : 2; engine.applySecondPlayerBonus(players[second], second===1 ? 'A' : 'B', stats, []); }
  let caged = null;
  if(opts.caged){
    const myLeader = matchLeaderId() || 'wandering-traveller';
    const enemyCounts = Object.fromEntries(players[2].deck.concat(players[2].hand.map(h=> h.defId)).reduce((mm, id)=> mm.set(id, (mm.get(id)||0)+1), new Map()));
    const A = mainDeckLevel(myDeckCounts, myLeader), B = deckLevelFrom(enemyCounts, id=> cardBaseLevel(CARD_DEFS_BASELINE[id] || getCardDefs()[id]), []);
    const level = Math.max(0, Math.min(10, Math.round((A + B) / 100))), hp = engine.cageHpForLevel(level);
    engine.placeCage(players, id=> id===1?'A':'B', 2, 1, 4, myLeader, hp, []);
    if(mode==='pc') engine.placeCage(players, id=> id===1?'A':'B', 1, 2, -4, 'wandering-traveller', hp, []);
    caged = {level, hp, A, B};
  }
  storyBeforeFight();
  matchState = {engine, players, sideOf, stats, over:false, winner:0, selectedUid:null, log:[], round:1, resolving:false, arenaRuleset, caged, battleMode: arenaMode,
    mode: mode==='pc' ? 'pc' : (mode==='async' ? 'async' : (mode==='pvp' ? 'pvp' : (mode==='gauntlet' ? 'gauntlet' : 'ai'))), active:1, turnDone:{1:false,2:false}, awaitingPass:false, deckTotals, speedMult:1,
    standard: !!standardDeck, leaderDefId: standardDeck ? null : matchLeaderId(), leaderUid: null, asyncGhost, asyncStage, pvpGhost: mode==='pvp' ? asyncGhost : null, pvpStage: mode==='pvp' ? asyncStage : null};
  if(mode==='pvp') rankOpen('collection', matchUidOf(matchState), asyncGhost && asyncGhost.source === 'player' ? asyncGhost.owner : null);
  lastBoardSig = {1:null, 2:null};
  knownBoardUids = new Set();
  if(mode==='async' || mode==='pc' || mode==='ai' || mode==='gauntlet' || mode==='pvp'){
    const r = seededRng(currentMatchSeed ^ 0x5eed);
    const me = {name: (myProfile && myProfile.name) || 'You', deck: (getActiveDeck()||{}).name || 'My Deck', avatar: loadAvatar()};
    if(standardDeck) try{ me.level = deckLevelFrom(standardDeck, id=> cardBaseLevel(CARD_DEFS_BASELINE[id] || getCardDefs()[id]), []); me.deck = 'Standard deck'; }catch(e){}
    const oppDeckCounts = Object.fromEntries(matchState.players[2].deck.concat(matchState.players[2].hand).map(c=> typeof c==='string' ? c : c.defId).reduce((mm,id)=> mm.set(id,(mm.get(id)||0)+1), new Map()));
    const opp = mode==='pc'
      ? {name:'Player 2', deck: deckNameFromCounts(DEFAULT_DECK, r), avatar: randomOpponentAvatar(r)}
      : asyncGhost ? {name: asyncGhost.name, deck: deckNameFromCounts(asyncGhost.deck, r) + (mode==='pvp' && asyncGhost.rating ? ` · ${rankPtsLabel(rankFromRating(asyncGhost.rating))} · Lv ${asyncGhost.deckLevel||'?'}` : ''), avatar: asyncGhost.avatar || randomOpponentAvatar(r)}
      : {name: (mode==='ai'||mode==='gauntlet') ? 'Computer' : VS_OPPONENT_NAMES[Math.floor(r()*VS_OPPONENT_NAMES.length)], deck: deckNameFromCounts((mode==='ai'||mode==='gauntlet') ? oppDeckCounts : DEFAULT_DECK, r), avatar: randomOpponentAvatar(r)};
    if(mode==='pc') me.name = (myProfile && myProfile.name) ? myProfile.name+' (P1)' : 'Player 1';
    matchState.opponentName = opp.name;
    showVsScreen(me, opp).then(()=>{ if(matchState && matchState.mode==='pvp') aiActNow(); renderPlay(); const mm = matchState; if(mm && mm.aiArrivalEvents) waitForBoardEntrances(1400).then(()=> replayAiArrivalEvents(mm)); });
    return;
  }
  renderPlay();
}
function noteMatchReturnSpot(){
  try{ const wrap = document.getElementById('appWrap'); if(matchReturnSpot || (wrap && wrap.classList.contains('in-match'))) return;
    const main = document.querySelector('#view-play .conquest-main'), sub = document.querySelector('#playSubBody');
    matchReturnSpot = {tab: currentTab, sub: playSubTab, map: typeof conquestSelectedMap !== 'undefined' ? conquestSelectedMap : null, y: window.scrollY,
      mainTop: main ? main.scrollTop : null, mainLeft: main ? main.scrollLeft : null, subTop: sub ? sub.scrollTop : null}; }catch(e){}
}
function castleCharOf(m, pid){
  const pl = m.players[pid];
  const ldId = m.battleMode==='gladiator' && m.gladiatorLeaderDefs && m.gladiatorLeaderDefs[pid];
  const d = ldId && getCardDefs()[ldId];
  if(!d) return pl.character;
  return {...d, id:'gladiator-leader-'+pid, name:`👑 ${d.name} (Leader)`};
}
function u3TurnFlash(m){
  if(!m || m.over || !m.raidRoundCap || matchState !== m) return;
  const off = m.coopRoundOffset | 0  , cap = (m.raidRoundCap|0) - off, n = Math.max(1, Math.min(cap, (m.round || 1) - off)); if(m._u3TurnSeen === n) return;
  const from = m._u3TurnSeen; m._u3TurnSeen = n;
  const pill = document.querySelector('.battlefield .bf-hp[data-hpribbon="B"] .bf-turn-pill.raid-clock'); if(!pill || !pill.getClientRects().length) return;
  const r = pill.getBoundingClientRect();
  document.querySelectorAll('.u3-turn-flash').forEach(e=> e.remove());
  const left = cap - n + 1, warn = left > 3 ? '' : left <= 1 ? TX('ui.u3-last-turn') : TX('ui.u3-turns-left', {n: left});
  const roll = from != null && from !== n && !reducedMotion();
  const el = document.createElement('div'); el.className = 'u3-turn-flash' + (left <= 1 ? ' is-last' : ''); el.setAttribute('role', 'status');
  el.innerHTML = `<span class="u3tf-pill"><span class="u3tf-roll">${roll ? `<span class="u3tf-old">${escapeHtml(TX('ui.u3-turn', {n: from}))}</span>` : ''}<span class="u3tf-new">${escapeHtml(TX('ui.u3-turn', {n}))}</span></span></span>${warn ? `<span class="u3tf-warn">${escapeHtml(warn)}</span>` : ''}`;
  el.style.left = (r.left + r.width/2).toFixed(1) + 'px'; el.style.top = (r.top + r.height/2 - 11).toFixed(1) + 'px';
  document.body.appendChild(el);
  const total = 260 + 420 + U3_TURN_HOLD_MS + 380;
  if(!el.animate){ el.style.opacity = '1'; setTimeout(()=> el.remove(), total); return; }
  const fade = el.animate([{opacity:0}, {opacity:1, offset:260/total}, {opacity:1, offset:(total - 380)/total}, {opacity:0}], {duration:total, easing:'linear', fill:'forwards'});
  fade.onfinish = ()=> el.remove();
  if(roll){ const o = el.querySelector('.u3tf-old'), nw = el.querySelector('.u3tf-new'), pl = el.querySelector('.u3tf-pill');
    o.animate([{transform:'translateY(0)', opacity:1}, {transform:'translateY(0)', opacity:1, offset:.45}, {transform:'translateY(-110%)', opacity:0}], {duration:620, easing:'ease-in', fill:'forwards'});
    nw.animate([{transform:'translateY(110%)', opacity:0}, {transform:'translateY(110%)', opacity:0, offset:.45}, {transform:'translateY(0)', opacity:1}], {duration:620, easing:'cubic-bezier(.2,1.4,.4,1)', fill:'forwards'});
    pl.animate([{transform:'scale(1)'}, {transform:'scale(1)', offset:.55}, {transform:'scale(1.16)', offset:.75}, {transform:'scale(1)'}], {duration:820, easing:'ease-out'}); }
}
function pl2RibbonFill(rib, f, side, pct, prevPct){
  const m = matchState; m._ribPct = m._ribPct || {};
  const was = f.dataset.pl2pct != null ? Number(f.dataset.pl2pct) : (m._ribPct[side] != null ? m._ribPct[side] : (prevPct != null ? prevPct : (isFinite(parseFloat(f.style.width)) ? parseFloat(f.style.width) : pct)));
  m._ribPct[side] = pct; f.dataset.pl2pct = pct.toFixed(2);
  const track = f.parentElement;
  if(reducedMotion() || Math.abs(was - pct) < .05 || !f.animate){ f.style.width = pct.toFixed(1) + '%'; return; }
  f.style.transition = 'none'; f.style.width = pct.toFixed(1) + '%';
  try{ f.getAnimations().forEach(a=> a.cancel()); }catch(e){}
  const easeMs = ribEaseMs((was - pct) / 100 * ((m.players[side === 'A' ? 1 : 2].hq || {}).maxHp || 0));
  f.animate([{width: was.toFixed(2) + '%'}, {width: pct.toFixed(2) + '%'}], {duration: easeMs, easing: 'cubic-bezier(.22,.8,.3,1)'});
  if(pct < was && track){
    let chip = track.querySelector(':scope > .pl2-hp-chip');
    if(!chip){ chip = document.createElement('span'); chip.className = 'pl2-hp-chip'; chip.setAttribute('aria-hidden', 'true'); track.insertBefore(chip, track.firstChild); }
    const from = chip.getAnimations().length ? Math.max(was, parseFloat(getComputedStyle(chip).width) / Math.max(1, track.clientWidth) * 100) : was;
    chip.getAnimations().forEach(a=> a.cancel());
    chip.animate([{width: from.toFixed(2) + '%', opacity: 1}, {width: from.toFixed(2) + '%', opacity: 1, offset: .22}, {width: pct.toFixed(2) + '%', opacity: .85}], {duration: Math.max(640, easeMs + 220), easing: 'cubic-bezier(.45,0,.3,1)', fill: 'forwards'});
  }
}
function boardOrderOf(m, pid){
  const pl = m.players[pid];
  if(isSlotMatch(m)) return allCardsOnBoard(pl).slice().sort((a,b)=> (a.slot||0)-(b.slot||0)).map(c=> ({uid:c.uid, p:c.slot||0}));
  const list = [...pl.row.left].reverse().concat(pl.row.center, pl.row.right).filter(c=> c.hp>0);
  return list.map((c,k)=> ({uid:c.uid, p:(k+1) - list.length/2}));
}
function stampedeExpected(atk, hp, armor){ return Math.max(0, (Number(atk)||0) - Math.max(0, Number(armor)||0) - Math.max(0, Number(hp)||0)); }
function facingCardBusy(c){
  const t = c.querySelector('.card-tile');
  return c.matches('.landing-impact, .bee-landing, .is-entering, .entering, .ghost-preview') || c.style.position==='absolute'
    || !!(window.gsap && (gsap.isTweening(c) || (t && gsap.isTweening(t))));
}
function wireLiveHoverSelfHeal(){
  if(mousemoveHoverWired) return;
  mousemoveHoverWired = true;
  document.addEventListener('mousemove', e=>{
    const m = matchState; if(!m || m.over) return;
    const ownRowId = viewerHandPid(m)===1 ? 'rowMine' : 'rowEnemy';
    const ownRow = document.getElementById(ownRowId);
    if(!ownRow) return;
    ownRow.classList.remove('row-dragover', 'drag-center', 'drag-side-left', 'drag-side-right');
  });
}
function speedLockedHints(){
  if(adminModeEnabled) return [];
  const have = speedSteps();
  return SPEED_GATES.filter(g=> !have.includes(g.speed) && (typeof mapIsCharted !== 'function' || mapIsCharted(g.map)))
    .map(g=> TX('ui.speed-locked', {speed: g.speed, n: g.map}));
}
function keptSpeed(){ if(!speedKeeps()) return 0; try{ return +localStorage.getItem(SPEED_KEEP_KEY) || 0; }catch(e){ return 0; } }
function mb2SpanWindow(m){
  const R = Math.max(1, (m && m._slotRange)|0), minV = Math.min(2*R + 1, m && m.raidFull ? 5 : 3);
  const occ = mb2OccupiedSlots(m) || [0, 0], cur = m && m._mb2Win;
  const roomy = w=> w.lo <= 0 && w.hi >= 0 && w.lo >= -R && w.hi <= R && w.hi - w.lo + 1 >= minV && (occ[0] > w.lo || w.lo === -R) && (occ[1] < w.hi || w.hi === R);
  if(cur && roomy(cur)) return cur;
  let lo = Math.min(0, Math.max(-R, occ[0] - 1)), hi = Math.max(0, Math.min(R, occ[1] + 1));
  if(cur){ lo = Math.min(lo, Math.max(-R, cur.lo)); hi = Math.max(hi, Math.min(R, cur.hi)); }
  const k = Math.max(-lo, hi); if(2*k + 1 - (hi - lo + 1) <= MB2_CENTRE_SLACK){ lo = -k; hi = k; }
  while(hi - lo + 1 < minV){ if(lo + hi <= 0 && hi < R) hi++; else if(lo > -R) lo--; else hi++; }
  return {lo, hi};
}
function mb2WatchFrame(bf){
  if(!bf || typeof ResizeObserver === 'undefined' || mb2WatchFrame._el === bf) return;
  if(!mb2WatchFrame._ro) mb2WatchFrame._ro = new ResizeObserver(()=>{ clearTimeout(mb2WatchFrame._t); mb2WatchFrame._t = setTimeout(()=>{ try{ if(matchState && !matchState.over && mb2FillMode(matchState) && document.getElementById('battlefieldEl') === mb2WatchFrame._el) fitBattlefieldZoom(); }catch(e){} }, 120); });
  try{ mb2WatchFrame._ro.disconnect(); mb2WatchFrame._ro.observe(bf); mb2WatchFrame._el = bf; }catch(e){}
}
function mb2FrameInnerHeight(battlefield){
  const cs = getComputedStyle(battlefield);
  return Math.max(40, battlefield.clientHeight - (parseFloat(cs.paddingTop)||0) - (parseFloat(cs.paddingBottom)||0));
}
function bfCapped(m){ return !!(m && !m.coop && !m.raidFull); }
function rzSaved(){ try{ const k = parseFloat(localStorage.getItem(RZ_SAVE_KEY)); return k >= 0 && k < 0.97 ? k : null; }catch(e){ return null; } }
function rzWrite(m){
  const inner = document.getElementById('battlefieldInner'), bf = document.getElementById('battlefieldEl'), s = m && m._rz; if(!inner || !bf || !s) return;
  if(Math.abs(s.z - 1) > 0.001){ inner.style.scale = String(s.z.toFixed(4)); inner.style.translate = `${s.tx.toFixed(1)}px ${s.ty.toFixed(1)}px`; } else { inner.style.scale = ''; inner.style.translate = ''; }
  bf.classList.toggle('rz-zoomed', s.z > 1.001);
  const b = bf.querySelector(':scope > .rz-btn'); if(b){ const lo = s.lo || 1, inn = s.z > lo + (s.max - lo) / 2; b.classList.toggle('is-in', inn); b.setAttribute('aria-pressed', inn ? 'true' : 'false'); const t = TX(inn ? 'ui.raid2-zoom-out' : 'ui.raid2-zoom-in'); b.title = t; b.setAttribute('aria-label', t); }
}
function rzWire(bf){
  if(bf.dataset.rzWired) return; bf.dataset.rzWired = '1';
  { const m0 = matchState; if(m0 && m0._rz) m0._rz.gesture = false; }
  const pts = new Map(); let pan = null, pinch = null, moved = false;
  const gz = ()=>{ const m = matchState; return rzActive(m) && m._rz ? {m, s: m._rz, g: rzGeom(m)} : null; };
  const apply = (c, z, focal)=>{
    const {m, s, g} = c; if(!g) return; const O = g.O, nz = Math.max(g.lo, Math.min(g.zmax, z));
    const tx = (focal.x - O.x) - nz * (focal.x - O.x - s.tx) / s.z, ty = (focal.y - O.y) - nz * (focal.y - O.y - s.ty) / s.z;
    const r = rzClamp(g, nz, tx, ty); s.z = r.z; s.tx = r.tx; s.ty = r.ty; s.touched = true; rzWrite(m);
    clearTimeout(rzRemember._t); rzRemember._t = setTimeout(()=> rzRemember(s), 300); };
  bf.addEventListener('wheel', ev=>{
    if(!(ev.ctrlKey || ev.metaKey)) return; const c = gz(); if(!c || !c.g || !rzUsable(c.g)) return;
    ev.preventDefault(); cancelAnimationFrame(rzTween); apply(c, c.s.z * Math.exp(-ev.deltaY * (ev.deltaMode === 1 ? 0.04 : 0.0045)), {x: ev.clientX, y: ev.clientY}); }, {passive: false});
  bf.addEventListener('pointerdown', ev=>{
    if(ev.target.closest && ev.target.closest('.rz-btn')) return; const c = gz(); if(!c || !c.g || !rzUsable(c.g)) return;
    if(!pts.size) moved = false;
    pts.set(ev.pointerId, {x: ev.clientX, y: ev.clientY});
    if(pts.size === 2){ cancelAnimationFrame(rzTween); const [a, b] = [...pts.values()]; pinch = {d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: c.s.z}; pan = null; c.s.gesture = true; moved = true;
      try{ bf.setPointerCapture(ev.pointerId); }catch(e){} }
    else if(pts.size === 1 && c.s.z > 1.02 && !(ev.target.closest && ev.target.closest('[draggable="true"], button, a, input, select, textarea'))) pan = {x: ev.clientX, y: ev.clientY, tx: c.s.tx, ty: c.s.ty, on: false, id: ev.pointerId};
  });
  bf.addEventListener('pointermove', ev=>{
    if(!pts.has(ev.pointerId)) return; pts.set(ev.pointerId, {x: ev.clientX, y: ev.clientY}); const c = gz(); if(!c || !c.g) return;
    if(pinch && pts.size >= 2){ const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y) || 1; apply(c, pinch.z * d / pinch.d, {x: (a.x + b.x) / 2, y: (a.y + b.y) / 2}); ev.preventDefault(); return; }
    if(pan && ev.pointerId === pan.id){ const dx = ev.clientX - pan.x, dy = ev.clientY - pan.y;
      if(!pan.on){ if(Math.hypot(dx, dy) < 8) return; pan.on = true; moved = true; c.s.gesture = true; cancelAnimationFrame(rzTween); c.s.touched = true; try{ bf.setPointerCapture(ev.pointerId); }catch(e){} bf.classList.add('rz-panning'); }
      const r = rzClamp(c.g, c.s.z, pan.tx + dx, pan.ty + dy); c.s.tx = r.tx; c.s.ty = r.ty; rzWrite(c.m); ev.preventDefault(); }
  });
  const up = ev=>{ if(!pts.delete(ev.pointerId)) return; const m = matchState;
    if(pts.size < 2) pinch = null; if(!pts.size){ pan = null; bf.classList.remove('rz-panning'); if(m && m._rz) setTimeout(()=>{ if(m._rz && !pts.size) m._rz.gesture = false; }, 0); }
    else if(pts.size === 1){ const [p] = [...pts.entries()]; const c = gz(); if(c && c.s.z > 1.02){ pan = {x: p[1].x, y: p[1].y, tx: c.s.tx, ty: c.s.ty, on: true, id: p[0]}; } } };
  bf.addEventListener('pointerup', up); bf.addEventListener('pointercancel', up);
  bf.addEventListener('click', ev=>{ if(moved){ moved = false; ev.stopPropagation(); ev.preventDefault(); } }, true);
  if(!rzWired){ rzWired = true; window.addEventListener('resize', ()=>{ clearTimeout(rzSync._t); rzSync._t = setTimeout(()=>{ try{ rzSync(); }catch(e){} }, 220); }); }
}
function fitBattlefieldZoomNowCore(instant){
  const rowEnemy = document.getElementById('rowEnemy'), rowMine = document.getElementById('rowMine');
  if(!rowEnemy || !rowMine) return;
  const battlefield = rowMine.closest('.battlefield');
  const inner = document.getElementById('battlefieldInner');
  if(!battlefield || !inner) return;
  wireBattlefieldPan();
  const appWrap = document.getElementById('appWrap');
  const prevScale = battlefieldScale, prevPanX = battlefieldPanX, prevCenterY = battlefieldCenterY, prevLeanX = battlefieldLeanX, prevTilt = battlefieldTilt;
  const trueBeforeTransform = inner.style.transform;
  const isDragging = battlefield.classList.contains('panning');
  function smoothIfChanged(writeFn){
    if(isDragging || instant){ writeFn(); return; }
    writeFn();
    const changed = Math.abs(battlefieldScale-prevScale)>0.002 || Math.abs(battlefieldPanX-prevPanX)>0.5 || Math.abs(battlefieldCenterY-prevCenterY)>0.5 || Math.abs(battlefieldLeanX-prevLeanX)>0.5 || Math.abs(battlefieldTilt-prevTilt)>0.05;
    if(!changed) return;
    const afterTransform = inner.style.transform;
    if(fitBattlefieldZoom._transitionActive){
      inner.style.transform = afterTransform;
    } else {
      inner.style.transition = 'none';
      inner.style.transform = trueBeforeTransform;
      void inner.offsetWidth;
      inner.style.transition = `transform ${layoutSec(.75).toFixed(3)}s cubic-bezier(.3,.1,.2,1)`;
      inner.style.transform = afterTransform;
    }
    fitBattlefieldZoom._transitionActive = true;
    panCameraToShowUid._transitionActive = true;
    clearTimeout(fitBattlefieldZoom._clearT);
    fitBattlefieldZoom._clearT = setTimeout(()=>{
      if(inner) inner.style.transition = '';
      fitBattlefieldZoom._transitionActive = false;
      panCameraToShowUid._transitionActive = false;
    }, Math.round(layoutSec(.75) * 1000) + 30);
  }
  const mb2Fill = mb2FillMode(matchState);
  if(mb2Fill) mb2WatchFrame(battlefield);
  let mb2Span = null;
  if(mb2Fill && matchState){
    mb2Span = matchState.raidFull ? mb2FitRaidCards(matchState, battlefield, inner) : mb2FitPhoneBoard(matchState, battlefield, inner, rowMine);
    if(mb2Span){ const pw = matchState._mb2Win;
      mb2Span.changed = !pw || pw.lo !== mb2Span.win.lo || pw.hi !== mb2Span.win.hi || Math.abs((matchState._mb2Pitch || 0) - mb2Span.pitch) > 0.5;
      matchState._mb2Win = mb2Span.win; matchState._mb2Span = mb2Span; }
  }
  const cardEl = rowMine.querySelector('.board-card') || rowEnemy.querySelector('.board-card');
  if(!cardEl){
    smoothIfChanged(()=>{
      battlefieldScale = 1; battlefieldCenterY = 0; battlefieldPanX = 0; battlefieldPanMaxX = 0;
      battlefieldLeanX = 0; battlefieldTilt = 0; battlefieldPanLo = 0; battlefieldPanHi = 0;
      inner.style.transform = '';
    });
    battlefield.classList.remove('pannable', 'panning');
    if(appWrap) appWrap.classList.remove('battlefield-zoomed');
    return;
  }
  const cardWidth = parseFloat(getComputedStyle(cardEl).width) || 116;
  const rowStyle = getComputedStyle(rowMine);
  const gap = parseFloat(rowStyle.columnGap || rowStyle.gap) || 0;
  const padX = (parseFloat(rowStyle.paddingLeft)||0) + (parseFloat(rowStyle.paddingRight)||0);
  const widthForCount = (n)=> n<=0 ? 0 : (n*cardWidth + Math.max(0,n-1)*gap + padX);
  const raidCols = matchState && matchState.raidFull && matchState._slotRange ? 2*matchState._slotRange + 1 : 0;
  const ui2Span = !mb2Span && !raidCols && matchState && isSlotMatch(matchState) && matchState._ui2Span ? Math.min(matchState._ui2Span, Math.max(rowEnemy.children.length, rowMine.children.length)) : 0;
  const fullWidth = mb2Span ? widthForCount(mb2Span.units || mb2Span.cols) : raidCols ? widthForCount(raidCols) : ui2Span ? widthForCount(ui2Span) : Math.max(widthForCount(rowEnemy.children.length), widthForCount(rowMine.children.length));
  const nCols = Math.max(ui2Span || Math.max(rowEnemy.children.length, rowMine.children.length), 0);
  const neededWidth = mb2Span ? widthForCount(mb2Span.cols) : raidCols || !bfCapped(matchState) ? fullWidth : widthForCount(Math.min(nCols, bfFramedCols(nCols + 2)));
  const panFor = (scale, cw)=>{ const v = Math.max(0, (fullWidth * scale - cw) / 2); return v > 2 ? v : 0; };
  function measure(){
    inner.style.transform = '';
    const containerWidth = inner.clientWidth;
    const widthScale = containerWidth>0 ? containerWidth/neededWidth : 1;
    const rect = battlefield.getBoundingClientRect();
    const viewportH = window.innerHeight || document.documentElement.clientHeight || 0;
    if(mb2Fill){ const frameH = mb2FrameInnerHeight(battlefield), natH = inner.offsetHeight || 1;
      return {containerWidth, availableHeight: frameH, fill: true, scale: Math.min(widthScale, frameH/natH)}; }
    const availableHeight = Math.max(80, viewportH - rect.top - 12);
    const heightScale = rect.height>0 ? availableHeight/rect.height : 1;
    return {containerWidth, availableHeight, scale: Math.min(widthScale, heightScale)};
  }
  const wasZoomed = !!(appWrap && appWrap.classList.contains('battlefield-zoomed'));
  if(appWrap) appWrap.classList.remove('battlefield-zoomed');
  const baseline = measure();
  const needsZoom = baseline.scale < (wasZoomed ? 1.06 : 0.995);
  if(appWrap) appWrap.classList.toggle('battlefield-zoomed', needsZoom);
  const m = needsZoom ? measure() : baseline;
  const lean = raidCols ? null : measureBoardLean(inner, m.containerWidth);
  let zoomIn = 1;
  if(m.scale>=0.995 && !raidCols && !mb2Span && !isDragging){
    const frameH = mb2FrameInnerHeight(battlefield), natH = inner.offsetHeight || 1, wScale = m.containerWidth > 0 && neededWidth > 0 ? m.containerWidth / neededWidth : 1;
    zoomIn = Math.min(wScale * 0.97, frameH / natH, 2.4);
    if(!(zoomIn > 1.04)) zoomIn = 1;
  }
  if(zoomIn > 1){
    const natH = inner.offsetHeight || 1, frameH = mb2FrameInnerHeight(battlefield);
    smoothIfChanged(()=>{
      battlefieldScale = zoomIn; battlefieldCenterY = (frameH - natH * zoomIn) / 2; battlefieldPanMaxX = panFor(zoomIn, m.containerWidth); if(!battlefieldPanMaxX) battlefieldPanX = 0;
      setBoardLean(lean, zoomIn, battlefieldPanMaxX); battlefield.classList.toggle('pannable', battlefieldPanMaxX > 0);
      applyBattlefieldTransform();
    });
    if(!battlefieldPanMaxX) battlefield.classList.remove('pannable', 'panning');
    return;
  }
  if(m.scale>=0.995){
    smoothIfChanged(()=>{
      battlefieldScale = 1; battlefieldCenterY = 0; battlefieldPanMaxX = panFor(1, m.containerWidth); if(!battlefieldPanMaxX) battlefieldPanX = 0;
      if(mb2Span) mb2SetSpanLean(mb2Span, 1); else setBoardLean(lean, 1, battlefieldPanMaxX); battlefield.classList.toggle('pannable', battlefieldPanMaxX > 0);
      applyBattlefieldTransform();
    });
    if(!battlefieldPanMaxX) battlefield.classList.remove('pannable', 'panning');
    return;
  }
  const clampedScale = Math.max(Math.min(0.55, m.containerWidth / widthForCount(9)), m.scale);
  const naturalHeight = m.fill ? inner.offsetHeight : inner.scrollHeight;
  const scaledHeight = naturalHeight*clampedScale;
  const freeInFrame = naturalHeight - scaledHeight;
  const freeInViewport = m.availableHeight - scaledHeight;
  smoothIfChanged(()=>{
    battlefieldCenterY = m.fill ? freeInFrame/2 : Math.max(0, Math.min(freeInFrame, freeInViewport))/2;
    battlefieldScale = clampedScale;
    battlefieldPanMaxX = panFor(clampedScale, m.containerWidth);
    battlefield.classList.toggle('pannable', battlefieldPanMaxX>0.5);
    if(battlefieldPanMaxX<=0.5) battlefieldPanX = 0;
    if(mb2Span){ if(!battlefieldPanMaxX) battlefieldPanX = 0; mb2SetSpanLean(mb2Span, clampedScale); }
    else setBoardLean(lean, clampedScale, battlefieldPanMaxX);
    applyBattlefieldTransform();
  });
}
function rt1Corners(n){ const cy = n === 3 ? 50 : 42, rx = 27, ry = 20;
  return Array.from({length: n}, (_, i)=>{ const t = -Math.PI / 2 + i * 2 * Math.PI / Math.max(1, n); return n === 2 ? [50 + (i ? rx : -rx), cy] : [50 + rx * Math.cos(t), cy + ry * Math.sin(t)]; }); }
function hasSacrificeTrigger(d){ return !!(d && d.effects && Array.isArray(d.effects.triggers) && d.effects.triggers.some(t=> t && t.on === 'onSacrifice')); }
function fogPeekGet(m, c, d){
  if(!m._fogPeek) m._fogPeek = new Map();
  if(m._fogPeek.has(c.uid)) return m._fogPeek.get(c.uid);
  const eff = {}; Object.keys((d && d.effects) || {}).forEach(k=>{ if(d.effects[k] && PASSIVE_DEFS.some(p=> p.key === k)) eff[k] = d.effects[k]; });
  let roll = null; try{ roll = fogPeekRoll(currentMatchSeed || 1, c.uid, {effects: eff}); }catch(e){}
  m._fogPeek.set(c.uid, roll); return roll;
}
function fogScrubCard(el){
  [...el.classList].forEach(k=>{ if(/^(pl1-lethal|is-(poisoned|bled|stunned|chained|frozen|asleep|paralyzed|blind|tipsy|confused|shocked|corroded|staggered|bound|invisible|invincible|toxic|petrified|low-hp|desperado)|has-shield)$/.test(k)) el.classList.remove(k); });
}
function boardCardHTML(c, defs, opts){
  opts = opts || {};
  { const disg = changelingDisguiseFor(c, defs, opts.pid); if(disg) c = Object.assign({}, c, {defId: disg, disguised: true}); }
  const shinyU = isShinyUnit(matchState, c, opts.pid);
  const caged = !!c.cageOf; const cagedDef = caged ? (defs[c.cageOf]||{}) : null;
  const d0 = caged ? Object.assign({}, cagedDef, {id: c.cageOf, name: (cagedDef.name||'Leader'), effects:{}, wait:0}) : (defs[c.defId]||{}), d = matchState && opts.pid != null && opts.pid !== viewerHandPid(matchState) ? bt3Foe(d0) : d0;   const raging = (d.effects&&d.effects.rage) && (c.hp/c.maxHp)<0.5;
  const [rA, rB] = rarityStops(d.rarity||'common');
  const fogC = caged ? null : fogCardState(matchState, c, d, opts.pid), fog = fogC && fogC.hidden ? fogC : null;
  const statusClasses = [
    ui7IsHeld(c) ? 'is-held' : '',
    c.poison>0 ? 'is-poisoned' : '', pl1PoisonLethal(c) ? 'pl1-lethal' : '',
    c.bleed>0 ? 'is-bled' : '',
    c.stunned ? 'is-stunned' : '',
    c.chained ? 'is-chained' : '',
    rc1InRitual(c) ? 'is-ritual' : '',
    c.frozen>0 ? 'is-frozen' : '',
    c.frozen>0 && c.permafrost>0 ? 'is-permafrost' : '',
    c.asleep>0 ? 'is-asleep' : '',
    c.paralyzed>0 ? 'is-paralyzed' : '',
    c.blind>0 ? 'is-blind' : '',
    c.tipsy>0 ? 'is-tipsy' : '',
    c.confused>0 ? 'is-confused' : '',
    c.shocked>0 ? 'is-shocked' : '',
    c.corrode>0 ? 'is-corroded' : '',
    c.allyOf ? 'is-ally-card' : '',
    c.staggered>0 ? 'is-staggered' : '',
    d.crystalOf ? 'is-crystal' : '',
    d.relicOf ? 'is-relic' : '',
    c.bound>0 ? 'is-bound' : '', (c.playingDead != null && c.playingDead !== false) ? 'is-playing-dead' : ''  , c.invisible>0 ? 'is-invisible' : '', c.invincible>0 ? 'is-invincible' : '', c.toxin>0 ? 'is-toxic' : '',
    c.diveAloft != null ? eng32DiveCls(c) : '',
    c.petrified ? 'is-petrified' : '',
    c.crowned ? 'is-crowned' : '', (c.transformed && trTfName(d)) ? ('tf-on tf-' + trTfName(d)) : '',
    vis3ShieldAmount(c) > 0 ? 'has-shield' : '',
    isLowHp(c) ? 'is-low-hp' : '',
    vfxgDesperado(c, d) ? 'is-desperado' : '',
    opts.dance ? 'is-dancing' : '',
    opts.scatter ? 'is-scattering' : '',
    boardIsLeader(c) ? 'is-leader' : '',
    (c.phaseAtk || c.phaseHp) ? ('phase-aura ' + ((matchState && matchState.engine && ((matchState.engine.zeitPhase ? matchState.engine.zeitPhase() : matchState.engine.getPhase && matchState.engine.getPhase()) === 'night')  ) ? 'phase-night' : 'phase-day')) : '',
  ].filter(Boolean).join(' ');
  const tideNow = (isTideDefApp(d) && !((d.effects||{}).tideGrant && !(d.effects||{}).supremeTide) && matchState && matchState.engine && matchState.engine.getTide && matchHasTide(matchState)) ? matchState.engine.getTide() : null;
  let effAtk = c.atk + (c.rallyBonus||0) + (c.worshipBonus||0) + (c.phaseAtk||0) + (c.sk1Atk||0)   + pl1AuraAtk(c)   + (c.inspired||0) + (tideNow==='flow' ? 1 : tideNow==='high' ? 2 : 0) + (((d.effects||{}).swarm) ? liveSwarmBonus(c) : 0);
  if(raging) effAtk *= 2;
  const atkLabel = atkLabelHTML(effAtk, d.attack, d);
  const printedAtk = Number(d.attack)||0;
  const atkZero = printedAtk <= 0 && effAtk <= 0;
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
  const abilityBadgeHTML = abilityBadges(d, {live: c});
  const flies = !!((d.effects||{}).flying) && !fog;
  const floats = !flies && isTideDefApp(d) && !caged && !fog;
  if(c.thornsBonus > 0) badges.push(`<span class="abadge durian-thorns" title="Durian: Thorns +${c.thornsBonus} from the durians it ate">🌵+${c.thornsBonus}</span>`);
  if(c.irradiation > 0) badges.push(`<span class="abadge irradiation" title="Irradiated: ${c.irradiation} token${c.irradiation===1?'':'s'}. Each takes 1 Health, Attack or skill point at the next upkeep, then one wears off.">☢️${c.irradiation}</span>`);
  const overlaysHTML = `      ${''  }${c.shellUntil!=null ? `<div class="shell-up" title="${escapeAttr(TX('ui.fix9-shell-tip', {n: c.shellArmor||0}))  }">${'<i></i>'.repeat(Math.max(1, Math.min(6, c.shellArmor||0)))}</div>` : ''}${raging ? `<div class="rage-shield" title="Raging: Attack doubled, and it takes half damage">🛡<small>½</small></div>` : ''}${''  }
      ${c.stunned?`<div class="status-overlay stun-overlay stun-halo">${STUN_HALO_INNER}</div>`:''}
      ${''  }${rc1ChainPipsHTML(c)}
      ${c.frozen>0?FROST_FLAKES_HTML:''}
      ${c.asleep>0?FX9_ZZZ_HTML  :''}
      ${c.paralyzed>0?`<div class="status-overlay paralyze-overlay">⚡</div>`:''}
      ${c.blind>0?`<div class="status-overlay blind-overlay">👁</div>`:''}
      ${c.smoke>0?`<div class="status-overlay smoke-overlay" aria-hidden="true">${SMOKE_BILLOWS_HTML}</div>`:''}
      ${c.shocked>0?`<div class="status-overlay shock-overlay">🌩</div>`:''}
      ${c.staggered>0?`<div class="status-overlay stagger-overlay">💢</div>`:''}
      ${isFieryDef(d)?'<span class="heat-haze" aria-hidden="true"><i></i><i></i></span>':''}
      ${''  }${rt1RiteHTML(c)  }${ritualChipHTML(c, opts.pid)}${caged ? `<div class="cage-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><div class="cage-tag">⛓️ Caged</div>` : ''}`;
  const cageCls = caged ? `is-caged ${c.cageOwner === viewerHandPid(matchState) ? 'is-mine-caged' : ''}` : '';
  const guards = !!((d.effects||{}).guardian) && !fog, winged = !!((d.effects||{}).undead) && !c.revivedOnce && !fog;
  if(guards) ui53PlatesOn();
  const guardHTML = guards ? '<span class="guard-plates" aria-hidden="true"><i class="gp-l"></i><i class="gp-r"></i></span>' : '';
  const lightKind = unitLightKindOf(c, d);
  const lightHTML = lightKind && !fog ? `<span class="unit-light ul-${lightKind}" aria-hidden="true"></span>` : '';
  const angelic = winged && isAngelDef(d);
  const wingHTML = !winged ? '' : angelic ? '<span class="angel-wings" aria-hidden="true"><i class="aw-l"></i><i class="aw-r"></i></span>'
    : `<span class="revive-mark" aria-hidden="true"><i class="rm-ring"></i><i class="rm-feather">${REVIVE_FEATHER_SVG}</i></span>`;
  const statusClassesShown = fog ? statusClasses.split(' ').filter(k=> /^(is-dancing|is-scattering|is-leader)$/.test(k)).join(' ') : statusClasses;
  return withOwnerEdgeInTile(`<div class="board-card ${fog ? fogWrapClasses(fog) : ''} ${cageCls} ${raging && !fog ?'raging':''} ${flies?'is-flying':''} ${floats?'is-floating':''} ${lightHTML?'has-light ':''}${guards?'has-guard ' + fx9GuardCls(c)  :''} ${angelic?'has-wings':winged?'has-revive':''}${statusClassesShown} ${(d.token || c.token || c.bloomCopy || c.undeadToken)?'is-token':''} ${opts.extraClass||''} ${(matchState && matchState.testKit && testKit && c.uid===testKit.subjectUid)?'tk-subject':''}${c.evoStack && c.evoStack.length ? ' has-evo-stack' : ''}" data-defid="${c.defId}" data-uid="${c.uid}" data-flip-id="${c.uid}"${opts.danceStyle||''}>
    ${fog ? '' : evoStackHTML(c, defs)}${fog ? '' : trCrownHTML(c, d)}${leaderMarkHTML(c, d, opts.pid)}${(!fog && c.transformed && trTfName(d) === 'gilded') ? TR_SHEEN : ''}${c.fuse > 0 && !fog ? `<div class="fuse-badge${c.fuse === 1 ? ' is-last' : ''}" title="Dynamite: it blows up in ${c.fuse} round${c.fuse===1?'':'s'}" aria-label="Dynamite fuse ${c.fuse}">🧨${c.fuse}</div>` : ''}<span class="fx-under" aria-hidden="true"></span>${lightHTML}${guardHTML}${wingHTML}${flies?'<span class="fly-shadow" aria-hidden="true"></span><div class="fly-body">':floats?'<span class="fly-shadow is-float" aria-hidden="true"></span><div class="fly-body float-body">':''}${cardTileHTML(fightTreatedDef(d.id ? d : Object.assign({id:c.defId}, d), opts.pid), {inPlay:true, size:'compact'  , fog: fog ? fogTileOpts(fog) : null, extraClass: (shinyU ? 'is-shiny ' : '') + fightTreatmentClass(opts.pid) + (fog || caged || !lookModeOk(matchState) ? '' : p3TileCls(c.defId, 'board', opts.pid))  , live:{
      armor: liveArmorOf(c), waitHTML: c.frozen>0 ? waitBadgeHTML((c.wait||0) + c.frozen, d.wait, c.frozen) : c.wait>0 ? waitBadgeHTML(c.wait, d.wait) : chargeBadgeHTML(c, d), wait: c.wait||0,   uid: c.uid, firedOnce: c.firedOnce || null, stunned: !!c.stunned, frozen: c.frozen||0, asleep: c.asleep||0, speed: c.speed != null ? c.speed : null, _hasteQuick: !!c._hasteQuick, diveAloft: c.diveAloft != null ? c.diveAloft : null  , inBloom: !!c.inBloom, bloomed: !!c.bloomed, bloomCopy: !!c.bloomCopy  , packChain: c.packChain||0, packChainBonus: c.packChainBonus||0, pid: opts.pid, blind: c.blind||0  , shieldAmt: vis3ShieldAmount(c)  , cowering: !!c.cowering  , en5On: c.en5On != null ? c.en5On : (c._en5On || ''), ctxOn: c.ctxOn != null ? c.ctxOn : (c._ctxOn || '')  , atkLabel, atkZero, hp: hpStatHTML(ui23HeartOf(c), c.hp, c.maxHp, ownDefOf(d).health)  , fallbackName: c.defId,
      overlaysHTML: fog ? '' : overlaysHTML,
      bottomHTML: fog ? '' : statusChipsHTML(badges),
    }})}${(flies || floats)?'</div>':''}${fog ? '' : bountyBubbleHTML(c, d, opts.pid)}${(opts.pid===2 && matchState && matchState.newSeenUntil && matchState.newSeenUntil[c.defId] > Date.now()) ? (()=>{ const e = Math.max(0, (Date.now() - (matchState.newSeenUntil[c.defId] - 4500)) / 1000); return `<span class="seen-new" style="animation-delay:${(-e).toFixed(2)}s,${(3.9 - e).toFixed(2)}s" aria-label="First time seen">NEW!</span>`; })() : ''}${(c.phaseAtk || c.phaseHp) && !fog ? `<span class="phase-spores" aria-hidden="true">${'<i></i>'.repeat(7)}</span>` : ''}${fogC ? fogVeilHTML(fogC) : ''}
  </div>`);
}
function bountyN(e){ e = e || {}; return Math.max(0, Number(e.bounty)||0); }
function syncBountyHolding(){
  if(bountySyncQueued) return; bountySyncQueued = true;
  requestAnimationFrame(()=>{ bountySyncQueued = false; document.body.classList.toggle('bw-holding', bountyHoldingNow()); try{ evoSyncTargets(); }catch(e){} try{ holdFrameSync(); }catch(e){} });
}
function myPidInMatch(m){ return m.mode==='pc' ? (m.active||1) : (m.mode==='liveRanked' ? (m.liveMySeat||1) : 1); }
function unplayableReason(pl, d){
  if(d.cardType==='equipment') return pl.playedThisTurn ? 'Already played this turn' : ((d.cost||0) > (pl.lumber||0) ? `Need ${(d.cost||0) - (pl.lumber||0)} more 🪵 Lumber · drag onto a unit to equip` : '⚒️ Drag onto one of your units to equip it');
  if(d.cardType==='materia') return 'Materia: for crafting only';
  if((pl.skipTurns||0) > 0) return '🔔 Stunned: you skip this turn';
  if(d.darkSummon) return (pl.darkUsed||0) >= 1 && (pl.devilry||0) >= (d.devilryCost||0) ? 'Dark Summon already used this turn' : `Need ${Math.max(0, (d.devilryCost||0) - (pl.devilry||0))} more ★ Darkness`;
  if(pl.playedThisTurn) return pl.hugeLock ? TX('ui.bloom2-why-huge')   : 'Already played this turn';
  const need = [], short = (want, have, glyph, word)=>{ if((want||0) > (have||0)) need.push(`${want - (have||0)} more ${word || glyph}`); };
  { const pr = Math.max(0, pl.pearls||0), gl = Math.max(0, (d.cost||0) - (pl.lumber||0)), gs = Math.max(0, (d.stoneCost||0) - (pl.stone||0));
    if(pr > 0 && gl + gs > 0){ if(gl + gs > pr) need.push(TX('ui.en8-need-pearls', {n: gl + gs - pr})); }
    else { short(d.cost, pl.lumber, '🪵', 'Lumber'); short(d.stoneCost, pl.stone, '🪨', 'Stone'); } }
  short(d.graceCost, pl.grace, '🕊️', 'Grace');
  try{ const pr = matchState.engine.prayerOf(pl); if((d.prayerReq||0) > pr) need.push(`${d.prayerReq - pr} more 🙏 Prayer`); }catch(e){}
  short(d.devilryCost, pl.devilry, '★', 'Darkness ★');
  short(d.metalCost, pl.metal, '🔩', 'Metal');
  short(d.uraniumCost, pl.uranium, '☢️', 'Uranium');
  if(need.length) return `Need ${need.join(' + ')}`;
  if(isEvoluteCardApp(d)) return '🧬 ' + TX('ui.evo-no-base');
  return 'Can’t play this right now';
}
function drawFlipVfx(cards, deck, baseDelay){
  if(!fxAtLeast('med')) return;
  const d = deck.getBoundingClientRect(), rects = cards.map(el=> el.getBoundingClientRect());
  const backs = cards.map((el, i)=>{ if(!rects[i].width) return null;
    const back = document.createElement('div'); back.className = 'draw-back ' + cardBackClass(el.getAttribute('data-defid') || (el.querySelector('[data-defid]')||{getAttribute:()=>null}).getAttribute('data-defid')); back.setAttribute('aria-hidden','true'); el.appendChild(back);
    return back; });
  cards.forEach(el=>{ try{ gsap.getProperty(el, 'x'); }catch(e){} });
  cards.forEach((el, i)=>{ const back = backs[i], r = rects[i]; if(!back) return;
    const delay = (baseDelay||0) + i*0.09;
    gsap.timeline({delay, onComplete:()=>{ back.remove(); }})
      .fromTo(el, {x:(d.left + d.width/2) - (r.left + r.width/2), y:(d.top + d.height/2) - (r.top + r.height/2), scaleX:1, scale:.8, rotation:-6},
        {x:0, y:0, scale:1, rotation:0, duration:.42, ease:'power2.out'})
      .to(el, {scaleX:0, duration:.11, ease:'power1.in'}, .3)
      .add(()=>{ back.remove(); })
      .to(el, {scaleX:1, duration:.13, ease:'back.out(2)', clearProps:'transform'});
  });
}
function eng19DrawShown(ev){ const m = matchState; if(!m || !m._eng19HandHold || ev.uid == null || !m._eng19HandHold.has(ev.uid)) return;
  m._eng19HandHold.delete(ev.uid); try{ renderHand(); }catch(e){} }
function renderHand(){
  try{ setTimeout(syncHandScroll, 0); }catch(e){}
  try{ setTimeout(syncLeaderAfford, 0); }catch(e){}
  try{ window.snapGuardWake && window.snapGuardWake(); }catch(e){}
  const m = matchState; if(!m) return;
  const defs = getCardDefs(), me = m.players[viewerHandPid(m)];
  const strip = document.getElementById('handStrip'); if(!strip) return;
  ui23SnapCollection(matchState); noteSighted(me.hand.map(hc=>hc.defId));
  const prevHandRects = new Map([...strip.querySelectorAll('[data-handuid]')].map(el=> [el.getAttribute('data-handuid'), el.getBoundingClientRect()]));
  if(m.tutorialHighlight && !m._tutHlDone){
    const isHlCard = hc=> hc.defId === m.tutorialHighlight || (defs[hc.defId] && defs[hc.defId].derivedFrom === m.tutorialHighlight);
    if(m._tutHlUid != null && !me.hand.some(hc=> hc.uid === m._tutHlUid)) m._tutHlDone = true;
    else if(m._tutHlUid == null){ const first = me.hand.find(isHlCard); if(first) m._tutHlUid = first.uid; }
  }
  strip.style.setProperty('--hand-n', String(Math.max(1, me.hand.length)));
  strip.innerHTML = me.hand.filter(hc=> !(m.coop && gdPendingUid(m, hc.uid)) && !eng19HandHeld(m, hc.uid)  ).map(hc=>{
    let d = defs[hc.defId]; if(!d) return '';
    if(hc.consterned > 0) d = Object.assign({}, d, {attack: Math.max(0, (d.attack|0) - hc.consterned), health: Math.max(1, (d.health|0) - hc.consterned)});
    const can = canPlayWithOffer(m, me, hc);
    const canDiscard = !me.discardUsedThisTurn;
    const canDrag = (can || canDiscard || (d.cardType==='equipment' && !me.playedThisTurn)) && !m.resolving;
    const whyNot = can ? '' : unplayableReason(me, d);
    const hlReady = m.mode !== 'tutorial' || (m.tutorialStage||1) >= 2 || coachSeen.has('g-hand');
    const isHl = !!m.tutorialHighlight && !m._tutHlDone && m._tutHlUid != null && hc.uid === m._tutHlUid;
    const hl = isHl ? (hlReady ? 'tut-highlight tut-hl-cand' : 'tut-hl-cand') : '';
    return cardTileHTML(d, {inPlay:true, size:'compact'  , hand:{whyNot}, extraClass:`${can?'playable':'unplayable'} ${m.selectedUid===hc.uid?'armed':''} ${canDrag?'draggable-card':''} ${hl}${lookModeOk(m) ? p3TileCls(hc.defId, 'tile') : ''  }`,
      extraAttrs:`tabindex="0" role="button" aria-label="${escapeAttr(d.name+', '+d.attack+' attack, '+d.health+' health'+(whyNot?' — '+whyNot:''))}" draggable="${canDrag}" data-handuid="${hc.uid}"${whyNot?` data-whynot="${escapeAttr(whyNot)}"`:''}`});
  }).join('');
  { const cs = [...strip.querySelectorAll(':scope > .card-tile[data-handuid]')], n = cs.length, defs = getCardDefs();
    cs.forEach((el, i)=>{ el.style.setProperty('--fan', n > 1 ? ((i - (n - 1) / 2) / ((n - 1) / 2)).toFixed(2) : '0'); const d = defs[el.dataset.defid];
      if(d && d.cost > 0 && m.engine.costOfCard(el.dataset.defid) === 0) el.insertAdjacentHTML('afterbegin', `<div class="costbadge is-waived" title="${escapeAttr(TX('ui.bt3-cost-waived'))}" aria-label="${escapeAttr(TX('ui.bt3-cost-waived'))}">${pipsHTML('🪵', d.cost, 'lumber')}</div>`); }); }
  try{ handCentre(); }catch(e){}
  ui5TideHandFx(m, strip);
  applyHandPreviewStats(m, me, strip);
  drawFlipNewHandCards(m, strip);
  if(prevHandRects.size && !reducedMotion()){
    strip.querySelectorAll('[data-handuid]').forEach(el=>{
      const was = prevHandRects.get(el.getAttribute('data-handuid')); if(!was || !el.animate) return;
      const now = el.getBoundingClientRect(), dx = was.left - now.left, dy = was.top - now.top;
      if(Math.abs(dx) < 2 && Math.abs(dy) < 2) return;
      try{ el.animate([{translate:`${dx.toFixed(1)}px ${dy.toFixed(1)}px`}, {translate:'0px 0px'}], {duration: Math.min(260, 140 + Math.abs(dx)*0.4), easing:'cubic-bezier(.2,.85,.25,1)', composite:'add'}); }catch(e){}
    });
  }
  strip.querySelectorAll('[data-handuid]').forEach(el=>{
    const uid = Number(el.getAttribute('data-handuid'));
    el.addEventListener('click', e=>{
      if(e && e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey){ e.preventDefault(); if(m.selectedUid === uid) m.selectedUid = null; discardCardByUid(uid); return; }
      if(m.selectedUid !== uid) SoundKit.pickup();
      m.selectedUid = (m.selectedUid===uid) ? null : uid;
      renderHand(); updateControlsDisabled(); refreshDiscardZone(); if(isSlotMatch(m) && !m.resolving) renderBoard();
      const again = document.querySelector(`#handStrip [data-handuid="${uid}"]`); if(again) again.focus({preventScroll:true});
    });
    el.addEventListener('keydown', e=>{
      if(e.key==='Enter' || e.key===' '){ e.preventDefault(); el.click(); return; }
      const cards = [...strip.querySelectorAll('[data-handuid]')], i = cards.indexOf(el);
      if((e.key==='ArrowLeft' || e.key==='ArrowRight') && !e.shiftKey){ e.preventDefault(); const n = cards[i + (e.key==='ArrowLeft'?-1:1)]; if(n) n.focus(); return; }
      const side = e.key==='ArrowUp' ? 'left' : (e.shiftKey && e.key==='ArrowLeft') ? 'left' : (e.shiftKey && e.key==='ArrowRight') ? 'right' : null;
      if(!side) return;
      e.preventDefault();
      if(!canPlayWithOffer(m, m.players[viewerHandPid(m)], {uid, defId: el.getAttribute('data-defid')}) || m.resolving) return;
      let target = side;
      if(isSlotMatch(m)){ const row = document.getElementById(viewerHandPid(m)===1 ? 'rowMine' : 'rowEnemy'); const r = row && row.getBoundingClientRect(); const t = r && nearestSlotTarget(row, side==='left' ? r.left : r.right); if(t) target = Number(t.getAttribute('data-slot')); }
      playCardByUid(uid, target);
    });
    el.addEventListener('dragstart', e=>{
      if(!el.getAttribute('draggable') || el.getAttribute('draggable')==='false'){ e.preventDefault(); return; }
      e.dataTransfer.setData('text/plain', String(uid));
      e.dataTransfer.effectAllowed = 'move';
      el.classList.add('dragging');
      dragTrail.start();
      showPitchBadge(el.getAttribute('data-defid'));
      if(e.isTrusted && e.dataTransfer && e.dataTransfer.setDragImage) handDragGhost.start(el, e);
    });
    el.addEventListener('dragend', ()=>{ if(!handDragGhost.isReturning()) el.classList.remove('dragging'); hidePitchBadge(); hideResourceTip(); dragTrail.stop(); handDragGhost.stop(); });
  });
}
function rarityStep(r){ const i = DANGER_LADDER.indexOf(r || 'common'); if(i >= 0) return i; const b = RARITY_TIER_BANDS.indexOf(r || 'common'); if(b < 0) return -1; const k = DANGER_LADDER.findIndex(x=> RARITY_TIER_BANDS.indexOf(x) >= b); return k < 0 ? -1 : (RARITY_TIER_BANDS.indexOf(DANGER_LADDER[k]) === b ? k : k - 1); }
async function replayAiArrivalEvents(m){
  const evs = [...((m && m.playerArrivalEvents) || []), ...((m && m.aiArrivalEvents) || [])]; if(!evs.length){ if(m && (m._arrivalHold || m._arrivalShown  )){ clearArrivalHold(m); fightSafe(renderBoard, 'renderBoard'); } return; } m.aiArrivalEvents = null; m.playerArrivalEvents = null;
  settleDeathsEarly(evs);
  let last = null;
  for(const ev of evs){
    if(matchState !== m) return;
    if(av1CineOf(ev)){ const a = av1CinePlay(ev, m); if(a.on){ await a.climax; if(matchState !== m) return; } }
    fightSafe(()=> pushLog(ev)); try{ renderVfxForEvent(ev); }catch(e){}
    await sleep(delayForEvent(ev, last)); last = vfxKindOf(ev);
    if(ev.type==='death' && releaseArrivalHold(m, ev.uid)) fightSafe(()=> renderBoard({collapseLandingUids:[]}), 'renderBoard');
  }
  clearArrivalHold(m);
  fightSafe(renderBoard, 'renderBoard'); fightSafe(renderHUD, 'renderHUD');
}
function refreshDiscardZone(){
  const m = matchState; if(!m) return;
  const zone = document.getElementById('dropDiscard'); if(!zone) return;
  const me = m.players[viewerHandPid(m)];
  const hc = m.selectedUid!=null ? me.hand.find(c=>c.uid===m.selectedUid) : null;
  zone.innerHTML = `<span class="dz-ico">💀</span><span>Graveyard</span><span class="dz-sub">${me.graveyard.length} cards</span>`;
  zone.title = discardZoneTitle(hc?hc.defId:null);
  hideResourceTip();
  if(hc) showPitchBadge(hc.defId); else hidePitchBadge();
}
function eng23ActsOn(m){ return !!(m && m.engine && m.engine.feedBramble && !m.coop && m.mode !== 'liveRanked' && !m.over); }
function processIdleSweep(){
  const t = idleSweepTarget(); if(!t || !autoTier('idleSweep') || !nodeBestRankS(t.mapId, t.nodeKey)) return null;
  const st = settleEnergy(); const bank = st.idleBank|0; if(bank <= 0) return null;
  const f = findConquestNode(t.mapId, t.nodeKey); if(!f) return null; const cost = nodeEnergyCost(f.map, f.node) || 1;
  const runs = Math.min(60, Math.floor(bank / cost)); if(!runs) return null;
  st.idleBank = bank - runs*cost; st.current += runs*cost; saveEnergyState(st);
  const r = runSweep(t.mapId, t.nodeKey, runs);
  if(r && r.played) setTimeout(()=>{ try{ showToast(TX('toast.while-you-were-away-auto-sweep', {played: r.played, s: r.played===1?'':'s', v3: conquestNodeLabel(t.mapId, t.nodeKey), wins: r.wins, gold: r.gold, v6: r.dust ? ', +' + r.dust + ' Dust' : ''}), 'ok'); }catch(e){} }, 2500);
  return r;
}
function ui16AutoHandFx(m, handBefore, ev){
  if(!m || !ev || !ev.length || viewerHandPid(m) !== 1) return;
  const side = m.sideOf(1), after = new Set(((m.players[1] || {}).hand || []).map(h=> h.uid));
  const gone = (handBefore || []).filter(h=> !after.has(h.uid));
  const take = defId=>{ const i = gone.findIndex(g=> g.defId === defId); return i < 0 ? null : gone.splice(i, 1)[0]; };
  const tileOf = h=> h ? document.querySelector(`#handStrip .card-tile[data-handuid="${CSS.escape(String(h.uid))}"]`) : null;
  const W = window.__ui16Auto = window.__ui16Auto || {pitch: 0, play: 0, last: null};
  ev.forEach(e=>{
    if(!e || e.side !== side) return;
    if(e.type === 'discard'){ const t = tileOf(take(e.defId)); W.pitch++; W.last = {kind: 'pitch', defId: e.defId, tile: !!t}; ui16PitchToGrave(m, t, e); }
    else if(e.type === 'play' && !e.leader && e.uid != null){ const t = tileOf(take(e.defId)); W.play++; W.last = {kind: 'play', defId: e.defId, tile: !!t};
      if(t){ const r = t.getBoundingClientRect(); if(r.width > 0) pendingEntranceOrigins.set(String(e.uid), {x: r.left + r.width/2, y: r.top + r.height/2, kind: 'hand', fromTile: true, w: r.width}); } }
  });
}
function deckFaceHTML(p){ const n = (p.deck||[]).length, t = escapeAttr(TX('ui.bt3-deck-n', {n}));
  return n ? `<div class="ico deck-back-mark">🌰</div><b class="deck-n" title="${t}" aria-label="${t}">${n}</b>` : `<div class="deck-empty-label">Deck<br>Empty</div>`; }
function renderFieldResources(m){
  try{ updateEnemyHandCount(m); }catch(e){}
  const a = document.getElementById('fieldResMine'), b = document.getElementById('fieldResEnemy');
  if(!a || !b){ const bf = document.getElementById('battlefieldEl'); if(bf){ bf.insertAdjacentHTML('beforeend', fieldResourcesHTML(m)); } return; }
  const tmp = document.createElement('div'); tmp.innerHTML = fieldResourcesHTML(m);
  a.innerHTML = tmp.children[0].innerHTML; b.innerHTML = tmp.children[1].innerHTML;
}
function atkGlyphOf(d){ const k = atkElementOf(d); return k ? ATK_ELEM_GLYPH[k] : '⚔'; }
function hpLabelHTML(c, n, held){ const own = ownDefOf(getCardDefs()[c.defId] || {}).health; return '<i class="sg">❤</i>' + hpStatHTML(n, (c.hp||0) + (held||0), c.maxHp != null ? c.maxHp : own, own != null ? own : c.maxHp); }
function deckRiffleFx(deck){
  if(!deck || !deck.isConnected || deck.classList.contains('is-empty') || !hasGsap() || typeof Flip === 'undefined' || !window.ProcFX || !ProcFX.flipShuffle) return false;
  if(!fxAtLeast('med') || reducedMotion()) return false;
  const r = deck.getBoundingClientRect(); if(r.width < 8 || r.height < 8) return false;
  const N = 5, w = r.width, h = r.height, step = Math.min(30, w*0.42), rowW = w + step*(N - 1), cs = getComputedStyle(deck);
  const row = document.createElement('div'); row.className = 'deck-riffle'; row.setAttribute('aria-hidden', 'true');
  row.style.cssText = `left:${(r.left + r.width/2 - rowW/2).toFixed(1)}px; top:${r.top.toFixed(1)}px; width:${rowW.toFixed(1)}px; height:${h.toFixed(1)}px; --ov:${(step - w).toFixed(1)}px;`;
  for(let i = 0; i < N; i++){ const c = document.createElement('div'); c.className = 'deck-riffle-card' + (deck.classList.contains('bw-back') ? ' ' + [...deck.classList].filter(k=> k === 'bw-back' || /^(bk-|p3b)/.test(k)).join(' ') : '');
    c.style.cssText = `width:${w.toFixed(1)}px; height:${h.toFixed(1)}px; background:${cs.background}; border:${cs.border}; border-radius:${cs.borderRadius};`;
    row.appendChild(c); }
  document.body.appendChild(row);
  const cards = [...row.children], mid = (N - 1)/2;
  let gone = false; const cleanup = ()=>{ if(gone) return; gone = true; try{ gsap.killTweensOf(cards); }catch(e){} row.remove(); };
  setTimeout(cleanup, 1600);
  const stackBack = ()=>{
    if(gone) return; const rr = row.getBoundingClientRect(), cx = rr.left + rr.width/2;
    gsap.to(row.children, {x:(i, el)=>{ const b = el.getBoundingClientRect(); return cx - (b.left + b.width/2); }, rotation:0, duration:.16, ease:'power2.in', stagger:.015,
      onComplete:()=>{ cleanup(); if(deck.isConnected) gsap.fromTo(deck, {y:0}, {y:-2, duration:.07, yoyo:true, repeat:1, ease:'power1.out', clearProps:'y'}); }});
  };
  try{ SoundKit.riffle(); }catch(e){}
  gsap.from(cards, {x:(i)=> (mid - i)*step, rotation:(i)=> (i - mid)*-2, duration:.16, ease:'power2.out', onComplete:()=>{
    if(gone) return;
    let tl = null; try{ tl = ProcFX.flipShuffle(row, {onDone: stackBack}); }catch(e){ tl = null; }
    if(tl) tl.timeScale(1.25); else stackBack();
    setTimeout(()=>{ try{ SoundKit.riffle(); }catch(e){} }, 260);
  }});
  return true;
}
function glitchVfx(el){
  const t = el && (el.querySelector('.card-tile') || el); if(!t) return;
  t.querySelectorAll('.shock-arcs').forEach(n=> n.remove());
  const box = document.createElement('div'); box.className = 'shock-arcs'; box.setAttribute('aria-hidden', 'true');
  const n = 3 + Math.floor(Math.random()*2), hues = ['120,220,255', '170,140,255', '235,245,255', '90,200,255'];
  box.innerHTML = Array.from({length:n}, (_, i)=>{
    const x = (12 + Math.random()*76).toFixed(0), y = (10 + Math.random()*80).toFixed(0), rot = (Math.random()*180).toFixed(0);
    const a = (0.14 + Math.random()*0.12).toFixed(2), w = (50 + Math.random()*40).toFixed(0), d = (i*60 + Math.random()*60).toFixed(0);
    return `<i style="--x:${x}%; --y:${y}%; --r:${rot}deg; --a:${a}; --w:${w}%; --c:${hues[i % hues.length]}; animation-delay:${d}ms"></i>`;
  }).join('');
  t.appendChild(box);
  t.classList.remove('shock-jitter'); void t.offsetWidth; t.classList.add('shock-jitter');
  setTimeout(()=>{ box.remove(); t.classList.remove('shock-jitter'); }, 640);
}
function glideFromRect(el, from){
  if(!el || !from || !el.isConnected || !hasGsap()) return;
  const to = el.getBoundingClientRect();
  let dx = (from.left + from.width/2) - (to.left + to.width/2), dy = (from.top + from.height/2) - (to.top + to.height/2);
  if(Math.abs(dx) < 3 && Math.abs(dy) < 3) return;
  const sc = (el.closest && el.closest('#battlefieldInner') && typeof battlefieldScale === 'number' && battlefieldScale > 0) ? bfEffScale() : 1;
  dx /= sc; dy /= sc;
  gsap.fromTo(el, {x:dx, y:dy}, {x:0, y:0, duration: layoutSec(sharpBoard() ? Math.min(.2, .08 + Math.hypot(dx, dy)/3200) : Math.min(.32, .12 + Math.hypot(dx, dy)/2200))  , ease: sharpBoard() ? 'power3.out' : 'power2.out', clearProps:'x,y'});
}
function sleep(ms){ return new Promise(r=>setTimeout(r, typeof matchState !== 'undefined' && matchState && matchState.finishing ? 0 : ms)); }
function dayNightOn(m){ return !!(m && m.engine && m.engine.getPhase && m.mode!=='tutorial' && m.mode!=='liveRanked' && m.engine.getPhase()); }
function matchHasDefWhere(m, key, test){
  if(m[key] !== undefined) return m[key];
  if(!m.players || !m.players[1] || !m.players[2]) return false;
  const DEFS = getCardDefs(); const hit = id=>{ const d = DEFS[id && (id.defId || id)]; return !!(d && d.effects && test(d.effects)); };
  let yes = false;
  try{ [1,2].forEach(p=>{ const pl = m.players[p]; if(!pl) return;
    if((pl.deck||[]).some(hit) || (pl.hand||[]).some(hit) || (pl.graveyard||[]).some(hit) || ['left','center','right'].some(l=> (pl.row[l]||[]).some(c=> c && hit(c)))) yes = true; }); }catch(e){}
  if(m.leaderDefId && hit(m.leaderDefId)) yes = true;
  return (m[key] = yes);
}
function skyStepFamily(t){ return (t === 'dawn' || t === 'day' || t === 'dusk') ? 'day' : t === 'night' ? 'night' : null; }
function syncNightVeil(m, phase){
  try{ syncSkyFx(m, phase); }catch(e){}
  try{ window.SkillFX && SkillFX.w2Css && SkillFX.w2Css(); syncCloudFx(m); }catch(e){}
  const bf = document.getElementById('battlefieldEl'); if(!bf) return;
  let v = bf.querySelector(':scope > .night-veil');
  const want = !!(m && !m.over && matchPhaseMatters(m) && (phase || (m.engine && m.engine.getPhase && m.engine.getPhase())) === 'night');
  try{ bf.classList.toggle('is-dark-scene', !!(m && !m.over && (want || matchDarkLevel(m)))); }catch(e){}
  try{ const dl = ui23DarkLevel(m); bf.classList.toggle('bf-lantern', !!dl); ['dark', 'pitch', 'absolute'].forEach(k=> bf.classList.toggle('bf-dark-' + k, dl === k)); }catch(e){}
  try{ bf.classList.toggle('bf-night-cursor', want && !bf.classList.contains('bf-lantern')); }catch(e){}
  const now = performance.now();
  if(!veilEase || veilEase.want !== want){
    const animate = !reducedMotion() && !!veilEase && veilEase.m === m;
    veilEase = {want, m, t0: animate ? now : -1e9};
    if(animate && !want) try{ fxHook('fieldNightLifts', bf); }catch(e){}
  }
  const el = now - veilEase.t0, easing = el < SKY_PHASE_MS;
  if(!want && !easing){ if(v) v.remove(); return; }
  if(!v){ v = document.createElement('div'); v.setAttribute('aria-hidden', 'true'); bf.insertBefore(v, bf.firstChild); }
  v.className = 'night-veil is-on is-flat';
  if(easing){ if(v._easeT0 !== veilEase.t0){ v._easeT0 = veilEase.t0; try{ v.getAnimations().forEach(a=> a.cancel()); }catch(e){}
      try{ const a = v.animate([{opacity: want ? 0 : 1}, {opacity: want ? 1 : 0}], {duration:SKY_PHASE_MS, delay:-el, easing:SKY_PHASE_EASE, fill:'forwards'});
        if(!want) a.onfinish = ()=>{ if(veilEase && !veilEase.want) v.remove(); }; }catch(e){ if(!want) v.remove(); } } }
  else { try{ v.getAnimations().forEach(a=> a.cancel()); }catch(e){} v._easeT0 = null; }
}
function quickLiveFx(e, c){ if(!c || typeof quickNowOf !== 'function') return e; const q = quickNowOf(c, e); return q === !!e.quick ? e : Object.assign({}, e, {quick: q}); }
function liveTideState0(e){
  try{ const m = (typeof matchState !== 'undefined') ? matchState : null; if(!m || !m.engine || !m.engine.getTide || !matchHasTide(m)) return null;
    const t = m.engine.getTide(); if(!t) return null;
    if(e && e.tideGrant && typeof e.tideGrant === 'object' && !e.supremeTide){ const fl = grantText(e.tideGrant.flood) || 'nothing', eb = grantText(e.tideGrant.ebb) || 'nothing';
      return t === 'ebb' ? {k:'ebb', name:'Ebb', bonus:eb} : t === 'high' ? {k:'high', name:'High Tide', bonus: fl + ', ' + eb} : {k:'flow', name:'Flood', bonus:fl}; }
    const tn = typeof eng25TideN === 'function' ? eng25TideN(e) : 1;
    const sw = e && e.swimmer ? (e.swimmer === true ? 'extraAttack' : e.swimmer) : null, up = (t === 'high' ? 2 : 1) * tn;
    const rising = sw === 'extraAttack' ? [`+${up + 1} Attack`] : [`+${up} Attack`].concat(sw === 'quickAttack' ? ['Quick Attack'] : sw === 'evade' ? ['Evasive'] : []);
    if(sw && e.swimmerGrant && typeof e.swimmerGrant === 'object' && Object.keys(e.swimmerGrant).length) rising.push(grantText(e.swimmerGrant));
    if(t === 'ebb') return {k:'ebb', name:'Ebb', bonus:'+' + tn + ' Armor'};
    if(t === 'high') return {k:'high', name:'High Tide', bonus: rising.concat('+' + (2 * tn) + ' Armor').join(', ')};
    return {k:'flow', name:'Flood', bonus: rising.join(', ')};
  }catch(err){ return null; }
}
function tideEvadeLive(m){ try{ return !!(m && m.engine && m.engine.tideEvadeOn && m.engine.tideEvadeOn()); }catch(e){ return false; } }
function mistHidesMoon(m){ try{ return !!(m && matchHasMoonCards(m)); }catch(e){ return false; } }
function refreshBfPills(m){ const el = document.getElementById('bfPills'); if(!el || !m) return; const t = document.createElement('div'); t.innerHTML = bfPillsHTML(m); const n = t.firstElementChild; if(n) el.innerHTML = n.innerHTML; }
function tideWaveVfx(kind){
  const bf = document.getElementById('battlefieldEl'); if(!bf) return;
  const high = kind === 'high';
  try{ if(matchState){ tideSceneSet(matchState, TIDE_SCENE_Y[kind] ? kind : 'flow'); syncTideScene(matchState); } }catch(e){}
  if(high) kind = 'flow';
  if(reducedMotion() || !fxAtLeast('low')) return;
  try{ if(kind === 'flow' && SoundKit.splash) SoundKit.splash(); else if(SoundKit.swipeTone) SoundKit.swipeTone(); }catch(e){}
  if(fxAtLeast('med')) try{ tideLiftCards(bf, kind); }catch(e){}
}
function showDrawOffer(m){
  document.querySelectorAll('.draw-offer').forEach(x=> x.remove());
  const el = document.createElement('div');
  el.className = 'draw-offer'; el.setAttribute('role','dialog'); el.setAttribute('aria-label','Draw offer');
  el.innerHTML = `<div class="do-ico">🤝</div><div class="do-body"><div class="do-title">${escapeHtml(m.opponentName || 'The enemy')} offers a draw</div>
    <div class="do-sub">They've run out of moves. Close this to keep fighting — the offer stays in the ⚙️ menu.</div></div>
    <div class="do-actions"><button type="button" class="btn small ghost" id="doClose">Keep fighting</button><button type="button" class="btn small primary" id="doAccept">Accept draw</button></div>`;
  document.body.appendChild(el);
  el.querySelector('#doClose').onclick = ()=> el.remove();
  el.querySelector('#doAccept').onclick = ()=>{ el.remove(); acceptDrawOffer(); };
}
function pitchLessonSpare(m){
  const me = pitchLessonMine(m), defs = getCardDefs(), costly = me.hand.find(h=> defs[h.defId] && (defs[h.defId].cost||0) > (me.lumber||0));
  const others = me.hand.filter(h=> h !== costly); if(!others.length) return null;
  const pick = others.find(h=> m.engine.canPlay && m.engine.canPlay(me, h.defId, h.uid)) || others[0];
  return document.querySelector(`#handStrip [data-handuid="${pick.uid}"]`) || true;
}
function ui16LookPickerHTML(av){
  const row = kind=> `<div class="inv-label">${escapeHtml(TX('ui.ui16-label-' + kind))}</div>
    <div class="ui16-picks" data-ui16-kind="${kind}">${UI16_LOOKS[kind].map(o=>{ const open = ui16LookUnlocked(o), on = ui16LookOf(kind, av[kind]).id === o.id;
      const swatch = kind === 'bg' || kind === 'border' || kind === 'font' ? `<i class="ui16-sw is-${kind}" data-ui16-${kind}="${o.id}" aria-hidden="true">${kind === 'font' ? 'Aa' : ''}</i>` : '';
      return `<button type="button" class="ui16-pick${on ? ' is-on' : ''}" data-ui16-pick="${kind}:${o.id}" ${open ? '' : 'disabled'} aria-pressed="${on}" title="${escapeAttr(open ? ui16LookName(kind, o.id) : '🔒 ' + ui16LookHint(o))}">${swatch}<span>${open ? '' : '🔒 '}${escapeHtml(ui16LookName(kind, o.id))}</span></button>`; }).join('')}</div>`;
  return `<div class="ui16-looks">${row('font')}${row('prefix')}${row('suffix')}</div>`;
}
function cos2HighestMap(){ let h = -1; try{ mainConquestMaps().forEach((m, i)=>{ if(conquestMapCleared(m.id)) h = i; }); }catch(e){} return h; }
function cos2SyncAvatar(){
  const av = loadAvatar(), p = COS.avatarPatch(), before = JSON.stringify(av);
  p.nameGrad = COS.profile().nameGrad;
  Object.keys(p).forEach(k=>{ if(p[k] != null) av[k] = p[k]; else if(k === 'character') av.character = defaultAvatar().character; else delete av[k]; });
  if(JSON.stringify(av) !== before) saveAvatar(av);
}
async function showEndSign(m){
  const battlefield = document.querySelector('.battlefield'); if(!battlefield) return;
  const mySeat = m.mode==='liveRanked' ? m.liveMySeat : 1;
  const kind = m.winner===0 ? 'draw' : (m.mode==='pc' ? 'victory' : (m.winner===mySeat ? 'victory' : 'defeat'));
  try{ ui27FlashContext(m, kind); }catch(e){}
  let text = m.mode==='pc' && m.winner!==0 ? `PLAYER ${m.winner} WINS!` : ({victory:'VICTORY!', defeat:'DEFEAT', draw:'DRAW'})[kind];
  if(m.endReason === 'raidTime') text = 'THE TIDE TURNS';
  ['A','B'].forEach(side=>{
    const hq = m.players[side==='A' ? 1 : 2].hq; if(!hq || hq.hp > 0) return;
    if(m._crumbling === side) return;
    const tile = hqTileEl(side); if(!tile) return;
    if(tile.classList.contains('castle-fallen')) return;
    if(!(window.FX && FX.C && FX.C.castleSink) || !fxAtLeast('med') || reducedMotion() || !hasGsap()){ noteCastleGone(side); return; }
    if(window.FX && FX.C && FX.C.castleSink){ try{ FX.C.castleSink(tile, {host: battlefield}).then(()=> noteCastleGone(side)); SoundKit.castleCollapse(); }catch(e){} return; }
    shakeEl(tile);
    const r = tile.getBoundingClientRect(), br = battlefield.getBoundingClientRect();
    for(let i = 0; i < 7; i++){
      const d = document.createElement('span'); d.className = 'castle-dust'; d.setAttribute('aria-hidden','true');
      d.style.left = (r.left - br.left + r.width*(0.1 + i*0.13)) + 'px'; d.style.top = (r.top - br.top + r.height*0.82) + 'px';
      d.style.animationDelay = (i*45) + 'ms'; battlefield.appendChild(d); setTimeout(()=> d.remove(), 1500);
    }
    setTimeout(()=> burnAwayVfx(tile, 1100), 180);
    try{ SoundKit.castleCollapse(); }catch(e){}
  });
  const el = document.createElement('div');
  el.className = 'fight-sign end-sign end-'+kind; el.textContent = text;
  if(kind === 'victory' && flairLairMatch(m)){
    el.classList.add('end-lair'); el.textContent = '';
    const t = document.createElement('span'); t.className = 'fl1-win-title'; t.textContent = TX('ui.fl1-win'); el.appendChild(t);
    const sb = document.createElement('small'); sb.className = 'end-sign-sub fl1-win-sub'; sb.textContent = TX(m.fightFirstClear ? 'ui.fl1-win-first' : 'ui.fl1-win-again'); el.appendChild(sb);
  }
  if(m.endReason === 'raidTime'){ el.classList.add('end-raid-time'); const sub = document.createElement('small'); sub.className = 'end-sign-sub'; sub.textContent = m.coop ? TX('ui.ar3-floor-time') : `The raid ends after ${m.raidRoundCap} turns.`; el.appendChild(sub); }
  battlefield.appendChild(el);
  try{ vfx7End(kind, battlefield, ['A', 'B'].filter(sd=> m.players[sd === 'A' ? 1 : 2].hq && m.players[sd === 'A' ? 1 : 2].hq.hp <= 0).map(hqTileEl)); }catch(e){}
  try{ if(kind==='victory') Songbook.sting('victory'); else if(kind==='defeat') Songbook.sting('defeat'); }catch(e){}
  let tossMs = 0;
  if(m.winner===1 || m.winner===2) try{ tossMs = victoryParade(m.winner===1 ? 'rowMine' : 'rowEnemy') || 0; }catch(e){}
  if(m.winner===1 || m.winner===2) try{ const lose = document.getElementById(m.winner===1 ? 'rowEnemy' : 'rowMine');
    const moved = m.movedUids || new Set(); let n = 0;
    [...(lose ? lose.querySelectorAll('.board-card[data-uid]') : [])].forEach(c=>{ const u = c.getAttribute('data-uid'); if(n >= 3) return;
      if(Math.random() < (moved.has(String(u)) ? .2 : .85)){ const i = n++; setTimeout(()=> maybeEmote(u, 'loss', {el:c, force:true}), 600 + i*260); } }); }catch(e){}
  if(kind==='victory' && hasGsap()){
    const r = battlefield.getBoundingClientRect();
    const frag = document.createDocumentFragment(), leaves = [];
    for(let i=0;i<28;i++){
      const p = document.createElement('span'); p.className = 'end-confetti';
      p.textContent = ['🍂','🍁','✨','⭐','🌰'][i%5];
      p.style.left = '50%'; p.style.top = '50%'; p.style.transform = 'translate(-50%, -50%) scale(.4)';
      frag.appendChild(p);
      const ang = Math.random()*Math.PI*2, dist = 120 + Math.random()*Math.min(r.width, 520)*0.5;
      leaves.push([p, Math.cos(ang)*dist, Math.sin(ang)*dist*0.6 - 40, Math.random()*360-180, 1+Math.random()*.6, 900 + Math.random()*500]);
    }
    battlefield.appendChild(frag);
    leaves.forEach(([p, dx, dy, rot, sc, ms])=>{
      if(!p.animate){ p.remove(); return; }
      const tf = (e, y)=> `translate(-50%, -50%) translate(${(dx*e).toFixed(1)}px, ${(dy*e + y).toFixed(1)}px) rotate(${(rot*e).toFixed(1)}deg) scale(${(.4 + (sc - .4)*e).toFixed(2)})`;
      const total = 950 + 700, e = 1 - Math.pow(1 - Math.min(1, 950 / ms), 2);
      const a = p.animate([
        {offset:0, transform: tf(0, 0), opacity:1, easing:'cubic-bezier(.33,1,.68,1)'},
        {offset: 950 / total, transform: tf(e, 0), opacity:1, easing:'cubic-bezier(.55,.085,.68,.53)'},
        {offset:1, transform: tf(1, 90), opacity:0}], {duration: total, fill:'forwards'});
      a.onfinish = ()=> p.remove();
    });
  }
  const mult = Math.min(2, m.speedMult || 1);
  await sleep(Math.max(Math.round((m.endReason === 'forfeit' ? 1300 : 1400)/mult), tossMs - 300));
  el.classList.add('fight-sign-out');
  await sleep(220); el.remove();
}
function vfxKindOf(ev){
  return ev.type==='statusFx' ? ('statusFx:'+ev.kind) : ev.type;
}
function evNamesUid(e, u){
  if(!e) return false;
  if(String(e.uid) === u || String(e.targetUid) === u || String(e.attUid) === u || String(e.nearUid) === u || String(e.fromUid) === u || String(e.thrownBy) === u) return true;
  if(Array.isArray(e.uids) && e.uids.some(x=> String(x) === u)) return true;
  if(Array.isArray(e.placements) && e.placements.some(p=> p && String(p.uid) === u)) return true;
  return false;
}
function vis4AvalancheBeat(ev, base){
  if(!ev) return base;
  if(ev.type === 'avalanche'){ VIS4_AVA = {att: String(ev.attUid), hits: new Set((ev.hits||[]).map(String))}; return base; }
  if(!VIS4_AVA) return base;
  const same = String(ev.attUid) === VIS4_AVA.att && VIS4_AVA.hits.has(String(ev.targetUid));
  if(same && ((ev.type === 'statusFx' && ev.kind === 'avalancheWait') || ((ev.type === 'hit' || ev.type === 'evaded') && ev.ranged))) return Math.round(base * 0.3);
  if(ev.type !== 'death') VIS4_AVA = null;
  return base;
}
function tallyMatchStat(m, ev){
  if(!m || !ev || (ev.type!=='hit' && ev.type!=='hitHQ')) return;
  if(!m.statTally){ const t = computeMatchStatsFromLog(m.log); m.statTally = {totals: t.totals, perUnitRound: t.perUnitRound}; }
  addMatchStatHit(m.statTally.totals, m.statTally.perUnitRound, ev);
}
function eng24DefeatAdviceOk(){ try{ const sp = FEATURE_SPOTS.find(x=> x.key === 'deck'); return tabOpen('deck') || (loadTutorialDone() && spotAvailable(sp, loadConquestProgress())); }catch(e){ return true; } }
function uxgMapHint(){ if(!loadTutorial2Done() || uxgSeen('map')) return; uxgBump('map'); setTimeout(()=> showToast(TX('ui.uxg-map-hint')), 1800); }
function rewardCardsReveal(){
  const unlocks = [...document.querySelectorAll('.rw-card.is-unlock')], seen = [...document.querySelectorAll('.rw-card.is-seen')];
  if(!unlocks.length && !seen.length && !document.querySelector('.rw-card.res3-nest-card')) return;
  const rich = hasGsap() && fxAtLeast('low') && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  if(!rich){ unlocks.forEach(c=>{ c.classList.add('unlocked'); if(c.classList.contains('is-first-seen')) c.classList.add('shown'); }); seen.forEach(c=> c.classList.add('shown')); document.querySelectorAll('.rw-card.res3-nest-card').forEach(c=> c.classList.add('res3-popped')); return; }
  const splash = (card, text, cls)=>{
    const sp = document.createElement('span'); sp.className = 'rw-splash ' + cls; sp.innerHTML = `<i></i>${text ? `<b>${text}</b>` : ''}`; card.appendChild(sp);
    gsap.fromTo(sp.querySelector('i'), {scale:.2, opacity:.95}, {scale:2.1, opacity:0, duration:.75, ease:'power2.out'});
    const t = sp.querySelector('b'); if(t) gsap.timeline().fromTo(t, {scale:1.8, opacity:0, rotation:-8}, {scale:1, opacity:1, rotation:-4, duration:.35, ease:'back.out(2.2)'}).to(t, {opacity:0, y:-10, duration:.35, delay:.75});
    setTimeout(()=> sp.remove(), 1700);
  };
  const nCards = unlocks.length + seen.length, pace = nCards >= 3 ? 0.7 : nCards === 2 ? 0.85 : 1;
  let t0 = 0.55 * pace;
  unlocks.forEach((card, i)=>{
    const lock = card.querySelector('.rw-lock'), at = t0 + i*0.9*pace;
    gsap.set(card.querySelector('.card-tile'), {filter:'grayscale(.8) brightness(.7)'});
    const tl = gsap.timeline({delay:at}); tl.timeScale(1/pace);
    tl.add(()=>{ splash(card, 'Card unlocked!', 'is-unlock'); try{ SoundKit.newCard(); }catch(e){} });
    if(lock) tl.to(lock, {rotation:-14, duration:.06, repeat:5, yoyo:true, ease:'sine.inOut'}, .1)
      .add(()=>{ lock.classList.add('broken'); try{ SoundKit.lockBreak && SoundKit.lockBreak(); }catch(e){} lockShards(lock); }, .5);
    tl.to(card.querySelector('.card-tile'), {filter:'grayscale(0) brightness(1.35)', duration:.25, ease:'power2.out'}, .5)
      .to(card.querySelector('.card-tile'), {filter:'grayscale(0) brightness(1)', duration:.4, ease:'power1.out', clearProps:'filter'}, .75)
      .fromTo(card, {scale:1}, {scale:1.08, duration:.18, yoyo:true, repeat:1, ease:'power2.out', clearProps:'scale'}, .5)
      .add(()=>{ card.classList.add('unlocked'); if(card.classList.contains('is-first-seen')) card.classList.add('shown'); }, .8);
  });
  t0 += (unlocks.length*0.9 + (unlocks.length ? 0.3 : 0)) * pace;
  const nests = [...document.querySelectorAll('.rw-card.res3-nest-card')];
  nests.forEach((card, i)=>{
    const at = t0 + i*1.1*pace, rays = document.createElement('span'); rays.className = 'res3-nest-rays'; rays.setAttribute('aria-hidden', 'true'); card.prepend(rays);
    gsap.set(card, {scale:.6, opacity:0, y:14});
    gsap.timeline({delay:at})
      .to(card, {opacity:1, y:0, scale:1.14, duration:.42, ease:'back.out(2.4)'})
      .add(()=>{ card.classList.add('res3-popped'); splash(card, card.classList.contains('is-baby') ? TX('results.res3-baby-pop') : TX('results.res3-egg-pop'), 'is-unlock res3-nest-splash'); try{ SoundKit.unlockChime ? SoundKit.unlockChime() : SoundKit.quick && SoundKit.quick(); }catch(e){} })
      .to(card, {scale:1, duration:.5, ease:'elastic.out(1, .5)', clearProps:'scale,y'});
  });
  t0 += nests.length ? (nests.length*1.1 + 0.2) * pace : 0;
  const sp = pace * 0.65;
  seen.forEach((card, i)=>{
    const at = t0 + i*0.7*sp;
    gsap.timeline({delay:at}).timeScale(1/sp)
      .add(()=>{ splash(card, '', 'is-seen'); card.classList.add('shining'); try{ SoundKit.trigger && SoundKit.trigger(); }catch(e){} })
      .add(()=>{ card.classList.add('shown'); }, .45)
      .add(()=> card.classList.remove('shining'), 1.1);
  });
}
function chest1NodeOf(m){ return m.conquestNode && ((findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId) || {}).node || m.conquestNode); }
function sk3Snap(c){ const o = {}; if(c) ['silenced', 'stymied', 'exhaust', 'petrifyLeft', 'grounded', 'stench'].forEach(k=>{ if(c[k] > 0) o[k] = c[k]; }); return o; }
function pinBattleLog(log, force){ log = log || document.getElementById('battleLog'); if(force) battleLogPinned = true; if(log && battleLogPinned){ log.scrollTop = log.scrollHeight; log._setTop = log.scrollTop; } }
function battleLogSync(log){
  if(!log || !log.clientHeight) return;
  if(battleLogPinned && log._setTop != null && log.scrollTop < log._setTop - 2 && !battleLogAtBottom(log)) battleLogPinned = false;
  else if(!battleLogPinned && battleLogAtBottom(log)) battleLogPinned = true;
  if(!battleLogPinned && log._setTop != null) battleLogScrollTop = log.scrollTop;
}
function animMs(){
  const mult = (matchState && matchState.speedMult) || 1;
  const sd = (ms, floor)=> Math.max(floor||40, Math.round(ms/mult));
  const k2 = typeof ANIM2_NOW !== 'undefined' && ANIM2_NOW ? ANIM2_K : {windup: 1, strike: 1};
  return { windup: sd(390*k2.windup, 50*k2.windup), strike: sd(570*k2.strike, 70*k2.strike), projectile: sd(690,70), impactPad: sd(180,30), death: sd(Math.round((sharpBoard() ? 320 : 480) * (typeof fxStyle === 'function' && fxStyle() === 'minimal' ? 0.6 : 1)),120) };
}
function bossRowPlayFx(uid, i){
  const lvl = (typeof fxLevel === 'function') ? fxLevel() : 'high'; if(lvl === 'none' || typeof document === 'undefined') return;
  const el = boardCardEl(uid); if(!el) return;
  if(reducedMotion() || lvl === 'low' || !hasGsap()){ const t = el.querySelector('.card-tile') || el; t.style.transition = 'opacity .22s ease-out'; t.style.opacity = '0';
    requestAnimationFrame(()=> requestAnimationFrame(()=>{ t.style.opacity = ''; setTimeout(()=>{ t.style.transition = ''; }, 260); })); return; }
  const re = document.getElementById('rowEnemy'), r = re ? re.getBoundingClientRect() : null; if(!r) return;
  const tile = el.querySelector('.card-tile'), w = tile ? tile.getBoundingClientRect().width * 0.6 : 0;
  el.style.visibility = 'hidden';
  setTimeout(()=>{ const c = boardCardEl(uid) || el; if(!handFlightProxy(c, uid, {x: r.left + r.width/2 + (i ? 30 : -30), y: Math.max(-60, r.top - 150), kind:'hand', w: w || null, rotate: i ? 8 : -8})) c.style.visibility = ''; }, 90 * (i + 1));
}
function playHandSummonGlow(uid){
  const el = boardCardEl(uid); if(!el) return;
  const ring = document.createElement('div');
  ring.className = 'fx-burst summon-glow-ring';
  el.appendChild(ring);
  setTimeout(()=> ring.remove(), 520);
  ['-16%','116%'].forEach((left, i)=>{
    const spark = document.createElement('div');
    spark.className = 'fx-burst summon-spark';
    spark.textContent = '✨';
    spark.style.left = left;
    spark.style.animationDelay = (i*40)+'ms';
    el.appendChild(spark);
    setTimeout(()=> spark.remove(), 560);
  });
}
function shakeEl(el){
  if(!el) return;
  const uid = el.getAttribute && el.getAttribute('data-uid');
  const isFlipping = uid && flippingEls.has(uid);
  if(hasGsap() && !isFlipping){
    gsap.killTweensOf(el, 'x');
    const d = animMs().impactPad/1000/4;
    gsap.timeline()
      .to(el, {x:-6, duration:d, ease:'power1.inOut'})
      .to(el, {x:6, duration:d*1.6, ease:'power1.inOut'})
      .to(el, {x:-3, duration:d*1.2, ease:'power1.inOut'})
      .to(el, {x:0, duration:d, ease:'power1.inOut', clearProps:'x'});
  } else if(!hasGsap()){
    el.classList.add('shake');
    setTimeout(()=> el.classList.remove('shake'), 340);
  }
}
function pl2BrambleTile(el){ return el && (el.classList.contains('card-tile') ? el : (el.querySelector('.card-tile') || el)); }
function bugCrawlVfx(el, o){
  o = o || {}; if(!el || !el.isConnected || reducedMotion() || !fxAtLeast('med') || !el.animate) return;
  const r = ui23Rect(el.getBoundingClientRect()); if(!r) return;
  const host = fxHostAt(el, 1100, r), n = Math.min(10, o.n || 9), cx = r.width/2, cy = r.height*.55;
  for(let i = 0; i < n; i++){ const b = document.createElement('i'); b.className = 'fx6-bug'; host.appendChild(b);
    const a = i/n*6.283 + Math.random()*.7, R = r.width*(.38 + Math.random()*.32), x1 = cx + Math.cos(a)*R, y1 = cy + Math.sin(a)*R*.8;
    const a2 = a + (Math.random() - .5)*2.2, L = r.width*(.12 + Math.random()*.16), x2 = x1 + Math.cos(a2)*L, y2 = y1 + Math.sin(a2)*L;
    const a3 = a2 + (Math.random() - .5)*2.2, x3 = x2 + Math.cos(a3)*L*.8, y3 = y2 + Math.sin(a3)*L*.8, deg = v=> Math.round(v*57.3 + 90);
    const f = (x, y, h, op, sc)=> ({transform:`translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${deg(h)}deg) scale(${sc})`, opacity:op});
    b.animate([Object.assign(f(cx, cy, a, 0, .5), {easing:'ease-out'}), Object.assign(f(x1, y1, a, 1, 1), {offset:.28, easing:'linear'}), Object.assign(f(x2, y2, a2, 1, 1), {offset:.58}), Object.assign(f(x3, y3, a3, 0, .9), {offset:1})],
      {duration:900, delay:i*10, fill:'forwards'}); }
}
function fx9GuardSync(el, c){
  if(!el || !c || !el.classList.contains('has-guard')) return; const up = fx9GuardUp(c); fx9GuardMem(c, up);
  if(up === !el.classList.contains('guard-down')) return;
  clearTimeout(el._fx9GpT); el.classList.remove('gp-rise', 'gp-fall'); el.classList.toggle('guard-down', !up);
  if(fxLevel() === 'none') return; void el.offsetWidth; el.classList.add(up ? 'gp-rise' : 'gp-fall'); el._fx9GpT = setTimeout(()=> el.classList.remove('gp-rise', 'gp-fall'), 650);
}
function battleNoticeClear(){ clearTimeout(BN.t); BN.q = []; BN.cur = null; document.querySelectorAll('.bn-host').forEach(e=> e.remove()); }
function updateEnemyHandCount(m){
  const el = document.getElementById('enemyHandCount'); if(!el || !m || !m.players || !m.players[2]) return;
  const n = (m.players[2].hand || []).length, txt = `${n} 🃏`; if(EmojiStyle.textOf(el) === txt) return;
  el.textContent = txt; el.classList.toggle('is-zero', !n); el.title = `Cards in the enemy's hand: ${n}`; el.setAttribute('aria-label', `Enemy hand: ${n} card${n===1?'':'s'}`);
  el.classList.remove('ehc-bump'); void el.offsetWidth; el.classList.add('ehc-bump');
}
function flashShield(el){
  if(!el) return;
  SoundKit.shield();
  const s = document.createElement('div');
  s.className = 'shield-flash';
  s.textContent = '🛡';
  el.appendChild(s);
  setTimeout(()=> s.remove(), 650);
}
function dnText(dmg, type, mods, crit, blocked){ const p = dmgFloatParts(dmg, type, crit, mods, blocked); return p.text.replace(' ', '') + (p.post || ''); }
function killFeedOf(defId){
  const e = ((getCardDefs()[defId] || {}).effects) || {};
  if(Array.isArray(e.triggers) && e.triggers.some(t=> t && t.on === 'onKill')) return 'trigger';
  return (e.momentum || e.midas || e.slashBurn) ? 'skill' : null;
}
function upkeepHoldMs(events, m){
  let ms = 0;
  (events || []).forEach(ev=>{ if(!ev || ev.type === 'draw') return;
    ms = Math.max(ms, (ev.type === 'hit' || ev.type === 'hitHQ') ? (fightSafe(()=> eighthHitAtMs(ev)) || 600) + 360 : ev.type === 'wave' ? 1250
      : ev.type === 'fieldTick' && ev.field === 'scorched' ? GROUND_BOIL_MS : ev.type === 'fieldTick' && ev.uid != null ? 900 : 650); });
  const mult = (m && m.speedMult) || 1;
  const sweep = (events || []).some(ev=> ev && ev.type === 'fieldTick' && (ev.field === 'wildfireSweep' || ev.field === 'scorchedSweep')) ? scorchSweepMs(m) + Math.round(450 / mult) : 0;
  const gap = fieldGapMaxMs(events, m);
  return ms ? Math.max(sweep, Math.max(120, Math.round(Math.min(1600, ms) / mult)) + gap) : 0;
}
function fieldGapStamp(events, m){
  const seen = {}, mult = Math.max(1, (m && m.speedMult) || 1);
  (events || []).forEach(ev=>{ if(!ev || ev.type !== 'fieldTick' || ev.uid == null || /Sweep$/.test(ev.field || '')) return;
    if(!(Number(ev.dmg) > 0) && !(Number(ev.roll) > 0)) return;
    const k = String(ev.uid), n = seen[k] || 0; seen[k] = n + 1; ev._fxGap = n ? Math.round(n * FIELD_GAP_MS / mult) : 0; });
  return events;
}
function groundBoilVfx(ev){
  const el0 = boardCardEl(ev.uid), r0 = el0 ? el0.getBoundingClientRect() : null; if(!r0) return;
  const still = reducedMotion() || !fxAtLeast('low');
  const host = fxHostAt(el0, GROUND_BOIL_MS + 900, r0);
  if(!still){ const b = document.createElement('div'); b.className = 'ground-boil'; b.setAttribute('aria-hidden', 'true');
    b.innerHTML = '<i class="gb-pool"></i>' + [0, 1, 2, 3, 4, 5].map(k=> '<i class="gb-bub" style="--k:' + k + '"></i>').join('') + '<i class="gb-haze"></i>';
    host.appendChild(b); setTimeout(()=> b.remove(), GROUND_BOIL_MS + 200); }
  try{ SoundKit.fireIgnite ? SoundKit.fireIgnite() : SoundKit.boom && SoundKit.boom(); }catch(e){}
  setTimeout(()=>{ try{ dnFloat(host, ev.dmg, {type:'heat', mods: ev.mods, fit:true}); }catch(e){}
    const el = boardCardEl(ev.uid); if(el){ el.classList.add('erupt-hit'); setTimeout(()=> el.classList.remove('erupt-hit'), 700); try{ updateCardHpDisplay(ev.uid); }catch(e){} } }, still ? 0 : 380);
}
function fix3StandIn(t){ try{ const r = t.getBoundingClientRect(); if(!r.width) return null; const p = document.createElement('div'); p.className = 'fix3-portal-standin'; p.setAttribute('aria-hidden', 'true');
  p.style.cssText = `position:fixed; left:${r.left}px; top:${r.top}px; width:${r.width}px; height:${r.height}px; pointer-events:none; z-index:1;`; document.body.appendChild(p);
  setTimeout(()=> p.remove(), 1600); return p; }catch(e){ return null; } }
function eighthHitAtMs(ev){
  { const lb = lightningBoltOf(ev); if(lb) return lb.ms; }
  const am = animMs(), pa = matchState && matchState.pendingArrow;
  if(ev._cleave) return am.windup;
  { const q = quickImpactMs(ev); if(q != null) return q; }
  { const c = castleShotMs(ev); if(c != null) return c; }
  if(ev.ranged && pa && String(pa.uid) === String(ev.attUid)) return Math.round(am.windup*0.6) + arrowFlightMs();
  return ev.ranged ? am.windup + am.projectile : am.windup + am.impactPad;
}
function vis5HzDisarm(ev, el){
  try{ const m = matchState, k = ev.pid + ':s' + ev.slot, e = m && m.vis5Hz && m.vis5Hz[k]; if(e){ delete e.h[ev.kind]; if(!Object.keys(e.h).length) delete m.vis5Hz[k]; }
    const cell = w2CellEl(ev.pid, ev.slot);
    [el, cell].forEach(host=>{ if(!host) return; host.querySelectorAll('.w2-hazard-mark.' + ev.kind).forEach(x=> x.remove()); if(ev.kind === 'trap') host.querySelectorAll('.vis3-trap-ring').forEach(x=> x.remove()); });
  }catch(e){}
}
function eqHazardText(d){ const h = d.hazard || {}, k = EQ_HZ_TEXT[h.kind] ? h.kind : 'rubble'; return EQ_HZ_TEXT[k]({rounds: h.rounds || 3, n: h.n || 1}); }
function eqLogText(ev, nm){
  switch(ev.type){
    case 'equip': return ev.pending ? {cls:'gold', text: TX('ui.eq-log-equip-pending', {unit: nm(ev.defId), item: nm(ev.equipDefId)})} : null;
    case 'equipReady': return {cls:'gold', text: TX('ui.eq-log-equip-ready', {unit: nm(ev.defId), item: nm(ev.equipDefId), a: ev.attack, h: ev.health})};
    case 'equipLaid': return {cls:'', text: TX('ui.eq-log-laid', {side: sideLabel(ev.side), item: nm(ev.equipDefId)})};
    case 'equipDrop': return {cls:'', text: TX('ui.eq-log-drop', {item: nm(ev.equipDefId), unit: nm(ev.fromDefId)})};
    case 'floorSet': return ev.hidden && tiles1Hidden(ev.side === 'B' ? 2 : 1) ? {cls:'', text:''} : {cls:'', text: ev.rounds == null ? TX('ui.tiles1-log-set-all', {icon: EQ_FLOOR_ICON[ev.kind] || '⚠️', side: sideLabel(ev.side), kind: (EQ_KIND_NAME[ev.kind] || EQ_KIND_NAME.rubble)()}) : TX('ui.eq-log-floor-set', {icon: EQ_FLOOR_ICON[ev.kind] || '⚠️', side: sideLabel(ev.side), kind: (EQ_KIND_NAME[ev.kind] || EQ_KIND_NAME.rubble)(), r: ev.rounds})};
    case 'floorTick': { const icon = EQ_FLOOR_ICON[ev.kind] || '⚠️', unit = nm(ev.defId), kind = (EQ_KIND_NAME[ev.kind] || EQ_KIND_NAME.rubble)();
      if(ev.action === 'status') return {cls:'', text: ev.status === 'wet' ? TX('ui.tiles1-log-wet', {icon, unit, kind}) : TX('ui.tiles1-log-confused', {icon, unit, kind})};
      if(ev.action === 'wait') return {cls:'', text: TX('ui.tiles1-log-wait', {icon, unit, kind, n: ev.wait})};
      return ev.dmg != null ? {cls:'', text: TX('ui.eq-log-tick-dmg', {icon, unit, n: ev.dmg, kind})} : {cls:'poison', text: TX('ui.eq-log-tick-poison', {icon, unit, n: ev.poison || ev.bleed || 0, kind})}; }
    case 'floorSlide': return {cls:'', text: TX('ui.eq-log-slide', {unit: nm(ev.defId)})};
    case 'floorEnd': return {cls:'', text: ev.why === 'wind' ? TX('ui.tiles1-log-wind', {kind: (EQ_KIND_NAME[ev.kind] || EQ_KIND_NAME.rubble)()}) : TX('ui.eq-log-end', {icon: EQ_FLOOR_ICON[ev.kind] || '⚠️', kind: (EQ_KIND_NAME[ev.kind] || EQ_KIND_NAME.rubble)()})};
  }
  return null;
}
function eq2Rc(uid){ const m = matchState; return m && m.replayCards && uid != null ? m.replayCards[uid] : null; }
function en7Rc(uid){ const m = matchState; return m && m.replayCards && uid != null ? m.replayCards[uid] : null; }
function field3Vfx(ev){
  if(!ev || ev.type !== 'fieldTick' || !matchState) return; const m = matchState, rc = ev.uid != null && m.replayCards ? m.replayCards[ev.uid] : null;
  if(ev.field === 'funkySpores' && ev.uid == null){ try{ if(fxAtLeast('low')) Songbook.warp(window.FX && FX.V ? FX.V.FUNKY_WARP_MS : 900); }catch(e){} try{ funkyBanner(); }catch(e){} return; }
  if(ev.field === 'funkySpores'){ const el = boardCardEl(ev.uid); if(rc) rc.poison = ev.total != null ? ev.total : (rc.poison||0) + 1;
    if(el) try{ floatText(el, TX('ui.en7-float-poison', {n: 1}), 'poison'); SoundKit.poisonApply(); if(window.FX && FX.V && !reducedMotion()) FX.V.fieldMark(el, {kind:'poison', level: fxAtLeast('med') ? 'high' : 'low'}); }catch(e){}
    try{ updateCardStatusDisplay(ev.uid); }catch(e){} return; }
  if(ev.field === 'icefall'){ try{ SoundKit.iceFall ? SoundKit.iceFall() : SoundKit.freezeChime(); }catch(e){} const cards = (ev.uids || []).map(u=> boardCardEl(u)).filter(Boolean);
    if(cards.length && !reducedMotion() && fxAtLeast('low') && window.FX && FX.A && FX.A.landslide) try{ FX.A.landslide(cards, {host: document.getElementById('battlefieldEl'), ice: true}); }catch(e){} return; }
  if(ev.field === 'icefallHit'){ const el = boardCardEl(ev.uid); if(rc && ev.dmg > 0) rc.hp = Math.max(0, (rc.hp||0) - ev.dmg); try{ updateCardHpDisplay(ev.uid); }catch(e){}
    if(el) try{ dnFloat(el, ev.dmg, {type:'cold', mods: ev.mods}); shakeEl(el); }catch(e){} }
}
function ambushEcho(cardEl){
  if(!cardEl || reducedMotion()) return 0; const lv = fxLevel(); if(lv === 'none') return 0;
  const card = cardEl.closest ? (cardEl.closest('.board-card') || cardEl) : cardEl, cr = card.getBoundingClientRect(); if(!(cr.width > 0)) return 0;
  const pip = card.querySelector('.ab-sk[data-sk="ambush"]'), r = (pip && pip.getBoundingClientRect().width > 0 ? pip : card).getBoundingClientRect(), k = cr.width / (card.offsetWidth || cr.width);
  const n = lv === 'low' ? 2 : 3, ms = lv === 'low' ? 400 : 600, x = (r.left + r.width / 2 - cr.left) / k, y = (r.top + r.height / 2 - cr.top) / k, size = Math.max(14, Math.min(26, r.width)) / k;
  const host = fx9CardHost(card, ms * 2 + 400); if(!host) return 0; let made = 0;
  for(let i = 0; i < n; i++){
    const d = document.createElement('div'); d.className = 'ambush-echo-ring'; d.setAttribute('aria-hidden', 'true');
    Object.assign(d.style, {position:'absolute', left:x + 'px', top:y + 'px', width:size + 'px', height:size + 'px', marginLeft:(-size / 2) + 'px', marginTop:(-size / 2) + 'px', borderRadius:'50%', border:'2px solid #ffe14a', boxShadow:'0 0 6px #ffcf2a', pointerEvents:'none', opacity:0});
    host.appendChild(d); made++;
    try{ const an = d.animate([{opacity:.9, transform:'scale(.6)'}, {opacity:0, transform:'scale(3)'}], {duration:ms, delay:i * Math.round(ms / 5), easing:'ease-out', fill:'both'}); an.onfinish = ()=> d.remove(); }catch(e){ d.remove(); }
  }
  return made;
}
function enemySurrendersNow(m){ const e = m.players[2], me = m.players[1]; return !e.deck.length && !e.hand.some(h=> m.engine.canPlay(e, h.defId, h.uid)) && !w2LiveCreatures(e) && w2LiveCreatures(me); }
function fxHook(name, ...args){
  try{ if(!bwFxP && !document.getElementById('bwLoader')) bwFx(); }catch(e){}
  const FX = window.FX; if(!FX || reducedMotion() || fxLevel() === 'none') return;
  let env = null;
  FX_BATCHES.forEach(k=>{ const h = FX[k] && FX[k].hooks && FX[k].hooks[name]; if(typeof h !== 'function') return;
    try{ h(...args, env || (env = fxEnv())); }catch(e){ if(window.__fxDebug) console.warn('FX.' + k + '.hooks.' + name, e); } });
}
function en2Snap(cl, at, tl){ tl.to(cl.top, {rotation:-26, svgOrigin:'12 26', duration:.08, ease:'power2.out'}, at).to(cl.bot, {rotation:22, svgOrigin:'12 26', duration:.08, ease:'power2.out'}, at)
  .to([cl.top, cl.bot], {rotation:0, svgOrigin:'12 26', duration:.07, ease:'power3.in'}, at + .1); }
function en4ImpactMs(){ const am = animMs(); return am.windup + am.impactPad; }
function en5BreachVfx(ev){
  const m = matchState, side = ev.targetSide;
  setTimeout(()=>{ if(matchState !== m) return; const hq = hqTileEl(side);
    try{ SoundKit.pierceTone && SoundKit.pierceTone(); }catch(e){}
    if(hq){ try{ flashHqDamage(hq); hq.classList.remove('en5-breach-hit'); void hq.offsetWidth; hq.classList.add('en5-breach-hit'); setTimeout(()=> hq.classList.remove('en5-breach-hit'), 600); }catch(e){} }
    { const at = hqRibbonFloatAnchor(side) || hq; if(at) try{ dnFloat(at, ev.dmg, {addCls:'hq-big en5-breach-num', fit:false}); }catch(e){} }
    try{ displayHqDamage(m, side, ev.dmg); }catch(e){}
    const src = boardCardEl(ev.attUid);
    if(src && hq && hasGsap() && !reducedMotion() && fxAtLeast('low')){ const a = en2Ctr(src), b = en2Ctr(hq), chip = en2Layer('🧱', 'en5-breach-chip');
      gsap.set(chip, {x:a.x, y:a.y, xPercent:-50, yPercent:-50, scale:.5, opacity:0});
      gsap.timeline({onComplete:()=>{ chip.remove(); try{ en2Ring(b.x, b.y, 70); }catch(e){} }})
        .to(chip, {opacity:1, scale:1, duration:.08})
        .to(chip, {x:b.x, y:b.y, rotation:200, duration:.32, ease:'power2.in'})
        .to(chip, {scale:1.4, opacity:0, duration:.14}); }
  }, en4ImpactMs());
}
function fx1206Later(fn, ms){ const run = ()=>{ try{ fn(); }catch(e){} }; if(typeof gsap !== 'undefined') gsap.delayedCall(Math.max(0, ms || 0)/1000, run); else setTimeout(run, Math.max(0, ms || 0)); }
function fx1206Flash(el, kind){ const t = fx1206Pip(el, kind) || (el && el.querySelector && el.querySelector('.badges:not(.only-bounty)')) || el; if(!t || !t.classList) return;
  t.style.setProperty('--f12c', FX1206[kind].c); t.classList.add('fxv-f12-flash'); fx1206Later(()=>{ t.classList.remove('fxv-f12-flash'); t.style.removeProperty('--f12c'); }, 250); }
function vfxcCaveEcho(el, crit){
  if(!crit || !el || !vfx7Draws()) return 0; const m = matchState, ids = (m && (m._vfx7 || (m._vfx7 = vfx7LooksFor(m)))) || [];
  if(!(vfxcMapNo() === 33 || ids.includes('echoes') || ids.includes('caveIn'))) return 0;
  vfx7Later(el, r=>{ const [x, y] = vfxcMid(r); vfxcN('fx1206-ring', x, y, [[0, 0, .6, 0], [0, 0, 1.4, .8], [0, 0, 5, 0]], 760/vfx7Speed(), 140/vfx7Speed(), {c:'#c9d4ff'}); }); return 1;
}
function vfxdTick(){
  vfxdT.t = 0; const m = matchState; if(!m || m.over) return;
  vfxdT.t = setTimeout(vfxdTick, 1400 + Math.random()*1800);
  if(!vfxdStill(m) || document.querySelectorAll('.vfxd-host').length >= (fxAtLeast('high') ? 2 : 1)) return;
  const now = performance.now(), nx = (m._vfxd || (m._vfxd = {next:new Map(), ore:new Map()})).next, ready = [];
  document.querySelectorAll('#rowMine .board-card[data-uid], #rowEnemy .board-card[data-uid]').forEach(e=>{ const k = vfxdKind(e.getAttribute('data-defid')), u = e.getAttribute('data-uid'); if(!k) return;
    if(!nx.has(u)) nx.set(u, now + Math.random()*VFXD_WAIT[k][1]); else if(nx.get(u) <= now) ready.push([e, k, u]); });
  if(!ready.length) return; const [e, k, u] = ready[Math.floor(Math.random()*ready.length)], w = VFXD_WAIT[k];
  if(vfxdIdle(k, e)) nx.set(u, now + w[0] + Math.random()*(w[1] - w[0]));
}
function vfxdGlints(el, k){
  if(!el || !vfx7Draws()) return 0;
  vfx7Later(el, r=>{ const sp = vfx7Speed(), z = Math.max(11, r.width*.11); for(let i = 0; i < k; i++){ const last = i === k - 1;
    vfxcN('vfxd-glint', r.right - r.width*.05, r.top + r.height*(.62 - .12*i), [[0, 0, .3, 0, 0], [0, 0, last ? 1.5 : 1, 1, 45], [0, 0, last ? 1.1 : .7, 0, 90]], (last ? 640 : 460)/sp, (200 + i*70)/sp, {w:z, h:z}); } });
  return k;
}
function statColorClassForWinPct(frac){
  const pct = frac*100;
  if(pct>=90 || pct<=10) return 'stat-rainbow';
  if(pct>=75) return 'stat-great';
  if(pct>=60) return 'stat-good';
  if(pct>=52) return 'stat-mild-good';
  if(pct>=48) return 'stat-normal';
  if(pct>=40) return 'stat-mild-bad';
  if(pct>=25) return 'stat-bad';
  return 'stat-terrible';
}
function forgeCopyDef(id, sel){ if(!sel || !copyModelOn() || !(myCardCopies[id]||[]).length) return sel; const uid = forgeUid(id), L = forgeCopyLevel(id, uid); let gem; try{ gem = socketGemOfCopy(id, copyByUid(id, uid)); }catch(e){ gem = undefined; } const d = copyDefAt(id, L, gem); return d ? Object.assign({}, d, {id}) : sel; }
function forgeSortCmp(defs, rIdx){ const nm = (a, b)=> defs[a].name.localeCompare(defs[b].name);
  return (a, b)=>{ const A = defs[a], B = defs[b];
    switch(forgeSort){
      case 'level': return getCardLevel(b) - getCardLevel(a) || nm(a, b);
      case 'rarity': return rIdx(b) - rIdx(a) || nm(a, b);
      case 'cost': return (A.cost||0) - (B.cost||0) || nm(a, b);
      case 'wait': return (A.wait||0) - (B.wait||0) || (A.cost||0) - (B.cost||0) || nm(a, b);
      case 'attack': return (B.attack||0) - (A.attack||0) || nm(a, b);
      case 'health': return (B.health||0) - (A.health||0) || nm(a, b);
      default: return nm(a, b);
    } }; }
function forgeBaseDef(id){ return (id in liveCards ? liveCards[id] : CARD_DEFS_BASELINE[id]) || getCardDefs()[id]; }
function skirmishDropRarityRoll(mapNo, rng){
  rng = rng || Math.random;
  const row = SKIRMISH_DROP_RARITY.find(([from])=> (mapNo || 0) >= from)[1], ladder = RARITY_DEFS.filter(r=> !r.as && r.key !== 'starter').map(r=> r.key);
  let base = row[0][0], r = rng(); for(const [k, p] of row){ if(r < p){ base = k; break; } r -= p; }
  const i0 = ladder.indexOf(base), s = rng(); let i = i0;
  if(s < SKIRMISH_DROP_SHIFT) i = Math.max(0, i0 - 1); else if(s < 2 * SKIRMISH_DROP_SHIFT){ i = i0 + 1; if(rng() < SKIRMISH_DROP_SHIFT) i++; }
  return {base, rar: ladder[Math.min(i, ladder.length - 1)]};
}
function fightDropEnergy(kind){
  kind = kind || 'skirmish'; if(kind === 'tutorial') return 0;
  return ENERGY_COST[kind] != null ? ENERGY_COST[kind] : ENERGY_COST[baseKind(kind)] != null ? ENERGY_COST[baseKind(kind)] : ENERGY_COST.skirmish;
}
function forgeRaidCostHTML(raid, cost){
  const sh = raidShardsOf(raid.id);
  return btnCostHTML({dust: cost.dust, gold: cost.gold}, [{icon: raidShardIcon(raid), need: cost.shards, have: sh, label: raidShardName(raid)}]);
}
function gemFuseHTML(){ const st = materiaStore();
  return `<div class="c3-fuse"><p class="forge-note"><b>${escapeHtml(TX('ui.c3-fuse-title'))}</b> ${escapeHtml(TX('ui.c3-fuse-how'))}</p><div class="ench-grid">${MATERIA_KINDS.map(m=>{ const into = socketKind(m.id + '2');
    return `<button type="button" class="ench-opt" data-gem-fuse="${m.id}" ${gemFuseProblem(m.id) ? 'aria-disabled="true"' : ''}><span class="eo-ico">${m.icon}${m.icon}</span><b>${escapeHtml(TX('ui.c3-fuse-into', {gem: socketGemName(into.id)}))}</b><small>${escapeHtml(socketGemFx(into.id))}</small><span class="eo-have">${escapeHtml(TX('ui.c3-fuse-have', {n: st[m.id]||0, g: st[into.id]||0}))}</span></button>`; }).join('')}</div>
    <p class="forge-note h1-cost-line">${escapeHtml(TX('ui.c3-fuse-cost'))}${btnCostHTML(GEM_FUSE_COST)}</p></div>`; }
function fusePreview(id, n){
  const a = (myCardCopies && myCardCopies[id]) || []; if(!a.length) return null;
  const d = getCardDefs()[id] || {}, spares = fuseSpareCount(id), cap = maxCopiesForRarity(d.rarity), extras = Math.min(spares, copiesBeyondCap(a.length, cap));
  const k = Math.max(0, Math.min(spares, n == null ? extras : n | 0)), per = duplicateValue(id), now = forgeCreditOf(id);
  const after = {dust: now.dust + per.dust * k, gold: now.gold + per.gold * k}, L = forgeCopyLevel(id, null);
  const r0 = fuseCreditReach(id, L, now), r1 = fuseCreditReach(id, L, after);
  return {id, level: L, owned: a.length, cap, spares, extras, n: k, per, creditNow: now, creditAfter: after, reachNow: r0.to, paysTo: r1.to, nextPct: r1.pct, keeps: a.length - k};
}
function fuseReachText(p){
  if(p.level >= 10) return TX('ui.fg-fuse-lb');
  if(p.paysTo > p.level) return TX('ui.fg-fuse-pays', {from: p.level, to: p.paysTo}) + (p.paysTo < 10 && p.nextPct > 0 ? ' · ' + TX('ui.fg-fuse-part', {pct: Math.round(p.nextPct * 100), next: p.paysTo + 1}) : '');
  return TX('ui.fg-fuse-part', {pct: Math.round(p.nextPct * 100), next: p.level + 1});
}
function homeReadyCount(){
  let q = 0, a = 0; try{ q = tabOpen('quests') ? claimableQuestCount() : 0; }catch(e){}
  try{ if(tabOpen('deck')){ const ctx = achievementContext(); a = ACHIEVEMENT_DEFS.filter(d=>{ const st = achievementStatus(d, ctx); return st.claimable && !st.claimed; }).length; } }catch(e){}
  return {q, a};
}
function homeChipsHTML(){
  const out = []; const chip = (id, ico, n, label)=> `<button type="button" class="hv2-chip" id="${id}" aria-label="${escapeAttr(label)}"><span aria-hidden="true">${ico}</span><b>${escapeHtml(n)}</b></button>`;
  try{ if(tabOpen('raid') && featureUnlocked('raid')){ const d = liveRaidDefs()[0]; if(d){ const st = currentRaidStateFor(d), pct = st.total ? Math.max(0, Math.min(100, Math.round(100 * st.remaining / st.total))) : 0; out.push(chip('homeChipRaid', '🐲', pct + '%', TX('ui.uiux1c-chip-raid', {n: pct}))); } } }catch(e){}
  try{ const eggs = nestState().eggs.filter(e=> e.hatchAt), now = Date.now(); if(eggs.length){ const soon = Math.min(...eggs.map(e=> e.hatchAt)), left = soon - now;
    out.push(chip('homeChipEgg', '🥚', left <= 0 ? '✓' : fmtCountdown(left), left <= 0 ? TX('ui.uiux1c-chip-egg-ready') : TX('ui.uiux1c-chip-egg', {t: fmtCountdown(left)}))); } }catch(e){}
  const r = homeReadyCount(), n = r.q + r.a; if(n) out.push(chip('homeChipClaim', '🎁', String(n), TX('ui.uiux1c-chip-claim', {n})));
  return out.length ? `<div class="hv2-chips">${out.join('')}</div>` : '';
}
function nav5Wire(root){
  root.querySelectorAll('[data-n5]').forEach(b=> b.addEventListener('click', ()=>{ const t = NAV3_TABS.find(x=> x.k === b.dataset.n5); if(nav3Locked(t)){ showToast(TX('toast.that-opens-up-later-keep-pushing')); return; } t.go(); }));
  const a = root.querySelector('#homeAscendBtn'); if(a) a.addEventListener('click', ()=>{ const p = homePlaces().find(x=> x.k === 'exp'); if(p) p.go(); else { denyShake(a); showToast(TX('toast.that-opens-up-later-keep-pushing')); } });
  const x = root.querySelector('#homeExploreBtn'); if(x) x.addEventListener('click', ()=>{ if(matchState && !matchState.over){ homeGo('play'); return; }
    if(!(loadTutorialDone() || adminModeEnabled || devModeEnabled)){ if(!loadFactionChoice()) showFactionScreen(); else beginTutorialStage(loadTutorialStage()); return; }
    if(!matchState && loadTutorialDone() && loadResumeSnapshot()){ if(!resumeAbandonedMatchNow()) renderHome(); return; }
    const nf = homeNextFight(); if(nf){ conquestSelectedMap = nf.map.id; conquestSelectedNodeKey = null; } homeGo('play'); });
}
function adminReelBtn(root){
  const host = adminModeEnabled && (root.querySelector('.n5-foot') || root.querySelector('.home-menu')); if(!host) return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'hv2-chip'; b.id = 'adminReelBtn'; b.translate = false;
  b.innerHTML = '<span aria-hidden="true">🎬</span><b>Effects reel</b>'; b.addEventListener('click', adminReelOpen); host.appendChild(b);
}
function villageState(){
  const u = loadUnlocks().unlocked, p = loadConquestProgress(), S = {stage: villageStage(), at: {road: 2}, won: [], map: {}, forge: featureUnlocked('forge'), lit: villageLit(), night: currentTimeOfDay() === 'night' || loadAtmosphere() === 'moonlit'}; let next = false;
  for(const k of ['camp', 'market', 'notice', 'library', 'arena', 'tavern']){ const sp = FEATURE_SPOTS.find(x=> x.key === VL[k].spot), open = !!u[sp.key], won = !open && spotAvailable(sp, p); S.map[k] = sp.mapNumber;
    S.at[k] = open ? (VL[k].grown() ? 3 : 2) : won || !next ? 1 : 0; if(won) S.won.push(k); else if(!open) next = true;
    if(k === 'camp'){ const f = spotAfterKeys(sp); S.camp = {n: f.filter(x=> p.completed.includes(conquestNodeId(sp.map, x))).length, m: f.length}; } }
  if(S.at.camp > 1 && expeditionOpen()) S.at.gate = 2;
  return S;
}
function villageLit(){
  const lit = {}, put = (k, f, go)=>{ try{ if(!lit[k] && f()) lit[k] = go; }catch(e){} };
  put('camp', ()=> tabOpen('nest') && nestState().eggs.some(e=> e.hatchAt && e.hatchAt <= Date.now()), ()=> switchTab('nest'));
  put('notice', ()=> tabOpen('quests') && claimableQuestCount() > 0, ()=> openQuestsModal());
  put('notice', ()=> tabOpen('quests') && scaleTrailClaimable(), ()=> openQuestsModal('scales'));
  put(tabOpen('quests') ? 'notice' : 'you', ()=> res4TrailOpen() && res4TrailClaimable() > 0, ()=> switchTab('trail'));
  put('notice', ()=> tabOpen('raid') && featureUnlocked('raid') && liveRaidDefs().some(d=> raidClaimsFor(d).length), ()=> homeGo('play', 'raid'));
  put('you', ()=> homeReadyCount().a > 0, ()=> homeGo('achievements'));
  return lit;
}
function saveItems(o){ try{ localStorage.setItem(ITEMS_KEY, JSON.stringify(o)); }catch(e){} }
function addRaidBonusTickets(n){ const v = Math.max(0, raidBonusTickets() + Math.round(Number(n) || 0)); try{ localStorage.setItem(RAID_BONUS_TICKET_KEY, String(v)); }catch(e){} return v; }
function addRaidTicketItems(n){ const v = Math.max(0, raidTicketItems() + Math.round(Number(n) || 0)); try{ localStorage.setItem(RAID_TICKET_ITEM_KEY, String(v)); }catch(e){} return v; }
function adminRaidTicketsHTML(where){
  if(!adminAllowed()) return '';
  const n = currentRaidPoints();
  return `<div class="admin-rt ${where === 'hub' ? 'is-hub' : ''}" role="group" aria-label="${escapeAttr(TX('ui.raid-tickets'))}">
    <span class="admin-rt-k">🛠️ ${escapeHtml(TX('ui.raid-tickets'))}: <b data-admin-rt-now>${n}</b></span>
    <button type="button" class="btn small" data-admin-rt="1">+1</button><button type="button" class="btn small" data-admin-rt="5">+5</button>
    <label class="admin-rt-set"><span class="sr-only">${escapeHtml(TX('ui.ar-admin-rt-set'))}</span><input type="number" min="0" max="999" step="1" value="${n}" data-admin-rt-n aria-label="${escapeAttr(TX('ui.ar-admin-rt-set'))}"></label>
    <button type="button" class="btn small primary" data-admin-rt="set">${escapeHtml(TX('ui.ar-admin-rt-set'))}</button></div>`;
}
function shopRaidTicketFull(){ return raidTicketItems() >= RAID_TICKET_ITEM_CAP || shopRaidTicketStock() < 1; }
function wildpathLearn(id){ const n = WILDPATH_TREES.flatMap(t=> t.nodes).find(x=> x.id === id); if(!n || wildpathCanLearn(n) !== 'ok') return false; const r = wildpathRanks(); r[id] = (r[id]||0) + 1; try{ localStorage.setItem(WILDPATH_KEY, JSON.stringify(r)); }catch(e){} if(n.card) c18StarPathGrant(n);   return true; }
function wildpathTreeSVG(tree){
  const byId = Object.fromEntries(tree.nodes.map(n=> [n.id, n]));
  const seed = str=> [...str].reduce((a, ch)=> (a*31 + ch.charCodeAt(0)) % 9973, 7);
  const ink = (a, b)=>{ const k = seed(a.id + b.id), mx = (a.x + b.x)/2 + ((k % 41) - 20), my = (a.y + b.y)/2 + ((k % 23) - 11);
    return `M${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`; };
  const links = tree.nodes.flatMap(n=> (n.req||[]).map(r=> byId[r] ? `<path class="wp-ink" d="${ink(byId[r], n)}" style="--len:${Math.round(Math.hypot(n.x - byId[r].x, n.y - byId[r].y) * 1.15)}"/>` : ''));
  const nodes = tree.nodes.map((n, i)=> `<g class="wp-node${n.capstone ? ' is-cap' : ''}${n.card ? ' c18-sp-card-mark' : ''}${i === 0 ? ' is-start' : ''}${wildpathSel === n.id ? ' is-sel' : ''}" data-wp="${n.id}" tabindex="0" role="button" aria-label="${escapeAttr(n.name + ': ' + n.desc)}" transform="translate(${n.x} ${n.y})" style="--i:${i}">
      <circle class="wp-halo" r="${n.capstone ? 26 : 20}"/><circle class="wp-dot" r="${n.capstone ? 19 : 15}"/><text class="wp-ico" text-anchor="middle" dominant-baseline="central">${n.icon}</text>
      ${n.ranks ? `<text class="wp-rank" x="${n.capstone ? 18 : 14}" y="${n.capstone ? -16 : -12}" text-anchor="middle">${wildpathRanks()[n.id]||0}/${n.ranks}</text>` : ''}</g>`);
  return `<svg class="wp-tree-svg" viewBox="0 0 300 430" style="--tint:${tree.tint}" aria-label="${escapeAttr(tree.name)} path">${links.join('')}${nodes.join('')}</svg>`;
}
function commitDeckDraft(){
  deckDraftOn = false;
  try{ saveMyDeck(); saveMyCharacter(); saveMyLeader(); } finally { deckDraftOn = !!deckEditingId; }
  deckDirty = false; refreshDeckSaveBar();
  try{ SoundKit.deckSave(); }catch(e){}
}
function dlTileHTML(d){
  const defs = getCardDefs(), main = d.id === mainDeckId, total = deckTotal(d.counts||{}), leader = d.leaderId && defs[d.leaderId];
  const ch = CHARACTER_DEFS[d.characterId] || CHARACTER_DEFS.castle, lc = castleLeveled(ch, castleLevelOf(ch.id));
  const cards = [matchCastleTileHTML(lc, lc.health, lc.health, 'preview', '')].concat(dlFourCards(d, defs).map(id=> cardTileHTML(defs[id], {inPlay:true})));
  const four = [0, 1, 2, 3].map(i=> `<span class="dl-c${i ? '' : ' is-bramble'}">${cards[i] || '<i class="dl-blank"></i>'}</span>`).join('');
  const star = TX(main ? 'ui.ui4-main-deck' : 'ui.deck2-make-main');
  return `<div class="dl-row ${main ? 'is-main' : ''}" data-deckrow="${escapeAttr(d.id)}">
    <div class="dl-acts"><button type="button" data-dl-share>📤 ${escapeHtml(TX('ui.deck2-share'))}</button><button type="button" class="dl-del" data-dl-del>🗑 ${escapeHtml(TX('ui.ui51-deck-delete'))}</button></div>
    <div class="dl-face">
      <button type="button" class="dl-open" data-editdeck="${escapeAttr(d.id)}" aria-label="${escapeAttr((main ? TX('ui.ui4-main-deck') + ': ' : '') + TX('ui.deck2-edit') + ' ' + d.name)}">
        <b class="dl-name">${escapeHtml(d.name)}</b>
        <span class="dl-four" aria-hidden="true">${four}</span>
        <span class="dl-meta">${total === DECK_SIZE ? `<span>🃏 ${total}/${DECK_SIZE}</span>` : `<em class="dl-short">🃏 ${total}/${DECK_SIZE}</em>`}<span title="${escapeAttr(TX('ui.deck2-rating'))}">⚔ ${mainDeckLevel(d.counts||{}, d.leaderId)}</span>${deckTypeEmojisHTML(d, deckSignature(d))}</span>
        <span class="dl-lead">${leader ? '👑 ' + escapeHtml(leader.name) : '&nbsp;'}</span>
      </button>
      <button type="button" class="dl-star" data-dl-main aria-pressed="${main}" aria-label="${escapeAttr(star)}" title="${escapeAttr(star)}">${main ? '★' : '☆'}</button>
      <button type="button" class="dl-more" data-dl-more aria-expanded="false" aria-label="${escapeAttr(TX('ui.deck2-more', {name: d.name}))}">⋯</button>
    </div>
  </div>`;
}
function wireDeckRows(grid){
  let shown = null;
  const set = (row, on)=>{ row.classList.toggle('is-open', on); row.dlMore.setAttribute('aria-expanded', on); };
  const open = (row, on)=>{ if(shown && shown !== row) set(shown, false); set(row, on); shown = on ? row : null; };
  grid.querySelectorAll('[data-deckrow]').forEach(row=>{
    const id = row.dataset.deckrow, face = row.querySelector('.dl-face'), deck = ()=> myDecks.find(d=> d.id === id);
    row.dlMore = row.querySelector('[data-dl-more]');
    let x0 = null, y0 = 0, x = 0, y = 0, raf = 0, swiped = false;
    const swipe = ()=>{ cancelAnimationFrame(raf); raf = 0; const dx = x - x0; if(x0 == null || Math.abs(dx) < 30 || Math.abs(dx) < Math.abs(y - y0)) return; swiped = true; x0 = null; open(row, dx < 0); };
    face.addEventListener('pointerdown', e=>{ swiped = false; if(e.pointerType !== 'mouse'){ x = x0 = e.clientX; y = y0 = e.clientY; } });
    face.addEventListener('pointermove', e=>{ if(x0 == null) return; x = e.clientX; y = e.clientY; if(!raf) raf = requestAnimationFrame(swipe); }, {passive: true});
    ['pointerup', 'pointercancel'].forEach(t=> face.addEventListener(t, ()=>{ if(raf) swipe(); x0 = null; }));
    face.addEventListener('click', e=>{ const more = e.target.closest('[data-dl-more]');
      if(swiped){ swiped = false; return; }
      if(more){ open(row, !row.classList.contains('is-open')); return; }
      if(e.target.closest('[data-dl-main]')){ if(id !== mainDeckId){ setMainDeck(id); renderDeckSection(); } return; }
      if(row.classList.contains('is-open')){ open(row, false); return; }
      deckHeroView = false; deckEditingId = id; deckShowList = false; renderDeckSection(); });
    row.addEventListener('keydown', e=>{ if(e.key === 'Escape' && row.classList.contains('is-open')){ open(row, false); row.querySelector('[data-dl-more]').focus(); } });
    row.querySelector('[data-dl-share]').addEventListener('click', e=>{ const d = deck(); if(d) exportDeckCode(d, e.currentTarget); });
    armDeckDelete(row.querySelector('[data-dl-del]'), id, ()=> renderDeckSection());
  });
}
function shopsTitle(){ return merchantsUnlocked().length >= 2 ? 'Shops' : 'The Traveller’s Cart'; }
function shopPacksAll(){ const base = getShopPacks(); return base.concat(advancedPacksOpen().map(advancedPackOf)); }
function nav3Sync(){
  try{ nav3Mount(); }catch(e){ console.error('[nav3]', e); }
  const L = nav3Layout(); document.documentElement.dataset.layout = L;
  const vl = villageOn(), mode = vl ? 'village' : 'list', nav = document.getElementById('nav3Tabs'); document.body.classList.toggle('vl-on', vl);
  if(nav && nav.dataset.menu !== mode){ nav.dataset.menu = mode; nav.innerHTML = nav3Rows().map(t=> `<button type="button" data-n3="${t.k}"${t.cls ? ' class="' + t.cls + '"' : ''}><span class="n3i" aria-hidden="true">${t.ico}</span><span class="n3l"></span></button>`).join(''); }
  if(nav) nav.querySelectorAll('[data-n3]').forEach(b=>{ const t = NAV3_TABS.find(x=> x.k === b.dataset.n3), on = !!t.here(), lock = nav3Locked(t); if(vl) b.hidden = lock;
    b.classList.toggle('is-here', on); b.classList.toggle('is-locked', !!lock); lock ? b.setAttribute('aria-disabled', 'true') : b.removeAttribute('aria-disabled'); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); b.querySelector('.n3l').textContent = t.label(); b.title = t.label(); });
  try{ nav3Coins(); nav3FightSync(); }catch(e){}
  { const t = document.getElementById('nav3Trek'), on = currentTab === 'trail'; if(t){ t.hidden = !(nav4Of(currentTab) === 'map' && res4TrailOpen()); t.classList.toggle('is-here', on); t.toggleAttribute('aria-current', on); } }
  document.body.classList.toggle('n6-named', nav3Rows().some(t=> !t.cls && t.here()));
  document.body.classList.toggle('n3-root', currentTab === 'home' || NAV3_TABS.some(t=> t.root && t.here() && currentTab !== 'trail' && !(currentTab === 'play' && playSubTab === 'autobattle')));
  document.querySelectorAll('.pb-shortcuts').forEach(n=>{ n.classList.toggle('n3-empty', L === 'A' && [...n.children].every(b=> ['arenaNavBtnPlay', 'forgeNavBtnPlay'].includes(b.id))); });
}
function nurseTimeFactor(){ const n = nestState().nurse; if(!n) return 1; return 1 - Math.min(NURSE_SPEED_CAP, nurseMasteryOf(n) * NURSE_SPEED_PER_POINT); }
function nurseMasteryTip(id){ const p = nurseMasteryParts(id); if(!p) return '';
  return `Nursing mastery ${p.total}: Rarity ${p.rarity} + Level ${p.level}${p.nursing ? ' + Nursing 5' : ''}${p.bonus ? ' + 3 for reaching 10' : ''}. As Nurse master it makes the Nest ${Math.round(Math.min(NURSE_SPEED_CAP, p.total * NURSE_SPEED_PER_POINT) * 100)}% faster.`; }
function nestBuiltCount(n){
  n = n || nestState();
  if(n.built == null){
    let reach = 0; for(let i = 1; i < NEST_LEGACY_MAPS.length && nestLegacyReached(NEST_LEGACY_MAPS[i]); i++) reach = i;
    n.built = Math.max(0, Math.min(reach, nestPlaced(n).length - 1)); saveNestState(n);
  }
  return Math.max(0, Math.min(NEST_UNLOCKS.length - 1, n.built | 0));
}
function buildNextNest(){
  const n = nestState(), nx = nextNestUnlock(n); if(!nx) return 'full'; if(!nx.reached) return 'locked'; if(!nx.affordable) return 'cost';
  myCurrencies.gold = (myCurrencies.gold||0) - (nx.cost.gold||0); myCurrencies.dust = (myCurrencies.dust||0) - (nx.cost.dust||0); saveCurrencies();
  n.built = nestBuiltCount(n) + 1; saveNestState(n); return 'ok';
}
function neWalletHTML(kinds){
  return `<div class="ne-wallet" role="group" aria-label="${escapeAttr(TX('ui.ne-wallet-label'))}"><small class="ne-wallet-k">${escapeHtml(TX('ui.ne-wallet-label'))}</small>${(kinds || []).filter(k=> CURRENCY_META[k]).map(k=> currencyPillHTML(k, 'forge-cur-' + k)).join('')}</div>`;
}
function nestPicDef(e){ const defs = getCardDefs(); return e.kind === 'baby' ? defs[NEST_BABY_ART[e.type] || NEST_BABY_ART.woodland] : defs['egg-' + (EGG_KINDS[e.kind] ? e.kind : 'woodland')]; }
function packCardPool(defs, pool, exact, gated){
  defs = defs || getCardDefs();
  if(pool === 97) return [...new Set([1, 2, 3, 4, 5, 98].flatMap(n=> packCardPool(defs, n, exact, gated)))];
  const ok = pool === 'basic' ? new Set(BASIC_PACK_TIERS) : (pool===1 && !exact) ? new Set(BASIC_PACK_POOLS) : null;
  const early = gated && !pitchingUnlocked() && !adminModeEnabled;
  const reach = !gated || adminModeEnabled ? Infinity : (()=>{ try{ return trackMapReached(); }catch(e){ return 0; } })();
  let base = packCardPool._base; if(!base || base.defs !== defs){ base = {defs, l: []}; if(typeof setTimeout === 'function'){ packCardPool._base = base; setTimeout(()=>{ packCardPool._base = null; }, 0); }
  base.l = Object.keys(defs).filter(id=>{ const d = defs[id]; if(d.derivedFrom || /@(lv|p)\d/.test(id)) return false;   if(d.token || d.test || isUnattainable(d) || isEasterEgg(d)   || hofBlocked(d, defs) || (SPELLS_SHELVED && d.cardType === 'spell') || isEquipmentDef(d)) return false; return true; }).map(id=> [id, packPoolOf(defs[id])]).filter(x=> x[1]); }
  return base.l.filter(([id, n])=> !(early && (defs[id].cost||0) > 0) && (!pool || (ok ? ok.has(n) : n === pool)) && packCardReached(defs[id], reach)).map(x=> x[0]);
}
function rollBonusCopy(r, source){
  const d = r && getCardDefs()[r.id]; if(!d || isFactionPoolDef(d)   || Math.random() >= bonusCopyChance(d.rarity)) return false;
  try{ unlockCardForPlayer(r.id, source, {foil: !!r.foil, finish: r.finish || undefined, shiny: !!r.shiny}); }catch(e){ return false; }
  r.bonusCopy = true; return true;
}
function loadSubfactions(){ try{ return new Set(JSON.parse(localStorage.getItem(SUBFACTIONS_KEY) || '[]')); }catch(e){ return new Set(); } }
function packRevealBusy(){ const ov = document.getElementById('packOpenOverlay'); return packRevealInFlight || !!(ov && !ov.hidden) || packRevealQueue.length > 0; }
function trackMapReached(){ try{ const prog = loadConquestProgress(); const mains = mainConquestMaps(); let hi = 0; mains.forEach((m, i)=>{ if(!m.endless   && (prog.completed||[]).some(cid=> cid.indexOf(m.id + ':') === 0)) hi = i; }); return hi; }catch(e){ return 0; } }
function factionTrackPool(){ const fp = FACTION_PACKS[myFactionPackId()]; return fp ? factionPackPool(fp, 'own') : []; }
function factionReward(rnd){
  const st = loadFactionPool(), id = faction2OwnDraw(st, rnd); if(!id) return null; saveFactionPool(st);
  return grantOne(id, 'factionReward') ? id : null;
}
function factionGrowth(rnd){
  rnd = rnd || Math.random; const st = loadFactionPool(), defs = getCardDefs(), map = trackMapReached(), owed = faction2Owed(st);
  const left = st.growth.filter(id=> faction2Drawable(st, id, map, owed) > 0); if(!left.length) return null;
  const rank = id=> RARITY_TIER_BANDS.indexOf(defs[id].rarity || 'common');
  const low = Math.min(...left.map(rank)), cands = left.filter(id=> rank(id) === low), pick = cands[Math.floor(rnd()*cands.length)];
  st.growth = st.growth.filter(id=> id !== pick); factionTakeOut(st, pick); saveFactionPool(st);
  return grantOne(pick, 'factionGrowth') ? pick : null;
}
function journeysOpen(){ if(JOURNEYS_HIDDEN && !journeysAdminOnly()) return false; const i = mainConquestMaps().findIndex(m=> m.id === 'ml'); try{ return i >= 0 && isMapUnlocked(mainConquestMaps()[i], loadConquestProgress()); }catch(e){ return false; } }
function journeyStepFor(mapId, nodeKey){ const st = loadJourneys(); return Object.keys(SUBFACTION_JOURNEYS).find(k=>{ const j = SUBFACTION_JOURNEYS[k], n = st[k]|0, step = j.steps[n]; return step && step[0] === mapId && step[1] === nodeKey; }) || null; }
function subfactionTrackPool(id){ const fp = FACTION_PACKS[id]; return fp ? factionPackPool(fp, 'own') : []; }
function saveFreePacks(o){ try{ localStorage.setItem(FREE_PACKS_KEY, JSON.stringify(o)); }catch(e){} }
function baseCardBossGrowth(node, isFirstClear){
  if(!isFirstClear || !node) return null;
  const kind = baseKind(node.kind||'skirmish'), out = {levels:[], copies:[], dust:0, dustSlots:[]};
  if(['boss','finalboss','raidboss'].includes(kind)){
    const ids = deckBaseCardIds().filter(id=> getCardLevel(id) < playerLevelCap(id)).sort((a, b)=> getCardLevel(a) - getCardLevel(b));
    const maxed = deckBaseCardIds().filter(id=> getCardLevel(id) >= playerLevelCap(id));
    for(let i = 0; i < BASE_GROWTH_PER_BOSS; i++){
      const id = ids[i];
      if(id){ const L = getCardLevel(id); myCardLevels[id] = L + 1; out.levels.push({id, to:L + 1}); }
      else { const c = levelUpCostRaw(5, 'otter-kit'), d = Math.max(1, c.dust); out.dust += d; out.dustSlots.push({id: maxed[out.dustSlots.length % Math.max(1, maxed.length)] || null, dust:d}); }
    }
    if(out.levels.length) saveCardLevels();
  } else if(kind === 'elite'){
    const ids = deckBaseCardIds();
    if(ids.length){ const id = ids[Math.floor(Math.random()*ids.length)]; unlockCardForPlayer(id, 'baseGrowth'); out.copies.push(id); }
    else { const d = duplicateValue('otter-kit').dust || 20; out.dust += d; out.dustSlots.push({id:null, dust:d}); }
  } else return null;
  if(out.dust) grantCurrency('dust', out.dust);
  return (out.levels.length || out.copies.length || out.dust) ? out : null;
}
function holdToDo(btn, done){
  let t0 = 0, raf = 0;
  const set = p=> btn.style.setProperty('--hold', p), off = ()=>{ t0 = 0; cancelAnimationFrame(raf); btn.classList.remove('is-holding'); };
  const frame = ()=>{ const p = Math.min(1, (performance.now() - t0) / HOLD_MS); set(p); if(p < 1) raf = requestAnimationFrame(frame); else { off(); done(); } };
  const start = ()=>{ if(t0) return; t0 = performance.now(); btn.classList.add('is-holding'); raf = requestAnimationFrame(frame); };
  const end = ()=>{ if(!t0) return; off(); set(0); denyShake(btn); };
  let pressed = 0;
  btn.addEventListener('pointerdown', e=>{ if(e.button) return; pressed = 1; try{ btn.setPointerCapture(e.pointerId); }catch(_){} start(); });
  btn.addEventListener('pointerup', end); btn.addEventListener('pointercancel', end); btn.addEventListener('contextmenu', e=> e.preventDefault());
  btn.addEventListener('keydown', e=>{ if(e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); if(e.repeat) return; start();
    const eat = x=>{ if(x.key !== e.key) return; x.preventDefault(); if(x.type === 'keyup'){ removeEventListener('keydown', eat, true); removeEventListener('keyup', eat, true); end(); } }; addEventListener('keydown', eat, true); addEventListener('keyup', eat, true); });
  btn.addEventListener('blur', end);
  btn.addEventListener('click', ()=>{ if(!pressed) done(); pressed = 0; });
}
function netErrText(err){ const raw = String((err && (err.message || err.details)) || ''); return raw || TX('net.something-went-wrong'); }
function checkBirthdayGift(){
  const p = loadPersonal(); if(!p.birthday) return;
  const now = new Date(), today = `${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
  if(today !== p.birthday || p.giftYear === now.getFullYear()) return;
  p.giftYear = now.getFullYear(); savePersonal(p);
  Object.entries(BIRTHDAY_GIFT).forEach(([k, v])=> grantCurrency(k, v));
  try{ showToast(TX('toast.happy-birthday-the-bramblewood-left-you', {v1: cloudUserLabel ? ', ' + String(cloudUserLabel).split(' ')[0] : '', gold: BIRTHDAY_GIFT.gold, gems: BIRTHDAY_GIFT.gems}), 'ok'); SoundKit.win && SoundKit.win(); }catch(e){}
}
function res3LevelTrackState(){ try{ const v = JSON.parse(localStorage.getItem(RES3_LEVEL_TRACK_KEY) || 'null'); return v && typeof v.granted === 'number' ? v : null; }catch(e){ return null; } }
function res4MonthName(key){ try{ const [y, m] = String(key).split('-').map(Number); return new Date(y, m - 1, 1).toLocaleString(undefined, {month:'long'}); }catch(e){ return key; } }
function res4TrailOnNotice(rank, claimedToday){
  const st = res4TrailState(); res4TrailEarn(st, TRAIL_NOTICE_PTS[rank] || TRAIL_NOTICE_PTS.C, 'ui.res4-why-notice', {rank});
  TRAIL_DAY_TIERS.forEach((t, i)=>{ if(claimedToday >= t.notices && !st.dayTiers.includes(i)){ st.dayTiers.push(i); res4TrailEarn(st, t.pts, 'ui.res4-why-day', {n: i + 1}); } });
}
function res4TrailChallengeLabel(c){ return TX(c.label, {n: c.goal}); }
function profileAccountHTML(extra){
  const on = isSignedIn();
  const body = !on ? `<span class="sr-only" id="cloudSyncStatusLine"></span>${authFormHTML('profile')}` : `<p class="pf-acct-line">${cloudUserEmail ? escapeHtml(cloudUserEmail) + ' · ' : ''}<span id="cloudSyncStatusLine">Checking…</span></p>
    ${userHasPasswordIdentity() ? '' : `<details class="add-password"><summary>Add a password (to also log in with email)</summary>
      <form id="addPasswordForm" class="auth-email-form"><input id="addPasswordInput" type="password" placeholder="New password (8+ characters)" autocomplete="new-password" minlength="8"><div class="auth-actions"><button type="submit" class="btn primary">Save password</button></div><div class="cloud-link-msg" id="addPasswordMsg" hidden></div></form></details>`}`;
  return `<details class="panel pf-account" id="cloudAccountPanel"><summary><span class="pf-dot${on ? ' ok' : ''}" aria-hidden="true"></span>${on ? `<b>${escapeHtml(cloudUserLabel || 'Your account')}</b>` : `<b>${escapeHtml(TX(BW.signIn ? 'ui.pf-signin' : 'ui.plat-guest'))}</b>`}<span class="pf-go" aria-hidden="true">›</span></summary>
    ${body}${extra}
  </details>`;
}
function adminWipeProgress(){ try{ Object.keys(localStorage).filter(k=> /^(bramblewood|bw_)/.test(k) && !DEVICE_SETTING_KEYS.test(k) && !RESET_KEEP.test(k)).forEach(k=> localStorage.removeItem(k)); sessionStorage.clear(); }catch(e){}
  try{ localStorage.setItem(PROGRESS_SHRINK_OK_KEY, '1'); }catch(e){} }
function adminResetToMap(n){
  n = Math.max(0, Math.floor(+n || 0)); const fac = loadFactionChoice();
  adminWipeProgress();
  try{ localStorage.setItem(PENDING_MAP_RESET_KEY, JSON.stringify({n, fac})); }catch(e){}
  location.reload();
}
async function socialInit(){
  socialTeardown();
  if(!sbClient || !isSignedIn()) { Social.checked = true; Social.ready = false; return; }
  try{
    const { data, error } = await cloudOwnProfile();
    if(error) throw error;
    Social.myCode = data && data.friend_code || null;
    Social.ready = true; Social.initError = null;
  }catch(e){
    const raw = String((e && (e.message || e.details)) || '');
    Social.initError = /relation .* does not exist|could not find the function|schema cache|column .* does not exist/i.test(raw) ? 'missing' : 'network';
    Social.ready = false; Social.checked = true; return;
  }
  Social.checked = true;
  await socialRefresh();
  if((cloudAsked && cloudAsked.invites) || socialBuckets().friends.length) socialLoadInvites();
  Social.heartbeat = bwLoop(()=>{ if(Date.now() - cloudLookAt < 235000) return; cloudLook(); if(currentTab==='friends') net1RefreshFriendsSeen(); }, 30000);
  cloudLook(60000);
}
function saveNpcFriends(a){ try{ localStorage.setItem(NPC_FRIENDS_KEY, JSON.stringify(a)); }catch(e){} }
function friendsExtrasHTML(realFriends){
  const mine = loadNpcFriends(), offer = NPC_FRIEND_PICKS.filter(p=> !mine.includes(p.who));
  const nobody = !realFriends && !mine.length;
  const woodland = mine.length ? `<section class="fr-section"><h3>Woodland friends <span class="fr-count">${mine.length}</span></h3>${mine.map(k=> npcFriendRowHTML(k, true)).join('')}</section>` : '';
  const suggest = offer.length && !realFriends ? `<section class="fr-section fr-suggest ${nobody && !npcSuggestRevealed ? 'is-waiting' : ''}" id="frSuggest" ${nobody && !npcSuggestRevealed ? 'hidden' : ''}>
      <h3>${nobody ? 'No one yet? These folk would like a friend' : 'More folk to befriend'}</h3>${offer.slice(0, 4).map(p=> npcFriendRowHTML(p.who, false)).join('')}</section>` : '';
  const seen = new Set(), recent = loadRecentOpponents().map((o, i)=> Object.assign({i}, o)).filter(o=>{ const n = (o.name || '').trim(); if(!n || seen.has(n)) return false; seen.add(n); return true; }).slice(0, 6);
  const defs = getCardDefs();
  const recentSec = `<section class="fr-section fr-recent"><h3>🕑 Recently played</h3>${recent.length ? recent.map(o=>{ const top = Object.keys(o.deck || {}).sort((a, b)=> o.deck[b] - o.deck[a]).slice(0, 4).map(id=> defs[id] ? defs[id].icon : '').join('');
      return `<div class="fr-row"><div class="fr-avatar" aria-hidden="true">${escapeHtml((o.name || '?').trim().charAt(0).toUpperCase())}</div>
        <div class="fr-main"><div class="fr-name">${escapeHtml(o.name || 'Opponent')}</div><div class="fr-sub"><span class="ro-res ${o.result || ''}">${o.result==='win' ? 'Won' : o.result==='loss' ? 'Lost' : 'Draw'}</span> · ${escapeHtml(RECENT_OPP_MODE_LABEL[o.mode] || o.mode || '')} · ${relTime(new Date(o.at || Date.now()).toISOString())} <span aria-hidden="true">${top}</span></div></div>
        <div class="fr-actions"><button type="button" class="btn small ghost" data-fr-ro="${o.i}">🃏 Deck</button></div></div>`; }).join('')
    : '<p class="fr-empty">Nobody yet. The players and decks you face show up here.</p>'}</section>`;
  return woodland + suggest + recentSec;
}
function marketNet(price){ return Math.max(1, Math.floor((Math.floor(Number(price)||0) * Math.round((1-MARKET_FEE)*100)) / 100)); }
async function marketClaimProceeds(){
  try{
    const { data, error } = await walletBooked(()=> sbClient.rpc('claim_market_proceeds'), r=> !r.error && (r.data || []).length > 0); if(error) throw error;
    (data||[]).forEach(l=>{ const net = marketNet(l.price); const d = Registry.card(l.card_id); showToast(TX('toast.sold-for', {v1: d?d.name:'a card', net, v3: (CURRENCY_META[l.currency]||{}).label||l.currency}), 'ok'); });
  }catch(e){}
}
function marketSellHTML(){
  if(!isSignedIn()) return `<p class="fr-empty">Sign in to sell cards.</p><button type="button" class="btn primary" id="mkSignIn">Sign in</button>`;
  const owned = ownedForSale();
  if(!owned.length) return '<p class="fr-empty">You don’t own any cards to sell yet. Cards you win or open in packs show up here.</p>';
  if(!Market.sellId || !owned.includes(Market.sellId)) Market.sellId = owned[0];
  const copies = myCardCopies[Market.sellId]||[]; const d = Registry.card(Market.sellId);
  const inDeck = (myDeckCounts[Market.sellId]||0) > 0 && copies.length<=1;
  return `<form class="mk-sell" id="mkSellForm">
    <label class="inv-label" for="mkSellCard">Card</label>
    <select id="mkSellCard">${owned.map(id=>`<option value="${escapeAttr(id)}" ${id===Market.sellId?'selected':''}>${escapeHtml(Registry.card(id).name)} (×${myCardCopies[id].length})</option>`).join('')}</select>
    <div class="mk-sell-preview">${cardTileHTML(d, {inPlay:true, size:'full'})}</div>
    ${inDeck ? '<p class="inv-deck is-bad">⚠️ This is your only copy and it’s in your deck — selling it removes it from your collection.</p>' : ''}
    <div class="mk-sell-row">
      <label>Price <input type="number" id="mkSellPrice" min="1" max="100000" value="${Market.sellPrice}"></label>
      <label>Currency <select id="mkSellCur">${marketCurrencies().map(c=>`<option value="${c.id}" ${c.id===Market.sellCurrency?'selected':''}>${escapeHtml(c.label)}</option>`).join('')}</select></label>
    </div>
    <p class="tk-hint" id="mkNet">You’ll receive ${marketNet(Market.sellPrice)} after the ${Math.round(MARKET_FEE*100)}% market fee. The card leaves your collection while it’s listed; cancel any time to get it back.</p>
    <button type="submit" class="btn primary">List for sale</button>
  </form>`;
}
function caveSeeded(str){ let h = 2166136261 >>> 0; for(let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return ()=>{ h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
function setShadersEnabled(on){
  try{ localStorage.setItem(SHADER_KEY, on ? 'on' : 'off'); }catch(e){}
  if(!on){ if(ShaderM) ShaderM.destroyAll(); return; }
  mountEntranceShaders();
  try{ if(currentTab==='home') mountSceneShader(document.querySelector('#view-home .hs-back'), {scale: 0.5, intensity: 0.8});
       if(currentTab==='play' && playSubTab==='conquest' && !matchState && !conquestWorldView) mountMapShader(conquestShaderHost(), conquestSelectedMap); }catch(e){}
}
function chatterSideOf(el){
  try{ const bf = document.getElementById('battlefieldEl'), r = el.getBoundingClientRect(), b = bf.getBoundingClientRect(); return (r.top + r.height/2) < (b.top + b.height/2) ? 'B' : 'A'; }catch(e){ return 'A'; }
}
function maybeSpeakHQ(side, bank, opts){
  if(side!=='A' && side!=='B') return;
  const lines = SPEECH_BANKS[bank]; if(!lines || !lines.length) return;
  const force = !!(opts && opts.force);
  const key = 'hq-'+side;
  const now = Date.now();
  if(!force){
    if(voiceLinesMode() === 'off') return;
    const last = lastSpokeAt.get(key)||0;
    if(now - last < SPEECH_COOLDOWN_MS) return;
    if(Math.random() > SPEECH_CHANCE) return;
  }
  const el = hqTileEl(side); if(!el) return;
  if(!chatterAllow(side, force, force)) return;
  lastSpokeAt.set(key, now);
  const line = lines[Math.floor(Math.random()*lines.length)];
  { const h = {handled:false}; fxHook('castleSpeech', el, line, h); if(!h.handled) showSpeechBubble(el, line); }
  SoundKit.voiceTone(side==='A' ? 1000 : 2000);
}
function rankOutHTML(o){
  if(!o) return ''; if(RANK_NOTE[o.note]) return `<span class="rank2-out" role="status">${escapeHtml(rankNoteText(o))}</span>`;
  const a = o.a; if(!a) return '';
  if(!a.lv) return `<span class="rank2-out"><b>${escapeHtml(TX(a.final ? 'ui.rank2-final' : 'ui.rank2-place', {n: a.n | 0, max: a.max | 0}))}</b>${rankPips(a.n, a.max)}</span>`;
  const d = rankNum(o.d), sg = rankSg;
  return `<span class="rank2-out">${rankHex(a.lv)}<b>${escapeHtml(rankText(a))}</b>${d == null ? '' : `<span class="rank2-d ${d >= 0 ? 'raid-rating-up' : 'raid-rating-down'}" aria-label="${escapeAttr(TX('ui.rank2-pts', {n: sg(d)}))}">${d >= 0 ? '▲' : '▼'} <b>${Math.abs(d)}</b></span>`}</span>${
    Array.isArray(o.why) && o.why.length > 1 ? `<span class="rank2-why">${o.why.filter(w=> RANK_WHY[w[0]]).map(w=> `<span>${escapeHtml(_t(TX(RANK_WHY[w[0]])))  } ${sg(Number(w[1]) || 0)}</span>`).join('')}</span>` : ''}`;
}
function rankBoardHTML(kind, sh){
  const h = rankHome[kind], say = k=> `<div class="empty-hint">${escapeHtml(TX(k))}</div>`;
  if(rankHomeErr[kind] || (!h && typeof navigator !== 'undefined' && navigator.onLine === false)) return netErrorHTML(TX('net.leaderboard-failed'), 'leaderboard', ()=>{ rankHomeErr[kind] = false; rankWaited = false; delete rankHomeAt[kind]; renderRanking(); });
  if(!h) return say('ui.rank2-loading');
  if(rankTab === 'world') return rankRowsHTML(h.world || []);
  return h.group ? rankRowsHTML(h.group.rows || []) : say(sh.placement ? 'ui.rank2-g-place' : 'ui.rank2-g-soft');
}
function rankRunDone(run){
  if(!run || !(run.fights > 0) || run.rank) return; const id = run.id;
  try{ run.rank = rankFinish('expedition', id, Math.max(0, Math.min(10, run.wins | 0)), null, out=>{ expeditionUpdate(s=>{ if(!s.run || s.run.id !== id) return false; s.run.rank = out; return true; }); try{ expeditionOnSaveChanged(); }catch(e){} }); }catch(e){ console.warn('rank', e); }
}
function vlSkip(){ if(vlPlay.end) vlPlay.end(); }