
function migrateLayoutPositions(mapId, pos){
  if(!pos || typeof pos !== 'object') return pos;
  const out = {}; Object.keys(pos).forEach(k=>{ let v = pos[k]; if(v && typeof v === 'object' && typeof v.after === 'string'){ const a = migrateNodeKey(mapId, v.after); if(a !== v.after) v = Object.assign({}, v, {after: a}); } out[migrateNodeKey(mapId, k)] = v; });
  return out;
}
function currentCardByUidSafe(u){ try{ return typeof currentCardByUid === 'function' ? currentCardByUid(u) : null; }catch(e){ return null; } }
function parseBloomText(v){ const raw = String(v||''), br = raw.match(/\{([^}]*)\}/), grant = br ? parseGrantText(br[1]) : null;
  const t = raw.replace(/\{[^}]*\}/g, ' ').toLowerCase().replace(/full moon/g, 'fullmoon'); const m = t.match(/\+?(-?\d+)\s*\/\s*\+?(-?\d+)/);
  const when = Object.keys(BLOOM_COND_NAMES).filter(k=> new RegExp('\\b' + k + '\\b').test(t.replace(m ? m[0] : '', '')));
  if(!when.length) return null; const out = {when, mode: /\bor\b/.test(t) ? 'or' : 'and'}; const hasGrant = !!(grant && Object.keys(grant).length); if(hasGrant) out.grant = grant;
  if(m){ out.atk = Math.max(0, Number(m[1])||0); out.hp = Math.max(0, Number(m[2])||0); } else if(!hasGrant){ out.atk = 2; out.hp = 2; } return out; }
function triggerName(t){ const d = TRIGGER_DEFS.find(x=> x.key === (t && t.on)); if(!d) return '';
  if(t.on === 'onCharge') return `${d.label} ${Math.max(1, Math.floor(Number(t.n) || 1))}`;
  if(t.on === 'perTurn' && t.every > 1) return TX('ui.trg-every-n', {n: t.every});
  if(t.on === 'onBramble' && t.whose === 'own') return TX('ui.trg-bramble-own');
  if(t.on === 'onLow' && t.at && Number(t.at) !== 50) return TX('ui.trg-low-at', {n: t.at});
  if(t.on === 'onAfflict' && t.status) return TX('ui.trg-afflict-of', {status: trigStatusName(t.status)});
  return t.filterArchetype ? `${d.label} (${t.filterArchetype} only)` : d.label; }
function eng27EncoreWhen(v){ const bc = v && typeof v === 'object' ? v : parseBloomCopyText(v); return bc && bc.when && bc.when.length ? bloomCopyToText(bc) : 'Kill'; }
function bloom2IsTiny(defId){ const d = getCardDefs()[defId]; return !!(d && d.effects && (d.effects.tiny || d.effects.gorge  ) && !d.cardType && !d.field); }
function eng50GrantChoices(){ try{ if(!bwDataReady('skill-costs')) bwData('skill-costs').then(()=>{}, ()=>{});   return (SKILL_COSTS_TABLE.actions || []).filter(a=> /^grant\.[a-z]/.test(a.id)).map(a=> a.id.slice(6)).filter(k=> PASSIVE_DEFS.some(p=> p.key === k)); }catch(e){ return []; } }
function resistOptionLabel(v){
  if(!v) return '…';
  if(typeof v === 'string' && v.indexOf('status:') === 0) return eng36StatusLabel(v.slice(7));
  if(DMG_LABEL[v]) return DMG_LABEL[v];
  if(ARCHETYPE_ICON[v]) return v;
  const spaced = v.replace(/([a-z])([A-Z])/g, '$1 $2');
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}
function roadRarityCap(n, kind, mapId){
  if(n == null || n < 0) return null;
  const k = String(kind || 'skirmish').replace(/^champion$/, 'elite');
  if(k === 'tutorial' || k === 'raidboss') return null;
  let onSide = false; try{ const mm = mapId && typeof CONQUEST_MAPS !== 'undefined' && CONQUEST_MAPS.find(x=> x.id === mapId); onSide = !!(mm && mm.sub);
    if(mm && mm.capByUnlock && typeof mapUnlockNumberOf === 'function'){ const u = mapUnlockNumberOf(mapId); if(u != null && u > n) n = u; } }catch(e){}
  let up = (/boss/.test(k) || k === 'dungeon') ? 2 : k === 'elite' ? 1 : 0;
  if(n === BAL2_FIRST_RARE_MAP && k === 'elite') up = 0;
  let cap = roadStepCap(n, up, false);
  const side = mapId && SIDE_RARITY_INTRO[mapId];
  if(side && roadRarityStep(side) > roadRarityStep(cap)) cap = side;
  return cap;
}
function cardFrameClasses(d, opts){ const kind = cardFrameKind(d, opts), ar = cardFrameArch(d, kind);
  return 'fr-' + kind + (kind === 'unit' && d && d.cardType === 'equipment' ? ' fr-equip' : '') + (ar ? ' ar-' + ar : ''); }
function liveAmountValue(mode, liveCard){
  if(!liveCard) return null;
  if(mode==='attack') return liveCard.atk;
  if(mode==='health') return liveCard.hp;
  return null;
}
function abilityListHTML(lines, extra){
  const {lines: ls, gloss} = keywordizeLines(lines);
  const more = (extra || []).join('');
  return `<ul>${ls.map(l=>`<li>${l}</li>`).join('')}</ul>` + (gloss.length || more ? `<div class="kw-gloss" role="note">${gloss.map(kw=> `<div>${kw.c ? `<b class="kw" style="--kw:${kw.c}">${kw.name}</b>` : `<b class="kw kw-term">${kw.name}</b>`}: ${kw.text}</div>`).join('')}${more}</div>` : '');
}
function sknew1StatusBadges(c, badges){
  if(c.hastened > 0) badges.push(`<span class="abadge hastened" title="${escapeAttr(TX('ui.sknew1-hastened-tip', {n: c.hastened}))}">🥾${c.hastened}</span>`);
  if(c.tempered > 0) badges.push(`<span class="abadge tempered" title="${escapeAttr(TX('ui.sknew1-tempered-tip', {n: c.tempered}))}">🛡️${c.tempered}</span>`);
  if(c.sharp > 0) badges.push(`<span class="abadge sharp" title="${escapeAttr(TX('ui.sknew1-sharp-tip', {n: c.sharp}))}">⚔️${c.sharp}</span>`); }
function sknew2Mine(ev){ try{ const m = matchState; return !!m && ev.side === (viewerHandPid(m) === 2 ? 'B' : 'A'); }catch(e){ return false; } }
function pounceMode(v){ v = Array.isArray(v) ? (v[0] === 'n' ? v[1] : v[0]) : v; return v === 'attack' || v === 'health' ? v : null; }
function cardRevealAfter(d){ if(!d) return null; if(d.revealAfter) return d.revealAfter;
  try{ const b = typeof CARD_DEFS_BASELINE !== 'undefined' && CARD_DEFS_BASELINE[d.derivedFrom || d.id]; return (b && b.revealAfter) || null; }catch(e){ return null; } }
function skillOrderRank(k){ k = String(k == null ? '' : k); const b = k.replace(/(Grant|Hp)$/, ''), r = SKILL_ORDER_RANK[k] != null ? SKILL_ORDER_RANK[k] : SKILL_ORDER_RANK[b]; return r != null ? r : 2; }
function persistLocalCardOverlay(){
  try{ localStorage.setItem(LOCAL_CARD_OVERLAY_KEY, JSON.stringify({liveCards, liveDeletes, liveTombstones})); }
  catch(e){   }
}
function currentCardDataHash(){
  if(!IntegrityM) return '';
  const key = JSON.stringify(liveCards) + '|' + Object.keys(liveDeletes).sort().join(',');
  if(_cardHashMemo.key !== key && key === '{}|' && _baselineHash){ _cardHashMemo = {key, hash: _baselineHash}; }
  if(_cardHashMemo.key !== key){ _cardHashMemo = {key, hash: IntegrityM.cardDataHash(effectiveCardDefsForHash())}; }
  return _cardHashMemo.hash;
}
function baselineCardHash(){ if(_baselineHash === null) _baselineHash = IntegrityM ? IntegrityM.cardDataHash(CARD_DEFS_BASELINE) : ''; return _baselineHash; }
function cheat2FightStart(deck){
  const d = {}, lv = {}, missing = [], hero = typeof HERO_ID !== 'undefined' ? HERO_ID : 'hero';
  Object.keys(deck || {}).forEach(id=>{ const n = deck[id] | 0; if(n <= 0) return; d[id] = n; if(id === hero || /[~@]/.test(id)) return;
    try{ if(typeof deckCopyEntries === 'function') lv[id] = deckCopyEntries(id, n).map(e=> e.gem ? [e.L, e.gem] : e.L); }catch(e){}
    try{ if(typeof ownedCopiesOf === 'function' && typeof getCardDefs === 'function' && getCardDefs()[id] && ownedCopiesOf(id) === 0
      && !(typeof isUnlimitedCard === 'function' && isUnlimitedCard(id))) missing.push(id); }catch(e){} });
  cheat2Mem.fight = {at: Date.now(), deck: d, lv, missing};
}
function standardPoolIds(){
  const defs = buildStandardDefs();
  return Object.keys(defs).filter(id=>{ const d = defs[id]; return !d.token && !d.test && !d.hero && !d.hallOfFame && d.cardType!=='materia' && !(SPELLS_SHELVED && d.cardType==='spell') && !/^dev|^event/.test(d.rarity||''); });
}
function getDraftableIds(includeHidden){
  const defs = getCardDefs();
  return Object.keys(defs).filter(id=>!defs[id].token && !defs[id].test && !defs[id].hero && defs[id].cardType!=='materia' && !defs[id].derivedFrom && (includeHidden || !isCardHiddenForPlayer(defs[id])) && !hofBlocked(defs[id], defs));
}
function cardObtainMap(d){
  if(!d || isEasterEgg(d)) return 0;
  const s = cardSourceOf(d);
  if(s.kind === 'map' || s.kind === 'secret'){ const n = s.id ? mapUnlockNumberOf(s.id) : null; return n == null ? 0 : n; }
  if(s.kind === 'pack' && Number(s.tier) === 99) return OBTAIN_MAP_OF.mystery; if(s.kind === 'pack' && Number(s.tier) === 98) return OBTAIN_MAP_OF.hamper; if(s.kind === 'pack' && Number(s.tier) === 11) return faction2MapOf(d.id); if(s.kind === 'pack' && Number(s.tier) > 11 && Number(s.tier) < 100) return OBTAIN_MAP_OF.pack;
  const pt = basicPackTierOf(d);
  if(pt){ const f = cardFirstMapList(d), at = f ? f.n : null, tierAt = PACK_TIER_FROM_MAP[pt] != null ? PACK_TIER_FROM_MAP[pt] : (at == null ? packMapRange(pt)[0] : null);
    const first = [at, tierAt].filter(v=> v != null); return Math.max(first.length ? Math.min(...first) : OBTAIN_MAP_OF.pack, rarityIntroMap(d.rarity)); }
  if(s.kind === 'pack') return 0;
  return OBTAIN_MAP_OF[s.kind] != null ? OBTAIN_MAP_OF[s.kind] : 0;
}
function u3FitMapStrip(){
  const b = document.body; if(!b) return;
  const phone = !!(window.matchMedia && matchMedia('(max-width:899px)').matches);
  const cl = document.querySelector('#appWrap.tab-play .topbar');
  const off = ()=>{ b.style.removeProperty('--u3-strip-w'); b.classList.remove('u3-strip-below'); };
  if(!phone || !b.classList.contains('conquest-full') || !cl || !cl.getClientRects().length){ off(); return; }
  const r = cl.getBoundingClientRect(); if(!(r.width > 0)){ off(); return; }
  const room = Math.floor(r.left - 6);
  b.classList.toggle('u3-strip-below', room < 110);
  if(room < 110) b.style.removeProperty('--u3-strip-w'); else b.style.setProperty('--u3-strip-w', room + 'px');
}
function keepNewBaselineFields(id, d){
  const base = id && CARD_DEFS_BASELINE[id]; if(!d || !base) return d;
  const add = BASELINE_ONLY_FIELDS.filter(k=> base[k] != null && d[k] == null); if(!add.length) return d;
  const out = Object.assign({}, d); add.forEach(k=> out[k] = base[k]); return out;
}
function mapLayoutFileOf(mapId){ return ((MAP_LAYOUTS_BASE || {}).maps || {})[mapId] || null; }
async function publishMapLayout(mapId){
  const positions = mapLayoutOverrides[mapId] || null;
  persistMapLayouts();
  const row = positions ? {data:{kind:'map-layout', mapId, positions}, deleted:false, deleted_snapshot:null}
                        : {data:null, deleted:true, deleted_snapshot:null};
  return cloudWriteCardOverride(`__cfg:map-layout:${mapId}`, row);
}
async function fetchTxns(){
  if(!dbHandle) return localTxns.slice(0,300);
  try{
    const snap = await dbHandle.collection('txns').orderBy('at','desc').limit(300).get();
    return snap.docs.map(d=>d.data());
  }catch(e){ return []; }
}
function songbookPlace(){
  const tab = typeof currentTab !== 'undefined' ? currentTab : null, m = typeof matchState !== 'undefined' ? matchState : null;
  if(m && (!m.over || pl2ResultsPhase()) && tab === 'play'){ if(m.mode === 'sandbox' || m.testKit) return null;
    const k = m.conquestNode && typeof baseKind === 'function' ? baseKind(m.conquestNode.kind || '') : '';
    if(m._musicHot || (m.conquestNode && m.conquestNode.kind === 'worldboss') || ['boss','finalboss','raidboss','elite'].includes(k) || ['raidOnline','raidOffline'].includes(m.mode) || m.raidBoss) return 'boss';
    if(!m.over){ let lo = 1; try{ [1, 2].forEach(p=>{ const h = m.players[p].hq; lo = Math.min(lo, h.hp / h.maxHp); }); }catch(e){}
      if(lo < 0.3 || (typeof suddenDeathSky === 'function' && suddenDeathSky(m))){ m._musicHot = true; return 'boss'; } }
    return 'battle'; }
  if(m && !m.over && tab === 'play') return null;
  if(tab === 'play'){ const sub = typeof playSubTab !== 'undefined' ? playSubTab : null; return sub === 'conquest' || sub === 'raid' ? 'road' : 'menu'; }
  return ['deck', 'nest', 'codex', 'shop', 'market', 'stomp', 'trail', 'chest'].includes(tab) ? 'camp' : 'menu';
}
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
function ui53StatusHTML(uid){ const c = currentCardByUid(uid); return c ? liveStatusGlossHTML(c) : ''; }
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
function syncTextFilterPage(){
  let k = '';
  try{ k = currentTab + ':' + (currentTab === 'codex' ? codexSubTab : currentTab === 'play' ? playSubTab : ''); }catch(e){ return; }
  if(textFilterPage !== null && k !== textFilterPage) resetTextFilters(document, {silent:true});
  if(k !== textFilterPage){ if(neKeepFiltersOnce) neKeepFiltersOnce = false; else resetPageFilters(); }
  textFilterPage = k;
}
function cardKindOf(d){ if(!d) return 'base'; if(d.kind === 'baby') return 'baby'; return isFactionPoolDef(d) ? 'faction' : 'base'; }
function fxLevelShown(){ try{ if(matchState && matchState.finishing) return 'none'; }catch(e){}   const v = fxLevelSetting(); return (fxStyle() === 'minimal' && FX_ORDER.indexOf(v) > 1) ? 'low' : v; }
function codexClearFilters(){
  Object.assign(codexFilter, {archetype:'', animal:'', phylum:'', rarity:'', series:'', sub:'', mechLine:'', kind:'', skills:[]});
  ['cxArch', 'cxAnimal', 'cxPhylum', 'cxRarity', 'cxSeries', 'cxSub', 'cxMechLine'].forEach(id=>{ const e = document.getElementById(id); if(e){ e.value = ''; u4MarkSelect(e); } });
  document.querySelectorAll('[data-cxkind]').forEach(x=>{ const on = x.dataset.cxkind === ''; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
  try{ codexSkillUI(); }catch(e){}
  codexFilterBadge(); renderCodexGrid();
}
function ui18CardMatchesPick(d, pick){
  if(pick === UI18_MYSTERY) return ui18CardHasMystery(d);
  const m = maskHiddenSkills(d); if(cardMatchesSkillPick(m, pick)) return true;
  if(!d || !d.levelSkills || m._revealGated) return false;
  const fx = Object.assign({}, m.effects || {}); let any = false;
  Object.keys(d.levelSkills).forEach(L=>{ const o = d.levelSkills[L] || {}; Object.keys(o).forEach(k=>{ if(!UI18_NOT_SKILL.has(k) && !skillHiddenNow(k) && skillValOn(o[k]) && !(k in fx)){ fx[k] = o[k]; any = true; } }); });
  return any && cardMatchesSkillPick(Object.assign({}, m, {effects: fx}), pick);
}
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
function deckCfSave(){ try{ uiStickySave('deckTx', deckCfState); }catch(e){} }
function ui3TintHTML(d){
  const t = ui3TintKeys(d); if(!t.length) return '';
  return `<i class="ui3-tint" aria-hidden="true" data-tint="${t.map(x=> x[0]).join(' ')}" style="${t.map((x, i)=> `--t${i + 1}:${x[1]}`).join(';')}"></i>`;
}
function castleArmorNow(side){ const m = matchState, pl = m && m.players && m.players[side === 'A' ? 1 : side === 'B' ? 2 : 0]; if(!pl) return 0; return Math.max(0, (pl.hqArmor||0) - ((pl.eng27Fort||{}).armor||0) + ((eng27FortOf(side)||{}).armor||0)); }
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
function pips3Zeit(m){ try{ return !(m.engine && m.engine.zeitPhase) || !!m.engine.zeitPhase(); }catch(e){ return true; } }
function pips2State(k, c, e, lv){
  const eng = (typeof matchState !== 'undefined' && matchState && matchState.engine) || null, ratio = c && c.maxHp > 0 ? c.hp / c.maxHp : 1;
  if(PIPS2_ARRIVAL.has(k)) return {gone: true};
  if(PIPS3_SPENT[k]) return PIPS3_SPENT[k](c) || (lv && lv[k + 'Spent']) ? {gone: true} : null;
  if(k === 'delivery' || k === 'tribeDelivery') return c.readyDone ? {gone: true} : {};
  if(k === 'devour') return c.devoured ? {gone: true} : {};
  if(k === 'temper' || k === 'sharpen') return c.readyDone ? {gone: true} : {};
  if(k === 'hibernate') return c.hibernating ? {on: true} : (c.hibernateLeft === 0 ? {gone: true} : null);
  if(k === 'huge' || k === 'gorge'){ const pl = matchState && matchState.players && matchState.players[(lv && lv.pid) || 1]; return {on: !!(pl && (pl.hugeLock || pl.hugeOwed > 0) && pl.hugeOwedUid === c.uid)}; }
  if(CP1_COUNT.has(k)){ const r = cp1Prog(matchState && matchState.players, (lv && lv.pid) || 1, c, k); if(r) return cp1Out(k, r); }
  if(k === 'desperado') return {on: !!(c.hp > 0 && ratio <= 0.25)};
  if(k === 'rage') return {on: !!(eng && eng.isRaging && eng.isRaging(c))};
  if(k === 'chilli') return {on: !!(c.readyDone && !(c.wait > 0))};
  if(k === 'shell') return {on: c.shellUntil != null && (c.shellArmor || 0) > 0};
  if(ENG25_STATE_CHIPS.has(k) || k === 'diurnal' || k === 'nocturnal') return {on: zeitLitNow(k, {live: lv})};
  if(k === 'bloomCopy'){ const bc = eng && eng.effectsOf ? eng.effectsOf(c).bloomCopy : null; return bc && eng.bloomCopyConds(bc).includes('death') ? {on: !!c.bloomDeath} : null; }
  if(k === 'swarm'){ let n = 0; try{ n = liveSwarmBonus(c); }catch(err){ n = 0; } return n > 0 ? {n, on: true} : {grey: true}; }
  if(k === 'momentum'){ const n = c.momentumKills || 0; return n > 0 ? {n} : {}; }
  if(PIPS2_READY_ONLY.has(k)) return {on: !(c.wait > 0 || lv.wait > 0)};
  return null;
}
function skillBookSeen(){
  const defs = getCardDefs(), met = new Set();
  const dg = typeof skillDefaultGets === 'object' ? skillDefaultGets : {}, sp = skillBookSeen._sp && skillBookSeen._sp.n === SKILL_DEFS.length ? skillBookSeen._sp : (skillBookSeen._sp = {n: SKILL_DEFS.length, plain: new Set(SKILL_DEFS.filter(p=> !p.get).map(p=> p.key)), plainU: new Set(SKILL_DEFS.filter(p=> p.get && p.get === dg[p.key]).map(p=> p.key)), getters: SKILL_DEFS.filter(p=> p.get && p.get !== dg[p.key])});
  Object.keys(defs).forEach(id=>{ const d = defs[id]; if(!d || d.test || d.token) return; if(!adminModeEnabled && (isCardHiddenForPlayer(d) || !codexRevealedForPlayer(id, d))) return; { const ra = cardRevealAfter(d); if(!adminModeEnabled && ra && !revealAfterMet(ra)) return; }
    const fx = d.effects || {}; Object.keys(fx).forEach(k=>{ if((fx[k] != null && sp.plain.has(k)) || (fx[k] !== undefined && sp.plainU.has(k))) met.add(k); });
    sp.getters.forEach(p=>{ if(met.has(p.key)) return;   try{ if(p.get(fx) !== undefined) met.add(p.key); }catch(e){} }); });
  try{ coachSeen.forEach(k=>{ if(typeof k === 'string' && k.startsWith('skill-')) met.add(k.slice(6)); }); }catch(e){}
  return met;
}
function openSkillsByMap(){
  if(!adminModeEnabled) return;
  let ov = document.getElementById('skmap1Overlay');
  if(!ov){ ov = document.createElement('div'); ov.id = 'skmap1Overlay'; ov.className = 'modal-overlay skm-overlay'; document.body.appendChild(ov); }
  ov.innerHTML = skmapHTML(); ov.hidden = false;
  const close = ()=>{ ov.hidden = true; ov.innerHTML = ''; document.removeEventListener('keydown', onKey); };
  const onKey = e=>{ if(e.key === 'Escape' && !ov.hidden) close(); };
  document.addEventListener('keydown', onKey); ov.onclick = e=>{ if(e.target === ov) close(); };
  document.getElementById('skmClose').addEventListener('click', close);
}
function cxSideMark(){ document.querySelectorAll('#bkBook [data-bkopen]').forEach(b=>{ const on = !!cxSide && b.dataset.bkopen === cxSide.key; b.classList.toggle('is-open', on); b.setAttribute('aria-expanded', on); }); }
function bookBuild(keepPage){
  const S = codexBookState, book = document.getElementById('bkBook'); if(!S || !book) return;
  const words = skillCodexQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
  S.entries = words.length ? S.all.filter(e=> e.find && words.every(w=> e.find.includes(w))) : S.all;
  const cnt = document.getElementById('skFilterCount'); if(cnt) cnt.textContent = words.length ? TX('ui.book-matches', {n: S.entries.filter(e=> !e.hint && !e.planned).length, total: S.all.filter(e=> !e.hint && !e.planned).length}) : '';
  S.L = bookLayout(); S.vw = window.innerWidth || 0; S.vh = window.innerHeight || 0;
  const items = [], brk = [];
  BOOK_CHAPTERS.forEach(c=>{ const list = S.entries.filter(e=> e.ch === c.ch); if(!list.length) return;
    const seen = list.filter(e=> !e.hint).length;
    items.push({ch:c.ch, head:true, html:`<div class="bk-chw"><h3 class="bk-ch"><span>${c.icon} ${escapeHtml(c.title())}</span><small>${escapeHtml(c.planned ? TX('ui.codexsk1-count', {n: list.length}) : TX('ui.book-chapter-seen', {n: seen}))}</small></h3></div>`}); brk.push(true);
    let last = '';
    list.forEach(e=>{ const L = c.ch === 'sk' && !e.hint ? (e.name[0] || '').toUpperCase() : ''; items.push({ch:c.ch, e, html:bookEntryHTML(e, c.ch === 'sk' ? (L !== last ? L : '') : null)}); if(L) last = L; brk.push(false); }); });
  S.items = items;
  book.innerHTML = bookSpreadHTML(S.L.pages === 2 ? [{blank:true}, {blank:true}] : [{blank:true}], 0, S.L.pages);
  const pageBody = book.querySelector('.bk-body'); let cap = 520, gap = 12, heights = items.map(()=> 120);
  if(pageBody && items.length){
    cap = Math.max(200, pageBody.clientHeight);
    const meas = document.createElement('div'); meas.className = 'bk-body bk-measure'; meas.style.width = pageBody.clientWidth + 'px';
    meas.innerHTML = items.map(it=> it.html).join(''); pageBody.parentNode.appendChild(meas);
    try{ const I = window.BramblewoodI18n; if(I && I.current && I.current() !== 'en'){ const w = document.createTreeWalker(meas, NodeFilter.SHOW_TEXT); let n; while((n = w.nextNode())) I.translateTextNode(n); } }catch(e){}
    try{ gap = parseFloat(getComputedStyle(meas).rowGap) || 0; }catch(e){}
    heights = [...meas.children].map(c=> c.offsetHeight + 1);
    meas.remove();
  }
  const packed = bookPaginate(heights, cap, gap, brk);
  for(let i = 0; i < packed.length - 1; i++){ const pg = packed[i], last = pg[pg.length - 1]; if(items[last] && items[last].head){ pg.pop(); packed[i + 1].unshift(last); if(!pg.length){ packed.splice(i, 1); i--; } } }
  S.pages = packed.length ? packed.map(idx=> ({items: idx})) : [{none:true}];
  S.chStart = {}; S.az = {};
  S.pages.forEach((pg, pi)=> (pg.items || []).forEach(i=>{ const it = items[i]; if(it.head && S.chStart[it.ch] == null) S.chStart[it.ch] = pi;
    if(it.e && !it.e.hint && it.ch === 'sk'){ const L = (it.e.name[0] || '').toUpperCase(); if(L && S.az[L] == null) S.az[L] = pi; } }));
  if(!keepPage) skillBookPage = 0;
  bookStrip(S);
  bookDraw();
}
function mcxMaps(){
  const pr = loadConquestProgress(), all = CONQUEST_MAPS.filter(m=> !m.reserved && m.nodes.length && !m.endless), shown = m=> adminModeEnabled || isMapUnlocked(m, pr);
  const subs = {}; all.filter(m=> m.sub && shown(m)).forEach(m=>{ (subs[m.parent] = subs[m.parent] || []).push(m); });
  return {pr, mains: all.filter(m=> !m.sub && shown(m)), subs};
}
function mcxFights(m, pr){ const f = m.nodes.filter(n=> n.kind !== 'tutorial'); return {n: f.length, done: f.filter(n=> pr.completed.includes(conquestNodeId(m.id, n.key))).length}; }
function mcxArtClass(id){ const a = MAP_ART_ALIAS[id]; return `map-theme-${id}${a ? ' map-theme-' + a : ''}`; }
function nodeOptionsHTML(mapId, selected){
  const map = CONQUEST_MAPS.find(m=>m.id===mapId); if(!map) return '';
  return map.nodes.filter(n=> !n.virtual && n.deck).map(n=>`<option value="${escapeAttr(n.key)}" ${n.key===selected?'selected':''}>${escapeHtml(n.key)} · ${escapeHtml(n.name)}</option>`).join('');
}
function levelStatsEditorHTML(){ return ensureGroup("admin").then(()=> levelStatsEditorHTML.apply(this, arguments)); }
function closeCardEditor(){ return ensureGroup("admin").then(()=> closeCardEditor.apply(this, arguments)); }
function eng39KindOf(){ return ensureGroup("admin").then(()=> eng39KindOf.apply(this, arguments)); }
function eng39KindSelectHTML(){ return ensureGroup("admin").then(()=> eng39KindSelectHTML.apply(this, arguments)); }
function refineOnEitherBoard(m){
  if(!m || !m.players) return false;
  const defs = getCardDefs();
  for(const pid of [1,2]){
    const pl = m.players[pid]; if(!pl || !pl.row) continue;
    const cards = [...pl.row.left, ...pl.row.center, ...pl.row.right];
    for(const c of cards){
      const def = defs[c.defId];
      if(def && def.effects && Array.isArray(def.effects.triggers) && def.effects.triggers.some(t=>t.do==='refine')) return true;
    }
  }
  return false;
}
function saveMatchStats(s){ try{ localStorage.setItem('bramblewood_arena_stats', JSON.stringify(s)); }catch(e){} }
function ui27StillCardsReveal(ids){
  return new Promise(res=>{
    const defs = getCardDefs(), ov = document.createElement('div'); ov.className = 'pass-overlay ui27-cards-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    const title = TX(ids.length === 1 ? 'ui.ui27-new-card' : 'ui.ui27-new-cards'); ov.setAttribute('aria-label', title);
    ov.innerHTML = `<div class="pass-card ui27-cards-card"><h2>${escapeHtml(title)}</h2><div class="ui27-cards-row">${ids.map(id=> cardTileHTML(defs[id], {size:'full'})).join('')}</div><div class="winloss-actions"><button type="button" class="btn primary" data-ui27-ok>${escapeHtml(TX('ui.ui27-continue'))}</button></div></div>`;
    document.body.appendChild(ov);
    const close = ()=>{ ov.remove(); document.removeEventListener('keydown', onKey, true); res(); }, onKey = e=>{ if(e.key === 'Escape' || e.key === 'Enter'){ e.preventDefault(); close(); } };
    ov.querySelector('[data-ui27-ok]').addEventListener('click', close); document.addEventListener('keydown', onKey, true);
    try{ ov.querySelector('[data-ui27-ok]').focus(); }catch(e){}
  });
}
function cloudAuthBusyAdd(d){ cloudAuthBusy = Math.max(0, cloudAuthBusy + d); if(d > 0) cloudAuthBusyAt = Date.now(); cloudPendingChanged(); }
function ui12ScheduleCloudRetry(uid){
  const wait = ui12CloudRetryN < 6 ? 15000 : 60000; ui12CloudRetryN++;
  setTimeout(()=>{ if(cloudUserId === uid && !cloudSyncSettled() && cloudSessionUser && cloudSessionUser.id === uid) applySessionIdentity(cloudSessionUser).then(()=>{ if(cloudSyncSettled()) fix3AfterSignIn(true); }); }, wait);
}
function cloudAnonRefusedRecently(){ try{ const t = +localStorage.getItem(CLOUD_ANON_REFUSED_KEY); return t > 0 && Date.now() - t < 864e5 && Date.now() >= t; }catch(e){ return false; } }
async function cloudSignIn(email, password){
  if(!sbClient) throw new Error('Cloud sync is not available right now.');
  const { data, error } = await sbClient.auth.signInWithPassword({ email, password });
  if(error) throw error;
  cloudIsAnonymous = false;
  await applySessionIdentity(data.user);
  cloudReady = true;
  setCloudPill(true, 'Cloud sync active');
  return data;
}
function authErrorText(err, mode){
  const raw = ((err && err.message) || '').toLowerCase();
  if(raw.includes('invalid login credentials')) return 'Wrong email or password. If you signed up with Google, use “Sign in with Google” — you can add a password from your Profile afterwards.';
  if(raw.includes('already registered') || raw.includes('already been registered') || raw.includes('already exists')) return 'That email already has an account — use Login (or Sign in with Google if that’s how you signed up).';
  if(raw.includes('email not confirmed')) return 'Check your inbox and confirm your email first, then Login.';
  if(raw.includes('password')) return (err && err.message) || 'Password must be at least 8 characters.';
  return (err && err.message) || (mode==='create' ? 'Could not create your account — try again.' : 'Login failed — try again.');
}
async function maybeRemindSignIn(){
  if(signInReminderShownThisLoad) return;
  try{ if(sessionStorage.getItem('bw_signin_later')) return; }catch(e){}
  if(!tutorialFullyDone()) return;
  try{ if(cloudInitPromise) await cloudInitPromise; }catch(e){}
  if(isSignedIn() || !sbClient || !isHostedOnline()) return;
  if(!tutorialFullyDone()) return;
  if(typeof matchState!=='undefined' && matchState) return;
  const overlay = document.getElementById('authGateOverlay');
  if(!overlay || !overlay.hidden) return;
  signInReminderShownThisLoad = true;
  try{ sessionStorage.setItem('bw_signin_later', '1'); }catch(e){}
  showSignInBanner();
}
function buyStamina(where){
  const P = STAMINA_PLACES[where]; if(!P) return 'none';
  const k = placeStamina(where); if(k >= P.costs.length) return 'full'; if(staminaLockedBy(where)) return 'locked';
  const c = P.costs[k]; if(!staminaAffordable(c)) return 'cost';
  myCurrencies.dust -= (c.dust||0); saveCurrencies(); Object.entries(c.mats||{}).forEach(([id, n])=> spendCopies(id, n));
  try{ localStorage.setItem(P.key, String(k + 1)); }catch(e){} return 'ok';
}
function loadCardLevels(){
  try{ const raw = localStorage.getItem('bramblewood_arena_levels'); if(raw) return JSON.parse(raw)||{}; }catch(e){}
  return {};
}
function loadLockedReceivedCardIds(){
  try{ const raw = localStorage.getItem('bramblewood_arena_locked_received'); if(raw){ const arr = JSON.parse(raw); if(Array.isArray(arr)) return new Set(arr); } }catch(e){}
  return new Set();
}
function copyBaseDef(id){ return (typeof CARD_DEFS_BASELINE !== 'undefined' && CARD_DEFS_BASELINE[id]) || (typeof liveCards !== 'undefined' && liveCards[id]) || null; }
function copyFoilRank(c){ let r = 0; try{ r = c && c.foil ? copyRefineRank(c) : 0; }catch(e){ r = c && c.foil ? 1 : 0; } return r + (c && c.shiny ? 0.5 : 0); }
function copyIsPlain(c){ return !(c && (c.foil || c.shiny || c.skin)) && !(c && c.uid && typeof socketGemByUid === 'function' && socketGemByUid(c.uid)); }
function setCopyLevel(id, uid, L){
  copyModelSync(id); const c = copyByUid(id, uid); if(!c) return false;
  const was = copyLevel(id, c);
  c.level = Math.max(0, Math.min(LIMIT_BREAK_LEVEL, L|0)); if(c.level > 0) delete c.hatch;
  if(c.level > was) try{ queueEggChoice(id, c.uid); }catch(e){}
  if(c.free && c.free > c.level) c.free = c.level;
  syncBestLevel(id); saveCardCopies(); saveCardLevels(); try{ invalidateCardDefs(); }catch(e){} return true;
}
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
function disenchantAllExtras(){
  const sum = disenchantSummary(); if(!sum.copies) return sum;
  sum.per.forEach(({id})=>{ const drop = new Set(disenchantableCopies(id)); myCardCopies[id] = (myCardCopies[id]||[]).filter((c, i)=> !drop.has(i)); });
  saveCardCopies(); grantCurrency('dust', sum.dust); saveCurrencies();
  return sum;
}
function bwAdminWarm(){ if(adminModeEnabled) setTimeout(()=> ensureGroup('admin').catch(()=>{}), 0); }
function forgeCreditOf(id, uid){ try{ copyModelOn(); }catch(e){} const c = myForgeCredit[id] || {}; return {dust: Math.max(0, c.dust||0), gold: Math.max(0, c.gold||0)}; }
function limitBreakDupsNeeded(d){ const r = (d && d.rarity) || 'common'; if(LIMIT_BREAK_DUPS[r] != null) return LIMIT_BREAK_DUPS[r]; const as = (RARITY_DEFS.find(x=> x.key===r) || {}).as; return LIMIT_BREAK_DUPS[as] || 10; }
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
function forgeTierInfo(t){ return FORGE_TIERS[(t || forgeTier()) - 1]; }
function castleLeveled(base, L){ return base ? Object.assign({}, base, {health: (base.health||30) + L, level: L}) : base; }
function spareDuplicatesTotal(){ if(!copyModelOn()) return 0; let n = 0; const defs = getCardDefs(); Object.keys(myCardCopies||{}).forEach(id=>{ const d = defs[id]; if(!d || d.token) return; copyModelSync(id); n += fuseAllCountFor(id, maxCopiesForRarity(d.rarity)); }); return n; }
function openForgeBulk(kind, btn){
  const fuse = kind === 'fuse', plan = fuse ? fuseAllPlan() : disenchantSummary(), defs = getCardDefs();
  if(!plan.copies){ if(btn) denyShake(btn); try{ SoundKit.deny && SoundKit.deny(); }catch(e){}
    showToast(fuse ? TX('toast.nothing-to-fuse-no-card-has')
                   : TX('toast.fg-nothing-to-disenchant', {c: maxCopiesForRarity('common'), u: maxCopiesForRarity('uncommon'), r: maxCopiesForRarity('rare')}), 'warn'); return; }
  const per = plan.per.slice().sort((a, b)=> b.n - a.n), SHOW = 24, more = per.length - SHOW;
  const valHTML = (dust, gold)=> `${dust ? `<span>✨${dust}</span>` : ''}${gold ? ` <span>${mapleLeafIconHTML()}${gold}</span>` : ''}`;
  const title = fuse ? '🧩 Fuse all extras' : '♻️ Disenchant extras';
  const blurb = escapeHtml(fuse ? TX('ui.fg-fuse-sheet-blurb') : TX('ui.fg-dis-tip', {c: maxCopiesForRarity('common'), u: maxCopiesForRarity('uncommon'), r: maxCopiesForRarity('rare')}));
  const ov = document.createElement('div'); ov.className = 'modal-overlay bw-centre-dialog fbulk-ov';
  ov.innerHTML = `<div class="modal fbulk is-${kind}" role="dialog" aria-modal="true" aria-label="${escapeAttr(title.replace(/^\S+\s/, ''))}">
    <div class="modal-head-row"><h2>${title}</h2><button type="button" class="modal-close-btn" data-x aria-label="Close">✕</button></div>
    <p class="panel-sub fb-blurb">${blurb}</p>
    <div class="fb-grid">${per.slice(0, SHOW).map(x=>{ const d = defs[x.id]; return d ? `<div class="fb-card" data-fbid="${escapeAttr(x.id)}"><span class="fb-tile">${cardTileHTML(d, {inPlay:true, size:'compact'  })}</span><b class="fb-n">×${x.n}</b><small class="fb-val">${fuse ? valHTML(x.dust, x.gold) : `✨${x.dust}`}</small>${fuse && x.to != null ? `<small class="fb-val fb-to" title="${escapeAttr(TX('ui.fg-fuse-into'))}">→ ${escapeHtml(TX('ui.nf-copy-level', {n: x.to}))}</small>` : ''}</div>` : ''; }).join('')}${more > 0 ? `<div class="fb-more">+${more} more card${more === 1 ? '' : 's'}</div>` : ''}</div>
    <div class="fb-total" aria-live="polite"><span class="fb-total-lbl">${plan.copies} cop${plan.copies === 1 ? 'y' : 'ies'} of ${per.length} card${per.length === 1 ? '' : 's'} →</span> <b class="fb-total-val">${fuse ? valHTML(plan.dust, plan.gold) + ' <small>of credit</small>' : `✨${plan.dust} <small>Magic Dust</small>`}</b></div>
    <div class="modal-actions"><button type="button" class="btn ghost" data-x>Cancel</button><button type="button" class="btn primary" data-fbok>${fuse ? `🧩 Fuse ${plan.copies}` : `♻️ Disenchant ${plan.copies}`}</button></div></div>`;
  document.body.appendChild(ov);
  let closed = false, busy = false;
  const close = ()=>{ if(closed || busy) return; closed = true; if(!reducedMotion()){ ov.classList.add('is-out'); setTimeout(()=> ov.remove(), 260); } else ov.remove(); };
  ov.querySelectorAll('[data-x]').forEach(b=> b.onclick = close);
  ov.onclick = e=>{ if(e.target === ov) close(); };
  ov.onkeydown = e=>{ if(e.key === 'Escape'){ e.stopPropagation(); close(); } };
  setTimeout(()=>{ const b = ov.querySelector('[data-fbok]'); if(b) b.focus(); }, 30);
  ov.querySelector('[data-fbok]').onclick = async ()=>{
    if(busy) return; busy = true;
    await sync2ReadBeforeSpend(per.map(x=> x.id));
    const r = fuse ? fuseAllDuplicates() : disenchantAllExtras();
    const got = fuse ? {copies: r.count, cards: r.cards, dust: r.dust, gold: plan.gold} : {copies: r.copies, cards: (r.per||[]).length, dust: r.dust, gold: 0};
    const modal = ov.querySelector('.fbulk'); modal.classList.add('is-running');
    ov.querySelector('.modal-actions').innerHTML = '';
    ov.querySelector('.fb-blurb').textContent = fuse ? 'Feeding the spare copies to the fire…' : 'Melting the spare copies down…';
    try{ fuse ? (SoundKit.materiaForm && SoundKit.materiaForm()) : SoundKit.disenchant(); }catch(e){}
    const cards = [...ov.querySelectorAll('.fb-card')], totalEl = ov.querySelector('.fb-total-val'), totalBox = ov.querySelector('.fb-total');
    const rm = reducedMotion(), step = rm ? 0 : Math.max(45, Math.min(110, 1300 / Math.max(1, cards.length))), T = rm ? 0 : cards.length * step + 450;
    const tr = totalBox.getBoundingClientRect();
    cards.forEach((c, i)=> setTimeout(()=>{
      c.classList.add('is-melting');
      if(rm) return;
      const cr = c.getBoundingClientRect();
      for(let k = 0; k < 4; k++){ const p = document.createElement('i'); p.className = 'fb-mote'; p.textContent = '✨'; ov.appendChild(p);
        const x0 = cr.left + cr.width*(.25 + Math.random()*.5), y0 = cr.top + cr.height*(.3 + Math.random()*.4), x1 = tr.left + tr.width/2 + (Math.random() - .5)*60, y1 = tr.top + tr.height/2;
        p.animate([{transform:`translate(${x0}px, ${y0}px) scale(.6)`, opacity:0}, {transform:`translate(${x0 + (Math.random() - .5)*40}px, ${y0 - 30}px) scale(1)`, opacity:1, offset:.3}, {transform:`translate(${x1}px, ${y1}px) scale(.4)`, opacity:.2}],
          {duration: 520 + k*60, easing:'cubic-bezier(.5,0,.7,1)', fill:'forwards'}).onfinish = ()=> p.remove(); }
    }, i * step));
    const t0 = performance.now(), dur = Math.max(1, T);
    const tick = ()=>{ if(!ov.isConnected) return; const k = rm ? 1 : Math.min(1, (performance.now() - t0) / dur), e = 1 - Math.pow(1 - k, 2);
      totalEl.innerHTML = fuse ? `${valHTML(Math.round(got.dust*e), Math.round(got.gold*e))} <small>of credit</small>` : `✨${Math.round(got.dust*e)} <small>Magic Dust</small>`;
      if(k < 1) requestAnimationFrame(tick); else finish(); };
    let finished = false;
    const finish = ()=>{ if(finished) return; finished = true; busy = false;
      totalBox.classList.add('is-landed'); if(!rm){ const bst = document.createElement('i'); bst.className = 'fb-burst'; totalBox.appendChild(bst); setTimeout(()=> bst.remove(), 900); }
      try{ SoundKit.gold && SoundKit.gold(); }catch(e){}
      modal.classList.remove('is-running'); modal.classList.add('is-done');
      ov.querySelector('h2').textContent = fuse ? '🧩 Fused' : '♻️ Disenchanted';
      ov.querySelector('.fb-blurb').textContent = fuse ? `${got.copies} spare cop${got.copies === 1 ? 'y' : 'ies'} became Forge credit on ${got.cards} card${got.cards === 1 ? '' : 's'}. It comes off their next temper.`
                                                       : `${got.copies} spare cop${got.copies === 1 ? 'y' : 'ies'} melted into ✨${got.dust} Magic Dust. You now have ✨${myCurrencies.dust||0}.`;
      ov.querySelector('.modal-actions').innerHTML = '<button type="button" class="btn primary" data-x>Done</button>';
      const done = ov.querySelector('.modal-actions [data-x]'); done.onclick = close; done.focus();
      showToast(fuse ? TX('toast.fused-duplicate-into-card-of-credit', {count: got.copies, s: got.copies===1?'':'s', cards: got.cards, s2: got.cards===1?'':'s', dust: got.dust})
                     : TX('toast.disenchanted-cop-for-magic-dust', {copies: got.copies, plural_ies: got.copies===1?'y':'ies', dust: got.dust}), 'ok');
      try{ renderForge(); }catch(e){} };
    requestAnimationFrame(tick);
    setTimeout(finish, T + 1500);
  };
}
function temperCastle(id){
  const L = castleLevelOf(id); if(L >= CASTLE_LIMIT_MAX || !castleCanTemper(id)) return false;
  const c = castleNetCost(L, id);
  myCurrencies.blossoms = (myCurrencies.blossoms||0) - (c.blossoms||0); myCurrencies.dust -= c.dust; myCurrencies.gold -= c.gold; saveCurrencies();
  if(c.credit && (c.credit.blossoms || c.credit.dust || c.credit.gold)){ const o = castleCreditOf(id); castleCreditSave(id, {blossoms: o.blossoms - (c.credit.blossoms||0), dust: o.dust - (c.credit.dust||0), gold: o.gold - (c.credit.gold||0)}); }
  Object.entries(c.mats||{}).forEach(([m, n])=> spendCopies(m, n));
  myCastleLevels[id] = L + 1; try{ localStorage.setItem(CASTLE_LEVELS_KEY, JSON.stringify(myCastleLevels)); }catch(e){}
  fxHook('castleTempered', id, L + 1);
  return true;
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
function saveMyDecks(skipCloudPush){ try{ deckSyncTouch(myDecks); }catch(e){}   try{ localStorage.setItem('bramblewood_arena_decks', JSON.stringify(myDecks)); }catch(e){} if(!skipCloudPush) cloudPushDecks(); }
function saveHero(){ try{ localStorage.setItem(HERO_KEY, JSON.stringify(myHero)); }catch(e){} try{ soonCheckMilestones(); }catch(e){} }
function heroPointsFree(h){ return heroPointsForLevel(heroLevelOf(h).level) - heroPointsSpent(h); }
function heroAwardBattle(m){
  if(!myHero || !m || !(myDeckCounts && myDeckCounts[HERO_ID] > 0)) return;
  let inFight = !!(m.stats && m.stats[statKeyFor('A', HERO_ID)]);
  if(!inFight){ try{ inFight = /"hero"/.test(JSON.stringify(m.players && m.players[1] || {})); }catch(e){} }
  if(!inFight) return;
  const played = !!(m.stats && m.stats[statKeyFor('A', HERO_ID)] && m.stats[statKeyFor('A', HERO_ID)].played > 0);
  const won = m.winner === 1;
  myHero.battles = (myHero.battles||0) + 1; if(won) myHero.wins = (myHero.wins||0) + 1;
  heroGainXp((won ? 30 : 10) + (won && played ? 10 : 0), won ? 'victory' : 'experience', 'battle');
}
function reloadCardSockets(){ try{ const o = JSON.parse(localStorage.getItem(SOCKETS_KEY)||'{}'); myCardSockets = o && typeof o === 'object' ? o : {}; }catch(e){ myCardSockets = {}; } }
function gemFuseProblem(kind){ if(!MATERIA_KINDS.some(m=> m.id === kind)) return 'no-gem'; if((materiaStore()[kind]||0) < 2) return 'few'; if(!canAffordCost(GEM_FUSE_COST)) return 'short'; return null; }
function socketedCopies(id){ socketsNormalize(id); const a = myCardCopies[id] || []; return copyOrder(id).map(i=> a[i]).filter(c=> socketGemOfCopy(id, c)); }
function enchantCard(id, kind, uid){ return !!socketApply(id, uid || null, kind); }
function craftMateria(){
  if((myCurrencies.dust||0) < MATERIA_DUST_COST){ showToast(TX('toast.need-magic-dust-to-craft-materia', {MATERIA_DUST_COST})); return false; }
  myCurrencies.dust -= MATERIA_DUST_COST; saveCurrencies();
  const k = MATERIA_KINDS[Math.floor(Math.random()*MATERIA_KINDS.length)];
  const st = materiaStore(); st[k.id] = (st[k.id]||0) + 1; saveMateria();
  if(myHero) heroGainXp(MATERIA_HERO_XP, `crafted ${k.icon} ${k.name} Materia`, 'materia');
  try{ SoundKit.materiaForm(); }catch(e){}
  try{ materiaBurstVfx(k); }catch(e){}
  return k;
}
function b64EncodeUnicode(str){ return btoa(unescape(encodeURIComponent(str))); }
async function findLiveRankedMatch(){
  if(!sbClient || !isSignedIn()){
    requireSignIn('to queue for Ranked 1v1 Live', ()=> findLiveRankedMatch());
    return;
  }
  if(!liveQueueDeckOk()) return;
  liveQueueing = true; pollLiveQueue.fails = 0; pollLiveQueue.startedAt = Date.now();
  renderArenaSubTabIfOpen();
  pollLiveQueue();
}
function liveDisputeWatch(m){ setTimeout(()=> liveDisputeCheck(m), LIVE_DISPUTE_POLL_MS); }
function saveAsyncGhosts(list){ try{ localStorage.setItem(ASYNC_GHOSTS_KEY, JSON.stringify(list)); }catch(e){} }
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
function dialogueSpeedMul(){ return DIALOGUE_SPEEDS[dialogueSpeed()] || 1; }
function stackSync(){ try{
  const $ = id=> document.getElementById(id), dock = $('dialogueDock'), host = $('toastHost'), ban = $('signInBanner'), busy = stackBusy();
  if(host && host.firstElementChild) stackPlace(host);
  if(dock){ dock.classList.toggle('is-under', busy); if(!busy && !dock.classList.contains('is-tip')) stackPlace(dock, dock.querySelector('.dlg-lines')); }
  if(ban) ban.classList.toggle('is-under', busy || !!(dock && dock.querySelector('.dlg-line')) || !stackPlace(ban));
}catch(e){} }
function afkLineFor(who){ let h = 0; String(who||'').split('').forEach(ch=> h = (h*31 + ch.charCodeAt(0)) >>> 0); return AFK_LINES[h % AFK_LINES.length]; }
function migrateBackpack(u){ u.pack1012 = Date.now(); try{ const sp = FEATURE_SPOTS.find(x=> x.key==='backpack'), pr = loadConquestProgress();
  const past = (pr.completed||[]).some(id=> { const mid = String(id).split(':')[0]; const n = mapNumberOf(mid); return n != null && n >= 2; });
  if(loadTutorialDone() && (past || (sp && spotAvailable(sp, pr) && (pr.completed||[]).some(id=> String(id).startsWith(sp.map + ':'))))) u.unlocked.backpack = true; }catch(e){} saveUnlocks(u); }
function activateSpot(spot, gifts){
  if(spot.needs && !featureUnlocked(spot.needs)) return;
  const first = !featureUnlocked(spot.key);
  if(first){ unlockFeature(spot.key); try{ if(SoundKit.unlock) SoundKit.unlock(); }catch(e){}
    if(spot.key === 'deck') setTimeout(()=>{ try{ const n = releaseHeldPacks(); if(n) fxHook('heldPacks', n); }catch(e){} }, 1200);
    pzCall('waySpot', spot, gifts); return; }
  spot.go();
}
function decorPos(mapId, key, fallback){
  const o = (mapLayoutOf(mapId)||{})[key];
  return (o && isFinite(o.x) && isFinite(o.y)) ? {x:+o.x, y:+o.y} : fallback;
}
function decorAfter(mapId, key, fallback){
  const o = (mapLayoutOf(mapId)||{})[key];
  return (o && Object.prototype.hasOwnProperty.call(o, 'after')) ? (o.after || null) : ((Array.isArray(fallback) ? fallback.length : fallback) ? fallback : null);
}
function npcDialogueActive(){ try{ if(tutorialLessonOn()) return false; for(const id of dialoguesPending){ if(!EN5_LESSON_DIALOGUE.test(String(id))) return true; } return false; }catch(e){ return false; } }
function lockedTileTap(el, label){
  if(!el) return;
  try{ SoundKit.dullTap(); }catch(e){}
  el.classList.remove('tile-dull-shake'); void el.offsetWidth; el.classList.add('tile-dull-shake'); setTimeout(()=> el.classList.remove('tile-dull-shake'), 420);
  if(label){ el.querySelectorAll('.map-lock-label').forEach(x=> x.remove()); const l = document.createElement('span'); l.className = 'map-lock-label'; l.textContent = label; l.setAttribute('role', 'status'); el.appendChild(l); setTimeout(()=> l.remove(), 1700); }
}
function areaSpriteHTML(name, fallback){
  return name ? `<img class="area-sprite" src="${artUrl('areas/' + name)}" alt="" width="48" height="48" loading="lazy" decoding="async" data-fb="${escapeAttr(fallback || '')}" onerror="this.replaceWith(document.createTextNode(this.dataset.fb))">` : fallback;
}
function waySpriteHTML(key, fallback){ const u = wayArtUrl(key);
  return u ? `<img class="way-sprite" src="${u}" alt="" loading="lazy" decoding="async" data-fb="${escapeAttr(fallback || '')}" onerror="this.replaceWith(document.createTextNode(this.dataset.fb))">` : fallback; }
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
function freePackCourierHTML(map, positions){
  const idx = mainConquestMaps().findIndex(m=> m.id === map.id); if(idx < 0) return '';
  const pid = MAP_FREE_PACKS[idx]; if(!pid) return '';
  const key = mapRewardNodeKey(map); if(!key || !(loadFreePacks()[pid] > 0)) return '';
  if(!loadConquestProgress().completed.includes(conquestNodeId(map.id, key))) return '';
  const pack = getShopPacks().find(p=> p.id === pid); if(!pack) return '';
  const ni = map.nodes.findIndex(n=> n.key === key), base = (positions && positions[ni]) || {x:50, y:50};
  const p = decorPos(map.id, '~courier', {x: Math.max(6, Math.min(94, base.x + 7)), y: Math.max(10, Math.min(90, base.y + 12))});
  return `<button type="button" class="map-courier" data-courier="${escapeAttr(pid)}" data-lkey="~courier" style="left:${p.x}%; top:${p.y}%;" title="${escapeAttr('Burdock the courier mouse has your free ' + pack.name)}" aria-label="${escapeAttr('Free ' + pack.name + ': open it')}"><span class="mco-who" aria-hidden="true">${waySpriteHTML('courier', '🐭')}</span><span class="mco-pack" aria-hidden="true">${pack.icon||'🎁'}</span><span class="map-spot-new">!</span></button>`;
}
function wandererDealPack(){ const on = getShopPacks().filter(packOnSale); return on[on.length - 1] || null; }
function roadCurveLine(mapNo){
  const L = ROAD_CURVE_LINE, x = Math.min(1, Math.max(0, ((Number(mapNo) || 0) - L.from) / (L.to - L.from))), lg = v=> Math.log(v / (1 - v));
  const S = roadCurveSeries(mapNo); if(S){ const p = ((Number(mapNo) || 0) - S.from) / Math.max(1, S.to - S.from), on = ab=> Math.round((ab[0] + p * (ab[1] - ab[0])) * 1000) / 1000, b = on(S.boss);
    return {x, series: S, first: on(S.first), last: on(S.last), miniboss: on(S.miniboss), boss: b, bossLo: Math.max(L.floor, b - ROAD_CURVE_TOL), bossHi: b + ROAD_CURVE_TOL}; }
  const at = ab=> x ? Math.round(1000 / (1 + Math.exp(-(lg(ab[0]) + x * (lg(ab[1]) - lg(ab[0])))))) / 1000 : ab[0], boss = at(L.boss);
  return {x, first: at(L.first), last: at(L.last), miniboss: at(L.miniboss), boss, bossLo: x ? Math.max(L.floor, boss - ROAD_CURVE_TOL) : L.bossBand[0], bossHi: x ? boss + ROAD_CURVE_TOL : L.bossBand[1]};
}
function matchDarkLevel(m){ try{ const r = m && m.engine && m.conquestNode ? fightRules(m.conquestNode.mapId, findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId).node) : (m && m.arenaRuleset && m.arenaRuleset.rules) || null; return r && r.dark ? (r.dark === true ? 'dark' : r.dark) : null; }catch(e){ return null; } }
function terrainOfMatch(m){ try{ const r = m && m.engine && m.conquestNode ? fightRules(m.conquestNode.mapId, findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId).node) : (m && m.engine && m.arenaRuleset && m.arenaRuleset.rules) || null;   return r && r.terrain ? {t: r.terrain, rules: r} : (r && Number(r.eruption) > 0 && !volcanoRulesOn(r) ? {t: null, rules: r} : null);   }catch(e){ return null; } }
function markFieldRow(key){ if(matchState && (matchState.fxLib || matchState.mode === 'rogue'  )) return false;   const st = fieldRowsSeen(); if(st[key] != null) return false; st[key] = fightSerial(); try{ localStorage.setItem(FIELD_ROWS_KEY, JSON.stringify(st)); }catch(e){} return true; }
function fieldKindDefsOf(...counts){ const d = getCardDefs(); return [...new Set(counts.flatMap(c=> Object.keys(c || {})))].map(id=> d[id]).filter(Boolean); }
function matchFieldKindDefs(m){ try{ return m && m.players ? fieldKindDefsOf(m.players[1] && m.players[1].deckCounts, m.players[2] && m.players[2].deckCounts) : null; }catch(e){ return null; } }
function boonCountOfMatch(m){ try{ return m && m.engine && m.engine.boonState ? m.engine.boonState(m.players) : null; }catch(e){ return null; } }
function boonTheme(id){ return TX('ui.pl1-boon-theme-' + id); }
function boonShortText(id){ return TX('ui.pl1-boon-' + id) + ' ' + TX('ui.pl1-boon-theirs', {theme: boonTheme(id)}); }
function matchFieldRulesBase(m){ try{ return m && m.mode === 'rogue' && m.rogue && m.rogue.rules ? m.rogue.rules   : m && m.conquestNode ? fightRules(m.conquestNode.mapId, findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId).node) : (m && m.raidFieldRules) || (m && m.arenaRuleset && m.arenaRuleset.rules) || null; }catch(e){ return null; } }
function refMultiMapNo(mapId, node, r){ const m = mapOfNode(node) || CONQUEST_MAPS.find(x=> x.id === mapId) || null; if(m && m.sub && !m.tower){ const u = mapUnlockNumberOf(m.id); if(u != null) return u; } return r.mapNo; }
function wireArtReviewDetail(defId, reopen){
  const rj = document.getElementById('edArtReject'), cl = document.getElementById('edArtClear');
  if(rj) rj.addEventListener('click', async ()=>{ const cur = artReviewOf(getCardDefs()[defId]);
    const reason = await bwTextDialog({title: TX('ui.ed-art-rejected'), body: TX('ui.ed-art-reason-body'), value: cur ? cur.reason : '', placeholder: TX('ui.ed-art-reason-ph'), okLabel: TX('ui.ed-art-reject-btn')});
    if(reason == null) return; await saveArtReview(defId, true, reason); if(reopen) reopen(); });
  if(cl) cl.addEventListener('click', async ()=>{ await saveArtReview(defId, false); if(reopen) reopen(); });
}
function defAtShownLevel(id, L){
  const shown = getCardDefs()[id], b0 = (typeof liveCards !== 'undefined' && liveCards[id]) || CARD_DEFS_BASELINE[id];
  if(!b0 || !shown || L == null || !isFinite(Number(L))) return shown;
  const base = cardBaseLevel(b0), lvl = Math.max(0, Math.min(20, Math.round(Number(L))));
  const out = Object.assign({}, b0, {art: b0.art || (CARD_DEFS_BASELINE[id] || {}).art || shown.art, level: lvl, baseLevel: base, locked: false, edShownLevel: lvl});
  if(b0.attack == null && b0.health == null) return out;
  const st = statsBeyondLevel(b0, lvl); out.attack = st.attack; out.health = st.health;
  if(b0.levelSkills || b0.levelBonus || lvl < 1) out.effects = effectsAtLevel(b0, lvl, b0.levelSkills ? null : out.effects);
  return out;
}
function resolvedMatchIds(){ try{ const a = JSON.parse(localStorage.getItem(RESOLVED_MATCH_KEY) || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } }
function nextNoticeMs(){ const n = new Date(), h = n.getHours(); const nh = DAILY_QUEST_SLOTS.find(x=> x > h); if(nh == null) return null; const t = new Date(n.getFullYear(), n.getMonth(), n.getDate(), nh); return t - n; }
function rewardRushRow(kind, glyph, startVal){
  const t = rewardRushTally(); let row = t.querySelector(`[data-rr="${kind}"]`);
  if(!row){ row = document.createElement('div'); row.className = 'rr-row'; row.dataset.rr = kind; row.innerHTML = `<i>${glyph}</i><b>${fmtRushNum(startVal)}</b><small></small>`; row._val = startVal; row._gain = 0; t.appendChild(row); }
  return row;
}
function abPool(stage){
  liveRefreshGhosts('autobattle');
  const rec = LiveData.ghosts.autobattle.concat(loadAbGhosts()).filter(g=> g.owner!==myGhostOwnerId() && g.owner!==cloudUserId);
  const key = stage + ':' + Math.floor(Date.now()/(7*24*3600*1000)) + ':' + rec.length + ':' + (LiveData.ghostsAt.autobattle||0);
  if(!_abPoolCache[key]) _abPoolCache[key] = AutoB.opponentPool(getCardDefs(), CHARACTER_DEFS, stage, rec, Date.now());
  return _abPoolCache[key];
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
function myPvpDeckLevel(){ return deckPowerLevel(myDeckCounts, myLeaderId) || 1; }
function loadPvpStdDecks(){ try{ return JSON.parse(localStorage.getItem(PVP_STD_DECKS_KEY)||'[]') || []; }catch(e){ return []; } }
function pvpTileHTML(){
  const left = pvpTicketsLeft(), nx = msUntilNextPvpTicket();
  const mn = nx==null ? 0 : Math.ceil(nx/60000);
  return `<button class="btn primary big arena-mode-btn pvp-mode-btn" id="startPvpBtn" ${left?'':'disabled'}>
    ${pvpPortentHTML()}
    <span class="amb-ico">⚔️</span><span class="amb-lbl">PvP</span>
    <span class="amb-sub">A stranger's deck from your tier</span>
    <span class="async-run-line">🏅 ${escapeHtml(rankLabel('collection'))} · your deck Lv ${myPvpDeckLevel()}</span>
    <span class="async-run-line"><b>${left}/${PVP_TICKETS_PER_DAY}</b>🎟️${nx==null ? '' : ` ${clockText(nx)}`}</span>
  </button>`;
}
function arenaStateHTML(kind){
  if(kind === 'loading') return `<section class="ar3-panel ar3-state is-loading" role="status" aria-live="polite"><div class="ar3-skel" aria-hidden="true"><span></span><span></span></div><div class="ar3-skel-cards" aria-hidden="true"><i></i><i></i><i></i></div><p class="ar3-state-msg">${escapeHtml(TX('ui.ar-loading'))}</p></section>`;
  return `<section class="ar3-panel ar3-state is-error" role="alert"><span class="ar3-state-ico" aria-hidden="true">🏟️</span><h3>${escapeHtml(TX('ui.ar-error'))}</h3><p class="panel-sub">${escapeHtml(TX('ui.ar-error-hint'))}</p><button type="button" class="btn primary" id="arenaRetryBtn">↻ ${escapeHtml(TX('ui.stomp-retry'))}</button></section>`;
}
function undercroftTheme(f){
  const id = UNDERCROFT_THEMES[Math.floor((f - 1) / 3) % UNDERCROFT_THEMES.length], map = CONQUEST_MAPS.find(m=> m.id === id);
  if(!map || !map.nodes.length) return null;
  const elites = map.nodes.filter(n=> n.kind === 'elite'), boss = map.nodes.find(n=> n.kind === 'boss') || elites[elites.length - 1] || null;
  const el = elites[0] || boss || map.nodes[map.nodes.length - 1];
  return {key: map.id, name: map.name, icon: map.icon, deck: el.deck, rules: el.rules || null, bossDeck: boss ? boss.deck : null, bossRules: boss ? (boss.rules || null) : null};
}
function buildTower(){
  const nodes = [], fk = f=> `20-TW-${f}`;
  for(let f = 1; f <= TOWER_FLOORS; f++){
    const boss = f % 10 === 0, t = towerFloorDeck(f);
    nodes.push({key:fk(f), kind: boss ? 'boss' : 'elite', name: boss ? `The Spire Keeper, floor ${f}` : `The Babel Spire, floor ${f}`, icon: boss ? '👑' : '🗼',
      deck: t.deck, cardLevels: t.levels, levelCap: TOWER_LEVEL_CAP, tower: true, towerBR: t.target, hqHp: 260 + f*6 + (boss ? 40 : 0), shieldOverride: TOWER_SHIELDS[f - 1], floor: f, code: `50-TW-${f}`  ,
      flavor: boss ? 'Every tenth floor, something that has never come down waits at the top of the stair.' : 'Each floor is a little higher, and everyone on it has been waiting a little longer.',
      requires: f === 1 ? [] : [fk(f-1)], rewards:{first:{gold: 60 + f*6 + (boss ? 120 : 0), dust: 15 + f*2 + (boss ? 40 : 0)}},
      fixedPos:{x: [50, 64, 50, 36][f % 4], y: +(98 - (f - 1) * (96 / (TOWER_FLOORS - 1))).toFixed(2)}});
  }
  return {id:'tw', sub:true, parent:'m11', endless:true, tower:true, axis:'y', entry:{x:16, y:22, after:'20-10', label:'The Babel Spire'}, name:'The Babel Spire', icon:'🗼',
    blurb:'A tower older than the Peak, built by every creature that ever wanted to be the strongest. Each floor is stronger than the last, and nobody has seen the top.', sequential:true, nodes};
}
function c13AdminOn(){ return typeof adminModeEnabled !== 'undefined' && !!adminModeEnabled; }
function ambushPending(){ const st = ambushState(); return !!st.triggered && !(loadConquestProgress().completed || []).includes(conquestNodeId((ambushMap()||{}).id, 'ambush')); }
function markHiddenPopped(keys){ if(!keys.length) return; const st = hiddenState(); keys.forEach(k=> st.popped[k] = Date.now()); saveHiddenState(st); }
function loadConquestProgress(){
  try{ const raw = localStorage.getItem(CONQUEST_PROGRESS_KEY); if(raw){ const p = JSON.parse(raw); if(!p.ranks) p.ranks = {};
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
function mfxPlay(cue, el, arg, key){
  if(!mfxSoundOk(key || cue)) return false;
  try{ if(SoundKit[cue]) SoundKit.at(el || 0, ()=> SoundKit[cue](arg)); }catch(e){}
  return true;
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
function mapPaidTake(id){
  let p = null; try{ p = JSON.parse(localStorage.getItem(MAP_PAID_KEY) || 'null'); }catch(e){} if(!p || p.map !== id) return [];
  localStorage.removeItem(MAP_PAID_KEY);
  return [['xp', p.xp], ['gold', p.gold], ['gems', p.gems]].filter(x=> x[1] > 0).map(([k, n])=> k === 'xp' ? {html: escapeHtml(TX('results.xp-gain', {n})), text: TX('results.xp-gain', {n})} : {html: `+${n} ${CURRENCY_META[k].glyph}`, text: `+${n} ${_t(CURRENCY_META[k].label)}`});
}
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
function setSkirmYou(v){ try{ localStorage.setItem(SKIRM_YOU_KEY, v || refDefaultSet()); }catch(e){} skirmDraw = null; }
function adminCompleteNodes(mapId, keys, opts){
  if(!adminModeEnabled) return; try{ cardRewardsClaimed(); }catch(e){} const p = loadConquestProgress(); let n = 0;
  const firstTime = new Set(keys.filter(k=> !p.completed.includes(conquestNodeId(mapId, k))));
  keys.forEach(k=>{ const id = conquestNodeId(mapId, k); if(!p.completed.includes(id)){ p.completed.push(id); n++; } if(!p.ranks[id]) p.ranks[id] = 'S'; });
  saveConquestProgress(p); try{ maybeOpenPitching(); }catch(e){}
  let got = 0; keys.forEach(k=>{ const id = conquestNodeId(mapId, k); if(cardRewardsClaimed().has(id)) return; nodeFirstClearCardIds(mapId, k).forEach(cid=>{ try{ if(unlockCardForPlayer(cid, 'reward') !== false) got++; }catch(e){} }); markCardRewardsClaimed(id); });
  const pay = {gold:0, dust:0}; let packs = 0;
  if(opts && opts.allRewards){
    const map = CONQUEST_MAPS.find(mm=> mm.id === mapId);
    keys.forEach(k=>{ const node = map && map.nodes.find(nn=> nn.key === k); if(!node || node.kind === 'tutorial') return;
      const tier = nodeRewardTier(node, map), first = firstTime.has(k);
      if(tier){ [first ? tier.first : null, tier.repeat].forEach(t=>{ if(!t) return; pay.gold += t.gold || 0; pay.dust += t.dust || 0; }); }
      if(!first) return;
      try{ if(node.firstFactionPack){ const fid = FACTION_PACKS[node.firstFactionPack] ? node.firstFactionPack : myFactionPackId(); if(fid && (grantFactionPack(fid, 1) || []).length) packs++; } }catch(e){}
      try{ if(grantMapFreePack(mapId, k, true)) packs++; }catch(e){}
      try{ const dr = rollConquestPackDrops(node, true); got += (dr.cards || []).length; }catch(e){}
    });
    if(pay.gold > 0) grantCurrency('gold', pay.gold);
    if(pay.dust > 0) grantCurrency('dust', pay.dust);
  }
  const extra = [got ? `${got} card${got===1?'':'s'}` : '', pay.gold ? `${pay.gold} Maple Leaves` : '', pay.dust ? `${pay.dust} Dust` : '', packs ? `${packs} pack${packs===1?'':'s'}` : ''].filter(Boolean).join(', ');
  showToast(n || extra ? `✅ ${n} fight${n===1?'':'s'} marked cleared${extra ? `, won ${extra}` : ''}.` : 'Already cleared.', 'ok');
}
function battleRecommendation(node){
  const defs = getCardDefs();
  const ids = Object.keys(node.deck||{});
  const cards = ids.map(id=>({id, n:node.deck[id], d:defs[id]})).filter(c=>c.d);
  const totalCopies = cards.reduce((s,c)=>s+c.n, 0) || 1;
  const has = key => cards.some(c=> c.d.effects && c.d.effects[key]);
  const tips = [];
  const swarmCopies = cards.filter(c=>(c.d.cost||0)===0).reduce((s,c)=>s+c.n,0);
  if(swarmCopies / totalCopies >= 0.5) tips.push('a fast, cheap swarm — a board-wide answer earns its keep more than one big hitter.');
  if(has('evasive')) tips.push('several of these dodge attacks outright — spread damage across the board rather than banking on a single strike landing.');
  if(has('shell') || has('rage')) tips.push('tanky front line — bring sustained or burst damage to actually break through it.');
  if(has('fork') || has('swipe') || has('sweep')) tips.push('hits more than one target at once — avoid clustering your own weak units together.');
  if(has('sap') || has('bounty')) tips.push('punishes a slow fight — look to close it out quickly.');
  const archCounts = {};
  cards.forEach(c=> archetypesOf(c.d).forEach(a=>{ archCounts[a] = (archCounts[a]||0)+c.n; }));
  const topArch = Object.entries(archCounts).sort((a,b)=>b[1]-a[1])[0];
  if(topArch && topArch[1]/totalCopies >= 0.5) tips.push(`heavily ${topArch[0]}-themed — a deck built to punish that archetype's usual tricks will overperform here.`);
  if(skirmishCastle(node).total>=80) tips.push('a high-HP bramble behind them — expect a long grind; gold/economy cards help you outlast it.');
  if(!tips.length) tips.push('a balanced mix — no single obvious lean to play around.');
  return tips.slice(0,2).join(' ');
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
function dungeonNextTicketMs(){ const d = new Date(); d.setHours(24, 0, 0, 0); return d.getTime() - Date.now(); }
function dungeonStakeKey(mapId){ const s = loadDungeonTickets(); if(s.n <= 0) return false; s.n -= 1; saveDungeonTickets(s); return true; }
function gdNameOf(d){ return d ? (d.nameKey ? TX(d.nameKey) : (d.name || d.id || '?')) : '?'; }
function gdDeps(){ return {makeSimEngine, defs: gdDefs(), defsHash: GD.defsHash, partyCastle: gdPartyCastle, brambleHp}; }
function groupDungeonCardsHTML(){ const ids = gdOpenTypes(); return (ids.length ? ids : ['hollow']).map(id=> groupDungeonCardHTML(id)).join(''); }
function gdEnergyOk(){ if(currentEnergy() >= gdCost()) return true; showToast(TX('ui.ar3-no-energy', {n: gdCost()}), 'warn'); return false; }
function gdMyDone(m){ const S = GD.s; if(!m || !m.coop || !S) return false; return CoopM.seatDone(m.coop.T, m.coop.seat) || Object.values(S.pending).some(p=> p.kind === 'pass' || p.kind === 'play'); }
function gdFloorEndHTML(){
  const fe = GD.floorEnd || {}, S = GD.s, won = fe.result === 'won', p = fe.pay || {};
  const title = won ? TX('ui.dungeon1-run-cleared', {name: gdThemedName(GD.typeId)}) : fe.reason === 'time' ? TX('ui.ar3-floor-time') : TX('ui.ar3-floor-lost');
  const total = gdPartCount(GD.typeId), nextIdx = (fe.idx | 0) + 1, more = won && nextIdx < total;
  const rank = p.rank ? `<span class="rank-hex rw-mini gd-rank rank-${escapeAttr(p.rank)}" aria-label="${escapeAttr(TX('ui.coop2-rank-aria', {rank: p.rank}))}"><i></i><b>${escapeHtml(p.rank)}</b></span>` : '';
  const card = p.card ? `<p class="gd-note">🃏 ${escapeHtml(TX('ui.coop2-card-drop', {name: gdNameOf(gdDefOf(p.card))}))}</p>` : '';
  return gdHeadHTML(`👥 ${escapeHtml(gdThemedName(GD.typeId))}`, gdKindLine()) + `<div class="gd-panel ${won ? 'is-won' : 'is-lost'}" role="status"><h3>${won ? '🏆' : '🌊'} ${escapeHtml(title)} ${rank}</h3>
    <p class="gd-panel-sub">${escapeHtml(TX('ui.ar3-floor', {n: (fe.idx | 0) + 1, total}))} · ${escapeHtml(gdFloorName(fe.idx | 0))}</p>
    <p class="gd-note">${escapeHtml(TX('ui.coop2-dealt', {n: p.dealt || 0}))}</p>${dungeon1PayLineHTML(p)}
    ${p.gold || p.dust ? `<div class="gd-chest"><span>${escapeHtml(TX('ui.ar3-chest'))}</span><b>${CURRENCY_META.gold.glyph} ${p.gold}</b><b>${CURRENCY_META.dust.glyph} ${p.dust}</b></div>` : ''}${card}
    ${more ? (S.isHost ? `<button type="button" class="btn primary" data-gd-act="next">⬇️ ${escapeHtml(TX('ui.ar3-continue'))} · ${escapeHtml(gdFloorName(nextIdx))}</button>` : `<p class="gd-note">${escapeHtml(TX('ui.ar3-wait-host-next'))}</p>`) : ''}</div>`;
}
function towerFloorCleared(node, progress){
  if(!node || !node.tower) return false;
  try{ return (progress || loadConquestProgress()).completed.includes(conquestNodeId('tw', node.key)); }catch(e){ return false; }
}
function cardRewardGotIds(nid){ const a = cardRewardGotMap()[nid]; return Array.isArray(a) ? a : []; }
function teachingKeyOf(id){ const d = getCardDefs()[id] || {}; return TEACH_KEYS.find(k=> d.effects && d.effects[k] != null) || null; }
function swapTutorialDone(){ try{ return !!loadDialogueFlags()[SWAP_TUTORIAL_FLAG] || (featureUnlocked('deck') && (loadConquestProgress().completed||[]).some(id=> !/^mtut:/.test(id))); }catch(e){ return false; } }
function pl1NoteSwappedOut(id){ try{ const s0 = pl1SwappedOut(); s0.add(id); localStorage.setItem(PL1_SWAPPED_OUT_KEY, JSON.stringify([...s0].slice(-200))); }catch(e){} }
function openSweepMenu(anchor, map, node, energyCost, body, how){
  document.getElementById('sweepMenu')?.remove();
  const dgKeys = isDailyDungeonMap(map) ? dungeonTicketsLeft() : null;
  const most = Math.max(0, Math.min(20, Math.floor(currentEnergy() / energyCost), dgKeys != null ? dgKeys : Infinity)), idle = idleSweepTarget(), idleHere = idle && idle.mapId === map.id && idle.nodeKey === node.key;
  const opts = [...new Set([1, 3, 5, 10, most].filter(n=> n >= 1 && n <= most))].sort((a, b)=> a - b);
  const m = document.createElement('div'); m.id = 'sweepMenu'; m.className = 'sweep-menu'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', 'Auto-sweep');
  m.innerHTML = `<div class="sm-q">🧹 Auto-sweep how many times?</div><div class="sm-opts">${opts.length ? opts.map(n=> `<button type="button" class="btn small ${n === most ? 'primary' : ''}" data-sweepn="${n}">${n === most && n > 1 ? `All ${n}` : n + '×'}</button>`).join('') : dgKeys === 0 ? `<span class="panel-sub sm-nokeys">🗝️ ${escapeHtml(dungeonNoKeysText())}</span>` : `<span class="panel-sub">Needs ${energyCost}⚡ a run.</span>`}</div>
    <div class="sm-foot">${energyCost}⚡ a run${dgKeys != null ? ` · <span>${escapeHtml(TX('ui.sweep-key-a-run', {n: dgKeys}))}</span>` : ''  }${autoTier('idleSweep') && !(how && how.noIdle) ? ` · <label class="cnp-idle"><input type="checkbox" id="smIdle" ${idleHere ? 'checked' : ''}> Keep auto-sweeping here</label>` : ''}</div>`;
  document.body.appendChild(m);
  const r = anchor.getBoundingClientRect(); m.style.left = Math.max(8, Math.min(innerWidth - m.offsetWidth - 8, r.left + r.width/2 - m.offsetWidth/2)) + 'px'; m.style.top = (r.bottom + 8) + 'px';
  const close = ()=>{ m.remove(); document.removeEventListener('pointerdown', away, true); };
  const away = e=>{ if(!m.contains(e.target) && e.target !== anchor) close(); };
  setTimeout(()=> document.addEventListener('pointerdown', away, true), 0);
  m.querySelectorAll('[data-sweepn]').forEach(b=> b.onclick = ()=>{ const n = +b.dataset.sweepn; close(); anchor.disabled = true; anchor.textContent = 'Auto-sweeping…';
    setTimeout(()=>{ const r2 = runSweep(map.id, node.key, n); if(how && how.after) how.after(); else renderConquestSubTab(body); if(r2) showSweepResults(r2, map.id, node.key); }, 30); });
  const ib = m.querySelector('#smIdle'); if(ib) ib.onchange = ()=>{ setIdleSweepTarget(ib.checked ? map.id : null, node.key); showToast(ib.checked ? TX('toast.keep-auto-sweeping-here-spare-energy') : TX('toast.stopped-auto-sweeping-here'), 'ok'); };
}
function openMapSheet(map, node, body){
  const key = node.key; let fought = false, details = false;
  const sh = bwSheet({title: map.name || '', body: fightSheetHTML(map, node, {id: 'mapSheetFight'}), actions: [{label: _t('Details'), ghost: true, keepOpen: false, onClick: ()=>{ details = true; }}],
    onClose: ()=>{ if(fought || matchState) return; if(details){ conquestDetailsKey = key; } else if(conquestSelectedNodeKey === key) conquestSelectedNodeKey = null; if(currentTab === 'play') try{ renderConquestSubTab(body); }catch(e){} }});
  const fb = sh.el.querySelector('#mapSheetFight'); if(fb) fb.addEventListener('click', ()=>{ fought = true; sh.close(); startConquestMatch(map.id, key, {stage: true}); });
  storyBossPrefetch(map.id, node);
}
function loadRaidLocalRestarts(){ try{ return JSON.parse(localStorage.getItem(RAID_RESTARTS_KEY) || '[]') || []; }catch(e){ return []; } }
function raidInstanceMap(){ try{ return JSON.parse(localStorage.getItem(RAID_INSTANCE_KEY) || '{}') || {}; }catch(e){ return {}; } }
function myRaidInstance(def, cycle){ const n = raidInstanceMap()[def.id + ':' + cycle] | 0; return n > 1 ? n : 1; }
function raidRowsRead(def, cycle){ const c = liveRaidParts[def.id + ':' + cycle]; if(c && c.full) return 'yes'; return typeof sbClient !== 'undefined' && sbClient && LiveData.available !== false && !(c && c.failed >= RAID_READ_TRIES) ? 'wait' : 'no'; }
function raidStageFieldName(k){ try{ const row = fieldConditionRows({[k]: true})[0]; return row ? String(row.name).replace(/ · .*$/, '') : ''; }catch(e){ return ''; } }
function claimRaidReward(def, claim){
  if(!claim || !claim.reward) return null;
  try{ if((JSON.parse(localStorage.getItem(RAID_CLAIMS_KEY) || '{}') || {})[claim.key]) return null; }catch(e){}
  const rw = claim.reward, kill = rw.kind === 'kill';
  const all0 = Object.assign({}, rw.base);
  Object.entries(rw.extra||{}).forEach(([k,v])=>{ if(typeof v==='number') all0[k] = (all0[k]||0) + v; });
  const all = econPayAll('raids', all0);
  Object.entries(all).forEach(([k,v])=>{ if(v>0 && CURRENCY_META[k]) grantCurrency(k, v); });
  const screen = raidClaimScreenReady();
  const rwc = rw.cards != null ? rw : Object.assign({}, rw, {cards: kill ? 1 + (/top1$|top10$/.test(rw.tier || '') ? 1 : 0) : 0});
  const cardsGot = grantRaidRewardCards(def, rwc);
  { const t = rw.extra && rw.extra.title, it = t && COS.items().find(x=> x.category === 'title' && x.name === t); if(it) COS.grant(it.id, 'raid', def.id); }
  const shardsGot = grantRaidShards(def.id, rw.shards || 0);
  if(!screen && cardsGot.length){ const defs = getCardDefs(); setTimeout(()=>{ try{ showToast(TX('toast.rc-reward-cards', {v1: cardsGot.map(c=> (defs[c.id] || {}).name || c.id).join(', ')}), 'ok'); }catch(e){} }, 1200); }
  let claimed = {}; try{ claimed = JSON.parse(localStorage.getItem(RAID_CLAIMS_KEY)||'{}') || {}; }catch(e){}
  claimed[claim.key] = Date.now(); try{ localStorage.setItem(RAID_CLAIMS_KEY, JSON.stringify(claimed)); }catch(e){}
  const autoNew = kill && markRaidCompleted(def);
  if(autoNew) setTimeout(()=>{ try{ showToast(TX('toast.raid-auto-unlocked', {name: def.name || ''}), 'ok'); }catch(e){} }, screen ? 600 : 2800);
  const xp = rw.xp != null ? Math.max(0, Math.round(rw.xp)) : (kill ? 500 : 150);
  const spec = raidClaimScreenSpec(def, claim, all, cardsGot, xp, shardsGot);
  const tRank = RaidM.raidTotalRank ? RaidM.raidTotalRank(claim.mine || 0) : null;
  const tGrant = kill && tRank && RaidM.raidTotalRankAtLeast(tRank, RaidM.RAID_TICKET_GRANT_RANK) ? (RaidM.RAID_TICKET_GRANT || 1) : 0;
  if(tGrant){ addRaidBonusTickets(tGrant); spec.rewards.push({kind:'item', id:'raidBonusTicket', icon: raidBonusTicketIcon(), amount:'+' + tGrant, label: raidBonusTicketName(), weight:4});
    if(!screen) setTimeout(()=>{ try{ showToast(TX('toast.tu2-bonus-ticket-granted'), 'ok'); }catch(e){} }, 2000); }
  if(xpBarReady()){ const x0 = loadXp().xp; spec.xp = xpBarSpec(x0, x0 + xp); }
  if(screen) showRaidClaimScreen(spec);
  awardXp(xp, 'raid reward');
  if(!screen) showToast(`🐙 ${claim.reward.kind==='kill' ? TX('toast.raid-felled') : TX('toast.raid-compensation')}: ${Object.entries(all).map(([k,v])=> `+${v} ${(CURRENCY_META[k]||{label:k}).label}`).join(', ')}${shardsGot ? ', ' + TX('ui.rc-shards-plus', {n: shardsGot, icon: raidShardIcon(def), name: raidShardName(def)}) : ''  }${claim.reward.extra && claim.reward.extra.title ? ` · title “${claim.reward.extra.title}”` : ''}`, 'ok');
  return spec;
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
function raidDropFrom(m, id){ try{ return m && m.raidDef && raidCardIds(m.raidDef).includes(id) ? 'raid' : 'pack'; }catch(e){ return 'pack'; } }
function openRaidRewardCard(id){
  if(!id || !getCardDefs()[id]) return;
  try{ openCardDetail(id); }catch(e){ return; }
  const ov = document.getElementById('cardDetailOverlay'); if(!ov || ov.hidden || !document.querySelector('.fxf-rcs')) return;
  ov.classList.add('rw3-over');
  const mo = new MutationObserver(()=>{ if(ov.hidden){ ov.classList.remove('rw3-over'); mo.disconnect(); } }); mo.observe(ov, {attributes:true, attributeFilter:['hidden']});
}
function trenchAttackText(a){
  return a.pattern==='column' ? `${escapeHtml(a.name||'Column attack')}: ${a.trenchDmg != null ? a.trenchDmg : (a.dmg||0)  } to a whole column every ${a.every} turn${a.every===1?'':'s'} (telegraphed)`
       : a.pattern==='frontRow' ? `${escapeHtml(a.name||'Sweep')}: ${a.dmg} to every card in the front row every ${a.every} turn${a.every===1?'':'s'}` : escapeHtml(a.name||a.id);
}
function raidReplayReserveCard(m, pid, r, sl, like){
  const rows = m.replayReserve && m.replayReserve[pid], o = rows && rows[r - 1];
  if(!o){ const pl = m.players[pid]; return pl && pl.reserve && pl.reserve[r - 1] ? pl.reserve[r - 1][sl] : null; }
  const uid = o[sl]; if(uid == null) return null; const rc = m.replayCards && m.replayCards[uid]; if(!rc) return null;
  return Object.assign({}, rc.reserveCard || rc, (like && like(uid)) || {}, {slot: Number(sl)});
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
function raidSmackKind(round, a){ const n = Math.floor((round|0) / Math.max(1, (a && a.every)|0 || 1)); return n % 2 === 1 ? 'column' : 'row'; }
function saveTutorial2Done(){ try{ localStorage.setItem(TUTORIAL2_KEY, '1'); }catch(e){} }
function pl1FactionCardCycle(screen, layer){
  if(reducedMotion()) return;
  let turn = 0;
  const t = setInterval(()=>{
    if(!screen.isConnected || screen.hidden || loadFactionChoice()){ clearInterval(t); return; }
    const defs = getCardDefs();
    if(document.hidden) return;
    const keys = Object.keys(FACTION_SHOWCASE), key = keys[turn++ % keys.length];
    const panel = layer.querySelector(`[data-fs="${key}"]`); if(!panel) return;
    const slots = [...panel.querySelectorAll('.pl1-fsf')]; if(!slots.length) return;
    const shown = slots.map(el=> (el.querySelector('.card-tile')||{getAttribute:()=>null}).getAttribute('data-defid'));
    const rest = pl1FactionPool(key).filter(id=> !shown.includes(id)); if(!rest.length) return;
    const el = slots[Math.floor(Math.random()*slots.length)], next = rest[Math.floor(Math.random()*rest.length)]; if(!defs[next]) return;
    el.classList.add('is-down'); dcSetFace(el, 'back');
    setTimeout(()=>{ if(!defs[next]) return; const f = el.querySelector('.pl1-fsf-front'), b = el.querySelector('.pl1-fsf-back'); if(f) f.innerHTML = cardTileHTML(defs[next], {inPlay:true}); if(b) b.className = 'dc-face dc-back pl1-fsf-back ' + cardBackClass(defs[next]);
      el.classList.remove('is-down'); dcSetFace(el, 'front'); if(panel.classList.contains('on')){ try{ SoundKit.cardFlip && SoundKit.cardFlip(); }catch(e){} } }, 650);
  }, 2600);
}
function noteTutorialProgress(patch){
  const p = Object.assign(loadTutorialProgress(), patch, {updatedAt: Date.now()});
  if(loadTutorialDone()) p.level = 4;
  p.label = TUTORIAL_LEVELS[p.level] || '';
  try{ localStorage.setItem(TUTORIAL_PROGRESS_KEY, JSON.stringify(p)); }catch(e){}
  return p;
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
function rel3MomentOn(){ return tutorialRewardPopPending || !!document.querySelector('.is-first-deck .tr-moment'); }
function openDeckTopUpStep(ids, onDone){
  const defs = getCardDefs(); ids = (ids||[]).filter(id=> defs[id]);
  if(!ids.length){ onDone && onDone(); return; }
  const before = deckTotal(myDeckCounts||{}), after = before + ids.length;
  const ov = tutRewardOverlay('is-compact is-topup');
  ov.innerHTML = `<div class="modal starter-modal" role="dialog" aria-modal="true" aria-label="Cards for your deck">
    <div class="tr-rays" aria-hidden="true"></div>
    <p class="tr-kicker">🎁 Tutorial reward</p>
    <h2>${ids.length === 1 ? 'One more card!' : ids.length === 2 ? 'Two more cards!' : ids.length + ' more cards!'}</h2>
    <p class="panel-sub">${ids.length === 1 ? 'It joins' : 'They join'} your deck and your collection.</p>
    <div class="ss-grid tr-grid">${ids.map((id, i)=> `<figure class="tr-item" style="--i:${i}" aria-label="${escapeAttr(defs[id].name)}">${tutRewardCardHTML(defs[id], i, 'is-reward')}</figure>`  ).join('')}</div>
    <div class="ss-foot"><div class="ss-deckbox" aria-hidden="true">🌰<small>Deck</small><b class="ss-count">${before}/${Math.max(DECK_SIZE, after)}</b></div>
      <button type="button" class="btn primary big" id="ssAdd">➕ Add to deck</button></div>
    <p class="ss-bonus ss-full" hidden>A deck holds ${DECK_SIZE} cards. Yours is full.</p>
  </div>`;
  document.body.appendChild(ov);
  const btn = ov.querySelector('#ssAdd'), box = ov.querySelector('.ss-deckbox'), countEl = ov.querySelector('.ss-count');
  setTimeout(()=> btn.focus(), 40);
  btn.onclick = ()=>{ btn.disabled = true; ov.classList.remove('is-popping');
    ids.forEach(id=>{ try{ unlockCardForPlayer(id, 'tutorialReward'); }catch(e){} myDeckCounts[id] = (myDeckCounts[id]||0) + 1; }); try{ saveMyDeck(); }catch(e){}
    let n = before; const tiles = [...ov.querySelectorAll('.ss-card')], br = box.getBoundingClientRect();
    ov.querySelectorAll('.tr-name').forEach(el=> el.classList.add('is-gone'));
    const finish = ()=>{ countEl.textContent = `${after}/${Math.max(DECK_SIZE, after)}`; const f = ov.querySelector('.ss-full'); if(f && after >= DECK_SIZE) f.hidden = false; try{ SoundKit.unlockChime && SoundKit.unlockChime(); }catch(e){}
      btn.textContent = '✓ Deck ready'; setTimeout(()=> tutRewardClose(ov, onDone), 1500); };
    if(!hasGsap() || reducedMotion()){ finish(); return; }
    tiles.forEach((t, i)=>{
      ssFlyTile(t, br, {scale:.25, opacity:0, duration:.5, delay:i*0.12, ease:'power2.in',
        onComplete:()=>{ n++; countEl.textContent = `${n}/${Math.max(DECK_SIZE, after)}`; box.classList.remove('is-bump'); void box.offsetWidth; box.classList.add('is-bump'); try{ SoundKit.draw && SoundKit.draw(); }catch(e){} if(i === tiles.length - 1) finish(); }}); });
  };
}
function tutorialMarkLevel0(id, c){
  if(typeof tutorialCopyKeepsLevel === 'function' && tutorialCopyKeepsLevel(id)) return;
  const d = copyBaseDef(id); if(!d || !c) return;
  c.level = 0; c.tut = 1; if(cardBaseLevel(d) > 0) c.hatch = 1;
}
function isFactionLevel0Def(d){ return !!(d && d.faction && d.id !== 'wandering-traveller' && !d.token && d.cardType !== 'materia' && d.cardType !== 'equipment'); }
function isBabyLevelDef(d){ return !!(d && d.kind === 'baby' && !d.token && !d.test); }
function eggChoiceQueue(){ try{ const q = JSON.parse(localStorage.getItem(EGG_CHOICE_KEY) || '[]'); return Array.isArray(q) ? q : []; }catch(e){ return []; } }
function recordFightAction(m, a){ dbgJ('act', a);   if(m && Array.isArray(m.transcript) && m.transcript.length < 2000) m.transcript.push(Object.assign({r: m.round||0}, a)); }
function roadMapOfFight(node){
  if(!node) return null; let map = null; try{ map = mapOfNode(node); }catch(e){} if(!map) return null;
  const k = baseKind(node.kind || 'skirmish'); if(k === 'tutorial' || (k === 'raidboss' && node.kind !== 'worldboss')) return null;
  let no = fightMapNumber(node); if(!Number.isFinite(no)) return null;
  if(node.kind === 'boss' || node.kind === 'finalboss' || node.kind === 'worldboss') no += ROAD_LEVEL_CURVE.bossMaps;
  if(map.endless && !map.tower && node.floor > 1) no += (node.floor - 1) * ENDLESS_FLOOR_CURVE.floorMaps;
  return no;
}
function legacyStatsAt(b, Lstep){ const g = legacyCardGain(b, Lstep), r = v=> v==null ? v : Math.max(v > 0 ? 1 : 0, Math.round(v * (1 + g))); return {attack: r(b.attack), health: r(b.health)}; }
function expeditionFoeNode(run){
  const R = BramblewoodRogue, p = run.pending, f = p && p.foe; if(!f) return null;
  if(f.ghost != null){ const [lo, hi] = R.EX.ACT_MAPS[run.act - 1], m = mainConquestMaps()[lo + Math.floor((hi - lo + 1) * (Math.max(1, run.row) - 1) / 3)]; if(!m) return null;
    const node = {key: 'rival', kind: 'skirmish', name: TX('ui.ex-rival'), deck: BramblewoodGhosts.generateGhostDeck(referenceBaseDefs(), f.ghost, p.seed >>> 0), enemyLevel: R.armyLevel(run)};
    NODE_MAP_HINT.set(node, m.id); return {mapId: m.id, node}; }
  const find = g=>{ const m = g && CONQUEST_MAPS.find(x=> x.id === g.id), node = m && (m.nodes || []).find(n=> n.key === g.node); return node ? {mapId: m.id, node} : null; };
  return find(f) || find(R.foeFor({road: R.roadFrom(mainConquestMaps(), ()=> [])}, run, p.kind, run.row, run.lane));
}
function expeditionDeal(engine, f, run, stats, events){
  const P = {1: engine.newPlayer(1, f.mine, f.myCastle), 2: engine.newPlayer(2, f.enemyDeck, f.sc.character)}, s = f.setup;
  P[1].hq.hp = Math.max(1, Math.min(P[1].hq.maxHp, Math.round(run.hp)));
  Object.assign(P[2].hq, s.hq); if(s.hq.shieldLayers) P[2].hq.shieldLayers = s.hq.shieldLayers.slice();
  if(s.reserveLeaders) P[2].reserveLeaders = s.reserveLeaders.slice(); if(s.openingExtra) P[2].openingExtra = s.openingExtra; P[2].loopCards = [];
  const fm = f.fm || BramblewoodRogue.fightMods(run);
  if(fm.arm) P[1].hqArmor = (P[1].hqArmor || 0) + fm.arm; if(fm.sh){ P[1].hq.shield = (P[1].hq.shield || 0) + fm.sh; P[1].hq.maxShield = Math.max(P[1].hq.maxShield || 0, P[1].hq.shield); }
  if(fm.lumber) P[1].lumber = (P[1].lumber || 0) + fm.lumber;
  engine.draw(P[1], 3 + fm.draw, 'A', stats, events); engine.draw(P[2], Math.max(1, 3 - fm.foeHand), 'B', stats, events);
  applyPerkRanks(BramblewoodRogue.relicRanks(run), engine, P[1], stats);
  if(f.node.rules && f.node.rules.actions > 1 && engine.applySecondPlayerBonus) engine.applySecondPlayerBonus(P[2], 'B', stats, events || []);
  return P;
}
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
function ui19McEarlierSkillKeys(top, defs, ok){
  const n = mapNumberOf(top), keys = new Set(); keys.uses = new Map(); if(n === null) return keys;
  (typeof mainConquestMaps === 'function' ? mainConquestMaps() : []).forEach(mm=>{ const k = mapNumberOf(mm.id); if(k === null || k >= n) return;
    let secs = []; try{ secs = mapPoolSections(mm.id); }catch(e){}
    secs.filter(s=> s.key === 'cards').forEach(s=>{ const ids = (s.ids || []).filter(ok).filter(id=> defs[id]);
      if(typeof ui28SkillMeet !== 'function'){ ids.forEach(id=> ui18CardSkillKeys(defs[id]).forEach(x=> keys.add(x.key))); return; }
      ui19McSkillRows(ids, defs).forEach(r=>{ if(ui28SkillMeet(r, defs, k).met){ keys.add(r.key); if(typeof ui35UseSigs === 'function') r.ids.forEach(id=>{ const u = ui35UseSigs(defs[id]).get(r.key); if(u){ if(!keys.uses.has(r.key)) keys.uses.set(r.key, new Set()); u.forEach(x=> keys.uses.get(r.key).add(x)); } }); } }); }); });
  return keys;
}
function ui28SugPillHTML(tip, isNew){ const t = isNew ? TX('ui.fp1-sug-new-tip') + ' · ' + tip : tip;
  return ` <i class="ui28-sug${isNew ? ' is-sug-new' : ''}" title="${escapeAttr(t)}" aria-label="${escapeAttr(t)}">${escapeHtml(TX(isNew ? 'ui.fp1-sug-new' : 'ui.ui28-suggested'))}</i>`; }
function ui30SuggPillHTML(key, sugg, early){
  if(!sugg || !sugg.has(key)) return ''; const why = sugg.get(key), tip = TX('ui.ui30-sugg-intro-tip') + (why ? ': ' + why : '');
  return ui28SugPillHTML(tip, !!early && !early.has(key));
}
function eng35AliasOf(k){ const L = eng35Lib(); return L ? L.aliasOf(k) : null; }
function mapui2LvOf(mapId){ const r = mapui2Range(mapId); return !r ? null : mapui2Lv && mapui2Lv.mapId === mapId ? mapui2Lv.lv : r.hi; }
function mapskPremiere(defs, ok){
  const first = new Map(), plan = new Map(), keysOf = typeof ux8CardSkillKeys === 'function' ? ux8CardSkillKeys : ui18CardSkillKeys;
  mainConquestMaps().map(mm=> ({mm, n: mapNumberOf(mm.id)})).filter(x=> x.n != null && x.n >= 0).sort((a, b)=> a.n - b.n).forEach(({mm, n})=>{
    let secs = []; try{ secs = mapPoolSections(mm.id); }catch(e){}
    secs.filter(s=> s.key === 'cards').forEach(s=> (s.ids || []).filter(ok).forEach(id=>{ const d = defs[id]; if(!d || (typeof isFactionPoolDef === 'function' && isFactionPoolDef(d))) return; keysOf(d).forEach(x=>{ if(!first.has(x.key)) first.set(x.key, n); }); }));
    const c = mapFocusCfg && mapFocusCfg[n]; [].concat(Array.isArray(c) ? c : MAP_FOCUS_SKILLS[n] || [], (typeof MAP_KEYWORDS !== 'undefined' && MAP_KEYWORDS[mm.id]) || []).forEach(k=>{ if(!plan.has(k)) plan.set(k, n); });
  });
  return {first, plan};
}
function mapskSuggestLord(n){ const o = (SKILL_CLASSES && SKILL_CLASSES.suggestLord) || null, out = new Map(); if(!o) return out;
  if(Array.isArray(o)) o.forEach(e=>{ if(e && e.map === n) out.set(e.id, e); }); else (o[n] || []).forEach(e=> out.set(e && e.id || e, e && e.id ? e : {id: e})); return out; }
function rw3FreeHTML(mapId, defs){
  if(!adminModeEnabled || (mapId !== RW3_FREE_MAP && mapId !== 'mtut')) return '';
  const rows = rw3FreeRows(defs).sort((a, b)=> (a.src ? 1 : 0) - (b.src ? 1 : 0) || String(defs[a.id].name).localeCompare(defs[b.id].name)), none = rows.filter(r=> !r.src).length;
  return `<section class="pk1-mc-sec rv2-panel rw3-free" id="rw3Free"><h3>${escapeHtml(TX('ui.rw3-free-title'))} <small>${rows.length}</small>${none ? ` <small class="rw3-none-n">⚠ ${none}</small>` : ''}</h3><div class="vis4-mc-row rv1-row ui40-row">${rows.map(r=> rw3FreeTileHTML(r, defs)).join('')}</div></section>`;
}
function mc3Flag(top, id){ return ui37FlagOf(top, id) || (mapNumberOf(top) === 0 && mc3TutSet().has(id) ? 'yes' : ''); }
function runCardCheck(host){
  if(ccState.running) return; ccState.running = true;
  const defs0 = getCardDefs(), defs = {}; Object.keys(defs0).forEach(id=> defs[id] = ccLevel1(defs0[id]));
  CC_FILLER.forEach(id=>{ if(defs0[id]) defs[id] = Object.assign({}, defs0[id], {effects: Object.fromEntries(Object.entries(defs0[id].effects||{}).filter(([k])=> !['swimmer','darksight','dry'].includes(k)))}); });
  const fill = CC_FILLER.filter(id=> defs[id]), fillerDeck = n=>{ const d = {}; for(let i=0;i<n;i++){ const id = fill[i % fill.length]; d[id] = (d[id]||0) + 1; } return d; };
  const OPP = fillerDeck(20), N = Math.max(4, ccState.games|0), ids = cardCheckPool(ccState.upTo), rows = [];
  let i = 0;
  const step = ()=>{
    const t0 = performance.now();
    while(i < ids.length && performance.now() - t0 < 40){
      const id = ids[i++], d = defs[id], k = [8, 6, 4, 3][Math.min(3, d.cost||0)], deck = fillerDeck(20 - k); deck[id] = (deck[id]||0) + k;
      let w = 0; for(let g = 0; g < N; g++){ const r = simulateOneMatch(defs, g%2 ? deck : OPP, g%2 ? OPP : deck, {rnd: mulberry32(7700 + g*131), maxRounds: 60, battleMode: 'open'}); const mine = g%2 ? 1 : 2; w += r.winner===mine ? 1 : r.winner===0 ? 0.5 : 0; }
      const wr = w / N, band = CC_BANDS[d.rarity || 'common'] || CC_BANDS.common, src = cardSourceOf(d);
      rows.push({id, name: d.name, rarity: d.rarity || 'common', wr, band, verdict: wr > band[1] ? 'strong' : wr < band[0] ? 'weak' : 'ok', where: src.kind === 'map' ? 'Map ' + mapNumberOf(src.id) : src.kind === 'pack' ? ((parseInt(src.tier, 10)||1) === 11 ? 'Faction' : 'Pack, Map ' + cardObtainMap(d))   : 'Base', lv0: cardBaseLevel(defs0[id]) === 0});
    }
    const prog = host.querySelector('#ccProg'); if(prog) prog.textContent = `${i} / ${ids.length} cards`;
    if(i < ids.length) setTimeout(step, 0); else { ccState.rows = rows; ccState.running = false; renderCardCheck(host); }
  };
  renderCardCheck(host); setTimeout(step, 30);
}
function decoLoad(){ try{ return Object.assign(decoDefaults(), JSON.parse(localStorage.getItem(DECO_KEY)||'{}')); }catch(e){ return decoDefaults(); } }
function renderCardDecorator(host){
  const defs = getCardDefs();
  const owned = Object.keys(myCardCopies||{}).filter(id=> defs[id] && (myCardCopies[id]||[]).length);
  const pool = (owned.length ? owned : Object.keys(defs)).filter(id=> defs[id] && !defs[id].test && !String(id).startsWith('__')).sort((a, b)=> (defs[a].name||a).localeCompare(defs[b].name||b));
  const st = decoLoad(); if(!pool.includes(st.card)) st.card = pool[0] || '';
  const opt = (v, cur, label)=> `<option value="${escapeAttr(v)}" ${String(v)===String(cur)?'selected':''}>${escapeHtml(label)}</option>`;
  const slider = (k, label, min, max, step, unit)=> `<label class="deco-sl"><span>${label}</span><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${st[k]}"><output>${st[k]}${unit||''}</output></label>`;
  host.innerHTML = `<h2>🎨 Card Decorator</h2>
    <p class="panel-sub">Pick a card${owned.length ? ' from your collection' : ''}, then try frames, foils and colours on it. Move the pointer over the card to catch the light. Nothing here changes the game; copy the spec to keep a look.</p>
    <div class="deco-wrap">
      <div class="deco-stage"><div class="deco-preview" id="decoPreview"></div></div>
      <div class="deco-controls">
        <label>Card<select id="decoCard">${pool.map(id=> opt(id, st.card, defs[id].name || id)).join('')}</select></label>
        <label>Art frame<select data-k="frame">${opt('default', st.frame, 'As the card has it')}${opt('framed', st.frame, 'Framed art')}${opt('extended', st.frame, 'Full art')}</select></label>
        <label>Rarity frame<select data-k="rarity">${opt('', st.rarity, 'As the card has it')}${RARITY_TIER_BANDS.map(r=> opt(r, st.rarity, r)).join('')}</select></label>
        <label>Biome trim<select data-k="biome">${opt('auto', st.biome, 'As the card has it')}${DECO_BIOMES.map(b=> opt(b, st.biome, b ? b.replace('biome-','') : 'None')).join('')}</select></label>
        <label>Foil<select data-k="finish">${DECO_FINISHES.map(f=> opt(f, st.finish, f==='none' ? 'No foil' : f[0].toUpperCase()+f.slice(1))).join('')}</select></label>
        <label>Colours<select data-k="palette">${Object.entries(DECO_PALETTES).map(([k, p])=> opt(k, st.palette, p.label)).join('')}</select></label>
        ${slider('op', 'Foil strength', 0, 1, 0.01)}
        ${slider('lines', 'Ice crystal lines', 0, 1, 0.01)}
        ${slider('hue', 'Hue shift', -180, 180, 1, '°')}
        ${slider('sat', 'Saturation', 0, 2, 0.05)}
        ${slider('angle', 'Band angle', 0, 180, 1, '°')}
        ${slider('glare', 'Glare', 0, 1.5, 0.05)}
        <div class="deco-actions"><button type="button" class="btn small" id="decoReset">Reset</button><button type="button" class="btn small primary" id="decoCopy">Copy spec</button></div>
        <pre class="deco-spec" id="decoSpec"></pre>
      </div>
    </div>`;
  const draw = ()=>{
    const d0 = defs[st.card]; if(!d0) return;
    const d = Object.assign({}, d0);
    if(st.frame==='framed') d.artExtended = false; else if(st.frame==='extended') d.artExtended = true;
    if(st.rarity) d.rarity = st.rarity;
    let html = cardTileHTML(d, {editable:false, inPlay:true, extraClass:'dec-tile' + (st.finish!=='none' ? ' is-holo holo-' + st.finish + (st.finish==='cosmos' ? ' holo-starlight' : '') : '') + (st.palette!=='default' ? ' dec-pal' : '')});
    if(st.biome !== 'auto') html = html.replace(/\bbiome-[a-z]+\b/g, '').replace('dec-tile', 'dec-tile ' + st.biome);
    const box = host.querySelector('#decoPreview'); box.innerHTML = html;
    const t = box.querySelector('.card-tile');
    const grad = decoGradient(st) || (st.finish==='ice' ? decoGradient(Object.assign({}, st, {palette:'rainbow'})) : '');
    t.style.setProperty('--dec-op', st.op); t.style.setProperty('--dec-hue', st.hue + 'deg'); t.style.setProperty('--dec-sat', st.sat);
    t.style.setProperty('--dec-lines', st.lines); t.style.setProperty('--dec-glare', st.glare);
    if(grad) t.style.setProperty('--dec-grad', grad);
    try{ decorateHolo(box); }catch(e){}
    const spec = {card: st.card, finish: st.finish, frame: st.frame, rarity: st.rarity || undefined, biome: st.biome==='auto' ? undefined : (st.biome || 'none'), palette: st.palette, foilOpacity: +st.op, lineOpacity: +st.lines, hueShift: +st.hue, saturation: +st.sat, bandAngle: +st.angle, glare: +st.glare};
    host.querySelector('#decoSpec').textContent = JSON.stringify(spec, null, 1);
    host.querySelectorAll('.deco-sl').forEach(l=>{ const i = l.querySelector('input'); l.querySelector('output').textContent = i.value + (i.dataset.k==='hue' || i.dataset.k==='angle' ? '°' : ''); });
    host.querySelectorAll('[data-k="lines"]').forEach(i=> i.closest('label').classList.toggle('is-off', st.finish!=='ice'));
  };
  host.querySelector('#decoCard').onchange = e=>{ st.card = e.target.value; decoSave(st); draw(); };
  host.querySelectorAll('[data-k]').forEach(i=> i.addEventListener('input', ()=>{ const k = i.dataset.k; st[k] = i.type==='range' ? Number(i.value) : i.value; decoSave(st); draw(); }));
  host.querySelector('#decoReset').onclick = ()=>{ const keep = st.card; Object.assign(st, decoDefaults(), {card: keep}); decoSave(st); renderCardDecorator(host); };
  host.querySelector('#decoCopy').onclick = ()=>{ const txt = host.querySelector('#decoSpec').textContent; try{ navigator.clipboard.writeText(txt).then(()=> showToast('Spec copied.'), ()=> showToast('Select the spec text to copy it.', 'warn')); }catch(e){ showToast('Select the spec text to copy it.', 'warn'); } };
  draw();
}
function sandboxResolveRound(){
  const m = matchState; if(!m || m.mode!=='sandbox' || m.resolving || m.over) return;
  resolveRound();
}
function testKitSig(m){ return [1,2].map(pid=> testKitAllCards(m,pid).map(c=>`${c.uid}:${c.hp}:${c.atk}:${c.poison||0}:${c.bleed||0}:${c.decay||0}`).join(',')).join('|'); }
function testKitSkillKeys(){ const e = {}; testKitSkillDefs().forEach(sd=>{ if(testKit.skills[sd.key]!==undefined){ try{ sd.apply(e, testKit.skills[sd.key]); }catch(err){} } }); return Object.keys(Object.assign(e, testKit.extraEffects||{})).concat((testKit.triggers||[]).map((t, i)=> 'trigger' + i)); }
function testKitUpdateInPlace(){
  const m = matchState; if(!m || !m.testKit || !m.tkDefs || testKit.sel !== TESTKIT_CARD_ID) return false;
  const c = testKitAllCards(m, 1).find(x=> x.uid === testKit.subjectUid); if(!c) return false;
  const before = testKit.lastSkillKeys || [], oldDef = m.tkDefs[TESTKIT_CARD_ID] || {};
  testKitBuildDefs();
  const nd = testKitDefsOverlay[TESTKIT_CARD_ID]; m.tkDefs[TESTKIT_CARD_ID] = nd;
  const dA = (nd.attack||0) - (oldDef.attack||0), dH = (nd.health||0) - (oldDef.health||0);
  if(dA){ c.atk = Math.max(0, c.atk + dA); c.baseAtk = Math.max(0, (c.baseAtk||0) + dA); }
  if(dH){ c.maxHp = Math.max(1, c.maxHp + dH); c.hp = Math.max(1, Math.min(c.maxHp, c.hp + Math.max(0, dH))); }
  const after = testKitSkillKeys(); testKit.lastSkillKeys = after;
  const added = after.filter(k=> !before.includes(k)), removed = before.filter(k=> !after.includes(k));
  lastBoardSig = {1:null, 2:null}; renderBoard(); renderHUD();
  const el = boardCardEl(c.uid);
  const label = k=>{ const sd = Registry.skills().find(x=> x.key===k); return (SKILL_ICON[k] ? SKILL_ICON[k] + ' ' : '') + (sd ? sd.label : (/^trigger/.test(k) ? 'Trigger' : k)); };
  if(added.length || dA > 0 || dH > 0){ try{ SoundKit.growthSwell(); }catch(e){} if(el){ el.classList.remove('tk-upgrade','tk-downgrade'); void el.offsetWidth; el.classList.add('tk-upgrade'); setTimeout(()=> el.classList.remove('tk-upgrade'), 1100); }
    if(added.length && el) floatText(el, '+ ' + added.map(label).join(', '), 'gold stat-up'); }
  if(removed.length || dA < 0 || dH < 0){ try{ SoundKit.neutralTick(); }catch(e){} if(el){ el.classList.remove('tk-upgrade','tk-downgrade'); void el.offsetWidth; el.classList.add('tk-downgrade'); setTimeout(()=> el.classList.remove('tk-downgrade'), 1100); }
    if(removed.length && el) floatText(el, '− ' + removed.map(label).join(', '), 'tk-removed'); }
  if(dA || dH) statPillPulse(c.uid, (dA + dH) >= 0 ? 'up' : 'down', dA ? 'atk' : 'hp');
  testKitLogDivider('Test Card updated' + (added.length ? ' · +' + added.map(label).join(', ') : '') + (removed.length ? ' · −' + removed.map(label).join(', ') : ''));
  return true;
}
function fxlReset(){ fxlRequest(()=>{ fxlBuildStage(); renderPlay(); }); }
function packsetOpen(){ return ensureGroup("admin").then(()=> packsetOpen.apply(this, arguments)); }
async function loadRecentRaidAttempts(){
  if(!sbClient) return;
  try{
    const { data } = await sbClient.from('raid_attempts').select('*').order('fought_at', {ascending:false}).limit(15);
    cloudRecentRaidAttempts = data || [];
  }catch(e){ cloudRecentRaidAttempts = []; }
  if(document.getElementById('onlineRaidFeed')) renderOnlineRaidFeed();
}
function startRaidMatch(bossId){
  const boss = (cloudRaidBosses||[]).find(b=>b.id===bossId);
  if(!boss) return;
  if(!isSignedIn()) return;
  if(!deckSizeOkOrWarn()) return;
  if(!spendRaidPoint(RAID_POINTS_COST)){
    showToast(TX('dialog.not-enough-raid-points-for-an', {RAID_POINTS_COST, currentRaidPoints: currentRaidPoints()}), 'warn');
    return;
  }
  if(!spendEnergy(ENERGY_COST.onlineRaid)){
    energyShortToast(ENERGY_COST.onlineRaid);
    myCurrencies.raidPoints = (myCurrencies.raidPoints||0) + RAID_POINTS_COST;
    saveCurrencies();
    return;
  }
  const myFightDeck = ownedDeckForMatch(myDeckCounts);
  const engine = makeSimEngine(getCardDefs(), nextMatchRng(), {recordEvents:true, suddenDeathCastles:false});
  const sideOf = id=> id===1?'A':'B';
  const myCharacter = myCastleDef();
  const bossHp = (boss.stats && boss.stats.hqHp) || 200;
  const bossDeck = (boss.stats && boss.stats.deck) || {};
  const bossCharacter = {id:'raid-boss-'+boss.id, name:boss.name, health:brambleHp(bossHp), effects:{}};
  const players = {
    1: engine.newPlayer(1, myFightDeck, myCharacter),
    2: engine.newPlayer(2, bossDeck, bossCharacter),
  };
  const deckTotals = {1: players[1].deck.length, 2: players[2].deck.length};
  const stats = {};
  engine.draw(players[1], 3, 'A', stats, []);
  engine.draw(players[2], 3, 'B', stats, []);
  storyBeforeFight();
  matchState = {engine, players, sideOf, stats, over:false, winner:0, selectedUid:null, log:[], round:1, resolving:false,
    mode:'raidOnline', active:1, turnDone:{1:false,2:false}, awaitingPass:false, deckTotals, speedMult:1,
    raidBoss: boss, leaderDefId: matchLeaderId(), leaderUid: null};
  renderPlay();
}
function ownedForDeck(id){
  const d = getCardDefs()[id]; if(!d) return false; if(id === HERO_ID || id === 'wandering-traveller') return true;
  if((myDeckCounts||{})[id] > 0) return true;
  return (myCardCopies[id]||[]).length > 0 || !!(myUnlockedCardIds && myUnlockedCardIds.has(id));
}
function neFanPlace(fan, host){
  const r = host.getBoundingClientRect(), fw = fan.offsetWidth, fh = fan.offsetHeight, vw = document.documentElement.clientWidth, vh = innerHeight;
  let x = r.left + r.width / 2 - fw / 2; x = Math.max(8, Math.min(vw - fw - 8, x));
  let y = r.top - fh + 18; if(y < 8) y = Math.min(vh - fh - 8, r.bottom - 18);
  fan.style.left = Math.round(x) + 'px'; fan.style.top = Math.round(Math.max(8, y)) + 'px';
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
function arenaThemeFor(day){ return portentRuleset(dailyPortent(day)); }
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
async function waitForBoardEntrances(max){
  const t0 = performance.now();
  await sleep(60);
  while(performance.now() - t0 < (max||1400)){
    const busy = !!document.querySelector('.hand-flight-proxy') || [...document.querySelectorAll('#rowEnemy .board-card, #rowMine .board-card')].some(el=> el.classList.contains('is-entering') || el.classList.contains('landing-impact') || (hasGsap() && el.style.position==='absolute' && gsap.isTweening(el)) || (hasGsap() && el.querySelector('.card-tile') && gsap.isTweening(el.querySelector('.card-tile'))));
    if(!busy) return;
    await sleep(50);
  }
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
function renderMatchUI(){
  try{ const aw = document.getElementById('appWrap'); if(aw) aw.classList.toggle('board-mini', boardMiniOn()); }catch(e){}
  try{ if(matchState && !matchState._preloaded) preloadFightAssets(matchState); }catch(e){}
  try{ centreFieldInFs(); }catch(e){}
  try{ requestAnimationFrame(()=>{ try{ fightRailSync(); }catch(e){} }); }catch(e){}
  try{ const mm = matchState; if(mm && !mm.over && dayNightOn(mm)) document.body.dataset.phase = mm.engine.getPhase(); else delete document.body.dataset.phase; }catch(e){}
  try{ window.snapGuardWake && window.snapGuardWake(); }catch(e){}
  const root = document.getElementById('view-play');
  const wrapEl = document.getElementById('appWrap');
  if(wrapEl){
    wrapEl.classList.add('in-match'); document.body.classList.add('bw-in-match'); bwSheetClose();
    wrapEl.classList.toggle('mb2-raid', !!(matchState && matchState.raidFull));
    wrapEl.classList.remove('wide-map');
  }
  exitConquestImmersive();
  const m = matchState, defs = getCardDefs();
  if(!m) return;
  const isPc = m.mode==='pc';
  const isAsync = m.mode==='async';
  const isSandbox = m.mode==='sandbox';
  const isTutorial = m.mode==='tutorial';
  const isDungeon = m.mode==='dungeon';
  const isLiveRanked = m.mode==='liveRanked';
  if(isAsync){ if(m.over) clearAsyncMatchState(); else saveAsyncMatchState(); }
  if(RESUMABLE_MODES.has(m.mode)) saveResumeSnapshot();
  if(dbgOn() && (!dbgCur || dbgCur.game !== matchUidOf(m))) dbgJ('start', {round: m.round || 0});
  const activePid = viewerHandPid(m);
  const me = m.players[activePid];
  const p1 = m.players[1], p2 = m.players[2];
  const topLabel = isLiveRanked ? (m.liveMySeat===2 ? 'You' : 'Opponent')
    : isPc ? 'Player 2' : (isSandbox ? (m.testKit || m.fxLib ? 'Enemies' : 'Enemy (spawn freely)') : 'Enemy');
  const hudOpponentName = isLiveRanked ? (m.liveOpponentName || 'Opponent')
    : (m.raidBoss && m.raidBoss.name) ? m.raidBoss.name
    : (m.conquestNode && m.conquestNode.name) ? m.conquestNode.name
    : m.opponentName ? m.opponentName
    : isPc ? 'Player 2' : 'Enemy';
  const bottomLabel = isLiveRanked ? (m.liveMySeat===1 ? 'You' : 'Opponent')
    : isPc ? 'Player 1' : (isSandbox ? (m.testKit || m.fxLib ? 'Your side' : 'Mine (spawn freely)') : 'You');
  const showPassOverlay = isPc && m.awaitingPass && !m.over;
  const showWinModal = m.over && !m.winModalDismissed && !m.coop;
  try{ if(showWinModal && (coachOpen || coachShield)) hideCoachTip(); }catch(e){}
  try{ document.body.classList.toggle('match-ended', !!m.over && m.mode!=='sandbox'); document.body.classList.toggle('ex4-fight', m.mode === 'rogue' && !!(m.rogue && m.rogue.v4));   }catch(e){}
  try{ requestAnimationFrame(()=> syncFightBackdrop(m)); closeGravePeek(); }catch(e){}
  const deckTotals = m.deckTotals || {1:p1.deck.length, 2:p2.deck.length};
  const holdingCard = m.selectedUid!=null;
  const resourcePillsHTML = `
      ${isPc?`<span class="turn-banner">🎮 ${activePid===1?'Player 1':'Player 2'}'s turn to plan</span>`:''}
      ${isLiveRanked?`<span class="turn-banner live-turn-banner ${m.active===m.liveMySeat?'my-turn':'their-turn'}">${m.active===m.liveMySeat?'🎮 Your turn':'⏳ Opponent’s turn'}</span>`:''}
      ${isLiveRanked && m.liveOpponentName ? `<span class="live-opponent-tag" title="Rating ${Math.round(m.liveOpponentRating||1500)}">vs ${escapeAttr(m.liveOpponentName)}</span>` : ''}
      <!-- 2026-09-22 ("don't use gold anymore. the current symbol that represents gold looks
           like stone anyway!"): the in-match Gold pill is retired — Lumber is now the resource
           that gates card cost (see costOfCard's call sites in bramblewood-engine.js). The out-of-
           match Gold currency (Shop/Forge, myCurrencies.gold, now labeled "Maple Leaves" in the
           UI) is a completely separate system and is untouched by this.
      -->
      <!-- 2026-09-19, per explicit request ("Stone is our T2 resource. Place it on the right of
           lumber."): Lumber and Stone swapped — Lumber (the base/universal resource) now comes
           first, Stone (the tier-2 resource) right after it, matching the intended Lumber->Stone
           ->Metal power ladder. Metal is a separate, out-of-match currency (earned from Conquest
           bosses, spent in the Forge screen) with no live pill here to reorder yet — see the
           reply to this batch of feedback for why that one wasn't touched blind. -->
      ${itemsHudHTML(m)}
    ${bloom2HugePill(m, me)}
    ${(()=>{ const n = m && m.engine && m.engine.actionsPerTurn ? m.engine.actionsPerTurn() : 1; if(n <= 1) return ''; const used = me.playedThisTurn ? n : (me.playsTurn === (m.round||1) - 1 ? (me.playsThisTurn||0) : 0); return `<span class="hud-pill plays-pill" title="Actions per turn: you may play ${n} cards a turn">▶ ${Math.max(0, n - used)}/${n} plays</span>`; })()}
  `;
  const tkKeep = testKitCaptureForRerender(m);
  try{ repaintBoardRects = hasGsap() ? captureBoardCardRects() : null; }catch(e){ repaintBoardRects = null; }
  const keptRows = (m.over || PERF4_KEEP_DOM) ? BOARD_ROW_IDS.map(id=> document.getElementById(id)).filter(el=> el && el.__bwMatch === m && el.children.length) : [];
  const keptLog = PERF4_KEEP_DOM && m.log.length < 200 ? document.getElementById('battleLog') : null; const keepLog = !!(keptLog && keptLog.__bwMatch === m && keptLog.dataset.pinWired);
  const keptFx = [...document.querySelectorAll('#battlefieldInner > .fx9-cam')];
  root.innerHTML = `
    <!-- 2026-09-29, per explicit request ("Put this top banner UI onto the top right corner of
         the same level as the Deck and enemy castle row."): the opponent tag + utility buttons
         (fast-forward, fullscreen, settings, quit) used to live at the right end of .hud, its own
         full-width row sitting above the castle/deck row with a lot of empty space under it. Moved
         into .top-play-row itself (see .top-row-controls below, pushed to the far right via
         margin-left:auto) so they share the castle/deck row's own vertical band instead of
         claiming a whole separate one. -->
    <div class="top-play-row">
      ${matchCastleTileHTML(castleCharOf(m, 2), (m.resolving && m.displayHqHp && m.displayHqHp.B != null) ? m.displayHqHp.B : p2.hq.hp, p2.hq.maxHp, 'B', topLabel)}
      <div class="deck-widget hq-tile ${(p2.deck||[]).length ? cardBackClass('unit', 2)   : 'is-empty'}" id="deckWidgetTop" style="${deckPileStyle((p2.deck||[]).length)}">
        ${deckFaceHTML(p2)}${fieldResSideHTML(m, false)}
        ${enemyHandCountHTML(p2)  }
        ${(p2.graveyard||[]).length ? `<button type="button" class="grave-peek-badge" data-grave-peek="2" title="Enemy Graveyard: ${p2.graveyard.length} card${p2.graveyard.length===1?'':'s'}. Tap to see them." aria-label="Enemy Graveyard, ${p2.graveyard.length} cards">💀 ${p2.graveyard.length}</button>` : ''  }
        ${(p2.exile.length>0||p2.echoes>0)?`<div class="removal-badge" role="button" tabindex="0" data-grave-peek="2" title="Removal Zone: ${p2.exile.length} card${p2.exile.length===1?'':'s'}. Echoes: ${p2.echoes||0}.">🌫 ${p2.exile.length}${p2.echoes?` · 🕯️ ${p2.echoes}`:''}</div>`:''}
      </div>
      ${fieldCondCardHTML(m)}${fieldEffectCardHTML(m)}
      <div class="top-right-stack">
      <div class="top-row-controls">
        <span class="hud-opponent-tag" title="Who you're facing this match">🎯 vs ${escapeHtml(hudOpponentName)}</span>${m.refDeck ? `<span class="hud-ref-tag" style="font-size:10.5px; font-weight:800; letter-spacing:.04em; padding:1px 6px; border-radius:6px; border:1.5px solid currentColor; color:var(--gold, #b8860b); white-space:nowrap; align-self:center;" title="${escapeAttr(m.refDeck.multi || m.refDeck.pick ? TX('ui.ref5-dealt', {name: m.refDeck.label || ''}) : TX('ui.pref-ref-tag-tip', {name: m.refDeck.label || ''}))}">${escapeHtml(TX('ui.pref-ref-tag'))}</span>` : ''  }
        <button class="btn small" id="ffBtn" title="${ffBtnTitle(m.speedMult)}" aria-label="Playback speed">${ffBtnLabel(m.speedMult)}</button>
        <button class="btn small" id="battleLogHudBtn" title="Battle log" aria-label="Battle log">📜</button>
        <button class="btn small" id="fsBtn" title="${document.fullscreenElement?'Exit full screen':'Play full screen'}" aria-label="${document.fullscreenElement?'Exit full screen':'Play full screen'}">${document.fullscreenElement?'⤡':'⤢'}</button>
        ${hudSettingsWidgetHTML()}
        ${FORFEIT_MODES.has(m.mode) && !m.over ? `<button class="btn small" id="forfeitMatchBtn" title="Give up this match — it counts as a loss" aria-label="Forfeit">🏳️<span class="trc-lbl"> Forfeit</span></button>` : ''}${adminModeEnabled && !m.over && m.mode!=='sandbox' ? `<button class="btn small admin-win-btn" id="adminWinBtn" title="Admin: win this battle now" aria-label="Auto-win">👑<span class="trc-lbl"> Auto-win</span></button>` : ''}${adminModeEnabled && !m.fxLib && m.mode!=='sandbox' ? `<button type="button" class="btn small admin-edit-btn${m._editMode ? ' is-on' : ''}" id="adminEditModeBtn" role="switch" aria-checked="${!!m._editMode}" title="${escapeAttr(TX('ui.ui3-edit-mode-tip'))}">✏️<span class="trc-lbl"> ${escapeHtml(TX('ui.ui3-edit-mode'))}</span></button>` : ''}${autoplayAllowed(m) && !m.over ? `<button class="btn small autoplay-btn${m.autoplay ? ' is-on' : ''}" id="autoplayBtn" aria-pressed="${!!m.autoplay}" title="${m.autoplay ? 'Stop auto-play and take over' : TX('ui.rw-autoplay-tip')  }" aria-label="${m.autoplay ? 'Auto-play on' : 'Auto-play'}">${autoplayBtnInner(m.autoplay)}</button>` : ''}
        <button class="btn small" id="quitMatchBtn" aria-label="${isAsync?'Save & Exit':'Quit'}" ${isTutorial?'title="Leave the tutorial for now — continue it any time from Home"':`title="${isAsync?'Save & Exit':'Quit'}"`}><span class="trc-ico" aria-hidden="true">${isAsync?'💾':'🚪'}</span><span class="trc-lbl">${isAsync?'Save & Exit':'Quit'}</span></button>
      </div>
      ${'' 
}
      </div>
    </div>
    <div class="battlefield ${ui23DarkLevel(m) ? 'bf-lantern bf-dark-' + ui23DarkLevel(m) : ''} ${battlefieldMapClass(m)} ${(()=>{ const tr = terrainOfMatch(m); return tr ? `terrain-on terrain-${tr.t ? tr.t.biome : "ash"}${Number(tr.rules.eruption) > 0 ? " volcanic" : ""}` : ""; })()} ${matchIsRainy(m) ? 'is-raining' : ''} ${suddenDeathSky(m) ? 'sudden-death' : ''} ${isWetField(m) ? 'wet-field' : ''}" id="battlefieldEl">
      ${flairLairMatch(m) ? '<div class="fl1-vignette" aria-hidden="true"></div>'   : ''}
      <i class="bf-frame" aria-hidden="true"></i>${''  }
      ${hpRibbonHTML(m, 'B', topLabel)}
      <div class="battlefield-inner" id="battlefieldInner" style="${(()=>{ const t = battlefieldTransformCSS(); return t ? `transform:${t}` : ''; })()}">
        ${reserveRowsOf(m) >= 2 ? `<div class="board-row reserve-row enemy${m.raidFull ? ' raid-rows' : m.coop ? ' coop-rows' : ''}" id="resEnemy2" data-respid="2" data-resrow="2"></div>` : ''}${reserveRowsOf(m) >= 1 ? `<div class="board-row reserve-row enemy${m.raidFull ? ' raid-rows' : m.coop ? ' coop-rows'   : ''}" id="resEnemy1" data-respid="2" data-resrow="1"></div>` : ''}
        <div class="board-row enemy" id="rowEnemy"></div>
        <div class="battlefield-divider"${isTutorial ? ` data-yard="${escapeAttr(TX('ui.tut-yard'))}"` : ''}>${bfPillsHTML(m)  }</div>
        <div class="board-row mine" id="rowMine"></div>
        ${reserveRowsOf(m) >= 1 ? `<div class="board-row reserve-row mine${m.raidFull ? ' raid-rows' : m.coop ? ' coop-rows' : ''}" id="resMine1" data-respid="1" data-resrow="1"></div>` : ''}${reserveRowsOf(m) >= 2 ? `<div class="board-row reserve-row mine${m.raidFull ? ' raid-rows' : m.coop ? ' coop-rows' : ''}" id="resMine2" data-respid="1" data-resrow="2"></div>` : ''}
      </div>
      ${hpRibbonHTML(m, 'A', bottomLabel)}
      <svg class="facing-svg" id="facingSvg" aria-hidden="true"></svg>
      ${ ''}${fieldEffectOf(m)==='frozen' && fxAtLeast('low') ? `<div class="field-snow frost-lv${frostLevelOf(m)}" aria-hidden="true">${'<i></i>'.repeat((fxAtLeast('high') ? 2 : 1) + (frostLevelOf(m) >= 2 ? 1 : 0))}</div>` : ''}
      ${fieldOverlayHTML(fieldEffectOf(m))}
    </div>
    <div class="hud">${resourcePillsHTML}${eng23BrambleActsHTML(m)  }</div>
    <div class="bottom-play-row${document.querySelector('.bottom-play-row.is-turn-played') ? ' is-turn-played' : ''}">
      ${matchCastleTileHTML(castleCharOf(m, 1), (m.resolving && m.displayHqHp && m.displayHqHp.A != null) ? m.displayHqHp.A : p1.hq.hp, p1.hq.maxHp, 'A', bottomLabel)}
      <div class="deck-widget hq-tile ${(p1.deck||[]).length ? cardBackClass('unit', 1) : 'is-empty'}" id="deckWidgetBottom" style="${deckPileStyle((p1.deck||[]).length)}">
        ${deckFaceHTML(p1)}${fieldResSideHTML(m, true)}
        ${(p1.exile.length>0||p1.echoes>0)?`<div class="removal-badge is-mine" role="button" tabindex="0" data-open-exile="1" data-can-cast="${p1.exile.some(e=> m.engine.canCastFromExile && m.engine.canCastFromExile(p1, e.defId)) ? 1 : 0}" title="Removal Zone: ${p1.exile.length} card${p1.exile.length===1?'':'s'}. Echoes: ${p1.echoes||0}.">🌫 ${p1.exile.length}${p1.echoes?` · 🕯️ ${p1.echoes}`:''}</div>`:''}
      </div>
      <div id="leaderWidgetWrap">${leaderWidgetHTML(m)}</div>
      <div class="hand-strip" id="handStrip"></div>
      <!-- 2026-10-06 (user: "the graveyard should become its own field on the right"): a card-sized
           pile at the end of your row, mirroring the Deck on the left. Drop or tap a card here to pitch it. -->
      <div class="discardzone graveyard-pile hq-tile ${holdingCard && pitchAllowedIn(m)?'is-holding':''}" id="dropDiscard" title="${escapeAttr(pitchAllowedIn(m) ? discardZoneTitle(holdingCard ? (me.hand.find(c=>c.uid===m.selectedUid)||{}).defId : null) : 'Your Graveyard: units that fall end up here.')}">${holdingCard && pitchAllowedIn(m)  
        ? `<span class="dz-ico">🗑</span><span>Discard</span><span class="dz-sub">${(()=>{ const hc = me.hand.find(c=>c.uid===m.selectedUid); return hc ? pitchYieldPreviewHTML(hc.defId) : ''; })()}</span>`
        : `<span class="dz-ico">💀</span><span>Graveyard</span><span class="dz-sub">${me.graveyard.length}</span>`}</div>
      ${!showPassOverlay && !isSandbox && !m.over ? `<!-- 2026-10-17 (user: "Pass on the right of Discard."): now after the Graveyard/Discard pile, at the row's right end.
           2026-10-17 (user: "Remove the pass button when i do post-battle analysis. since i already won."): gone once the match is
           over (won or lost), on the results and while you look over the board after; the next match renders it again.
           2026-10-16 (user: "Move the pass turn button to the same row as the deck, centered, then simplify to just "Pass". Then
           make it look more squarish - decrease the corner radius."): it sits in the deck's row, centred in the room before the
           Graveyard (on a phone, between the Deck and the Graveyard), and just says Pass. -->
      <div class="skipzone compact in-deck-row" id="skipZone" title="Pass: end your turn without playing a card"><span class="dz-ico">⏭</span>${m.resolving?'…':'Pass'}</div>` : ''}
    </div>
    ${showPassOverlay ? `
    <div class="pass-overlay">
      <div class="pass-card">
        <div class="pass-ico">🔁</div>
        <h2>Pass the device to Player ${activePid}</h2>
        <p>Player ${activePid===1?2:1}'s cards stay hidden until they hand it back. Once Player ${activePid} has the device, tap ready to see your hand.</p>
        <button class="btn primary big" id="passReadyBtn">I'm Player ${activePid} — Ready</button>
      </div>
    </div>` : isSandbox ? (m.fxLib ? '' : m.testKit ? testKitPanelHTML() : sandboxPanelHTML(m)) : `
    <div class="drop-row" id="dropRow">
      <!-- 2026-09-26, per explicit request ("Remove the <-> controls in the bottom - unneeded
           now [because] dragging and dropping directly on the field [already works]"): confirmed
           via wireBattlefieldPan's own direct-to-battlefield drop handler (ownRow's dragover/drop,
           further below in this file) that dropping a card straight onto the player's own board
           row already fully supports left/right/center placement by cursor position — the
           dedicated ◀/▶ buttons here were a genuinely redundant second way to do the same thing.
           The ONE thing they also covered that dragging doesn't — tap-to-arm-a-card-then-tap-a-
           side, the documented fallback for touch/keyboard-only play (see wireDropZones' own
           header comment) — is preserved by giving the battlefield row itself an equivalent click
           handler (see wireBattlefieldPan's ownRow 'click' listener) rather than dropped along
           with the buttons. -->
      <!-- Skip Turn: moved into the deck's row (2026-10-16, see bottom-play-row above). -->
    </div>`}
    <!-- 2026-09-25 fix (explicit report: "things are not aligned... elements should feel like
         they were meant to be full screen... not things poking at the btm. The txn log can be
         hidden away instead" — the Battle Log wasn't the "txn log" being called out, but it WAS,
         concretely, the actual thing poking off the bottom of the screen in every real match
         screenshot taken while investigating that report: a permanent, always-expanded panel of
         scrolling text below everything else a player actually interacts with each turn. Made it
         collapsed by default (battleLogOpen, a module-level flag
         elsewhere in this file) — the header is now a real button that expands it back open on
         request, same information, just not claiming permanent screen space nobody asked for. The
         underlying #battleLog div and its content are untouched either way (renderLogLine still
         appends to it exactly as before) — collapsed just means the CSS hides it, so reopening
         later shows this round's log intact rather than a wiped one. -->
    <div class="panel battle-log-panel ${battleLogOpen?'':'collapsed'}">
      <h2 class="battle-log-toggle" id="battleLogToggle" role="button" tabindex="0" style="font-size:14px; cursor:pointer; display:flex; align-items:center; justify-content:space-between; margin:0;">
        <span>Battle Log</span><button type="button" class="battle-log-x" id="battleLogClose" aria-label="Close the battle log" title="Close">✕</button><span class="battle-log-chevron">${battleLogOpen?'▾':'▸'}</span>
      </h2>
      <div class="battle-log" id="battleLog"></div>
    </div>
    ${m.over && m.winModalDismissed && !isTutorial ? `<div class="wl-reopen"><button type="button" class="btn primary" id="wlReopenBtn">🏆 Back to the results</button></div>` : ''}
    ${showWinModal ? `
    <div class="pass-overlay winloss-overlay" role="dialog" aria-modal="true">
      <div class="pass-card winloss-card ${(!isPc && (m.winner===1 || m.raidFull)) ? 'is-glory' : (!isPc && !isTutorial && m.winner===2) ? 'is-fallen' : ''} ${isTutorial ? 'is-tutorial' : ''} ${m.raidFull ? 'is-raid' + (m.winner===1 ? ' is-absolute' : '') : ''}${!isPc && isBossResults(m) ? ' is-boss' : ''  }${!isPc && isTowerResults(m) ? ' is-tower' : ''  }">
        ${isTutorial ? '' : `<div class="wl-corner">
          <button class="wl-corner-btn" id="wlBackBtn" title="Close this and look at the final board" aria-label="See the board">👀</button>
          <button class="wl-corner-btn" id="wlQuitBtn" title="${m.mode==='conquest' ? 'Back to the map' : (m.mode==='raidOnline'||m.mode==='raidOffline') ? 'Back to the raid' : 'Leave'}" aria-label="${m.mode==='conquest' ? 'Back to the map' : (m.mode==='raidOnline'||m.mode==='raidOffline') ? 'Back to the raid' : 'Leave'}">✕</button>
        </div>`}
        ${!isPc && isBossResults(m) ? bossEmbersHTML() : ''}${(!isPc && (m.winner===1 || m.raidFull)) ? '<div class="wl-rays-clip" aria-hidden="true"><div class="wl-rays"></div></div>' : (!isPc && !isTutorial && m.winner===2) ? `<div class="wl-dusk" aria-hidden="true">${Array.from({length:10}, (_, k)=> `<i style="left:${(k*29+7)%100}%; animation-delay:-${(k*0.9).toFixed(1)}s; animation-duration:${(7 + (k*1.7)%5).toFixed(1)}s"></i>`).join('')}</div>` : ''}
        ${!isPc && !isTutorial ? rewardXpBarHTML(m) : ''  }<div class="pass-ico">${m.raidFull ? (m.winner===1 ? '👑' : '⚔️') : m.winner===0?'🤝':(isPc?'🏆':(m.winner===1?'🎉':'💀'))}</div>
        <h2 class="wl-title">${m.raidFull ? (m.winner===1 ? 'Absolute Victory!' : 'Raid complete!')   : m.winner===0?'Draw!':isPc?`Player ${m.winner} Wins!`:isTutorial?tutorialWinLossTitle(m):(m.winner===1?winTitle(m):lossTitle(m))}</h2>
        ${gloryBadgesHTML(m)}${!isPc && isTowerResults(m) ? towerAscentHTML(m) : ''}${lossRankHeadlineHTML(m)}${rankLessonHTML(m)}
        ${isTutorial?tutorialWinLossSubtitleHTML(m):''}
        ${storyResultsHTML(m)  }
        ${m.endReason ? `<p class="winloss-reason">${({surrender:`🏳️ ${escapeHtml(m.opponentName || (m.conquestNode && m.conquestNode.name) || 'The enemy')} surrendered — out of moves.`, drawOffer:'🤝 You accepted the draw offer.', forfeit:'🏳️ You forfeited.', stalled:'Nobody had anything left to play and the board stopped changing.', cap:`Turn ${DRAW_ROUND_CAP} reached — the match is a draw.`, raidTime: m.coop ? `⏳ ${escapeHtml(TX('ui.ar3-floor-time'))}` : `⏳ Turn ${m.raidRoundCap}: the ${escapeHtml(m.opponentName||'boss')} sinks back into the deep.`})[m.endReason]||''}</p>` : ''}
        ${matchStatsHTML(m)}
        ${m.raidersTook ? raidersTookHTML(m) : ''  }
        ${m.proFight ? `<p class="wl-pro-note">🏆 ${escapeHtml(TX('ui.pro-result', {key: m.proFight}))}</p>` : m.refDeck ? `<p class="wl-pro-note">🎯 ${escapeHtml(TX('ui.pref-result', {name: m.refDeck.label || ''}))}</p>` : ''  }${m.towerRefunded ? `<p class="wl-raiders wl-tower-refund">${escapeHtml(TX('results.tower-refunded', {n: m.towerRefunded}))}</p>` : ''}${m.towerReplay && m.winner===1 ? `<p class="wl-tower-replay">${escapeHtml(TX('results.tower-replay'))}</p>` : ''  }
        ${m.dungeonOutcome && m.dungeonOutcome.lost ? `<p class="wl-raiders wl-dkey-lost">${TX('results.dungeon-climb-resets', {floor: m.dungeonOutcome.floor, best: m.dungeonOutcome.best})  }</p>` : ''  }
        ${m.mode==='rogue' ? expResultRunHTML(m)   : (!isPc && !isTutorial && m.winner===2) ? lossTipHTML(m) + defeatQuoteHTML(m) : ''}
        <div class="winloss-actions">
          ${nextBattleButtonHTML(m)}
          <button class="btn ${(m.nextBattle || m.openedMap) && m.winner===1 && !isTutorial ? '' : 'primary'} big" id="wlPrimaryBtn" ${playAgainEnergyAttrs(m)}>${isTutorial?(m.winner===1?((m.tutorialStage||1)>=2 ? 'Claim Rewards' : (m.tutorialReplay || m.adminTest) ? 'Part 2 ▶' : loadTutorialDone() ? 'Back to the map' : 'Claim Rewards'):'Try Again'):m.mode==='rogue'?escapeHtml(TX('ui.ui27-continue'))  :isDungeon?(m.dungeonRunComplete?'Claim Rewards':(m.dungeonRunFailed?'Return to Arena':'Next Fight')):((!isPc && m.winner===2)?'↻ Try again':'↻ Play again') + (m.mode==='pvp' ? ' <small class="wl-cost wl-ticket" title="Costs one PvP ticket">−1 🎟️</small>' : m.mode==='conquest' && m.winner!==1 && m.conquestNode && freeRetry(m.conquestNode.mapId, {key: m.conquestNode.nodeId}) ? ' <small class="wl-cost">Free</small>'   : '')}</button>
          ${m.mode==='conquest' && !isTutorial && !(m.openedMap && m.winner===1)   ? `<button class="btn ghost" id="uxgMapBtn">${escapeHtml(_t('Back to the map'))}</button>`   : ''}
          ${isTutorial && m.winner===1 && (m.tutorialStage||1) < 2 && (m.tutorialReplay || m.adminTest) ? `<button class="btn big" id="wlTutMapBtn" title="Back to the map (your rewards are kept)">🗺️ Back to the map</button>` : ''}
          ${isTutorial && m.winner!==1 && !m.adminTest ? `<div class="winloss-secondary"><button class="btn ghost" id="wlSkipTutBtn" title="Finish the tutorial now with the starter deck">Skip the tutorial</button></div>` : ''}

        </div>
      </div>
    </div>` : ''}
  `;
  root.classList.remove('testkit-mode');
  if(m.testKit) testKitArrangeLayout(root, tkKeep);
  root.classList.remove('fxlib-mode'); if(m.fxLib) fxlArrangeLayout(root);
  const quitBtn = document.getElementById('quitMatchBtn'); if(quitBtn) quitBtn.addEventListener('click', isAsync ? saveAndExitAsyncMatch : (isTutorial ? quitTutorialToHome : (RESUMABLE_MODES.has(m.mode) && !m.over ? leaveMatchResumable : endMatch)));
  const forfeitBtn = document.getElementById('forfeitMatchBtn'); if(forfeitBtn) forfeitBtn.addEventListener('click', forfeitMatch);
  { const aw = document.getElementById('adminWinBtn'); if(aw) aw.addEventListener('click', adminAutoWin); }
  { const eb = document.getElementById('adminEditModeBtn'); if(eb) eb.addEventListener('click', ()=>{ const m2 = matchState; if(!m2) return; m2._editMode = !m2._editMode;
      eb.classList.toggle('is-on', m2._editMode); eb.setAttribute('aria-checked', String(m2._editMode)); document.body.classList.toggle('bw-battle-edit', m2._editMode);
      showToast(m2._editMode ? TX('ui.ui3-edit-mode-on') : TX('ui.ui3-edit-mode-off'), 'ok'); }); }
  document.body.classList.toggle('bw-battle-edit', !!(m._editMode && adminModeEnabled));
  if(showWinModal) lockResultButtonsUntilRecorded(m);
  { const ap = document.getElementById('autoplayBtn'); if(ap) ap.addEventListener('click', ()=>{ const m2 = matchState; if(!m2) return; m2.autoplay = !m2.autoplay;
      ap.classList.toggle('is-on', m2.autoplay); ap.setAttribute('aria-pressed', String(m2.autoplay)); ap.innerHTML = autoplayBtnInner(m2.autoplay); ap.setAttribute('aria-label', m2.autoplay ? 'Auto-play on' : 'Auto-play'); fitTopRowControls(); if(m2.autoplay) autoplayStep(); }); }
  wireLeaderWidget();
  fitTopRowControls();
  try{ castleShieldSync('A'); castleShieldSync('B'); }catch(e){}
  try{ syncNightVeil(m); }catch(e){}
  try{ syncSceneFx(document.getElementById('battlefieldEl')); }catch(e){}
  try{ syncSlotInk(document.getElementById('battlefieldEl')); }catch(e){}
  try{ syncDarkVeil(m); }catch(e){}
  wireHudChrome();
  const myDeckWidget = document.getElementById(activePid===2 ? 'deckWidgetTop' : 'deckWidgetBottom');
  if(myDeckWidget){
    myDeckWidget.classList.add('is-clickable'); myDeckWidget.setAttribute('role','button'); myDeckWidget.tabIndex = 0;
    myDeckWidget.setAttribute('aria-label', 'Your deck: see the cards left');
    myDeckWidget.onclick = ()=> openMatchDeckView(activePid);
    myDeckWidget.onkeydown = e=>{ if(e.key==='Enter' || e.key===' '){ e.preventDefault(); openMatchDeckView(activePid); } };
  }
  (function wireDeckHoverReveal(){
    const mine = activePid;
    const widgets = [
      { el: document.getElementById('deckWidgetTop'), pid: 2, player: p2, label: topLabel },
      { el: document.getElementById('deckWidgetBottom'), pid: 1, player: p1, label: bottomLabel },
    ];
    widgets.forEach(w=>{
      if(!w.el) return;
      const res = ()=>{ const pl = w.player, pills = sideResourcePillsHTML(m, pl, false);
        return `<div class="ctt-kind">✋ ${pl.hand.length} in hand</div>` + (pills ? `<div class="ctt-kind pl2-tip-res">${pills.replace(/ id="[^"]*"/g, '')}</div>` : `<div class="ctt-kind">🪵 0</div>`); };
      const countLine = ()=> `<div class="ctt-title">${escapeHtml(w.label)} Deck</div><div class="ctt-kind">🃏 ${w.player.deck.length}/${deckTotals[w.pid]} cards left</div>` + (w.pid !== mine ? res() : '');
      const isMine = w.pid===mine;
      const tier1 = isMine ? ()=> countLine() + `<div class="dht-hint">Hold Shift for the breakdown</div>` : countLine;
      const tier2 = isMine ? ()=> countLine() + deckBreakdownHTML(w.player.deck, defs) : countLine;
      attachTieredHoverReveal(w.el, tier1, tier2);
    });
  })();
  const ffBtn = document.getElementById('ffBtn');
  if(ffBtn){
    const steps = speedSteps();
    if(!m._speedInit){ m._speedInit = true; const keep = keptSpeed(); if(keep && m.speedMult === 1){ const k2 = speedFallback(keep, steps); m.speedMult = k2;   } try{ speedUnlockBanner(m, ffBtn); }catch(e){}   }
    ffBtn.innerHTML = ffBtnLabel(m.speedMult); ffBtn.title = steps.length > 1 ? ffBtnTitle(m.speedMult) : TX('ui.fh1-speed-when');
    if(steps.length < 2) ffBtn.setAttribute('aria-disabled', 'true');
    const stepSpeed = dir=>{
      const st = speedSteps(); if(st.length < 2){ try{ denyShake(ffBtn); }catch(e){} battleToast(TX('ui.fh1-speed-when'), 'info', 'speed'); return; }
      const idx = st.indexOf(m.speedMult);
      m.speedMult = st[((idx<0?0:idx) + dir + st.length) % st.length];
      ffBtn.innerHTML = ffBtnLabel(m.speedMult);
      ffBtn.title = ffBtnTitle(m.speedMult); syncFightTimeScale(m);
      if(speedKeeps()) try{ localStorage.setItem(SPEED_KEEP_KEY, String(m.speedMult)); }catch(e){}
    };
    let lpTimer = 0, lpFired = false;
    ffBtn.addEventListener('click', e=>{ if(lpFired){ lpFired = false; return; } stepSpeed(e.shiftKey ? -1 : 1); });
    ffBtn.addEventListener('pointerdown', e=>{ if(e.pointerType === 'mouse') return; clearTimeout(lpTimer); lpFired = false;
      lpTimer = setTimeout(()=>{ lpFired = true; stepSpeed(-1); try{ navigator.vibrate && navigator.vibrate(12); }catch(_){} }, 500); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev=> ffBtn.addEventListener(ev, ()=> clearTimeout(lpTimer)));
    ffBtn.addEventListener('contextmenu', e=> e.preventDefault());
  }
  const fsBtn = document.getElementById('fsBtn');
  if(fsBtn) fsBtn.addEventListener('click', ()=>{
    if(document.fullscreenElement){ document.exitFullscreen(); }
    else if(document.documentElement.requestFullscreen){ document.documentElement.requestFullscreen().catch(()=>{}); }
    else { document.documentElement.classList.toggle('is-fs'); centreFieldInFs(); }
  });
  const passBtn = document.getElementById('passReadyBtn');
  if(passBtn) passBtn.addEventListener('click', ()=>{ m.awaitingPass = false; renderMatchUI(); });
  { const wlReopen = document.getElementById('wlReopenBtn'); if(wlReopen) wlReopen.addEventListener('click', ()=>{ m.winModalDismissed = false; renderMatchUI(); }); }
  if(showWinModal){
    try{ syncRewardXpBar(); }catch(e){}
    try{ window.hideCardPop && window.hideCardPop(); }catch(e){}
    if(!m.winCelebrated){
      m.winCelebrated = true;
      const worthCelebrating = m.winner!==0 && (isPc || m.winner===1);
      try{ fxHook('resultsShown', document.querySelector('.winloss-card'), m); }catch(e){}
      if(worthCelebrating && window.starFallVfx) starFallVfx.celebrate(null, 5);
      if(!isPc && m.winner!==0){ const bank = m.winner===1 ? 'castleOnWin' : 'castleOnLoss'; requestAnimationFrame(()=> requestAnimationFrame(()=>{ if(matchState === m && !document.querySelector('.winloss-overlay')  ) maybeSpeakHQ('A', bank, {force:true}); })); }
    }
    const skipTut = document.getElementById('wlSkipTutBtn');
    if(skipTut) skipTut.addEventListener('click', ()=>{
      const pick = m.tutorialFaction || loadFactionChoice() || 'both', part2 = (m.tutorialStage||1) >= 2;
      endMatch();
      if(part2 && !loadTutorial2Done()){ saveTutorial2Done(); }
      const firstTime = claimTutorialWin(pick);
      conquestSelectedMap = 'm1'; conquestSelectedNodeKey = null; playSubTab = 'conquest';
      switchTab('play');
      if(firstTime) showToast(TX('toast.tutorial-skipped-your-starter-deck-is'), 'ok');
    });
    { const tb = document.getElementById('wlTutMapBtn'); if(tb) tb.addEventListener('click', ()=>{ const pick = m.tutorialFaction || loadFactionChoice() || 'both', first = !loadTutorialDone() && !m.adminTest && !m.tutorialReplay;
      endMatch(); if(first){ try{ claimTutorialWin(pick); }catch(e){} }
      conquestSelectedMap = loadTutorial2Done() ? 'm1' : 'mtut'; conquestSelectedNodeKey = null; playSubTab = 'conquest'; switchTab('play'); if(!loadTutorial2Done()) try{ guideToTutorial2(); }catch(e){} }); }
    document.getElementById('wlPrimaryBtn').addEventListener('click', ()=>{
      const mode=m.mode;
      if(mode==='tutorial' && m.winner===1) fxHook('claimBurst', document.getElementById('wlPrimaryBtn'));
      if(mode==='tutorial'){
        const won = m.winner===1;
        const stage = m.tutorialStage || 1;
        const pick = m.tutorialFaction || loadFactionChoice() || 'both';
        const replay = !!m.tutorialReplay, adminTest = !!m.adminTest;
        endMatch();
        if(!won){ beginTutorialStage(stage, {replay, adminTest}); return; }
        const toMap = (msg)=>{ conquestSelectedMap = 'm1'; conquestSelectedNodeKey = null; playSubTab = 'conquest'; switchTab('play'); if(msg) showToast(msg, 'ok'); };
        if(stage === 1){
          if(adminTest){ beginTutorialStage(2, {replay, adminTest}); return; }
          if(replay){ toMap(); return; }
          if(!loadTutorialDone()){ claimTutorialWin(pick); toMap(); popTutorialRewardStep(()=> openStarterDeckStep(pick, ()=>{ guideToTutorial2(); })); }
          else if(replay && loadTutorial2Done()) beginTutorialStage(2, {replay});
          else { toMap(); if(!loadTutorial2Done()) guideToTutorial2(); }
          return;
        }
        const first = !loadTutorial2Done() && !adminTest;
        if(first) saveTutorial2Done();
        const after = ()=>{
          if(first && pick === 'both'){ try{ const bonus = (tutorialCfg && tutorialCfg.bothBonus) || STARTER_CFG_DEFAULT.bothBonus, b = getCardDefs()[bonus];
            if(b){ unlockCardForPlayer(b.id, 'tutorialBonus'); setTimeout(()=> showToast(TX('toast.for-choosing-both-joins-your-collection', {name: b.name}), 'ok'), 2600); }
            setTimeout(()=>{ try{ playDialogue('both_peace'); }catch(e){} }, 4200); }catch(e){} }
          if(first){ let tw = 0; const twGo = ()=>{ try{ if(++tw < 60 && (storyWindowUp() || mapTitleHold() || window.__pl2MapReturnBusy)) return setTimeout(twGo, 400); playDialogue('training_wheels_off', {stage:true, once:true}); }catch(e){} }; setDialogueFlag('tw:pending', true); setTimeout(twGo, 900); }
        };
        const onToMap = ()=>{ toMap(null); after(); };
        if(first) popTutorialRewardStep(()=> openDeckTopUpStep(tutorialRewards2(pick, true  ), onToMap), onToMap); else onToMap();
        return;
      }
      if(mode==='rogue'){ expView = 'play'; playSubTab = 'expedition'; endMatch(); return; }
      if(mode==='dungeon'){
        const continueRun = !m.dungeonRunComplete && !m.dungeonRunFailed;
        endMatch();
        if(continueRun) startDungeonFight();
        return;
      }
      if(mode==='conquest' && m.proFight){ const key = m.proFight; endMatch(); startProFight(key); return; }
      if(mode==='conquest' && m.conquestNode){ const cn = m.conquestNode, bm = m.battleMode; endMatch(); holdPacksForReplay(); if(!startConquestMatch(cn.mapId, cn.nodeId, bm ? {battleMode: bm} : undefined)) packHoldForReplay = 0; return; }
      if(mode==='raidOffline'){ const again = raidReplayPart(m); playSubTab = 'raid'; endMatch(); if(again){ holdPacksForReplay(); again(); } return; }
      endMatch(); holdPacksForReplay(); if(mode==='sandbox') startSandboxMatch(); else startMatch(mode);
    });
    const wlBackBtn = document.getElementById('wlBackBtn'); if(wlBackBtn) wlBackBtn.addEventListener('click', ()=>{ m.winModalDismissed = true; renderMatchUI(); });
    const wlNext = document.getElementById('wlNextBattleBtn');
    if(wlNext) wlNext.addEventListener('click', ()=>{
      const nb = m.nextBattle; if(!nb) return;
      if(m.mode==='tutorial'){
        const firstTime = claimTutorialWin(m.tutorialFaction || loadFactionChoice() || 'both');
        if(firstTime){ endMatch(); leavesRevealToMap(); return; }
      }
      endMatch(); holdPacksForReplay();
      conquestSelectedMap = nb.mapId; playSubTab = 'conquest';
      if(!startConquestMatch(nb.mapId, nb.key, {stage:true})){ packHoldForReplay = 0; conquestSelectedNodeKey = nb.key; switchTab('play'); }
    });
    ['uxgMapBtn', 'wlNextMapBtn'].forEach(id=>{ const mb = document.getElementById(id); if(mb) mb.addEventListener('click', ()=>{ const q = document.getElementById('wlQuitBtn'); if(q) q.click(); }); });
    const wlQuitBtn = document.getElementById('wlQuitBtn'); if(wlQuitBtn) wlQuitBtn.addEventListener('click', ()=>{
      const won = m.mode === 'conquest' && m.winner === 1 && m.fightFirstClear && m.conquestNode && !m.adminTest ? m.conquestNode : null;
      endMatch();
      if(won && conquestSelectedNodeKey === won.nodeId && conquestSelectedMap === won.mapId){ conquestSelectedNodeKey = null; try{ if(currentTab === 'play' && playSubTab === 'conquest') renderConquestSubTab(document.getElementById('playSubBody')); }catch(e){} }
    });
    const wlRework = document.getElementById('wlReworkDeckBtn'); if(wlRework) wlRework.addEventListener('click', ()=>{ endMatch(); fix8AutoCamp();   deckOpenBuilderOnce = true; deckShowList = false; deckEditingId = null; switchTab('deck'); });
    const wlToDeck = document.getElementById('wlToDeckBtn'); if(wlToDeck) wlToDeck.addEventListener('click', ()=>{ endMatch(); deckOpenBuilderOnce = true; deckShowList = false; deckEditingId = null; switchTab('deck'); showToast(TX('toast.your-new-cards-are-in-the'), 'ok'); });
    if(hasGsap()){
      const overlayEl = document.querySelector('.winloss-overlay');
      const cardEl = document.querySelector('.winloss-card');
      const icoEl = document.querySelector('.winloss-card .pass-ico');
      if(overlayEl && cardEl && overlayEl.animate){
        overlayEl.animate([{opacity:0}, {opacity:1}], {duration:280, easing:'cubic-bezier(.25,.46,.45,.94)', fill:'backwards'});
        cardEl.animate([{opacity:0, transform:'translateY(26px) rotate(-3deg) scale(.55)'}, {opacity:1, transform:'none'}], {duration:620, delay:50, easing:'cubic-bezier(.34,1.56,.64,1)', fill:'backwards'});
        if(icoEl) icoEl.animate([{transform:'rotate(-20deg) scale(0)'}, {transform:'none'}], {duration:500, delay:320, easing:'cubic-bezier(.34,1.9,.64,1)', fill:'backwards'});
      }
      wireWinLossRewardAnim();
    }
  }
  if(keepLog){ const fresh = document.getElementById('battleLog'); if(fresh && fresh !== keptLog){ try{ fresh.replaceWith(keptLog); }catch(e){} } }
  keptRows.forEach(old=>{ const fresh = document.getElementById(old.id); if(fresh && fresh !== old){ try{ fresh.replaceWith(old); }catch(e){} } });
  { const inn = keptFx.length && document.getElementById('battlefieldInner'); if(inn) keptFx.forEach(h=> inn.appendChild(h)); }
  if(m.over) battleNoticeClear(); else if(BN.cur) bnHost();
  renderBoard();
  BOARD_ROW_IDS.forEach(id=>{ const el = document.getElementById(id); if(el) el.__bwMatch = m; });
  syncWindField(m);
  try{ fxHook('matchUI', m); }catch(e){} try{ rainSync(m); }catch(e){}
  try{ syncTideScene(m); }catch(e){}
  if(!showPassOverlay) renderHand();
  wireDropZones();
  if(isSandbox && m.testKit){ if(!tkKeep.panel) wireTestKitPanel(); else testKitRestoreFocus(tkKeep); } else if(isSandbox && !m.fxLib) wireSandboxPanel();
  updateControlsDisabled();
  if(!keepLog){ const pin0 = battleLogPinned; ui32LastFieldKey = null; m.log.forEach(renderLogLine); battleLogPinned = pin0; const lg0 = document.getElementById('battleLog'); if(lg0) lg0.__bwMatch = m; }
  try{ if(!m._logPinInit){ m._logPinInit = true; battleLogPinned = true; } wireBattleLogScroll(); const lg = document.getElementById('battleLog'); if(lg){ if(battleLogPinned) pinBattleLog(lg); else lg.scrollTop = battleLogScrollTop; } }catch(e){}
  if(!showPassOverlay && !isSandbox) maybeAutoSkip();
  try{ [['A', m.players[1]], ['B', m.players[2]]].forEach(([s, p])=>{ const t = hqTileEl(s); if(!t || !p || !p.hq) return;
    const hp = (m.resolving && m.displayHqHp && m.displayHqHp[s] != null) ? m.displayHqHp[s] : p.hq.hp; if(crackStage(hp, p.hq.maxHp) > 0) pfxCastleCracks(t, hp, p.hq.maxHp, false); }); }catch(e){}
  setTimeout(maybeShowCoachTip, 600); setTimeout(maybeShowCoachTip, 2200); setTimeout(maybeShowCoachTip, 4500);
  try{ ui14PostBattleEditBtns(m); }catch(e){}
  try{ ui14SyncFumes(m); }catch(e){}
  try{ storyBaronBark(m); }catch(e){}
  try{ av1CineOmenSync(m); }catch(e){}
}
function syncTurnPlayedDim(m){
  try{ const el = document.querySelector('.bottom-play-row'); if(!el) return;
    const pid = m && m.players ? viewerHandPid(m) : null, me = pid != null && !m.over ? m.players[pid] : null;
    const want = !!(me && ((me.playedThisTurn && !bloom2TinyLeft(m, me))   || m.resolving || m._committing));
    if(el.classList.contains('is-turn-played') !== want){ void el.offsetWidth; el.classList.toggle('is-turn-played', want); } }catch(e){}
}
function mb2IsPhone(){ try{ return !!(window.matchMedia && matchMedia('(max-width:560px)').matches); }catch(e){ return false; } }
function fogCompute(m, p1Rows, p2Rows, defs, slotView){
  const prevOn = !!m._fog; m._fog = null;
  if(!slotView || !fogOn(m)){ if(prevOn || m._fogWas){ m._fogWas = null; m._fogClear = {}; m._fogEnter = {}; } return; }
  const me = localPid(m), foe = me === 1 ? 2 : 1;
  const rowsOf = pid=> pid === 1 ? p1Rows : p2Rows;
  const flat = rows=> [...rows.left, ...rows.center, ...rows.right].filter(c=> c && Number.isInteger(c.slot)).map(c=> ({uid:c.uid, slot:c.slot, defId:c.defId, hp:c.hp, cageOf:c.cageOf}));
  const mine = flat(rowsOf(me)), foes = flat(rowsOf(foe)).filter(f=> !f.cageOf);
  let openSlots = []; try{ if(m.engine && m.engine.legalSlots) openSlots = m.engine.legalSlots(m.players[me]) || []; }catch(e){}
  if(!m._fogSeen) m._fogSeen = new Set();
  const view = fogOfWarView(mine, foes, defs, m._fogSeen, {openSlots});
  const was = m._fogWas || new Map(), now = performance.now(); if(!m._fogClear) m._fogClear = {}; if(!m._fogEnter) m._fogEnter = {};
  foes.forEach(f=>{ const was_ = was.get(f.uid), is_ = view.fogged.has(f.uid);
    if(was_ === true && !is_) m._fogClear[f.uid] = now; if(was_ === false && is_) m._fogEnter[f.uid] = now; was.set(f.uid, is_); });
  m._fogWas = was;
  const peekOn = !!((matchFieldRules(m) || {}).fogPeek);
  const slotOf = new Map(foes.map(f=> [f.uid, f.slot]));
  m._fog = {fogged: view.fogged, reach: view.reach, seen: m._fogSeen, me, foe, peekOn, slotOf,
    key: '|F' + [...view.fogged].sort().join(',') + (peekOn ? 'p' : '')};
}
function ui11ShieldSet(chip, n){ chip.dataset.shield = String(n); const b = chip.querySelector('.shield-n'); if(b) b.textContent = String(n); chip.classList.toggle('is-one', n === 1); chip.title = chip.title.replace(/\d+/, String(n)); }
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
function leaderMarkHTML(c, d, pid){ if(!boardIsLeader(c)) return '';
  const tip = TX('ui.ui16-vs-leader');
  return `<span class="leader-mark" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">👑</span>`; }
function pl1HandPreviewSoon(){ if(pl1HandPreviewSoon._t) return; pl1HandPreviewSoon._t = setTimeout(()=>{ pl1HandPreviewSoon._t = null;
  try{ const m = matchState; if(!m || m.over) return; const me = m.players[viewerHandPid(m)], strip = document.getElementById('handStrip'); if(!me || !strip) return;
    const defs = getCardDefs();
    strip.querySelectorAll('[data-handuid].has-sim').forEach(el=>{ const hc = me.hand.find(h=> h.uid === Number(el.getAttribute('data-handuid'))); const d = hc && defs[hc.defId]; if(!d) return;
      [['.atk', Math.max(0, (d.attack|0) - (hc.consterned|0))], ['.hp', Math.max(1, (d.health|0) - (hc.consterned|0))]].forEach(([sel, v])=>{ const sp = el.querySelector('.stats ' + sel), n = sp && sp.querySelector('.sim-stat'); if(n){ n.replaceWith(document.createTextNode(String(v))); sp.removeAttribute('title'); } });
      el.classList.remove('has-sim'); });
    applyHandPreviewStats(m, me, strip); }catch(e){} }, 0); }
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
function positionResourceTipAbove(targetEl, cx, cy){
  const tip = document.getElementById('graveyardDragTip');
  if(!tip) return;
  if(cx!=null && cy!=null){
    tip.hidden = true;
    const z = document.getElementById('dropDiscard'); if(z) z.classList.add('pitch-hot');
    return;
  }
  if(!targetEl) return;
  const r = targetEl.getBoundingClientRect();
  tip.style.left = (r.left + r.width/2) + 'px';
  tip.style.top = (r.top - 6) + 'px';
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
function autoplayAllowed(m){
  if(m && m.mode === 'raidOffline' && m.raidFull && m.raidDef && !m.testKit) return !!(adminModeEnabled || raidAutoOpen(m.raidDef));
  if(m && m.mode === 'pvp' && !m.testKit) return !!(adminModeEnabled || mapsPassed() >= FIX3_PVP_AUTO_MAP);
  if(m && m.mode === 'coop' && m.coop) return true;
  if(m && m.mode === 'rogue' && m.rogue && m.rogue.v4) return true;
  if(!m || m.mode !== 'conquest' || !m.conquestNode || m.testKit) return false;
  if(adminModeEnabled) return true;
  return nodeBestRankS(m.conquestNode.mapId, m.conquestNode.nodeId) && autoTier('auto');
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
async function dbgGzip(s){ const buf = await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer(), b = new Uint8Array(buf); let t = '';
  for(let i = 0; i < b.length; i += 0x8000) t += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(t); }
function renderFieldResources(m){
  try{ updateEnemyHandCount(m); }catch(e){}
  const a = document.getElementById('fieldResMine'), b = document.getElementById('fieldResEnemy');
  if(!a || !b){ const bf = document.getElementById('battlefieldEl'); if(bf){ bf.insertAdjacentHTML('beforeend', fieldResourcesHTML(m)); } return; }
  const tmp = document.createElement('div'); tmp.innerHTML = fieldResourcesHTML(m);
  a.innerHTML = tmp.children[0].innerHTML; b.innerHTML = tmp.children[1].innerHTML;
}
function liveSwarmBonus(c){ try{ const m = matchState; if(!(m && m.engine && c)) return 0;
  if(m.replayRows && m.replayCards && m.engine.swarmBonusFromAllies){ const u = c.uid, rc0 = m.replayCards[u], defId = c.defId || (rc0 && rc0.defId);
    for(const pid of [1,2]){ const rr = m.replayRows[pid]; if(!rr) continue; const uids = [...(rr.left||[]), ...(rr.center||[]), ...(rr.right||[])];
      if(!uids.some(x=> String(x) === String(u))) continue;
      const allies = uids.filter(x=> String(x) !== String(u)).map(x=>{ const rc = m.replayCards[x] || currentCardByUid(x); return rc && rc.hp > 0 ? {uid:x, defId: rc.defId, cageOf: rc.cageOf} : null; }).filter(a=> a && a.defId);
      return defId ? m.engine.swarmBonusFromAllies({uid:u, defId, hp:1}, allies) : 0; } }
  return m.engine.swarmBonusOf ? m.engine.swarmBonusOf(m.players, c) : 0; }catch(e){ return 0; } }
function hpLabelHTML(c, n, held){ const own = ownDefOf(getCardDefs()[c.defId] || {}).health; return '<i class="sg">❤</i>' + hpStatHTML(n, (c.hp||0) + (held||0), c.maxHp != null ? c.maxHp : own, own != null ? own : c.maxHp); }
function updateCardHpDisplay(uid){
  try{ const c0 = currentCardByUid(uid), e0 = boardCardEl(uid); if(c0 && e0) e0.classList.toggle('pl1-lethal', pl1PoisonLethal(c0)); }catch(e){}
  const c = currentCardByUid(uid); if(!c) return;
  const el = boardCardEl(uid); if(!el) return;
  const hpSpan = el.querySelector('.stats .hp');
  const smackHeld = (matchState && matchState._smackHeld && matchState._smackHeld[String(uid)]) || 0;
  if(hpSpan) pl2SetStat(hpSpan, hpLabelHTML(c, ui23HeartOf(c, smackHeld), smackHeld));
  el.classList.toggle('is-low-hp', isLowHp(c));
  el.classList.toggle('is-desperado', vfxgDesperado(c) && !el.classList.contains('is-fogged'));
  el.classList.toggle('has-shield', vis3ShieldAmount(c) > 0);
}
function fxShown(e){ try{ Object.defineProperty(e, 'offsetParent', {value: document.body, configurable: true}); }catch(err){} return e; }
function captureBoardCardRects(){
  const out = new Map();
  document.querySelectorAll('#rowMine .board-card[data-uid], #rowEnemy .board-card[data-uid]').forEach(el=>{
    if(el.matches('.falling, .burning, .bleeding, .is-entering')) return;
    const r = el.getBoundingClientRect(); if(r.width > 4) out.set(String(el.getAttribute('data-uid')), {left:r.left, top:r.top, width:r.width, height:r.height});
  });
  out.at = performance.now();
  return out;
}
function glideBoardCardFrom(el, from, toRect){
  if(!el || !from || !el.isConnected || !hasGsap() || gsap.isTweening(el) || el.classList.contains('is-entering')) return;
  const to = toRect || el.getBoundingClientRect(); if(!to.width) return;
  let dx = (from.left + from.width/2) - (to.left + to.width/2), dy = (from.top + from.height/2) - (to.top + to.height/2);
  const s = from.width / to.width;
  if(Math.abs(dx) < 3 && Math.abs(dy) < 3 && Math.abs(s - 1) < 0.02) return;
  if(Math.abs(dx) > Math.max(240, to.width*4) || Math.abs(dy) > to.height*1.5) return;
  const sc = (el.closest && el.closest('#battlefieldInner') && typeof battlefieldScale === 'number' && battlefieldScale > 0) ? bfEffScale() : 1;
  dx /= sc; dy /= sc;
  const d = Math.min(.34, .16 + Math.hypot(dx, dy)/2000 + Math.abs(s - 1)*.4);
  gsap.fromTo(el, {x:dx, y:dy, scale:Math.max(.6, Math.min(1.6, s))}, {x:0, y:0, scale:1, duration:layoutSec(sharpBoard() ? Math.min(.22, d) : d)  , ease:'power2.out', clearProps:'transform,translate,rotate,scale'});
}
function sleep(ms){ return new Promise(r=>setTimeout(r, typeof matchState !== 'undefined' && matchState && matchState.finishing ? 0 : ms)); }
function fieldOverlayHTML(id){
  if(!id || id==='frozen' || !fxAtLeast('low')) return '';
  if(id==='fog') return `<div class="field-fx field-fog" aria-hidden="true"><span></span><span></span><span></span></div>`;
  if(id==='heatwave') return `<div class="field-fx field-heat" aria-hidden="true"><b>${fxAtLeast('high') ? '<i></i><i></i>' : '<i></i>'}</b></div>`;
  if(id==='moon') return `<div class="field-fx field-moon" aria-hidden="true"><span class="fm-moon">🌕</span></div>`;
  return '';
}
function skyStepApply(sky, cls, elapsed){
  const d = SKY_STEP_MS + 'ms steps(24)';
  sky.style.transition = `background-color ${d}, box-shadow ${d}`; sky.style.transitionDelay = elapsed > 0 ? `-${Math.round(elapsed)}ms` : '0ms';
  sky.className = cls;
  setTimeout(()=>{ if(sky.className === cls){ sky.style.transition = ''; sky.style.transitionDelay = ''; } if(skyStepEase && skyStepEase.to === cls && performance.now() - skyStepEase.t0 >= SKY_STEP_MS) skyStepEase = null; }, Math.max(0, SKY_STEP_MS - (elapsed||0)) + 120);
}
function quickLiveFx(e, c){ if(!c || typeof quickNowOf !== 'function') return e; const q = quickNowOf(c, e); return q === !!e.quick ? e : Object.assign({}, e, {quick: q}); }
function mistHidesMoon(m){ try{ return !!(m && matchHasMoonCards(m)); }catch(e){ return false; } }
function frostLevelOf(m){
  try{ const node = m && m.conquestNode && findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId).node; const w = Number(node && node.rules && node.rules.frostWait) || 1; return Math.max(1, Math.min(3, w)); }catch(e){ return 1; }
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
function triggerLessonTip(m){
  if(!m || m.over || m.mode === 'tutorial' || m.mode === 'sandbox' || m.adminTest || m.fxLib) return null;
  const next = TRIGGER_LESSON.find(t=> !coachSeen.has(t.id)); if(!next) return null;
  return triggerLessonChip(m) ? next : null;
}
function battleEditCardId(el){
  const defs = getCardDefs(); let id = el && el.getAttribute('data-defid'); if(!id) return null;
  if(!defs[id]){ const ov = (typeof matchDefsOverlay !== 'undefined' && matchDefsOverlay && matchDefsOverlay[id]) || null; id = (ov && ov.derivedFrom) || String(id).split('~')[0]; }
  return defs[id] ? id : null;
}
function loadAvatar(){ try{ const a = JSON.parse(localStorage.getItem(AVATAR_KEY)||'null'); if(a && a.character) return Object.assign(defaultAvatar(), a); }catch(e){} return defaultAvatar(); }
function avatarTitleLabel(av){ return (AVATAR_TITLES.find(t=>t.id===av.title) || AVATAR_TITLES[0]).label; }
function p3FxOpts(){ return {level: fxAtLeast('med') ? '' : 'low', speed: (matchState && matchState.speedMult) || 1}; }
function p3Landed(el){
  if(!el || !fxAtLeast('low') || reducedMotion()) return;
  const t = el.querySelector('.card-tile.p3-skin'); if(t){ t.classList.remove('p3-pulse'); void t.offsetWidth; t.classList.add('p3-pulse'); setTimeout(()=> t.classList.remove('p3-pulse'), 400); }
  const a = (p3SideLook(el) || {}).arrival; if(a && window.FX && FX.V && FX.V.cardArrival) FX.V.cardArrival(el, p3Slug(a), p3FxOpts()); }
function p3Farewell(el){
  const f = el && fxAtLeast('low') && !reducedMotion() ? (p3SideLook(el) || {}).farewell : null; if(!f || !window.FX || !FX.V || !FX.V.cardFarewell) return -1;
  const c = FX.V.centre(el.querySelector('.card-tile') || el); if(!c.w) return -1;
  const now = performance.now(), at = Math.max(now, p3FarewellAt), wait = Math.round(at - now); p3FarewellAt = at + 500;
  FX.V.later(()=> FX.V.cardFarewell(c, p3Slug(f), p3FxOpts()), wait); return wait; }
function victoryParade(rowId, upOverride){
  if(!fxAtLeast('low') || reducedMotion()) return 0;
  const row = typeof rowId === 'string' ? document.getElementById(rowId) : rowId; if(!row) return 0;
  const cards = [...row.querySelectorAll(':scope .board-card')].filter(c=> c.querySelector('.card-tile') && !c.classList.contains('falling') && !c.classList.contains('burning') && !c.classList.contains('bleeding'))
    .sort((a, b)=> a.getBoundingClientRect().left - b.getBoundingClientRect().left);
  const n = cards.length;
  if(!n) return 0;
  cards.forEach((c, i)=>{
    const t = c.querySelector('.card-tile'); if(!t.animate) return;
    const h = c.getBoundingClientRect().height || 120;
    const lift = -(0.32 + Math.random()*0.18) * h;
    const away = (i - (n - 1)/2) * 6 + (Math.random()*10 - 5);
    const spin = (Math.random() < 0.5 ? -1 : 1) * (10 + Math.random()*14);
    const knock = (Math.random() < 0.5 ? -1 : 1) * (6 + Math.random()*8);
    const px = v=> v.toFixed(1) + 'px', dg = v=> v.toFixed(1) + 'deg';
    try{
      t.animate([
        {translate:'0px 0px', rotate:'0deg', scale:'1 1', offset:0},
        {translate:`0px ${px(h*0.04)}`, rotate:'0deg', scale:'1.06 .9', offset:0.08},
        {translate:`${px(away*0.6)} ${px(lift)}`, rotate:dg(spin), scale:'.96 1.06', offset:0.3},
        {translate:`${px(away + knock)} ${px(lift*0.7)}`, rotate:dg(-spin*0.6), scale:'1 1', offset:0.42},
        {translate:`${px(away*0.4)} 0px`, rotate:dg(spin*0.25), scale:'1.08 .88', offset:0.58},
        {translate:`${px(away*0.2)} ${px(lift*0.28)}`, rotate:dg(-spin*0.2), scale:'.98 1.03', offset:0.72},
        {translate:'0px 0px', rotate:'0deg', scale:'1.03 .96', offset:0.86},
        {translate:'0px 0px', rotate:'0deg', scale:'1 1', offset:1},
      ], {duration:1250, delay:250 + i*110, easing:'cubic-bezier(.25,.7,.35,1)', composite:'add'});
    }catch(e){}
    if(i === 0 || Math.random() < 0.5) setTimeout(()=>{ try{ SoundKit.woodKnock && SoundKit.woodKnock(); }catch(e){} }, 250 + i*110 + 720);
    if(i % 2 === 0 && typeof maybeEmote === 'function') setTimeout(()=>{ try{ maybeEmote(c.getAttribute('data-uid') || ('toss' + i), 'win', {force:true, el:c}); }catch(e){} }, 250 + i*110 + 1150);
  });
  return 250 + (n - 1)*110 + 1250;
}
function vfxKindOf(ev){
  return ev.type==='statusFx' ? ('statusFx:'+ev.kind) : ev.type;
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
function computeMatchStatsFromLog(log){
  const totals = {A:{dealt:0, taken:0, biggestHit:0}, B:{dealt:0, taken:0, biggestHit:0}}, perUnitRound = {};
  (log||[]).forEach(ev=>{ if(ev && (ev.type==='hit' || ev.type==='hitHQ')) addMatchStatHit(totals, perUnitRound, ev); });
  return {totals, perUnitRound};
}
function isTowerResults(m){ return !!(m && m.winner === 1 && !m.towerReplay && !m.raidFull && m.mode === 'conquest' && towerResultsFloor(m) > 0); }
function matchStatsHTML(m){
  const totals = computeMatchStats(m);
  const rows = [
    {label:TX('results.total-damage-dealt'), key:'dealt', higherIsBetter:true},
    {label:TX('results.total-damage-taken'), key:'taken', higherIsBetter:false},
    {label:TX('results.biggest-hit'), key:'biggestHit', higherIsBetter:true},
  ];
  const cellCls = (r)=>{
    const a = totals.A[r.key], b = totals.B[r.key];
    if(a===b) return {A:'', B:''};
    const aWins = r.higherIsBetter ? a>b : a<b;
    return {A: aWins?'wls-best':'', B: aWins?'':'wls-best'};
  };
  const reward = m.conquestRewardEarned;
  const rewardsHTML = m.conquestRankEarned ? `<div class="winloss-conquest-rewards">
      <span class="conquest-rank-badge rank-${m.conquestRankEarned}" title="${escapeAttr(rankExplain(m.conquestRankEarned, m))}">${TX('results.rank', {conquestRankEarned: m.conquestRankEarned})}</span>
      ${reward && reward.isFirstClear ? `<span class="conquest-firstclear-badge" title="${escapeAttr(TX('results.first-time-clearing-this-node-a'))}">${TX('results.first-clear-2')}</span>` : ''}
      ${reward && reward.gold>0 ? `<span class="hud-pill forge-cur-gold" title="${reward.isFirstClear?TX('results.first-clear-bonus-2'):TX('results.repeat-clear-payout-2')}">${TX('results.maple-leaves', {mapleLeafIconHTML: mapleLeafIconHTML(), v2: rewardCountSpan(reward.gold)})}</span>` : ''}
      ${reward && reward.dust>0 ? `<span class="hud-pill forge-cur-dust" title="${reward.isFirstClear?TX('results.first-clear-bonus-2'):TX('results.repeat-clear-payout-2')}">${TX('results.dust', {v1: rewardCountSpan(reward.dust)})}</span>` : ''}
      ${''  }
      ${m.conquestMetalEarned ? `<span class="hud-pill forge-cur-metal" title="${escapeAttr(TX('results.defeating-a-named-conquest-leader-boss'))}">${TX('results.metal', {v1: rewardCountSpan(m.conquestMetalEarned)})}</span>` : ''}
      ${m.conquestFoodEarned ? `<span class="hud-pill" title="${escapeAttr(TX('results.food-tokens-buy-sunfeather-packs-in'))}">${TX('results.food', {conquestFoodEarned: m.conquestFoodEarned})}</span>` : ''}
      ${m.conquestPackEarned && FACTION_PACKS[m.conquestPackEarned] ? `<span class="hud-pill rank-bonus-pill" title="${escapeAttr(TX('results.opened-its-cards-are-already-in'))}">${FACTION_PACKS[m.conquestPackEarned].icon} ${escapeHtml(FACTION_PACKS[m.conquestPackEarned].name)}${m.conquestSubCollected ? (' ' + TX('results.new-subfaction')) : ''}</span>` : ''}
      ${(m.conquestCardsEarned||[]).map(id=>{ const cd = getCardDefs()[id]; return cd ? `<span class="hud-pill" title="${escapeAttr(TX('results.new-card-unlocked'))}">🃏 ${escapeHtml(cd.name)}</span>` : ''; }).join('')}
    </div>` : '';
  const raidReward = m.raidRewardEarned;
  const raidHTML = (m.mode==='raidOnline' && m.raidRankAfter) ? `<div class="winloss-conquest-rewards">
      <span class="conquest-rank-badge" title="${escapeAttr(TX('results.your-ranked-tier-after-this-fight'))}">${m.raidRankAfter.label}</span>
      <span class="hud-pill ${m.raidRatingDelta>=0?'raid-rating-up':'raid-rating-down'}" title="${escapeAttr(TX('results.rating-change-from-this-fight'))}">${TX('results.rating', {v1: m.raidRatingDelta>=0?'▲':'▼', raidRatingDelta: Math.abs(m.raidRatingDelta)})}</span>
      ${raidReward && raidReward.gold>0 ? `<span class="hud-pill forge-cur-gold" title="${escapeAttr(TX('results.raid-win-payout'))}">${TX('results.maple-leaves', {mapleLeafIconHTML: mapleLeafIconHTML(), v2: rewardCountSpan(raidReward.gold)})}</span>` : ''}
      ${raidReward && raidReward.dust>0 ? `<span class="hud-pill forge-cur-dust" title="${escapeAttr(TX('results.raid-win-payout'))}">${TX('results.dust', {v1: rewardCountSpan(raidReward.dust)})}</span>` : ''}
      ${raidReward && raidReward.metal>0 ? `<span class="hud-pill forge-cur-metal" title="${escapeAttr(TX('results.raid-win-payout'))}">${TX('results.metal', {v1: rewardCountSpan(raidReward.metal)})}</span>` : ''}
    </div>` : '';
  const pReward = m.pvpRewardEarned;
  const pvpHTML = (m.mode==='pvp' && pReward) ? `<div class="winloss-conquest-rewards">
      <div class="rank2-res">${rankOutHTML(m.rankOut)}</div>
      <span class="hud-pill forge-cur-gold">${TX('results.maple-leaves', {mapleLeafIconHTML: mapleLeafIconHTML(), v2: rewardCountSpan(pReward.gold)})}</span>
      ${pReward.laurels ? `<span class="hud-pill cur-laurels" title="${escapeAttr(TX('results.laurels-earned-only-in-arena-fights'))}">${TX('results.laurels', {v1: rewardCountSpan(pReward.laurels)})}</span>` : ''}
      ${pReward.dust ? `<span class="hud-pill forge-cur-dust">${TX('results.dust', {v1: rewardCountSpan(pReward.dust)})}</span>` : ''}
      <span class="hud-pill ticket-pill">${TX('results.tickets-left', {pvpTicketsLeft: pvpTicketsLeft(), PVP_TICKETS_PER_DAY})}</span>
    </div>` : '';
  const aReward = m.asyncRewardEarned;
  const asyncHTML = (m.mode==='async' && m.asyncRunAfter) ? `<div class="winloss-conquest-rewards">
      ${m.asyncRunComplete ? `<span class="conquest-rank-badge">${m.asyncRunAfter.wins>=Ghosts.ASYNC.MAX_WINS ? TX('results.perfect-run') : TX('results.run-over')} · ${m.asyncRunAfter.wins}W–${m.asyncRunAfter.losses}L</span>` : `<span class="conquest-rank-badge" title="${escapeAttr(TX('results.this-async-arena-run'))}">${TX('results.run-w-l', {wins: m.asyncRunAfter.wins, losses: m.asyncRunAfter.losses})}</span>`}
      ${aReward && aReward.gold>0 ? `<span class="hud-pill forge-cur-gold">${TX('results.maple-leaves', {mapleLeafIconHTML: mapleLeafIconHTML(), v2: rewardCountSpan(aReward.gold)})}</span>` : ''}
      ${aReward && aReward.dust>0 ? `<span class="hud-pill forge-cur-dust">${TX('results.dust', {v1: rewardCountSpan(aReward.dust)})}</span>` : ''}
      ${aReward && aReward.metal>0 ? `<span class="hud-pill forge-cur-metal">${TX('results.metal', {v1: rewardCountSpan(aReward.metal)})}</span>` : ''}
    </div>` : '';
  const orReward = m.raidRewardEarned;
  const raidOfflineHTML = (m.mode==='raidOffline' && m.raidDamageDealt!=null) ? `<div class="winloss-conquest-rewards raid-results">
      ${raidRankEmblemHTML(m.raidRank, m.raidOverwhelmed, 'lg')  }<span class="conquest-rank-badge raid-dmg-pill">${m.raidAdminTest ? TX('results.nv-raid-admin-damage', {n: raidNum(m.raidDamageDealt), name: escapeHtml(m.raidBoss.name)}) : m.raidOverwhelmed ? TX('results.nv-raid-overwhelm', {n: raidNum(m.raidDamageDealt), name: escapeHtml(m.raidBoss.name)}) : TX('results.nv-raid-damage', {n: raidNum(m.raidDamageDealt), name: escapeHtml(m.raidBoss.name)})}</span>${m.raidTotalAfter != null ? raidTotalRankBadgeHTML(m.raidTotalAfter, {none: true}) : ''  }
      ${adminModeEnabled ? raidDamageCalcHTML(m) : ''  }${m.raidAdminTest ? `<span class="hud-pill nv-admin-test">${escapeHtml(TX('results.nv-admin-win'))}</span>` : ''}
      <span class="hud-pill" title="${escapeAttr(TX('results.shared-raid-hp-left-this-week'))}">${TX('results.hp-left', {raidRemainingAfter: raidNum(m.raidRemainingAfter), v2: m.raidRemainingAfter<=0?' — defeated!':''})  }</span>
      ${m.raidInk ? `<span class="hud-pill" title="${escapeAttr(TX('results.raid-materia-everyone-who-joins-brings'))}">${TX('results.abyssal-ink', {raidInk: m.raidInk})}</span>` : ''}${m.raidEggDrop ? `<span class="hud-pill rank-bonus-pill" title="${escapeAttr(TX('results.an-egg-found-after-the-raid'))}">${TX('results.an-egg-2', {v1: (EGG_KINDS[m.raidEggDrop]||{}).icon || '🥚'})}</span>` : ''}${''  }${m.raidBelow ? `<span class="hud-pill" title="${escapeAttr(TX('results.nv-full-reward-tip', {min: m.raidMinDamage}))}">${escapeHtml(TX('results.nv-full-reward-from', {min: m.raidMinDamage, dealt: m.raidBrambleDealt != null ? m.raidBrambleDealt : 0}))}</span>` : ''}
      ${orReward && orReward.gold>0 ? `<span class="hud-pill forge-cur-gold">${TX('results.maple-leaves', {mapleLeafIconHTML: mapleLeafIconHTML(), v2: rewardCountSpan(orReward.gold)})}</span>` : ''}
      ${orReward && orReward.dust>0 ? `<span class="hud-pill forge-cur-dust">${TX('results.dust', {v1: rewardCountSpan(orReward.dust)})}</span>` : ''}
      ${m.raidCardDrop && getCardDefs()[m.raidCardDrop] ? `<div class="rw3-drop" title="${escapeAttr((m.winner === 1 ? TX('results.a-card-dropped-for-winning-the') : TX('results.rw2-raid-card-survived'))  )}"><div class="rw-head">${TX('results.cards-won')}</div>${raidRewardCardHTML(m.raidCardDrop, raidDropFrom(m, m.raidCardDrop))}</div>` : ''  }
    </div>` : '';
  const gReward = m.gauntletRewardEarned;
  const gauntletHTML = (m.mode==='gauntlet' && m.gauntletStreakAfter!=null) ? `<div class="winloss-conquest-rewards">
      ${m.gauntletRunComplete ? `<span class="conquest-rank-badge" title="${escapeAttr(TX('results.you-won-in-a-row', {GAUNTLET_GOAL}))}">${TX('results.run-complete')}</span>` : `<span class="conquest-rank-badge" title="${escapeAttr(TX('results.current-gauntlet-win-streak'))}">${TX('results.streak', {gauntletStreakAfter: m.gauntletStreakAfter, GAUNTLET_GOAL})}</span>`}
      <span class="hud-pill" title="${escapeAttr(TX('results.best-gauntlet-streak-so-far'))}">${TX('results.best', {gauntletBestAfter: m.gauntletBestAfter})}</span>
      ${gReward && gReward.gold>0 ? `<span class="hud-pill forge-cur-gold" title="${escapeAttr(TX('results.gauntlet-win-payout'))}">${TX('results.maple-leaves', {mapleLeafIconHTML: mapleLeafIconHTML(), v2: rewardCountSpan(gReward.gold)})}</span>` : ''}
      ${gReward && gReward.dust>0 ? `<span class="hud-pill forge-cur-dust" title="${escapeAttr(TX('results.gauntlet-win-payout'))}">${TX('results.dust', {v1: rewardCountSpan(gReward.dust)})}</span>` : ''}
      ${gReward && gReward.metal>0 ? `<span class="hud-pill forge-cur-metal" title="${escapeAttr(TX('results.run-complete-bonus'))}">${TX('results.metal', {v1: rewardCountSpan(gReward.metal)})}</span>` : ''}
    </div>` : '';
  const liveHTML = liveResultHTML(m);
  const dReward = m.dungeonRewardEarned;
  const dungeonHTML = (m.mode==='dungeon') ? `<div class="winloss-conquest-rewards">
      ${m.dungeonRunComplete ? `<span class="conquest-rank-badge" title="${escapeAttr(TX('results.you-cleared-all-dungeon-fights', {DUNGEON_STAGE_COUNT}))}">${TX('results.dungeon-cleared')}</span>`
        : m.dungeonRunFailed ? `<span class="conquest-rank-badge" title="${escapeAttr(TX('results.the-run-ends-here'))}">${TX('results.run-failed-stage', {dungeonStageReached: m.dungeonStageReached, DUNGEON_STAGE_COUNT})}</span>`
        : `<span class="conquest-rank-badge" title="${escapeAttr(TX('results.on-to-the-next-dungeon-fight'))}">${TX('results.stage-next', {dungeonStageAfter: m.dungeonStageAfter, DUNGEON_STAGE_COUNT})}</span>`}
      ${!m.dungeonRunFailed && !m.dungeonRunComplete ? `<span class="hud-pill" title="${escapeAttr(TX('results.cards-remaining-in-this-run-s'))}">${TX('results.cards-left', {dungeonDeckLeft: m.dungeonDeckLeft})}</span>` : ''}
      ${dReward && dReward.gold>0 ? `<span class="hud-pill forge-cur-gold" title="${escapeAttr(TX('results.full-clear-payout'))}">${TX('results.maple-leaves', {mapleLeafIconHTML: mapleLeafIconHTML(), v2: rewardCountSpan(dReward.gold)})}</span>` : ''}
      ${dReward && dReward.dust>0 ? `<span class="hud-pill forge-cur-dust" title="${escapeAttr(TX('results.full-clear-payout'))}">${TX('results.dust', {v1: rewardCountSpan(dReward.dust)})}</span>` : ''}
      ${dReward && dReward.metal>0 ? `<span class="hud-pill forge-cur-metal" title="${escapeAttr(TX('results.full-clear-payout'))}">${TX('results.metal', {v1: rewardCountSpan(dReward.metal)})}</span>` : ''}
    </div>` : '';
  return `<div class="winloss-stats">
    ${(m.mode==='conquest' || m.mode==='tutorial') ? rewardsPanelHTML(m) : rewardsHTML}${raidHTML}${raidOfflineHTML}${pvpHTML}${asyncHTML}${gauntletHTML}${liveHTML}${dungeonHTML}${newAchievementsChipHTML(m)}
    <div class="wls-compact" aria-label="${escapeAttr(TX('results.fight-stats'))}">
      <span role="button" tabindex="0" title="${escapeAttr(m.mode==='raidOffline' ? TX('results.nv-dealt-side-tip', {dealt: totals.B.dealt}) : TX('results.damage-you-dealt-enemy', {dealt: totals.B.dealt}))}">${TX('results.dealt', {dealt: totals.A.dealt})}</span>${m.mode==='raidOffline' && m.raidBrambleDealt != null ? `<span role="button" tabindex="0" title="${escapeAttr(TX('results.nv-bramble-dealt-tip'))}">${TX('results.nv-bramble-dealt', {n: m.raidBrambleDealt})}</span>` : ''  }
      <span role="button" tabindex="0" title="${escapeAttr(TX('results.damage-you-took-enemy-took', {taken: totals.B.taken}))}">${TX('results.taken', {taken: totals.A.taken})}</span>
      <span role="button" tabindex="0" title="${escapeAttr(TX('results.your-biggest-single-hit-enemy', {biggestHit: totals.B.biggestHit}))}">${TX('results.best-hit', {biggestHit: totals.A.biggestHit})}</span>
    </div>${uxgLegendHTML()}
  </div>`;
}
function prayerTokenTip(n){ return TX('ui.prayer-token-tip', {n}); }
function playGoTo(){ return ((matchState && matchState.speedMult) || 1) >= PLAY_GOTO_SPEED; }
function playLandingImpact(uid){
  try{ window.snapGuardWake && window.snapGuardWake(); }catch(e){}
  const el = boardCardEl(uid); if(!el) return;
  el.classList.add('landing-impact');
  setTimeout(()=>{ el.classList.remove('landing-impact'); settleRestPose(el);   }, 300);
  pushNeighborCards(el, {distance:8, durationMs:220});
  waterRippleAt(el);
  try{ const rc = matchState && matchState.replayCards && matchState.replayCards[uid]; vfx7Land(el, (rc && rc.maxHp) || 0); }catch(e){}
  try{ p3Landed(el); }catch(e){}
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
function arrowFlightMs(){ const mult = (matchState && matchState.speedMult) || 1; return Math.max(120, Math.round(380 / mult)); }
function electricityImpactMs(ev){ const n = Math.max(1, electricChain(ev).length - 1); return (n - 1)*152 + 70; }
function vis3PipOffset(img){
  const ck = img.classList.contains('emo') ? img.className : null;
  if(ck !== null && VIS3_CLS_OFF.has(ck)) return VIS3_CLS_OFF.get(ck);
  const src = vis3PipSource(img); if(src === undefined) return undefined; if(!src) return null; if(src.wait) return src;
  if(VIS3_PIP_OFF.has(src.key)){ if(ck !== null) VIS3_CLS_OFF.set(ck, VIS3_PIP_OFF.get(src.key)); return VIS3_PIP_OFF.get(src.key); }
  let off = null;
  try{ const N = 48, cv = vis3PipOffset.cv || (vis3PipOffset.cv = document.createElement('canvas')); cv.width = N; cv.height = N;
    const g = cv.getContext('2d', {willReadFrequently: true}); g.clearRect(0, 0, N, N); g.drawImage(src.im, src.sx, src.sy, src.sw, src.sh, 0, 0, N, N);
    const d = g.getImageData(0, 0, N, N).data; let x0 = N, y0 = N, x1 = -1, y1 = -1;
    for(let y = 0; y < N; y++) for(let x = 0; x < N; x++) if(d[(y * N + x) * 4 + 3] > 60){ if(x < x0) x0 = x; if(x > x1) x1 = x; if(y < y0) y0 = y; if(y > y1) y1 = y; }
    if(x1 >= 0){ const fx = (x0 + x1 + 1) / 2 / N - .5, fy = (y0 + y1 + 1) / 2 / N - .5; off = (Math.abs(fx) >= .04 || Math.abs(fy) >= .04) ? [fx, fy] : null; } }catch(e){ off = null; }
  VIS3_PIP_OFF.set(src.key, off); if(ck !== null) VIS3_CLS_OFF.set(ck, off); return off;
}
function eq2DurMax(defId){ const d = getCardDefs()[defId] || {}; try{ if(typeof BramblewoodBudget !== 'undefined' && BramblewoodBudget.equipDurOf) return BramblewoodBudget.equipDurOf(d); }catch(e){} return 3; }
function eq2Shatter(el, icon){
  if(!el || (typeof fxAtLeast === 'function' && !fxAtLeast('low'))) return;
  const s = document.createElement('span'); s.className = 'eq2-shatter'; s.setAttribute('aria-hidden', 'true');
  s.innerHTML = `<b>${icon || '⚒️'}</b>` + [0, 1, 2, 3, 4].map(i=> `<i style="--a:${i * 72 + 20}deg"></i>`).join('');
  el.appendChild(s); setTimeout(()=> s.remove(), 900);
}
function field2LogText(ev, nm){
  const who = s=> s === 'A' ? 'your' : "the enemy's";
  if(ev.type === 'fieldTick'){
    const fa = fieldAsActive({landslideHit:'landslide', crushingHit:'crushingDepths', lavaSpoutHit:'lavaSpout'}[ev.field]), h = fa ? [fa.icon, fa.name] : FIELD2_HIT[ev.field];
    if(h) return ev.atheist ? {cls:'', text:`✴️ ${nm(ev.defId)} doesn't believe in ley lines: no damage.`} : {cls:'', text:`${h[0]} ${nm(ev.defId)} takes ${dnLogNum(ev.dmg, ev)} from ${h[1]}${ev.roll ? ` (${ev.roll})` : ''}${ev.swimmer ? ' (it swims: half)' : ''}.`};
    switch(ev.field){
      case 'landslide': return {cls:'', text:`🪨 Landslide! Rocks come down on three neighbouring columns: ${ev.amount} damage to every unit there that isn't flying.`};
      case 'crushingDepths': return {cls:'', text:`🫧 The depths press down: ${ev.amount} water damage to every unit (Swimmers take half).`};
      case 'hail': return {cls:'', text:`🌨️ Hail: ${ev.amount} ice damage to every unit.`};
      case 'glassStorm': return {cls:'', text:'💎 The glass-storm buffets every unit (1 each).'};
      case 'lavaSpout': return {cls:'', text:`♨️ Lava bursts up through a column (${ev.amount} fire damage).`};
      case 'leylines': return {cls:'', text:'✴️ The ley lines burn: 1 magic damage to every unit and to both brambles.'};
      case 'leylinesCastle': return {cls:'', text:`✴️ The ley lines burn ${who(ev.side)} bramble: −${ev.dmg}.`};
      case 'consternation': return {cls:'', text:`😰 Consternation: ${ev.count} card${ev.count === 1 ? '' : 's'} in ${who(ev.side)} hand lose ${ev.amount}/${ev.amount}.`};
      case 'mirage': return {cls:'', text: ev.none ? `🪞 A mirage flickers by ${nm(ev.defId)}, but there's no room for it.` : `🪞 A mirage: an Illusion of ${nm(ev.defId)} appears beside it (1/1).`};
      case 'haunted': return {cls:'', text:'👻 Something stirs in the haunted air…'};
      case 'sulphurFumes': return {cls:'', text: ev.count ? `💨 Sulphur fumes roll off the vents: ${ev.count} unit${ev.count === 1 ? '' : 's'} choke (−${ev.amount} Attack this round).` : '💨 Sulphur fumes roll off the vents, but nobody breathes them in.'};
      case 'ashRain': return {cls:'', text:`🌋 Ash rains down: both brambles take ${ev.amount}, and the sun dims.`};
      case 'ashRainCastle': return {cls:'', text:`🌋 Ash settles on ${who(ev.side)} bramble: −${ev.dmg}.`};
      case 'ashy': return {cls:'', text:'🌫️ The eruption leaves the ground Ashy: flyers are grounded and the air is thick (4 rounds).'};
      case 'arrowSlits': return {cls:'', text: ev.none ? '🏹 An arrow from the walls thuds into empty ground.' : `🏹 The walls loose an arrow at ${nm(ev.defId)}.`};
      case 'awash': return {cls:'', text: ev.none ? '〰️ The water swirls over an empty field.' : '〰️ ' + TX('ui.fxaud2-log-currents-n', {n: ev.n, name: nm(ev.defId)})};
      case 'volley': return {cls:'gold', text: ev.side === 'A' ? '🏹 Your allies\u2019 rows strike from behind the line.' : '🏹 The enemy\u2019s back rows strike.'};
      case 'volleyHit': return {cls:'', text:`🏹 ${nm(ev.fromDefId)} (${ev.row === 2 ? 'back' : 'middle'} row) hits ${nm(ev.defId)} for ${dnLogNum(ev.dmg, ev)}.`};
      case 'volleyCastle': return {cls:'', text:`🏹 ${nm(ev.fromDefId)} (${ev.row === 2 ? 'back' : 'middle'} row) hits ${ev.side === 'B' ? 'the enemy' : 'your'} bramble for ${dnLogNum(ev.dmg, ev)}${ev.shielded ? ' (shielded)' : ''}.`};
    }
    return null;
  }
  if(ev.type === 'statusFx' && ev.kind === 'choking') return {cls:'', text:`💨 ${nm(ev.targetDefId)} is Choking: −${ev.amount} Attack this round.`};
  if(ev.type === 'evaded' && ev.reason === 'ashy') return {cls:'', text:`🌫️ ${nm(ev.attDefId)} loses ${nm(ev.targetDefId)} in the ash and misses.`};
  if((ev.type === 'lumber' || ev.type === 'stone') && ev.leylines) return {cls:'gold', text:`✴️ The ley lines: ${ev.side === 'A' ? 'you gain' : 'the enemy gains'} ${ev.amount} ${ev.type === 'stone' ? 'Stone 🪨' : 'Lumber 🪵'}.`};
  if(ev.type === 'statusFx' && ev.kind === 'frightened') return {cls:'', text:(fieldAsActive('haunted') || {icon:'👻'}).icon + ` ${nm(ev.targetDefId)} is Frightened: it won't attack this round.`};
  if(ev.type === 'slipFizzle') return {cls:'', text:`⛸️ ${nm(ev.defId)} slips: its skill fails.`};
  if(ev.type === 'evaded' && ev.reason === 'slippery') return {cls:'', text:`⛸️ ${nm(ev.attDefId)} slips on the ice and misses ${nm(ev.targetDefId)}.`};
  if(ev.type === 'evaded' && ev.reason === 'canopy') return {cls:'', text:`🌳 ${nm(ev.targetDefId)} darts through the branches: ${nm(ev.attDefId)} misses.`};
  if(ev.type === 'skipTurn' && ev.reason === 'frightened') return {cls:'', text:`${nm(ev.defId)} is too frightened to attack. 👻`};
  if(ev.type === 'play' && ev.consterned > 0) return {cls:'', text:`${sideLabel(ev.side)} played ${nm(ev.defId)} (😰 −${ev.consterned}/−${ev.consterned} from Consternation).`};
  if(ev.type === 'spawn' && ev.kind === 'mirage') return {cls:'', text:`🪞 ${nm(ev.defId)} shimmers into being.`};
  if(ev.type === 'undeadHeal') return {cls:'dmg', text: TX('ui.eng26-log-undead-heal', {name: nm(ev.defId), n: dnLogNum(ev.dmg, ev)})};
  if(ev.type === 'undeadCure') return {cls:'', text: TX('ui.eng26-log-undead-cure', {name: nm(ev.defId), n: ev.bleed})};
  if(ev.type === 'statusFx' && ev.kind === 'leaderBoon') return {cls:'gold', text: TX('ui.eng26-log-leader-boon', {name: nm(ev.targetDefId), a: ev.atk, h: ev.hp})};
  if(ev.type === 'bloom' && ev.parasite) return {cls:'poison', text: TX('ui.en7-log-para-bloom', {unit: nm(ev.defId), target: nm(ev.targetDefId)})};
  if(ev.type === 'bloom' && ev.failed) return {cls:'', text: TX('ui.eng9-bloom-fail-log', {name: nm(ev.defId)})};
  if(ev.type === 'bloom') return {cls:'', text: TX(ev.lumber ? 'ui.bl-log-lumber' : 'ui.bl-log', {name: nm(ev.defId), n: ev.lumber||0})};
  if(ev.type === 'reviveGrave') return {cls:'gold', text: TX('ui.eng9-log-revive-grave', {name: nm(ev.defId)})};
  if(ev.type === 'skillSpent') return {cls:'', text: TX('ui.eng9-log-spent', {name: nm(ev.defId)})};
  if(ev.type === 'mulligan') return {cls:'', text: TX('ui.eng28-mulligan-log', {name: nm(ev.defId)})};
  if(ev.type === 'spawn' && ev.kind === 'bloom') return {cls:'', text: ''};
  return null;
}
function funkyBanner(){
  const bf = document.getElementById('battlefieldEl'); if(!bf || !fxAtLeast('low')) return;
  const b = document.createElement('div'); b.className = 'tfx-banner tfx-funky'; b.setAttribute('aria-hidden', 'true');
  b.innerHTML = `${FIELD2.funkySpores.icon} ${textFxHTML(FIELD2.funkySpores.name, 'dance')}`;
  bf.appendChild(b); setTimeout(()=> b.remove(), (window.FX && FX.V ? FX.V.FUNKY_WARP_MS : 900) + 700);
}
function tf20Rings(ev, color, mud){
  if(!vfx7Draws()) return; const cols = ev.cols || [];
  cols.forEach((sl, i)=> [1, 2].forEach(pid=>{ const u = tiles1UnitAt(pid, sl), el = w2CellEl(pid, sl) || (u && boardCardEl(u.uid)); if(!el) return;
    if(mud){ if(!u) cd1MudSplat(el); return; }
    tf20Ring(el, color, 90*i + 40*(pid - 1)); }));
}
function enemySurrendersNow(m){ const e = m.players[2], me = m.players[1]; return !e.deck.length && !e.hand.some(h=> m.engine.canPlay(e, h.defId, h.uid)) && !w2LiveCreatures(e) && w2LiveCreatures(me); }
function emptyHealEvent(ev){
  if(!ev) return false;
  const none = v=> !(Number(v) > 0);
  switch(ev.type){
    case 'heal': case 'sap': case 'rebuild': case 'castleRegen': return none(ev.amount);
    case 'fieldTick': return ev.field === 'rain' && none(ev.heal) && none(ev.dmg);
    case 'statusFx': return (ev.kind === 'herbHeal' || ev.kind === 'carrion' || ev.kind === 'stanch' || ev.kind === 'cure' || ev.kind === 'healPoison') && none(ev.amount);
  }
  return false;
}
function en6Vfx(ev){
  if(!ev || !matchState) return; const m = matchState;
  if(ev.type === 'statusFx' && ev.kind === 'hibernate'){ const rc = m.replayCards && m.replayCards[ev.targetUid]; if(rc){ rc.hibernating = !!ev.on; rc.asleep = ev.on ? Math.max(1, rc.asleep || 0) : 0; }
    try{ updateCardStatusDisplay(ev.targetUid); }catch(e){} const el = boardCardEl(ev.targetUid); if(!el) return;
    try{ floatText(el, ev.on ? `🛌 ${TX('ui.en6-float-hib')}` : TX('ui.en6-float-wake'), ev.on ? 'buff' : 'faded'); }catch(e){}
    if(ev.on){ try{ tintPulse(el, 'en6-hib-pulse'); }catch(e){} } else el.classList.remove('en6-hib-pulse'); }
  if(ev.type === 'season'){ const bf = document.getElementById('battlefieldEl') || document.body; try{ floatText(bf, `${EN6_SEASON_ICO[ev.season] || '🍂'} ${en6SeasonName(ev.season)}`, 'buff', {big: true}); }catch(e){} }
  if(ev.type === 'brambleShot'){ setTimeout(()=>{ if(matchState !== m) return; const src = boardCardEl(ev.uid), hq = hqTileEl(ev.targetSide); if(!src || !hq || !hasGsap() || reducedMotion() || !fxAtLeast('low')) return;
    const a = en2Ctr(src), b = en2Ctr(hq), ar = en2Layer('🏹', 'en6-bramble-arrow'); gsap.set(ar, {x:a.x, y:a.y, xPercent:-50, yPercent:-50, scale:.7, opacity:0, rotation:Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI + 45});
    gsap.timeline({onComplete:()=>{ ar.remove(); try{ en2Ring(b.x, b.y, 60); }catch(e){} }}).to(ar, {opacity:1, duration:.06}).to(ar, {x:b.x, y:b.y, duration:.3, ease:'power1.in'}).to(ar, {opacity:0, scale:1.2, duration:.1}); }, 60); }
}
function fx1206Later(fn, ms){ const run = ()=>{ try{ fn(); }catch(e){} }; if(typeof gsap !== 'undefined') gsap.delayedCall(Math.max(0, ms || 0)/1000, run); else setTimeout(run, Math.max(0, ms || 0)); }
function cd1IsSlam(ev, kill){ const d = (ev && ev.dmg) || 0; return !!(ev && ev.type === 'hit' && !ev.armorBlocked && d > 0 && (d >= CD1_SLAM_DMG || kill)); }
function cd1Slam(ev, el, kill){
  if(!el || !cd1IsSlam(ev, kill)) return 0;
  if(!cd1Calm()) hitStop(cd1StopMs(ev.dmg, kill));
  if(vfx7Draws()){ cd1Flash(el, kill); cd1Kick(el, ev.dmg, kill); }
  return 1;
}
function cd1TilePhase(root){ const t = (root || document).querySelectorAll('.cd1-tile'); t.forEach(el=>{ try{ el.getAnimations({subtree:true}).forEach(a=>{ if(a.startTime !== 0) a.startTime = 0; }); }catch(e){} }); return t.length; }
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
function vfxfLook(fam, a, t, bonus, hit){
  const L = VFXF_LOOKS[fam]; if(!L || !a || !t || !vfx7Draws()) return 0;
  const n = vfxcK(Math.min(16, 4 + 2*Math.max(0, bonus || 0))), sp = vfx7Speed(), T = Math.min(520, Math.max(120, hit || 420)); let ra = null;
  vfx7Later(a, r=>{ ra = r; }); vfx7Later(t, rb=>{ if(ra) L(ra, rb, n, T, sp, Math.min(1.5, Math.max(1, rb.width/80))); });
  return n;
}
function av1CineArrivalIdx(events, m){ return (events || []).findIndex(e=> av1CinePlan(m, av1CineOf(e))); }
function renderForge(){
  const root = document.getElementById('view-forge'); if(!root) return;
  setTimeout(()=>{ const r = document.getElementById('view-forge'); if(r){ dressForgePlace(r); wireForgeMateriaBench(r); wireStamina(r, renderForge); } }, 0);
  setTimeout(()=>{ const r = document.getElementById('view-forge'); if(r && !loadDialogueFlags()['seen:forge_cobble_intro'] && r.offsetParent !== null) playDialogue('forge_cobble_intro', {once:true}); }, 700);
  const defs = getCardDefs();
  if(!res3ForgeTabOpen(forgeMode)) forgeMode = 'upgrade';
  let ids = getDraftableIds().filter(id=> !defs[id].locked && !defs[id].token && id!==HERO_ID);
  if(forgeMode==='refine') ids = ids.filter(id=> (myCardCopies[id]||[]).length);
  if(forgeMode==='enchant') ids = ids.filter(id=> cardHasSocket(defs[id]) && (myCardCopies[id]||[]).length);
  if(forgeMode==='fuse') ids = ids.filter(id=> id === forgeSelectedId || fuseSpareCount(id) > 0);
  if(forgeSelectedId && !ids.includes(forgeSelectedId)) forgeSelectedId = null;
  const forgeReady = forgeReadyFor;
  const readyCount = ids.filter(forgeReady).length;
  const q = forgeSearch.trim().toLowerCase();
  let shown = ids.filter(id=> !q || defs[id].name.toLowerCase().includes(q));
  uiStickySave('forge', {filter: forgeFilter, q: forgeSearch, sort: forgeSort, deck: forgeDeckScope});
  if(forgeDeckScope !== 'all'){ const inDecks = forgeDeckIds(forgeDeckScope); shown = shown.filter(id=> inDecks.has(id)); }
  if(forgeFilter==='ready') shown = shown.filter(forgeReady);
  if(forgeFilter==='max') shown = shown.filter(id=> getCardLevel(id)>=10);
  if(forgeFilter==='leveled') shown = shown.filter(forgeLevelled);
  const rIdx = id=> RARITY_TIER_BANDS.indexOf(defs[id].rarity||'common');
  shown.sort(forgeSortCmp(defs, rIdx));
  { const pk = [forgeMode, forgeFilter, q, forgeSort, forgeDeckScope].join('|'); if(pk !== forgePageKey){ forgePageKey = pk; forgePage = 0; } }
  const forgePages = Math.max(1, Math.ceil(shown.length / FORGE_PAGE_SIZE)); if(forgePage >= forgePages) forgePage = forgePages - 1; if(forgePage < 0) forgePage = 0;
  const forgePagerHTML = where=> forgePages > 1 ? `<div class="cx-pager cx-pager-${where} forge-pager" role="navigation" aria-label="Forge pages${where === 'top' ? ' (top)' : ''}"><button type="button" class="btn small" data-forgepage="${forgePage - 1}" ${forgePage === 0 ? 'disabled' : ''}>‹ Back</button>${Array.from({length: forgePages}, (_, i)=> `<button type="button" class="btn small ${i === forgePage ? 'primary' : 'ghost'}" data-forgepage="${i}" aria-current="${i === forgePage ? 'page' : 'false'}">${i + 1}</button>`).join('')}<button type="button" class="btn small" data-forgepage="${forgePage + 1}" ${forgePage >= forgePages - 1 ? 'disabled' : ''}>Next ›</button></div>` : '';
  const pageIds = shown.slice(forgePage * FORGE_PAGE_SIZE, (forgePage + 1) * FORGE_PAGE_SIZE);
  const sel0 = forgeSelectedId ? defs[forgeSelectedId] : null, sel = sel0 && (forgeMode === 'upgrade' || forgeMode === 'fuse') ? forgeCopyDef(forgeSelectedId, sel0) : sel0;
  const L = sel ? forgeCopyLevel(forgeSelectedId, forgeUid(forgeSelectedId)) : 0;
  const maxed = L>=10 || (sel && L >= playerLevelCap(forgeSelectedId));
  const metal = myCurrencies.metal||0;
  root.innerHTML = `
    <!-- 2026-12-25 (UISWARM1-FORGE): no hero box; the sign names the place, each tab's blurb is its tooltip -->
      <div class="forge-wallet" aria-label="Forge currencies">
        <span class="forge-coin dust" title="Magic Dust">✨ ${myCurrencies.dust||0}</span>
        <span class="forge-coin gold" title="Maple Leaves">${mapleLeafIconHTML()} ${myCurrencies.gold||0}</span>
        ${metal ? `<span class="forge-coin metal" title="${escapeAttr(TX('ui.ore1-forge-tip'))}">🔶 ${metal}</span>` : ''}
        ${forgeMode === 'castles' ? `<span class="forge-coin blossoms" data-cur-kind="blossoms" title="${escapeAttr(TX('ui.econ1-blossoms-tip'))}">${CURRENCY_META.blossoms.glyph} ${myCurrencies.blossoms||0}</span>` : ''  }
    </div>
    <div class="forge-modes" role="tablist" aria-label="Forge">${Object.keys(FORGE_MODES).filter(k=> res3ForgeTabShown(k)).map(k=> !res3ForgeTabOpen(k) ? res3ForgeLockedTabHTML(k) : `<button type="button" role="tab" class="chip forge-mode ${forgeMode===k?'on':''} ${k === 'facility' && facilityUpgradeState('forge').ready ? 'has-ready' : ''}${k === 'raid' && forgeRaidAnyReady() ? ' has-ready' : ''  }" data-forgemode="${k}" aria-selected="${forgeMode===k}" title="${escapeAttr(FORGE_MODES[k].blurb)}"><span class="fg-mi" aria-hidden="true">${FORGE_MODES[k].icon}</span> <span>${FORGE_MODES[k].label}</span></button>`).join('')}</div>
    ${forgeMode === 'facility' ? `<div class="facility-upgrades" id="forgeUpgradesTab">${forgeUpgradeHTML() + staminaPanelHTML('forge') + dungeonKeyRingHTML()}</div>` : ''  }
    ${forgeMode==='enchant' ? forgeMateriaBenchHTML() : ''}
    ${forgeMode==='smith' ? blacksmithHTML() : ''}
    ${forgeMode==='castles' ? forgeCastlesHTML() : ''}
    ${forgeMode==='raid' ? forgeRaidHTML() : ''  }
    <div class="forge-layout" ${forgeMode==='smith' || forgeMode==='castles' || forgeMode==='facility' || forgeMode==='raid' ? 'hidden' : ''}>
      <div class="forge-pool-panel">
        <div class="forge-toolbar">${forgeToolbarHTML(readyCount)}</div>
        ${forgePagerHTML('top')}<div class="pool-grid forge-pool show-levels ${forgeFilter==='ready'?'only-ready':''}" id="forgePool">${shown.length ? '' : `<p class="panel-sub forge-empty">${forgeMode==='fuse' && !ids.length ? escapeHtml(TX('ui.fg-fuse-empty-pool')) : forgeFilter==='ready' ? 'Nothing you can afford right now — win a few fights for Dust and Maple Leaves.' : forgeDeckScope !== 'all' ? `No cards ${forgeDeckScope === 'main' ? 'in your main deck' : 'in your decks'} match.` : 'No cards match.'}</p>`}</div>${forgePagerHTML('bottom')}${forgeMode === 'upgrade' ? forgeDisBtnHTML() : ''}
      </div>
      <div class="forge-anvil" id="forgeDetail">${sel ? (forgeMode==='refine' ? refineAnvilHTML(forgeSelectedId, sel) : forgeMode==='fuse' ? fuseAnvilHTML(forgeSelectedId, sel) : forgeMode==='enchant' ? enchantAnvilHTML(forgeSelectedId, sel) : forgeAnvilHTML(forgeSelectedId, sel, L, maxed)) : `
        <div class="forge-anvil-empty">
          <div class="anvil-art" aria-hidden="true"></div>
          <p>${forgeMode==='fuse' ? escapeHtml(TX('ui.fg-fuse-pick')) : 'Pick a card to bring it to the anvil.'}</p>
          ${readyCount && !forgeReadyUsed ? `<button type="button" class="btn small primary" id="forgePickReady">🔨 Show the ${readyCount} I can temper</button>` : ''}
        </div>`}
      </div>
    </div>`;
  const poolEl = document.getElementById('forgePool');
  const tileCls = id=> (id===forgeSelectedId?'selected ':'') + (forgeMode==='refine' ? bestCopyClass(id, defs[id]) : '');
  if(shown.length) poolEl.innerHTML = pageIds.map(id=> `<div class="forge-tile ${forgeReady(id)?'is-ready':''}">${cardTileHTML(defs[id], {extraClass: tileCls(id), size:'full'  })}${forgeReady(id)?`<span class="forge-ready-badge" title="You can do this now">${FORGE_MODES[forgeMode].icon}</span>`:''}${forgeCountBadgeHTML(id)  }</div>`).join('');
  poolEl.querySelectorAll('.card-tile').forEach(el=> el.addEventListener('click', ()=>{ if(forgeBusy) return; const was = forgeSelectedId; forgeSelectedId = el.getAttribute('data-defid'); renderForge();
    if(forgeSelectedId !== was && forgeCopiesWorthASheet(forgeSelectedId)) openForgeCopySheet(forgeSelectedId); }));
  wireForgeCountBadges(poolEl);
  root.querySelectorAll('[data-forge-copy-sheet]').forEach(b=> b.addEventListener('click', ()=>{ if(!forgeBusy) openForgeCopySheet(b.dataset.forgeCopySheet); }));
  { const sheet = (title, id)=> filterSheet({title, n: shown.length, sections: [{nodes: [document.getElementById(id)]}]});
    wireIconBar(root, {sort: ()=> sheet(TX('ui.uiux1b-sort'), 'forgeSort'), filters: ()=> sheet(TX('ui.uiux1b-filters'), 'forgeFilterBox')}); }
  const search = document.getElementById('forgeSearch');
  search.addEventListener('input', ()=>{ forgeSearch = search.value; const pos = search.selectionStart; renderForge(); const s2 = document.getElementById('forgeSearch'); s2.focus(); try{ s2.setSelectionRange(pos, pos); }catch(e){} });
  root.querySelectorAll('[data-forgefilter]').forEach(b=> b.addEventListener('click', ()=>{ forgeFilter = b.dataset.forgefilter; bwSheetClose(); renderForge(); }));
  root.querySelectorAll('[data-forgepage]').forEach(b=> b.addEventListener('click', ()=>{ forgePage = +b.dataset.forgepage; renderForge(); const t = document.querySelector('#view-forge .forge-toolbar'); if(t) t.scrollIntoView({block:'start', behavior: reducedMotion() ? 'auto' : 'smooth'}); }));
  document.getElementById('forgeSort').addEventListener('change', e=>{ forgeSort = e.target.value; bwSheetClose(); renderForge(); });
  { const ds = document.getElementById('forgeDeckScope'); if(ds) ds.addEventListener('change', e=>{ forgeDeckScope = e.target.value; forgePage = 0; bwSheetClose(); renderForge(); }); }
  const pr = document.getElementById('forgePickReady'); if(pr) pr.onclick = ()=>{ try{ SoundKit.gadget(); }catch(e){} forgeReadyUsed = true; pr.classList.add('is-fading'); setTimeout(()=>{ forgeFilter = 'ready'; renderForge(); }, 380); };
  { const tn = document.getElementById('forgeToNestBtn'); if(tn) tn.onclick = ()=>{ nestNurturePrefill = forgeSelectedId; switchTab('nest'); }; }
  const lvlBtn = document.getElementById('forgeLevelUpBtn');
  if(lvlBtn) lvlBtn.addEventListener('click', ()=> forgeTemper(lvlBtn));
  root.querySelectorAll('[data-forge-copy]').forEach(b=> b.addEventListener('click', ()=>{ if(forgeBusy) return; forgeCopyPick = {id: forgeSelectedId, uid: b.dataset.forgeCopy}; forgeMeltArmed = null; try{ SoundKit.gadget && SoundKit.gadget(); }catch(e){} renderForge(); }));
  const disBtn = document.getElementById('forgeDisBtn');
  if(disBtn) disBtn.onclick = ()=> openForgeBulk('dis', disBtn);
  const faBtn = document.getElementById('forgeFuseAllBtn');
  if(faBtn) faBtn.onclick = ()=> openForgeBulk('fuse', faBtn);
  wireForgeRaid(root);
  root.querySelectorAll('[data-rf-pick]').forEach(b=> b.addEventListener('click', ()=>{ if(forgeBusy) return; reinforcePick = b.dataset.rfPick; try{ SoundKit.gadget && SoundKit.gadget(); }catch(e){} renderForge(); }));
  { const rb = document.getElementById('fgReinforceBtn'); if(rb) rb.addEventListener('click', ()=> forgeReinforce(rb)); }
  { const f1 = document.getElementById('fgFuseOneBtn'), fa = document.getElementById('fgFuseAllBtn'), gf = document.getElementById('forgeGoFuseBtn');
    if(f1) f1.addEventListener('click', ()=> forgeFuse(f1, false)); if(fa) fa.addEventListener('click', ()=> forgeFuse(fa, true));
    if(gf) gf.addEventListener('click', ()=>{ if(forgeBusy) return; forgeMode = 'fuse'; renderForge(); }); }
  root.querySelectorAll('[data-fuse-castle]').forEach(b=> b.addEventListener('click', ()=>{ const id = b.dataset.fuseCastle, v = fuseCastleDuplicates(id); if(!v){ denyShake(b); return; } renderForge(); showToast(TX('toast.fused-spare-castle-of-credit', {n: v.n, s: v.n===1?'':'s', dust: v.dust}), 'ok'); }));
  { const fe = document.getElementById('forgeTierEditBtn'); if(fe) fe.addEventListener('click', openForgeTierEditor); }
  const fuBtn = document.getElementById('forgeUpgradeBtn');
  if(fuBtn) fuBtn.addEventListener('click', ()=>{ const t = upgradeForge(); if(!t){ denyShake(fuBtn); return; } try{ SoundKit.forgeUpgrade(); }catch(e){} renderForge(); showToast(TX('toast.the-forge-is-now-the-lv', {name: t.name, cap: t.cap}), 'ok'); });
  const lbBtn = document.getElementById('forgeLimitBreakBtn');
  if(lbBtn) lbBtn.addEventListener('click', ()=> forgeLimitBreak(lbBtn));
  const meltBtn = document.getElementById('forgeMeltBtn');
  if(meltBtn) meltBtn.addEventListener('click', async ()=>{
    const id = forgeSelectedId;
    if(forgeMeltArmed !== id){ forgeMeltArmed = id; renderForge(); setTimeout(()=>{ if(forgeMeltArmed === id){ forgeMeltArmed = null; try{ renderForge(); }catch(e){} } }, 6000); return; }
    forgeMeltArmed = null; const uid = forgeUid(id);
    await sync2ReadBeforeSpend([id]);
    if(uid && !(myCardCopies[id] || []).some(c=> c && c.uid === uid)){ renderForge(); return; }
    const v = meltCard(id, uid); if(!v){ denyShake(meltBtn); renderForge(); return; }
    fxHook('forgeMelt', document.querySelector('#anvilStage .forge-preview'), v);
    try{ SoundKit.disenchant(); }catch(e){} renderForge(); showToast(TX('toast.melted-down-back', {dust: v.dust, v2: v.gold ? ' and ' + v.gold + ' Maple Leaves' : ''}), 'ok'); });
  const preBtn = document.getElementById('forgePrestigeBtn');
  if(preBtn) preBtn.addEventListener('click', ()=> forgePrestige(preBtn));
  root.querySelectorAll('[data-promote]').forEach(b=> b.addEventListener('click', ()=>{ if(forgeBusy) return; forgePromotePick = b.dataset.promote; renderForge(); }));
  const proBtn = document.getElementById('forgePromoteBtn');
  if(proBtn) proBtn.addEventListener('click', ()=> forgePromote(proBtn));
  root.querySelectorAll('[data-forgemode]').forEach(b=> b.addEventListener('click', ()=>{ if(forgeBusy) return; forgeMode = b.dataset.forgemode; if(forgeFilter==='max' || forgeFilter==='leveled') forgeFilter = 'all'; renderForge(); }));
  const rfBtn = document.getElementById('forgeRefineBtn');
  if(rfBtn) rfBtn.addEventListener('click', ()=> forgeRefine(rfBtn));
  root.querySelectorAll('[data-enchant]').forEach(b=> b.addEventListener('click', ()=> forgeEnchant(b)));
  root.querySelectorAll('[data-gem-fuse]').forEach(b=> b.addEventListener('click', ()=> forgeGemFuse(b)));
  { const sr = document.getElementById('forgeSocketRemoveBtn'); if(sr) sr.addEventListener('click', ()=> forgeSocketRemove(sr)); }
  if(forgeMode==='smith') wireBlacksmith(root);
}
function skirmishDropRarityRoll(mapNo, rng){
  rng = rng || Math.random;
  const row = SKIRMISH_DROP_RARITY.find(([from])=> (mapNo || 0) >= from)[1], ladder = RARITY_DEFS.filter(r=> !r.as && r.key !== 'starter').map(r=> r.key);
  let base = row[0][0], r = rng(); for(const [k, p] of row){ if(r < p){ base = k; break; } r -= p; }
  const i0 = ladder.indexOf(base), s = rng(); let i = i0;
  if(s < SKIRMISH_DROP_SHIFT) i = Math.max(0, i0 - 1); else if(s < 2 * SKIRMISH_DROP_SHIFT){ i = i0 + 1; if(rng() < SKIRMISH_DROP_SHIFT) i++; }
  return {base, rar: ladder[Math.min(i, ladder.length - 1)]};
}
function isTicketedDungeonFight(mapId){ try{ return isDailyDungeonMap(CONQUEST_MAPS.find(m=> m.id === mapId)); }catch(e){ return false; } }
function res3ForgeTabOpen(k, mapOverride){
  if((typeof adminModeEnabled !== 'undefined' && adminModeEnabled) || (typeof devModeEnabled !== 'undefined' && devModeEnabled)) return true;
  const need = mapOverride != null ? mapOverride : RES3_FORGE_TAB_MAP[k]; if(need == null) return true;
  let reach = 999; try{ reach = playerMapReach(); }catch(e){} return reach >= need;
}
function socketGemName(k){ const p = gemParts(k); if(p.length > 1) return p.map(socketGemName).join(' + '); const m = socketKind(k); return m ? TX('ui.h1-gem-' + m.id) : String(k || ''); }
function fuseCreditReach(id, L, credit){
  const c = {dust: Math.max(0, (credit && credit.dust) | 0), gold: Math.max(0, (credit && credit.gold) | 0)}; let to = L | 0;
  if(to < 1) return {to, pct: 0};
  while(to < 10){ const raw = levelUpCostRaw(to, id);
    if(c.dust >= raw.dust && c.gold >= raw.gold){ c.dust -= raw.dust; c.gold -= raw.gold; to++; continue; }
    return {to, pct: Math.max(0, Math.min(1, Math.min(raw.dust ? c.dust / raw.dust : 1, raw.gold ? c.gold / raw.gold : 1)))}; }
  return {to, pct: 0};
}
function promotionTargets(id){ const d = getCardDefs()[id], defs = getCardDefs(); return d && Array.isArray(d.promotesTo) ? d.promotesTo.filter(t=> defs[t]) : []; }
function nav5Wire(root){
  root.querySelectorAll('[data-n5]').forEach(b=> b.addEventListener('click', ()=>{ const t = NAV3_TABS.find(x=> x.k === b.dataset.n5); if(nav3Locked(t)){ showToast(TX('toast.that-opens-up-later-keep-pushing')); return; } t.go(); }));
  const a = root.querySelector('#homeAscendBtn'); if(a) a.addEventListener('click', ()=>{ const p = homePlaces().find(x=> x.k === 'exp'); if(p) p.go(); else { denyShake(a); showToast(TX('toast.that-opens-up-later-keep-pushing')); } });
  const x = root.querySelector('#homeExploreBtn'); if(x) x.addEventListener('click', ()=>{ if(matchState && !matchState.over){ homeGo('play'); return; }
    if(!(loadTutorialDone() || adminModeEnabled || devModeEnabled)){ if(!loadFactionChoice()) showFactionScreen(); else beginTutorialStage(loadTutorialStage()); return; }
    if(!matchState && loadTutorialDone() && loadResumeSnapshot()){ if(!resumeAbandonedMatchNow()) renderHome(); return; }
    const nf = homeNextFight(); if(nf){ conquestSelectedMap = nf.map.id; conquestSelectedNodeKey = null; } homeGo('play'); });
}
function renameTickets(){ try{ return Math.max(0, Math.floor(Number(localStorage.getItem(RENAME_TICKET_KEY)) || 0)); }catch(e){ return 0; } }
function shopTicketFull(){ return renameTickets() >= RENAME_TICKET_CAP; }
function addRaidBonusTickets(n){ const v = Math.max(0, raidBonusTickets() + Math.round(Number(n) || 0)); try{ localStorage.setItem(RAID_BONUS_TICKET_KEY, String(v)); }catch(e){} return v; }
function itemResultText(id, r){
  r = r || {}; const k = r.k || 0, s = k === 1 ? '' : 's';
  switch(id){
    case 'draught': return `Your bramble heals ${r.n || 0}.`;
    case 'kindling': return '+1 Lumber.';
    case 'scoutmap': return `You draw ${r.n || 0} card${r.n === 1 ? '' : 's'}.`;
    case 'firepot': return `3 fire damage to ${k} enemy unit${s}${r.dead ? ` (${r.dead} burn${r.dead === 1 ? 's' : ''} away)` : ''}.`;
    case 'honeycake': return `${k} of your unit${s} heal${k === 1 ? 's' : ''} (+${r.n || 0} Health).`;
    case 'whetstone': return `${k} unit${s} hit +1 on their next swing.`;
    case 'caltrops': return `${k} enemy unit${s} wait${k === 1 ? 's' : ''} 1 round longer.`;
  }
  return (ITEM_DEFS[id] || {}).desc || '';
}
function wildpathLearn(id){ const n = WILDPATH_TREES.flatMap(t=> t.nodes).find(x=> x.id === id); if(!n || wildpathCanLearn(n) !== 'ok') return false; const r = wildpathRanks(); r[id] = (r[id]||0) + 1; try{ localStorage.setItem(WILDPATH_KEY, JSON.stringify(r)); }catch(e){} if(n.card) c18StarPathGrant(n);   return true; }
function tavernBeerHTML(){ const b = myCurrencies.beer||0;
  return `<div class="tv-beer" aria-label="Beer: ${b} of ${BEER_CAP}">${Array.from({length: BEER_CAP}, (_, i)=> `<i class="${i < b ? 'on' : ''}" aria-hidden="true">🍺</i>`).join('')} <span>${b}/${BEER_CAP} Beer</span></div>
    <p class="panel-sub" style="text-align:center; margin:0 0 4px;"><small>A Beer every Monday, and one for each of the first two weekly quest tiers you finish.</small></p>`; }
function packMerchant(p){ return p ? FEATURE_SPOTS.find(sp=> sp.merchant && sp.pack === p.id) || null : null; }
function shopsTitle(){ return merchantsUnlocked().length >= 2 ? 'Shops' : 'The Traveller’s Cart'; }
function adminCurrencyTap(kind){
  if(!adminModeEnabled || !adminAllowed() || !CURRENCY_META[kind]) return null;
  const from = Math.max(0, Math.floor(Number(myCurrencies[kind]) || 0)), to = adminCurrencyTapNext(from);
  myCurrencies[kind] = to; saveCurrencies();
  try{ logTxn({action:'adminCurrencyTap', source:'Admin', currency: kind, before: from, after: to}); }catch(e){}
  return {from, to};
}
function shopCounterIntoView(c){
  try{ requestAnimationFrame(()=>{ const r = c.getBoundingClientRect(), vh = window.innerHeight || document.documentElement.clientHeight;
    if(r.bottom > vh - 8 || r.top < 0) c.scrollIntoView({block: r.height > vh - 16 ? 'start' : 'end', behavior: reducedMotion() ? 'auto' : 'smooth'}); }); }catch(e){}
}
function cartDoodadsHTML(){
  return `<div class="cart-doodads" aria-hidden="true"><i class="cd-lantern is-l"></i><i class="cd-lantern is-r"></i>
    <div class="cd-floor"><i class="cd-crate"></i><i class="cd-sack"></i><span class="cd-folk">${pixelSpriteSVG('mouse')}</span><i class="cd-barrel"></i><i class="cd-crate is-r"></i></div></div>`;
}
function nav1ShopTabsHTML(){ const prem = shopMode === 'premium';
  return `<div class="nav1-shop-tabs" role="tablist" aria-label="${escapeAttr(TX('ui.nav1-shop-tabs'))}">${[['normal', '🛒', TX('ui.shop1-normal')], ['premium', '🍂', TX('ui.shop1-premium')]].map(([k, ico, name])=> { const on = prem === (k === 'premium');
    return `<button type="button" class="btn small ${on ? 'primary' : ''}" role="tab" data-nav1shop="${k}" aria-selected="${on}"><span aria-hidden="true">${ico}</span> ${escapeHtml(name)}</button>`; }).join('')}</div>`; }
function nestBuiltCount(n){
  n = n || nestState();
  if(n.built == null){
    let reach = 0; for(let i = 1; i < NEST_LEGACY_MAPS.length && nestLegacyReached(NEST_LEGACY_MAPS[i]); i++) reach = i;
    n.built = Math.max(0, Math.min(reach, nestPlaced(n).length - 1)); saveNestState(n);
  }
  return Math.max(0, Math.min(NEST_UNLOCKS.length - 1, n.built | 0));
}
function nurtureCostFor(id){ const n = id ? (nestSpeciesCounts()[nestSpeciesOf(id)] || 0) : 0; return Object.assign({}, NURTURE_COST, {kibble: Math.min(NURTURE_KIBBLE_CAP, NURTURE_COST.kibble + n)}); }
function nestPicDef(e){ const defs = getCardDefs(); return e.kind === 'baby' ? defs[NEST_BABY_ART[e.type] || NEST_BABY_ART.woodland] : defs['egg-' + (EGG_KINDS[e.kind] ? e.kind : 'woodland')]; }
function nestKeeperHTML(){
  const n = nestState(), defs = getCardDefs();
  const nurse = n.nurse && defs[n.nurse];
  const fmt = ms=>{ const t = Math.max(1, Math.ceil(ms/60e3)), h = Math.floor(t/60), m = t%60; return h ? `${h}h ${m}m` : `${m}m`; };
  const open = nestSlotsOpen(n), nx = nextNestUnlock(n);
  const lay = nestSlotLayout(n), items = lay.slots, waiting = lay.waiting, packed = nestPackedEggs(n);
  const due = i=> i >= open ? Infinity : items[i] ? Math.max(0, items[i].hatchAt - Date.now()) : packed.length ? 1 : 9e15;
  const top = items.length ? items.map((e, i)=> i).sort((a, b)=> due(a) - due(b))[0] : 0, H = i=> i === top ? ' is-hero' : '';
  const nests = Array.from({length: NEST_SLOTS}, (_, i)=>{ const e = items[i];
    if(i >= open){
      const u = NEST_UNLOCKS[i], isNext = nx && nx.i === i, mapName = (CONQUEST_MAPS.find(m=> m.id === mapIdAt(u.map)) || {}).name || '';
      if(isNext && nx.reached) return `<button type="button" class="hay-nest is-locked is-buildable ${nx.affordable ? '' : 'is-poor'}" data-nest-build="1" aria-label="${escapeAttr(`Build this nest: ${nx.cost.gold||0} Maple Leaves and ${nx.cost.dust||0} Magic Dust`)}"><span class="hay"></span><span class="nest-lock" aria-hidden="true">🔨</span><small class="nest-time nest-cost">${mapleLeafIconHTML()}${nx.cost.gold||0} ✨${nx.cost.dust||0}</small></button>`;
      void u; void mapName;
      return `<button type="button" class="hay-nest is-locked is-shadow ${isNext ? 'is-next' : ''}" data-nest-locked="${i}" title="${escapeAttr(TX('ui.ui21-nest-discovery'))}" aria-label="${escapeAttr(TX('ui.ui21-nest-discovery'))}"><span class="hay"></span></button>`;
    }
    if(!e) return `<button type="button" class="hay-nest is-empty${H(i)}" data-nest-empty="${i}" aria-label="An empty nest: set an egg or nurture a card"><span class="hay"></span><span class="nest-plus" aria-hidden="true">＋</span>${i === top ? `<small class="nest-time">${escapeHtml(TX('ui.ne-pick-title'))}</small>` : ''}</button>`;
    if(e.kind === 'nurture'){ const cd = defs[e.cardId] || {}, left = e.hatchAt - Date.now(), pct = Math.max(0, Math.min(100, Math.round((Date.now() - e.laidAt) / Math.max(1, e.hatchAt - e.laidAt) * 100)));
      return `<button type="button" class="hay-nest is-nurture ${left<=0 ? 'is-ready' : ''}${H(i)}" style="--p:${pct}" data-nurture="${escapeAttr(e.id)}" ${left>0 ? 'aria-disabled="true"' : ''} aria-label="${escapeAttr((cd.name||'A card') + (left>0 ? ' is being nurtured' : ' is ready'))}">
        <span class="hay"></span><span class="nest-thing">${nestPicHTML(cd, cd.icon || '🌱')}</span><span class="nest-type" title="Nurturing">🌱</span><small class="nest-time">${left>0 ? escapeHtml(fmt(left)) : 'Lv 1!'}</small><span class="nest-ring" aria-hidden="true"></span></button>`; }
    const t = NEST_TYPES[nestItemType(e)] || NEST_TYPES.woodland, left = e.hatchAt - Date.now(), baby = e.kind==='baby', k = EGG_KINDS[e.kind];
    const pct = Math.max(0, Math.min(100, Math.round((Date.now() - e.laidAt) / Math.max(1, e.hatchAt - e.laidAt) * 100)));
    return `<button type="button" class="hay-nest ${left<=0 ? 'is-ready' : ''} ${baby ? 'is-baby' : 'is-egg'}${H(i)}" style="--p:${pct}" data-egg="${escapeAttr(e.id)}" ${left>0 ? 'aria-disabled="true"' : ''} aria-label="${escapeAttr((baby ? 'A rescued ' + t.name.toLowerCase() + ' baby' : (k ? k.name : 'An egg')) + ' — ' + t.name + ' type, ' + (left>0 ? 'ready in ' + fmt(left) : 'ready now'))}">
      <span class="hay"></span><span class="nest-thing">${nestPicHTML(nestPicDef(e), baby ? '🐣' : (k ? k.icon : '🥚'))}</span><span class="nest-type" title="${escapeAttr(t.name)} type">${t.icon}</span>
      <small class="nest-time">${left>0 ? escapeHtml(fmt(left)) : (baby ? 'Grown!' : 'Hatch!')}</small><span class="nest-ring" aria-hidden="true"></span></button>`; }).join('');
  return `<section class="hatchery" aria-label="Hatchery">
      <div class="hatch-nests">${nests}</div>
      <div class="hatch-side">
        <button type="button" class="nest-chip" id="nestNurseBtn" title="${nurse ? 'Swap' : 'Choose'}">🧑‍🍼 ${nurse ? `<span class="nk-card">${escapeHtml(nurse.name)}</span> ${nurseChipHTML(n.nurse)}` : '<span>Nurse master</span> ＋'}</button>
        ${packed.length ? `<span class="nest-chip">🎒 ${packed.length}</span>` : ''}${waiting.length ? `<span class="nest-chip">🧺 ${waiting.length}</span>` : ''}
        <details class="nest-more"><summary class="nest-chip" aria-label="${escapeAttr(TX('ui.uisw1-nest-about'))}">ⓘ</summary><div>
        <div class="nk-nurse">${nurse ? `<small class="nk-speed">${NURSE_ICON} Nursing ${nurseMasteryOf(n.nurse)}: the nests work ${Math.round((1 - nurseTimeFactor()) * 100)}% faster.</small><small class="nk-speed ne-nurse-note">${escapeHtml(TX('ui.ne-nurse-note'))}</small>${''  }` : `<small>None yet: Unique cards and up (and the Wandering Traveller) can tend the nests. Their ${NURSE_ICON} Nursing mastery makes eggs hatch and cards train faster.</small>`}</div>
        <p class="hatch-help">Every egg and baby shows its <b>type</b>. What it grows into is a surprise of that type, Common to Rare. Eggs come from the road; babies are rescued after fights.</p>
        <p class="hatch-help nest-count">🪺 <b>${open}</b> of ${NEST_SLOTS} nests built.${nx ? (nx.reached ? ` The next one can be built now: ${mapleLeafIconHTML()}${nx.cost.gold||0} and ✨${nx.cost.dust||0}.` : ' ' + escapeHtml(TX('ui.ui21-nest-next-discovery'))) : ''}</p>${''  }
        ${waiting.length ? `<p class="hatch-wait">🧺 ${waiting.length} more waiting in the basket for a free nest.</p>` : ''}
        ${packed.length ? `<p class="hatch-wait">🎒 ${packed.length} egg${packed.length===1?'':'s'} in your pack. Tap an empty nest to set ${packed.length===1?'it':'one'} down.</p>` : ''}
        <p class="hatch-help">🌱 ${escapeHtml(TX('ui.ne-young-help-side'))}</p>${''  }
        ${n.eggs.length ? '' : '<p class="hatch-wait">The nests are empty. Rumour says the third map hides an egg, and every fight might turn up a lost baby.</p>'}
        </div></details>
      </div>
    </section>`;
}
function rollBonusCopy(r, source){
  const d = r && getCardDefs()[r.id]; if(!d || isFactionPoolDef(d)   || Math.random() >= bonusCopyChance(d.rarity)) return false;
  try{ unlockCardForPlayer(r.id, source, {foil: !!r.foil, finish: r.finish || undefined, shiny: !!r.shiny}); }catch(e){ return false; }
  r.bonusCopy = true; return true;
}
function factionTrackPool(){ const fp = FACTION_PACKS[myFactionPackId()]; return fp ? factionPackPool(fp, 'own') : []; }
function factionRarityOpen(rarity, ctx){
  if(roadNever(rarity)) return false;
  const g = FACTION_RARITY_GATES[factionRarityKey(rarity)]; if(!g) return false;
  const map = ctx && ctx.map != null ? ctx.map : trackMapReached();
  if(!(map >= g.map)) return false;
  if(!g.side) return true;
  if(ctx && Array.isArray(ctx.sides)) return ctx.sides.includes(g.side);
  try{ return typeof conquestMapCleared === 'function' && conquestMapCleared(g.side); }catch(e){ return false; }
}
function faction2Choice(){ let ch = null; try{ ch = loadFactionChoice(); }catch(e){} return ch === 'hummingbirds' || ch === 'both' ? ch : 'otters'; }
function faction2Owed(st, r, choice){ const out = {}, defs = getCardDefs(); faction2TrackAhead(r || faction2Reached(st), choice).forEach(e=>{ out[e.id] = (out[e.id] || 0) + faction2Copies(defs[e.id]); }); return out; }
function faction2TrackStep(st, step, choice){
  const defs = getCardDefs(), ids = [];
  faction2TrackAt(step, choice).forEach(e=>{ const d = defs[e.id]; if(!d) return; const n = Math.min(faction2Copies(d), Math.max(0, st.left[e.id] | 0));
    for(let k = 0; k < n; k++){ factionTakeOut(st, e.id); ids.push(e.id); } });
  return ids;
}
function faction2TrackGrant(mapNo){
  if(mapNo == null || !(mapNo >= 0)) return [];
  const st = loadFactionPool(), from = (st.trackTo != null ? st.trackTo : mapNo - 1) + 1, ids = [];
  FACTION2_TRACK.otters.forEach(([step])=>{ if(typeof step === 'number' && step >= from && step <= mapNo) ids.push(...faction2TrackStep(st, step)); });
  st.trackTo = Math.max(st.trackTo != null ? st.trackTo : -1, mapNo); saveFactionPool(st);
  return ids.filter(id=> grantOne(id, 'factionTrack'));
}
function factionCardsOfMine(){
  const defs = getCardDefs(), fp = FACTION_PACKS[myFactionPackId()]; if(!fp) return [];
  const want = fp.faction === 'hummingbirds' ? 'tribes' : '';
  return Object.keys(defs).filter(id=>{ const d = defs[id]; if(!d || d.token || d.test || isUnattainable(d)) return false; const src = cardSourceOf(d); if(src.kind !== 'pack' || (parseInt(src.tier, 10)||1) !== 11) return false; const side = src.side || ''; return side === want || side === 'shared'; });
}
function saveNodeField(mapId, nodeKey, field, value){
  const e = nodePatchFor(mapId);
  if(isAddedNode(mapId, nodeKey)) e.added = e.added.map(n=> n.key === nodeKey ? Object.assign({}, n, {[field]: value}) : n);
  else e.patches[nodeKey] = Object.assign({}, e.patches[nodeKey] || {}, {[field]: value});
  nodeEdits[mapId]._localAt = Date.now(); persistNodeEdits(); applyNodeEdits(); try{ publishNodeEdits(mapId); }catch(e){}
}
function journeysOpen(){ if(JOURNEYS_HIDDEN && !journeysAdminOnly()) return false; const i = mainConquestMaps().findIndex(m=> m.id === 'ml'); try{ return i >= 0 && isMapUnlocked(mainConquestMaps()[i], loadConquestProgress()); }catch(e){ return false; } }
function subfactionTrackPool(id){ const fp = FACTION_PACKS[id]; return fp ? factionPackPool(fp, 'own') : []; }
function armouryOpen(){ try{ if(featureUnlocked('deck')) return true; const sp = FEATURE_SPOTS.find(x=> x.key === 'deck'); return !!(sp && spotAvailable(sp, loadConquestProgress())); }catch(e){ return true; } }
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
async function createGuild(name, tag, icon){
  if(!sbClient || !cloudUserId) return {error:'Not signed in.'};
  const { data, error } = await sbClient.from('guilds').insert({name, tag, icon: icon||'🛡️', created_by: cloudUserId}).select().maybeSingle();
  if(error) return {error: /duplicate|unique/i.test(error.message) ? 'That guild name or tag is already taken.' : error.message};
  if(!data) return {error: TX('net.something-went-wrong')};
  let { error: memberErr } = await sbClient.from('guild_members').insert({guild_id: data.id, profile_id: cloudUserId, role:'owner'});
  if(memberErr) ({ error: memberErr } = await sbClient.from('guild_members').insert({guild_id: data.id, profile_id: cloudUserId, role:'owner'}));
  if(memberErr){
    let removed = false;
    try{ const { data: gone, error: delErr } = await sbClient.from('guilds').delete().eq('id', data.id).eq('created_by', cloudUserId).select('id'); removed = !delErr && !!(gone && gone.length); }catch(e){}
    if(removed) return {error: TX('net.guild-create-rolled-back', {err: netErrText(memberErr)})};
    guildBrowseList = null;
    return {error: TX('net.guild-create-half-done', {name: data.name, err: netErrText(memberErr)}), halfDone: true};
  }
  return {data};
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
function savePersonal(p){ try{ localStorage.setItem(PERSONAL_KEY, JSON.stringify(p)); }catch(e){} try{ livePushProgress(true); }catch(e){} }
function res4MonthName(key){ try{ const [y, m] = String(key).split('-').map(Number); return new Date(y, m - 1, 1).toLocaleString(undefined, {month:'long'}); }catch(e){ return key; } }
function res4TrailSave(st){ try{ localStorage.setItem(RES4_TRAIL_KEY, JSON.stringify(st)); }catch(e){} }
function res4TrailRewardParts(r){
  const out = [], cur = k=> (CURRENCY_META[k] || {});
  ['gold', 'dust', 'kibble', 'metal'].forEach(k=>{ if(r[k]) out.push({k, icon: k === 'gold' ? '🍁' : cur(k).glyph || '', n: r[k], name: r[k] + ' ' + (window.i18 ? i18(cur(k).label || k) : (cur(k).label || k))}); });
  if(r.kit) out.push({k:'kit', icon:'🧰', n: r.kit, name: TX('ui.res4-rw-kit', {n: r.kit})});
  if(r.capsule) out.push({k:'capsule', icon:'🔋', n: 0, name: TX('ui.res4-rw-capsule', {n: ENERGY_CAPSULE_AMOUNT})});
  if(r.ticket) out.push({k:'ticket', icon:'🎫', n: 0, name: TX('ui.res4-rw-ticket')});
  if(r.pack){ const p = getShopPacks().find(x=> x.id === res4PackTierId()) || {}; out.push({k:'pack', icon: p.icon || '📦', n: 0, name: TX('ui.res4-rw-pack', {name: p.name || ''})}); }
  if(r.faction){ const f = FACTION_PACKS[myFactionPackIdSafe()] || {}; out.push({k:'faction', icon: f.icon || '🦦', n: 0, name: f.name || TX('ui.res3-lt-faction')}); }
  if(r.chest){ const p = getShopPacks().find(x=> x.id === 'silver') || {}; out.push({k:'chest', icon: p.icon || '🐚', n: 0, name: TX('ui.res4-rw-chest', {name: p.name || ''})}); }
  if(r.title) out.push({k:'title', icon:'🏷️', n: 0, name: TX('ui.res4-rw-title')});
  return out;
}
function res4TrailGrantPack(kind){
  if(!armouryOpen()){ holdPackForArmoury({kind:'res4trail', id: kind}); return; }
  if(kind === 'faction'){ grantFactionPack(myFactionPackId(), 1); return; }
  const base = getShopPacks().find(p=> p.id === (kind === 'chest' ? 'silver' : res4PackTierId())); if(!base) return;
  const name = kind === 'bonus' ? TX('ui.res4-trail-chest') : TX('ui.res4-tr-pack-name', {name: base.name});
  const pack = Object.assign({}, base, {cards: kind === 'chest' ? 5 : 3, metal:0, kroon:0, endReward:true, name});
  const o = purchasePackOnce(pack, true, {newFirst: true, gated: true}); if(!o) return;
  saveCurrencies(); if(o.leveledId) saveCardLevels(); try{ bumpQuestCounter('packsOpened', 1); }catch(e){}
  queuePackReveal(pack, o);
}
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
  try{
    Social.friendSub = sbClient.channel('bw-me-'+cloudUserId)
      .on('postgres_changes', {event:'*', schema:'public', table:'friendships', filter:`addressee_id=eq.${cloudUserId}`}, p=>{ socialRefresh().then(()=>{ if(p.eventType==='INSERT' && p.new && p.new.status==='pending') showToast(TX('toast.new-friend-request-open-friends-to')); }); })
      .on('postgres_changes', {event:'*', schema:'public', table:'friendships', filter:`requester_id=eq.${cloudUserId}`}, p=>{ socialRefresh().then(()=>{ if(p.eventType==='UPDATE' && p.new && p.new.status==='accepted') showToast(TX('toast.friend-request-accepted'), 'ok'); }); })
      .on('postgres_changes', {event:'INSERT', schema:'public', table:'match_invites', filter:`to_id=eq.${cloudUserId}`}, ()=> socialLoadInvites())
      .on('postgres_changes', {event:'UPDATE', schema:'public', table:'match_invites', filter:`to_id=eq.${cloudUserId}`}, ()=> socialLoadInvites())
      .on('postgres_changes', {event:'UPDATE', schema:'public', table:'match_invites', filter:`from_id=eq.${cloudUserId}`}, p=> onMyInviteUpdated(p.new))
      .subscribe();
  }catch(e){}
  socialLoadInvites();
  try{ gdListenInvites(); }catch(e){}
  const beat = ()=>{ if(!sbClient || !cloudUserId || document.hidden) return; Social.beatAt = Date.now();
    sbClient.from('profiles').update({last_seen_at: new Date().toISOString()}).eq('id', cloudUserId).then(()=>{}, ()=>{});
    if(currentTab==='friends') net1RefreshFriendsSeen(); };
  Social.beat = beat; beat(); Social.heartbeat = bwLoop(beat, 120000);
}
async function net1RefreshFriendsSeen(force){
  if(!sbClient || !Social.ready || (!force && Date.now() - (Social.seenAt || 0) < 60000)) return;
  Social.seenAt = Date.now();
  const ids = socialBuckets().friends.map(f=> f.other.id).filter(Boolean);
  try{
    for(let i = 0; i < ids.length; i += 100){
      const { data, error } = await sbClient.from('profiles').select('id, last_seen_at').in('id', ids.slice(i, i + 100));
      if(error) return;
      (data || []).forEach(p=>{ const c = Registry.users._cache.get(p.id); if(c) c.last_seen_at = p.last_seen_at; });
    }
  }catch(e){ return; }
  Social.online = net1OnlineFromSeen(ids.map(id=> Registry.users._cache.get(id)), Date.now());
  if(currentTab==='friends') renderFriendsListOnly();
}
function renderFriendsListOnly(){ const el = document.getElementById('frLists'); if(el){ el.innerHTML = friendsListHTML(); } }
async function socialLoadInvites(){
  if(!Social.ready) return;
  const since = new Date(Date.now() - 15*60000).toISOString();
  const { data } = await sbClient.from('match_invites').select('*').eq('to_id', cloudUserId).eq('status','pending').gte('created_at', since).order('created_at', {ascending:false});
  Social.incomingInvites = data || [];
  await Registry.users.get(Social.incomingInvites.map(i=>i.from_id));
  refreshFriendsBadge();
  showInviteBanner();
}
function marketCopyFrom(id, e, c){
  c = c || {foil: false}; const b = copyBaseLevelOf(id), L = Math.max(0, Math.min(LIMIT_BREAK_LEVEL, e.l == null ? b : e.l | 0)), i = Math.min(L, Math.max(0, e.i | 0));
  copyRekey(id, c, e.u); c.level = L; if(L < b) c.hatch = 1; else delete c.hatch; if(i > 0) c.free = i; else delete c.free;
  if(e.f){ c.foil = true; if(typeof e.f === 'string' && /^[a-z]{2,12}$/.test(e.f)) c.finish = e.f; } if(e.s) c.shiny = true;
  return c;
}
async function marketClaimProceeds(){
  try{
    const { data, error } = await sbClient.rpc('claim_market_proceeds'); if(error) throw error;
    (data||[]).forEach(l=>{ const net = marketNet(l.price); grantCurrency(l.currency, net); const d = Registry.card(l.card_id); showToast(TX('toast.sold-for', {v1: d?d.name:'a card', net, v3: (CURRENCY_META[l.currency]||{}).label||l.currency}), 'ok'); });
  }catch(e){}
}
function switchTab(tab, covered){
  if(tab === 'deck' && matchState && !matchState.over) return;
  if(!covered && !matchState && typeof currentTab !== 'undefined' && currentTab && tab !== currentTab && !(currentTab === 'deck' && deckDirty) && !tutorialGateBlocks(tab) && (tab === 'home' || tab === 'play' || tabOpen(tab))
     && ['shop','nest','codex','deck','stomp','inventory'].includes(tab) && !(tab === 'codex' && codexSubTab === 'forge') && !placeCoverPending){
    placeSwap(tab, tab === 'shop' && shopMode === 'premium' ? 'premium' : tab, ()=> switchTab(tab, true)); return;
  }
  if(placeCoverPending && !covered){ placeCoverPending.swap = ()=> switchTab(tab, true); if(!['shop','nest','codex','deck','stomp','inventory'].includes(tab)) try{ BramblewoodPlaces.jump(); }catch(e){} return; }
  if(tab === 'inventory'){ openInventory(); return; }
  tabSwitchSeq++; pageBackOverride = null; bwSheetClose(); cxSideClose(true);
  if(!covered && tab !== (typeof currentTab !== 'undefined' ? currentTab : null)) { const from = currentTab; setTimeout(()=>{ if(from === 'trail' && currentTab === 'play' && playSubTab === 'conquest') return; uxbPageEnter(currentTab === 'trail' ? document.querySelector('.tr-page') : document.getElementById('view-' + currentTab)); }, 0); }
  if(tab !== (typeof currentTab !== 'undefined' ? currentTab : null) && document.getElementById('signInBanner')) hideSignInBanner();
  if(tab !== (typeof currentTab !== 'undefined' ? currentTab : null)) rel3CloseOnTabChange();
  setTimeout(()=>{ try{ pl2MapViewed(); }catch(e){} }, 0);
  if(tab !== (typeof currentTab!=='undefined' ? currentTab : null)) forgeReadyUsed = false;
  if(tab !== 'play') try{ caveScreenOff(); }catch(e){}
  if(tab !== 'play' && !matchState) matchReturnSpot = null;
  if(typeof currentTab!=='undefined' && currentTab==='deck' && tab!=='deck' && deckDirty){ deckLeaveGuard(()=> switchTab(tab)); return; }
  if(typeof currentTab!=='undefined' && currentTab==='deck' && tab!=='deck') endDeckDraft();
  currentTabBeforeSwitch = (typeof currentTab!=='undefined') ? currentTab : null;
  if(tab === 'profile' && currentTabBeforeSwitch && currentTabBeforeSwitch !== 'profile' && !isSignedIn()) fix3AuthReturn = {tab: currentTabBeforeSwitch, sub: (typeof playSubTab!=='undefined' ? playSubTab : null), map: (typeof conquestSelectedMap!=='undefined' ? conquestSelectedMap : null)};
  let leftForge = false;
  if(currentTabBeforeSwitch === 'codex' && tab !== 'codex' && codexSubTab === 'forge'){ codexSubTab = 'browse'; leftForge = true; }
  if(tutorialGateBlocks(tab)){ showToast(TX('toast.finish-the-tutorial-first-it-only')); tab = 'home'; }
  if(tab!=='play') exitConquestImmersive();
  if(tab!=='home' && tab!=='play' && !tabOpen(tab)){ showToast(TX('toast.that-opens-up-later-keep-pushing')); tab = 'play'; playSubTab = 'conquest'; }
  try{ document.body.dataset.tab = tab; }catch(e){}
  if(tab!=='play' || playSubTab!=='conquest') document.body.classList.remove('cq-node-focus');
  if(tab!=='play'){ const aw = document.getElementById('appWrap'); if(aw) aw.classList.remove('cq-hud', 'cq-no-tabs'); document.body.classList.remove('conquest-full', 'play-full', 'play-ex'); }
  if(tab==='deck' && currentTabBeforeSwitch!=='deck'){ try{ deckHeroView = false; }catch(e){} }
  if(tab!=='deck' && currentTabBeforeSwitch==='deck'){ try{ restoreMainDeck(); }catch(e){} }
  if(tab==='deck' && currentTabBeforeSwitch!=='deck'){ if(!deckOpenBuilderOnce){ deckShowList = true; deckEditingId = null; } deckOpenBuilderOnce = false; }
  currentTab = tab;
  syncTextFilterPage();
  try{
    const place = PLACES[tab];
    if(tab==='home') Ambience.play('home'); else if(place && place.ambience) Ambience.play(place.ambience); else if(tab!=='play') Ambience.stop();
    Object.entries(PLACES).forEach(([t, pl])=>{ const v = document.getElementById('view-' + t); if(v){ v.classList.add(pl.cls); v.dataset.sign = pl.icon + ' ' + (window.i18 ? i18(pl.sign) : pl.sign); } });
    const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(currentTabBeforeSwitch && currentTabBeforeSwitch!==tab && !reduced && !matchState && tab!=='play'){
      const v = tab==='home' ? document.querySelector('#view-home .home-menu') : tab === 'trail' ? null   : document.getElementById('view-' + tab);
      if(v){ v.classList.remove('view-fade'); void v.offsetWidth; v.classList.add('view-fade'); setTimeout(()=> v.classList.remove('view-fade'), 320); }
    }
  }catch(e){}
  { const FEATURE = !['home','play','admin'].includes(tab);
    if(FEATURE && currentTabBeforeSwitch && currentTabBeforeSwitch !== tab && !['admin'].includes(currentTabBeforeSwitch)) pageCameFrom = {tab:currentTabBeforeSwitch, sub: (typeof playSubTab!=='undefined' ? playSubTab : null), map: (typeof conquestSelectedMap!=='undefined' ? conquestSelectedMap : null), forge: leftForge};
    refreshPageBar(tab); }
  try{ a11yPageH1(tab); }catch(e){}
  document.getElementById('view-home').hidden = tab!=='home';
  document.getElementById('view-codex').hidden = tab!=='codex';
  document.getElementById('view-play').hidden = tab!=='play';
  document.getElementById('view-deck').hidden = tab!=='deck';
  document.getElementById('view-shop').hidden = tab!=='shop';
  document.getElementById('view-nest').hidden = tab!=='nest';
  { const vpr = document.getElementById('view-promotion'); if(vpr) vpr.hidden = tab!=='promotion'; }
  { const vm = document.getElementById('view-market'); if(vm) vm.hidden = tab!=='market'; }
  document.getElementById('view-profile').hidden = tab!=='profile';
  document.getElementById('view-ranking').hidden = tab!=='ranking';
  { const va = document.getElementById('view-achievements'); if(va) va.hidden = tab!=='achievements'; }
  { const vp = document.getElementById('view-paths'); if(vp) vp.hidden = tab!=='paths'; }
  { const vt = document.getElementById('view-trail'); if(vt) vt.hidden = tab!=='trail'; }
  { const vs = document.getElementById('view-stomp'); if(vs) vs.hidden = tab!=='stomp'; }
  document.getElementById('view-guild').hidden = tab!=='guild';
  document.getElementById('view-village').hidden = tab!=='village';
  { const vf = document.getElementById('view-friends'); if(vf) vf.hidden = tab!=='friends'; }
  document.getElementById('view-admin').hidden = tab!=='admin';
  function safeRender(name, fn){ try{ fn(); }catch(e){ console.error('[Bramblewood] render'+name+'() failed:', e); } }
  if(tab==='home') safeRender('Home', renderHome);
  if(tab==='codex') safeRender('Codex', renderCodex);
  if(tab==='play') safeRender('Play', renderPlay);
  if(tab==='deck') safeRender('DeckSection', renderDeckSection);
  if(tab==='shop') safeRender('Shop', renderShop);
  if(tab==='nest') safeRender('Nest', renderNest);
  if(tab==='promotion') safeRender('Promotion', renderPromotionPage);
  if(tab==='market') safeRender('FleaMarket', renderFleaMarket);
  if(tab==='profile') safeRender('Profile', renderProfile);
  if(tab==='ranking') safeRender('Ranking', renderRanking);
  if(tab==='achievements') safeRender('Achievements', renderAchievementsPage);
  if(tab==='trail') safeRender('Trail', renderTrailPage);
  if(tab==='stomp'){ if(currentTabBeforeSwitch !== 'stomp'){ try{ const cd = document.getElementById('cardDetailOverlay'); if(cd && !cd.hidden){ cd.hidden = true; cd.innerHTML = ''; cardDetailOpenId = null; if(cardDetailUnbind) cardDetailUnbind();   } window.hideCardPop && window.hideCardPop(); }catch(e){} try{ window.scrollTo(0, 0); }catch(e){} } safeRender('Stomp', renderStomp); }
  if(tab==='paths') safeRender('Wildpaths', ()=>{ renderWildpaths.drawn = false; renderWildpaths(); });
  if(tab==='guild') safeRender('Guild', renderGuild);
  if(tab==='friends') safeRender('Friends', renderFriends);
  if(tab==='village') safeRender('Village', renderVillage);
  if(tab==='admin') safeRender('Admin', renderAdmin);
  safeRender('CommunityTabs', ()=> syncCommunityTabs(tab));
  try{ window.BramblewoodPlaces && BramblewoodPlaces.enter(tab, document.getElementById('view-' + tab), {from: currentTabBeforeSwitch, covered: covered === true}); }catch(e){}
  const wrap = document.getElementById('appWrap');
  if(wrap) wrap.classList.toggle('in-match', tab==='play' && !!matchState);
  document.body.classList.toggle('bw-in-match', tab==='play' && !!matchState);
  { const b = document.getElementById('brandHomeBtn'), t = TX('ui.nav4-main-menu'); if(b){ b.title = t; b.setAttribute('aria-label', t); } }
  try{ refreshTopbarDungeonKey(tab); }catch(e){}
  try{ ui14SyncMapNav(tab); }catch(e){}
  if(wrap){
    wrap.classList.toggle('tab-home', tab==='home');
    wrap.classList.toggle('tab-play', tab==='play');
  }
  nav3Sync();
}
function goHome(){
  playSubTab = 'conquest';
  switchTab('home');
}
function mapHeadlineHTML(map){
  const dl = isDailyDungeonMap(map) ? dungeonTicketLineHTML(map) : '';
  if(!mapHeadFolded(map)) return `<div class="conquest-scrim conquest-headline"><h3>${map.icon} ${map.name}</h3><p class="panel-sub">${map.blurb}</p>${dl}</div>`;
  const tip = TX(mapHeadOpen ? 'ui.econ3-head-hide' : 'ui.econ3-head-show');
  return `<div class="conquest-scrim conquest-headline is-chip ${mapHeadOpen ? 'is-open' : ''}"><h3 class="cqh-h"><button type="button" class="cqh-chip" aria-expanded="${mapHeadOpen}" title="${escapeAttr(tip)}" aria-label="${escapeAttr(map.name + ' · ' + tip)}"><span class="cqh-ico" aria-hidden="true">${map.icon}</span><span class="cqh-name">${map.name}</span><span class="cqh-caret" aria-hidden="true">▾</span></button></h3><p class="panel-sub">${map.blurb}</p>${dl}</div>`;
}
function mapIsOutdoors(mapId){ const k = (typeof ShaderM !== 'undefined' && ShaderM) ? ShaderM.MAP_KIND[mapId] : 0; return k !== 3 && k !== 6; }
function settingsOutsideTap(e){ const t = e.target; if(!SETTINGS_OPEN.size || (t && t.nodeType === 1 && (!t.isConnected || t.closest('.settings-wrap, [data-real="settingsBtnHud"]')))) return; if(performance.now() - settingsChangedAt < 800) return; closeAnyOpenSettingsPanel(); }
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
function rankState(kind, s){
  s = s || rankLoad(); const RK = BramblewoodRank; if(s[kind]) return RK.ensureSeason(s[kind], rankMonth());
  const st = RK.newState(kind, rankMonth()); if(kind === 'collection' && myRating !== RANK_MEAN) st.placement.prior = {mu: Math.max(50, Math.min(600, rankFromRating(myRating))), sd: RK.config().placement.returnSd};
  return st;
}
function rankPoolRating(){ return rankToRating(rankSeek('collection')); }
function rankAtLeastName(r){ const i = BramblewoodRank.config().ladder.names.findIndex(n=> n.toLowerCase() === String(r || '').toLowerCase()), st = rankState('collection'); return i >= 0 && Math.max(st.best | 0, rankLv(BramblewoodRank.shown(st))) > i; }