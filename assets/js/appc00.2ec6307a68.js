
function migrateLayoutPositions(mapId, pos){
  if(!pos || typeof pos !== 'object') return pos;
  const out = {}; Object.keys(pos).forEach(k=>{ let v = pos[k]; if(v && typeof v === 'object' && typeof v.after === 'string'){ const a = migrateNodeKey(mapId, v.after); if(a !== v.after) v = Object.assign({}, v, {after: a}); } out[migrateNodeKey(mapId, k)] = v; });
  return out;
}
function meiosisWarning(e){
  e = e || {}; if(!e.meiosis) return '';
  const others = Object.keys(e).filter(k=> k !== 'meiosis' && k !== 'triggers' && !/Hp$|N$|Grant$/.test(k) && e[k] !== false && e[k] != null).length + (Array.isArray(e.triggers) ? e.triggers.length : 0);
  return others > 2 ? `Meiosis is for simple units only: this card has ${others} other skills (2 at most).` : '';
}
function iconBarHTML(o){
  const lab = {search: TX('ui.uiux1b-search'), sort: TX('ui.uiux1b-sort'), filters: TX('ui.uiux1b-filters'), more: TX('ui.uiux1a-more')};
  const btn = (k, extra)=> `<button type="button" class="ib-btn" data-ib="${k}" ${k === 'filters' && o.filters.id ? `id="${o.filters.id}" ` : ''}aria-label="${escapeAttr(lab[k])}" title="${escapeAttr(lab[k])}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IB_SVG[k]}</svg>${extra || ''}</button>`;
  return `<div class="ib-bar${o.search && o.search.open ? ' ib-search-open' : ''}">${o.primary ? `<div class="ib-primary">${o.primary}</div>` : ''}<div class="ib-icons">${o.search ? `<span class="ib-search">${o.search.html}</span>${btn('search')}` : ''}${o.sort ? btn('sort') : ''}${o.filters ? btn('filters', o.filters.count ? `<b class="cx-fcount ib-badge">${o.filters.count}</b>` : '') : ''}${o.overflow ? btn('more') : ''}</div></div>`;
}
function transformCondName(k, tf){ return TRANSFORM_UNIT_COND_KEYS.includes(k) ? TX('ui.tfc-' + k, {n: Math.max(1, Math.round(Number(tf && tf.rounds) || 2))}) : (BLOOM_COND_NAMES[k] || k); }
function transformGainOfApp(tf){ const g = tf && tf.gain; return (g && typeof g === 'object' && Object.keys(g).length) ? g : ((tf && TRANSFORM_GAIN_APP[tf.name]) || {}); }
function transformWhenText(tf){ const w = transformCondsOf(tf).map(k=> transformCondName(k, tf)); return w.join(tf && tf.mode === 'or' ? ' or ' : ' & ') || '?'; }
function currentCardByUidSafe(u){ try{ return typeof currentCardByUid === 'function' ? currentCardByUid(u) : null; }catch(e){ return null; } }
function parseBloomText(v){ const raw = String(v||''), br = raw.match(/\{([^}]*)\}/), grant = br ? parseGrantText(br[1]) : null;
  const t = raw.replace(/\{[^}]*\}/g, ' ').toLowerCase().replace(/full moon/g, 'fullmoon'); const m = t.match(/\+?(-?\d+)\s*\/\s*\+?(-?\d+)/);
  const when = Object.keys(BLOOM_COND_NAMES).filter(k=> new RegExp('\\b' + k + '\\b').test(t.replace(m ? m[0] : '', '')));
  if(!when.length) return null; const out = {when, mode: /\bor\b/.test(t) ? 'or' : 'and'}; const hasGrant = !!(grant && Object.keys(grant).length); if(hasGrant) out.grant = grant;
  if(m){ out.atk = Math.max(0, Number(m[1])||0); out.hp = Math.max(0, Number(m[2])||0); } else if(!hasGrant){ out.atk = 2; out.hp = 2; } return out; }
function skillValSuffix(p, v){ return atSkillDefault(p, v) ? '' : valSuffix(v); }
function phaseVals(v){ return Array.isArray(v) ? [Number(v[0])||0, Number(v[1])||0] : [v===true ? 1 : (Number(v)||0), 0]; }
function eng23CrepVals(v){ const n = x=> Math.max(0, Number(x)||0);
  if(Array.isArray(v)) return v.length >= 4 ? [n(v[0]), n(v[1]), n(v[2]), n(v[3])] : [n(v[0]), n(v[1]), n(v[0]), n(v[1])];
  return v === true ? [1, 0, 0, 1]   : [n(v), 0, n(v), 0]; }
function eng23CrepApply(e, vals){ const [da, dh, na, nh] = eng23CrepVals(vals); if(!(da || dh || na || nh)) return;
  delete e.crepuscularDay; delete e.crepuscularNight; delete e.crepuscularHp;
  if(da === na && dh === nh){ e.crepuscular = da; if(dh > 0) e.crepuscularHp = dh; return; }
  e.crepuscular = true; if(da === 1 && dh === 0 && na === 0 && nh === 1) return;
  if(da || dh) e.crepuscularDay = [da, dh]; if(na || nh) e.crepuscularNight = [na, nh]; }
function giHunterText(v, e){ const h = giHunterParts(v, e); return GI_HUNTER_TX[h.vs](h.n); }
function topLevelTriggerOptions(cur){
  const familyKeys = new Set(TRIGGER_FAMILIES.flatMap(f=>f.subs.map(s=>s.key)));
  const standalone = TRIGGER_DEFS.filter(t=>!familyKeys.has(t.key) && (!t.retired || t.key === cur)).map(t=>({value:t.key, label:t.label, desc:t.desc}));
  const families = TRIGGER_FAMILIES.map(f=>({value:f.familyKey, label:f.label, desc:f.desc}));
  return [...standalone, ...families];
}
function en7TipsOn(e, base){ return ['poison', 'bleed'].filter(st=> Object.keys(EN7_TIP_APP).some(k=> EN7_TIP_APP[k].base === base && EN7_TIP_APP[k].st === st && e && e[k])); }
function thrNApp(k, e){ const v = e && e[k]; return (v === true || v == null || !(Number(v) > 0)) ? THR_APP[k].n : Math.round(Number(v)); }
function thrGrantApp(k, e){ const g = e && e[k + 'Grant']; return g && typeof g === 'object' && Object.keys(g).length ? g : {attack: 2, health: 2}; }
function eng27EncoreWhen(v){ const bc = v && typeof v === 'object' ? v : parseBloomCopyText(v); return bc && bc.when && bc.when.length ? bloomCopyToText(bc) : 'Kill'; }
function eng27GrantN(g){ return Math.max(1, Math.round(Number(g && g.n) || 2)); }
function bloom2IsTiny(defId){ const d = getCardDefs()[defId]; return !!(d && d.effects && (d.effects.tiny || d.effects.gorge  ) && !d.cardType && !d.field); }
function bloom2HugeLockFx(ev, el){ try{ if(el) floatText(el, (ev.gorge ? '🍗 ' : '🦣 ') + TX('ui.bloom2-huge-pill'), 'faded');
  const m = matchState; if(m && ev.side === (viewerHandPid(m) === 2 ? 'B' : 'A')) battleToast(TX(ev.gorge ? 'ui.sknew1-toast-gorge' : 'ui.bloom2-toast-huge'), 'warn'); }catch(e){} }
function eng50GrantChoices(){ try{ if(!bwDataReady('skill-costs')) bwData('skill-costs').then(()=>{}, ()=>{});   return (SKILL_COSTS_TABLE.actions || []).filter(a=> /^grant\.[a-z]/.test(a.id)).map(a=> a.id.slice(6)).filter(k=> PASSIVE_DEFS.some(p=> p.key === k)); }catch(e){ return []; } }
function eng30Carrier(c, defs){ const d = c && defs ? defs[c._condBase || c.defId] || defs[c.defId] : null, e = (d && d.effects) || {}; return !!(e.consecration || e.desecration); }
function cardTypes(){ const defs = getCardDefs(); if(cardTypesMemo && cardTypesMemo.defs === defs) return cardTypesMemo;
  const names = new Set(Object.keys(ARCHETYPE_ICON)), n = new Map(), X = typeof BramblewoodTaxonomy !== 'undefined' ? BramblewoodTaxonomy : null;
  Object.values(defs).forEach(d=>{ if(!d || d.token || d.test || d.derivedFrom) return; const up = new Set(); (d.archetypes || []).forEach(a=>{ names.add(a); (X ? X.ancestors(a) : [a]).forEach(k=> up.add(k)); }); up.forEach(k=> n.set(k, (n.get(k) || 0) + 1)); });
  return cardTypesMemo = {defs, list: [...names].sort(), n: a=> n.get(X ? X.key(a) : a) || 0}; }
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
function rarityRevealedForPlayer(r, reach){
  const k = ROAD_RARITY_STEPS[roadRarityStep(r)], at = RARITY_INTRO[k] || 0;
  if(reach == null){ try{ reach = trackMapReached(); }catch(e){ reach = 0; } }
  const side = Object.keys(SIDE_RARITY_INTRO).find(id=> SIDE_RARITY_INTRO[id] === k);
  if(roadNever(r)) return false;
  if(side){ if(reach >= (ROAD_MAIN_FROM[k] || ROAD_EPIC_HEROIC_FROM)) return true; try{ return typeof conquestMapCleared === 'function' && conquestMapCleared(side); }catch(e){ return false; } }
  return reach >= at;
}
function editionRootId(d){ return (d && d.hallOfFame && d.hallOfFame.baseId) || (d && d.id); }
function deckRankLabel(rank){ const rd = typeof RARITY_DEFS !== 'undefined' && RARITY_DEFS.find(r=> r.key === rank); return rd ? rd.label : rank; }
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
function sknew2LogText(ev, nm){
  if(!ev || ev.type !== 'statusFx') return null;
  if(ev.kind === 'sweepWide') return {cls:'', text:TX('ui.sknew2-log-sweep', {name: nm(ev.attDefId)})};
  if(ev.kind === 'excavate') return {cls:'', text: ev.from === 'none' ? TX('ui.sknew2-log-excavate-none', {name: nm(ev.attDefId)}) : sknew2Mine(ev) ? TX('ui.sknew2-log-excavate', {name: nm(ev.attDefId), card: nm(ev.drewDefId)}) : TX('ui.sknew2-log-excavate-foe', {name: nm(ev.attDefId)})};
  return null; }
function sknew2Mine(ev){ try{ const m = matchState; return !!m && ev.side === (viewerHandPid(m) === 2 ? 'B' : 'A'); }catch(e){ return false; } }
function amoreLiveState(c){ const lc = c ? (currentCardByUidSafe(c.uid) || c) : null; return !lc ? 'single' : lc.amoreBroken ? 'broken' : lc.amoreWith != null ? 'love' : 'single'; }
function pounceMode(v){ v = Array.isArray(v) ? (v[0] === 'n' ? v[1] : v[0]) : v; return v === 'attack' || v === 'health' ? v : null; }
function pounceWords(v){ const m = pounceMode(v); return m === 'attack' ? '&lt;Att&gt;' : m === 'health' ? '&lt;Hp&gt;' : String(numOr(Array.isArray(v) ? v[1] : v, 1)); }
function stunRounds(v){ const n = v === true ? 1 : Number(v) || 0; return n > 5 ? 1 : Math.max(1, Math.round(n)); }
function skTextHas(k){ return typeof BW_TEXT !== 'undefined' && BW_TEXT[k] != null; }
function revealAfterMet(ra){ if(!ra) return true; if(typeof adminModeEnabled !== 'undefined' && adminModeEnabled) return true;
  try{
    if(ra.map && !(typeof conquestMapCleared === 'function' && conquestMapCleared(ra.map))) return false;
    if(ra.mapNum != null){ const n = Number(ra.mapNum); if(!(loadConquestProgress().completed||[]).some(id=>{ const mid = String(id).split(':')[0]; const em = typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS.find(x=> x.id === mid) : null; if(em && em.endless && !em.sub) return false;   const k = mapNumberOf(mid); return k != null && k >= n; })) return false; }
  }catch(e){ return false; }
  return true; }
function ui23DarkBlindPip(c){ try{ const m = matchState; if(!c || !m || m.over || !m.engine || !m.engine.darkMissOf || !m.players) return '';
  let pid = null; [1, 2].forEach(p=>{ const pl = m.players[p]; if(pl && pl.row && [...pl.row.left, ...pl.row.center, ...pl.row.right].some(x=> x && x.uid === c.uid)) pid = p; }); if(pid == null) return '';
  const x = m.engine.darkMissOf(c, pid, m.players); if(!(x > 0)) return '';
  const tip = x >= 1 ? TX('ui.dark-miss-all') : TX('ui.dark-miss-share', {share: x >= 0.5 ? '1/2' : '1/4'});
  return `<span class="abadge blind ui23-darkblind" title="${escapeAttr(tip)}">${iconHTML('blind-now', '🕶️')}</span>`; }catch(e){ return ''; } }
function cardName(id){ const d = getCardDefs()[id]; return d ? `${d.icon} ${d.name}` : id; }
function persistLocalCardOverlay(){
  try{ localStorage.setItem(LOCAL_CARD_OVERLAY_KEY, JSON.stringify({liveCards, liveDeletes, liveTombstones})); }
  catch(e){   }
}
function cheat2Flag(kind, detail){
  const st = cheat2State(), now = Date.now();
  if(st.flags.some(f=> f.k === kind && now - f.at < CHEAT2_REPEAT_MS)) return null;
  const f = {k: kind, d: detail || {}, at: now, b: cheat2Build()};
  st.flags.push(f); st.flags = st.flags.slice(-50); cheat2Put(st); cheat2SoonReport();
  return f;
}
function cheat2NoteGrant(kind, amount){ if(CHEAT2_GAIN_CAP[kind] != null && amount > 0) cheat2Mem.granted[kind] = (cheat2Mem.granted[kind] || 0) + amount; }
function cheat2FightStart(deck){
  const d = {}, lv = {}, missing = [], hero = typeof HERO_ID !== 'undefined' ? HERO_ID : 'hero';
  Object.keys(deck || {}).forEach(id=>{ const n = deck[id] | 0; if(n <= 0) return; d[id] = n; if(id === hero || /[~@]/.test(id)) return;
    try{ if(typeof deckCopyEntries === 'function') lv[id] = deckCopyEntries(id, n).map(e=> e.gem ? [e.L, e.gem] : e.L); }catch(e){}
    try{ if(typeof ownedCopiesOf === 'function' && typeof getCardDefs === 'function' && getCardDefs()[id] && ownedCopiesOf(id) === 0
      && !(typeof isUnlimitedCard === 'function' && isUnlimitedCard(id))) missing.push(id); }catch(e){} });
  cheat2Mem.fight = {at: Date.now(), deck: d, lv, missing};
}
async function cheat2Report(){
  if(cheat2Mem.sending || typeof sbClient === 'undefined' || !sbClient || typeof isSignedIn !== 'function' || !isSignedIn()) return 'skip';
  const st = cheat2State(), news = st.flags.filter(f=> f.at > st.sent); if(!news.length) return 'none';
  cheat2Mem.sending = true;
  try{
    const rows = news.slice(-10).map(f=> ({kind: f.k, detail: f.d, at: new Date(f.at).toISOString(), build: f.b})), day = new Date().toISOString().slice(0, 10);
    let how = 'rpc';
    const { error } = await sbClient.rpc('report_cheat_flags', {p_flags: rows});
    if(error){
      if(!(typeof rpcMissing === 'function' && rpcMissing(error))) return 'error';
      if(st.fbDay === day) return 'later';
      const row = {category: 'other', text: '[auto] integrity notes: ' + Array.from(new Set(rows.map(r=> r.kind))).join(', '), context: {auto: 'cheat2', build: cheat2Build(), flags: rows}};
      if(typeof cloudUserId !== 'undefined' && cloudUserId) row.user_id = cloudUserId;
      const r2 = await sbClient.from('feedback').insert(row); if(r2 && r2.error) return 'error';
      how = 'feedback';
    }
    const s2 = cheat2State(); s2.sent = Math.max(s2.sent, news[news.length - 1].at); if(how === 'feedback') s2.fbDay = day; cheat2Put(s2);
    return how;
  }catch(e){ return 'error'; }
  finally{ cheat2Mem.sending = false; }
}
function standardPoolIds(){
  const defs = buildStandardDefs();
  return Object.keys(defs).filter(id=>{ const d = defs[id]; return !d.token && !d.test && !d.hero && !d.hallOfFame && d.cardType!=='materia' && !(SPELLS_SHELVED && d.cardType==='spell') && !/^dev|^event/.test(d.rarity||''); });
}
function saveStandardDeck(c){ try{ localStorage.setItem(STANDARD_DECK_KEY, JSON.stringify(c)); }catch(e){} }
function openStandardDeckBuilder(onDone){
  let counts = loadStandardDeck(), q = '';
  const defs = buildStandardDefs(), pool = standardPoolIds().sort((a,b)=> (defs[a].name||a).localeCompare(defs[b].name||b));
  let ov = document.getElementById('stdDeckOverlay');
  if(!ov){ ov = document.createElement('div'); ov.id = 'stdDeckOverlay'; ov.className = 'modal-overlay std-deck-overlay'; document.body.appendChild(ov); }
  const cap = id=> maxCopiesForRarity(defs[id].rarity);
  const rankBlock = id=> deckRankBlockFor(counts, id, defs, deckLeaderIds());
  const row = id=>{ const d = defs[id], n = counts[id]||0, rb = rankBlock(id);
    return `<div class="std-row ${n?'is-in':''}"><span class="std-name">${escapeHtml(d.name||id)}</span><span class="std-meta">${escapeHtml(d.rarity||'common')} · ${d.attack!=null?d.attack:'–'}/${d.health!=null?d.health:'–'} · ⏳${d.wait!=null?d.wait:'?'}${d.cost?` · 🪵${d.cost}`:''}</span>
      <span class="std-ctl"><button type="button" class="btn small" data-std-dec="${id}" ${n?'':'disabled'} aria-label="Remove one">−</button><b>${n}</b><button type="button" class="btn small" data-std-inc="${id}" ${n>=cap(id) || rb?'disabled':''} ${rb ? `title="${escapeAttr(deckRankLimitText(rb))}"` : ''} aria-label="Add one">+</button>${rb && n < cap(id) ? `<small class="std-limit">${escapeHtml(deckRankLimitText(rb))}</small>` : ''}</span></div>`; };
  const draw = ()=>{
    const tot = deckTotal(counts), list = pool.filter(id=> !q || (defs[id].name||id).toLowerCase().includes(q));
    const inDeck = pool.filter(id=> counts[id]);
    ov.innerHTML = `<div class="modal std-deck-modal" role="dialog" aria-labelledby="stdTitle">
      <div class="modal-head-row"><h2 id="stdTitle">🃏 Standard deck</h2><button class="modal-close-btn" id="stdClose" aria-label="Close">✕</button></div>
      <p class="panel-sub">Every card, all at Level 1. No foils or shinies. <b class="${tot===DECK_SIZE?'std-ok':'std-bad'}">${tot} / ${DECK_SIZE}</b></p>
      <div class="std-in">${inDeck.length ? inDeck.map(row).join('') : '<p class="panel-sub">Empty. Add cards below.</p>'}</div>
      <input data-text-filter autocomplete="off" type="search" class="std-search" id="stdSearch" placeholder="Search all cards" value="${escapeHtml(q)}">
      <div class="std-pool">${list.filter(id=>!counts[id]).slice(0, 400).map(row).join('')}</div>
      <div class="auth-actions"><button type="button" class="btn" id="stdCopy">Copy my Collection deck</button><button type="button" class="btn primary" id="stdDone">Done</button></div></div>`;
    ov.hidden = false;
    const close = ()=>{ saveStandardDeck(counts); ov.hidden = true; ov.innerHTML = ''; if(onDone) onDone(); };
    ov.querySelector('#stdClose').onclick = close; ov.querySelector('#stdDone').onclick = close;
    ov.querySelector('#stdCopy').onclick = ()=>{ counts = {}; Object.keys(myDeckCounts||{}).forEach(id=>{ if(id!==HERO_ID && defs[id]) counts[id] = myDeckCounts[id]; }); draw(); };
    ov.querySelectorAll('[data-std-inc]').forEach(b=> b.onclick = ()=>{ const id = b.dataset.stdInc; if(deckTotal(counts)>=DECK_SIZE){ showToast(TX('toast.a-deck-is-exactly-cards', {DECK_SIZE}), 'warn'); return; } { const rb = rankBlock(id); if(rb){ showToast(deckRankLimitText(rb), 'warn'); return; } } counts[id] = Math.min(cap(id), (counts[id]||0)+1); draw(); });
    ov.querySelectorAll('[data-std-dec]').forEach(b=> b.onclick = ()=>{ const id = b.dataset.stdDec; counts[id] = (counts[id]||0)-1; if(counts[id]<=0) delete counts[id]; draw(); });
    const se = ov.querySelector('#stdSearch'); se.oninput = ()=>{ q = se.value.trim().toLowerCase(); const pos = se.selectionStart; draw(); const s2 = ov.querySelector('#stdSearch'); s2.focus(); try{ s2.setSelectionRange(pos,pos); }catch(e){} };
  };
  draw();
}
function getDraftableIds(includeHidden){
  const defs = getCardDefs();
  return Object.keys(defs).filter(id=>!defs[id].token && !defs[id].test && !defs[id].hero && defs[id].cardType!=='materia' && !defs[id].derivedFrom && (includeHidden || !isCardHiddenForPlayer(defs[id])) && !hofBlocked(defs[id], defs));
}
function rw3AllIds(){ return [...new Set(rw3Keys().flatMap(rw3List))]; }
function basicPackTier0(d){ packsetOff = true; try{ return basicPackTierOf(d); } finally { packsetOff = false; } }
function packTierCardIds(t, defs){ defs = defs || getCardDefs(); return Object.keys(defs).filter(id=> basicPackTierOf(defs[id]) === t); }
function speciesIcon(sp){ return PHYLUM_ICON[speciesPhylum(sp)] || '🧬'; }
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
function setMusicLevel(key, v){ try{ localStorage.setItem(key, String(Math.max(0, Math.min(1, v)))); }catch(e){} }
function eng27Vfx(ev){
  if(!ev || !matchState) return; const m = matchState; const fl = (el, txt, cls)=>{ if(el) try{ floatText(el, txt, cls); }catch(e){} };
  if(ev.type === 'fortify'){ (m.eng27Fort = m.eng27Fort || {})[ev.side] = ev.fort || null; eng27PaintFort(ev.side); fl(hqTileEl(ev.side), ev.neg ? `💔 ${eng27UnfortifyText(ev.parts)}` : `🏰 ${e22FortifyText(ev.parts)}`, ev.neg ? 'debuff' : 'buff'); return; }
  if(ev.type === 'brambleVulnerable'){ fl(hqTileEl(ev.side), `💔 +${ev.extra||1}`, 'debuff'); return; }
  if(ev.type === 'evaded' && ev.reason === 'mach'){ fl(boardCardEl(ev.targetUid), TX('ui.eng27-float-mach'), 'quick'); return; }
  if(ev.type === 'evaded' && ev.reason === 'antiAir'){ fl(boardCardEl(ev.attUid), TX('ui.eng27-float-antiair'), 'debuff'); return; }
  if(ev.type === 'frenzy' && ev.encore){ fl(boardCardEl(ev.attUid), `🔁 ${TX('ui.eng27-encore-name')}`, 'quick'); return; }
  if(ev.type === 'statusFx' && ev.kind === 'eng27Grant'){ (ev.targets || []).forEach(u=> fl(boardCardEl(u), `🎁 ${(ev.skills || []).map(k=> (PASSIVE_DEFS.find(p=> p.key === k) || {}).label || k).join(', ')}`, 'buff')); return; }
  if(ev.type === 'statusFx' && ev.kind === 'eng27Hype'){ fl(boardCardEl(ev.targetUid), `📣 ${TX('ui.eng27-hype-name')}`, 'quick'); return; }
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
function en4StatusBadges(c, badges){ if(c && c.gpoison > 0) badges.push(`<span class="abadge gpoison" title="${escapeAttr(TX('ui.en4-gp-tip', {n: c.gpoison, d: c.gpoison}))}">💀${c.gpoison}</span>`); }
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
function eng28PrintedDef(d){ try{ const id = d && d.printedFrom; const p = id ? getCardDefs()[id] : null; return p && p !== d ? p : null; }catch(e){ return null; } }
function eng28HoverDef(d, liveCard){
  const pd = eng28PrintedDef(d); if(!pd) return null;
  const lc = (()=>{ try{ return currentCardByUidSafe(liveCard.uid) || liveCard; }catch(e){ return liveCard; } })(), irr = (lc && lc.irrSkills) || {};
  const cur = d.effects || {}, base = pd.effects || {}, eff = Object.assign({}, cur), spent = {}, lost = {};
  Object.keys(base).forEach(k=>{ if(k === 'triggers') return; if(skillValOn(base[k]) && !skillValOn(cur[k])){ delete eff[k]; if(irr[k]) return; (ENG28_ONE_SHOT.has(k) ? spent : lost)[k] = base[k]; } });
  const key = t=> JSON.stringify(t), bt = Array.isArray(base.triggers) ? base.triggers : [], ct = Array.isArray(cur.triggers) ? cur.triggers : [];
  const goneT = bt.filter(t=> !ct.some(x=> key(x) === key(t))), goneReady = goneT.filter(t=> t && t.on === 'onReady'), goneOther = goneT.filter(t=> !(t && t.on === 'onReady') && !Object.keys(irr).some(k=> /^trigger /.test(k)));
  if(goneReady.length) spent.triggers = goneReady; if(goneOther.length) lost.triggers = goneOther;
  const linesOf = fx=>{ try{ return Object.keys(fx).length ? describeEffects({id: d.id, name: d.name, effects: fx}, null, {terse:true}) : []; }catch(e){ return []; } };
  const spentLines = linesOf(spent).map(l=> `<span class="sk-used" title="${escapeAttr(TX('ui.eng9-log-spent', {name: d.name}))}">${l}</span> <b class="sk-used-tag">${escapeHtml(TX('ui.eng20-used'))}</b>`)
    .concat(linesOf(lost).map(l=> `<span class="sk-used">${l}</span>`));
  const back = Object.assign({}, eff, spent, lost); if(spent.triggers || lost.triggers) back.triggers = ct.concat(spent.triggers || [], lost.triggers || []);
  return {pd, spentLines, def: Object.assign({}, d, {attack: pd.attack, health: pd.health, effects: eff}), full: Object.assign({}, d, {attack: pd.attack, health: pd.health, effects: back})};
}
function cardPopTextHTML(d){
  let lines = []; try{ lines = describeEffects(d, null, {terse:true}); }catch(e){}
  return `<div class="cp-text">${lines.length ? abilityListHTML(lines) : ''}${d.flavor ? `<div class="flavor">${d.flavor}</div>` : ''}</div>`;
}
function cardActionLogHTML(uid){
  const m = matchState; if(!m || !m.log) return '';
  const lines = [];
  for(let i=m.log.length-1; i>=0 && lines.length<5; i--){
    const ev = m.log[i];
    if(ev.type==='hit' || ev.type==='hitHQ'){
      if(ev.attUid!==uid) continue;
      const label = ev.sweep ? 'Cleave' : (ev.fork || ev.swipe) ? 'Fork' : ev.ranged ? 'Missile' : 'Strike';
      lines.push(`<li>${label}${ev.crit?' 💥':''} → ${ev.dmg}</li>`);
    } else if(ev.type==='sap'){
      if(ev.attUid!==uid) continue;
      lines.push(`<li>Sap → +${ev.amount}</li>`);
    } else if(ev.type==='gash'){
      if(ev.attUid!==uid) continue;
      lines.push(`<li>Gash → +${ev.amount} bleed 🩸</li>`);
    } else if(ev.type==='render'){
      if(ev.attUid!==uid) continue;
      lines.push(`<li>Render → -${ev.amount} atk 📉</li>`);
    } else if(ev.type==='pierceHQ'){
      if(ev.attUid!==uid) continue;
      lines.push(`<li>Pierce → ${ev.dmg}</li>`);
    } else if(ev.type==='overwhelmHQ'){
      if(ev.attUid!==uid) continue;
      lines.push(`<li>Stampede → ${ev.dmg}</li>`);
    } else if(ev.type==='thorns'){
      if(ev.fromUid!==uid) continue;
      lines.push(`<li>Thorns → ${ev.dmg}</li>`);
    } else if(ev.type==='reflect'){
      if(ev.fromUid!==uid) continue;
      lines.push(`<li>Reflect → ${ev.dmg}</li>`);
    } else if(ev.type==='poisonTick'){
      if(ev.uid!==uid) continue;
      lines.push(`<li>Poison ☠ → ${ev.dmg}</li>`);
    } else if(ev.type==='decayTick'){
      if(ev.uid!==uid) continue;
      lines.push(`<li>Decay 🦠 → ${ev.dmg} (also -${ev.atk} atk)</li>`);
    } else if(ev.type==='bleedTick'){
      if(ev.uid!==uid) continue;
      lines.push(`<li>Bleed 🩸 → ${ev.dmg}</li>`);
    }
  }
  if(!lines.length) return '';
  return `<div class="card-txn-log"><div class="card-txn-log-title">Battle log</div><ul>${lines.reverse().join('')}</ul></div>`;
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
function castleHoverHTML(hqSide){
  const m = matchState; if(!m) return '';
  const pid = hqSide==='A' ? 1 : 2;
  const pl = m.players[pid]; if(!pl) return '';
  const def = pl.character || {id:'none-castle', name:'Bramble', icon:'🏰', rarity:'common', health:pl.hq.maxHp, effects:{}};
  const visualDef = {...def, icon: def.icon || '🏰', health: pl.hq.maxHp};
  const visualHTML = `<div class="card-pop-visual">${cardTileHTML(visualDef, {isCastle:true, liveHp: pl.hq.hp, extraClass:'card-pop-visual-tile'})}</div>`;
  let passiveText = keywordizeHTML(characterDescHTML(def));
  if((def.effects||{}).firstUnitAtkBonus){
    passiveText += pl.firstUnitBonusUsed ? ' <span class="live-stat-val">(already used this match)</span>' : ' <span class="live-stat-val">(ready)</span>';
  }
  const raidAbs = def.raidBramble && m.raidFull ? raidBrambleAbsHTML(raidBrambleAbilityLines(m.raidAttacks)) : '';
  return `${visualHTML}<h4>${def.icon||'🏰'} ${def.name||'Bramble'}</h4>
    <div class="statrow"><span class="hp" style="color:var(--health)">❤${Math.max(0,pl.hq.hp)}/${pl.hq.maxHp}</span></div>
    ${raidAbs ? `<p class="panel-sub"><span>${escapeHtml(TX('ui.u3-bramble-kicker'))}</span>${def.partName ? ` · <span>${escapeHtml(def.partName)}</span>` : ''}</p>${raidAbs}` : `<p class="panel-sub">${passiveText}</p>`}
    ${def.flavor?`<div class="flavor">${def.flavor}</div>`:''}`;
}
function uiStickyNoText(o){ const out = Object.assign({}, o || {}); UI_STICKY_TEXT_KEYS.forEach(k=> delete out[k]); return out; }
function stickyControls(page, ids){
  const saved = uiSticky(page);
  ids.forEach(id=>{ const el = document.getElementById(id); if(!el || el.matches(TEXT_FILTER_SEL)) return;
    const v = saved[id];
    if(v != null){ if(el.type === 'checkbox') el.checked = !!v; else if(el.tagName === 'SELECT'){ if([...el.options].some(o=> o.value === String(v))) el.value = String(v); } else el.value = String(v); }
    const save = ()=> uiStickySave(page, {[id]: el.type === 'checkbox' ? el.checked : el.value});
    el.addEventListener('input', save); el.addEventListener('change', save); });
}
function cardKindOf(d){ if(!d) return 'base'; if(d.kind === 'baby') return 'baby'; return isFactionPoolDef(d) ? 'faction' : 'base'; }
function cardSeriesLabel(k){ return k === 'factions' ? TX('ui.packs4c-factions') : /^series\d+$/.test(k) ? TX('ui.packs4c-series-n', {n: k.slice(6)}) : ''; }
function advancementKey(d){
  const src = packViewSourceOf(d) || {}  , pad = n=> String(Math.max(0, Math.min(9999, n|0))).padStart(4, '0');
  if(src.kind==='base') return '0';
  if(src.kind==='map'){ const m = CONQUEST_MAPS.find(x=> x.id===src.id), num = mapNumberOf(src.id) ?? 999; const ni = m ? m.nodes.findIndex(n=> n.key===src.node) : 999;
    return '1' + pad(num) + (m && m.sub ? '1' : '0') + pad(ni < 0 ? 999 : ni); }
  if(src.kind==='pack'){ const t = Number(src.tier) || 1; return (t === 99 ? '3' : '2') + pad(t); }
  if(src.kind==='event') return '4' + String(src.name || src.theme || '').toLowerCase();
  return '9';
}
function codexPageTurn(dir){
  if(!fxAtLeast('low') || fxLevel()==='low') return;
  if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const body = document.getElementById('codexBody'); if(!body) return;
  body.classList.remove('page-turn-fwd', 'page-turn-back'); void body.offsetWidth;
  body.classList.add('page-turn-' + dir);
  try{ SoundKit.pageTurn && SoundKit.pageTurn(); }catch(e){}
  setTimeout(()=> body.classList.remove('page-turn-' + dir), 560);
}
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
    <div class="cx-holder" id="cxKindHolder" hidden>${codexKindRowHTML()  }</div></div>
    <div class="cx-skill-active" id="cxSkillActive" hidden></div>
    <span id="codexResultCount"></span>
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
function codexCardKind(d){
  if(!d) return 'creature';
  if(d.cardType === 'equipment') return 'equipment';
  if(d.cardType === 'spell' || d.field) return 'spell';
  if(d.isCastle || (d.archetypes || []).includes('Castle')) return 'bramble';
  if(isStructure(d)) return 'structure';
  return 'creature';
}
function codexShownDef(id, d){
  if(!d || codexLevelMode() === 'best') return d;
  const b = copyBaseDef(id); if(!b) return d;
  let x = null; try{ x = copyDefAt(id, cardBaseLevel(b)); }catch(e){ x = null; }
  if(!x) return d;
  const o = Object.assign({}, x, {id: d.id, locked: d.locked});
  if(d.derivedFrom == null) delete o.derivedFrom; else o.derivedFrom = d.derivedFrom;
  if(d.copyOf == null) delete o.copyOf; else o.copyOf = d.copyOf;
  return o;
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
function codexDrawRest(gridEl, tok, parts, groupIds, perIdle){
  const marker = gridEl.querySelector('.cx-more'); if(!marker) return;
  perIdle = Math.max(1, perIdle || 1);
  let io = null, idleId = null, waitId = null, stopped = false;
  const live = ()=> !stopped && gridEl._cxTok === tok && gridEl.isConnected && marker.isConnected;
  const ric = window.requestIdleCallback ? (f=> window.requestIdleCallback(f, {timeout: 1000})) : (f=> setTimeout(()=> f(null), 200));
  const stop = ()=>{ stopped = true; try{ if(io) io.disconnect(); }catch(e){} try{ clearTimeout(waitId); if(idleId != null) (window.cancelIdleCallback || clearTimeout)(idleId); }catch(e){} };
  gridEl._cxMore = stop;
  const drawOne = ()=>{
    if(!live()) return false;
    const p = parts.shift(); if(p){ marker.insertAdjacentHTML('beforebegin', p()); wireCodexGrid(groupIds); }
    if(!parts.length){ stop(); try{ marker.remove(); }catch(e){} return false; }
    return true;
  };
  const onIdle = deadline=>{ idleId = null; if(!live()) return;
    if(deadline && !deadline.didTimeout && deadline.timeRemaining() < 10){ idleId = ric(onIdle); return; }
    let more = drawOne(); for(let i = 1; more && i < perIdle; i++) more = drawOne();
    if(more) idleId = ric(onIdle); };
  if(typeof IntersectionObserver === 'function'){
    io = new IntersectionObserver(ents=>{
      if(!live() || !ents.some(e=> e.isIntersecting)) return;
      if(drawOne()){ io.unobserve(marker); io.observe(marker); }
    }, {rootMargin: '0px 0px ' + CODEX_AHEAD_PX + 'px 0px'});
    io.observe(marker);
  }
  waitId = setTimeout(()=>{ if(live() && idleId == null) idleId = ric(onIdle); }, 900);
}
function codexSkillsChosen(){ return Array.isArray(codexFilter.skills) ? codexFilter.skills.filter(k=> typeof k === 'string') : []; }
function ui18CardMatchesPick(d, pick){
  if(pick === UI18_MYSTERY) return ui18CardHasMystery(d);
  const m = maskHiddenSkills(d); if(cardMatchesSkillPick(m, pick)) return true;
  if(!d || !d.levelSkills || m._revealGated) return false;
  const fx = Object.assign({}, m.effects || {}); let any = false;
  Object.keys(d.levelSkills).forEach(L=>{ const o = d.levelSkills[L] || {}; Object.keys(o).forEach(k=>{ if(!UI18_NOT_SKILL.has(k) && !skillHiddenNow(k) && skillValOn(o[k]) && !(k in fx)){ fx[k] = o[k]; any = true; } }); });
  return any && cardMatchesSkillPick(Object.assign({}, m, {effects: fx}), pick);
}
function codexSkillPanelHTML(){
  const list = codexSkillChoices(), on = new Set(codexSkillsChosen());
  return `<div class="cx-skill-head"><small>${escapeHtml(TX('ui.codex-skill-hint'))}</small><button type="button" class="btn small ghost" data-cxskillclear ${on.size ? '' : 'disabled'}>${escapeHtml(TX('ui.codex-skill-clear'))}</button></div>`
    + skillPickerChipsHTML(list, on);
}
function txTypeOptionsHTML(defs, sel){
  const sig = Object.keys(defs || {}).length + '|' + (adminModeEnabled ? 'A' : '-');
  if(!txTypeMemo || txTypeMemo.sig !== sig) txTypeMemo = {sig, g: txTypeGroups(defs)};
  const g = txTypeMemo.g, opt = o=> `<option value="${escapeAttr(o.name)}" ${sel===o.name?'selected':''}>${ARCHETYPE_ICON[o.name] || PHYLUM_ICON[o.name] || (TAXO && TAXO.isHabitat(o.name) ? '🗺️' : '🌰')} ${escapeHtml(o.name)} (${o.n})</option>`;
  return `<option value="">${escapeHtml(TX('ui.tx-all-types'))}</option>`
    + [['habitats', ()=> TX('ui.tx-type-habitats')], ['animals', ()=> TX('ui.tx-type-animals')], ['other', ()=> TX('ui.tx-type-other')]].map(([k, key])=> g[k].length ? `<optgroup label="${escapeAttr(key())}">${g[k].map(opt).join('')}</optgroup>` : '').join('');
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
function skillAggregateOf(id){ return SKILL_AGGREGATES.find(a=> a.id === id) || null; }
function cardInSkillAggregate(d, id){
  const a = skillAggregateOf(id); if(!a || !d) return false;
  let m = cardAggMemo && cardAggMemo.get(d); if(m && id in m) return m[id];
  const M = skillAggregateMembers()[id], e = d.effects || {};
  let hit = [...M.skills].some(k=> cardHasSkill(d, k));
  if(!hit) hit = (Array.isArray(e.triggers) ? e.triggers : []).some(t=> t && (M.actions.has(t.do) || (t.do === 'gain' && a.re.test(String(t.resource || '') + ' gain'))));
  if(cardAggMemo){ if(!m){ m = {}; cardAggMemo.set(d, m); } m[id] = hit; }
  return hit;
}
function cardMatchesSkillPick(d, pick){
  if(typeof pick !== 'string' || !d) return false;
  if(pick.startsWith('agg:')) return cardInSkillAggregate(d, pick.slice(4));
  return skillFamilyKeys(pick).some(k=> cardHasSkill(d, k));
}
function skillPickName(k){ if(k === UI18_MYSTERY) return TX('ui.codex-skill-mystery'); if(String(k).startsWith('agg:')){ const a = skillAggregateOf(k.slice(4)); return a ? a.label() : k; } return codexFamilyName(skillFamilyId(k)); }
function cfSortFn(sort, dir, defs){
  defs = defs || getCardDefs(); const sgn = dir === 'asc' ? 1 : -1, memo = new Map();
  const val = id=>{ let v = memo.get(id); if(v === undefined){ v = cfSortValue(sort, id, defs[id] || {}); memo.set(id, v); } return v; };
  return (a, b)=>{ const A = defs[a], B = defs[b]; if(!A || !B) return 0;
    if(sort === 'name') return -sgn * (A.name || '').localeCompare(B.name || '') || 0;
    return sgn * (val(a) - val(b)) || ((A.cost||0) - (B.cost||0)) || (A.name || '').localeCompare(B.name || ''); };
}
function cfApply(ids, defs, f){ return ids.filter(id=> cfMatch(defs[id], f)); }
function cfBarHTML(f, P, defs, extraSorts){
  defs = defs || getCardDefs(); const n = cfActiveCount(f), ns = (f.skills || []).length;
  const rar = (()=>{ const have = new Set(Object.values(defs).map(d=> d.rarity || 'common')); return RARITY_DEFS.filter(r=> have.has(r.key)).map(r=> `<option value="${r.key}" ${f.rarity===r.key?'selected':''}>${escapeHtml(r.label)}</option>`).join(''); })();
  const animals = (()=>{ const c = {}; Object.values(defs).forEach(d=>{ if(!d || d.test || !d.animal) return; const g = animalGroupOf(d.animal); c[g] = (c[g] || 0) + 1; });
    return Object.keys(c).sort().map(g=> `<option value="${escapeAttr(g)}" ${f.animal===g?'selected':''}>${escapeHtml(animalCap(g))} (${c[g]})</option>`).join(''); })();
  return `<div class="cf-bar" data-cf="${P}">
    <button type="button" class="btn small cf-toggle" id="${P}FiltersBtn" aria-expanded="false" aria-controls="${P}Panel">⚙️ ${escapeHtml(TX('ui.tx-filters'))}<b class="cx-fcount" ${n ? '' : 'hidden'}>${n}</b></button>
    <select id="${P}Sort" aria-label="${escapeAttr(TX('ui.tx-sort'))}">${cfSortOptionsHTML(f.sort, extraSorts)}</select>
    <button type="button" class="btn small" id="${P}SortDir">${escapeHtml(cfDirLabel(f.dir))}</button>
    <div class="cf-panel" id="${P}Panel" hidden>
      <select id="${P}Arch" aria-label="${escapeAttr(TX('ui.tx-type'))}">${txTypeOptionsHTML(defs, f.archetype)}</select>
      <select id="${P}Animal" aria-label="${escapeAttr(TX('ui.codex-animal-filter'))}"><option value="">🐾 ${escapeHtml(TX('ui.codex-all-animals'))}</option>${animals}</select>
      ${phylaUnlocked() ? `<select id="${P}Phylum" aria-label="${escapeAttr(TX('ui.tx-phylum'))}"><option value="">🧬 ${escapeHtml(TX('ui.tx-all-phyla'))}</option>${[...new Set(Object.values(SPECIES_PHYLUM))].sort().map(ph=> `<option value="${escapeAttr(ph)}" ${f.phylum===ph?'selected':''}>${PHYLUM_ICON[ph]||'🧬'} ${escapeHtml(ph)}</option>`).join('')}</select>` : ''}
      <select id="${P}Rarity" aria-label="${escapeAttr(TX('ui.codex-all-rarities'))}"><option value="">${escapeHtml(TX('ui.codex-all-rarities'))}</option>${rar}</select>
      <select id="${P}MechLine" aria-label="${escapeAttr(TX('ui.tx-archetype'))}"><option value="">${escapeHtml(TX('ui.tx-all-archetypes'))}</option>${Object.entries(MECH_LINE_LABEL).filter(([k])=> k !== 'none').map(([k, label])=> `<option value="${k}" ${f.mechLine===k?'selected':''}>${escapeHtml(label)}</option>`).join('')}</select>
      <button type="button" class="btn small cx-skill-btn ${ns ? 'primary' : ''}" id="${P}SkillBtn" aria-expanded="false" aria-controls="${P}SkillPanel">✨ ${escapeHtml(TX('ui.codex-skill-filter'))}<b class="cx-fcount" ${ns ? '' : 'hidden'}>${ns}</b></button>
      <button type="button" class="btn small ghost" id="${P}Clear" ${n ? '' : 'disabled'}>${escapeHtml(TX('ui.tx-clear-filters'))}</button>
      <div class="cx-skill-panel" id="${P}SkillPanel" hidden></div>
    </div>
    <div class="cx-skill-active" id="${P}SkillActive" hidden></div>
  </div>`;
}
function deckCfSave(){ try{ uiStickySave('deckTx', deckCfState); }catch(e){} }
function codexEdgeTabsHTML(first, per, total){
  const atStart = first <= 0, atEnd = first + per >= total;
  const tab = (turn, cls, glyph, label, off)=> `<button type="button" class="pg-tab ${cls}" data-turn="${turn}" ${off ? 'disabled' : ''} aria-label="${escapeAttr(label)}" title="${escapeAttr(label)}"><span aria-hidden="true">${glyph}</span></button>`;
  const grp = 'role="group" aria-label="' + escapeAttr(TX('ui.codex-page-nav')) + '"';
  return `<div class="pg-edge pg-edge-l" ${grp}><div class="pg-edge-in">${tab(-1, 'pg-corner pg-prev', '‹', TX('ui.codex-prev-page'), atStart)}${tab('first', 'pg-corner pg-first', '«', TX('ui.codex-first-page'), atStart)}</div></div>`
    + `<div class="pg-edge pg-edge-r" ${grp}><div class="pg-edge-in">${tab(1, 'pg-corner pg-next', '›', TX('ui.codex-next-page'), atEnd)}${tab('last', 'pg-corner pg-last', '»', TX('ui.codex-last-page'), atEnd)}</div></div>`;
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
function cardChipHTML(d, opts){
  opts = opts || {}; d = d || {}; const [rA, rB] = rarityStops(d.rarity || 'common');
  const nm = opts.mystery ? '?' : (d.name || d.id || '');
  const disc = opts.mystery ? '<span class="cc-disc is-back" data-ico="❓" aria-hidden="true"></span>'
    : `<span class="cc-disc" aria-hidden="true"${d.art ? '' : ` data-ico="${escapeAttr(d.icon || '🃏')}"`}>${d.art ? `<img class="cc-art" src="${escapeAttr(d.art)}" alt="" draggable="false" decoding="async" loading="lazy">` : ''}</span>`;
  const st = opts.stat && !opts.mystery && d.health != null ? `<span class="cc-st" aria-hidden="true">⚔${d.attack || 0} ❤${d.health}</span>` : '';
  const n = opts.n > 1 ? `<b class="cc-n" aria-hidden="true">×${opts.n}</b>` : '';
  return `<span class="card-chip ${rarityTierClass(d.rarity)}${opts.mystery ? ' is-mystery' : ''} ${opts.extraClass || ''}" data-size="chip"${opts.noDefid || opts.mystery || !d.id ? '' : ` data-defid="${escapeAttr(d.id)}"`} role="img" aria-label="${escapeAttr(opts.label || (nm + (opts.n > 1 ? ' ×' + opts.n : '')))}" style="--rarity-a:${rA}; --rarity-b:${rB}" ${opts.attrs || ''}>${disc}<span class="cc-nm">${escapeHtml(nm)}</span>${st}${n}</span>`;
}
function cardChipEl(d, opts){ const t = document.createElement('template'); t.innerHTML = cardChipHTML(d, opts); return t.content.firstElementChild; }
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
function pips3Hazard(m){ try{ const r = matchFieldRules(m) || {}, f = String(r.field || ''), eng = m.engine, hz = ['hail', 'freezing', 'wildfire', 'lavaSpout', 'eruption', 'volcano', 'landslide', 'icefall', 'ashRain', 'quicksand', 'terrain', 'frostbite', 'hotMap', 'coldMap'];
  if(f === 'frozen' || f === 'heatwave' || hz.some(k=> r[k])) return true; if(eng && eng.getField){ const g = eng.getField(); if(g && (g.id === 'frozen' || g.id === 'heatwave')) return true; }
  return matchHasDefWhere(m, '_hasHazard', e=> e.landslide || e.earthquake || e.avalanche || e.scorchedGround); }catch(e){ return true; } }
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
function skillBookSig(){
  try{ return [adminModeEnabled ? 'A' : '-', seenCardIds().size, Object.keys(myCardCopies || {}).length, coachSeen.size, (loadConquestProgress().completed || []).length,
    localStorage.getItem(FIELD_ROWS_KEY) || '', [...hiddenSkillSet()].join(','), (window.BramblewoodI18n && window.BramblewoodI18n.current()) || 'en', Object.keys(liveCards || {}).length].join('|'); }catch(e){ return String(Math.random()); }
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
function skillDetails(key){
  const all = skillBookEntries(), e = all.find(x=> x.key === key && !x.hint); if(!e) return null;
  const out = {e, values: [], delivery: '', answers: [], beats: [], hidden: 0, combos: [], cards: [], givers: []};
  if(e.ch !== 'sk' && e.ch !== 'st') return out;
  const known = new Map(); all.forEach(x=>{ if(x.ch === 'sk' && !x.hint) skillFamilyKeys(x.key).forEach(k=> known.set(k, x)); });
  const T = (typeof SKILL_COUNTER_TABLE !== 'undefined' && SKILL_COUNTER_TABLE) || {};
  const hidden = new Set(), pick = (keys, into)=> keys.forEach(k=>{ if(ui34StatusId(k)) return; const x = known.get(k); if(!x){ if(ui34DefOk(k)) hidden.add(k); } else if(x.key !== key && !into.includes(x)) into.push(x); });
  if(e.ch === 'st'){
    const st = key.slice(3);
    pick(((T.statuses || {})[st] || {counters: []}).counters.map(c=> c.skill), out.answers);
    out.hidden = hidden.size;
    pick(Object.keys(T.applies || {}).filter(k=> T.applies[k] === st), out.combos);
    return out;
  }
  const fam = skillFamilyKeys(key), counterKeys = k=> ui34CountersOf(k).map(c=> c.skill).concat(SKILL_COUNTERS[k] || []);
  pick(fam.flatMap(counterKeys), out.answers);
  out.hidden = hidden.size;
  pick(Object.keys(Object.assign({}, T.counters || {}, T.applies || {}, SKILL_COUNTERS)).filter(k=> counterKeys(k).some(c=> fam.includes(c))), out.beats);
  try{ const d = skillDeliveryOf(key); if(d === 'melee' || d === 'ranged') out.delivery = TX('ui.eng35-dl-' + d); }catch(_){}
  const defs = getCardDefs(), grants = (o, deep)=> !!o && typeof o === 'object' && Object.keys(o).some(k=>{ const v = o[k], isGive = /Grant$|^gives$/.test(k);
    return (deep && fam.includes(k)) || grants(v, deep || isGive); });
  const together = new Map(), values = new Set();
  Object.keys(defs).forEach(id=>{ const d = defs[id]; if(!d || d.test || d.token) return;
    if(!adminModeEnabled){ if(isCardHiddenForPlayer(d) || !codexRevealedForPlayer(id, d)) return; const ra = cardRevealAfter(d); if(ra && !revealAfterMet(ra)) return; }
    const m = maskHiddenSkills(d), fx = m.effects || {};
    if(fam.some(k=> cardHasSkill(m, k))){ out.cards.push(id);
      fam.forEach(k=>{ let v = fx[k]; if(v && typeof v === 'object' && !Array.isArray(v)) v = v.v; if(typeof v === 'number' && v > 0) values.add(v); });
      new Set(Object.keys(fx).filter(k=> skillValOn(fx[k])).map(k=> known.get(k)).filter(x=> x && x.key !== key)).forEach(x=> together.set(x, (together.get(x) || 0) + 1)); }
    if(grants(fx, false)) out.givers.push(id); });
  out.values = [...values].sort((a, b)=> a - b);
  const byName = (a, b)=> String(defs[a].name).localeCompare(String(defs[b].name)); out.cards.sort(byName); out.givers.sort(byName);
  const nm = String(e.name).replace(/\s*[{(–].*$/, '').trim().toLowerCase(), named = nm.length > 3 ? all.filter(x=> x.ch === 'sk' && !x.hint && x.key !== key && String(x.html).replace(/<[^>]*>/g, '').toLowerCase().includes(nm)) : [];
  out.combos = [...new Set([...together.entries()].filter(x=> x[1] > 1).sort((a, b)=> b[1] - a[1]).slice(0, 4).map(x=> x[0]).concat(named.slice(0, 4)))].sort((a, b)=> a.name.localeCompare(b.name));
  return out;
}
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
function mcxWorldOf(n){ return n != null && n > MCX_LAST_W1 ? 2 : 1; }
function mcxFirstMaps(){
  if(mcxFirstMemo) return mcxFirstMemo; const out = new Map();
  mainConquestMaps().forEach(m=>{ const n = mapNumberOf(m.id); if(n == null) return; try{ mpEntry(m.id).cards.forEach(id=>{ if(!out.has(id) || out.get(id) > n) out.set(id, n); }); }catch(e){} });
  return (mcxFirstMemo = out);
}
function mcxMaps(){
  const pr = loadConquestProgress(), all = CONQUEST_MAPS.filter(m=> !m.reserved && m.nodes.length && !m.endless), shown = m=> adminModeEnabled || isMapUnlocked(m, pr);
  const subs = {}; all.filter(m=> m.sub && shown(m)).forEach(m=>{ (subs[m.parent] = subs[m.parent] || []).push(m); });
  return {pr, mains: all.filter(m=> !m.sub && shown(m)), subs};
}
function mcxFights(m, pr){ const f = m.nodes.filter(n=> n.kind !== 'tutorial'); return {n: f.length, done: f.filter(n=> pr.completed.includes(conquestNodeId(m.id, n.key))).length}; }
function mcxCurrent(S){
  const ids = S.mains.map(m=> m.id); if(ids.includes(mcxAt)) return mcxAt;
  const open = S.mains.find(m=>{ const f = mcxFights(m, S.pr); return f.done < f.n; });
  return (mcxAt = adminModeEnabled && open ? open.id : ids[ids.length - 1] || null);
}
function mcxArtClass(id){ const a = MAP_ART_ALIAS[id]; return `map-theme-${id}${a ? ' map-theme-' + a : ''}`; }
function mcxOneHTML(S){
  const id = mcxCurrent(S), i = S.mains.findIndex(m=> m.id === id), m = S.mains[i]; if(!m) return '';
  const num = mapNumberOf(m.id), f = mcxFights(m, S.pr), w = mcxWorldOf(num), here = i === S.mains.length - 1 && !adminModeEnabled;
  const arrow = (d, key, ch)=>{ const x = S.mains[i + d];
    return `<button type="button" class="mx-arrow ${x ? escapeAttr(mcxArtClass(x.id)) : ''}" data-mxstep="${d}" aria-label="${escapeAttr(TX(key))}" title="${escapeAttr(TX(key))}" ${x ? '' : 'disabled'}>${ch}</button>`; };
  return `<div class="mx-stage">${arrow(-1, 'ui.ui37-prev', '‹')}<div class="mx-hero ${escapeAttr(mcxArtClass(m.id))}" data-mxmap="${escapeAttr(m.id)}"><span class="mx-hico" aria-hidden="true">${m.icon}</span></div>${arrow(1, 'ui.ui37-next', '›')}</div>
    <div class="mx-title"><h3>${escapeHtml(m.name)}</h3>
      <p>${escapeHtml(TX('ui.ui54-world', {n: w}))} · ${escapeHtml(TX('ui.pg-map-n', {n: num ?? '?'}))} · ${escapeHtml(TX('ui.ui54-cleared', {n: f.done, total: f.n}))}${here ? ` · <b>📍 ${escapeHtml(TX('ui.codex2-here'))}</b>` : ''}</p></div>
    <nav class="mx-strip">${S.mains.map(x=>{ const n = mapNumberOf(x.id); return `<button type="button" class="mx-pip ${escapeAttr(mcxArtClass(x.id))}" data-mxgo="${escapeAttr(x.id)}" aria-label="${escapeAttr(x.name)}" title="${escapeAttr(x.name)}"${x.id === id ? ' aria-current="true"' : ''}>${n ?? x.icon}</button>`; }).join('')}</nav>
    <div class="mx-page">${mcxMapBody(m, S)}</div>`;
}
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
function cardUsageStatsHTML(defId){
  const s = cardUsageStats(defId);
  if(!s.available){
    if(s.reason==='signedout') return document.querySelector('.fxv-chest, .fxf-rcs') ? ''   : `<button type="button" class="btn small" id="cdSignInStatsBtn">Sign in to view stats</button>`;
    const msg = s.reason==='loading' ? 'Loading your match history…' : 'Not played in a recorded match yet.';
    return `<p class="panel-sub cd-stat-note">${msg}</p>`;
  }
  if(!s.everPlayed){
    return `<p class="panel-sub cd-stat-note">Not played in any of your last ${s.matchesTotal} recorded matches yet.</p>`;
  }
  return `<div class="cd-stat-row">
      <div class="cd-stat"><div class="cd-stat-n">${s.timesPlayed}</div><div class="cd-stat-l">Times played</div></div>
      <div class="cd-stat"><div class="cd-stat-n">${s.winRate}%</div><div class="cd-stat-l">Win rate</div></div>
      <div class="cd-stat"><div class="cd-stat-n">${s.contribution!=null?s.contribution+'%':'—'}</div><div class="cd-stat-l">Contribution</div></div>
    </div>`;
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
function detailBarHTML(d, st, o){
  o = o || {};
  const finishes = adminModeEnabled ? [''].concat(CI_FINISHES) : [];
  const skins = st.skins || [];
  return `<div class="ci-bar dc-bar">
      ${o.name ? `<b class="ci-name">${escapeHtml(d.name || '')}</b>` : ''}
      <div class="ci-actions">${st.slow ? ''   : `<button type="button" class="btn small ci-spinbtn" data-dc-spin><span aria-hidden="true">↻</span> <span>${escapeHtml(_t('Spin'))}</span></button><button type="button" class="btn small ci-spinbtn" data-dc-flip><span aria-hidden="true">⇋</span> <span>${escapeHtml(TX('ui.csc-flip'))}</span></button>`}${skins.length ? '<button type="button" class="btn small ci-spinbtn ci-fxbtn">▶ Attack</button>' : ''}</div>
      ${finishes.length > 1 ? `<div class="ci-finishes" role="group" aria-label="${'Finish'}">${finishes.map(f=> `<button type="button" class="ci-fin${f === st.finish ? ' is-on' : ''}" data-fin="${f}">${escapeHtml(CI_FINISH_NAMES[f] || f)}</button>`).join('')}</div>` : ''}
      ${skins.length ? `<div class="ci-finishes ci-skins" role="group" aria-label="Skin"><button type="button" class="ci-fin ci-skin${!st.skin ? ' is-on' : ''}" data-skin="">Default</button>${skins.map(k=> `<button type="button" class="ci-fin ci-skin${k.id === st.skin ? ' is-on' : ''}" data-skin="${escapeAttr(k.id)}" title="${escapeAttr(k.blurb || '')}">${escapeHtml(k.icon || '')} ${escapeHtml(k.name)}${k.owned ? '' : ' 🔒'}</button>`).join('')}</div>` : ''}
      <small class="ci-hint ci-skin-msg" aria-live="polite">${st.slow ? '' : escapeHtml(TX('ui.csc-hint'))}</small>
    </div>`;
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
function nodeOptionsHTML(mapId, selected){
  const map = CONQUEST_MAPS.find(m=>m.id===mapId); if(!map) return '';
  return map.nodes.filter(n=> !n.virtual && n.deck).map(n=>`<option value="${escapeAttr(n.key)}" ${n.key===selected?'selected':''}>${escapeHtml(n.key)} · ${escapeHtml(n.name)}</option>`).join('');
}
function triggerRowHTML(t,i,withLv){
  const showFilter = FILTERABLE_TRIGGERS.includes(t.on);
  const filterHtml = showFilter ? `<span>filtered to</span><select data-t="filterArchetype" data-i="${i}" title="Only fires when the other card involved belongs to this Type/archetype. Leave on (any) for no filter.">
    <option value="" ${!t.filterArchetype?'selected':''}>(any)</option>
    ${cardTypeNames().map(a=>`<option value="${a}" ${t.filterArchetype===a?'selected':''}>${ARCHETYPE_ICON[a]||'🌰'} ${a}</option>`).join('')}
  </select>` : '';
  const family = familyOfTriggerKey(t.on);
  const familyVal = family ? family.familyKey : t.on;
  const topOptions = topLevelTriggerOptions(t.on);
  const onFamilyHtml = `<select data-t="onFamily" data-i="${i}" title="${escapeAttr(family ? family.desc : ((TRIGGER_DEFS.find(x=>x.key===t.on)||{}).desc||''))}">${[...topOptions].sort((a,b)=>a.label.localeCompare(b.label)).map(x=>`<option value="${x.value}" title="${escapeAttr(x.desc)}" ${familyVal===x.value?'selected':''}>${x.label}</option>`).join('')}</select>`;
  const trigParamHtml = Object.entries(TRIG_PARAMS[t.on] || {}).map(([f, opts])=> `<select data-t="${f}" data-i="${i}">${opts().map(([v, l])=> `<option value="${v}" ${String(t[f] == null ? '' : t[f]) === v ? 'selected' : ''}>${escapeHtml(l)}</option>`).join('')}</select>`).join('');
  const onSubHtml = family ? `<select data-t="onSub" data-i="${i}" title="${escapeAttr((TRIGGER_DEFS.find(x=>x.key===t.on)||{}).desc||'')}">${family.subs.map(s=>`<option value="${s.key}" title="${escapeAttr((TRIGGER_DEFS.find(x=>x.key===s.key)||{}).desc||'')}" ${t.on===s.key?'selected':''}>${s.sub}</option>`).join('')}</select>` : '';
  return `<div class="trigger-block">
  <div class="trigger-row">
    <span>On</span>${onFamilyHtml}${onSubHtml}${trigParamHtml}
    ${filterHtml}
    ${!TRIGGER_ALWAYS_ON.has(t.on) ? `<label class="trig-ready" title="Tick to let this trigger fire while the card is Waiting."><input type="checkbox" data-t="whileWaiting" data-i="${i}" ${t.whileWaiting?'checked':''}> also while Waiting</label>` : ''}
    <span>Pay</span><select data-t="cost" data-i="${i}" title="A cost paid first. With nothing to pay, the trigger doesn't go off."><option value="" ${!t.cost?'selected':''}>nothing</option><option value="burnLumber" ${t.cost==='burnLumber'?'selected':''}>Burn 1 Lumber</option></select>
    <span>Do</span><select data-t="do" data-i="${i}" title="${escapeAttr(GRANT_ACTS[t.do] ? TX(whoOfAction(t) === 'self' ? 'ui.act-gain-desc' : 'ui.act-grant-desc') : (ACTION_DEFS.find(x=>x.key===t.do)||{}).desc||'')}">${[{key:'@gain', label:TX('ui.act-gain'), desc:TX('ui.act-gain-desc')}, {key:'@grant', label:TX('ui.act-grant'), desc:TX('ui.act-grant-desc')}, ...ACTION_DEFS].filter(x=> !GRANT_ACTS[x.key] && (!x.retired || x.key === t.do)  ).sort((a,b)=>a.label.localeCompare(b.label)).map(x=>`<option value="${x.key}" title="${escapeAttr(x.desc)}" ${(GRANT_ACTS[t.do] ? (whoOfAction(t) === 'self' ? '@gain' : '@grant') : t.do)===x.key?'selected':''}>${x.label}</option>`).join('')}${t.do && !ACTION_DEFS.some(x=> x.key===t.do) ? `<option value="${escapeAttr(t.do)}" selected>${escapeHtml(t.do)}</option>`   : ''}</select>
    ${GRANT_ACTS[t.do] ? `<select data-t="doWhat" data-i="${i}">${Object.keys(GRANT_ACTS).map(k=> `<option value="${k}" title="${escapeAttr((ACTION_DEFS.find(x=> x.key === k) || {}).desc || '')}" ${t.do === k ? 'selected' : ''}>${escapeHtml(TX('ui.act-what-' + GRANT_ACTS[k]))}</option>`).join('')}</select>` : ''}
    ${actionFieldsHTML(t,i)}
    ${withLv ? `<span class="sk-lv" ${t.lv != null ? '' : 'hidden'} title="This skill arrives at this level"><span class="sk-lv-t">Lv</span> <select data-tlv="${i}" aria-label="Lv">${Array.from({length:12}, (_, k)=> k).filter(L=> L >= 1 || t.lv === 0).map(L=> `<option value="${L}" ${(t.lv != null ? t.lv : edit1DefaultLv())===L?'selected':''}>${L}</option>`).join('')}</select>${t.lv != null && t.lv > 0 ? `<button type="button" class="btn small ghost sk-rm-lv" data-tlvrm="${i}" aria-label="${escapeAttr(TX('ui.edit1-rm-lv'))}" title="${escapeAttr(TX('ui.edit1-rm-lv'))}">✕</button>` : ''}</span>${t.lv != null ? '' : `<button type="button" class="btn small ghost sk-add-lv" data-tlvadd="${i}" aria-label="${escapeAttr(TX('ui.edit1-add-lv'))}" title="${escapeAttr(TX('ui.edit1-add-lv'))}">${escapeHtml(TX('ui.ux8-lvl-btn'))}</button>`}` : ''}
    <button class="btn small danger rm" data-rm="${i}" aria-label="Remove this trigger" title="Remove this trigger">✕</button>
  </div>
  <div class="trigger-preview" data-preview-i="${i}">${escapeHtml(triggerPreviewText(t))}</div>
  </div>`;
}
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
function ui36SaveAchvCards(id, ids){ try{ const o = ui36AchvCards(); o[id] = (o[id] || []).concat(ids); localStorage.setItem(UI36_CARDS_KEY, JSON.stringify(o)); }catch(e){} }
function ui36NextRarities(n){
  try{
    const st = loadFactionPool(), defs = getCardDefs(), map = trackMapReached(), owed = faction2Owed(st);
    const ids = [].concat(...faction2OwnSides().map(faction2SideIds)).filter(id=> faction2Drawable(st, id, map, owed) > 0);
    const r = ids.map(id=> defs[id].rarity || 'common').sort((a, b)=> RARITY_TIER_BANDS.indexOf(a) - RARITY_TIER_BANDS.indexOf(b))[0] || 'common';
    return Array(n).fill(r);
  }catch(e){ return Array(n).fill('common'); }
}
function achievementsPanelHTML(){
  const ctx = achievementContext();
  const rows = ACHIEVEMENT_DEFS.map(def=> ({def, st: achievementStatus(def, ctx)}));
  const claimed = rows.filter(r=> r.st.claimed).length, ready = rows.filter(r=> r.st.claimable).length, total = rows.length;
  const claimAllOpen = adminModeEnabled || playerMapReach() >= ACHV_CLAIM_ALL_MAP;
  const show = r=> (achvFilter === 'all' || (achvFilter === 'ready' && r.st.claimable) || (achvFilter === 'open' && !r.st.complete) || (achvFilter === 'done' && r.st.claimed))
    && (!achvTier || String(r.def.tier || 1) === achvTier) && (!achvReward || achvRewardKinds(r.def).includes(achvReward));
  const tile = ({def, st})=>{ const p = Math.round((st.current/def.target)*100), tier = def.tier || 1, tierName = TX('ui.achv2-' + ACHV_TIER[tier]);
    const state = (st.claimed ? 'is-claimed' : st.claimable ? 'is-ready' : st.current > 0 ? 'is-going' : 'is-locked');
    return `<article class="achv-tile ${state} tier-${tier}" data-achv-tile="${escapeAttr(def.id)}" aria-label="${escapeAttr(def.title)}: ${st.claimed ? 'claimed' : st.claimable ? 'ready to claim' : st.current + ' of ' + def.target}">
      <div class="achv-medal" title="${escapeAttr(tierName)}"><span>${def.icon}</span>${st.claimed ? '<i class="achv-stamp" aria-hidden="true">✓</i>' : ''}</div>
      <div class="achv-body"><b class="achv-title">${escapeHtml(def.title)}</b><p class="achv-desc">${escapeHtml(def.desc)}</p>
        <div class="achv-meter"><span class="achv-tier">${escapeHtml(tierName)}</span>${st.complete ? '' : `<div class="achv-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${def.target}" aria-valuenow="${st.current}"><i style="width:${p}%"></i></div><small class="achv-progress">${st.current}/${def.target}</small>`}</div></div>
      <div class="achv-foot"><div class="achv-reward-preview">${achievementRewardChipsHTML(def.reward, def.id)}</div>${ui36CardsRowHTML(def, st)}${st.claimable ? `<button class="btn primary small achv-claim-btn" data-achv="${def.id}">🎁 Claim</button>` : ''}</div>
    </article>`; };
  const order = r=> r.st.claimable ? 0 : r.st.claimed ? 2 : 1;
  const tiles = rows.filter(show).sort((a, b)=> order(a) - order(b)).map(tile).join('');
  const f = (k, ico, label, n)=> `<button type="button" class="chip achv-f${achvFilter === k ? ' is-on' : ''}" data-achv-filter="${k}" aria-pressed="${achvFilter === k}" aria-label="${escapeAttr(_t(label))} ${n}" title="${escapeAttr(_t(label))}"><span aria-hidden="true">${ico}</span>${achvFilter === k ? ` <span>${label}</span>` : ''} <small>${n}</small></button>`;
  const opt = (v, label, cur)=> `<option value="${v}"${cur === v ? ' selected' : ''}>${escapeHtml(label)}</option>`;
  const kinds = [...new Set([].concat(...ACHIEVEMENT_DEFS.map(achvRewardKinds)))].map(k=> [k, achvRewardName(k)]).sort((a, b)=> a[1].localeCompare(b[1]));
  const sel = (id, any, cur, opts)=> `<select class="achv-sel" id="${id}" aria-label="${escapeAttr(any)}">${opt('', any, cur)}${opts}</select>`;
  return `<div class="panel achievements-panel">
    <header class="achv-head"><h2>🏆 Achievements</h2><span class="achv-count">${claimed}/${total}</span>${ready > 1 ? `<button type="button" class="btn primary small achv-claim-btn-all" id="achvClaimAll"${claimAllOpen ? '' : ' aria-disabled="true"'}>${claimAllOpen ? '🎁' : '🔒'} ${escapeHtml(TX('ui.ui36-card-rewards'))}${claimAllOpen ? '' : ` <small>${escapeHtml(TX('ui.pg-map-n', {n: ACHV_CLAIM_ALL_MAP}))}</small>`}</button>` : ''}</header>${''  }
    <div class="achv-bar-row">
      <div class="achv-filters" role="group" aria-label="Show">${f('all', '🏅', 'All', total)}${f('ready', '🎁', 'Ready', ready)}${f('open', '⏳', 'In progress', rows.filter(r=> !r.st.complete).length)}${f('done', '✅', 'Claimed', claimed)}</div>
      <div class="achv-picks">${sel('achvTierSel', TX('ui.achv2-any-tier'), achvTier, Object.keys(ACHV_TIER).map(t=> opt(t, TX('ui.achv2-' + ACHV_TIER[t]), achvTier)).join(''))}${sel('achvRewardSel', TX('ui.achv2-any-reward'), achvReward, kinds.map(k=> opt(k[0], k[1], achvReward)).join(''))}</div>
    </div>
    ${tiles ? `<div class="achv-grid">${tiles}</div>` : `<p class="panel-sub achv-empty">${escapeHtml(TX('ui.achv2-none'))}</p>`}
  </div>`;
}
function cloudAuthBusyAdd(d){ cloudAuthBusy = Math.max(0, cloudAuthBusy + d); if(d > 0) cloudAuthBusyAt = Date.now(); cloudPendingChanged(); }
function ui12ScheduleCloudRetry(uid){
  const wait = ui12CloudRetryN < 6 ? 15000 : 60000; ui12CloudRetryN++;
  setTimeout(()=>{ if(cloudUserId === uid && !cloudSyncSettled() && cloudSessionUser && cloudSessionUser.id === uid) applySessionIdentity(cloudSessionUser).then(()=>{ if(cloudSyncSettled()) fix3AfterSignIn(true); }); }, wait);
}
function openNamePrompt(){
  if(document.getElementById('namePromptOverlay')) return;
  const guess = (myProfile && myProfile.name && myProfile.name !== 'Woodland Warrior') ? myProfile.name : (cloudUserLabel && cloudUserLabel !== cloudUserEmail ? cloudUserLabel.split(' ')[0] : '');
  const ov = document.createElement('div'); ov.id = 'namePromptOverlay'; ov.className = 'name-prompt-overlay';
  ov.innerHTML = `<form class="name-prompt" role="dialog" aria-modal="true" aria-labelledby="npTitle" autocomplete="off" novalidate>
    <div class="np-ico" aria-hidden="true">🌰</div>
    <h2 id="npTitle">What should we call you?</h2>
    <p>This is the name other players see on raids, friend lists and the Arena.</p>
    <input id="npInput" type="text" maxlength="24" minlength="${NAME_MIN_LEN}" placeholder="Your warband name" value="${escapeAttr(guess.slice(0,24))}" aria-label="Your name" aria-describedby="npNameMsg" required>
    <p class="name-len-msg" id="npNameMsg" role="alert" aria-live="polite" hidden></p>
    <button type="submit" class="btn primary big">Save my name</button></form>`;
  document.body.appendChild(ov);
  const inp = ov.querySelector('#npInput'); setTimeout(()=>{ inp.focus(); inp.select(); }, 50);
  inp.addEventListener('input', ()=> showNameLenMsg(inp, ov.querySelector('#npNameMsg'), false));
  ov.querySelector('form').addEventListener('submit', async e=>{ e.preventDefault(); const name = inp.value.trim().slice(0,24); if(!nameLongEnough(name)){ showNameLenMsg(inp, ov.querySelector('#npNameMsg'), true); inp.focus(); return; }
    saveMyProfile(Object.assign({}, myProfile||{}, {name})); markNameChosen(); ov.remove();
    let nameErr = null;
    try{ if(sbClient && cloudUserId){ const { error } = await sbClient.from('profiles').update({display_name: name}).eq('id', cloudUserId); nameErr = error || null; } }catch(err){ nameErr = err; }
    try{ renderEntranceAuth(); }catch(err){} showToast(TX('toast.welcome-to-the-grove', {name}), 'ok');
    if(nameErr) showToast(TX('toast.name-saved-here-not-online', {err: netErrText(nameErr)}), 'error'); });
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
function deckSyncRetrySoon(){ if(deckSyncRetryTimer) return; deckSyncRetryTimer = setTimeout(()=>{ deckSyncRetryTimer = null; if(isSignedIn()) deckSyncPull('retry'); }, DECK_SYNC_RETRY_MS); }
function fix3AuthRedirectUrl(){ try{ return location.href.split('#')[0].split('?')[0]; }catch(e){ return undefined; } }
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
function gsiRandomNonce(){ const a = new Uint8Array(16); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach((_, i)=>{ a[i] = Math.floor(Math.random() * 256); }); return [...a].map(b=> b.toString(16).padStart(2, '0')).join(''); }
function authFormHTML(prefix){
  const online = isHostedOnline();
  return `<div class="auth-form" id="${prefix}AuthForm">
    <p class="auth-lede">Signing in unlocks online play and syncs your data across devices.</p>
    <div class="gsi-host" id="${prefix}GsiHost" ${online ? '' : 'hidden'}></div>
    <button type="button" class="gsi-btn" id="${prefix}GoogleBtn" ${online?'':'disabled'} title="${online?'':'Google sign-in only works on the hosted site.'}">${GOOGLE_G_SVG}<span>Sign in with Google</span></button>
    <div class="auth-or"><span>or</span></div>
    <form class="auth-email-form" id="${prefix}EmailForm" autocomplete="on" novalidate>
      <input id="${prefix}Email" type="email" placeholder="Email" autocomplete="email" aria-label="Email">
      <input id="${prefix}Password" type="password" placeholder="Password (8+ characters for new accounts)" autocomplete="current-password" aria-label="Password">
      <div class="auth-actions">
        <button type="submit" class="btn primary" id="${prefix}LoginBtn">Login</button>
        <button type="button" class="btn" id="${prefix}CreateBtn">Create account</button>
      </div>
      <div class="cloud-link-msg" id="${prefix}Msg" role="status" hidden></div>
    </form>
  </div>`;
}
function authErrorText(err, mode){
  const raw = ((err && err.message) || '').toLowerCase();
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
function authGateModalHTML(reason, opts){
  const reminder = !!(opts && opts.reminder);
  return `<div class="modal auth-gate-modal">
    <div class="modal-head-row"><h2>${reminder ? '🌰 Keep your progress safe' : `🔑 Sign in${reason ? ' '+escapeHtml(reason) : ''}`}</h2>
      <button class="modal-close-btn" id="authGateCloseBtn" aria-label="Close">✕</button></div>
    ${authFormHTML('authGate')}
    ${reminder ? '<button type="button" class="btn ghost small auth-gate-later" id="authGateLaterBtn">Maybe later</button>' : ''}
  </div>`;
}
function updateRatingForRaid(rating, bossStrength, won){
  const oppRating = RANK_MEAN + ((bossStrength-7)/6) * (2*RANK_SD);
  const K = 24;
  const expected = 1/(1+Math.pow(10, (oppRating-rating)/400));
  const delta = Math.round(K * ((won?1:0) - expected));
  return {newRating: rating + delta, delta};
}
function blossomsShown(){ try{ return blossomsOpen() || ((myCurrencies && myCurrencies.blossoms) || 0) > 0; }catch(e){ return false; } }
function settleBlossoms(m){
  if(!m || m.blossomsSettled || m.mode !== 'conquest' || !m.conquestNode || m.adminTest || m.rewardDuplicate || m.towerReplay) return 0;
  m.blossomsSettled = true;
  const map = CONQUEST_MAPS.find(x=> x.id === m.conquestNode.mapId); if(!map || (typeof isDailyDungeonMap === 'function' && isDailyDungeonMap(map))) return 0;
  if(!blossomsOpen()) return 0;
  const node = (findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId) || {}).node || m.conquestNode, win = blossomWinPay(map.id, node);
  let n = 0;
  if(m.winner === 1) n = win;
  else { const hq = m.players && m.players[2] && m.players[2].hq; if(hq) n = blossomLossPay(win, Math.max(0, (hq.maxHp || 0) - Math.max(0, hq.hp || 0)), hq.maxHp || 0); m.conquestBlossomsLoss = n > 0; }
  if(n > 0){ grantCurrency('blossoms', n); m.conquestBlossomsEarned = (m.conquestBlossomsEarned || 0) + n; }
  return n;
}
function staminaAffordable(c){ return !!c && (myCurrencies.dust||0) >= (c.dust||0) && Object.entries(c.mats||{}).every(([id, n])=> ownedCount(id) >= n); }
function buyStamina(where){
  const P = STAMINA_PLACES[where]; if(!P) return 'none';
  const k = placeStamina(where); if(k >= P.costs.length) return 'full'; if(staminaLockedBy(where)) return 'locked';
  const c = P.costs[k]; if(!staminaAffordable(c)) return 'cost';
  myCurrencies.dust -= (c.dust||0); saveCurrencies(); Object.entries(c.mats||{}).forEach(([id, n])=> spendCopies(id, n));
  try{ localStorage.setItem(P.key, String(k + 1)); }catch(e){} return 'ok';
}
function addEnergyCapsules(n){ try{ localStorage.setItem(ENERGY_CAPSULE_KEY, String(Math.max(0, energyCapsules() + n))); }catch(e){} }
function ui2EnergyPill(){ return ['energyPillPlay', 'energyPill'].map(k=> document.getElementById(k)).find(e=> e && e.offsetParent && e.getBoundingClientRect().width > 0) || null; }
function ui2EnergyPulse(pill){ if(!pill) return; pill.classList.remove('ui2-energy-pulse'); void pill.offsetWidth; pill.classList.add('ui2-energy-pulse'); clearTimeout(pill._ui2T); pill._ui2T = setTimeout(()=> pill.classList.remove('ui2-energy-pulse'), 520); }
function levelStatMultiplier(level){
  const L = Math.max(0, Math.min(10, level||0));
  return 1 + 0.01*L + 0.0005*L*L;
}
function getCardPrestige(defId){ return Math.max(0, Math.min(PRESTIGE_TIERS.length, myCardPrestige[defId]||0)); }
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
function maybeLeaderRuleLesson(haveAny){
  if(loadDialogueFlags()[LEADER_RULE_FLAG]) return; setDialogueFlag(LEADER_RULE_FLAG, true);
  DIALOGUES.lesson_leader_rule = leaderRuleScript(haveAny);
  try{ playDialogue('lesson_leader_rule', {force:true}); }catch(e){}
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
function lifetimeDuplicates(id){ return Math.max(myCardDupsLifetime[id]|0, Math.max(0, (myCardCopies[id]||[]).filter(c=> !(c && c.m)).length - 1)); }
function copyIsPlain(c){ return !(c && (c.foil || c.shiny || c.skin)) && !(c && c.uid && typeof socketGemByUid === 'function' && socketGemByUid(c.uid)); }
function setCopyLevel(id, uid, L){
  copyModelSync(id); const c = copyByUid(id, uid); if(!c) return false;
  const was = copyLevel(id, c);
  c.level = Math.max(0, Math.min(LIMIT_BREAK_LEVEL, L|0)); if(c.level > 0) delete c.hatch;
  if(c.level > was) try{ queueEggChoice(id, c.uid); }catch(e){}
  if(c.free && c.free > c.level) c.free = c.level;
  syncBestLevel(id); saveCardCopies(); saveCardLevels(); try{ invalidateCardDefs(); }catch(e){} return true;
}
function copyCreditOf(c){ const cr = (c && c.cr) || {}; return {dust: Math.max(0, cr.dust|0), gold: Math.max(0, cr.gold|0)}; }
function copyRekey(id, c, u){ const old = c.uid; c.uid = u; if(!old || old === u) return;
  const m = typeof myCardSockets !== 'undefined' && myCardSockets[id]; if(m && m[old] != null && m[u] == null){ m[u] = m[old]; delete m[old]; try{ saveCardSockets(); }catch(e){} }
  try{ const p = typeof deckLooksAll === 'function' && deckLooksAll()['~picks']; if(p && Array.isArray(p[id]) && p[id].includes(old)){ p[id] = p[id].map(x=> x === old ? u : x); saveDeckLooks(); } }catch(e){} }
function disenchantSummary(){
  const defs = getCardDefs(); let copies = 0, dust = 0; const per = [];
  Object.keys(myCardCopies).forEach(id=>{ const idx = disenchantableCopies(id); if(!idx.length) return; const d = defs[id]; const each = idx.reduce((t, i)=> t + disenchantValue(d, myCardCopies[id][i]), 0); copies += idx.length; dust += each; per.push({id, n:idx.length, dust:each}); });
  return {copies, dust, per};
}
function disenchantAllExtras(){
  const sum = disenchantSummary(); if(!sum.copies) return sum;
  sum.per.forEach(({id})=>{ const drop = new Set(disenchantableCopies(id)); myCardCopies[id] = (myCardCopies[id]||[]).filter((c, i)=> !drop.has(i)); });
  saveCardCopies(); grantCurrency('dust', sum.dust); saveCurrencies();
  return sum;
}
function cardRarityTier(d){ if(!d) return 'common'; const r = d.rarity || 'common'; if(LEVEL_COST_MULT[r] != null && r !== 'starter') return r; const as = (RARITY_DEFS.find(x=> x.key===r) || {}).as; return as || (r === 'starter' ? 'common' : 'common'); }
function forgeCreditOf(id, uid){ try{ copyModelOn(); }catch(e){} const c = myForgeCredit[id] || {}; return {dust: Math.max(0, c.dust||0), gold: Math.max(0, c.gold||0)}; }
function limitBreakDupsNeeded(d){ const r = (d && d.rarity) || 'common'; if(LIMIT_BREAK_DUPS[r] != null) return LIMIT_BREAK_DUPS[r]; const as = (RARITY_DEFS.find(x=> x.key===r) || {}).as; return LIMIT_BREAK_DUPS[as] || 10; }
function levelGateMap(toLevel){ return toLevel >= 11 ? 50 : toLevel >= 10 ? 31 : toLevel >= 9 ? 26 : toLevel >= 5 ? 16 : 0; }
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
function strangeMateriaSourceText(){
  const nums = Object.keys(STRANGE_MATERIA_DROPS), known = nums.filter(n=> mapIsCharted(+n)), more = known.length < nums.length;
  const many = known.length > 1 || more, list = known.length > 1 ? known.slice(0, -1).join(', ') + ' and ' + known[known.length - 1] : known.join('');
  const who = [known.length ? `the boss${known.length > 1 ? 'es' : ''} of Map${known.length > 1 ? 's' : ''} ${list}` : '', more ? 'bosses beyond the charted maps' : ''].filter(Boolean).join(', and ');
  return `Strange Materia (${who} drop${many ? '' : 's'} it on the first clear)`;
}
function applyCloudForgeTiers(r){ const ed = (r.deleted || !r.data) ? {} : (r.data.edits || {}); try{ localStorage.setItem(FORGE_TIER_EDITS_KEY, JSON.stringify(ed)); }catch(e){} applyForgeTierEdits(ed); }
function forgeTier(){
  let t = 0; try{ t = +localStorage.getItem(FORGE_TIER_KEY) || 0; }catch(e){}
  if(!t){
    let hi = 0; try{ Object.keys(myCardCopies||{}).forEach(id=>{ const L = getCardLevel(id)||0; if(L > hi) hi = L; }); }catch(e){}
    t = (FORGE_TIERS.find(x=> x.cap >= Math.min(10, hi)) || FORGE_TIERS[FORGE_TIERS.length-1]).tier;
    try{ localStorage.setItem(FORGE_TIER_KEY, String(t)); }catch(e){}
  }
  return Math.max(1, Math.min(FORGE_TIERS.length, t));
}
function forgeTierInfo(t){ return FORGE_TIERS[(t || forgeTier()) - 1]; }
function ownedDropCastles(){ try{ return new Set(JSON.parse(localStorage.getItem(CASTLES_OWNED_KEY)||'[]')); }catch(e){ return new Set(); } }
function grantDropCastle(id){ const s = ownedDropCastles(); if(s.has(id)){ addCastleDuplicate(id, 1); return 'spare'; } s.add(id); try{ localStorage.setItem(CASTLES_OWNED_KEY, JSON.stringify([...s])); }catch(e){} return 'new'; }
function mapEnderNodeOf(mapId){ const m = CONQUEST_MAPS.find(x=> x.id===mapId); return m ? (m.nodes.find(n=> n.ender) || m.nodes.find(n=> n.kind==='boss' || n.kind==='finalboss') || null) : null; }
function castleUnlocked(ch){
  if(ch && ch.drop) return ownedDropCastles().has(ch.id);
  if(!ch || !ch.unlockMap) return true;
  try{ const m = CONQUEST_MAPS.find(x=> x.id===ch.unlockMap); const b = mapEnderNodeOf(ch.unlockMap); return !!(b && (loadConquestProgress().completed||[]).includes(conquestNodeId(m.id, b.key))); }catch(e){ return false; }
}
function spareDuplicatesTotal(){ if(!copyModelOn()) return 0; let n = 0; const defs = getCardDefs(); Object.keys(myCardCopies||{}).forEach(id=>{ const d = defs[id]; if(!d || d.token) return; copyModelSync(id); n += fuseAllCountFor(id, maxCopiesForRarity(d.rarity)); }); return n; }
function fuseAllPlan(){
  const defs = getCardDefs(), per = []; let copies = 0, dust = 0, gold = 0;
  if(!copyModelOn()) return {copies, dust, gold, per};
  Object.keys(myCardCopies||{}).forEach(id=>{ const d = defs[id]; if(!d || d.token) return; copyModelSync(id);
    const n = fuseAllCountFor(id, maxCopiesForRarity(d.rarity)); if(!n) return;
    const v = duplicateValue(id), to = myCardCopies[id][bestCopyIdx(id)];
    per.push({id, n, dust: v.dust*n, gold: v.gold*n, to: copyLevel(id, to), toUid: to.uid}); copies += n; dust += v.dust*n; gold += v.gold*n; });
  per.sort((a, b)=> b.n - a.n || b.dust - a.dust);
  return {copies, dust, gold, per};
}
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
function forgeCastlesHTML(){ return forgeReinforceHTML(); }
function castleCanTemper(id){ const L = castleLevelOf(id); if(L >= CASTLE_LIMIT_MAX) return false; if(L >= 20 && levelGateNeed(LIMIT_BREAK_LEVEL)) return false;   const c = castleNetCost(L, id); return (myCurrencies.blossoms||0) >= (c.blossoms||0) && (myCurrencies.dust||0) >= c.dust && (myCurrencies.gold||0) >= c.gold && Object.entries(c.mats||{}).every(([m, n])=> ownedCount(m) >= n); }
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
function deckHeroHalfHTML(d, side){
  const fallbackIco = side==='left' ? '🏰' : '👑';
  if(!d) return `<div class="deck-hero-half deck-hero-half-${side} deck-hero-empty"><span class="deck-hero-ico">${fallbackIco}</span></div>`;
  const [rA, rB] = rarityStops(d.rarity||'common');
  const style = d.art ? `background-image:url('${d.art}');` : `background:linear-gradient(160deg, ${rA}, ${rB});`;
  return `<div class="deck-hero-half deck-hero-half-${side} ${d.art?'has-art':''}" style="${style}">
    ${d.art?'':`<span class="deck-hero-ico">${d.icon||fallbackIco}</span>`}
  </div>`;
}
function startDeckRename(el, deckId, after){
  const d = (myDecks||[]).find(x=> x.id===deckId); if(!el || !d || el.querySelector('input')) return;
  const inp = document.createElement('input'); inp.type = 'text'; inp.className = 'deck-rename-input'; inp.value = d.name; inp.maxLength = 40;
  inp.setAttribute('aria-label', 'Deck name');
  el.replaceChildren(inp); inp.focus(); inp.select();
  let done = false;
  const finish = save=>{ if(done) return; done = true; if(save && inp.value.trim() && inp.value.trim() !== d.name){ renameDeck(deckId, inp.value); try{ showToast(TX('toast.deck-renamed')); }catch(e){} } (after || renderDeckSection)(); };
  inp.addEventListener('keydown', e=>{ if(e.key==='Enter'){ e.preventDefault(); finish(true); } else if(e.key==='Escape'){ e.preventDefault(); finish(false); } e.stopPropagation(); });
  inp.addEventListener('blur', ()=> finish(true));
  inp.addEventListener('click', e=> e.stopPropagation());
}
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
function renderBrambleGrid(){
  const grid = document.getElementById('brGrid'), cnt = document.getElementById('brCount'); if(!grid) return;
  const all = brambleCodexEntries(), shown = brambleFilterList(all, brambleFilter);
  if(cnt) cnt.textContent = TX('ui.ux2-br-count', {n: shown.length, total: all.length});
  grid.innerHTML = shown.length ? shown.map(brambleCardHTML).join('')
    : `<div class="ux2-br-empty"><p>${escapeHtml(TX('ui.ux2-br-empty'))}</p><button type="button" class="btn small" id="brClear">${escapeHtml(TX('ui.ux2-br-clear'))}</button></div>`;
  const cl = document.getElementById('brClear'); if(cl) cl.onclick = ()=>{ brambleFilter = {q:'', origin:'', fx:'', own:'', sort:''}; uiStickySave('brambles', brambleFilter); renderCodex(); };
  try{ wireCardTileFlourish(grid); }catch(e){}
}
function createNewDeck(){
  const n = myDecks.length + 1;
  const d = {id: genDeckId(), name: `Deck ${n}`, characterId: 'castle', leaderId: null, counts: {}};
  myDecks.push(d); saveMyDecks();
  switchActiveDeck(d.id);
  return d;
}
function saveHero(){ try{ localStorage.setItem(HERO_KEY, JSON.stringify(myHero)); }catch(e){} try{ soonCheckMilestones(); }catch(e){} }
function heroLevelOf(h){ const st = heroXpState(h); return {level: st.level, into: Math.floor(st.into), need: st.need}; }
function heroPointsFree(h){ return heroPointsForLevel(heroLevelOf(h).level) - heroPointsSpent(h); }
function heroSkillOffer(h, atLevel){
  const pool = HERO_PEOPLES[h.people].skills.filter(k=> !Object.values(h.picks).includes(k) && heroSkillDef(k));
  let seed = (h.created||1) % 100000 + atLevel*7919; const rnd = ()=> (seed = (seed*16807) % 2147483647) / 2147483647;
  const a = pool.slice(); for(let i = a.length-1; i > 0; i--){ const j = Math.floor(rnd()*(i+1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, 3);
}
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
function heroHallLevelFlourish(body){
  if(!heroLevelUpPending) return; heroLevelUpPending = 0;
  if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const card = body.querySelector('.hero-card-big'); if(!card) return;
  card.classList.remove('is-levelling'); void card.offsetWidth; card.classList.add('is-levelling');
  setTimeout(()=> card.classList.remove('is-levelling'), 1500);
}
function reloadCardSockets(){ try{ const o = JSON.parse(localStorage.getItem(SOCKETS_KEY)||'{}'); myCardSockets = o && typeof o === 'object' ? o : {}; }catch(e){ myCardSockets = {}; } }
function cardHasSocket(d){ return socketSlotsOf(d) > 0; }
function socketSlotsOf(d){ if(!d || d.token || d.hero || d.cardType   || d.field || (d.attack == null && d.health == null)) return 0;
  return (SOCKET_RANKS.includes(socketRankOf(d)) ? 1 : 0) + socketExtraOf(d); }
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
function copySocketGem(id, uid){ const m = myCardSockets[id]; const k = m && uid ? m[uid] : null; return k && gemValid(k) ? k : null; }
function socketGemOfBest(id){ socketsNormalize(id); const a = myCardCopies[id] || [], i = bestCopyIdx(id); return i >= 0 ? socketGemOfCopy(id, a[i]) : null; }
function socketGemByUid(uid){ if(!uid) return null; for(const id in myCardSockets){ const k = myCardSockets[id] && myCardSockets[id][uid]; if(k && gemValid(k)) return k; } return null; }
function socketedCopies(id){ socketsNormalize(id); const a = myCardCopies[id] || []; return copyOrder(id).map(i=> a[i]).filter(c=> socketGemOfCopy(id, c)); }
function socketCopyOf(id, uid){ const a = myCardCopies[id] || []; return uid ? a.find(x=> x && x.uid === uid) || null : (a[bestCopyIdx(id)] || null); }
function socketApply(id, uid, kind){
  if(socketApplyProblem(id, uid, kind)) return null;
  const d = getCardDefs()[id], c = socketCopyOf(id, uid), cost = socketCost(d, 'apply');
  if(!socketPay(cost)) return null;
  const st = materiaStore(); st[kind]--; saveMateria();
  (myCardSockets[id] = myCardSockets[id] || {})[c.uid] = gemParts(copySocketGem(id, c.uid)).concat(kind).join('+'); saveCardSockets(); invalidateCardDefs();
  return {id, uid: c.uid, kind, cost};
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
function deckShowcaseHTML(d, opts){
  opts = opts || {};
  const defs = getCardDefs();
  const castle = CHARACTER_DEFS[d.characterId] || CHARACTER_DEFS.castle;
  const leader = d.leaderId && defs[d.leaderId];
  const sig = deckSignature(d);
  const total = deckTotal(d.counts||{});
  const castleTile = matchCastleTileHTML(castle, castle ? castle.health : 30, castle ? castle.health : 30, 'preview', '');
  const leaderTile = leader ? cardTileHTML(leader, {inPlay:true, size:'full'  }) : `<div class="ds-empty-leader">👑<small>No leader yet</small></div>`;
  return `<div class="deck-showcase ${opts.compact?'is-compact':''}">
    <div class="ds-pair">
      <figure class="ds-slot"><div class="ds-tile">${castleTile}</div><figcaption>🏰 ${escapeHtml(castle ? castle.name : 'Bramble')}</figcaption></figure>
      <figure class="ds-slot"><div class="ds-tile">${leaderTile}</div><figcaption>👑 ${leader ? escapeHtml(leader.name) : 'Leader'}</figcaption></figure>
    </div>
    <div class="ds-info">
      <div class="ds-arch">${sig.archetypes.length ? sig.archetypes.map(a=> `<span class="ds-arch-chip">${escapeHtml(a)}</span>`).join('') : '<span class="ds-arch-chip is-mixed">Mixed</span>'}</div>
      <div class="ds-stats">
        <span title="Average attack"><b>${sig.avgAtk}</b><small>⚔ avg atk</small></span>
        <span title="Average health"><b>${sig.avgHp}</b><small>❤ avg hp</small></span>
        <span title="Average cost (Lumber)"><b>${sig.avgCost}</b><small>🪵 avg cost</small></span>
      </div>
      <div class="ds-meta">${total===DECK_SIZE ? '' : `<span class="short" title="A deck needs exactly ${DECK_SIZE} cards to play">🃏 ${total}/${DECK_SIZE}</span>`}<span title="Battle rating: how strong this deck plays overall">⚔ ${mainDeckLevel(d.counts||{}, d.leaderId)}</span>${(()=>{ const t = Object.entries(d.counts||{}).reduce((a, [id, n])=>{ const c = defs[id]; if(c && n > 0){ a.atk += (c.attack||0) * n; a.hp += (c.health||0) * n; } return a; }, {atk:0, hp:0}); return `<span title="Total Attack of the cards in this deck">🗡️ ${t.atk}</span><span title="Total Health of the cards in this deck">❤️ ${t.hp}</span>`; })()}</div>
    </div>
  </div>`;
}
function enemyDeckLevel(node){
  if(!node || !node.deck) return 0;
  const defs = getCardDefs(); let road = 0;
  try{ road = roadEnemyLevel(edRealNode(node)); }catch(e){}
  const lv = id=>{ const set = node.cardLevels && node.cardLevels[id]; const b = cardBaseLevel(CARD_DEFS_BASELINE[id] || defs[id]); return set != null && set !== '' ? Number(set) : Math.max(b, road || b); };
  const n = Object.values(node.deck).reduce((a, b)=> a + (b||0), 0) || 1;
  const leaders = skirmishLeadersOf(node);
  const cap = node.levelCap || 11;
  const body = deckLevelFrom(node.deck, lv, [], cap) * (DECK_SIZE / n), lead = deckLevelFrom({}, lv, leaders, cap);
  return Math.round(body + lead);
}
function b64EncodeUnicode(str){ return btoa(unescape(encodeURIComponent(str))); }
function b64DecodeUnicode(str){ return decodeURIComponent(escape(atob(str))); }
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
function saveGauntletStreak(n){ try{ localStorage.setItem(GAUNTLET_STREAK_KEY, String(n)); }catch(e){} }
function saveGauntletBest(n){ try{ localStorage.setItem(GAUNTLET_BEST_KEY, String(n)); }catch(e){} }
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
async function enterLiveMatch(row){
  liveQueueing = false;
  if(liveQueuePollTimer){ clearTimeout(liveQueuePollTimer); liveQueuePollTimer = null; }
  if(row.status !== 'active'){ showToast(TX('dialog.your-opponent-left-the-match'), 'warn'); renderArenaSubTabIfOpen(); return; }
  const mySeat = row.player1_id===cloudUserId ? 1 : 2;
  const oppId = mySeat===1 ? row.player2_id : row.player1_id;
  const oppRating = Number(mySeat===1 ? row.player2_rating : row.player1_rating) || 1500;
  const oppDeck = mySeat===1 ? row.player2_deck : row.player1_deck;
  const oppCharacter = mySeat===1 ? row.player2_character : row.player1_character;
  const role = row.host_id===cloudUserId ? 'host' : 'peer';
  let oppName = 'Opponent';
  try{
    const { data: oppProfile } = await sbClient.from('profiles').select('display_name').eq('id', oppId).maybeSingle();
    if(oppProfile && oppProfile.display_name) oppName = oppProfile.display_name;
  }catch(e){   }
  const settings = row.settings || {};
  const isStd = settings.format==='standard' || row.ranked !== false;
  standardMatchActive = isStd; _stdDefsCache = null;
  startLiveRankedMatch({ standard: isStd,
    friendly: row.ranked===false, battleMode: Registry.battleMode(settings.battleMode) ? settings.battleMode : Registry.defaultBattleMode(),
    matchId: row.id, role, mySeat, oppId, oppRating, oppName,
    myDeck: settings.format==='standard' ? loadStandardDeck() : myDeckCounts, myCharacter: myCharacterId,
    oppDeck: oppDeck || {}, oppCharacter: oppCharacter || 'castle', oppLeader: (mySeat===1 ? row.player2_leader : row.player1_leader) || null,
  });
}
function liveReportResult(m, again){
  if(!sbClient || !m || !m.liveMatchId || (m.liveReported && !again)) return Promise.resolve();
  m.liveReported = true; if(!again) m.liveResultNote = 'waiting';
  const winner = m.winner===0 ? null : (m.winner===m.liveMySeat ? cloudUserId : m.liveOpponentId);
  return sbClient.rpc('report_live_match_result_v2', {p_match_id: m.liveMatchId, p_winner_id: winner}).then(({data, error})=>{
    if(!error) return liveReportAnswer(m, data || {}, again);
    m.liveResultNote = null; liveResultRefresh(m);
    if(rpcMissing(error) && m.liveRole==='host') return sbClient.rpc('report_live_match_result', {p_match_id: m.liveMatchId, p_winner_id: winner, p_player1_new_rating: null, p_player2_new_rating: null}).then(()=>{}, ()=>{});
    console.warn('report_live_match_result_v2 failed', error);
  }, ()=>{});
}
function liveDisputeWatch(m){ setTimeout(()=> liveDisputeCheck(m), LIVE_DISPUTE_POLL_MS); }
function loadAsyncRun(){ try{ const r = JSON.parse(localStorage.getItem(ASYNC_RUN_KEY)||'null'); return r && typeof r.wins==='number' ? r : null; }catch(e){ return null; } }
function saveAsyncGhosts(list){ try{ localStorage.setItem(ASYNC_GHOSTS_KEY, JSON.stringify(list)); }catch(e){} }
function myGhostOwnerId(){ return cloudUserId || 'local-player'; }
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
function livePushRaidAttempt(a, onDone){
  if(!liveCanWrite()){ onDone && onDone(false); return; }
  sbClient.from('raid_week_attempts').insert({boss_id: a.bossId, cycle: a.cycle, owner_id: cloudUserId, display_name: a.name, avatar: a.avatar, deck: publicDeck(a.deck), damage: Math.max(0, Math.min(10000, a.damage|0)), won: !!a.won})
    .then(({error})=>{ if(liveTableMissing(error)) LiveData.available = false; onDone && onDone(!error); }, ()=> onDone && onDone(false));
}
function setDialogueSpeed(v){ try{ localStorage.setItem(DIALOGUE_SPEED_KEY, DIALOGUE_SPEEDS[v] ? v : 'medium'); }catch(e){} }
function dialogueSpeedMul(){ return DIALOGUE_SPEEDS[dialogueSpeed()] || 1; }
function expandDialogueDock(){ if(!dialogueDockCollapsed) return; dialogueDock(); const dock = document.getElementById('dialogueDock'); if(dock && dock._setCollapsed) dock._setCollapsed(false); else dialogueDockCollapsed = false; }
function speakerPortraitHTML(sp){
  if(sp.art) return `<img class="dlg-portrait" src="${sp.art}" alt="">`;
  const d = sp.card && getCardDefs()[sp.card];
  return d && d.art ? `<img class="dlg-portrait" src="${d.art}" alt="">` : `<span class="dlg-portrait dlg-portrait-ico">${sp.icon||'💬'}</span>`;
}
function afkLineFor(who){ let h = 0; String(who||'').split('').forEach(ch=> h = (h*31 + ch.charCodeAt(0)) >>> 0); return AFK_LINES[h % AFK_LINES.length]; }
function performDialogueAct(act){
  if(!act || (typeof matchState !== 'undefined' && matchState && !matchState.over)) return;
  try{ fxHook('dialogueAct', act); }catch(e){}
  const [k, v] = String(act).split(':');
  try{
    if(k === 'tab') switchTab(v);
    else if(k === 'sub'){ playSubTab = v; switchTab('play'); }
    else if(k === 'quests'){ if(noticeBoardUnlocked()) openQuestsModal(v || undefined); else { try{ SoundKit.dullTap(); }catch(e){} showToast(TX('ui.map-locked-for-now'), 'warn'); } }
    else if(k === 'tavern') openTavern();
    else if(k === 'forge'){ codexSubTab = 'forge'; switchTab('codex'); }
    else if(k === 'codex'){ codexSubTab = v || 'browse'; switchTab('codex'); }
    else if(k === 'map'){
      const tm = CONQUEST_MAPS.find(m=> m.id === v); if(!tm) return;
      if(!isMapUnlocked(tm, loadConquestProgress()) && !adminModeEnabled){ showToast('🔒 ' + mapLockReason(tm), 'warn'); return; }
      playSubTab = 'conquest'; conquestSelectedMap = v; conquestSelectedNodeKey = null; switchTab('play'); }
    else if(k === 'spot'){ const sp = FEATURE_SPOTS.find(x=> x.key === v); if(sp && featureUnlocked(sp.key)) sp.go(); }
  }catch(e){}
}
function dialogueScript(id){
  const base = DIALOGUES[id]; if(!base) return null; const ed = dialogueEdits[id]; if(!ed) return base;
  return Object.assign({}, base, {lines: base.lines.map((l, i)=>{ const e = ed[i]; if(!e) return l; const o = Object.assign({}, l); if(e.text != null) o.text = e.text; if(e.who) o.who = e.who;
    if(e.options && Array.isArray(o.options)) o.options = o.options.map((op, k)=> e.options[k] != null ? Object.assign({}, op, {label: e.options[k]}) : op); return o; })});
}
function s1lSeen(k){ return !!loadDialogueFlags()['s1l:' + k]; }
function storyGuideEnder(map, node){
  try{ const e = node && mapEnderNodeOf(map.id); if(!e || e.key !== node.key || s1lRun || !loadTutorialDone()) return; if(s1lEnderDone(map) || storyTwoHere(map.id)) return;
    const fl = loadDialogueFlags(), rows = S1L.filter(r=> r[2] === 'end' && s1lAt(r, map) && !fl['s1l:' + r[0]]); if(rows.length) s1lPlay(map, rows); }catch(err){}
}
function storyBaronDue(round, every){ return round >= 2 && (round + 1) % every === 0; }
function storyBanterHere(mapId, node){ const m = CONQUEST_MAPS.find(x=> x.id === mapId), e = m && mapEnderNodeOf(mapId); return !!e && e.key === node.key && !storyTwoHere(mapId) && !S1L.some(r=> r[2] === 'end' && s1lAt(r, m)); }
function storyTwoShelf(body){ if(Object.keys(loadDialogueFlags()).some(k=> /^s2:\d/.test(k))) ensureGroup('story2').then(()=> BramblewoodStory2.shelf(body)).catch(()=>{}); }
function activateSpot(spot, gifts){
  if(spot.needs && !featureUnlocked(spot.needs)) return;
  const first = !featureUnlocked(spot.key);
  if(first){ unlockFeature(spot.key); try{ if(SoundKit.unlock) SoundKit.unlock(); }catch(e){}
    if(spot.key === 'deck') setTimeout(()=>{ try{ const n = releaseHeldPacks(); if(n) fxHook('heldPacks', n); }catch(e){} }, 1200);
    pzCall('waySpot', spot, gifts); return; }
  spot.go();
}
function npcDialogueActive(){ try{ if(tutorialLessonOn()) return false; for(const id of dialoguesPending){ if(!EN5_LESSON_DIALOGUE.test(String(id))) return true; } return false; }catch(e){ return false; } }
function lockedTileTap(el, label){
  if(!el) return;
  try{ SoundKit.dullTap(); }catch(e){}
  el.classList.remove('tile-dull-shake'); void el.offsetWidth; el.classList.add('tile-dull-shake'); setTimeout(()=> el.classList.remove('tile-dull-shake'), 420);
  if(label){ el.querySelectorAll('.map-lock-label').forEach(x=> x.remove()); const l = document.createElement('span'); l.className = 'map-lock-label'; l.textContent = label; l.setAttribute('role', 'status'); el.appendChild(l); setTimeout(()=> l.remove(), 1700); }
}
function areaSpriteOf(key){ return AREA_SPRITE_OF[key] || (/^coop-/.test(String(key)) ? 'dungeon' : null); }
function waySpriteHTML(key, fallback){ const u = wayArtUrl(key);
  return u ? `<img class="way-sprite" src="${u}" alt="" loading="lazy" decoding="async" data-fb="${escapeAttr(fallback || '')}" onerror="this.replaceWith(document.createTextNode(this.dataset.fb))">` : fallback; }
function mapOnlyZoom(lay, from, to, ox, oy, ms, ease, hold){
  const list = lay.querySelector(':scope > .conquest-maps'), N = 18, ks = [], lk = [];
  const lo = list ? {x: list.offsetLeft, y: list.offsetTop} : null;
  for(let k = 0; k <= N; k++){ const t = k / N, sc = from + (to - from) * ease(t);
    ks.push({transform:`scale(${sc})`, transformOrigin:`${ox}px ${oy}px`, offset:t});
    if(list) lk.push({transform:`scale(${1/sc})`, transformOrigin:`${ox - lo.x}px ${oy - lo.y}px`, offset:t}); }
  const o = {duration:ms, easing:'linear', fill: hold ? 'forwards' : 'none'};
  const a = lay.animate(ks, o);
  if(list){ list.style.zIndex = '3'; if(Math.min(from, to) < 1) lay.style.overflow = 'visible'; const b = list.animate(lk, o); const done = ()=>{ list.style.zIndex = ''; lay.style.overflow = ''; };
    a.addEventListener('finish', ()=> setTimeout(()=>{ try{ b.cancel(); }catch(e){} done(); }, 0)); a.addEventListener('cancel', ()=>{ try{ b.cancel(); }catch(e){} done(); }); }
  return a;
}
function leaveSubMap(sm, body){
  const mainEl = document.getElementById('conquestMain');
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const go = ()=>{ conquestSelectedMap = (sm.entry && sm.entry.host) || sm.parent; conquestSelectedNodeKey = null; conquestSubZoom = reduce ? null : 'out'; renderConquestSubTab(body); };
  if(!mainEl || reduce || !mainEl.animate) return go();
  const a = mainEl.animate([{transform:'none', opacity:1}, {transform:'scale(.6)', opacity:0}], {duration:220, easing:'ease-in', fill:'forwards'});
  a.onfinish = go;
}
function fix3QuietTip(el, icon, name, flag){ try{ if(flag) setDialogueFlag(flag, true); }catch(e){} if(el) el.classList.remove('is-new'); try{ fadeNewBang(el); }catch(e){}
  showSpeechBubble(el, `${icon || ''} ${name || ''}`.trim(), 'fix3-quiet-tip', {hold: 2.2}); }
function wandererState(){ const day = localDayKey(); try{ const w = JSON.parse(localStorage.getItem(WANDERER_KEY)||'{}'); return w && w.day === day ? w : {day}; }catch(e){ return {day}; } }
function wandererDealPack(){ const on = getShopPacks().filter(packOnSale); return on[on.length - 1] || null; }
function wandererDealCost(p){ return {gold: Math.round((p.cost.gold||0)*(1 - WANDERER_DISCOUNT)), gems: Math.round((p.cost.gems||0)*(1 - WANDERER_DISCOUNT))}; }
function nodePatchFor(mapId, key){ const e = nodeEdits[mapId] = nodeEdits[mapId] || {}; e.patches = e.patches || {}; e._localAt = Date.now(); return e; }
function nodeCastleId(node){
  if(!node) return null; if(node.characterId) return node.characterId;
  const m = mapOfNode(node); if(!m) return null;
  if(!m.sub && m.id === 'm1') return null;
  const id = (m.sub && MAP_CASTLE[m.id]) || MAP_CASTLE[m.sub ? m.parent : m.id];
  return id && CHARACTER_DEFS[id] ? id : null;
}
function shieldRuleMult(kind){ const k = kind || 'skirmish'; return SHIELD_RULE_MULT[k] != null ? SHIELD_RULE_MULT[k] : (SHIELD_RULE_MULT[baseKind(k)] != null ? SHIELD_RULE_MULT[baseKind(k)] : 1); }
function castleLineText(node){ const sc = skirmishCastle(node); return `🏰 ${sc.hp} HP${sc.shield ? ` · 🔷 ${sc.shield} ${_t('Armour')}` : ''}`; }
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
function roadCurveLine(mapNo){
  const L = ROAD_CURVE_LINE, x = Math.min(1, Math.max(0, ((Number(mapNo) || 0) - L.from) / (L.to - L.from))), lg = v=> Math.log(v / (1 - v));
  const S = roadCurveSeries(mapNo); if(S){ const p = ((Number(mapNo) || 0) - S.from) / Math.max(1, S.to - S.from), on = ab=> Math.round((ab[0] + p * (ab[1] - ab[0])) * 1000) / 1000, b = on(S.boss);
    return {x, series: S, first: on(S.first), last: on(S.last), miniboss: on(S.miniboss), boss: b, bossLo: Math.max(L.floor, b - ROAD_CURVE_TOL), bossHi: b + ROAD_CURVE_TOL}; }
  const at = ab=> x ? Math.round(1000 / (1 + Math.exp(-(lg(ab[0]) + x * (lg(ab[1]) - lg(ab[0])))))) / 1000 : ab[0], boss = at(L.boss);
  return {x, first: at(L.first), last: at(L.last), miniboss: at(L.miniboss), boss, bossLo: x ? Math.max(L.floor, boss - ROAD_CURVE_TOL) : L.bossBand[0], bossHi: x ? boss + ROAD_CURVE_TOL : L.bossBand[1]};
}
function markFieldRow(key){ if(matchState && (matchState.fxLib || matchState.mode === 'rogue'  )) return false;   const st = fieldRowsSeen(); if(st[key] != null) return false; st[key] = fightSerial(); try{ localStorage.setItem(FIELD_ROWS_KEY, JSON.stringify(st)); }catch(e){} return true; }
function scorchedGroundText(){ return TX('ui.fx-scorched'); }
function fieldKindDefsOf(...counts){ const d = getCardDefs(); return [...new Set(counts.flatMap(c=> Object.keys(c || {})))].map(id=> d[id]).filter(Boolean); }
function matchFieldKindDefs(m){ try{ return m && m.players ? fieldKindDefsOf(m.players[1] && m.players[1].deckCounts, m.players[2] && m.players[2].deckCounts) : null; }catch(e){ return null; } }
function boonCountLine(st){ return st ? TX(st.on ? 'ui.df3-on' : 'ui.df3-off', {have: st.have, total: st.total, need: st.need}) : ''; }
function boonCountOfMatch(m){ try{ return m && m.engine && m.engine.boonState ? m.engine.boonState(m.players) : null; }catch(e){ return null; } }
function boonTheme(id){ return TX('ui.pl1-boon-theme-' + id); }
function boonShortText(id){ return TX('ui.pl1-boon-' + id) + ' ' + TX('ui.pl1-boon-theirs', {theme: boonTheme(id)}); }
function boonRowWithCount(row, st){ if(!row || !st) return row; row.short = row.selfish ? boonTheme(row.selfish)     : boonCountLine(st); row.boonOn = !!st.on; return row; }
function revealGateTip(ra){ try{ if(!ra) return '';
  if(ra.mapNum != null) return Number(ra.mapNum) > 20 ? TX('ui.rel2-gate-later') : TX('ui.reveal-gate-mapnum', {n: Number(ra.mapNum)});
  if(ra.map){ const n = mapNumberOf(ra.map); return n != null && n > 20 ? TX('ui.rel2-gate-later') : TX('ui.reveal-gate-map', {n: n != null ? n : ra.map}); } }catch(e){} return ''; }
function levelMixDeck(deck, level){
  const mx = levelMix(level), out = []; let carry = 0;
  Object.entries(deck || {}).forEach(([id, k])=>{ k = k | 0; if(k <= 0) return;
    if(!mx.frac){ out.push([id, k, mx.lo]); return; }
    const want = k * mx.frac + carry, hiN = Math.max(0, Math.min(k, Math.round(want))); carry = want - hiN;
    if(k - hiN > 0) out.push([id, k - hiN, mx.lo]); if(hiN > 0) out.push([id, hiN, mx.hi]); });
  return out;
}
function refPreparedSight(mapId, node, no, deck){
  let r = null; try{ r = fightRules(mapId, node); }catch(e){} if(!r || r.dark !== 'absolute') return null;
  const defs = referenceBaseDefs(), first = id=> { const f = cardFirstMapList(defs[id]); return f ? f.n : Infinity; };
  const add = REF_PREPARED_SIGHT.cards.filter(id=> defs[id] && !deck[id] && first(id) <= no).slice(0, REF_PREPARED_SIGHT.max); if(!add.length) return null;
  const out = Object.assign({}, deck), score = id=> skirmishCardScore(defs[id] || {});
  add.forEach(id=>{ const low = Object.keys(out).filter(x=> !add.includes(x)).sort((a, b)=> score(a) - score(b) || (a < b ? -1 : 1))[0]; if(!low) return; if(!--out[low]) delete out[low]; out[id] = 1; });
  return {deck: out, add};
}
function refSetIds(){ const sets = REF_DECK_SETS || {}, multi = Object.keys(sets).filter(id=> sets[id].perMap), one = Object.keys(sets).filter(id=> !sets[id].perMap);
  return [].concat(...multi.map(id=> [id].concat(Array.from({length: sets[id].n || 0}, (_, i)=> id + '-' + (i + 1))))).concat(['map'], one); }
function refMultiMapNo(mapId, node, r){ const m = mapOfNode(node) || CONQUEST_MAPS.find(x=> x.id === mapId) || null; if(m && m.sub && !m.tower){ const u = mapUnlockNumberOf(m.id); if(u != null) return u; } return r.mapNo; }
function refDeckName(name){ if(!name || !name.lead) return '';
  let lead = name.lead; try{ const d = getCardDefs()[name.lead]; if(d && d.name) lead = d.name; }catch(e){}
  const word = typeof TX === 'function' ? TX('ui.bal13-tactic-' + name.tactic) : name.tactic, roman = ['', ' II', ' III', ' IV', ' V', ' VI', ' VII', ' VIII', ' IX', ' X'][(name.n || 1) - 1] || '';
  return (typeof TX === 'function' ? TX('ui.bal13-deck-name', {lead, tactic: word}) : lead + ' ' + word) + roman; }
function refSetCopyLevels(set, mapNo, base){
  base = base || referenceBaseDefs();
  const copies = []; Object.keys(set.counts || {}).forEach(id=>{ for(let i = 0; i < (set.counts[id] | 0); i++) copies.push({id, bump: 0}); });
  const sc = set.schedule || {}, from = sc.fromMap != null ? sc.fromMap : 1, per = sc.perMap != null ? sc.perMap : 5, n = Math.max(0, Math.floor(Number(mapNo) || 0));
  const capOf = id=>{ const b = base[id]; if(!b) return 0; return Math.max(0, (isBaseLevelCapped(b) ? BASE_CARD_LEVEL_CAP : cardMaxLevel(b)) - cardBaseLevel(b)); };
  for(let m = from; m <= n; m++){
    const rnd = seededRng(hashStr(String(sc.seed || set.id) + ':map' + m)), open = copies.map((c, i)=> i).filter(i=> copies[i].bump < capOf(copies[i].id));
    let k = 0; for(; k < per && open.length; k++){ const j = Math.floor(rnd() * open.length); copies[open[j]].bump++; open.splice(j, 1); }
    for(; k < per; k++){ const room = copies.map((c, i)=> i).filter(i=> copies[i].bump < capOf(copies[i].id)); if(!room.length) break; copies[room[Math.floor(rnd() * room.length)]].bump++; }
  }
  return copies;
}
function skirmishCurveErrText(e){
  if(e && e.unknownCards) return `Couldn't check this fight: its deck names cards the game doesn't know (${e.unknownCards.join(', ')}). A real fight here would fail too.`;
  return `Couldn't check this fight: ${(e && e.message) || e}.`;
}
function applyArtReview(card, rejected, reason, at){
  if(!card) return card;
  if(rejected) card.artReview = {status:'rejected', reason: String(reason || '').trim().slice(0, 300), at: at || new Date().toISOString(), art: artSig(card.art)};
  else delete card.artReview;
  return card;
}
function wireArtReviewDetail(defId, reopen){
  const rj = document.getElementById('edArtReject'), cl = document.getElementById('edArtClear');
  if(rj) rj.addEventListener('click', async ()=>{ const cur = artReviewOf(getCardDefs()[defId]);
    const reason = await bwTextDialog({title: TX('ui.ed-art-rejected'), body: TX('ui.ed-art-reason-body'), value: cur ? cur.reason : '', placeholder: TX('ui.ed-art-reason-ph'), okLabel: TX('ui.ed-art-reject-btn')});
    if(reason == null) return; await saveArtReview(defId, true, reason); if(reopen) reopen(); });
  if(cl) cl.addEventListener('click', async ()=>{ await saveArtReview(defId, false); if(reopen) reopen(); });
}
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
function mpChanged(kind){ if(kind !== 'status') packIndexReset();   mpListeners.forEach(fn=>{ try{ fn(kind); }catch(e){} }); }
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
function pl1XpOnMapShow(){
  const p = pl1XpPending; pl1XpPending = null; pl2SaveXpPending(); if(!p || !xpBarReady()) return;
  const to = loadXp().xp; if(!(to > p.from)) return;
  const spec = xpBarSpec(p.from, to), at = xpBarSpec(p.from, p.from); at.gainText = spec.gainText;
  const el = document.createElement('div'); el.className = 'pl1-xp-float'; el.setAttribute('role', 'status'); el.innerHTML = window.FX.F.xpBarHTML(at);
  document.body.appendChild(el);
  { const pl = document.getElementById('cqMapPill'); if(pl && pl.getClientRects().length) el.style.top = Math.round(pl.getBoundingClientRect().bottom + 8) + 'px'; }
  const bar = el.querySelector('.fxf-xp'), calm = reducedMotion() || !fxAtLeast('med') || !hasGsap();
  const done = ()=>{ setTimeout(()=>{ el.classList.add('is-out'); setTimeout(()=>{ el.remove(); refreshLevelBadge(); }, 400); }, calm ? 1600 : 1100); };
  if(!calm) setTimeout(()=>{ try{ SoundKit.xpFill(); }catch(e){} }, 300);
  Promise.resolve(window.FX.F.xpBarFill(bar, spec, {calm, delay:.25, sound: k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} }})).then(done, done);
}
function dopa2AchvStamp(ids, rush, done){
  if(!dopa2On('achvStamp')) return false;
  const level = dopaFxLevel(), sr = ids.map(id=> (ACHIEVEMENT_DEFS.find(d=> d.id === id) || {}).title || id).join(', ');
  return dopaQueue('claim', ()=>{ const rows = ids.map(id=>{ const t = document.querySelector(`.achv-tile[data-achv-tile="${CSS.escape(id)}"]`), d = ACHIEVEMENT_DEFS.find(a=> a.id === id);
      return t && d ? {el: t.querySelector('.achv-medal'), tile: t, icon: d.icon, tier: d.tier || 1} : null; }).filter(Boolean);
    return FX.V.achvStamp(rows, {level, sr, onImpact: rush, onDone: done}); });
}
function questDoneDrop(n){
  if(!(n > 0)) return;
  questDonePending += n; clearTimeout(questDoneTimer);
  const go = ()=>{ const k = questDonePending; questDonePending = 0; try{ const F = window.FX && window.FX.F; if(!F || !F.errandOffer || reducedMotion() || fxLevel() === 'none') return;
    const b = (currentTab === 'home' && document.getElementById('homeChipClaim')) || document.querySelector('.topbar-wrap'), on = b && b.offsetParent;
    F.errandOffer(on ? b : null, {text: k > 1 ? `${k} quests done!` : 'Quest done!'}); try{ SoundKit.pageTurn && SoundKit.pageTurn(); }catch(e){} }catch(e){} };
  questDoneTimer = setTimeout(go, (typeof matchState !== 'undefined' && matchState) ? 2200 : 300);
}
function grantSkirmishKitItem(energy, rng){
  if(!featureUnlockedSafe('fieldkit')) return null;
  const o = loadItems(), today = itemDay();
  if(o.winDay !== today){ o.winDay = today; o.winCount = 0; }
  if((o.winCount||0) >= SKIRMISH_KIT_PER_DAY) return null;
  const chance = kitDropChance(energy); if(!(chance > 0) || !((rng || Math.random)() < chance)) return null;
  const pool = Object.keys(ITEM_DEFS).filter(id=> (o.counts[id]||0) < ITEM_CAP);
  if(!pool.length) return null;
  const tot = pool.reduce((t, id)=> t + (SKIRMISH_KIT_WEIGHT[id] || 1), 0); let x = Math.random() * tot, pick = pool[pool.length - 1];
  for(const id of pool){ x -= (SKIRMISH_KIT_WEIGHT[id] || 1); if(x < 0){ pick = id; break; } }
  o.counts[pick] = (o.counts[pick]||0) + 1; o.winCount = (o.winCount||0) + 1; saveItems(o);
  return {id: pick, nth: o.winCount, of: SKIRMISH_KIT_PER_DAY, chance};
}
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
function nextNoticeMs(){ const n = new Date(), h = n.getHours(); const nh = DAILY_QUEST_SLOTS.find(x=> x > h); if(nh == null) return null; const t = new Date(n.getFullYear(), n.getMonth(), n.getDate(), nh); return t - n; }
function rewardRushRow(kind, glyph, startVal){
  const t = rewardRushTally(); let row = t.querySelector(`[data-rr="${kind}"]`);
  if(!row){ row = document.createElement('div'); row.className = 'rr-row'; row.dataset.rr = kind; row.innerHTML = `<i>${glyph}</i><b>${fmtRushNum(startVal)}</b><small></small>`; row._val = startVal; row._gain = 0; t.appendChild(row); }
  return row;
}
function rewardRush(fromRect, reward, opts){
  opts = opts || {};
  const cx = fromRect.left + fromRect.width/2, cy = fromRect.top + fromRect.height/2;
  const entries = Object.entries(reward || {}).filter(([k, v])=> v > 0 && CURRENCY_META[k]);
  if(opts.xp) entries.push(['xp', opts.xp]);
  if(!entries.length) return Promise.resolve();
  const total = entries.reduce((a, [, v])=> a + v, 0), litter = Array.isArray(opts.litter) && opts.litter.length ? opts.litter : null;
  if(!litter) try{ SoundKit.rewardClaim(); }catch(e){}
  clearTimeout(_rrFade);
  const rows = entries.map(([k, v])=>{
    const glyph = k === 'xp' ? '⭐' : CURRENCY_META[k].glyph;
    const now = k === 'xp' ? 0 : (myCurrencies[k] || 0);
    const row = rewardRushRow(k, glyph, k === 'xp' ? 0 : now - v);
    row._target = (row._target != null ? row._target : row._val) + v; row._gain += v;
    row.querySelector('small').textContent = `+${fmtRushNum(row._gain)}`;
    if(k === 'xp') row.querySelector('b').textContent = 'XP';
    return {k, v, glyph, row};
  });
  const scheduleFade = (ms)=>{ clearTimeout(_rrFade); _rrFade = setTimeout(()=>{ const t = _rrTally; if(!t) return; t.classList.remove('is-in'); t.classList.add('is-out'); setTimeout(()=>{ if(t === _rrTally){ t.remove(); _rrTally = null; } }, 600); }, ms); };
  const settleRow = (k, row)=>{ if(k !== 'xp'){ row._val = row._target; row.querySelector('b').textContent = fmtRushNum(row._val); } };
  const fxl = fxLevel(), low = fxl === 'low';
  if(reducedMotion() || fxl === 'none'){ rows.forEach(({k, row})=> settleRow(k, row)); scheduleFade(2600); return Promise.resolve(); }
  if(!litter) rewardRushStars(cx, cy, opts.big ? 30 : 20);
  const swarm = litter ? litter.length : Math.min(low ? 16 : 48, Math.max(6, Math.min(opts.big ? 48 : 28, Math.round(6 + Math.log2(total + 1) * (opts.big ? 4 : 2.6)))));
  const ics = [];
  rows.forEach(({k, v, glyph, row}, ri)=>{
    const n = litter ? (ri ? 0 : litter.length) : Math.max(low ? 2 : 3, Math.round(swarm * (entries.length === 1 ? 1 : Math.max(0.25, v / total))));
    if(!n){ settleRow(k, row); return; }
    row._pending = (row._pending || 0) + n;
    for(let i = 0; i < n; i++) ics.push({k, glyph, row, per: v / n});
  });
  let sprayEnd = 0;
  ics.forEach((ic, j)=>{
    if(litter){ ic.x = litter[j].x; ic.y = litter[j].y; }
    else { const a = Math.random() * Math.PI * 2, d = 46 + Math.random() * Math.min(150, 60 + swarm * 3); ic.x = cx + Math.cos(a) * d; ic.y = cy + Math.sin(a) * d * .6 + 18; }
    const el = document.createElement('span'); el.className = 'rr-ico'; el.innerHTML = ic.glyph; el.style.left = ic.x + 'px'; el.style.top = ic.y + 'px'; document.body.appendChild(el); ic.el = el;
    if(litter) return;
    const dx = cx - ic.x, dy = cy - ic.y, delay = 40 + j * 14, dur = 420 + Math.random() * 160; sprayEnd = Math.max(sprayEnd, delay + dur);
    el.animate([{transform:`translate(calc(-50% + ${dx.toFixed(1)}px), calc(-50% + ${dy.toFixed(1)}px)) scale(.3)`, opacity:0},
      {transform:`translate(calc(-50% + ${(dx * .5).toFixed(1)}px), calc(-50% + ${(dy * .5 - 60).toFixed(1)}px)) scale(1.15)`, opacity:1, offset:.45},
      {transform:'translate(-50%, -50%) scale(1)', opacity:1, offset:.78}, {transform:'translate(-50%, calc(-50% - 8px)) scale(1)', opacity:1, offset:.88},
      {transform:'translate(-50%, -50%) scale(1)', opacity:1}], {duration:dur, delay, easing:'cubic-bezier(.3,.7,.4,1)', fill:'both'});
  });
  const pull0 = litter ? 80 : sprayEnd + 140;
  if(!low) setTimeout(()=>{ rows.forEach(({row})=>{ if(!row.isConnected) return; const rr = row.getBoundingClientRect();
    for(let q = 0; q < 2; q++){ const ring = document.createElement('span'); ring.className = 'rr-pull'; ring.style.left = (rr.left + 18) + 'px'; ring.style.top = (rr.top + rr.height / 2) + 'px'; document.body.appendChild(ring);
      const a = ring.animate([{transform:'translate(-50%, -50%) scale(.15)', opacity:.9}, {transform:'translate(-50%, -50%) scale(1)', opacity:0}], {duration:700, delay:q * 160, easing:'cubic-bezier(.2,.7,.3,1)', fill:'both'});
      a.onfinish = ()=> ring.remove(); setTimeout(()=> ring.remove(), 1400); } });
    try{ SoundKit.swiftZip && SoundKit.swiftZip(); }catch(e){} }, pull0);
  const rowAt = new Map(); rows.forEach(({row})=>{ const r = row.getBoundingClientRect(); rowAt.set(row, {x: r.left + 18, y: r.top + r.height / 2}); });
  const far = ic=>{ const p = rowAt.get(ic.row); return Math.hypot(p.x - ic.x, p.y - ic.y); };
  let t = pull0 + 160, g = litter ? 90 : 110, lastLand = 0, lastTick = 0, landed = 0, allIn = null;
  const land = ic=>{ if(ic.done) return; ic.done = true; ic.el.remove(); const row = ic.row; row._pending = Math.max(0, (row._pending || 1) - 1); landed++;
    if(ic.k !== 'xp'){ row._val = row._pending ? Math.min(row._target, row._val + ic.per) : row._target; row.querySelector('b').textContent = fmtRushNum(row._val); }
    row.classList.remove('is-bump'); void row.offsetWidth; row.classList.add('is-bump');
    const now = performance.now(); if(now - lastTick > 40){ lastTick = now; try{ SoundKit.chestPing && SoundKit.chestPing(Math.min(13, Math.round(landed * 13 / ics.length))); }catch(e){} }
    if(landed === ics.length){ if(litter) try{ SoundKit.rewardClaim(); }catch(e){} if(allIn) allIn(); } };
  ics.slice().sort((a, b)=> far(b) - far(a)).forEach(ic=>{
    const dep = t; t += g; g = Math.max(26, g * .86); lastLand = dep + 480;
    setTimeout(()=>{ const el = ic.el; if(!el.isConnected) return land(ic); const tr = ic.row.getBoundingClientRect(), tx = tr.left + 18 - ic.x, ty = tr.top + tr.height / 2 - ic.y;
      const len = Math.hypot(tx, ty) || 1, bend = (Math.random() - .5) * Math.min(260, len * .6), mx = tx / 2 - ty / len * bend, my = ty / 2 + tx / len * bend - 60;
      const kf = [{transform:'translate(-50%, -50%) scale(1)', offset:0}, {transform:'translate(-50%, calc(-50% - 12px)) scale(1.12)', offset:.14}];
      for(let i = 1; i <= 7; i++){ const s = (i / 7) * (i / 7), x = 2 * (1 - s) * s * mx + s * s * tx, y = 2 * (1 - s) * s * my + s * s * ty - 12 * (1 - s);
        kf.push({transform:`translate(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px)) scale(${(1.12 - .55 * s).toFixed(2)})`, offset:.14 + .86 * i / 7}); }
      const a = el.animate(kf, {duration:480, easing:'linear', fill:'forwards'}); a.onfinish = ()=> land(ic); setTimeout(()=> land(ic), 1200);
    }, dep);
  });
  scheduleFade(lastLand + 2400);
  return new Promise(res=>{ allIn = res; setTimeout(()=> ics.forEach(land), lastLand + 2500); });
}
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
function medalsGridHTML(){
  const st = loadLifetimeStats();
  return STAT_MEDALS.map(m=>{ const v = st[m.counter]||0, t = medalTier(m.counter, v), next = m.steps[t+1];
    const pct = next!=null ? Math.round(Math.min(1, v/next)*100) : 100;
    return `<div class="qn-medal tier-${t}" title="${next!=null ? `Next: ${MEDAL_NAMES[t+1]} at ${next.toLocaleString()}` : 'Top medal reached'}">
      <span class="qn-medallion" style="--p:${pct}"><span>${t>=0 ? MEDAL_ICONS[t] : m.icon}</span></span>
      <span class="qn-medal-l">${escapeHtml(m.label)}</span><span class="qn-medal-v">${v.toLocaleString()}${next!=null ? `<small> / ${next.toLocaleString()}</small>` : ''}</span></div>`; }).join('');
}
function noticeQuestListHTML(q){
  const rows = [], bar = (v, g)=> `<span class="qn-bar"><span style="width:${Math.round(Math.min(1, v / Math.max(1, g))*100)}%"></span></span>`;
  q.dailyList.slice().sort((a, b)=> a.slot - b.slot).forEach(x=>{ if(q.claimedDaily.includes(x.id)) return; const v = dailyNoticeProgress(q, x); rows.push({k:'Daily', ico: QUEST_ICON[x.counter] || '📜', label:x.label, v, g:x.goal, go:'.qn-daily'}); });
  visibleQuestTiers('weekly', q).forEach(t=> t.quests.forEach(x=>{ if(q.claimedWeekly.includes(x.id)) return; rows.push({k:'Weekly', ico: QUEST_ICON[x.counter] || '📜', label:x.label, v:Math.min(x.goal, q.weekly[x.counter]||0), g:x.goal, go:'.qn-weekly'}); }));
  try{ if(journeysOpen() && !JOURNEYS_HIDDEN){ const st = loadJourneys(); Object.keys(SUBFACTION_JOURNEYS).forEach(k=>{ const j = SUBFACTION_JOURNEYS[k], n = st[k]|0, next = j.steps[n]; if(next) rows.push({k:'Journey', ico:j.icon, label:`${j.name}: ${next[2]}`, v:n, g:j.steps.length, go:'.qn-journeys', journey:true}); }); } }catch(e){}
  if(!rows.length) return `<section class="qn-quests"><div class="qn-sign"><b>Your dailies</b><span>all done for now</span></div></section>`;
  return `<section class="qn-quests"><div class="qn-sign"><b>Your dailies</b><span>${rows.length} going</span></div>
    <ul class="qn-qlist">${rows.map(r=>{ const done = !r.journey && r.v >= r.g; return `<li><button type="button" class="qn-qrow ${done ? 'is-done' : ''}" data-qn-go="${r.go}"><span class="qn-qk">${r.k}</span><span class="qn-qico" aria-hidden="true">${r.ico}</span><span class="qn-ql">${escapeHtml(r.label)}</span><span class="qn-prog">${bar(r.v, r.g)}<b>${done ? 'Claim!' : `${r.v}/${r.g}`}</b></span></button></li>`; }).join('')}</ul></section>`;
}
function questNoteGhost(note){
  try{ if(!note || reducedMotion() || (typeof fxLevel === 'function' && fxLevel() === 'none')) return null;
    const r = note.getBoundingClientRect(); if(!r.width) return null;
    const g = note.cloneNode(true); g.classList.add('qn-ghost'); ['data-qid', 'data-claim-id', 'data-claim-kind', 'role', 'tabindex'].forEach(k=> g.removeAttribute(k));
    g.setAttribute('aria-hidden', 'true'); g.querySelectorAll('.qn-swap, .qn-new, .fxe-curl').forEach(x=> x.remove());
    const cs = getComputedStyle(note), w = note.offsetWidth, h = note.offsetHeight;
    Object.assign(g.style, {position:'fixed', left: (r.left + (r.width - w) / 2) + 'px', top: (r.top + (r.height - h) / 2) + 'px', width: w + 'px', height: h + 'px',
      margin:'0', zIndex:'1200', pointerEvents:'none', rotate: cs.rotate && cs.rotate !== 'none' ? cs.rotate : '0deg'});
    document.body.appendChild(g);
    const q = g.getBoundingClientRect(), dx = (r.left + r.width / 2) - (q.left + q.width / 2), dy = (r.top + r.height / 2) - (q.top + q.height / 2);
    if(Math.abs(dx) > .5 || Math.abs(dy) > .5){ g.style.left = (parseFloat(g.style.left) + dx) + 'px'; g.style.top = (parseFloat(g.style.top) + dy) + 'px'; }
    return g;
  }catch(e){ return null; }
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
function saveAbRun(run){ try{ if(run) localStorage.setItem(AB_RUN_KEY, JSON.stringify(run)); else localStorage.removeItem(AB_RUN_KEY); }catch(e){} }
function abPool(stage){
  liveRefreshGhosts('autobattle');
  const rec = LiveData.ghosts.autobattle.concat(loadAbGhosts()).filter(g=> g.owner!==myGhostOwnerId() && g.owner!==cloudUserId);
  const key = stage + ':' + Math.floor(Date.now()/(7*24*3600*1000)) + ':' + rec.length + ':' + (LiveData.ghostsAt.autobattle||0);
  if(!_abPoolCache[key]) _abPoolCache[key] = AutoB.opponentPool(getCardDefs(), CHARACTER_DEFS, stage, rec, Date.now());
  return _abPoolCache[key];
}
function castleTileHTML(c, extra){ return `<div class="ab-castle-tile ${extra||''}"><div class="ab-castle-ico">${c.icon||'🏰'}</div><div class="ab-castle-name">${escapeHtml(c.name)}</div><div class="ab-castle-hp">🏰 ${c.health} HP</div><div class="ab-castle-fx">${escapeHtml(castleBlurb(c))}</div></div>`; }
function abStatusBarHTML(run){
  const goal = AutoB.AB.WIN_GOAL;
  return `<div class="ab-status">
    ${abHeartsHTML(run)}
    <span class="ab-stat" title="Wins this run">🏆 <b>${run.wins}</b>${run.endless ? ' · ♾️ Endless' : ` / ${goal}`}</span>
    <span class="ab-stat" title="Fights played">⚔️ Fight ${run.fights + (run.phase==='prep'?1:0)}</span>
    <span class="ab-stat ab-penalty" title="Health lost on a loss">Loss costs ${AutoB.lossPenalty(run.fights+1)} ❤️</span>
    ${run.leader ? `<span class="ab-stat" title="Deck level: card rarity × level; leaders count double.">📈 Deck Lv <b>${AutoB.runDeckLevel(getCardDefs(), run)}</b></span>` : ''}
  </div>`;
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
function msUntilNextPvpTicket(){ const t = loadPvpTickets(); return t.count >= PVP_TICKETS_PER_DAY ? null : Math.max(0, (t.at||Date.now()) + PVP_TICKET_REGEN_MS - Date.now()); }
function myPvpDeckLevel(){ return deckPowerLevel(myDeckCounts, myLeaderId) || 1; }
function loadPvpStdDecks(){ try{ return JSON.parse(localStorage.getItem(PVP_STD_DECKS_KEY)||'[]') || []; }catch(e){ return []; } }
function pickPvpStranger(seed, std){
  let recent = []; try{ recent = JSON.parse(localStorage.getItem(PVP_RECENT_KEY)||'[]'); }catch(e){}
  const lvl = std ? (deckPowerLevel(std, null) || 1) : myPvpDeckLevel();
  const res = Ghosts.matchPvp({rating: rankPoolRating()  , deckLevel: lvl}, pvpCandidates(std ? true : false), seed, recent);
  if(res.opponent){ recent = [res.opponent.owner].concat(recent.filter(o=> o!==res.opponent.owner)).slice(0, 5); try{ localStorage.setItem(PVP_RECENT_KEY, JSON.stringify(recent)); }catch(e){} }
  return res;
}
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
function clearAsyncMatchState(){ try{ localStorage.removeItem(ASYNC_MATCH_KEY); }catch(e){} }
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
function wireArenaFieldShowcase(root){
  const items = root.querySelectorAll('[data-ar3-field]'); if(!items.length) return;
  const close = keep=> items.forEach(el=>{ if(el !== keep){ el.classList.remove('is-open'); el.setAttribute('aria-expanded', 'false'); } });
  const open = el=>{ close(el); el.classList.add('is-open'); el.setAttribute('aria-expanded', 'true'); };
  items.forEach(el=>{
    let timer = null, longed = false;
    el.addEventListener('pointerdown', e=>{ if(e.pointerType === 'mouse') return; longed = false; clearTimeout(timer); timer = setTimeout(()=>{ longed = true; open(el); try{ navigator.vibrate && navigator.vibrate(8); }catch(_){} }, 380); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(t=> el.addEventListener(t, ()=> clearTimeout(timer)));
    el.addEventListener('contextmenu', e=>{ if(longed) e.preventDefault(); });
    el.addEventListener('click', ()=>{ if(longed){ longed = false; return; } if(el.classList.contains('is-open')) close(); else open(el); });
    el.addEventListener('keydown', e=>{ if(e.key === 'Escape'){ close(); el.blur(); } else if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); if(el.classList.contains('is-open')) close(); else open(el); } });
  });
  if(!root._ar3Outside){ root._ar3Outside = true; document.addEventListener('pointerdown', e=>{ if(!root.isConnected) return; if(!(e.target.closest && e.target.closest('[data-ar3-field]'))) root.querySelectorAll('[data-ar3-field].is-open').forEach(el=>{ el.classList.remove('is-open'); el.setAttribute('aria-expanded', 'false'); }); }, true); }
}
function persistNodeEdits(){ try{ localStorage.setItem(NODE_EDITS_KEY, JSON.stringify(nodeEdits)); }catch(e){} }
function ambushDeck(foe){
  const defs = getCardDefs(), want = foe === 'hummingbirds' ? 'tribes' : '';
  { const fixed = AMBUSH_DECKS[foe === 'hummingbirds' ? 'hummingbirds' : 'otters']; if(fixed && Object.keys(fixed).every(id=> defs[id])) return Object.assign({}, fixed); }
  let ids = Object.keys(defs).filter(id=>{ const d = defs[id]; if(!d || d.token || d.test || d.hero) return false; const src = cardSourceOf(d) || {};
    return src.kind === 'pack' && (parseInt(src.tier, 10)||1) === 11 && (src.side||'') === want && ['common','uncommon','starter'].includes(d.rarity||'common'); });
  if(ids.length < 3){ try{ ids = Object.keys(tutorialDecksFor(1, foe).mine).filter(id=> defs[id]); }catch(e){} }
  const AMBUSH_DECK_SIZE = ambushDeckSize(), deck = {}, pick = ids.slice(0, 7); let n = 0; pick.forEach(id=>{ const k = Math.min(3, maxCopiesForRarity((defs[id] || {}).rarity), AMBUSH_DECK_SIZE.target - n); if(k > 0){ deck[id] = k; n += k; } });
  for(let pass = 0; pass < 5 && n < AMBUSH_DECK_SIZE.min; pass++) pick.forEach(id=>{ if(n < AMBUSH_DECK_SIZE.target && (deck[id] || 0) < maxCopiesForRarity((defs[id] || {}).rarity)){ deck[id] = (deck[id] || 0) + 1; n++; } });
  return deck;
}
function ambushPending(){ const st = ambushState(); return !!st.triggered && !(loadConquestProgress().completed || []).includes(conquestNodeId((ambushMap()||{}).id, 'ambush')); }
function markHiddenPopped(keys){ if(!keys.length) return; const st = hiddenState(); keys.forEach(k=> st.popped[k] = Date.now()); saveHiddenState(st); }
function saveJumperState(s){ try{ localStorage.setItem(JUMPER_KEY, JSON.stringify(s)); }catch(e){} }
function conquestRankFor(m, node){
  const hq = m.players[1].hq, frac = hq.maxHp > 0 ? Math.max(0, hq.hp)/hq.maxHp : 0;
  const base = rankForHqFraction(frac);
  const dg = node && node.kind === 'dungeon' ? (m.dungeon ? m.dungeon.cfg : dungeonConfig(node)) : null;
  const bossy = dg ? ['elite','boss'].includes(dg.tier) : /elite|boss/.test(baseKind((node && node.kind) || ''));
  if(base !== 'S' || !bossy || hq.hp < hq.maxHp) return base;
  let lost = 0; Object.values(m.stats||{}).forEach(st=>{ if(st && st.side==='A') lost += (st.deaths||0); });
  return lost === 0 ? 'SSS' : 'SS';
}
function mfxPlay(cue, el, arg, key){
  if(!mfxSoundOk(key || cue)) return false;
  try{ if(SoundKit[cue]) SoundKit.at(el || 0, ()=> SoundKit[cue](arg)); }catch(e){}
  return true;
}
function mfxPatch(layer, kind, w, h){
  const el = document.createElement('i'); el.className = 'mfx-patch ' + kind; el._w = w; el._h = h; layer.appendChild(el); return el;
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
function fmtDropPct(p){ const v = p * 100; return (v >= 10 ? Math.round(v) : Math.round(v * 100) / 100) + '%'; }
function mapGatePos(taken, from){
  let at = from, best = -Infinity;
  for(let y = 10; y <= 90; y += 8) for(let x = 10; x <= 90; x += 8){ const s = 4 * Math.min(22, ...taken.map(q=> Math.hypot(x - q.x, (y - q.y) * .8))) - Math.hypot(x - from.x, (y - from.y) * .8); if(s > best){ best = s; at = {x, y}; } }
  return at;
}
function completeConquestNode(node, rank){
  if(node && c13NodeIsAdminTest(node.mapId)) return;
  const progress = loadConquestProgress();
  const id = conquestNodeId(node.mapId, node.nodeId);
  const cos2Was = {first: !progress.completed.includes(id), mapCleared: conquestMapCleared(node.mapId)};
  if(!progress.completed.includes(id) || (rank && !rankAtLeast(progress.ranks[id], rank))){ try{ if(!node.adminTest) pl2QueueMapMoment(node.mapId, node.nodeId, rank || progress.ranks[id] || null); }catch(e){} }
  if(!progress.completed.includes(id)) progress.completed.push(id);
  if(!progress.clearedAt) progress.clearedAt = {}; if(!progress.clearedAt[id]) progress.clearedAt[id] = Date.now();
  if(node.kind==='raidboss' && !progress.raidUnlocked.includes(id)) progress.raidUnlocked.push(id);
  if(rank && !rankAtLeast(progress.ranks[id], rank)) progress.ranks[id] = rank;
  try{ const map = CONQUEST_MAPS.find(m=> m.id===node.mapId); if(map){ progress.found = progress.found || [];
    map.nodes.filter(n=> n.chance > 0 && !progress.found.includes(conquestNodeId(map.id, n.key))).forEach(n=>{
      const rq = n.requires||[], ok = !rq.length || rq[nodeNeedsAllLinks(n) ? 'every' : 'some'](k=> progress.completed.includes(conquestNodeId(map.id, k)));
      if(ok && Math.random() < n.chance) progress.found.push(conquestNodeId(map.id, n.key)); }); } }catch(e){}
  saveConquestProgress(progress);
  steamCheckProgress();
  try{ cos2AfterClear(node, cos2Was); }catch(e){}
}
function bal24PillHTML(key){ const m = adminModeEnabled ? bal24Mark(key) : null; if(!m || !m.flag) return '';
  const r = BAL24_PRO_MARKS.rule || {}, tip = TX(m.flag === 'weak' ? 'ui.bal24-sk-tip' : 'ui.bal24-wk-tip', {key, decks: (m.flagDecks || []).join(', '), pct: Math.round((m.flagRef != null ? m.flagRef : m.mapRef) * 100), cut: Math.round((m.flag === 'weak' ? r.skEasy : r.wkStrong) * 100)});
  return `<span class="bal24-pill" data-flag="${m.flag}" title="${escapeAttr(tip)}">${escapeHtml(TX(m.flag === 'weak' ? 'ui.bal24-too-weak' : 'ui.bal24-too-strong'))}</span>`; }
function bal24RefLineHTML(key, weak, m){
  m = m || bal24Mark(key); if(!m || m.mapRef == null) return '';
  const r = BAL24_PRO_MARKS.rule || {}, cut = Math.round((weak ? r.wkStrong : r.skEasy) * 100), pct = Math.round(m.mapRef * 100), bad = !!m.flag, gen = String(BAL24_PRO_MARKS.generated || '').slice(0, 10);
  const tip = TX('ui.ui35-ref-tip', {date: gen || '?'});
  return `<span class="bal24-refline" data-flag="${bad ? m.flag : ''}" data-ref-pct="${pct}" title="${escapeAttr(tip)}"><b>${escapeHtml(TX(weak ? 'ui.ui35-ref-wk' : 'ui.ui35-ref-sk', {pct}))}</b> <span class="bal24-band">${escapeHtml(TX(weak ? 'ui.ui35-ref-cut-wk' : 'ui.ui35-ref-cut-sk', {cut}))}${bad && m.flagRef != null ? ' · ' + escapeHtml(TX('ui.ui35-ref-worst', {pct: Math.round(m.flagRef * 100)})) : ''}</span>${gen ? ` <small class="ui35-ref-date">${escapeHtml(gen)}</small>` : ''}</span>`;
}
function setSkirmYou(v){ try{ localStorage.setItem(SKIRM_YOU_KEY, v || refDefaultSet()); }catch(e){} skirmDraw = null; }
function skirmYouDraw(map, node, choice){
  if(choice === 'my') return {set: 'my', label: TX('ui.ui10-my-deck'), rank: null, of: null};
  let rs = null; try{ rs = refSetFor(choice, map.id, node); }catch(e){}
  if(!rs) return {set: choice, label: refSetLabelTX(choice), rank: null, of: null};
  const mu = refMultiOf(choice);
  if(!mu) return {set: choice, label: rs.label || refSetLabelTX(choice), rank: null, of: null};
  const list = (mu.set.decks || {})[rs.deckMap] || [], ratings = list.map(e=> skirmRefRating(e.parts)), mine = ratings[rs.pick - 1];
  const rank = mine == null ? null : 1 + ratings.filter((r, i)=> r > mine || (r === mine && i < rs.pick - 1)).length;
  return {set: mu.id + '-' + rs.pick, label: rs.label, rank, of: list.length};
}
function skirmDrawFor(map, entry, node){
  const choice = skirmYou();
  if(skirmDraw && skirmDraw.key === node.key && skirmDraw.choice === choice) return skirmDraw;
  const pick = drawSkirmEnemy(map.id, entry); if(!pick) return null;
  skirmDraw = {key: node.key, choice, enemy: Object.assign({}, pick, {rank: skirmEnemyRank(entry.decks, pick.id), of: (entry.decks || []).length}), you: null};
  skirmDraw.you = skirmYouDraw(map, node, choice);
  return skirmDraw;
}
function skirmRankHTML(r, of){ if(r == null) return '';
  const tip = TX('ui.ui12-deck-rank-tip', {r: skirmRankLabel(r), n: of || '?'});
  return `<span class="ui12-drank" data-rank="${r >= 5 ? '5' : r}" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}"><i aria-hidden="true"></i><b>${escapeHtml(skirmRankLabel(r))}</b></span>`; }
function refSetLabelTX(id){ if(!id || id === 'map') return TX('ui.pref-set-map'); const mu = refMultiOf(id); if(mu) return mu.pick == null ? TX('ui.ref5-random') : refMultiLabel(mu.pick, mu.set.n || 0); return (REF_DECK_SETS[id] || {}).label || id; }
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
function dungeonNextTicketMs(){ const d = new Date(); d.setHours(24, 0, 0, 0); return d.getTime() - Date.now(); }
function dungeonGateOk(mapId){ return loadDungeonTickets().n > 0; }
function dungeonSweepBtnHTML(map){
  const node = dungeonSweepNode(map); if(!node) return '';
  if(!isPremiumPlayer()) return `<button type="button" class="btn dg-sweep is-locked" data-dungeon-sweep="${escapeAttr(map.id)}" aria-disabled="true" title="${escapeAttr(TX('ui.dungeon-sweep-locked'))}">${escapeHtml(TX('ui.dungeon-sweep'))} <span class="premium-badge">${escapeHtml(TX('ui.premium-badge'))}</span></button>`;
  if(dungeonTicketsLeft() <= 0) return `<button type="button" class="btn dg-sweep is-nokeys" data-dungeon-sweep="${escapeAttr(map.id)}" data-nokeys="1" aria-disabled="true" title="${escapeAttr(dungeonNoKeysText())}">${escapeHtml(TX('ui.dungeon-sweep'))}</button>`;
  return `<button type="button" class="btn dg-sweep" data-dungeon-sweep="${escapeAttr(map.id)}" aria-haspopup="true" title="${escapeAttr(TX('ui.dungeon-sweep-tip', {floor: node.floor, e: nodeEnergyCost(map, node) || 1}))}">${escapeHtml(TX('ui.dungeon-sweep'))}</button>`;
}
function dungeonStakeKey(mapId){ const s = loadDungeonTickets(); if(s.n <= 0) return false; s.n -= 1; saveDungeonTickets(s); return true; }
function dungeonRunLost(mapId){
  const map = CONQUEST_MAPS.find(m=> m.id === mapId); if(!isDailyDungeonMap(map)) return 0;
  const best = dungeonBestFloor(mapId), s = loadDungeonTickets(); s.best = s.best || {}; s.best[mapId] = best; saveDungeonTickets(s);
  const p = loadConquestProgress(), ids = new Set(map.nodes.map(n=> conquestNodeId(map.id, n.key))), before = p.completed.length;
  p.completed = p.completed.filter(id=> !ids.has(id)); const wiped = before - p.completed.length;
  if(wiped) saveConquestProgress(p); return wiped;
}
function sw2ArenaPane(){ return pl2ArenaPane === 'casual' ? 'casual' : 'modes'; }
function gdLocalPeerId(){ try{ let id = sessionStorage.getItem(GD_PEER_KEY); if(!id){ id = 'tab-' + Math.random().toString(36).slice(2, 10); sessionStorage.setItem(GD_PEER_KEY, id); } return id; }catch(e){ return 'tab-' + Math.random().toString(36).slice(2, 10); } }
function gdDefOf(id){ return gdDefs()[id] || (matchState && matchState.coop && matchState.coop.T.defs[id]) || null; }
function gdNameOf(d){ return d ? (d.nameKey ? TX(d.nameKey) : (d.name || d.id || '?')) : '?'; }
function gdPlayers(id){ return CoopM ? CoopM.playersOf(id || GD.typeId || 'hollow') : 2; }
function gdDeps(){ return {makeSimEngine, defs: gdDefs(), defsHash: GD.defsHash, partyCastle: gdPartyCastle, brambleHp}; }
function gdSeatName(i){ const r = GD.s && GD.s.room, x = r && r.seats[i]; if(!x) return TX('ui.ar3-seat-empty'); return x.cpu ? TX('ui.coop2-cpu-name') : (x.name || TX('ui.ar3-you')); }
function gdPeopleHTML(opt){ opt = opt || {}; const size = opt.size || gdPlayers(); let icons = '', label;
  if(opt.fixed){ icons = Array.from({length: size}, ()=> '<i class="gd-p is-on">👤</i>').join(''); label = TX('ui.coop2-players-n', {n: size}); }
  else { const humans = opt.humans || 0, cpu = opt.cpu || 0;
    for(let i = 0; i < size; i++) icons += i < humans ? '<i class="gd-p is-on">👤</i>' : i < humans + cpu ? '<i class="gd-p is-cpu">🤖</i>' : '<i class="gd-p is-free">👤</i>';
    label = TX('ui.en5-gd-players-in', {n: humans + cpu, size}); }
  return `<span class="gd-people" role="img" aria-label="${escapeAttr(label)}" title="${escapeAttr(label)}">${icons}<small>${escapeHtml(opt.fixed ? label : `${(opt.humans || 0) + (opt.cpu || 0)} / ${size}`)}</small></span>`; }
function groupDungeonCardsHTML(){ const ids = gdOpenTypes(); return (ids.length ? ids : ['hollow']).map(id=> groupDungeonCardHTML(id)).join(''); }
function gdEnergyOk(){ if(currentEnergy() >= gdCost()) return true; showToast(TX('ui.ar3-no-energy', {n: gdCost()}), 'warn'); return false; }
function gdCodeClean(v){ return String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); }
function gdRoomKey(code){ return String(code || '').padEnd(6, '0'); }
function gdLocalTaken(key){ return !!gdLocalCodes()[key]; }
function gdSaveRun(m){
  const S = GD.s, T = S && S.T; if(!m || !m.coop || GD.kind !== 'solo' || !T || !S.startMsg || S.closed) return;
  if(m.over || m.resultDecided || T.over){ const sn = loadResumeSnapshot(); if(sn && sn.mode === 'coop') clearResumeSnapshot(); return; }
  try{ localStorage.setItem(RESUME_KEY, JSON.stringify({savedAt: Date.now(), matchUid: matchUidOf(m), mode: 'coop', players: {}, round: Math.max(1, T.round - (T.partStart || 1) + 1),
    gd: {typeId: T.typeId, code: GD.code, energyPaid: GD.energyPaid, start: S.startMsg, log: S.log}})); }catch(e){}
}
function gdPayEnergy(seed){ const was = gdLedger()[seed]; if(was && was.energy != null){ GD.energyPaid = was.energy; return; } GD.energyPaid = spendEnergy(gdCost()) ? gdCost() : 0; gdLedgerSet(seed, {energy: GD.energyPaid}); }
function gdNameOfPeer(id){ const r = GD.s && GD.s.room; const i = r ? r.seats.findIndex(x=> x && x.peerId === id) : -1; return i >= 0 ? gdSeatName(i) : 'Player'; }
function dungeon1GapMs(ev, nx, current, speed, low){
  if(!raidStrikeEv(ev)) return current;
  const sp = Math.max(0.25, Number(speed) || 1), base = low ? RAID_COLUMN_STAGGER_LOW_MS : RAID_COLUMN_STAGGER_MS;
  const same = raidStrikeEv(nx) && raidStrikerOf(nx) !== raidStrikerOf(ev) && dungeon1StrikeRow(nx) === dungeon1StrikeRow(ev);
  const want = base * (same ? DUNGEON1_PACE.sameRow : DUNGEON1_PACE.nextRow), single = low ? DUNGEON1_PACE.singleBeatLow : DUNGEON1_PACE.singleBeat;
  return Math.max(current, Math.max(18, Math.round(Math.min(want, single) / sp)));
}
function gdMyDone(m){ const S = GD.s; if(!m || !m.coop || !S) return false; return CoopM.seatDone(m.coop.T, m.coop.seat) || Object.values(S.pending).some(p=> p.kind === 'pass' || p.kind === 'play'); }
function gdClaimPlay(uid, side, dropPoint, popts){
  const m = matchState, S = GD.s; if(!m || !m.coop || !S || m.over || m.resolving) return;
  const T = m.coop.T, me = m.players[1], hc = me.hand.find(h=> h.uid === uid), d = hc && gdDefOf(hc.defId);
  const tile = document.querySelector(`.card-tile[data-handuid="${uid}"]`);
  if(!hc) return;
  if(CoopM.unsupportedCard(d)){ denyShake(tile); battleToast(TX('ui.coop2-unsupported'), 'warn'); return; }
  const row = popts && popts.reserve ? Number(popts.reserve) : 0;
  let act;
  if(CoopM.noSlotCard(d)) act = {kind: 'play', uid};
  else { let slot = typeof side === 'number' ? side : null;
    if(slot == null){ const legal = CoopM.rowLegalSlots(T, row, m.coop.seat)  , want = side === 'left' ? -1 : side === 'right' ? 1 : 0;
      const pick = legal.filter(sl=> !want || sl === 0 || Math.sign(sl) === want).sort((a, b)=> Math.abs(a) - Math.abs(b) || a - b); slot = pick.length ? pick[0] : (legal[0] != null ? legal[0] : null); }
    if(slot == null){ denyShake(tile); return; }
    act = {kind: 'play', uid, row, slot}; }
  const r = S.claim(act);
  if(!r || !r.ok){ denyShake(tile);
    const why = r && r.why; battleToast(why === 'cost' ? TX('ui.coop2-need-lumber') : why === 'done' || why === 'pending' ? TX('ui.coop2-one-play') : why === 'taken' || why === 'cell' ? TX('ui.coop2-taken-anon') : TX('ui.coop2-refused'), 'warn'); return; }
  if(tile){ const hr = tile.getBoundingClientRect(); m.coop.origins[uid] = dropPoint ? {x: dropPoint.x, y: dropPoint.y, kind: 'hand'} : {x: hr.left + hr.width / 2, y: hr.top + hr.height / 2, kind: 'hand', fromTile: true, w: hr.width}; }
  if(m.selectedUid === uid) m.selectedUid = null;
  lastBoardSig = {1: null, 2: null}; fightSafe(renderHand, 'renderHand'); fightSafe(renderBoard, 'renderBoard'); fightSafe(updateControlsDisabled); gdRenderCoopBar();
}
async function gdRoundOnPage(m){
  if(m._aiActedRound !== m.round){ m._aiActedRound = m.round; fightSafe(aiActNow, 'aiActNow'); }
  fightSafe(renderBoard, 'renderBoard'); fightSafe(renderHand, 'renderHand'); fightSafe(updateControlsDisabled); fightSafe(renderHUD, 'renderHUD');
  try{ await waitForBoardEntrances(1400); }catch(e){}
  try{ await replayAiArrivalEvents(m); }catch(e){}
  await sleep(180);
  await resolveRound();
  GD.turnAt = performance.now();
  gdRenderCoopBar();
  if(m.over || m.resultDecided){ const w = m.winner; return {over: true, winner: w, reason: m.endReason === 'raidTime' ? 'time' : w === 1 ? 'castle' : 'party'}; }
  return {over: null};
}
function gdRowLabel(m, r){ const s = CoopM.seatOfRow(m.coop.T.typeId, r); return s == null ? '' : (s === m.coop.seat ? TX('ui.coop2-row-yours') : TX('ui.coop2-row-of', {name: gdSeatName(s)})); }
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
function placePlayFullHud(){
  const wrap = document.getElementById('appWrap'), view = document.getElementById('view-play'); if(!wrap || !view) return;
  wrap.classList.add('cq-hud');
  const tabs = view.querySelector('.play-subtabs-row .play-subtabs');
  wrap.classList.toggle('cq-no-tabs', !tabs || tabs.hidden);
  syncSubtabsFade(tabs);
  view.style.setProperty('--cq-top', '0px');
}
function cardRewardGotMap(){ try{ const o = JSON.parse(localStorage.getItem(CARD_REWARD_GOT_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; }catch(e){ return {}; } }
function cardRewardGotIds(nid){ const a = cardRewardGotMap()[nid]; return Array.isArray(a) ? a : []; }
function rankEmblemHTML(rank, cls){ return rank ? `<span class="rank-hex rank-${escapeAttr(rank)} ${cls || ''}" role="img" aria-label="${escapeAttr(TX('ui.rw-needs-rank', {rank}))}"><i aria-hidden="true"></i><b aria-hidden="true">${escapeHtml(rank)}</b></span>` : ''; }
function teachingKeyOf(id){ const d = getCardDefs()[id] || {}; return TEACH_KEYS.find(k=> d.effects && d.effects[k] != null) || null; }
function weakestDeckCard(exceptId, opts){
  const defs = getCardDefs(), ids = Object.keys(myDeckCounts).filter(k=> myDeckCounts[k] > 0 && defs[k] && k !== exceptId && !defs[k].isLeader && (!exceptId || (swapOutAllowed(k, exceptId) && swapClearlyBetter(defs[exceptId], defs[k], opts))));
  const one = d=> (d.attack||0) <= 1 || (d.health||0) <= 1 ? 0 : 1;
  return ids.sort((a, b)=> one(defs[a]) - one(defs[b]) || ((defs[a].attack||0) + (defs[a].health||0)) - ((defs[b].attack||0) + (defs[b].health||0)) || (defs[a].cost||0) - (defs[b].cost||0))[0] || null;
}
function swapTutorialDone(){ try{ return !!loadDialogueFlags()[SWAP_TUTORIAL_FLAG] || (featureUnlocked('deck') && (loadConquestProgress().completed||[]).some(id=> !/^mtut:/.test(id))); }catch(e){ return false; } }
function swapMuchBetterOn(){ try{ return furthestMapReached() >= SWAP_MUCH_BETTER_FROM_MAP; }catch(e){ return false; } }
function openMultiDeckSwap(item){
  const defs = getCardDefs();
  if(!swapTutorialDone()) return false;
  const first = !loadDialogueFlags()[MULTI_SWAP_FIRST_FLAG];
  if(!first && swapOffersShown() >= SWAP_OFFERS_MAX) return false;
  const pack = (item.multi || []).slice(), done = new Set(), outGone = new Set();
  const candsFor = inId=> multiSwapCandidates(inId, myDeckCounts, defs).filter(k=> !outGone.has(k)).slice(0, 3);
  const live = ()=>{ const out = [];
    pack.forEach((inId, i)=>{ if(done.has(i) || out.some(j=> pack[j] === inId)) return; const d = defs[inId];
      if(!d || ((d.cost||0) > 0 && !pitchingUnlocked())) return;
      if(deckCopyLimit(inId, defs) - (myDeckCounts[inId]||0) <= 0) return;
      if(!candsFor(inId).length) return; out.push(i); });
    return out.slice(0, 3); };
  let offer = live();
  if(!offer.length) return false;
  if(offer.length === 1){
    if(!dominatedDeckCard(pack[offer[0]])) return false;
    pendingDeckSwap = pendingDeckSwap || []; pendingDeckSwap.unshift({id: pack[offer[0]], natural:true}); return false; }
  if(first) setDialogueFlag(MULTI_SWAP_FIRST_FLAG, true); else noteSwapOfferShown();
  let inSel = offer[0], outList = candsFor(pack[inSel]), outSel = outList[0], swapped = [];
  const tile = id=> cardTileHTML(defs[id], {inPlay:true});
  const colHTML = side=>{ const list = side === 'out' ? outList : offer, sel = side === 'out' ? outSel : inSel, many = list.length > 1, idOf = x=> side === 'out' ? x : pack[x];
    return `<div class="ds2-col is-${side}" data-col="${side}"><div class="ds2-col-h">${escapeHtml(TX(side === 'out' ? 'ui.ui4-swap-your-deck' : 'ui.ui4-swap-from-pack'))}</div>
      <div class="ds2-pick">${many ? `<button type="button" class="ds2-nav" data-nav="${side}" data-dir="-1" aria-label="${escapeAttr(TX(side === 'out' ? 'ui.ui4-swap-prev' : 'ui.fx4-swap-prev-pack'))}">‹</button>` : ''}<div class="ds2-${side === 'out' ? 'old' : 'new'}">${tile(idOf(sel))}</div>${many ? `<button type="button" class="ds2-nav" data-nav="${side}" data-dir="1" aria-label="${escapeAttr(TX(side === 'out' ? 'ui.ui4-swap-next' : 'ui.fx4-swap-next-pack'))}">›</button>` : ''}</div>
      ${many ? `<div class="ds2-thumbs">${list.map((x, i)=> `<button type="button" class="ds2-thumb ${x === sel ? 'is-on' : ''}" data-pick="${side}" data-id="${escapeAttr(String(x))}" aria-label="${escapeAttr(defs[idOf(x)].name)}" aria-pressed="${x === sel}">${tile(idOf(x))}${''  }</button>`).join('')}</div>` : ''}</div>`; };
  const sayHTML = ()=>{ const dIn = defs[pack[inSel]], dOut = defs[outSel];
    return `<b>${escapeHtml(TX(swapped.length ? 'ui.fx4-swap-say-again' : 'ui.fx4-swap-say', {n: offer.length}))}</b><br><span>${escapeHtml(TX('ui.fx4-swap-q', {out: dOut.name, in: dIn.name}))} ⚔${dOut.attack||0} ❤${dOut.health||0} → ⚔${dIn.attack||0} ❤${dIn.health||0}</span>`; };
  const actionsHTML = again=> again
    ? `<button type="button" class="btn ghost small" id="dsKeep">${escapeHtml(TX('ui.fx4-swap-done'))}</button><button type="button" class="btn primary big ds4-again" id="dsAgain">🔁 ${escapeHtml(TX('ui.fx4-swap-again'))}</button>`
    : `<button type="button" class="btn ghost small" id="dsKeep">${escapeHtml(TX(swapped.length ? 'ui.fx4-swap-done' : 'ui.ui4-swap-keep'))}</button><button type="button" class="btn primary big" id="dsSwap">🔁 ${escapeHtml(TX('ui.ui4-swap-tick'))}</button>`;
  const ov = document.createElement('div'); ov.id = 'deckSwapOverlay'; ov.className = 'ds2-overlay is-multi';
  let busy = false;
  const draw = again=>{
    ov.innerHTML = `<div class="ds2 ds4" role="dialog" aria-modal="true" aria-label="${escapeAttr(TX('ui.ui4-swap-title'))}">
      <div class="ds2-stage">${colHTML('out')}<span class="ds2-arrows" aria-hidden="true">⇄</span>${colHTML('in')}</div>
      <p class="ds2-say">${sayHTML()}</p>
      <div class="ds2-actions">${actionsHTML(false)}</div></div>`;
    if(again) ov.querySelector('.ds2').style.animation = 'none';
    wire(); };
  const redrawCol = side=>{ const col = ov.querySelector(`[data-col="${side}"]`); if(!col) return; col.outerHTML = colHTML(side); const say = ov.querySelector('.ds2-say'); if(say) say.innerHTML = sayHTML();
    const nc = ov.querySelector(`[data-col="${side}"] .ds2-${side === 'out' ? 'old' : 'new'}`); if(nc && hasGsap() && !reducedMotion()) gsap.fromTo(nc, {scale:.9, opacity:.4}, {scale:1, opacity:1, duration:.25, ease:'back.out(2)'}); };
  const choose = (side, x)=>{ if(busy) return;
    if(side === 'out'){ if(!outList.includes(x) || x === outSel) return; outSel = x; redrawCol('out'); }
    else { x = +x; if(!offer.includes(x) || x === inSel) return; inSel = x; outList = candsFor(pack[inSel]); if(!outList.includes(outSel)) outSel = outList[0]; redrawCol('in'); redrawCol('out'); }
    try{ SoundKit.quick && SoundKit.quick(); }catch(e){} };
  const close = ()=>{ ov.classList.add('is-out'); setTimeout(()=>{ ov.remove(); setTimeout(maybeOfferDeckSwap, 300); }, reducedMotion() ? 60 : 240); };
  const finish = ()=>{ try{ if(swapped.length > 1) showToast(TX('toast.ui4-swapped-n', {n: swapped.length}), 'ok'); else if(swapped.length === 1) showToast(TX('toast.is-in-your-deck-in-place', {name: defs[swapped[0].in].name, name2: defs[swapped[0].out].name}), 'ok'); }catch(e){} close(); };
  const doSwap = ()=>{ if(busy) return; const tIn = pack[inSel], tOut = outSel;
    if(!(myDeckCounts[tOut] > 0) || !swapOutAllowed(tOut, tIn)) return; busy = true;
    myDeckCounts[tOut] -= 1; if(myDeckCounts[tOut] <= 0) delete myDeckCounts[tOut]; myDeckCounts[tIn] = (myDeckCounts[tIn]||0) + 1; saveMyDeck(); pl1NoteSwappedOut(tOut);
    done.add(inSel); outGone.add(tOut); swapped.push({in: tIn, out: tOut});
    try{ SoundKit.draw && SoundKit.draw(); }catch(e){}
    ov.querySelector('.ds2-stage').classList.add('is-swapped'); ds2CrossSwap(ov);
    { const say = ov.querySelector('.ds2-say'); if(say) say.innerHTML = '<b class="ds2-nice">' + escapeHtml(TX('ui.ui4-swap-nice')) + '</b>'; }
    ov.querySelectorAll('.ds2-actions .btn').forEach(b=> b.disabled = true);
    const rm = reducedMotion(); offer = live();
    if(!offer.length){ setTimeout(()=> ov.classList.add('is-happy'), rm ? 0 : 420); setTimeout(finish, rm ? 200 : 1000); return; }
    setTimeout(()=>{ if(!ov.isConnected) return; const a = ov.querySelector('.ds2-actions'); if(!a) return; a.innerHTML = actionsHTML(true); a.classList.add('is-again'); busy = false; wire();
      try{ ov.querySelector('#dsAgain').focus(); }catch(e){} }, MULTI_SWAP_AGAIN_MS);
  };
  const again = ()=>{ if(busy) return; inSel = offer[0]; outList = candsFor(pack[inSel]); outSel = outList[0]; if(!outSel){ finish(); return; } draw(true);
    const st = ov.querySelector('.ds2-stage'); if(st && hasGsap() && !reducedMotion()) gsap.fromTo(st, {x:24, opacity:.3}, {x:0, opacity:1, duration:.3, ease:'power2.out', clearProps:'transform,opacity'});
    try{ SoundKit.quick && SoundKit.quick(); }catch(e){} setTimeout(()=>{ try{ ov.querySelector('#dsSwap').focus(); }catch(e){} }, 60); };
  const wire = ()=>{ const k = ov.querySelector('#dsKeep'); if(k) k.onclick = ()=>{ if(!swapped.length){ try{ localStorage.setItem(SWAP_DECLINES_KEY, String((+localStorage.getItem(SWAP_DECLINES_KEY) || 0) + 1)); }catch(e){} } if(swapped.length) finish(); else close(); };
    const sw = ov.querySelector('#dsSwap'); if(sw) sw.onclick = doSwap;
    const ag = ov.querySelector('#dsAgain'); if(ag) ag.onclick = again; };
  ov.addEventListener('click', e=>{ const nv = e.target.closest('[data-nav]'); if(nv){ const side = nv.dataset.nav, list = side === 'out' ? outList : offer, cur = side === 'out' ? outSel : inSel; choose(side, list[(list.indexOf(cur) + (+nv.dataset.dir) + list.length) % list.length]); return; }
    const pk = e.target.closest('[data-pick]'); if(pk) choose(pk.dataset.pick, pk.dataset.id); });
  ov.addEventListener('keydown', e=>{ if(e.key === 'Escape'){ e.stopPropagation(); const k = ov.querySelector('#dsKeep'); if(k && !k.disabled) k.click(); } });
  document.body.appendChild(ov); draw(false);
  setTimeout(()=>{ try{ ov.querySelector('#dsSwap').focus(); }catch(e){} }, 60);
  return true;
}
function mapTitleHold(){ const shown = !!document.querySelector('.fxg-title-stage'); if(shown && mapTitleDue) mapTitleDue = 'shown'; else if(!shown && mapTitleDue === 'shown') mapTitleDue = false;
  const on = Date.now() < mapTitleHoldUntil || shown || !!document.querySelector('.map-gate.is-opening')   || (mapTitleDue === true && Date.now() < mapTitleHoldUntil + 2500);
  if(!on){ mapTitleHoldSince = 0; mapTitleDue = false; return false; } if(!mapTitleHoldSince) mapTitleHoldSince = Date.now(); if(Date.now() - mapTitleHoldSince > 9000){ mapTitleHoldUntil = 0; mapTitleDue = false; return false; } return true; }
function pl1SwappedOut(){ try{ return new Set(JSON.parse(localStorage.getItem(PL1_SWAPPED_OUT_KEY) || '[]')); }catch(e){ return new Set(); } }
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
function raidBossIconHTML(b, fallback){ const art = raidBossArt(b); return art ? `<img class="raid-boss-art" src="${escapeAttr(art)}" alt="">` : ((b && b.icon) || fallback || '🐲'); }
function loadRaidLocalRestarts(){ try{ return JSON.parse(localStorage.getItem(RAID_RESTARTS_KEY) || '[]') || []; }catch(e){ return []; } }
function raidRestartsFor(def, cycle, inst){
  const live = (liveRaidRestarts[def.id + ':' + cycle] || {}).rows || [], local = loadRaidLocalRestarts().filter(r=> r.raidId === def.id && r.cycle === cycle);
  return live.concat(local).filter(r=> r.instance == null || (r.instance | 0) === (inst || 1)).map(r=> r.at);
}
async function liveRaidInstance(def, cycle, join){
  if(typeof sbClient === 'undefined' || !sbClient || !cloudUserId) return false;
  const key = def.id + ':' + cycle + (join ? ':join' : ':read'); if(raidInstanceAsked[key]) return false; raidInstanceAsked[key] = true;
  try{ let n = 0;
    if(join){ const { data, error } = await sbClient.rpc('join_raid_instance', {p_raid_id: def.id, p_cycle: cycle}); if(error) return false; n = Number(data) || 0; }
    else { const { data, error } = await sbClient.from('raid_instance_members').select('instance').eq('raid_id', def.id).eq('cycle', cycle).eq('owner_id', cloudUserId).limit(1);
      if(error || !data || !data.length) return false; n = Number(data[0].instance) || 0; }
    if(n >= 1 && n !== myRaidInstance(def, cycle)){ setMyRaidInstance(def, cycle, n); return true; }
  }catch(e){}
  return false;
}
function raidNoTicketsText(){ const ms = msUntilNextRaidPointTick(); return TX('toast.raid-no-tickets', {span: raidSpanText(ms == null ? 0 : ms)}); }
function currentRaidAttempts(def, cycle, inst){
  inst = inst || myRaidInstance(def, cycle);
  const live = (liveRaidParts[def.id+':'+cycle] || {}).rows || [];
  return live.concat(raidOwnAttempts(def, cycle).filter(a=> !a.pushed)).filter(a=> (a.instance || 1) === inst);
}
function raidRowsRead(def, cycle){ const c = liveRaidParts[def.id + ':' + cycle]; if(c && c.full) return 'yes'; return typeof sbClient !== 'undefined' && sbClient && LiveData.available !== false && !(c && c.failed >= RAID_READ_TRIES) ? 'wait' : 'no'; }
function raidStageFieldName(k){ try{ const row = fieldConditionRows({[k]: true})[0]; return row ? String(row.name).replace(/ · .*$/, '') : ''; }catch(e){ return ''; } }
function raidShardName(def){ return (def && def.shardName) || TX('ui.rc-shard-name', {name: String((def && (def.name || def.id)) || '').replace(/^the\s+/i, '')}); }
function grantRaidShards(raidId, n){
  if(!raidId || !(n > 0)) return 0;
  myCurrencies.raidShards = Object.assign({}, myCurrencies.raidShards || {}); myCurrencies.raidShards[raidId] = raidShardsOf(raidId) + Math.round(n);
  saveCurrencies(); return Math.round(n);
}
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
function showRaidClaimScreen(spec){
  if(!raidClaimScreenReady()) return Promise.resolve();
  const calm = reducedMotion() || !fxAtLeast('med') || !hasGsap();
  try{ return window.FX.F.raidClaimScreen(spec, {calm, locale: raidLocale(), openCard: openRaidRewardCard, covered: raidRewardCardOpen  , sound:(n, ...a)=>{ try{ if(typeof SoundKit[n] === 'function') SoundKit[n](...a); }catch(e){} }}); }catch(e){ console.warn('raid claim screen', e); return Promise.resolve(); }
}
function raidRewardFromLabel(from){ return from === 'pack' ? TX('results.rc-claim-pack-card') : from === 'faction' ? TX('results.rc-claim-faction-card') : TX('results.raid-claim-card'); }
function raidRewardCardInfo(id, from){
  const d = getCardDefs()[id]; if(!d) return null;
  const r = rarityDef(d.rarity || 'common') || {}, name = d.name || id, rarity = r.label || d.rarity || '', fromLabel = raidRewardFromLabel(from);
  return {d, name, rarity, color: r.color || '', fromLabel, aria: [name, rarity, fromLabel].filter(Boolean).join(' · '), tip: TX('results.rw3-card-open')};
}
function raidDropFrom(m, id){ try{ return m && m.raidDef && raidCardIds(m.raidDef).includes(id) ? 'raid' : 'pack'; }catch(e){ return 'pack'; } }
function openRaidRewardCard(id){
  if(!id || !getCardDefs()[id]) return;
  try{ openCardDetail(id); }catch(e){ return; }
  const ov = document.getElementById('cardDetailOverlay'); if(!ov || ov.hidden || !document.querySelector('.fxf-rcs')) return;
  ov.classList.add('rw3-over');
  const mo = new MutationObserver(()=>{ if(ov.hidden){ ov.classList.remove('rw3-over'); mo.disconnect(); } }); mo.observe(ov, {attributes:true, attributeFilter:['hidden']});
}
function raidRewardCardOpen(){ const ov = typeof document !== 'undefined' && document.getElementById('cardDetailOverlay'); return !!(ov && !ov.hidden && ov.classList.contains('rw3-over')); }
function raidClaimRowHTML(c, i, raidId){
  const kill = c.reward.kind === 'kill';
  return `<div class="r2-claim">🎁 ${escapeHtml(kill ? TX('ui.raid-claim-kill') : TX('ui.raid-claim-held'))}${c.reward.strong ? ` <span class="r2-strong">${escapeHtml(TX(c.reward.leading ? 'ui.raid-leading' : 'ui.raid-strong'))}</span>` : ''}${c.rank ? ' ' + raidRankBadgeHTML(c.rank.rank, c.rank.won) : ''}${raidTotalRankBadgeHTML(c.mine) ? ' ' + raidTotalRankBadgeHTML(c.mine) : ''  } <button type="button" class="btn small primary" data-raid-claim="${i}"${raidId ? ` data-raid-id="${escapeAttr(raidId)}"` : ''}>${escapeHtml(TX('ui.raid-claim'))}</button></div>`;
}
function raidPanelHTML(){
  if(!RaidM) return '';
  const def = activeRaidDef(); if(!def) return '';
  const st = currentRaidStateFor(def);
  Promise.all([liveRefreshRaidParts(def.id, st.cycle), raidLastCycle(def, st.cycle)]).then(x=> x.some(Boolean)).then(ch=>{ if(ch && playSubTab==='raid' && !matchState && document.querySelector('.raid2-panel')) renderRaidSubTab(document.getElementById('playSubBody')); });
  try{ ensureGuildSkillsForRaid().then(ch=>{ if(ch && playSubTab==='raid' && !matchState && document.querySelector('.raid2-panel')) renderRaidSubTab(document.getElementById('playSubBody')); }).catch(()=>{}); }catch(e){}
  const daysLeft = Math.max(1, Math.ceil(((st.cycle+1)*RaidM.CYCLE_MS - Date.now()) / (24*3600*1000)));
  const me = myGhostOwnerId(), mine = st.contributors[me] || 0, tier = RaidM.contributionTier(st, me);
  const tierLabel = {top1:TX('ui.i2-top-n', {n: 1}), top10:TX('ui.i2-top-n', {n: 10}), top50:TX('ui.i2-top-n', {n: 50}), participant:'Participant'}[tier] || '';
  const myTries = currentRaidAttempts(def, st.cycle).filter(a=> a.owner === me).length;
  const claims = raidClaimsFor(def);
  const tickets = currentRaidPoints(), tkNext = msUntilNextRaidPointTick(), part = RaidM.participationOf(def, st, me), pr = part.rules;
  const costOf = id=> RaidM.attemptCost(def, id, st.stage), tkCost = costOf((st.parts[0] || {}).id).tickets;
  const noTickets = tkCost > 0 && tickets < tkCost;
  const cost = def.cost || {}, sc = def.scoring || {}, rw = def.rewards || {}, G = CURRENCY_META.gold.glyph;
  const pct = st.total ? Math.ceil(st.remaining / st.total * 100) : 0, ground = raidGroundOf({raidDef: def});
  const kill = Object.entries(rw.kill || {}).filter(([k, v])=> typeof v === 'number' && v > 0).map(([k, v])=> `${v} ${(CURRENCY_META[k] || {}).glyph || k}`).join(' ');
  const tierTxt = t=> Object.entries((rw.tiers || {})[t] || {}).map(([k, v])=> k === 'title' ? `title “${escapeHtml(v)}”` : `+${v} ${(CURRENCY_META[k] || {}).glyph || k}`).join(' ');
  const rcCards = Math.max(0, Math.round(rw.cards != null ? Number(rw.cards) : 1)), rcShards = rw.shards != null ? Math.max(0, Math.round(Number(rw.shards) || 0)) : ((RaidM.RAID_REWARD_TABLE || {}).participant || {}).shards || 0;
  const gated = st.parts.filter(ps=> (ps.def.lockedUntil || []).length), free = st.parts.filter(ps=> !(ps.def.lockedUntil || []).length);
  const shown = gated.length && free.length && free.every(ps=> ps.defeated) ? gated : free.length ? free : st.parts;
  const myRaidRank = RaidM.raidTotalRank ? RaidM.raidTotalRank(Math.max(0, Math.round(Number(mine) || 0))) : null, nx = RaidM.raidTotalRankNext ? RaidM.raidTotalRankNext(mine) : null;
  const raidRankNext = nx ? TX('ui.raid-total-rank-next', {n: Math.round(nx.need).toLocaleString(raidLocale()), nextRank: nx.rank}) : TX('ui.raid-total-rank-top');
  const rwTypes = (()=>{ const out = [], seen = new Set(), add = (k, icon, name)=>{ if(!seen.has(k)){ seen.add(k); out.push({icon, name}); } };
    [rw.kill || {}, ...Object.values(rw.tiers || {})].forEach(o=> Object.entries(o).forEach(([k, v])=>{ if(typeof v === 'number' && v > 0 && CURRENCY_META[k]) add(k, CURRENCY_META[k].glyph, CURRENCY_META[k].label); }));
    if(rcCards > 0 || raidCardIds(def).length) add('cards', '🃏', TX('ui.raid2-rw-cards'));
    if(rcShards > 0) add('shards', raidShardIcon(def), raidShardName(def));
    return out; })();
  const allyNames = (def.allyDecks || []).map(a=> a.name).filter(Boolean);
  return `<div class="panel raid2-panel raid3 map-theme-${escapeAttr(ground)}">
    <button type="button" class="btn small ghost r3-back" data-raid-hub>${escapeHtml(TX('ui.raid-all-raids'))}</button>
    <div class="r3-hero">
      <div class="r3-boss-card" aria-hidden="true">${raidBossIconHTML(def, '🐙')}<span class="r3-boss-glow"></span></div>
      <div class="r3-boss-info">
        <h2>${escapeHtml(def.name)} ${st.stage ? `<span class="r2-stage" title="${escapeAttr(raidStageText(st.stage) || st.stage.name)}">${escapeHtml(st.stage.name)}</span>` : ''}</h2>
        <div class="r3-hp-row">
          <div class="r2-total"><div class="raid-boss-hp-bar r3-hp"><div class="raid-boss-hp-bar-fill" style="width:${Math.round(st.fraction*100)}%"></div></div>
            <span class="r2-total-line"><span>🐙 <b>${Math.ceil(st.remaining).toLocaleString(raidLocale())}</b> / ${st.total.toLocaleString(raidLocale())}</span>${st.defeated ? raidRespawnHTML(def, st)   : `<span class="r2-days">⏳ ${daysLeft}d</span>`}</span></div>
          <div class="r3-mine" role="group" title="${escapeAttr(TX('ui.raid-total-rank-tip', {n: Math.round(mine).toLocaleString(raidLocale()), next: raidRankNext}))}">${myRaidRank ? `<span class="rank-hex rank-${escapeAttr(myRaidRank)}" aria-label="${escapeAttr(TX('ui.raid-total-rank', {raidRank: myRaidRank}))}"><i></i><b>${escapeHtml(myRaidRank)}</b></span>` : ''}<span class="r3-mine-dmg"><b>${Math.round(mine).toLocaleString(raidLocale())}</b><small>${escapeHtml(TX('ui.raid2-damage'))}</small></span></div>
          ${raidTicketChipHTML(tickets, tkNext)}
        </div>
      </div>
      ${adminModeEnabled ? `<div class="r3-admin"><button type="button" class="btn small" id="raidEditBtn">✏️ Edit raid</button><button type="button" class="btn small" data-raid-admin-dmg="0.1" title="Admin: take 10% of the boss's total Health off its open parts">💥 Deal 10%</button><button type="button" class="btn small" data-raid-admin-dmg="0.5" title="Admin: take 50% of the boss's total Health off its open parts">💥 Deal 50%</button><button type="button" class="btn small" data-raid-restart title="${escapeAttr(TX('ui.raid-restart-tip'))}">${escapeHtml(TX('ui.raid-restart'))}</button></div>` : ''}
    </div>
    ${claims.map((c,i)=> raidClaimRowHTML(c, i)).join('')}
    <div class="r3-me" role="group">
      ${st.instance > 1 ? `<span class="r3-chip r3-inst" title="${escapeAttr(TX('ui.raid-instance-tip'))}"><small>${escapeHtml(TX('ui.raid-instance-label'))}</small><b>${st.instance}</b></span>` : ''}
      ${raidAutoOpen(def) ? `<span class="r3-chip r3-auto"><small>🤖</small><b>${escapeHtml(TX('ui.raid-auto-open'))}</b></span>` : ''}
      ${(()=>{   let t = ''; try{ t = guildRaidBonusText(); }catch(e){} return t ? `<span class="r3-chip gsk-raid" title="${escapeAttr(t)}"><small>🌳</small><b>${escapeHtml(t)}</b></span>` : ''; })()}
    </div>
    ${(()=>{ const cap = raidLeaderCapOf(def); if(!cap) return ''; 
      const lid = matchLeaderId(), lc = raidLeaderCapCheck(def, lid); if(lc.ok) return '';
      return `<p class="r3-hint r3-leader-cap is-over"><b>${escapeHtml(lc.text)}</b> <button type="button" class="btn small" data-raid-leader>${TX('ui.raid-change-leader')}</button></p>`; })()}
    ${noTickets ? `<p class="r3-hint r3-no-tickets" role="status">${escapeHtml(raidNoTicketsText())} ${raidTicketUseBtnHTML()  }</p>` : ''}
    <h3 class="r3-h">${escapeHtml(TX('ui.raid2-pick'))}</h3>
    <div class="r2-parts${shown.length === 1 ? ' is-one' : ''}">${shown.map(ps=>{ const p = ps.def;
      const waits = (p.lockedUntil||[]).map(id=> (def.parts.find(x=> x.id===id)||{}).name || id).join(', ');
      return `<div class="r2-part ${ps.locked?'is-locked':''} ${ps.defeated?'is-down':''}">
        <div class="r2-part-head"><span class="r2-part-ico">${p.icon||'🎯'}</span><b>${escapeHtml(p.name)}</b><span class="r2-part-num">${ps.total ? Math.ceil(ps.remaining / ps.total * 100) : 0}%</span></div>
        ${raidBarsHTML(ps, {simple: true})}
        <div class="r2-part-foot">${ps.defeated ? '💀' : ps.locked ? `🔒 ${escapeHtml(waits)}` : `<button type="button" class="btn small primary${noTickets ? ' is-blocked' : ''}" data-raid-part="${escapeAttr(p.id)}"${noTickets ? ` aria-disabled="true" title="${escapeAttr(raidNoTicketsText())}"` : ''}>⚔️ ${escapeHtml(TX('ui.raid2-fight'))} (${costOf(p.id).tickets}🎫 ${costOf(p.id).energy}⚡)</button>`}</div>
      </div>`; }).join('')}</div>
    <div class="r3-info">
      <section class="r3-field"><h3>${ground === 'mabyss' ? 'Down in the deep' : 'The field'}</h3>
        <div class="ar2-fields r3-fields">${raidFieldCardsHTML(RaidM.fieldRulesFor ? RaidM.fieldRulesFor(def, null, RaidM.stageRules(st.stage, raidStageOpts())) : raidFieldRulesOf(def, null))}</div></section>
      <section class="r3-rewards"><h3>${escapeHtml(TX('ui.raid2-rewards'))}</h3>
        <ul class="r3-rw-types">${rwTypes.map(t=> `<li>${t.icon}<span>${escapeHtml(t.name)}</span></li>`).join('')}</ul></section>
    </div>
  </div>`;
}
function trenchAttackText(a){
  return a.pattern==='column' ? `${escapeHtml(a.name||'Column attack')}: ${a.trenchDmg != null ? a.trenchDmg : (a.dmg||0)  } to a whole column every ${a.every} turn${a.every===1?'':'s'} (telegraphed)`
       : a.pattern==='frontRow' ? `${escapeHtml(a.name||'Sweep')}: ${a.dmg} to every card in the front row every ${a.every} turn${a.every===1?'':'s'}` : escapeHtml(a.name||a.id);
}
function openTrenchSetup(def, partId){
  const st = currentRaidStateFor(def);
  const f = RaidM.fightFor(def, st, partId);
  const cfg = TrenchM.trenchConfig(def, f.part, st.stage);
  cfg.wallHp = brambleHp(guildScaledBramble(cfg.wallHp, 0));
  if(cfg.castleHp) cfg.castleHp = brambleHp(cfg.castleHp);
  const seed = (Math.floor(Math.random()*0xFFFFFFFF))>>>0;
  let allies = trenchAllies(def, [], seed);
  let overlay = document.getElementById('trenchOverlay');
  if(!overlay){ overlay = document.createElement('div'); overlay.id = 'trenchOverlay'; overlay.className = 'modal-overlay'; document.body.appendChild(overlay); }
  const close = ()=>{ overlay.hidden = true; overlay.innerHTML = ''; };
  const cost = def.cost || {};
  const rules = [];
  cfg.attacks.forEach(a=> rules.push(trenchAttackText(a)));
  if(cfg.entities.length) rules.push(`${cfg.entities.map(e=> escapeHtml(e.name)).join(' / ')} guard it${cfg.shieldWhileEntities ? ' — its bramble can’t be hit until they fall' : ''}`);
  if(cfg.rules.waitDelta) rules.push(`Your units enter with +${cfg.rules.waitDelta} Wait`);
  if(cfg.rules.illusory) rules.push(`Its units dodge ${Math.round(cfg.rules.illusory*100)}% of attacks`);
  if(cfg.strip) rules.push('EXPOSED: it has lost every ability');
  const alliesHTML = ()=> `Fighting alongside: ${allies.map(a=> `<b>${escapeHtml(a.name)}</b> <span class="ts-lvl">deck Lv ${a.level}${a.real ? '' : ' · default deck'}</span>`).join(' and ')}`;
  overlay.innerHTML = `<div class="modal trench-setup" role="dialog" aria-label="Choose your trench">
    <div class="modal-head-row"><h2>${escapeHtml(f.part.icon||'')} ${escapeHtml(f.part.name)} — the trenches</h2><button class="modal-close-btn" id="tsClose" aria-label="Close">✕</button></div>
    <p class="panel-sub">You play your row; two raiders' decks hold the others. Boss hits land on the front row first and roll through gaps. ${cfg.rounds} turns · wall ${cfg.wallHp} HP.</p>
    <ul class="ts-rules">${rules.map(r=> `<li>${r}</li>`).join('')}${guildRaidBonusText() ? `<li class="gsk-raid">🌳 ${escapeHtml(guildRaidBonusText())}</li>` : ''  }</ul>
    <div class="ts-rows">${[0,1,2].map(i=> `<button type="button" class="ts-row" data-row="${i}">
      <span class="ts-row-name">${TrenchM.ROW_NAMES[i]}</span>
      <span class="ts-row-hint">${i===0 ? 'Takes the hits' : i===1 ? 'Hit through front gaps' : 'Safest'}</span>
      <span class="ts-row-cta">Take the ${TrenchM.ROW_NAMES[i].toLowerCase()}</span></button>`).join('')}</div>
    <p class="ts-allies" id="tsAllies">${alliesHTML()}</p>
    <p class="r2-rules">Costs ${RaidM.attemptCost(def, partId, st.stage).tickets}🎫 + ${RaidM.attemptCost(def, partId, st.stage).energy}⚡.</p>
  </div>`;
  overlay.hidden = false;
  liveFetchRaidAllies(def, st.cycle).then(rows=>{ if(!rows.length) return; allies = trenchAllies(def, rows, seed); const el = document.getElementById('tsAllies'); if(el) el.innerHTML = alliesHTML(); });
  overlay.querySelector('#tsClose').onclick = close;
  overlay.onclick = ev=>{ if(ev.target===overlay) close(); };
  overlay.querySelectorAll('[data-row]').forEach(b=> b.onclick = ()=>{
    if(!deckSizeOkOrWarn()) return;
    if(!payRaidAttempt(def, partId, st)) return;
    bumpQuestCounter('raidsJoined', 1);
    const myRow = +b.dataset.row;
    const me = {name: (myProfile && myProfile.name) || 'You', deck: Object.assign({}, myDeckCounts), mine:true};
    const order = [allies[0], allies[1]]; order.splice(myRow, 0, me);
    const T = TrenchM.createTrench({makeSimEngine, defs: getCardDefs(), seed, rows: order.map(o=> ({deck:o.deck, name:o.name, mine:!!o.mine})), cfg, bossName: f.part.name, myRow}).start();
    openTrenchMatch(def, partId, f.part, cfg, T, order, myRow, st.cycle);
  });
}
function openTrenchMatch(def, partId, part, cfg, T, rowsInfo, myRow, cycle){
  let overlay = document.getElementById('trenchOverlay');
  if(!overlay){ overlay = document.createElement('div'); overlay.id = 'trenchOverlay'; overlay.className = 'modal-overlay'; document.body.appendChild(overlay); }
  const defs = T.defs;
  let selected = null, busy = false, settled = null, anim = null;
  const settle = ()=>{ if(settled) return settled; const r = T.result(); settled = Object.assign({res: r}, recordRaidAttempt(def, partId, cycle, r.dealt, r.overwhelmed)); return settled; };
  const close = ()=>{ if(anim) clearTimeout(anim); overlay.hidden = true; overlay.innerHTML = ''; if(currentTab==='play' && playSubTab==='raid' && !matchState) renderRaidSubTab(document.getElementById('playSubBody')); };
  const colsFor = v=>{ let lo = -2, hi = 2; [v.boss].concat(v.rows).forEach(l=> l.forEach(c=>{ lo = Math.min(lo, c.slot); hi = Math.max(hi, c.slot); })); T.myLegalSlots().concat(v.telegraphCols||[]).forEach(x=>{ lo = Math.min(lo, x); hi = Math.max(hi, x); }); lo = Math.max(lo, -5); hi = Math.min(hi, 5); const out = []; for(let x=lo; x<=hi; x++) out.push(x); return out; };
  const noteText = n=> n.kind==='smack' ? (n.row<0 ? `💥 ${escapeHtml(n.attack)} hits the wall for ${n.dmg}` : `💥 ${escapeHtml(n.attack)} hits ${escapeHtml((defs[n.defId]||{}).name||'')} (${TrenchM.ROW_NAMES[n.row].toLowerCase()}) for ${n.dmg}`)
    : n.kind==='sweep' ? `🌊 ${escapeHtml(n.attack)} hits ${escapeHtml((defs[n.defId]||{}).name||'')} for ${n.dmg}`
    : n.kind==='roll' ? `↘ A blow rolls through to the ${TrenchM.ROW_NAMES[n.row].toLowerCase()} row (${n.dmg})` : '';
  const render = (v, opts)=>{
    opts = opts || {};
    const cols = colsFor(v);
    const danger = new Set(v.telegraphCols||[]);
    const legal = (!opts.anim && selected!=null && !v.played) ? new Set(T.myLegalSlots()) : new Set();
    const roundNote = v.notes.find(n=> n.kind==='round');
    const rowHTML = (list, i)=> `<div class="tr-row" style="grid-template-columns:repeat(${cols.length}, minmax(0,1fr))">${cols.map(x=>{
      const c = list.find(k=> k.slot===x);
      const cls = ['tr-cell', (danger.has(x) || (v.frontRowHit && i===0)) ? 'is-danger' : '', (i===myRow && legal.has(x) && !c) ? 'is-legal' : ''].join(' ');
      return `<div class="${cls}" ${i===myRow && legal.has(x) && !c ? `data-slot="${x}" role="button" tabindex="0" aria-label="Play here"` : ''}>${c ? trenchTileHTML(c, defs) : ''}</div>`; }).join('')}</div>`;
    const hand = v.hand.map(h=>{ const d = defs[h.defId]; const ok = !opts.anim && !v.played && T.canPlayMine(h.uid);
      return `<button type="button" class="tm-hand-card ${ok?'playable':'unplayable'} ${selected===h.uid?'is-selected':''}" data-hand="${h.uid}" aria-label="${escapeAttr(d.name)}">${cardTileHTML(d, {inPlay:true})}</button>`; }).join('');
    const finished = T.over && !opts.anim;
    const r = finished ? settle() : null;
    overlay.innerHTML = `<div class="modal trench-replay trench-match" role="dialog" aria-label="Trench fight">
      <div class="modal-head-row"><h2>${escapeHtml(part.icon||'')} ${escapeHtml(part.name)} <span class="tr-round">${escapeHtml(TX('ui.u3-turn', {n: Math.min(v.round, cfg.rounds)}))}</span></h2>
        <button class="${finished ? 'modal-close-btn' : 'btn small tr-leave-btn'}" id="trClose" aria-label="${finished ? 'Close' : 'Leave the fight'}">${finished ? '✕' : '🚪 Leave'}</button></div>
      <div class="tr-bars">
        <div class="tr-bar"><span>🏰 ${escapeHtml(part.name)}</span><div class="tr-meter boss"><span style="width:${Math.round(v.castle.hp/v.castle.max*100)}%"></span></div><b>${v.castle.hp}/${v.castle.max}</b></div>
        <div class="tr-bar"><span>🧱 Trench wall</span><div class="tr-meter wall"><span style="width:${Math.round(v.wall.hp/v.wall.max*100)}%"></span></div><b>${v.wall.hp}/${v.wall.max}</b></div>
      </div>
      <div class="tr-board">
        <div class="tr-row-wrap is-boss-wrap ${danger.size ? 'is-charging' : ''}">${rowHTML(v.boss, -1).replace(/is-danger/g,'is-aim')}</div>
        ${v.rows.map((list, i)=> `<div class="tr-row-wrap ${i===myRow?'is-mine':''}"><span class="tr-row-label">${TrenchM.ROW_NAMES[i]} · ${i===myRow ? 'You' : escapeHtml(rowsInfo[i].name)}</span>${rowHTML(list, i)}</div>`).join('')}
      </div>
      <div class="tr-notes">${(danger.size || v.frontRowHit) && !opts.anim ? `<div class="tr-warn">⚠️ ${v.frontRowHit ? 'A sweep hits the front row' : 'The red column gets smacked'} this turn</div>` : ''}${v.notes.map(noteText).filter(Boolean).slice(0,4).map(t=> `<div>${t}</div>`).join('')}${roundNote && (roundNote.castleDmg || roundNote.wallDmg) ? `<div class="tr-sum">Bramble −${roundNote.castleDmg} · Wall −${roundNote.wallDmg}</div>` : ''}</div>
      ${finished ? `<div class="tr-result ${r.res.overwhelmed?'is-win':''}">
          <h3>${r.res.overwhelmed ? '🏆 Overwhelmed!' : r.res.wallBroken ? '🧱 The wall broke' : '⏳ The boss sinks back'}</h3>
          <p>Bramble damage <b>${r.res.castleDealt}</b>${r.res.entityDealt ? ` · stump damage <b>${r.res.entityDealt}</b>` : ''} → <b>${r.contribution.toLocaleString(raidLocale())}</b> raid damage${r.gold||r.dust ? ` · +${r.gold} gold${r.dust ? `, +${r.dust} dust` : ''}` : ''}</p>
          <p class="panel-sub">${escapeHtml(part.name)} has ${r.remainingAfter.toLocaleString(raidLocale())} HP left this week.</p>
          <button type="button" class="btn primary" id="trDone">Back to the raid</button></div>`
        : `<div class="tm-hand-bar"><span class="tm-lumber" title="Lumber — pays for cards">🪵 ${v.lumber}</span><div class="tm-hand">${hand || '<span class="panel-sub">No cards in hand</span>'}</div></div>
          <div class="se-actions">${selected!=null && !opts.anim ? `<button type="button" class="btn small" id="tmDiscard">🗑 Discard (+1🪵)</button>` : ''}<span class="tm-hint">${opts.anim ? 'Resolving…' : v.played ? 'Card played — end your turn.' : selected!=null ? (T.canPlayMine(selected) ? 'Pick a lit slot in your row.' : 'Not enough 🪵 — discard something for lumber.') : 'Pick a card, then a lit slot.'}</span><span style="flex:1"></span><button type="button" class="btn primary" id="tmEnd" ${opts.anim?'disabled':''}>End turn ▶</button></div>`}
    </div>`;
    overlay.hidden = false;
    try{ fxHook('trenchRender', overlay, v.round); }catch(e){}
    overlay.querySelector('#trClose').onclick = ()=>{ if(!T.over && !confirm(TX('dialog.leave-the-fight-the-damage-you'))) return; settle(); close(); };
    const dn = overlay.querySelector('#trDone'); if(dn) dn.onclick = close;
    overlay.querySelectorAll('[data-hand]').forEach(b=> b.onclick = ()=>{ if(busy) return; const uid = +b.dataset.hand; selected = selected===uid ? null : uid; render(T.view()); });
    overlay.querySelectorAll('[data-slot]').forEach(c=>{ const go = ()=>{ if(busy || selected==null) return; if(T.playMine(selected, +c.dataset.slot)){ try{ SoundKit.play(); }catch(e){} selected = null; } render(T.view()); }; c.onclick = go; c.onkeydown = e=>{ if(e.key==='Enter' || e.key===' '){ e.preventDefault(); go(); } }; });
    const dc = overlay.querySelector('#tmDiscard'); if(dc) dc.onclick = ()=>{ if(T.discardMine(selected)){ selected = null; render(T.view()); } else showToast(TX('toast.you-already-discarded-this-turn'), 'error'); };
    const eb = overlay.querySelector('#tmEnd'); if(eb) eb.onclick = endTurn;
  };
  const endTurn = ()=>{
    if(busy || T.over) return;
    busy = true; selected = null;
    const snaps = T.endTurn();
    let k = 0;
    const step = ()=>{
      if(k < snaps.length){ render(snaps[k], {anim:true}); k++; anim = setTimeout(step, k===1 ? 650 : 900); return; }
      busy = false; anim = null; render(T.view());
    };
    step();
  };
  render(T.view());
}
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
function raidLeaderCapCheck(def, leaderId){
  const cap = raidLeaderCapOf(def), d = leaderId ? getCardDefs()[leaderId] : null, cost = leaderCostPoints(d);
  if(!cap || !d || cost <= cap) return {ok:true, cap, cost};
  return {ok:false, cap, cost, text: TX('ui.raid-leader-too-costly', {cost, cap})};
}
function raidPartBR(def, partId, st){
  if(!def || !def.trench || typeof TrenchM === 'undefined' || !TrenchM || !RaidM) return null;
  const f = RaidM.fightFor(def, st, partId, raidStageOpts()); if(!f || f.locked || f.defeated) return null;
  const key = [def.id, partId, st.cycle, f.stage || '', RaidM.bossHpBonus ? RaidM.bossHpBonus(def, st).bonus : 0, JSON.stringify(def.tuning || {})].join('|');
  if(raidBRCache.has(key)) return raidBRCache.get(key);
  let out = null;
  try{ const b = buildRaidFullFight(def, partId, f, st, {rng: seededRng(1), rand: seededRng(7), recordEvents:false, allies: [], myDeck: {}});
    const ds = (def.allyDecks || []).filter(d=> d.deck && Object.keys(d.deck).every(id=> getCardDefs()[id]));
    const ally = ds.length ? ds.reduce((t, d, i)=>{ const a = raidAllyOf({name: d.name, deck: d.deck}, i % 2); a.leaderId = raidAllyLeaderOf(a); return t + raidAllyBR(a); }, 0) / ds.length : 0;
    out = {boss: raidBossBR(def, f, b), allyAvg: Math.round(ally)}; }catch(e){ out = null; }
  if(raidBRCache.size > 40) raidBRCache.clear(); raidBRCache.set(key, out); return out;
}
function raidStaggerMs(){ return Math.max(18, Math.round((raidLowFx() ? RAID_COLUMN_STAGGER_LOW_MS : RAID_COLUMN_STAGGER_MS) / raidSpeedOf())); }
function raidStrikeEv(ev){
  if(!ev) return false;
  if(ev.type === 'fieldTick') return ev.field === 'volleyHit' || ev.field === 'volleyCastle';
  if(ev.type !== 'hit' && ev.type !== 'hitHQ' && ev.type !== 'evaded') return false;
  return ev.attUid != null && !ev.ranged && !ev.sweep && !ev._cleave && ev.forkSwing == null && !ev.quake && !ev.pounce && !ev._bolt && !ev.source;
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
function raidColUnits(pl, eng, col){ return eng.allBoardCards(pl).filter(c=> c.hp > 0 && c.slot === col).concat((pl.reserve||[]).map(row=> row[col]).filter(c=> c && c.hp > 0)); }
function raidAtkDmgText(a){ const {lo, hi} = raidAtkRange(a); return hi > lo ? lo + '–' + hi : String(hi); }
function raidScrollToHand(m){
  if(!m || m._handScrolled) return; m._handScrolled = true;
  let userMoved = false; const evs = ['wheel', 'touchstart', 'keydown', 'mousedown'], onUser = ()=>{ userMoved = true; };
  const done = ()=> evs.forEach(t=> window.removeEventListener(t, onUser, true));
  evs.forEach(t=> window.addEventListener(t, onUser, {capture:true, passive:true}));
  const y0 = window.scrollY;
  setTimeout(()=>{
    const hand = document.getElementById('handStrip') || document.querySelector('.hand-area');
    if(!hand || matchState !== m || userMoved || Math.abs(window.scrollY - y0) > 4){ done(); return; }
    let sc = hand.parentElement; while(sc && sc !== document.body && !(sc.scrollHeight > sc.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
    const page = !sc || sc === document.body, el = page ? (document.scrollingElement || document.documentElement) : sc;
    const view = page ? {top:0, bottom: window.innerHeight} : sc.getBoundingClientRect(), r = hand.getBoundingClientRect();
    const need = r.bottom + 12 - view.bottom; if(need <= 1){ done(); return; }
    const from = el.scrollTop, to = Math.min(el.scrollHeight - el.clientHeight, from + Math.min(need, Math.max(0, r.top - view.top - 8)));
    if(to <= from + 1){ done(); return; }
    m._handScrollTo = to;
    if(reducedMotion()){ el.scrollTop = to; done(); return; }
    const t0 = performance.now(), D = 600, ease = t=> t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2;
    const step = now=>{ if(userMoved || matchState !== m){ done(); return; } const k = Math.min(1, (now - t0) / D); el.scrollTop = from + (to - from) * ease(k); if(k < 1) requestAnimationFrame(step); else done(); };
    requestAnimationFrame(step);
  }, 260);
}
function raidLastTurnBanner(m){
  if(!m) return;
  battleNotice(`<span class="ic-ico" aria-hidden="true">🌊</span><span class="ic-txt">${m.coop ? `<b>${escapeHtml(TX('ui.rb2-last-turn'))}</b>` : `<b>Last turn</b><small>The tide turns after turn ${m.raidRoundCap}: the raid ends then, whatever the brambles’ Health.</small>`}</span>`, {key:'raid', kind:'warn', ms:2600});
}
function raidRankEmblemHTML(rank, won, size){
  if(!rank) return '';
  const tip = won ? TX('results.raid-rank-won-tip') : TX('results.raid-rank-tip'), big = ['S', 'SS', 'SSS'].includes(rank);
  const curls = [0, 45, 90, 135, 180, 225, 270, 315].map(a=> `<path transform="rotate(${a} 60 60)" d="M60 3 C67 7 68 15 62 19 C58 21 55 17 58 14"/>`).join('');
  return `${size === 'md' ? '' : '<div class="re-row">'}<span class="raid-emblem rank-${escapeAttr(rank)} re-${size === 'md' ? 'md' : 'lg'}${won ? ' is-won' : ''}${big ? ' is-high' : ''}" role="img" title="${escapeAttr(tip)}" aria-label="${escapeAttr(TX('results.raid-rank', {rank}))}">
    <i class="re-glow" aria-hidden="true"></i>${big ? '<i class="re-shock" aria-hidden="true"></i>' : ''}
    <svg class="re-ring" viewBox="0 0 120 120" aria-hidden="true"><circle class="re-ring-outer" cx="60" cy="60" r="50"/><circle class="re-ring-inner" cx="60" cy="60" r="43"/><circle class="re-ring-dots" cx="60" cy="60" r="46.5"/><g class="re-curls">${curls}</g></svg>
    <span class="rank-hex re-hex rank-${escapeAttr(rank)}" aria-hidden="true"><i></i><b>${escapeHtml(rank)}</b></span>
    ${won ? '<i class="re-crest" aria-hidden="true">✦</i>' : ''}
  </span>${size === 'md' ? '' : '</div>'}`;
}
function raidDamageCalcHTML(m){
  if(!m || m.raidBrambleDealt == null) return '';
  const n = Number(m.raidDamageDealt) || 0, fmt = v=> Math.round(Number(v) || 0).toLocaleString(raidLocale());
  let t, cap = '';
  if(m.raidOverwhelmed) t = TX('results.nv-raid-calc-win', {n: fmt(n)});
  else {
    const mult = m.raidRankMult || 1, raw = Math.round(Math.round(m.raidBrambleDealt * m.raidPerHp) * mult);
    t = mult !== 1 ? TX('results.nv-raid-calc-rank', {dealt: fmt(m.raidBrambleDealt), per: fmt(m.raidPerHp), mult: String(mult), rank: m.raidRank, n: fmt(n)})
      : TX('results.nv-raid-calc', {dealt: fmt(m.raidBrambleDealt), per: fmt(m.raidPerHp), n: fmt(n)});
    if(raw > n) cap = TX('results.nv-raid-capped', {cap: fmt(n)});
  }
  return `<span class="nv-raid-calc" title="${escapeAttr(TX('results.nv-raid-calc-tip'))}">${escapeHtml(t)}${cap ? ` <small class="nv-raid-cap">${escapeHtml(cap)}</small>` : ''}</span>`;
}
function raidBestRankOf(def, cycle, g){
  let best = null, won = false; const me = myGhostOwnerId();
  raidOwnAttempts(def, cycle).forEach(a=>{ if(a.owner && a.owner !== me) return; const t = Number(a.at) || 0; if(g && (t < g.start || t >= g.end)) return;
    if(a.overwhelmed) won = true; if(a.rank && (!best || RANK_ORDER.indexOf(a.rank) > RANK_ORDER.indexOf(best))) best = a.rank; });
  return best ? {rank: best, won} : null;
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
function saveTutorial2Done(){ try{ localStorage.setItem(TUTORIAL2_KEY, '1'); }catch(e){} }
function sharedBasicIds(){ const defs = getCardDefs(); return Object.keys(defs).filter(id => defs[id].basic && defs[id].basicSet==='shared').sort(); }
function starterDeckTarget(pick){ let r = 0; try{ r = typeof TUTORIAL_FACTION_REWARDS !== 'undefined' && TUTORIAL_FACTION_REWARDS ? TUTORIAL_FACTION_REWARDS[0] + TUTORIAL_FACTION_REWARDS[1]   : tutorialRewardIds().length + tutorialRewards2(pick || 'both').length; }catch(e){} return Math.max(STARTER_SHOWN, DECK_SIZE - r); }
function tutorialBasicsByWait(pick, wantWait){
  const defs = getCardDefs();
  const forFaction = f => [...basicCardIds(f), ...sharedBasicIds()].filter(id => (defs[id].wait||0)===wantWait);
  if(pick!=='both') return forFaction(pick);
  const o = forFaction('otters'), h = forFaction('hummingbirds');
  return o.slice(0, Math.ceil(o.length/2)).concat(h.slice(0, Math.ceil(h.length/2)));
}
function saveTutorialCfg(){ try{ localStorage.setItem(TUTORIAL_CFG_KEY, JSON.stringify(tutorialCfg)); }catch(e){} }
function applyCloudTutorialCfg(r){
  if(r.deleted || !r.data || !r.data.cfg) tutorialCfg = Object.assign({}, TUTORIAL_CFG_DEFAULT);
  else tutorialCfg = Object.assign({}, TUTORIAL_CFG_DEFAULT, r.data.cfg);
  saveTutorialCfg();
}
async function publishTutorialCfg(){
  saveTutorialCfg();
  if(!cloudCardAdmin) return false;
  try{ await cloudWriteCardOverride('__cfg:tutorial', {data:{kind:'tutorial', cfg: tutorialCfg}, deleted:false, deleted_snapshot:null}); return true; }catch(e){ return false; }
}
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
function ssFlyTile(t, br, vars){
  const r = t.getBoundingClientRect();
  const fly = t.cloneNode(true); fly.classList.add('ss-fly'); fly.setAttribute('aria-hidden', 'true');
  Object.assign(fly.style, {position:'fixed', left:r.left+'px', top:r.top+'px', width:r.width+'px', height:r.height+'px', margin:'0', zIndex:'10050', pointerEvents:'none'});
  document.body.appendChild(fly);
  gsap.set(t, {opacity:0});
  const done = vars.onComplete;
  gsap.to(fly, Object.assign({}, vars, {x: br.left + br.width/2 - (r.left + r.width/2), y: br.top + br.height/2 - (r.top + r.height/2),
    onComplete:()=>{ fly.remove(); done && done(); }}));
}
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
function tutorialCopyLevel0(id){
  try{ if(!copyModelOn()) return; const a = myCardCopies[id] || [], c = a[a.length - 1]; if(!c) return;
    tutorialMarkLevel0(id, c); tutorialHatchlingIfAllZero(id); saveCardCopies(); }catch(e){}
}
function isFactionPoolDef(d){ const s = d && cardSourceOf(d); return !!(s && s.kind === 'pack' && (parseInt(s.tier, 10) || 1) === 11); }
function isFactionLevel0Def(d){ return !!(d && d.faction && d.id !== 'wandering-traveller' && !d.token && d.cardType !== 'materia' && d.cardType !== 'equipment'); }
function factionCopyLevel0(id){
  try{ if(!FACTION_COPY_LEVEL0 || !copyModelOn()) return; const d = copyBaseDef(id); if(!isFactionLevel0Def(d)) return;
    const a = myCardCopies[id] || [], c = a[a.length - 1]; if(!c) return;
    if(a.slice(0, -1).some(x=> x && copyLevel(id, x) > 0) || (myCardLevels[id] | 0) > cardBaseLevel(d)) return;
    c.level = 0; c.lv0 = 1; if(cardBaseLevel(d) > 0) c.hatch = 1;
    tutorialHatchlingIfAllZero(id); saveCardCopies(); }catch(e){}
}
function isBabyLevelDef(d){ return !!(d && d.kind === 'baby' && !d.token && !d.test); }
function isEggChoiceDef(d){ return !!(isBabyLevelDef(d) && d.hatchInto); }
function eggChoiceQueue(){ try{ const q = JSON.parse(localStorage.getItem(EGG_CHOICE_KEY) || '[]'); return Array.isArray(q) ? q : []; }catch(e){ return []; } }
function lossTitle(m){
  try{ const h = m.players[2].hq; if(h.hp / h.maxHp <= 0.25) return TX('results.better-luck-next-time'); }catch(e){}
  return 'Defeat!';
}
function pickGladiatorLeader(deckCounts, preferredId, targetPower){
  const defs = getCardDefs();
  if(preferredId && defs[preferredId]) return {defId:preferredId, fromDeck:false};
  let best = null, bestScore = -Infinity;
  const target = targetPower ? targetPower*1.15 : null;
  Object.keys(deckCounts||{}).forEach(id=>{
    const d = defs[id]; if(!d || !(!d.cardType || d.cardType === 'unit') || !(deckCounts[id]>0)) return;
    const p = gladiatorPower(d);
    const score = target==null ? p + (d.attack||0)/100 : -Math.abs(p - target) + p/1000;
    if(score>bestScore){ bestScore = score; best = id; }
  });
  return best ? {defId:best, fromDeck:true} : null;
}
async function prefetchFightTicket(mode, nodeKey){
  try{
    if(!sbClient || !isSignedIn()) return;
    const key = mode + '|' + (nodeKey||'');
    const t = fightTickets[key]; if(t && (t.pending || Date.now() - t.at < 30*60*1000)) return;
    fightTickets[key] = {pending:true, at:Date.now()};
    await new Promise(r=> armOnFrames(r));
    const { data, error } = await sbClient.rpc('start_fight', {p_mode: mode, p_node: nodeKey || null, p_deck: publicDeck(myDeckCounts) || {}, p_cards_hash: currentCardDataHash()});
    const row = Array.isArray(data) ? data[0] : data;
    if(error || !row || row.seed == null){ delete fightTickets[key]; return; }
    fightTickets[key] = {id: row.session_id, seed: Number(row.seed)>>>0, at: Date.now()};
  }catch(e){ delete fightTickets[mode + '|' + (nodeKey||'')]; }
}
function takeFightTicket(mode, nodeKey){
  try{ if(typeof cheat2FightStart === 'function') cheat2FightStart(typeof myDeckCounts !== 'undefined' ? myDeckCounts : null); }catch(e){}
  const key = mode + '|' + (nodeKey||''); const t = fightTickets[key];
  if(!t || t.pending || !t.id) return null;
  delete fightTickets[key];
  forcedNextSeed = t.seed;
  return t.id;
}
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
function dungeonWaveVfx(m){
  const d = m.dungeon; if(!d) return;
  try{ battleToast(`🗝️ ${_t('A new bramble rises')}: ${d.wave + 1}/${d.waves.length}${d.lastCarry ? ` (+${d.lastCarry} ${_t('Health carried over')})` : ''}`, 'ok', 'wave'); }catch(e){}
  try{ SoundKit.bossRumble && SoundKit.bossRumble(); }catch(e){}
  const castle = document.querySelector('[data-hq="B"]'); if(castle){ castle.classList.remove('castle-pop'); void castle.offsetWidth; castle.classList.add('castle-pop'); }
  (d.justSpawned||[]).forEach((uid, i)=>{ const el = boardCardEl(uid); if(!el || typeof gsap === 'undefined' || reducedMotion()) return;
    gsap.fromTo(el, {y: -260, opacity: 0, rotation: (i % 2 ? 6 : -6)}, {y: 0, opacity: 1, rotation: 0, duration: .9, delay: .15 + i*.18, ease: 'power3.out', clearProps: 'transform,opacity'}); });
  d.justSpawned = null;
}
function legacyStatsAt(b, Lstep){ const g = legacyCardGain(b, Lstep), r = v=> v==null ? v : Math.max(v > 0 ? 1 : 0, Math.round(v * (1 + g))); return {attack: r(b.attack), health: r(b.health)}; }
function legacyLevelForGain(g){ if(!(g > 0)) return 1; const pts = LEGACY_LEVEL_GAIN;
  for(let i = 1; i < pts.length; i++) if(g <= pts[i][0]) return pts[i-1][1] + (g - pts[i-1][0]) / (pts[i][0] - pts[i-1][0]) * (pts[i][1] - pts[i-1][1]); return 11; }
function bosslvl1Bonus(no){ return bosslvl1StepDust(no >= 1 ? 2 + Math.floor((no - 1) / 10) : 2); }
function bosslvl1Exp(L){ let e = 0, l = 0; for(; l + 1 <= L; l++) e += bosslvl1StepDust(l); return e + (L - l) * bosslvl1StepDust(l); }
function bosslvl1LevelOf(e){ let l = 0; while(l < 10 && e >= bosslvl1StepDust(l)){ e -= bosslvl1StepDust(l); l++; } return l >= 10 ? 10 : Math.round((l + e / bosslvl1StepDust(l)) * 100) / 100; }
function bosslvl1Boss(node){
  let m = null; try{ m = node && mapOfNode(node); }catch(e){} if(!m || m.sub || m.endless || m.tower || m.reserved) return null; const no = mapNumberOf(m.id); if(no == null) return null;
  const fl = roadCurveFights(m), hard = fl.filter(n=> roadFightHardness(n) === 1), boss = hard.filter(n=> baseKind(n.kind || 'skirmish') !== 'skirmish').pop() || hard.pop(); if(!boss || boss.key !== node.key) return null;
  const sk = fl.filter(n=> n !== boss && baseKind(n.kind || 'skirmish') === 'skirmish'); if(!sk.length) return null;
  const avg = sk.reduce((t, n)=> t + (roadEnemyLevelExact(n) || 0), 0) / sk.length, lead = skirmishLeadersOf(node, m.id);
  return {ids: lead.length ? lead : [nodeShowcaseId(node)].filter(Boolean), level: Math.max(roadEnemyLevelExact(node) || 0, bosslvl1LevelOf(bosslvl1Exp(avg) + bosslvl1Bonus(no))), avg};
}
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
function rivalTauntFor(map, node){
  if(node.taunt) return node.taunt;
  const bkd = baseKind(node.kind||''); const kind = /boss/.test(bkd) ? (bkd==='raidboss' ? 'raidboss' : 'boss') : (bkd==='elite' ? 'elite' : 'skirmish');
  const people = node.people || peopleOfDeck(node.deck);
  const pb = PEOPLE_TAUNTS[people] || {};
  const bank = (pb[kind==='raidboss' ? 'boss' : kind] && pb[kind==='raidboss' ? 'boss' : kind].length) ? pb[kind==='raidboss' ? 'boss' : kind] : RIVAL_TAUNTS[kind]; let h = 0; const k = (map ? map.id : '') + ':' + node.key;
  for(let i=0;i<k.length;i++) h = (h*31 + k.charCodeAt(i)) >>> 0;
  return bank[h % bank.length];
}
function rv2Update(ov){
  ov.querySelectorAll('.pk1-mc-sec.has-rv1').forEach(sec=>{
    let x = 0, y = 0, xu = 0, yu = 0, un = 0;
    sec.querySelectorAll('.rv1-tile').forEach(t=>{ if(t.dataset.rvKind === 'added' || t.dataset.rvKind === 'egg' || t.dataset.rvBaby === '1') return;
      const want = t.dataset.rvKind === 'chosen' ? !t.classList.contains('is-flipped') : t.classList.contains('is-flipped'); if(!want) return;
      const c = t.dataset.rvCarried === '1'; if(c) y++; else x++; if(t.dataset.rvUnlikely === '1'){ un++; return; } if(c) yu++; else xu++; });
    const tg = sec.dataset.rvN ? {n: +sec.dataset.rvN, m: +sec.dataset.rvM} : null, txt = rv2CountText(x, y, tg) + (un ? ' · ' + TX('ui.ui13-count-wo-unlikely', {counts: rv2CountText(xu, yu, tg)}) : '');
    ov.querySelectorAll(`[data-rv2-count="${sec.dataset.rvI}"] .rv2-ct`).forEach(el=>{ el.textContent = txt; });
  });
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
function ui32SkillText(m){ const ks = Object.keys(m); if(!ks.length) return TX('ui.ui32-no-skills'); return ks.map(k=>{ const p = skillDefOf(k); return (p && p.label ? p.label : k) + (m[k] > 1 ? ' ' + m[k] : ''); }).join(', '); }
function ui35UseSigs(d){
  const out = new Map(); if(!d || typeof eng35FusedKey !== 'function') return out;
  const add = (k0, v)=>{ if(!skillValOn(v)) return; const f = eng35FusedKey(k0), gk = typeof eng35GivesKeyOf === 'function' ? eng35GivesKeyOf(f) : null; if(f === k0 && !(gk === k0 || (v && typeof v === 'object'))) return; if(!out.has(f)) out.set(f, new Set()); out.get(f).add(k0 + ':' + JSON.stringify(v)); };
  const e = d.effects || {}; Object.keys(e).forEach(k=> add(k, e[k]));
  const ls = d.levelSkills || {}; Object.keys(ls).forEach(L=>{ const o = ls[L] || {}; Object.keys(o).forEach(k=> add(k, o[k])); });
  return out;
}
function ui28SugPillHTML(tip, isNew){ const t = isNew ? TX('ui.fp1-sug-new-tip') + ' · ' + tip : tip;
  return ` <i class="ui28-sug${isNew ? ' is-sug-new' : ''}" title="${escapeAttr(t)}" aria-label="${escapeAttr(t)}">${escapeHtml(TX(isNew ? 'ui.fp1-sug-new' : 'ui.ui28-suggested'))}</i>`; }
function ui30SuggPillHTML(key, sugg, early){
  if(!sugg || !sugg.has(key)) return ''; const why = sugg.get(key), tip = TX('ui.ui30-sugg-intro-tip') + (why ? ': ' + why : '');
  return ui28SugPillHTML(tip, !!early && !early.has(key));
}
function eng35AliasOf(k){ const L = eng35Lib(); return L ? L.aliasOf(k) : null; }
function skaud1RetireDef(d){ const L = eng35Lib(); return L && L.retireDef && d ? L.retireDef(d) : d; }
function eng35GivesText(o){
  if(o == null || typeof o !== 'object' || Array.isArray(o)) return Array.isArray(o) ? '[' + o.join(', ') + ']' : String(o);
  const ks = Object.keys(o);
  if(ks.length && ks.every(k=> o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]))) return ks.map(k=> k + ' ' + eng35GivesText(o[k])).join(' · ');
  const parts = []; if('attack' in o || 'health' in o) parts.push('+' + (Number(o.attack) || 0) + '/+' + (Number(o.health) || 0));
  ks.filter(k=> k !== 'attack' && k !== 'health').forEach(k=>{ let lb = k; try{ const p = skillDefOf(k); if(p && p.label) lb = p.label; }catch(e){} parts.push(lb + (o[k] === true ? '' : ' ' + (typeof o[k] === 'object' ? eng35GivesText(o[k]) : o[k]))); });
  return '{' + parts.join(', ') + '}';
}
function eng35SkillTipHTML(key, text, ctx){
  let p = null; try{ p = skillDefOf(key); }catch(e){}
  const ps34 = !p && typeof ui34PseudoDef === 'function' ? ui34PseudoDef(key) : null; if(ps34) p = {key, label: ps34.label, kind: 'boolean', desc: ()=> ps34.text};
  const f = eng35FamilyOf(key), P = (eng35Lib() && eng35Lib().PARAMS) || {}, fields = P.fields || {}, dl = eng35DeliveryOf(key);
  const label = (p && p.label) || key, ico = (typeof SKILL_ICON !== 'undefined' && SKILL_ICON[key]) || (ps34 && ps34.icon) || '•';
  let plain = ''; if(p) try{ plain = String(skillText(p, p.kind === 'number' ? (p.defaultValue != null ? p.defaultValue : 1) : true, {}) || ''); }catch(e){ try{ plain = String(p.desc(true) || ''); }catch(_){ plain = ''; } }
  const row = (k, v, code)=> v === '' || v == null ? '' : `<dt>${escapeHtml(TX(k))}</dt><dd>${code ? `<code>${escapeHtml(v)}</code>` : escapeHtml(v)}</dd>`;
  const num = f ? f.number : (p && p.kind === 'number' ? (p.defaultValue != null ? p.defaultValue : 1) : null);
  const parts = f ? ['v'].concat(Object.keys(f.params || {})).map(x=> x + ': ' + (fields[x] || x)).join(' · ') : '';
  return `<div class="eng35-tip-h"><span aria-hidden="true">${escapeHtml(ico)}</span> <b>${escapeHtml(label)}</b> ${dl === 'none' ? '' : `<i class="eng35-dl is-${escapeAttr(dl)}">${escapeHtml(TX('ui.eng35-dl-' + dl))}</i>`}</div>` +
    (text ? `<p class="eng35-tip-t">${escapeHtml(text)}</p>` : '') + (ctx ? `<p class="eng35-tip-c">${escapeHtml(ctx)}</p>` : '') +
    `<dl class="eng35-tip-ps">${typeof mapskPremText === 'function' ? row('ui.mapsk-premiere', mapskPremText(key)) : ''}${row('ui.eng35-default', f ? f.default : plain)}${row('ui.eng35-number', num == null ? '' : eng35ShapeText(num), true)}${f ? (f.stat ? row('ui.eng35-stat', f.key + ': ' + eng35ShapeText(f.stat), true) : '') + (f.ability ? row('ui.eng35-ability', f.key + ': ' + eng35ShapeText(f.ability), true) : '') + row('ui.eng35-params', parts) : ''}${dl === 'none' ? '' : row('ui.eng35-delivery', TX('ui.eng35-dl-' + dl))}</dl>` +
    (f && f.about ? `<p class="eng35-tip-a">${escapeHtml(f.about)}</p>` : '');
}
function eng35TipHide(t){ if(eng35TipEl) eng35TipEl.hidden = true; if(t && t.removeAttribute) t.removeAttribute('aria-describedby'); }
function ms1Done(){ try{ return JSON.parse(localStorage.getItem(MS1_KEY) || '{}') || {}; }catch(e){ return {}; } }
function mapui2Range(mapId){
  try{ const n = mapNumberOf(mapId); if(n == null || n < 0) return null; const lv = [referencePlayerLevel(n)], e = EARLY_ENEMY_LEVEL[n];
    if(e) lv.push(...e); else if(n >= ROAD_LEVEL_CURVE.enemySchedule.firstMap) lv.push(roadEnemyScheduleLevel(n, 0), roadEnemyScheduleLevel(n, 1));
    return {lo: Math.floor(Math.min(...lv)), hi: Math.min(MAPUI2_TOP, Math.ceil(Math.max(...lv)))};
  }catch(e){ return null; }
}
function mapui2LvOf(mapId){ const r = mapui2Range(mapId); return !r ? null : mapui2Lv && mapui2Lv.mapId === mapId ? mapui2Lv.lv : r.hi; }
function mapui2AtLevel(r, defs, lv){
  if(lv == null) return r; const keysOf = typeof ux8CardSkillKeys === 'function' ? ux8CardSkillKeys : ui18CardSkillKeys;
  return Object.assign({}, r, {ids: r.ids.filter(id=>{ const d = defs[id], x = d && keysOf(d).find(q=> q.key === r.key); return !!x && x.lvl <= Math.max(lv, typeof cardBaseLevel === 'function' ? cardBaseLevel(d) : 0); })});
}
function mapskClash(top){ const own = mapTableSet(top), fit = mapskAff(top), keep = MAPSK_KEEP[top] || [], n = mapNumberOf(top); return new Set((MAPSK_CLASH[MAP_BIOME_OF[top]] || []).filter(k=> !own.has(k) && !fit.has(k) && !keep.includes(k)).concat(n != null && n <= 40 ? Object.keys(MAPSK_DNI) : [])); }
function mapskPremiere(defs, ok){
  const first = new Map(), plan = new Map(), keysOf = typeof ux8CardSkillKeys === 'function' ? ux8CardSkillKeys : ui18CardSkillKeys;
  mainConquestMaps().map(mm=> ({mm, n: mapNumberOf(mm.id)})).filter(x=> x.n != null && x.n >= 0).sort((a, b)=> a.n - b.n).forEach(({mm, n})=>{
    let secs = []; try{ secs = mapPoolSections(mm.id); }catch(e){}
    secs.filter(s=> s.key === 'cards').forEach(s=> (s.ids || []).filter(ok).forEach(id=>{ const d = defs[id]; if(!d || (typeof isFactionPoolDef === 'function' && isFactionPoolDef(d))) return; keysOf(d).forEach(x=>{ if(!first.has(x.key)) first.set(x.key, n); }); }));
    const c = mapFocusCfg && mapFocusCfg[n]; [].concat(Array.isArray(c) ? c : MAP_FOCUS_SKILLS[n] || [], (typeof MAP_KEYWORDS !== 'undefined' && MAP_KEYWORDS[mm.id]) || []).forEach(k=>{ if(!plan.has(k)) plan.set(k, n); });
  });
  return {first, plan};
}
function mapskPremText(key){
  if(!mapskPrem) return ''; const a = mapskPrem.first.get(key), p = mapskPrem.plan.get(key);
  return (a != null ? TX('ui.mapsk-map', {n: a}) : TX('ui.mapsk-none')) + (p != null && p !== a ? ' · ' + TX('ui.mapsk-planned', {n: p}) : '');
}
function mapskUnique(key){ const C = SKILL_CLASSES || {}, has = l=> (l || []).some(e=> (e && e.id || e) === key); return has(C.lord) ? 'lord' : has(C.signature) ? 'sig' : ''; }
function mapskSuggestLord(n){ const o = (SKILL_CLASSES && SKILL_CLASSES.suggestLord) || null, out = new Map(); if(!o) return out;
  if(Array.isArray(o)) o.forEach(e=>{ if(e && e.map === n) out.set(e.id, e); }); else (o[n] || []).forEach(e=> out.set(e && e.id || e, e && e.id ? e : {id: e})); return out; }
function mapskDecorate(html, cls, pills){ return html.replace('class="ui19-sk', 'class="ui19-sk ' + cls).replace(/<\/span><\/li>$/, (pills || '') + '</span></li>'); }
function ui34CountersOf(key){
  const T = (typeof SKILL_COUNTER_TABLE !== 'undefined' && SKILL_COUNTER_TABLE) || {}, out = [], c = (T.counters || {})[key], st = (T.applies || {})[key];
  if(c) (c.counters || []).forEach(x=> out.push({skill: x.skill, why: x.why, unc: !!x.uncertain}));
  if(st){ const sc = (T.statuses || {})[st]; if(sc) (sc.counters || []).forEach(x=> out.push({skill: x.skill, why: x.why, unc: !!x.uncertain}));
    out.push({skill: 'status:' + st, why: TX('ui.ui34-resist-why', {name: TX('ui.eng36-st-' + st)}), unc: false}); }
  return out;
}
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
function ui22McMaps(mapId){ const top = mpTopOf(mapId); return mpIsSub(mapId) ? [mpMapById(mapId)] : [mpMapById(top)].concat(mpSubsOf(top)); }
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
function applyCloudReward3(r){
  const localAt = rw3State.localAt || 0, cloudAt = Date.parse(r.updated_at || '') || 0;
  if(localAt && localAt > cloudAt){ setTimeout(()=>{ if(cloudCardAdmin) rw3Publish(); }, 4000); return; }
  const d = (!r.deleted && r.data) || {}, o = x=> (x && typeof x === 'object' && !Array.isArray(x)) ? x : {}, lists = x=>{ const out = {}; Object.entries(o(x)).forEach(([k, l])=>{ if(Array.isArray(l)) out[k] = l.filter(i=> typeof i === 'string' && i); }); return out; };
  rw3State = {r: lists(d.r), f: lists(d.f), node: o(d.node), n: o(d.n), localAt: 0};
  try{ localStorage.setItem(RW3_KEY, JSON.stringify(rw3State)); }catch(e){} rw3Refresh();
}
function rw3FreeSource(id, d, fi){
  const f = (fi.get(id) || [])[0]; if(f) return {code: f.code};
  if(rw3IsBaby(d) && rw3Want(d) > 0) return {general: true};
  const pt = basicPackTierOf(d); if(pt) return {txt: TX('ui.pk1-in-pack', {n: pt})};
  const k = cardSourceOf(d).kind, em = {nest: '🥚', quest: '🗝️', smith: '⚒️', secret: '❔'}[k]; return em ? {txt: em, tip: cardWhereToGetText(d)} : null;
}
function rw3FreeRows(defs){ const fi = rw3FightIndex(); return rw3FreeIds(defs).map(id=> ({id, src: rw3FreeSource(id, defs[id], fi)})); }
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
function ui37Save(){ try{ localStorage.setItem(UI37_KEY, JSON.stringify(ui37Picks)); }catch(e){} }
function mc3Flag(top, id){ return ui37FlagOf(top, id) || (mapNumberOf(top) === 0 && mc3TutSet().has(id) ? 'yes' : ''); }
function mc3Go(v){ if(v === 'T') mc3OpenTutorial(); else pk1OpenMapCards(v); }
function mc3OpenTutorial(){
  const ov = document.getElementById('pk1MapCardsOverlay'); if(!ov || !adminModeEnabled) return;
  const defs = getCardDefs(), decks = mc3DeckCards(), ids = mc3TutList().filter(id=> defs[id] && !defs[id].token && !defs[id].test);
  ids.sort((a, b)=> roadRarityStep(defs[a].rarity) - roadRarityStep(defs[b].rarity) || String(defs[a].name).localeCompare(String(defs[b].name)));
  ui38Css(); ui47Css(); ui37Live = null; mapui2Show = null; ov._ui32Skills = null; ov.oncontextmenu = null;
  const tile = id=> `<div class="ui37-tile ui39-tile" data-ui37-id="${escapeAttr(id)}">${ui39PlainTileHTML(id, defs, '')}<span class="ui37-pills">${[...(decks.get(id) || [])].filter(l=> l.startsWith('T-')).map(l=> `<b class="ui37-from">${l}</b>`).join('')}</span></div>`;
  ov.innerHTML = `<div class="modal pk1-mc-modal" data-ui39="1" role="dialog" aria-modal="true" aria-labelledby="pk1McTitle"><div class="modal-head-row"><h2 id="pk1McTitle">${escapeHtml(TX('ui.pk1-map-cards-title', {name: 'T · ' + TX('tutorial.tutorial')}))}</h2><button type="button" class="modal-close-btn" id="pk1McClose" aria-label="Close">✕</button></div>`
    + `<div class="ui37-head">${mc3MapSelectHTML('T')}</div><p class="mc3-line">${escapeHtml(TX('ui.mc3-tut-line'))}</p><section class="pk1-mc-sec ui39-list"><div class="vis4-mc-row rv1-row ui37-row">${ids.map(tile).join('')}</div></section></div>`;
  ov.hidden = false;
  const close = ()=>{ ov.hidden = true; ov.innerHTML = ''; };
  ov.onchange = e=>{ if(e.target.matches('[data-mc3-map]')) mc3Go(e.target.value); };
  ov.onclick = e=>{ if(e.target === ov || e.target.closest('#pk1McClose')) return close(); const c = e.target.closest('.rv1-tile .vis4-mc-card'); if(c){ e.stopPropagation(); ui13EditFromGallery(ov, c.closest('.rv1-tile')); } };
  try{ wireRewardZoom(ov); }catch(e){}
}
function ui37StatusText(){ return !ui37Status ? '' : ui37Status.ok ? '☁️ ' + TX('ui.ui37-saved-cloud') : '💾 ' + TX('ui.ui37-saved-local'); }
function ui37Notify(){ try{ if(ui37Live && ui37Live.ov && ui37Live.ov.isConnected && !ui37Live.ov.hidden) ui37Live.draw(); }catch(e){} }
function ui37Publish(top){
  clearTimeout(ui37Timers[top]);
  ui37Timers[top] = setTimeout(async ()=>{
    const e = ui37Picks[top], row = e ? {data: Object.assign({kind: 'map-picks', mapId: top, mapNo: mapNumberOf(top), yes: ui37Arr(e.yes), no: ui37Arr(e.no), targets: e.t || {}}, typeof e.after === 'string' && e.after ? {sub: true, after: e.after, afterNo: mapNumberOf(e.after)} : {})  , deleted: false, deleted_snapshot: null} : {data: null, deleted: true, deleted_snapshot: null};
    let ok = false; try{ ok = (typeof cloudCardAdmin !== 'undefined' && cloudCardAdmin) ? await cloudWriteCardOverride('__cfg:map-picks:' + top, row) : false; }catch(x){ ok = false; }
    ui37Status = {ok, at: Date.now()}; const s = document.getElementById('ui37Status'); if(s) s.textContent = ui37StatusText();
  }, 700);
}
function applyCloudMapPicks(top, r){
  const localAt = (ui37Picks[top] && ui37Picks[top].localAt) || 0, cloudAt = Date.parse(r.updated_at || '') || 0;
  if(localAt && localAt > cloudAt){ setTimeout(()=>{ if(cloudCardAdmin) ui37Publish(top); }, 4000); return; }
  if(r.deleted || !r.data){ const f = ui37FileEntry(top); if(f) ui37Picks[top] = f; else delete ui37Picks[top]; }   else ui37Picks[top] = {yes: ui37Arr(r.data.yes), no: ui37Arr(r.data.no), t: (r.data.targets && typeof r.data.targets === 'object') ? r.data.targets : {}, after: typeof r.data.after === 'string' ? r.data.after : '', localAt: 0};
  ui37Save(); ui37Notify(); ceRefreshMapChips();
}
function ui39PlainTileHTML(id, defs, why, x){
  const dd = defs[id], pt = dd ? basicPackTierOf(dd) : 0; x = x || {};
  const pack = pt && !(!adminModeEnabled && isCardHiddenForPlayer(dd)) ? `<b class="rv2-pill is-pack" title="${escapeAttr(packTierName(pt) || TX('ui.rw5-where-pack-later'))}">📦 ${escapeHtml(TX('ui.pk1-in-pack', {n: pt}))}</b>` : '';
  return `<span class="rv1-tile is-ui39${x.cls ? ' ' + x.cls : ''}" data-rv-id="${escapeAttr(id)}" data-rv-sec="ui39" data-rv-kind="ui39"${x.attrs || ''}${x.title ? ` title="${escapeAttr(x.title)}"` : ''}>${x.mark || ''}${vis4MapCardTilesHTML([id], defs, {packs: true, large: true, power: true, why})}<span class="rv2-pills">${ui13IsBaby(id, defs) ? `<b class="rv2-pill is-baby" title="${escapeAttr(TX('ui.ui13-tip-baby'))}">${escapeHtml(TX('ui.ui13-tag-baby'))}</b>` : ''}${ux8IsStarter(id, defs) ? `<b class="rv2-pill is-starter" title="${escapeAttr(TX('ui.ux8-tip-starter'))}">${escapeHtml(TX('ui.ux8-tag-starter'))}</b>` : ''}${pack}${rw3PillHTML(id, dd)}${x.pills || ''}</span></span>`;
}
function ar1Save(){ try{ localStorage.setItem(AR1_KEY, JSON.stringify(ar1Local)); }catch(e){} }
function ar1Publish(mapId){
  clearTimeout(ar1Timers[mapId]);
  ar1Timers[mapId] = setTimeout(async ()=>{ try{ if(typeof cloudCardAdmin !== 'undefined' && cloudCardAdmin) await cloudWriteCardOverride('__cfg:card-wants:' + mapId, {data: {kind: 'card-wants', mapId, mapNo: mapNumberOf(mapId), wants: ar1WantsOf(mapId)}, deleted: false, deleted_snapshot: null}); }catch(e){} }, 500);
}
function ui44ProsSubs(){ return (typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : []).filter(m=> ui44IsSub(m.id)); }
function ui29Ok(defs){ return id=>{ const d = defs[id]; return !!d && !d.token && !d.test && !d.derivedFrom && !/@(lv|p)\d/.test(id) && (adminModeEnabled || !isEasterEgg(d)); }; }
function ui29Proposal(l, live){
  const P = ui29Plan(), pk = P.packs[l.plan] || null, liveSet = new Set(live), sug = [], out = {};
  if(!pk) return {sug, out, pk};
  const taken = new Set();
  (pk.add || []).forEach(a=>{ if(a && a.id && !liveSet.has(a.id) && !taken.has(a.id)){ taken.add(a.id); sug.push({id: a.id, kind: 'add', why: a.why || ''}); } });
  (pk.movedIn || []).forEach(a=>{ if(a && a.id && !liveSet.has(a.id) && !taken.has(a.id)){ taken.add(a.id); sug.push({id: a.id, kind: 'move', from: a.from, why: a.why || ''}); } });
  if(Array.isArray(pk.zoneCards)){
    const where = ui29LiveIndex();
    pk.zoneCards.forEach(id=>{ if(!liveSet.has(id) && !taken.has(id)){ taken.add(id); sug.push({id, kind: 'zone', from: where[id] || ''}); } });
    const zone = new Set(pk.zoneCards);
    live.forEach(id=>{ if(zone.has(id)) return; const to = Object.keys(P.packs).find(k=> k !== l.plan && Array.isArray(P.packs[k].zoneCards) && P.packs[k].zoneCards.includes(id)); if(to) out[id] = {kind: 'zone', to}; });
  }
  (pk.remove || []).forEach(r=>{ if(r && r.id) out[r.id] = {kind: 'out', to: r.moveTo || '', why: r.why || ''}; });
  return {sug, out, pk};
}
function ui29LiveIndex(){
  const defs = getCardDefs(), out = {};
  ui29Lists().forEach(x=>{ if(x.adv || !(x.kind === 'shop' || x.kind === 'unsold') || !(x.pool >= 1 && x.pool <= 10)) return; ui29ListCards(x, defs).forEach(id=>{ if(!out[id]) out[id] = x.plan; }); });
  return out;
}
function packfac1Outside(defs){
  const ok = ui29Ok(defs), out = [];
  Object.keys(defs).forEach(id=>{ if(!ok(id)) return; const s = cardSourceOf(defs[id]); if(s.kind === 'pack' && Number(s.tier) === 11) return; out.push(id); });
  return out;
}
function ui29OpenPicker(ov, l){
  ov.querySelectorAll('.ff9-picker').forEach(e=> e.remove());
  const defs = getCardDefs(), ok = ui29Ok(defs), has = new Set(ui29ListCards(l, defs).concat(ui29AddedOf(l.plan)));
  const all = Object.keys(defs).filter(ok).sort((a, b)=> String(defs[a].name).localeCompare(String(defs[b].name)));
  const box = document.createElement('div'); box.className = 'ff9-picker'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', TX('ui.ff9-picker-title'));
  box.innerHTML = `<div class="ff9-pk-head"><b>${escapeHtml(TX('ui.ff9-picker-title'))}</b><button type="button" class="modal-close-btn ff9-pk-x" aria-label="Close">✕</button></div><input data-text-filter type="search" class="ff9-pk-q" autocomplete="off" placeholder="${escapeAttr(TX('ui.ff9-search'))}" aria-label="${escapeAttr(TX('ui.ff9-search'))}"><div class="ff9-pk-list" role="listbox"></div>`;
  ov.querySelector('.pk1-mc-modal').appendChild(box);
  const q = box.querySelector('.ff9-pk-q'), list = box.querySelector('.ff9-pk-list');
  const draw = ()=>{ const t = q.value.trim().toLowerCase(), hit = all.filter(id=> !t || String(defs[id].name).toLowerCase().includes(t)).slice(0, 60);
    list.innerHTML = hit.length ? hit.map(id=>{ const h = has.has(id); return `<button type="button" class="ff9-pk-row${h ? ' is-has' : ''}" data-ff9-id="${escapeAttr(id)}"${h ? ' disabled' : ''}><span>${escapeHtml(defs[id].name)}</span><small>${escapeHtml(String(defs[id].rarity || ''))}${h ? ' · ' + escapeHtml(TX('ui.ff9-already')) : ''}</small></button>`; }).join('') : `<p class="panel-sub">${escapeHtml(TX('ui.ff9-no-match'))}</p>`; };
  q.addEventListener('input', draw); draw();
  box.querySelector('.ff9-pk-x').onclick = ()=> box.remove();
  box.addEventListener('keydown', e=>{ if(e.key === 'Escape'){ e.stopPropagation(); box.remove(); } });
  list.addEventListener('click', e=>{ const r = e.target.closest('.ff9-pk-row'); if(!r || r.disabled) return;
    const id = r.dataset.ff9Id, a = ui29AddedOf(l.plan); if(!a.includes(id)) a.push(id); ui29Added[l.plan] = a; ui29Save(); has.add(id);
    r.disabled = true; r.classList.add('is-has'); ui29Draw(ov, l.key, true); });
  try{ q.focus(); }catch(e){}
}
function ui29Draw(ov, key, keepPicker){
  const L = ui29Lists(), l = L.find(x=> x.key === key) || L[0]; if(!l) return;
  ov.dataset.ui29Cur = l.key;
  const nav = ov.querySelector('#ui29Nav'), main = ov.querySelector('#ui29Main'); if(!nav || !main) return;
  nav.innerHTML = ui29NavHTML(l.key);
  const keep = main.scrollTop; main.innerHTML = ui29MainHTML(l); if(keepPicker) main.scrollTop = keep;
  if(!keepPicker) ov.querySelectorAll('.ff9-picker').forEach(e=> e.remove());
  const ad = main.querySelector('#ui29Add'); if(ad) ad.onclick = ()=> ui29OpenPicker(ov, l);
  try{ wireRewardZoom(main); }catch(e){}
  try{ const on = nav.querySelector('.is-on'); if(on && on.scrollIntoView && nav.scrollWidth > nav.clientWidth) on.scrollIntoView({block: 'nearest', inline: 'center'}); }catch(e){}
}
function flairLairNodeHTML(){ return '<span class="fl1-node-ring" aria-hidden="true"></span><span class="fl1-node-crown" aria-hidden="true">👑<i>🔥</i></span>'; }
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
function sbRitualPts(d){ const r = d && d.effects && d.effects.ritual; return r && typeof r === 'object' ? Object.values(r).reduce((a, b)=> a + (Number(b)||0), 0) : 0; }
function sbLoad(){ const def = Object.assign({}, SB_V3_DEFAULTS, {skills:SB_DEFAULT_SKILLS, halfMiss:SB_HALF_MISS});
  let saved = null; try{ saved = JSON.parse(localStorage.getItem(SB_KEY)||'null'); }catch(e){}
  if(!saved){ for(const k of [SB_KEY_V5, SB_KEY_V3, SB_KEY_V2]){ try{ const old = JSON.parse(localStorage.getItem(k)||'null'); if(old){ saved = {}; if(old.skills) saved.skills = old.skills; if(old.halfMiss) saved.halfMiss = old.halfMiss; break; } }catch(e){} } }
  const out = Object.assign(def, saved && typeof saved === 'object' ? saved : {});
  if(Array.isArray(SKILL_COSTS_TABLE.halfMiss)) out.halfMiss = SKILL_COSTS_TABLE.halfMiss.slice();
  return out; }
function sbSkillCost(effects, cfg){
  let t = 0; Object.entries(effects||{}).forEach(([k, v])=>{
    const BB = typeof BramblewoodBudget !== 'undefined' ? BramblewoodBudget : null;
    if(BB && BB.contextFlagCovered && BB.contextFlagCovered(k, effects)) return;
    { const cx = BB && BB.contextS ? BB.contextS(k, v, inner=> sbSkillCost(inner, cfg)) : null; if(cx){ t += cx.S; return; } }
    const rule = cfg.skills[k] !== undefined ? cfg.skills[k] : SB_DEFAULT_SKILLS[k], num = typeof v === 'number' ? v : (Array.isArray(v) ? v.reduce((a, b)=> a + (+b||0), 0) : 0);
    if(rule === 'v') t += Math.max(1, num); else if(rule === '-v') t -= Math.max(1, v === true ? (SB_PAY_DEF[k] || 1) : num);   else if(typeof rule === 'number') t += rule; else t += 1 + (num > 1 ? Math.floor(num / 2) : 0); });
  return t;
}
function sbBudgetAt(d, cfg, lv){
  const g = k=> cfg[k] == null ? SB_V3_DEFAULTS[k] : cfg[k], L = Math.max(0, Number(lv)||0), c = {};
  ['base', 'perRarity', 'perWait', 'perWait2', 'perLumber', 'perLumber2', 'perRitual', 'perMap', 'levelLinDiv', 'levelDiv', 'zeroPenalty', 'scale', 'plainBonus', 'lightBonus', 'fragileUse'  ].forEach(k=> c[k] = g(k));
  let om = 0; try{ om = cardObtainMap(d); }catch(e){}
  return Math.round(BramblewoodBudget.nAt(BramblewoodBudget.baseOf(Object.assign({}, d, {obtainMap: om}), c), L, c) * BramblewoodBudget.nMultOf((d && d.effects) || {}, c) * 100) / 100;
}
function decoLoad(){ try{ return Object.assign(decoDefaults(), JSON.parse(localStorage.getItem(DECO_KEY)||'{}')); }catch(e){ return decoDefaults(); } }
function decoGradient(st){
  const pal = DECO_PALETTES[st.palette]; if(!pal || !pal.stops) return '';
  const n = pal.stops.length - 1; return `repeating-linear-gradient(${st.angle}deg, ${pal.stops.map((c, i)=> `${c} ${Math.round(i*36/n)}%`).join(', ')})`;
}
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
function testKitSavePrefs(){
  if(!testKit) return;
  try{ localStorage.setItem(TESTKIT_PREFS_KEY, JSON.stringify({sel:testKit.sel, attack:testKit.attack, health:testKit.health, dmgType:testKit.dmgType, skills:testKit.skills, extraEffects:testKit.extraEffects, triggers:testKit.triggers, others:testKit.others, speed:testKit.speed})); }catch(e){}
}
function testKitSkillDefs(){ return Registry.skills().filter(sd=> TESTKIT_SKILL_KINDS.has(sd.kind) && !sd.retired); }
function testKitPickFiller(pool){
  if(testKit.others==='dummy' || !pool.length) return TESTKIT_DUMMY_ID;
  return pool[Math.floor(Math.random()*pool.length)];
}
function testKitSig(m){ return [1,2].map(pid=> testKitAllCards(m,pid).map(c=>`${c.uid}:${c.hp}:${c.atk}:${c.poison||0}:${c.bleed||0}:${c.decay||0}`).join(',')).join('|'); }
function testKitStatusHTML(){
  const m = matchState;
  const pending = testKit.pendingReset ? `<div class="tk-pending">↻ Applying after this round…</div>` : '';
  const tally = Object.keys(testKit.counts).map(k=>`${escapeHtml(k)} ×${testKit.counts[k]}`).join(' · ');
  const subj = getCardDefs()[testKit.sel];
  return `<div class="tk-status-main"><b>Field #${testKit.fieldNo}</b> · ${subj?escapeHtml(subj.name):''} <span class="tk-subject-key">(gold ring)</span></div>
    <div class="tk-status-sub">Round ${testKit.round}${testKit.stall?` · idle ${testKit.stall}/${TESTKIT_STALL_ROUNDS}`:''}${testKit.running?'':' · ⏸ paused'}</div>
    ${testKit.lastReason?`<div class="tk-status-sub">Last reset: ${escapeHtml(testKit.lastReason)}</div>`:''}
    ${tally?`<div class="tk-status-sub">${tally}</div>`:''}${pending}`;
}
function testKitRefreshStatus(){ const el = document.getElementById('tkStatus'); if(el && testKit) el.innerHTML = testKitStatusHTML(); }
function testKitLogDivider(text){ pushLog({type:'tkDivider', text}); }
function testKitRerenderPanel(focusId){
  const old = document.getElementById('testKitPanel'); if(!old) return;
  const saved = captureScrolls(old);
  const sel = focusId && document.getElementById(focusId); const caret = sel && sel.selectionStart;
  const tmp = document.createElement('div'); tmp.innerHTML = testKitPanelHTML();
  old.replaceWith(tmp.firstElementChild);
  wireTestKitPanel();
  const panel = document.getElementById('testKitPanel'); restoreScrolls(panel, saved);
  if(focusId){ const f = document.getElementById(focusId); if(f){ f.focus({preventScroll:true}); try{ if(caret!=null) f.setSelectionRange(caret, caret); }catch(e){} } }
}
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
function testKitTourHTML(){
  const all = testKitSkillDefs(), i = testKit.tour, cur = i >= 0 && all[i];
  return `<div class="tk-tour"><span class="tk-tour-label">One at a time</span><button type="button" class="btn small" id="tkTourPrev" aria-label="Previous skill">◀</button><span class="tk-tour-name">${cur ? `${i+1}/${all.length} · ${escapeHtml(cur.label)}` : `${all.length} skills`}</span><button type="button" class="btn small" id="tkTourNext" aria-label="Next skill">▶</button></div>`;
}
function testKitManualHTML(){
  const tgt = testKit.manualTarget || 'subject';
  return `<section class="tk-section tk-manual" id="tkManual">
    <h3>Manual combat</h3>
    <div class="tk-manual-row">
      <button type="button" class="btn small primary" data-tkact="attack" title="Your test card attacks once: arrows, its attack, every on-hit effect, Sweep, Frenzy. No round passes">⚔ Attack</button>
      <button type="button" class="btn small" data-tkact="enemyAttack" title="The enemy facing your test card attacks once">🛡 Get attacked</button>
    </div>
    <div class="tk-seg tk-target" role="radiogroup" aria-label="Damage and heal target">
      <button type="button" class="tk-speed-btn ${tgt==='subject'?'is-on':''}" data-tktarget="subject" role="radio" aria-checked="${tgt==='subject'}">On my test card</button>
      <button type="button" class="tk-speed-btn ${tgt==='enemy'?'is-on':''}" data-tktarget="enemy" role="radio" aria-checked="${tgt==='enemy'}">On the enemy facing it</button>
    </div>
    <div class="tk-manual-row">
      <button type="button" class="btn small" data-tkact="dmg" data-n="1" aria-label="Deal 1 damage" title="Deal 1 damage">−1</button>
      <button type="button" class="btn small" data-tkact="dmg" data-n="5" aria-label="Deal 5 damage" title="Deal 5 damage">−5</button>
      <button type="button" class="btn small" data-tkact="heal" data-n="1" aria-label="Heal 1" title="Heal 1">＋1</button>
      <button type="button" class="btn small" data-tkact="heal" data-n="5" aria-label="Heal 5" title="Heal 5">＋5</button>
      <button type="button" class="btn small" data-tkact="kill" title="Deal enough damage to kill it (death triggers fire)">☠ Kill</button>
    </div>
    <div class="tk-manual-row">
      <select id="tkHook" aria-label="Trigger to fire">${TESTKIT_HOOKS().map(t=> `<option value="${t.key}" ${testKit.hook===t.key?'selected':''}>${escapeHtml(t.label)}</option>`).join('')}</select>
      <button type="button" class="btn small" data-tkact="hook" title="Run this card's own custom triggers for that moment, right now">▶ Fire</button>
    </div>
    <p class="tk-hint">Pauses autoplay. "Fire" runs custom triggers only; built-in skills act in real combat.</p>
  </section>`;
}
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
function fxlPlace(E, P, so, pid, role, slot, stats, events){
  const pl = P[pid], legal = E.legalSlots(pl);
  const ok = E.debugSpawnCard(P, so, pid, FXL_IDS[role], legal.includes(slot) ? slot : (slot < 0 ? 'left' : slot > 0 ? 'right' : 0), stats, events); if(!ok) return null;
  const c = E.allBoardCards(pl).slice().sort((a, b)=> b.uid - a.uid)[0]; if(!c) return null;
  if(c.slot !== slot && !E.allBoardCards(pl).some(x=> x !== c && x.slot === slot)){
    ['left', 'center', 'right'].forEach(k=>{ pl.row[k] = pl.row[k].filter(x=> x !== c); });
    c.slot = slot; pl.row[slot === 0 ? 'center' : slot < 0 ? 'left' : 'right'].push(c); E.syncSlots(pl);
    (events||[]).forEach(ev=>{ if(ev.uid === c.uid && ev.type === 'play'){ ev.slot = slot; ev.boardSide = slot === 0 ? 'center' : slot < 0 ? 'left' : 'right'; } }); }
  return c;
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
function fxlEntryText(entry){
  if(entry.sd){ const pd = PASSIVE_DEFS.find(p=> p.key === entry.key); const v = (()=>{ const e = (fxLib.sc && fxLib.sc.subjectFx) || {}; try{ return entry.sd.get(e); }catch(_){ return undefined; } })();
    try{ return pd ? skillText(pd, v === undefined ? 2 : v, (fxLib.sc && fxLib.sc.subjectFx) || {}) : entry.sd.desc(v === undefined ? 2 : v, undefined, {}); }catch(e){ return ''; } }
  if(entry.field) return entry.field.text();
  if(entry.group === 'on') return 'Fires ' + entry.desc + '.';
  return entry.desc || '';
}
function fxlBaseDefName(role){ const d = (matchDefsOverlay||{})[FXL_IDS[role]]; return d ? d.name : role; }
function packsetRow(){ const s = packsetState; return {kind: 'pack-set', yes: packsetArr(s.yes), no: packsetArr(s.no), map: s.map || {}, tyes: s.tyes || {}, cuts: s.cuts || {}, tiers: s.tiers || {}}; }
function adminu1Level(r){ if(r.tutorial_done === false) return 0; if(r.xp == null || isNaN(Number(r.xp))) return null; try{ return levelFromXp(Number(r.xp)).level; }catch(e){ return null; } }
function adminu1Map(r){
  const ids = Array.isArray(r.maps_cleared) ? r.maps_cleared : []; let best = -1, map = null;
  (typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : []).forEach((m, i)=>{ if(ids.includes(m.id) && i > best){ best = i; map = m; } });
  return {idx: best, label: map ? (map.icon || '') + ' ' + map.name : ''};
}
function ui17NeedsSql(err){ const t = String((err && (err.code + ' ' + err.message)) || err || ''); return /PGRST202|42883|does not exist|not find the function|schema cache/i.test(t); }
async function ui17LoadOverview(client){
  const now = Date.now(), since = ui17OverviewSince(now), d = {at: now, net: Object.assign({}, ui17Net())};
  d.build = (typeof BUILD_ID !== 'undefined' && !String(BUILD_ID).startsWith('__')) ? BUILD_ID : 'dev';
  try{ d.presence = (typeof Social !== 'undefined' && Social.presence && Social.online) ? Social.online.size : null; }catch(e){ d.presence = null; }
  const site = (async ()=>{ const t0 = performance.now();
    try{ const r = await fetch('version.json?t=' + now, {cache: 'no-store'}); d.site = r.ok ? Math.round(performance.now() - t0) : -1;
      const id = r.headers && r.headers.get('x-vercel-id'); if(id) d.edge = String(id).split('::')[0];
      if(r.ok){ try{ const j = await r.json(); d.liveBuild = j && j.build; }catch(e){} } }catch(e){ d.site = -1; } })();
  if(!client){ await site; return d; }
  const count = async (key, table, col, gte)=>{ try{ let q = client.from(table).select('id', {count: 'exact', head: true}); if(col) q = q.gte(col, gte);
    const r = await q; d[key] = r.error ? 'err' : (r.count ?? 0); }catch(e){ d[key] = 'err'; } };
  const ping = (async ()=>{ const t0 = performance.now(); try{ const r = await client.from('profiles').select('id').limit(1); d.ping = r.error ? -1 : Math.round(performance.now() - t0); }catch(e){ d.ping = -1; } })();
  const server = (async ()=>{ try{ const r = await client.rpc('admin_overview'); d.server = r.error ? (ui17NeedsSql(r.error) ? 'sql' : 'err') : ((Array.isArray(r.data) ? r.data[0] : r.data) || {}); }catch(e){ d.server = 'err'; } })();
  await Promise.all([site, ping, server,
    count('online', 'profiles', 'last_seen_at', since.online), count('hour', 'profiles', 'last_seen_at', since.hour),
    count('day', 'profiles', 'last_seen_at', since.day), count('week', 'profiles', 'last_seen_at', since.week),
    count('total', 'profiles'), count('today', 'profiles', 'created_at', since.today),
    count('raids', 'raid_week_attempts', 'fought_at', since.hour)]);
  d.net = Object.assign({}, ui17Net());
  return d;
}
async function loadRecentRaidAttempts(){
  if(!sbClient) return;
  try{
    const { data } = await sbClient.from('raid_attempts').select('*').order('fought_at', {ascending:false}).limit(15);
    cloudRecentRaidAttempts = data || [];
  }catch(e){ cloudRecentRaidAttempts = []; }
  if(document.getElementById('onlineRaidFeed')) renderOnlineRaidFeed();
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
function deckCopyLimit(id, defs){
  defs = defs || getCardDefs(); const d = defs[id]; if(!d) return 0;
  return Math.max(0, Math.min(maxCopiesForRarity(((defs[editionRootId(d)] || d).rarity)), maxCopiesForRarity(d.rarity), ownedCopiesOf(id)));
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
function neDeckUsed(id){ return (myDeckCounts[id] | 0) + (id && id === myLeaderId ? 1 : 0); }
function neDeckFull(id, defs){
  defs = defs || getCardDefs(); const d = defs[id]; if(!d || id === HERO_ID) return false;
  if(id === myLeaderId) return true;
  const owned = ownedCopiesOf(id); if(owned !== Infinity && (myDeckCounts[id] | 0) >= owned) return true;
  try{ if(editionCapReached(myDeckCounts, id, defs)) return true; }catch(e){}
  try{ if(deckRankBlockFor(myDeckCounts, id, defs, deckLeaderIds())) return true; }catch(e){}
  return false;
}
function neDeckPoolStackHTML(id, defs){
  const d = defs[id], owned = ownedCopiesOf(id), used = neDeckUsed(id), left = owned === Infinity ? Infinity : Math.max(0, owned - used), full = neDeckFull(id, defs);
  const fan = neFanCopies(id).length > 1 || neFanSkins(id).length > 0;
  const tile = cardTileHTML(d, {magnetic:true, size:'full'  , extraClass: owned ? p3TileCls(id, 'tile') : ''  });
  const st = stackHTML(tile, owned === Infinity ? 3 : owned, owned === Infinity ? '' : `${left}/${owned}`, (full ? 'is-spent ne-full' : '') + (fan ? ' ne-fan-host' : ''), deckLimitChipHTML(id, used));
  return fan ? st.replace('<div class="pool-stack', `<div data-ne-fan="${escapeAttr(id)}" class="pool-stack`) : st;
}
function neFanCopies(id){ if(id === HERO_ID) return []; try{ if(copyModelOn()) copyModelSync(id); }catch(e){} const a = myCardCopies[id] || []; return copyOrder(id).map(i=> a[i]).filter(c=> c && c.uid); }
function neFanHTML(id){
  const defs = getCardDefs(), d = defs[id]; if(!d) return '';
  const copies = neFanCopies(id), inDeck = new Set(deckCopyUidsFor(id, myDeckCounts[id] | 0)), looks = deckLooksFor(id), n = copies.length + neFanSkins(id).length;
  const tilt = k=> n > 1 ? ((k - (n - 1) / 2) * Math.min(7, 36 / n)).toFixed(1) : 0;
  let k = 0;
  const items = copies.map(c=>{ const L = copyLevel(id, c); let td = null; try{ td = copyDefAt(id, L, socketGemOfCopy(id, c)); }catch(e){}
    const show = Object.assign({}, td || d, {id}), cls = [copyFinishClass(d, c), c.shiny ? 'is-shiny' : ''].filter(Boolean).join(' '), on = inDeck.has(c.uid);
    return `<button type="button" class="ne-fan-card ${on ? 'is-in' : ''}" data-ne-copy="${escapeAttr(c.uid)}" style="--tilt:${tilt(k++)}deg; ${c.shiny ? lookStyle(id, 'shiny') : ''}" aria-pressed="${on}" aria-label="${escapeAttr(d.name + ': ' + TX('ui.nf-copy-level', {n: L}) + ', ' + forgeCopyTreatment(c) + (on ? ', ' + TX('ui.ne-fan-in-deck') : ''))}">
      <span class="ne-fan-tile">${cardTileHTML(show, {inPlay:true, extraClass: cls})}</span><span class="ne-fan-lbl"><b>${escapeHtml(TX('ui.nf-copy-level', {n: L}))}</b><small>${escapeHtml(forgeCopyTreatment(c))}</small></span>${on ? '<i class="ne-fan-tick" aria-hidden="true">✓</i>' : ''}</button>`; });
  neFanSkins(id).forEach(s=>{ const key = 'skin:' + s.id, on = (looks[key] | 0) > 0;
    items.push(`<button type="button" class="ne-fan-card is-skin ${on ? 'is-in' : ''}" data-ne-skin="${escapeAttr(key)}" style="--tilt:${tilt(k++)}deg" aria-pressed="${on}" aria-label="${escapeAttr(d.name + ': ' + lookLabel(id, key) + (on ? ', ' + TX('ui.ne-fan-in-deck') : ''))}">
      <span class="ne-fan-tile">${cardTileHTML(d, {inPlay:true, extraClass: lookTileClass(id, key)})}</span><span class="ne-fan-lbl"><b>${escapeHtml(lookLabel(id, key))}</b><small>${escapeHtml(TX('ui.ne-fan-skin'))}</small></span>${on ? '<i class="ne-fan-tick" aria-hidden="true">✓</i>' : ''}</button>`); });
  return `<div class="ne-fan-head"><b>${escapeHtml(d.name)}</b><small>${escapeHtml(TX('ui.ne-fan-help'))}</small></div><div class="ne-fan-row">${items.join('')}</div>`;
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
function neShiftHintHTML(){ return `<button type="button" class="btn small ghost ne-shift-hint ${neShowLimits ? 'is-on' : ''}" id="neShiftHint" aria-pressed="${neShowLimits}" title="${escapeAttr(TX('ui.ne-shift-tip'))}">${REL2_TOUCH ? escapeHtml(TX('ui.editor-show-limits')) : '<kbd>⇧</kbd> ' + escapeHtml(TX('ui.ne-shift-hint'))}</button>`; }
function ui35PoolTileHTML(id, defs){
  const d = defs[id], owned = ownedCopiesOf(id), used = neDeckUsed(id), left = owned === Infinity ? Infinity : Math.max(0, owned - used), full = neDeckFull(id, defs);
  const tip = d.name + (owned === Infinity ? '' : ' \u00b7 ' + TX('ui.ui35-pool-left', {left, owned})) + ' \u00b7 ' + TX('ui.ui35-pool-how');
  return `<button type="button" class="ui35-pool-tile${full ? ' is-spent ne-full' : ''}${(myDeckCounts[id] | 0) > 0 ? ' has-in' : ''}" draggable="true" data-defid="${escapeAttr(id)}" title="${escapeAttr(tip)}" aria-label="${escapeAttr(d.name + (owned === Infinity ? '' : ', ' + TX('ui.ui35-pool-left', {left, owned})))}">${cardChipHTML(d, {noDefid: true})}<b class="ui35-n">\u00d7${left === Infinity ? '\u221e' : left}</b></button>`;
}
function arenaThemeFor(day){ return portentRuleset(dailyPortent(day)); }
function todaysArenaRuleset(d){
  const day = arenaDayNumber(d);
  try{ const forced = localStorage.getItem('bramblewood_arena_ruleset'); const f = ARENA_RULESETS.find(r=> r.id===forced); if(f) return Object.assign({battleMode:'open'}, f); }catch(e){}
  return arenaThemeFor(day);
}
function arenaRuleCardsHTML(rs){
  const rows = arenaAllRows(rs); if(!rows.length) return '<p class="panel-sub">Classic rules today.</p>';
  return rows.map((row, i)=> `<figure class="ar2-rule">${envCardHTML(row, i, row.art || fieldArtKeyOfRow(row, (rs && rs.rules) || {}))}<figcaption><b>${row.icon} ${escapeHtml(row.name)}</b><span>${keywordizeHTML(escapeHtml(row.text))}</span></figcaption></figure>`).join('');
}
function arenaRulesetPillHTML(rs){
  if(!rs) return '';
  return `<div class="arena-rules-pill" title="${escapeAttr(rs.name + ': ' + rs.text)}"><span aria-hidden="true">${rs.icon}</span><b>${escapeHtml(rs.name)}</b><small>${escapeHtml(rs.text)}</small></div>`;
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
function restoreMatchReturnSpot(){
  const s = matchReturnSpot; if(!s) return;
  const apply = ()=>{ if(matchState) return;
    matchReturnSpot = null;
    if(currentTab !== s.tab || playSubTab !== s.sub || (s.map && conquestSelectedMap !== s.map)) return;
    const main = document.querySelector('#view-play .conquest-main'), sub = document.querySelector('#playSubBody');
    if(main && s.mainTop != null){ main.scrollTop = s.mainTop; main.scrollLeft = s.mainLeft || 0; }
    if(sub && s.subTop != null) sub.scrollTop = s.subTop;
    window.scrollTo(0, s.y); };
  setTimeout(()=> requestAnimationFrame(apply), 30);
}
function noteMatchFx(ms, m){
  m = m || (typeof matchState !== 'undefined' ? matchState : null); if(!m) return;
  const until = performance.now() + Math.max(0, ms || 0);
  if(!(m._fxBusyUntil > until)) m._fxBusyUntil = until;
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
async function attemptSummonLeader(preferredLane){
  const m = matchState; if(!m||m.resolving) return;
  if(m.awaitingPass) return;
  recordFightAction(m, {a:'leader', lane: preferredLane||null});
  if(m.mode==='liveRanked'){
    if(m.liveRole==='peer'){
      if(activePlayerId(m)!==m.liveMySeat) return;
      sendLiveIntent({type:'summonLeader', fromSeat:m.liveMySeat, preferredLane});
      return;
    }
    if(!m.liveReplaying && activePlayerId(m)!==m.liveMySeat) return;
  }
  const widgetEl = document.getElementById('leaderWidget');
  if(!m.leaderDefId || m.leaderUid!=null){ denyShake(widgetEl); return; }
  if(m.caged){ denyShake(widgetEl); battleToast(TX('toast.your-leader-is-caged-on-the'), 'warn'); return; }
  const activePid = activePlayerId(m);
  const me = m.players[activePid];
  const openLanes = me.row.center.length===0 ? ['center'] : ['left','right'];
  let lane;
  if(isSlotMatch(m)){
    const legal = m.engine.legalSlots(me);
    if(!legal.length){ denyShake(widgetEl); battleToast(TX('ui.fh1-row-full'), 'warn', 'drop'); return; }
    lane = (preferredLane!=null && preferredLane!=='') ? preferredLane : legal[Math.floor(Math.random()*legal.length)];
  } else if(preferredLane){
    const effectiveLane = me.row.center.length===0 ? 'center' : preferredLane;
    if(!openLanes.includes(effectiveLane)){ denyShake(widgetEl); return; }
    lane = effectiveLane;
  } else {
    lane = openLanes[Math.floor(Math.random()*openLanes.length)];
  }
  const events = [];
  let leaderOrigin = null;
  try{ const ld = window.__bwLastDrop, gc = window.__bwDropCenter || (ld && performance.now() - ld.t < 60 && (ld.x || ld.y) ? ld : null), face = widgetEl && (widgetEl.querySelector('.card-tile') || widgetEl), fr = face && face.getBoundingClientRect();
    if(gc) leaderOrigin = {x:gc.x, y:gc.y, kind:'hand', leader:true, rotate: window.__bwDropTilt != null ? window.__bwDropTilt : undefined, w: window.__bwDropW || (fr && fr.width) || null};
    else if(fr && fr.width) leaderOrigin = {x:fr.left + fr.width/2, y:fr.top + fr.height/2, kind:'hand', leader:true, fromTile:true, w:fr.width}; }catch(e){}
  const ok = m.engine.summonLeader(m.players, m.sideOf, activePid, m.leaderDefId, lane, m.stats, events);
  if(!ok){ denyShake(widgetEl); battleToast(unplayableReason(me, getCardDefs()[m.leaderDefId]), 'warn', 'drop');   return; }
  const playEv = events.find(ev=>ev.type==='play' && ev.leader);
  if(playEv) m.leaderUid = playEv.uid;
  if(playEv && leaderOrigin) pendingEntranceOrigins.set(String(playEv.uid), leaderOrigin);
  SoundKit.play();
  events.forEach(ev=>{ pushLog(ev); renderVfxForEvent(ev); });
  const wrap = document.getElementById('leaderWidgetWrap');
  if(wrap){ wrap.innerHTML = leaderWidgetHTML(m); wireLeaderWidget(); }
  if(m.leaderUid != null){ const lu = m.leaderUid;
    const fromHand = !!leaderOrigin && hasGsap() && !reducedMotion(), at = fromHand ? Math.round(handFlightSec(true)*1000) : Math.round(animMs().strike || 380);
    noteMatchFx(at + LEADER_THRONE_WAIT_MS, m);
    setTimeout(()=> leaderThroneVfx(lu, {defId: m.leaderDefId, fromHand}), at); }
  setTimeout(()=> settleStrayBoardCards(), 1600); setTimeout(()=> settleStrayBoardCards(), 3000);
  await afterPlayerAction(activePid);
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
function updateHpRibbon(side, hp){
  const m = matchState; if(!m) return;
  const el = document.querySelector(`[data-hpribbon="${side}"]`); if(!el) return;
  const hq = m.players[side==='A'?1:2].hq; hp = Math.max(0, hp);
  const pct = hq.maxHp>0 ? Math.max(0, Math.min(100, hp/hq.maxHp*100)) : 0;
  m._ribbonHp = m._ribbonHp || {}; const prevHp = m._ribbonHp[side]; m._ribbonHp[side] = hp;
  const f = el.querySelector('.bf-hp-fill'); if(f) pl2RibbonFill(el, f, side, pct, prevHp != null && hq.maxHp > 0 ? Math.max(0, Math.min(100, prevHp/hq.maxHp*100)) : null);
  const n = el.querySelector('.bf-hp-num'); if(n) pl2RibbonNum(n, side, prevHp, hp, hq.maxHp);
  el.classList.toggle('is-low', pct<=30);
  if(prevHp != null && hp < prevHp){ el.classList.remove('is-hit'); void el.offsetWidth; el.classList.add('is-hit'); }
  if(prevHp != null && hp > prevHp){ el.classList.remove('pl2-mend'); void el.offsetWidth; el.classList.add('pl2-mend'); setTimeout(()=> el.classList.remove('pl2-mend'), 700); }
}
function ribEaseMs(points){ const d = Math.abs(Number(points) || 0); const ms = d >= 10 ? 700 : d >= 5 ? 400 : 250; return (typeof fxLevel === 'function' && fxLevel() === 'low') ? Math.round(ms * 0.6) : ms; }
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
function clearFacing(){
  document.querySelectorAll('.board-card.is-facing-src, .board-card.is-faced').forEach(e=> e.classList.remove('is-facing-src','is-faced'));
  document.querySelectorAll('.bf-hp.is-faced').forEach(e=> e.classList.remove('is-faced'));
  const svg = document.getElementById('facingSvg'); if(svg) svg.innerHTML = '';
}
function stampedeExpected(atk, hp, armor){ return Math.max(0, (Number(atk)||0) - Math.max(0, Number(armor)||0) - Math.max(0, Number(hp)||0)); }
function facingCardBusy(c){
  const t = c.querySelector('.card-tile');
  return c.matches('.landing-impact, .bee-landing, .is-entering, .entering, .ghost-preview') || c.style.position==='absolute'
    || !!(window.gsap && (gsap.isTweening(c) || (t && gsap.isTweening(t))));
}
function autoplayBtnInner(on){ return on ? '⏸<span class="trc-lbl"> Auto-play on</span>' : '🤖<span class="trc-lbl"> Auto-play</span>'; }
function nearestSlotTarget(rowEl, clientX){
  let best = null, bestD = Infinity;
  rowEl.querySelectorAll('.slot-target').forEach(el=>{
    const r = el.getBoundingClientRect(); const d = Math.abs((r.left + r.width/2) - clientX);
    if(d < bestD){ bestD = d; best = el; }
  });
  return best;
}
function boardDropWhy(m, d, onBoard, foeHalf){
  if(onBoard && eqIsHazardDef(d)) return TX('toast.eq-hz-no');
  return onBoard && foeHalf && m.engine.isParasiteDef && m.engine.isParasiteDef(d) ? TX('toast.eq2-para-no') : null;
}
function speedLockedHints(){
  if(adminModeEnabled) return [];
  const have = speedSteps();
  return SPEED_GATES.filter(g=> !have.includes(g.speed) && (typeof mapIsCharted !== 'function' || mapIsCharted(g.map)))
    .map(g=> TX('ui.speed-locked', {speed: g.speed, n: g.map}));
}
function recenterBattlefieldPan(delayMs){
  cancelBattlefieldRecenter();
  battlefieldPanRecenterTimer = setTimeout(()=>{
    battlefieldPanRecenterTimer = null;
    const inner = document.getElementById('battlefieldInner');
    if(!inner || battlefieldPanX===0) { battlefieldPanX = 0; return; }
    battlefieldPanX = 0;
    inner.style.transition = `transform ${layoutSec(.6).toFixed(3)}s cubic-bezier(.22,.85,.34,1)`;
    applyBattlefieldTransform();
    setTimeout(()=>{ if(inner) inner.style.transition = ''; }, Math.round(layoutSec(.6) * 1000) + 50);
  }, delayMs==null ? 550 : delayMs);
}
function rzSaved(){ try{ const k = parseFloat(localStorage.getItem(RZ_SAVE_KEY)); return k >= 0 && k < 0.97 ? k : null; }catch(e){ return null; } }
function rzClamp(g, z, tx, ty){
  z = Math.max(g.lo > 0 ? g.lo : 1, Math.min(g.zmax, z)); const F = g.F, O = g.O;
  const lim = (lo, hi, F0, F1, t, c)=>{ const a = F1 - O[c] - z * (hi - O[c]), b = F0 - O[c] - z * (lo - O[c]); return (hi - lo) * z <= (F1 - F0) ? (a + b) / 2 : Math.max(a, Math.min(b, t)); };
  return {z, tx: lim(g.L, g.R, F.l, F.l + F.w, tx, 'x'), ty: lim(g.T, g.B, F.t, F.t + F.h, ty, 'y')};
}
function rzWrite(m){
  const inner = document.getElementById('battlefieldInner'), bf = document.getElementById('battlefieldEl'), s = m && m._rz; if(!inner || !bf || !s) return;
  if(Math.abs(s.z - 1) > 0.001){ inner.style.scale = String(s.z.toFixed(4)); inner.style.translate = `${s.tx.toFixed(1)}px ${s.ty.toFixed(1)}px`; } else { inner.style.scale = ''; inner.style.translate = ''; }
  bf.classList.toggle('rz-zoomed', s.z > 1.001);
  const b = bf.querySelector(':scope > .rz-btn'); if(b){ const lo = s.lo || 1, inn = s.z > lo + (s.max - lo) / 2; b.classList.toggle('is-in', inn); b.setAttribute('aria-pressed', inn ? 'true' : 'false'); const t = TX(inn ? 'ui.raid2-zoom-out' : 'ui.raid2-zoom-in'); b.title = t; b.setAttribute('aria-label', t); }
}
function rzTo(m, target, ms){
  cancelAnimationFrame(rzTween); const s = m._rz; if(!s) return;
  if(!ms || reducedMotion()){ Object.assign(s, target); rzWrite(m); return; }
  ms = layoutSec(ms / 1000) * 1000;
  s.twUntil = performance.now() + ms + 50;
  const from = {z: s.z, tx: s.tx, ty: s.ty}, t0 = performance.now(), ease = t=> t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const step = now=>{ if(matchState !== m || s.gesture) return; const k = Math.min(1, (now - t0) / ms), e = ease(k);
    s.z = from.z + (target.z - from.z) * e; s.tx = from.tx + (target.tx - from.tx) * e; s.ty = from.ty + (target.ty - from.ty) * e; rzWrite(m);
    if(k < 1) rzTween = requestAnimationFrame(step); };
  rzTween = requestAnimationFrame(step);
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
function rt1Live(c){ const m = matchState; if(!c || !m || !m.players) return null; if(c.ritualBase) return c;
  return [m.players[1], m.players[2]].flatMap(pl=> pl ? [...pl.row.left, ...pl.row.center, ...pl.row.right] : []).find(x=> x && x.uid === c.uid) || null; }
function rt1Corners(n){ const cy = n === 3 ? 50 : 42, rx = 27, ry = 20;
  return Array.from({length: n}, (_, i)=>{ const t = -Math.PI / 2 + i * 2 * Math.PI / Math.max(1, n); return n === 2 ? [50 + (i ? rx : -rx), cy] : [50 + rx * Math.cos(t), cy + ry * Math.sin(t)]; }); }
function rt1RiteMarkup(conds, o){ o = o || {}; const n = conds.length, pts = rt1Corners(n), T = 1000 + 250 * (n - 1), f = v=> v.toFixed(1);
  const shape = n >= 3 ? `<polygon points="${pts.map(p=> f(p[0]) + ',' + f(p[1])).join(' ')}"/>` : n === 2 ? `<line x1="${f(pts[0][0])}" y1="${f(pts[0][1])}" x2="${f(pts[1][0])}" y2="${f(pts[1][1])}"/>` : '';
  const candles = conds.map((q, i)=>{ const le = (o.litEl || [])[i]; return `<i class="rt1-candle${q.met ? ' is-lit' : ''}${q.met && le != null ? ' rt1-catch' : ''}" data-k="${q.k}" style="left:${f(pts[i][0])}%; top:${f(pts[i][1])}%; --i:${i}${q.met && le != null ? `; --rt1-lit-el:${-Math.round(le)}ms` : ''}">${EN20_CANDLE_SVG}<b class="rt1-flame"></b></i>`; }).join('');
  return `<div class="rt1-rite${o.enterEl != null ? ' rt1-enter' : ''}" data-sig="${conds.map(q=> q.met ? 1 : 0).join('')}" style="--rt1-n:${n}; --rt1-t:${T}ms; --rt1-el:${-Math.round(o.enterEl || 0)}ms" aria-hidden="true"><i class="rt1-veil"></i><svg class="rt1-shape" viewBox="0 0 100 100" preserveAspectRatio="none">${shape}</svg>${candles}</div>`; }
function liveEngineCardByUid(uid){ const m = matchState; if(!m || !m.players) return null; for(const pid of [1,2]){ const pl = m.players[pid]; if(!pl || !pl.row) continue; const c = [...pl.row.left, ...pl.row.center, ...pl.row.right].find(x=> x && x.uid === uid); if(c) return c; } return null; }
function fogPeekGet(m, c, d){
  if(!m._fogPeek) m._fogPeek = new Map();
  if(m._fogPeek.has(c.uid)) return m._fogPeek.get(c.uid);
  const eff = {}; Object.keys((d && d.effects) || {}).forEach(k=>{ if(d.effects[k] && PASSIVE_DEFS.some(p=> p.key === k)) eff[k] = d.effects[k]; });
  let roll = null; try{ roll = fogPeekRoll(currentMatchSeed || 1, c.uid, {effects: eff}); }catch(e){}
  m._fogPeek.set(c.uid, roll); return roll;
}
function fogScrubCard(el){
  [...el.classList].forEach(k=>{ if(/^(is-(poisoned|bled|stunned|chained|frozen|asleep|paralyzed|blind|tipsy|confused|shocked|corroded|staggered|bound|invisible|invincible|toxic|petrified|low-hp|desperado)|has-shield)$/.test(k)) el.classList.remove(k); });
}
function ui11ShieldSet(chip, n){ chip.dataset.shield = String(n); const b = chip.querySelector('.shield-n'); if(b) b.textContent = String(n); chip.classList.toggle('is-one', n === 1); chip.title = chip.title.replace(/\d+/, String(n)); }
function vis4ShieldRect(el, cls){ const t = el.querySelector('.card-tile') || el, c = en2Ctr(t), r = en2Layer('', 'vis4-shield-rect ' + (cls || ''));
  gsap.set(r, {x:c.x, y:c.y, xPercent:-50, yPercent:-50, width:c.w, height:c.h, opacity:0, scale:1}); return {r, c}; }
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
function ui30TickOn(){ try{ if(typeof reducedMotion === 'function' && reducedMotion()) return false; return !(typeof fxLevel === 'function' && fxLevel() === 'none'); }catch(e){ return true; } }
function bountyN(e){ e = e || {}; return Math.max(0, Number(e.bounty)||0); }
function myPidInMatch(m){ return m.mode==='pc' ? (m.active||1) : (m.mode==='liveRanked' ? (m.liveMySeat||1) : 1); }
function isEvoluteCardApp(d){ const e = (d && d.effects) || {}; return !!(e.evolute || e.evoluteAlpha || e.evoluteOmega); }
function evoStackHTML(c, defs){
  const st = c && c.evoStack; if(!st || !st.length) return '';
  const nm = id=> (defs[id] || {}).name || id, names = st.map(nm).concat([nm(c.defId)]);
  const tip = TX('ui.evo-stack', {n: names.length, cards: names.join(' → ')});
  return `<span class="evo-stack" aria-hidden="true">${'<i></i>'.repeat(Math.min(3, st.length))}</span><span class="evo-stack-badge" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">×${names.length}</span>`;
}
function leaderMarkHTML(c, d, pid){ if(!boardIsLeader(c)) return '';
  const tip = TX('ui.ui16-vs-leader');
  return `<span class="leader-mark" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">👑</span>`; }
function trSetCrown(uid, on){ const m = matchState, rc = m && m.replayCards && m.replayCards[uid]; if(rc) rc.crowned = !!on;
  const el = boardCardEl(uid); if(!el) return null; el.classList.toggle('is-crowned', !!on);
  const old = el.querySelector(':scope > .crown-badge'); if(!on){ if(old) old.remove(); return el; }
  if(!old){ const d = getCardDefs()[(rc && rc.defId) || el.getAttribute('data-defid')] || {}; el.insertAdjacentHTML('beforeend', trCrownHTML({crowned: true}, d)); }
  return el; }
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
function eng19DrawShown(ev){ const m = matchState; if(!m || !m._eng19HandHold || ev.uid == null || !m._eng19HandHold.has(ev.uid)) return;
  m._eng19HandHold.delete(ev.uid); try{ renderHand(); }catch(e){} }
function saveDangerState(st){ try{ localStorage.setItem(DANGER_STATE_KEY, JSON.stringify(st)); }catch(e){} }
function dangerLevel(){ return dangerState().step; }
function setDangerFrom(v){ try{ localStorage.setItem(DANGER_FROM_KEY, v); localStorage.removeItem(DANGER_STATE_KEY); }catch(e){} }
function rarityStep(r){ const i = DANGER_LADDER.indexOf(r || 'common'); if(i >= 0) return i; const b = RARITY_TIER_BANDS.indexOf(r || 'common'); if(b < 0) return -1; const k = DANGER_LADDER.findIndex(x=> RARITY_TIER_BANDS.indexOf(x) >= b); return k < 0 ? -1 : (RARITY_TIER_BANDS.indexOf(DANGER_LADDER[k]) === b ? k : k - 1); }
function maybeDangerWarn(defId){
  if(dangerFrom() === 'off') return; const defs = getCardDefs(); const d = defs[defId]; if(!d || d.token) return;
  const base = d.derivedFrom || defId; if(beatenCards().has(base)) return;
  const m = matchState, node = m && m.conquestNode ? ((findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node || null) : null;
  const named = !!(node && (node.dangerCards||[]).includes(base));
  const st = dangerState(), step = rarityStep(d.rarity);
  if(!named){ if(step < 0 || step < st.step) return; if(step === st.step){ st.used += 1; if(st.used >= dangerQuota(st.step)){ st.step = Math.min(DANGER_LADDER.length - 1, st.step + 1); st.used = 0; } saveDangerState(st); } }
  const bf = document.getElementById('battlefieldEl'); if(!bf) return;
  const rl = (RARITY_DEFS.find(r=> r.key === d.rarity) || {}).label || d.rarity;
  vis5DangerPlate(bf, d.name, rl);
}
function en20StatusFx(ev, el, rc){ try{
  const k = ev.kind; if(!/^en20|^crosswind$/.test(k || '')) return;
  if(k === 'en20Soak'){ if(rc) rc.water = ev.total; if(el && fix9WetShown()) floatText(el, '💧', 'buff'); }
  else if(k === 'en20Dry'){ if(rc) rc.water = ev.total; if(el && fix9WetShown()) floatText(el, '−💧', 'debuff'); }
  else if(k === 'en20Ignite'){ if(rc) rc.burn = ev.total; if(el) floatText(el, '🔥 ' + TX('ui.eng20-float-burn'), 'debuff'); }
  else if(k === 'en20Douse'){ if(rc) rc.burn = 0; if(el) floatText(el, '💧 ' + TX('ui.eng20-float-douse'), 'heal'); }
  else if(k === 'en20Thaw'){ if(rc){ rc.frozen = 0; rc.permafrost = 0; } if(el) floatText(el, '🔥 ' + TX('ui.rules2-float-thaw'), 'buff'); }
  else if(k === 'en20Roll'){ if(rc) rc.wait = (rc.wait||0) + (ev.amount||1); if(el){ floatText(el, '🤸 ' + TX('ui.eng20-float-roll'), 'quick'); try{ if(hasGsap() && !reducedMotion() && fxAtLeast('low')) gsap.fromTo(el, {rotation:0}, {rotation:360, duration:.6, ease:'power2.inOut', clearProps:'rotation'}); }catch(e){} } }
  else if(k === 'en20Glean'){ (ev.from || []).forEach(f=>{ const r = matchState && matchState.replayCards && matchState.replayCards[f.uid]; if(r) r.sk2Berries = 0; const fe = boardCardEl(f.uid); if(fe) floatText(fe, '🫐−' + f.n, 'debuff'); }); if(el) floatText(el, '🫐→💠' + ev.amount, 'buff'); }
  else if(k === 'en20LumberFeast'){ if(rc){ rc.atk = (rc.atk||0) + ev.amount; rc.hp = (rc.hp||0) + ev.amount; rc.maxHp = (rc.maxHp||0) + ev.amount; } if(el) floatText(el, `🪵−${ev.amount} +${ev.amount}/+${ev.amount}`, 'buff'); try{ updateCardAtkDisplay(ev.targetUid); updateCardHpDisplay(ev.targetUid); }catch(e){} }
  else if(k === 'crosswind'){ if(el) floatText(el, '🌬️ +0/' + ev.amount, 'buff'); }
  updateCardStatusDisplay(ev.targetUid);
}catch(e){} }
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
function hidePitchBadge(){
  const z = document.getElementById('dropDiscard'); if(!z) return;
  z.classList.remove('pitch-ready', 'pitch-spent'); z.querySelectorAll('.pitch-badge').forEach(b=> b.remove());
}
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
async function discardCardByUid(uid, at){
  const m = matchState; if(!m||m.resolving) return;
  if(!pitchAllowedIn(m)) return;
  if(m.mode==='tutorial' && coachOpen && coachOpen.tip && coachOpen.tip.id==='g-play'){ denyShake(document.querySelector(`.card-tile[data-handuid="${uid}"]`) || document.getElementById('dropDiscard')); try{ const b = coachOpen.el; b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge'); }catch(e){} return; }
  if(m.awaitingPass) return;
  if(m._committing || m._upkeep || m._alliesOpening){ denyShake(document.querySelector(`.card-tile[data-handuid="${uid}"]`) || document.getElementById('dropDiscard')); return; }
  if(m.coop){ gdClaim({kind:'pitch', uid}); return; }
  recordFightAction(m, {a:'discard', uid});
  if(m.mode==='liveRanked'){
    if(m.liveRole==='peer'){
      if(activePlayerId(m)!==m.liveMySeat) return;
      sendLiveIntent({type:'discardCard', fromSeat:m.liveMySeat, uid});
      return;
    }
    if(!m.liveReplaying && activePlayerId(m)!==m.liveMySeat) return;
  }
  const activePid = activePlayerId(m);
  const me = m.players[activePid];
  const idx = me.hand.findIndex(h=>h.uid===uid);
  if(idx===-1) return;
  if(me.discardUsedThisTurn){
    denyShake(document.querySelector(`.card-tile[data-handuid="${uid}"]`) || document.getElementById('dropDiscard'));
    if(activePid === viewerHandPid(m) && m.pitchNagRound !== m.round){ m.pitchNagRound = m.round; try{ playDialogue(loadFactionChoice() === 'hummingbirds' ? 'pitch_spent_h' : 'pitch_spent_o'); }catch(e){} }
    return;
  }
  const dc = me.hand[idx];
  const dcDef = getCardDefs()[dc.defId];
  const pitchTile = document.querySelector(`#handStrip .card-tile[data-handuid="${CSS.escape(String(uid))}"]`);
  const pitchEv = [];
  let pr = null; try{ if(m.engine && m.engine.pitchCard) pr = m.engine.pitchCard(m.players, m.sideOf, activePid, dc, m.stats, pitchEv); }catch(e){ console.warn('pitchCard', e); }
  if(!pr){
    if(me.hand[idx] === dc) me.hand.splice(idx, 1); me.graveyard.push({defId:dc.defId});
    const y0 = pitchYieldOf(dc.defId); me[(PITCH_RESOURCE_META[y0.resource] || PITCH_RESOURCE_META.lumber).field] = (me[(PITCH_RESOURCE_META[y0.resource] || PITCH_RESOURCE_META.lumber).field]||0) + y0.amount;
    if(me.perks && me.perks.secondPitch) me.perks.secondPitch = false; else me.discardUsedThisTurn = true;
    pr = {resource:y0.resource, amount:y0.amount, darkPoints:0, discardGains:[], rebuild:[]}; }
  const yieldInfo = {resource:pr.resource, amount:pr.amount};
  const meta = PITCH_RESOURCE_META[yieldInfo.resource] || PITCH_RESOURCE_META.lumber;
  const darkPointBonus = pr.darkPoints || 0;
  const onDiscardGains = (pr.discardGains || []).map(g=>{ const gm = PITCH_RESOURCE_META[g.resource] || PITCH_RESOURCE_META.lumber; return {amount:g.amount, glyph:gm.glyph, pillId:gm.pillId}; });
  const onDiscardRebuild = pr.rebuild || [];
  if(m.selectedUid===uid) m.selectedUid = null;
  fightSafe(()=>{
  SoundKit.gold();
  const discardZoneEl = document.getElementById('dropDiscard');
  const gainChips = [];
  if(yieldInfo.amount>0) gainChips.push({amount:yieldInfo.amount, glyph:meta.glyph, pillId:meta.pillId});
  if(darkPointBonus>0) gainChips.push({amount:darkPointBonus, glyph:PITCH_RESOURCE_META.devilry.glyph, pillId:PITCH_RESOURCE_META.devilry.pillId});
  if(onDiscardGains.length) gainChips.push(...onDiscardGains);
  const darkEv = darkPointBonus > 0 ? {type:'devilry', side:m.sideOf(activePid), defId:dc.defId, amount:darkPointBonus, pitch:true} : null;
  m._fx1206Pitch = darkEv;
  if(activePid === viewerHandPid(m) && pitchTile) ui16PitchToGrave(m, pitchTile, {defId: dc.defId, gains: gainChips, at});
  else { if(gainChips.length) resourceGainVfx(discardZoneEl ? discardZoneEl.getBoundingClientRect() : null, gainChips);
  if(gainChips.length) pitchCallout(gainChips, dcDef); if(darkEv){ m._fx1206Pitch = null; fx1206Vfx(darkEv); } }
  pushLog({type:'discard', side:m.sideOf(activePid), defId:dc.defId, resource:yieldInfo.resource, amount:yieldInfo.amount});
  if(darkEv) pushLog(darkEv);
  pitchEv.forEach(ev=>{ try{ pushLog(ev); renderVfxForEvent(ev); }catch(e){} });
  onDiscardRebuild.forEach(ev=>{ try{ pushLog(ev); renderVfxForEvent(ev); }catch(e){} });
  }, 'pitch presentation');
  const handEmpty = me.hand.length===0 && !(activePid === viewerHandPid(m) && leaderSummonableNow(m, me));
  if(handEmpty){
    await afterPlayerAction(activePid);
  } else {
    fightSafe(renderHand, 'renderHand'); fightSafe(renderBoard, 'renderBoard'); fightSafe(updateControlsDisabled); fightSafe(renderHUD, 'renderHUD');
    if(m.mode==='liveRanked') broadcastLiveState();
    if(m.mode!=='sandbox') maybeAutoSkip();
  }
}
function autoSNodes(){ try{ return new Set(JSON.parse(localStorage.getItem(AUTO_S_KEY) || '[]')); }catch(e){ return new Set(); } }
function autoplayLeaderOn(m, me){
  if(!m || !me || !m.leaderDefId || m.leaderUid != null || m.caged || me.reserveLeaders) return null;
  return dealPlayerLeader(me, m.leaderDefId, getCardDefs()) ? m.leaderDefId : null;
}
function ui16PitchToGrave(m, tile, ev){
  const grave = document.getElementById('dropDiscard');
  const meta = PITCH_RESOURCE_META[ev.resource] || PITCH_RESOURCE_META.lumber, amt = Math.max(0, Number(ev.amount) || 0);
  const gains = ev.gains || (amt > 0 ? [{amount: amt, glyph: meta.glyph, pillId: meta.pillId}] : []);
  const pile = ()=>{ const z = document.getElementById('dropDiscard'); return z && z.isConnected ? z : grave; };
  const land = ()=>{ if(matchState !== m) return; const gz = pile();
    try{ if(gz){ gz.classList.remove('ui16-grave-bump'); void gz.offsetWidth; gz.classList.add('ui16-grave-bump'); setTimeout(()=> gz.classList.remove('ui16-grave-bump'), 520); } }catch(e){}
    try{ if(gains.length){ resourceGainVfx(gz ? gz.getBoundingClientRect() : null, gains); pitchCallout(gains, getCardDefs()[ev.defId]); } else if(!ev.gains) SoundKit.gold(); }catch(e){}
    try{ const d = m._fx1206Pitch; if(d && d.defId === ev.defId){ m._fx1206Pitch = null; fx1206Vfx(d); } }catch(e){} };
  const lvl = (typeof fxLevel === 'function') ? fxLevel() : 'high';
  if(!grave || !document.body.animate || reducedMotion() || lvl === 'none'){ land(); return; }
  const g0 = grave.getBoundingClientRect(); if(!(g0.width > 0)){ land(); return; }
  let r = tile ? tile.getBoundingClientRect() : null; if(!r || !(r.width > 0)) r = {left: g0.left, top: g0.bottom + 10, width: g0.width * .8, height: g0.width};
  if(ev.at && ev.at.x > 0 && ev.at.y > 0) r = {left: ev.at.x - r.width/2, top: ev.at.y - r.height/2, width: r.width, height: r.height};
  const p = tile ? tile.cloneNode(true) : document.createElement('div');
  if(!tile) p.innerHTML = cardTileHTML(getCardDefs()[ev.defId] || {name: ev.defId}, {inPlay: true});
  p.removeAttribute && p.removeAttribute('id'); p.querySelectorAll('[id]').forEach(n=> n.removeAttribute('id'));
  p.classList.add('ui16-pitch-fly'); p.classList.remove('holo-active', 'holo-tilt', 'selected', 'is-selected'); p.setAttribute('aria-hidden', 'true');
  [['position', 'fixed'], ['left', r.left + 'px'], ['top', r.top + 'px'], ['width', r.width + 'px'], ['height', r.height + 'px'], ['margin', '0'], ['box-sizing', 'border-box'], ['pointer-events', 'none'], ['z-index', '1300'], ['transition', 'none'], ['transform-origin', '50% 50%']]
    .forEach(([k, v])=> p.style.setProperty(k, v, 'important'));
  document.body.appendChild(p);
  if(tile) tile.style.visibility = 'hidden';
  const k = 1 / Math.max(.25, Number(m.speedMult) || 1), T = Math.round(UI16_PITCH_MS * k * (lvl === 'low' ? .7 : 1));
  try{ noteMatchFx(T + 50); }catch(e){}
  const fly = ()=>{ const gz = pile(), gr = gz && gz.getBoundingClientRect(), g = gr && gr.width > 0 ? gr : g0;
  const dx = (g.left + g.width/2) - (r.left + r.width/2), dy = (g.top + g.height/2) - (r.top + r.height/2), s1 = Math.max(.25, Math.min(1, (g.width * .78) / r.width));
  const lift = Math.min(90, Math.abs(dx) * .18 + 30);
  const a = p.animate([
    {transform: 'translate(0,0) rotate(0deg) scale(1)', opacity: 1, filter: 'brightness(1)'},
    {transform: `translate(${dx*.5}px, ${dy*.5 - lift}px) rotate(${dx > 0 ? 10 : -10}deg) scale(${(1 + s1)/2})`, opacity: 1, filter: 'brightness(1.05)', offset: .45},
    {transform: `translate(${dx}px, ${dy}px) rotate(${dx > 0 ? 4 : -4}deg) scale(${s1})`, opacity: 1, filter: 'brightness(1.25)', offset: .78},
    {transform: `translate(${dx}px, ${dy + g.height*.18}px) rotate(0deg) scale(${s1*.82})`, opacity: 0, filter: 'brightness(.7)'},
  ], {duration: T, easing: 'cubic-bezier(.35,.0,.25,1)', fill: 'both'});
  let done = false, landed = false; const fin = ()=>{ if(done) return; done = true; p.remove(); }, landOnce = ()=>{ if(landed) return; landed = true; land(); };
  try{ a.ready.then(()=> setTimeout(landOnce, Math.round(T * .78)), landOnce); }catch(e){ setTimeout(landOnce, Math.round(T * .78)); }
  setTimeout(landOnce, T + 1500);
  a.onfinish = ()=>{ landOnce(); fin(); }; setTimeout(fin, T + 2000); };
  if(typeof requestAnimationFrame === 'function') requestAnimationFrame(fly); else setTimeout(fly, 0);
}
function dbgLoad(){ try{ const a = JSON.parse(localStorage.getItem(DBGJ_KEY) || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } }
function dbgStart(m){
  const game = matchUidOf(m); if(dbgCur && dbgCur.game === game) return;
  const old = dbgLoad().find(g=> g && g.game === game);
  if(old){ dbgCur = old; dbgCur.log.push([Date.now() - old.t0, 'resume', m.round || 0, '', {seed: currentMatchSeed}]); return; }
  const mine = dbgSideCards(m.players[1]), defs = {}; Object.keys(mine).forEach(id=>{ if(/[~@]/.test(id) && matchDefsOverlay[id]) defs[id] = Object.assign({}, matchDefsOverlay[id], {art: undefined}); });
  let castle = null; try{ castle = myCastleDef(); }catch(e){}
  dbgCur = {v: 1, game, at: new Date().toISOString(), t0: Date.now(), build: BUILD_ID, mode: m.mode, node: m.conquestNode ? m.conquestNode.mapId + ':' + m.conquestNode.nodeId : null,
    seed: currentMatchSeed, bm: m.battleMode || null, leader: m.leaderDefId || null, castle, sides: {1: mine, 2: dbgSideCards(m.players[2])}, defs, log: []};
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
function hqFillEndX(rib, bar){
  const fill = rib && rib.querySelector('.bf-hp-fill');
  let pct = fill ? parseFloat(fill.style.width) : NaN;
  if(!Number.isFinite(pct) && fill && fill.getClientRects().length) pct = fill.getBoundingClientRect().width / Math.max(1, bar.width) * 100;
  if(!Number.isFinite(pct)) return bar.left + bar.width/2;
  pct = Math.max(0, Math.min(100, pct)) / 100;
  let fromRight = false;
  try{ if(fill && fill.getClientRects().length){ const fr = fill.getBoundingClientRect(); fromRight = fr.width > 1 && Math.abs(fr.right - bar.right) < 1.5 && Math.abs(fr.left - bar.left) > 1.5; } }catch(e){}
  return fromRight ? bar.right - bar.width*pct : bar.left + bar.width*pct;
}
function ui31FrostSync(el, now){
  const was = el.classList.contains('is-frozen') && !el.classList.contains('frost-thaw');
  if(now === was) return;
  const quiet = ui27Away() || (typeof fxLevel === 'function' && fxLevel() === 'none');
  clearTimeout(el._ui31FrostT); el.classList.remove('frost-in', 'frost-thaw', 'frost-refresh');
  if(now){ el.classList.add('is-frozen'); if(!quiet){ void el.offsetWidth; el.classList.add('frost-in'); el._ui31FrostT = setTimeout(()=> el.classList.remove('frost-in'), 950); } return; }
  if(quiet){ el.classList.remove('is-frozen'); return; }
  void el.offsetWidth; el.classList.add('frost-thaw');
  el._ui31FrostT = setTimeout(()=>{ el.classList.remove('frost-thaw', 'is-frozen'); }, 950);
}
function liveSwarmBonus(c){ try{ const m = matchState; if(!(m && m.engine && c)) return 0;
  if(m.replayRows && m.replayCards && m.engine.swarmBonusFromAllies){ const u = c.uid, rc0 = m.replayCards[u], defId = c.defId || (rc0 && rc0.defId);
    for(const pid of [1,2]){ const rr = m.replayRows[pid]; if(!rr) continue; const uids = [...(rr.left||[]), ...(rr.center||[]), ...(rr.right||[])];
      if(!uids.some(x=> String(x) === String(u))) continue;
      const allies = uids.filter(x=> String(x) !== String(u)).map(x=>{ const rc = m.replayCards[x] || currentCardByUid(x); return rc && rc.hp > 0 ? {uid:x, defId: rc.defId, cageOf: rc.cageOf} : null; }).filter(a=> a && a.defId);
      return defId ? m.engine.swarmBonusFromAllies({uid:u, defId, hp:1}, allies) : 0; } }
  return m.engine.swarmBonusOf ? m.engine.swarmBonusOf(m.players, c) : 0; }catch(e){ return 0; } }
function atkLabelHTML(eff, base, d){ return `<i class="sg">${atkGlyphOf(d)}</i>${amendNum(eff, base)}`; }
function isFireDef(d){ return !!(d && !isMagicDef(d) && (d.dmgType === 'heat' || d.dmgType === 'fire')); }
function eng21InspNumFx(uid, kind){
  try{ if(typeof fxAtLeast === 'function' && !fxAtLeast('low')) return; const el = boardCardEl(uid), a = el && el.querySelector('.stats .atk'); if(!a) return;
    if(!document.getElementById('eng21InspCss')){ const st = document.createElement('style'); st.id = 'eng21InspCss'; st.textContent = ENG21_INSP_CSS; (document.head || document.documentElement).appendChild(st); }
    const cls = reducedMotion() ? 'eng21-insp-still' : kind === 'spend' ? 'eng21-insp-spend' : 'eng21-insp-gain';
    a.classList.remove('eng21-insp-gain', 'eng21-insp-spend', 'eng21-insp-still'); void a.offsetWidth; a.classList.add(cls);
    setTimeout(()=>{ try{ a.classList.remove(cls); }catch(e){} }, cls === 'eng21-insp-still' ? 700 : 800);
  }catch(e){}
}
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
function fxShown(e){ try{ Object.defineProperty(e, 'offsetParent', {value: document.body, configurable: true}); }catch(err){} return e; }
function biomePuff(el){
  let glyphs = null;
  try{ const m = matchState, mid = m && m.conquestNode && m.conquestNode.mapId; const k = mid && typeof ShaderM !== 'undefined' && ShaderM.MAP_KIND ? ShaderM.MAP_KIND[mid] : null; if(k != null) glyphs = BIOME_PUFF[k]; }catch(e){}
  if(!glyphs && matchState && fieldEffectOf(matchState)==='frozen') glyphs = BIOME_PUFF[5];
  leafPuff(el, glyphs);
}
function vis5LeaderSlam(def, enemy, host){
  try{
    const bf = host || document.querySelector('.battlefield'); if(!bf) return;
    document.querySelectorAll('.leader-callout, .vis5-lead').forEach(x=> x.remove());
    const q = bf.getBoundingClientRect(), full = fxAtLeast('med') && !reducedMotion(), none = !fxAtLeast('low');
    const w = document.createElement('div'); w.className = 'vis5-lead' + (enemy ? ' is-enemy' : ' is-mine') + (full ? '' : ' is-calm') + (none ? ' is-bare' : ''); w.setAttribute('aria-hidden', 'true');
    w.style.left = q.left + 'px'; w.style.width = q.width + 'px'; w.style.top = (enemy ? q.top + q.height * 0.27 : q.bottom - q.height * 0.27) + 'px'; w.style.setProperty('--lead-ms', LEADER_CALLOUT_MS + 'ms');
    w.innerHTML = `<i class="vis5-lead-shock"></i>`;
    const b = document.createElement('div'); b.className = 'enemy-leader-banner leader-callout sr-only' + (enemy ? '' : ' is-mine'); b.setAttribute('role', 'status'); b.setAttribute('aria-hidden', 'false');
    b.textContent = `👑 ${def.name || (enemy ? 'Their leader' : 'Your leader')} joins the fight!`; b.style.animationDuration = LEADER_CALLOUT_MS + 'ms'; w.appendChild(b); document.body.appendChild(w); setTimeout(()=> w.remove(), LEADER_CALLOUT_MS);
    if(full) setTimeout(()=>{ try{ battlefieldShake(enemy ? 0.4 : 0.32); }catch(e){} }, Math.round(LEADER_CALLOUT_MS * 0.17));
  }catch(e){}
}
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
function pixelShatterVfx(el, ms){
  if(!fxAtLeast('med')) return false;
  if(!el || !hasGsap() || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return false;
  const t = el.querySelector('.card-tile'); if(!t) return false;
  const r = t.getBoundingClientRect(); if(!r.width) return false;
  const COLS = 4, ROWS = 5, w = r.width/COLS, h = r.height/ROWS;
  const img = t.querySelector('.ico img'), cs = getComputedStyle(t);
  const ca = (cs.getPropertyValue('--rarity-a') || '#8a7a5a').trim(), cb = (cs.getPropertyValue('--rarity-b') || '#4a3f2c').trim();
  const frag = document.createDocumentFragment(), bits = [];
  for(let row = 0; row < ROWS; row++) for(let col = 0; col < COLS; col++){
    const bit = document.createElement('div'); bit.className = 'shatter-bit'; bit.setAttribute('aria-hidden','true');
    const bg = img && img.src ? `url("${img.src}") ${(-col*w).toFixed(1)}px ${(-row*h).toFixed(1)}px / ${r.width.toFixed(1)}px ${r.height.toFixed(1)}px no-repeat, ${ca}`
      : `linear-gradient(160deg, ${ca}, ${cb}) ${(-col*w).toFixed(1)}px ${(-row*h).toFixed(1)}px / ${r.width.toFixed(1)}px ${r.height.toFixed(1)}px`;
    bit.style.cssText = `left:${r.left + col*w}px; top:${r.top + row*h}px; width:${Math.ceil(w)}px; height:${Math.ceil(h)}px; background:${bg};`;
    frag.appendChild(bit); bits.push([bit, row, col]);
  }
  document.body.appendChild(frag);
  for(const [bit, row, col] of bits){
    const dx = (col - (COLS-1)/2) * (18 + Math.random()*26), dy = (row - (ROWS-1)/2) * (10 + Math.random()*16) + 30;
    gsap.to(bit, {x:dx, y:dy, rotation:(Math.random()*2 - 1)*60, scale:.5, opacity:0, duration:(ms/1000)*(0.7 + Math.random()*0.4), delay:Math.random()*0.08, ease:'power2.out', onComplete:()=> bit.remove()});
  }
  gsap.set(el, {opacity:0});
  return true;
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
function glideFromRect(el, from){
  if(!el || !from || !el.isConnected || !hasGsap()) return;
  const to = el.getBoundingClientRect();
  let dx = (from.left + from.width/2) - (to.left + to.width/2), dy = (from.top + from.height/2) - (to.top + to.height/2);
  if(Math.abs(dx) < 3 && Math.abs(dy) < 3) return;
  const sc = (el.closest && el.closest('#battlefieldInner') && typeof battlefieldScale === 'number' && battlefieldScale > 0) ? bfEffScale() : 1;
  dx /= sc; dy /= sc;
  gsap.fromTo(el, {x:dx, y:dy}, {x:0, y:0, duration: layoutSec(sharpBoard() ? Math.min(.2, .08 + Math.hypot(dx, dy)/3200) : Math.min(.32, .12 + Math.hypot(dx, dy)/2200))  , ease: sharpBoard() ? 'power3.out' : 'power2.out', clearProps:'x,y'});
}
function settleStrayBoardCards(waited){
  try{ window.snapGuardWake && window.snapGuardWake(); }catch(e){}
  const m = matchState, alive = new Set();
  if(m && m.players) [1,2].forEach(pid=> ['left','center','right'].forEach(sd=> (m.players[pid].row[sd]||[]).forEach(c=> alive.add(String(c.uid)))));
  document.querySelectorAll('.board-card.burning, .board-card.bleeding, .board-card.falling').forEach(el=>{
    if(!alive.has(String(el.dataset.uid))) return;
    el.classList.remove('burning', 'bleeding', 'bleed-bleed', 'bleed-poison', 'bleed-cold'); el.querySelectorAll(':scope > .burn-glow, :scope > .bleed-wash').forEach(g=> g.remove());
    el.classList.remove('falling'); const ft = el.querySelector('.card-tile');
    if(hasGsap()){ gsap.set(el, {clearProps:'scale,y,opacity'}); if(ft) gsap.set(ft, {clearProps:'transform,filter,opacity'}); }
  });
  let deferred = false;
  const rowBusy = row=> hasGsap() && [...row.children].some(c=> c.style.position==='absolute' && (gsap.isTweening(c) || c.classList.contains('is-entering')));
  document.querySelectorAll('#rowMine .board-card, #rowEnemy .board-card').forEach(el=>{
    if(hasGsap() && gsap.isTweening(el)) return;
    if(flippingEls.get(String(el.getAttribute('data-uid'))) === el){ if((waited||0) < 72) deferred = true; return; }
    if(el.parentNode && rowBusy(el.parentNode) && (waited||0) < 72){ deferred = true; return; }
    const pinned = el.style.position==='absolute' || el.style.left || el.style.top;
    const tf = el.style.transform;
    if(pinned || (tf && tf!=='none' && !/^translate\(0(px)?, 0(px)?\)$/.test(tf))){
      if(hasGsap()){ const before = el.getBoundingClientRect(); gsap.set(el, {clearProps:'position,left,top,width,height,transform,x,y,rotation,scale'}); glideFromRect(el, before); }
      else { el.style.position=''; el.style.left=''; el.style.top=''; el.style.width=''; el.style.height=''; el.style.transform=''; }
    }
  });
  document.querySelectorAll('#rowMine .board-card .card-tile, #rowEnemy .board-card .card-tile').forEach(t=>{
    if(hasGsap() && gsap.isTweening(t)) return; const st = t.style;
    if((st.transform && st.transform !== 'none') || st.scale || st.translate) { if(hasGsap()) gsap.set(t, {clearProps:'transform,scale,translate,x,y,scaleX,scaleY'}); else { st.transform = ''; st.scale = ''; st.translate = ''; } }
  });
  if(deferred) requestAnimationFrame(()=> settleStrayBoardCards((waited||0) + 1));
}
function skyStepFamily(t){ return (t === 'dawn' || t === 'day' || t === 'dusk') ? 'day' : t === 'night' ? 'night' : null; }
function skyStepApply(sky, cls, elapsed){
  const d = SKY_STEP_MS + 'ms steps(24)';
  sky.style.transition = `background-color ${d}, box-shadow ${d}`; sky.style.transitionDelay = elapsed > 0 ? `-${Math.round(elapsed)}ms` : '0ms';
  sky.className = cls;
  setTimeout(()=>{ if(sky.className === cls){ sky.style.transition = ''; sky.style.transitionDelay = ''; } if(skyStepEase && skyStepEase.to === cls && performance.now() - skyStepEase.t0 >= SKY_STEP_MS) skyStepEase = null; }, Math.max(0, SKY_STEP_MS - (elapsed||0)) + 120);
}
function phaseTipLines(phase, m){
  if(phase === 'night') return [skillHiddenNow('nocturnal') ? 'Night falls over the field.' : 'Nocturnal units get stronger at night.'];
  if(phase === 'twilight') return [skillHiddenNow('nocturnal') || skillHiddenNow('diurnal') ? 'Neither day nor night.' : 'Nocturnal and Diurnal units are both strong.'];
  if(phase === 'dawn') return ['Both sides draw a card.'];
  return [skillHiddenNow('diurnal') ? 'The sun is up.' : 'Diurnal units get stronger in the Day.'];
}
function syncWindBadges(){
  try{ const bf = document.getElementById('battlefieldEl'); if(!bf) return; const defs = getCardDefs();
    bf.querySelectorAll('.board-card[data-uid][data-defid]').forEach(el=>{ const e0 = (defs[el.dataset.defid] || {}).effects || {}; if(!e0.flying) return;
      const u = el.dataset.uid, e = quickLiveFx(e0, currentCardByUidSafe(/^\d+$/.test(u) ? +u : u));
      const wing = el.querySelector('.badges .ab-wing'); if(!wing) return;
      const pid = el.closest('#rowMine, [data-respid="1"]') ? 1 : el.closest('#rowEnemy, [data-respid="2"]') ? 2 : null, lw = liveWindState(pid);
      const slot = wing.closest('.abadge, .bc-item'); if(!slot) return;
      const nx = slot.nextElementSibling; if(nx && nx.classList.contains('abadge') && nx.querySelector(':scope > .ab-quick')) nx.remove();
      const pips = flyerWindPips(e, lw);
      if(slot.classList.contains('bc-item')){ slot.innerHTML = pips.join(''); return; }
      slot.innerHTML = pips[0] || '';
      if(pips[1]) slot.insertAdjacentHTML('afterend', `<span class="abadge">${pips[1]}</span>`); });
  }catch(err){}
}
function liveTideState(e){
  const s = liveTideState0(e); if(!s) return s;
  try{ if(tideEvadeLive(matchState) && !/Evasive/.test(s.bonus || '')) return Object.assign({}, s, {bonus: (s.bonus ? s.bonus + ', ' : '') + 'Evasive vs non-Tide (test)'}); }catch(err){}
  return s;
}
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
function frostLevelOf(m){
  try{ const node = m && m.conquestNode && findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId).node; const w = Number(node && node.rules && node.rules.frostWait) || 1; return Math.max(1, Math.min(3, w)); }catch(e){ return 1; }
}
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
function animateOverdraw(ev){
  const mine = ev.side==='A';
  const from = document.getElementById(mine ? 'deckWidgetBottom' : 'deckWidgetTop');
  if(!from) return;
  const to = mine ? document.getElementById('dropDiscard') : null;
  const fr = from.getBoundingClientRect();
  if(mine && matchState && to){ ui16PitchToGrave(matchState, null, {defId: ev.defId, gains: [{amount: ev.lumber||1, glyph: PITCH_RESOURCE_META.lumber.glyph, pillId: PITCH_RESOURCE_META.lumber.pillId}], at: {x: fr.left + fr.width/2, y: fr.top + fr.height/2}}); return; }
  const card = document.createElement('div');
  card.className = 'overdraw-fly ' + cardBackClass(ev.defId, mine ? 1 : 2);
  card.innerHTML = '<span>🌰</span>';
  Object.assign(card.style, {left:(fr.left + fr.width/2 - 28)+'px', top:(fr.top + fr.height/2 - 38)+'px'});
  document.body.appendChild(card);
  let dx, dy;
  if(to){ const tr = to.getBoundingClientRect(); dx = (tr.left + tr.width/2) - (fr.left + fr.width/2); dy = (tr.top + tr.height/2) - (fr.top + fr.height/2); }
  else { dx = 60; dy = -40; }
  const pop = ()=>{
    const r = card.getBoundingClientRect();
    const t = document.createElement('div');
    t.className = 'overdraw-gain'; t.textContent = `+${ev.lumber||1} 🪵`;
    Object.assign(t.style, {left:(r.left + r.width/2)+'px', top:(r.top)+'px'});
    document.body.appendChild(t);
    setTimeout(()=> t.remove(), 1200);
    card.remove();
  };
  if(hasGsap()){
    gsap.timeline({onComplete:pop})
      .fromTo(card, {scale:.6, opacity:0, rotation:0}, {scale:1, opacity:1, duration:.15})
      .to(card, {x:dx, y:dy, rotation:mine?-200:160, duration:.7, ease:'power2.inOut'})
      .to(card, {opacity:0, scale:.5, duration:.15});
  } else {
    card.style.transition = 'transform .7s ease-in-out, opacity .2s .6s';
    requestAnimationFrame(()=>{ card.style.transform = `translate(${dx}px,${dy}px) rotate(-200deg)`; card.style.opacity = '0'; });
    setTimeout(pop, 800);
  }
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
function avatarTitleLabel(av){ return (AVATAR_TITLES.find(t=>t.id===av.title) || AVATAR_TITLES[0]).label; }
function ui16LookName(kind, id){ return TX('ui.ui16-' + kind + '-' + ui16LookOf(kind, id).id); }
function ui16LookPickerHTML(av){
  const row = kind=> `<div class="inv-label">${escapeHtml(TX('ui.ui16-label-' + kind))}</div>
    <div class="ui16-picks" data-ui16-kind="${kind}">${UI16_LOOKS[kind].map(o=>{ const open = ui16LookUnlocked(o), on = ui16LookOf(kind, av[kind]).id === o.id;
      const swatch = kind === 'bg' || kind === 'border' || kind === 'font' ? `<i class="ui16-sw is-${kind}" data-ui16-${kind}="${o.id}" aria-hidden="true">${kind === 'font' ? 'Aa' : ''}</i>` : '';
      return `<button type="button" class="ui16-pick${on ? ' is-on' : ''}" data-ui16-pick="${kind}:${o.id}" ${open ? '' : 'disabled'} aria-pressed="${on}" title="${escapeAttr(open ? ui16LookName(kind, o.id) : '🔒 ' + ui16LookHint(o))}">${swatch}<span>${open ? '' : '🔒 '}${escapeHtml(ui16LookName(kind, o.id))}</span></button>`; }).join('')}</div>`;
  return `<div class="ui16-looks">${row('font')}${row('prefix')}${row('suffix')}</div>`;
}
function cos2HighestMap(){ let h = -1; try{ mainConquestMaps().forEach((m, i)=>{ if(conquestMapCleared(m.id)) h = i; }); }catch(e){} return h; }
function cos2HintText(s, it){
  s = s || {}; const n = s.map != null ? s.map : (it ? it.map : null), aid = s.id || s.achievement, ad = aid ? ACHIEVEMENT_DEFS.find(x=> x.id === aid) : null;
  switch(s.kind){
    case 'mapClear': return TX('ui.cos2-hint-map', {n});
    case 'bossFirst': return TX('ui.cos2-hint-boss', {n});
    case 'skirmish': return TX('ui.cos2-hint-skirmish', {n});
    case 'pack': return TX('ui.cos2-hint-pack', {n});
    case 'level': return TX('ui.cos2-hint-level', {n: s.level});
    case 'achievement': return ad ? TX('ui.cos2-hint-ach', {name: _t(ad.title)}) : TX('ui.cos2-hint-later');
    case 'arena': return s.rank ? TX('ui.cos2-hint-rank', {rank: _t(s.rank.charAt(0).toUpperCase() + s.rank.slice(1))}) : TX('ui.cos2-hint-later');
    case 'raid': return TX('ui.rp1-hint-raid');
    case 'laurels': return TX('ui.econ4-hint', {n: s.price});
    case 'expedition': { const what = String(s.detail || '').replace(/^[^:,]*[:,] /, '');
      return s.from === 'level' ? TX('ui.ex5-lv', {n: s.level}) : TX(s.from === 'achievement' ? 'ui.ex5-hint-ach' : 'ui.ex5-hint-tree', {name: _t(what)}); }
    default: return TX('ui.cos2-hint-later');
  }
}
function econ4Buy(id){
  const r = COS.buy(id, {have: econ4Laurels, spend: n=>{ if(econ4Laurels() < n) return false; myCurrencies.laurels = econ4Laurels() - n; saveCurrencies(); return true; }});
  if(r.ok){ const it = COS.item(id); try{ showToast(TX('ui.econ4-bought', {name: it.name}), 'good'); }catch(e){} try{ SoundKit.reward && SoundKit.reward(); }catch(e){} }
  return r;
}
function cos2Host(){ const o = document.getElementById('cos2Overlay'); return o && !o.hidden ? o : document.getElementById('cos2Inline'); }
function p3TileCls(id, where, pid, m){
  const mineL = COS.myLook(), L = where === 'board' ? p3LookOf(pid, m) : mineL, sk = L.skins[id], f = L === mineL && where !== 'detail' ? p3TileFinish(id) : '';
  if(where === 'board') return (sk || f ? ' p3-rim' : '') + (sk ? ' p3-skin p3s-' + sk.fx : '') + (f ? ' p3f-' + f : '');
  const move = !!sk && where === 'detail' && sk.tier !== 'S1' && fxAtLeast('med') && !reducedMotion();
  return (sk ? ' p3s p3s-' + sk.fx + (move ? ' p3s-move' : '') : '') + (f ? ' p3-sheen holo-' + f : ''); }
function p3SideLook(el){ const pid = el.closest('#rowMine') ? 1 : el.closest('#rowEnemy') ? 2 : 0; return pid && lookModeOk(matchState) ? p3LookOf(pid) : null; }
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
function p3RivalLookIn(p){
  const m = matchState; if(!m || m.mode !== 'liveRanked' || !p || typeof p !== 'object') return;
  m.rivalLook = p; m._p3Rival = null; if(!p.reply) p3SendLook(liveMatchSub, true);
  try{ if(!m.resolving && !m.over) renderMatchUI(); }catch(e){} }
function p3Preview(el, it){ if(!el || !it || !fxAtLeast('low') || reducedMotion() || !window.FX || !FX.V || !FX.V.cardArrival) return;
  if(it.category === 'arrival') FX.V.cardArrival(el, p3Slug(it)); else if(it.category === 'farewell') FX.V.cardFarewell(el, p3Slug(it)); }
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
async function showNextTurnBanner(){
  const battlefield = document.querySelector('.battlefield');
  if(!battlefield) return;
  const el = document.createElement('div');
  el.className = 'next-turn-sign';
  el.textContent = 'NEXT TURN';
  battlefield.appendChild(el);
  const mult = (matchState && matchState.speedMult) || 1;
  const ms = Math.max(500, Math.round(900/mult));
  await sleep(ms);
  el.classList.add('next-turn-sign-out');
  setTimeout(()=> el.remove(), 220);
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
function settleDeathsEarly(events){
  if(!Array.isArray(events)) return events;
  for(let d = 0; d < events.length; d++){
    const ev = events[d]; if(!ev || ev.type !== 'death' || ev.uid == null) continue;
    const u = String(ev.uid); let h = -1;
    for(let j = d - 1; j >= Math.max(0, d - 80); j--){ const e = events[j]; if(evNamesUid(e, u) || (e && (SETTLE_BLOW_TYPES.has(e.type) || e.type === 'death'))){ h = j; break; } }
    if(h >= 0 && h < d - 1){ events.splice(d, 1); events.splice(h + 1, 0, ev); }
  }
  return events;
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
function sideLabel(side){
  const isPc = matchState && matchState.mode==='pc';
  if(isPc) return side==='A' ? 'Player 1' : 'Player 2';
  return side==='A' ? 'You' : 'Enemy';
}
function tallyMatchStat(m, ev){
  if(!m || !ev || (ev.type!=='hit' && ev.type!=='hitHQ')) return;
  if(!m.statTally){ const t = computeMatchStatsFromLog(m.log); m.statTally = {totals: t.totals, perUnitRound: t.perUnitRound}; }
  addMatchStatHit(m.statTally.totals, m.statTally.perUnitRound, ev);
}
function computeMatchStatsFromLog(log){
  const totals = {A:{dealt:0, taken:0, biggestHit:0}, B:{dealt:0, taken:0, biggestHit:0}}, perUnitRound = {};
  (log||[]).forEach(ev=>{ if(ev && (ev.type==='hit' || ev.type==='hitHQ')) addMatchStatHit(totals, perUnitRound, ev); });
  return {totals, perUnitRound};
}
function addMatchStatHit(totals, perUnitRound, ev){
  {
    const side = ev.side, other = side==='A' ? 'B' : 'A';
    if(!totals[side]) return;
    const dmg = ev.dmg||0;
    totals[side].dealt += dmg;
    totals[other].taken += dmg;
    const who = ev.attUid != null ? ev.attUid : (ev.uid != null ? ev.uid : null);
    const k = who != null ? side + ':' + who + ':' + (ev._round != null ? ev._round : '?') : null;
    const tot = k ? (perUnitRound[k] = (perUnitRound[k] || 0) + dmg) : dmg;
    if(tot > totals[side].biggestHit) totals[side].biggestHit = tot;
  }
}
function unlockedMapIds(){ const p = loadConquestProgress(); return CONQUEST_MAPS.filter(m=> isMapUnlocked(m, p)).map(m=>m.id); }
function eng24DefeatAdviceOk(){ try{ const sp = FEATURE_SPOTS.find(x=> x.key === 'deck'); return tabOpen('deck') || (loadTutorialDone() && spotAvailable(sp, loadConquestProgress())); }catch(e){ return true; } }
function isTowerResults(m){ return !!(m && m.winner === 1 && !m.towerReplay && !m.raidFull && m.mode === 'conquest' && towerResultsFloor(m) > 0); }
function collectionRarityFloor(level){
  let row = DECK_PROMPT_FLOORS[0];
  DECK_PROMPT_FLOORS.forEach(r=>{ if((level || 0) >= r.level) row = r; });
  return row.floor == null ? Infinity : Math.max(0, RARITY_TIER_BANDS.indexOf(row.floor));
}
function rewardCastleDrops(m){ return ((m && m.conquestCastleDrops) || []).filter(x=> x && CHARACTER_DEFS[x.id]); }
function res3EggCardId(kind){ const id = 'egg-' + (EGG_KINDS[kind] ? kind : 'woodland'); return getCardDefs()[id] ? id : null; }
function rewardsCheer(){
  const row = document.querySelector('.rw-cheer'); if(!row || !hasGsap()) return;
  try{ if(SoundKit.coin) SoundKit.coin(); }catch(e){}
  const canAnimate = typeof Element !== 'undefined' && !!Element.prototype.animate;
  setTimeout(()=>{
    const frag = document.createDocumentFragment(), sparks = [];
    for(let i=0;i<16;i++){
      const s = document.createElement('span'); s.className = 'rw-spark'; s.textContent = ['✨','🍁','⭐','✨'][i%4]; frag.appendChild(s);
      const ang = Math.random()*Math.PI*2, d = 40+Math.random()*70; sparks.push([s, Math.cos(ang)*d, Math.sin(ang)*d*0.6-20, 900 + Math.random()*400]);
    }
    if(!row.isConnected) return; row.appendChild(frag);
    sparks.forEach(([s, dx, dy, ms])=>{
      if(!canAnimate){ s.remove(); return; }
      const a = s.animate([{transform:'translate(0px, 0px) scale(.5)', opacity:1}, {transform:`translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(1.2)`, opacity:0}], {duration:ms, easing:'cubic-bezier(.33,1,.68,1)', fill:'forwards'});
      a.onfinish = ()=> s.remove(); });
  }, 900);
  if(!fxAtLeast('med')) return;
  const pillRects = new Map(); let pillRectsOn = true;
  const pills = [...row.querySelectorAll('.rw-cur')];
  const livePillOf = (pill, cur)=>{ if(pill.isConnected) return pill; const p2 = cur && document.querySelector(`.winloss-conquest-rewards .rw-cur[data-cur="${cur}"]`); return p2 || null; };
  const readPills = ()=>{ if(!pillRectsOn) return; pills.forEach(pill=>{ const cur = pill.getAttribute('data-cur'), p = livePillOf(pill, cur); pillRects.set(pill, p ? {p, r: p.getBoundingClientRect()} : null); }); };
  gsap.ticker.add(readPills, false, true);
  gsap.delayedCall(0.75 + pills.length*0.25 + 8*0.09 + 0.2, ()=>{ pillRectsOn = false; gsap.ticker.remove(readPills); });
  pills.forEach((pill, pi)=>{
    const glyph = (EmojiStyle.textOf(pill).trim().match(/^\S+/) || ['🪙'])[0];
    const n = 8;
    for(let i = 0; i < n; i++){
      const t0 = 0.75 + pi*0.25 + i*0.09;
      gsap.delayedCall(t0, ()=>{
        const got = pillRects.get(pill); if(!got) return; const p = got.p, pr = got.r; if(!pr.width || pr.bottom < 0 || pr.top > innerHeight) return;
        const c = document.createElement('span'); c.className = 'coin-drop'; c.textContent = glyph; c.setAttribute('aria-hidden','true');
        document.body.appendChild(c);
        const x = pr.left + pr.width*(0.2 + Math.random()*0.6), y = pr.top + pr.height/2;
        const x0 = x + (Math.random()*60 - 30), y0 = y - 140 - Math.random()*60, r0 = Math.random()*180 - 90;
        const landed = ()=>{ c.remove(); if(canAnimate && p.isConnected) p.animate([{scale:'1.12'}, {scale:'1'}], {duration:180, easing:'cubic-bezier(.33,1,.68,1)'});
          try{ if(i % 2 === 0 && SoundKit.coin) SoundKit.coin(); }catch(e){} };
        if(!canAnimate){ landed(); return; }
        const tf = (tx, ty, r, sc)=> `translate(-50%, -50%) translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) rotate(${r.toFixed(1)}deg) scale(${sc})`;
        const a = c.animate([{transform:tf(x0, y0, r0, .9), opacity:0}, {transform:tf(x, y, 0, .6), opacity:1}], {duration:420, easing:'cubic-bezier(.32,0,.67,0)', fill:'forwards'});
        a.onfinish = landed;
      });
    }
  });
}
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
function creativityTip(n){ return TX('ui.creativity-tip', {n}); }
function prayerTokenTip(n){ return TX('ui.prayer-token-tip', {n}); }
function exposedTip(n){ return TX('ui.exposed-tip', {n, s: n === 1 ? '' : 's'}); }
function sk3Snap(c){ const o = {}; if(c) ['silenced', 'stymied', 'exhaust', 'petrifyLeft', 'grounded', 'stench'].forEach(k=>{ if(c[k] > 0) o[k] = c[k]; }); return o; }
function sk3Vfx(ev){
  if(!ev || ev.type !== 'statusFx' || !matchState) return; const m = matchState;
  const rc = m.replayCards && ev.targetUid != null ? m.replayCards[ev.targetUid] : null, el = boardCardEl(ev.targetUid);
  const fl = (txt, cls)=>{ if(el) try{ floatText(el, txt, cls); }catch(e){} };
  const refresh = ()=>{ try{ updateCardStatusDisplay(ev.targetUid); }catch(e){} };
  const f = SK3_STATUS_FIELD[ev.kind];
  if(f){ if(rc) rc[f] = ev.total != null ? ev.total : Math.max(rc[f]||0, ev.amount||1); fl(ev.ink ? '🦑🌫️'   : ({silence:'🚫', stymie:'⏸️', exhaust:'😫', petrify:'🪨', magnet:'🧲', stench:'🦨', smokeScreen:'🌫️', vulnerable:'⚡'})[ev.kind] + ' ' + (ev.amount||''), 'debuff'); refresh(); return; }
  if(ev.kind === 'exhaustSpent' || ev.kind === 'stenchWash'){ if(rc) rc[ev.kind === 'exhaustSpent' ? 'exhaust' : 'stench'] = ev.total || 0; fl(ev.kind === 'exhaustSpent' ? '😫 ✗' : '💧 −' + (ev.amount||1), 'quick'); refresh(); return; }
  if(ev.kind === 'corpsefeed' || ev.kind === 'graveCall'){ fl(`+${ev.amount||0}/+${ev.amount2||0}`, 'heal'); return; }
  if(ev.kind === 'duplicate'){ fl('👥', 'quick'); return; }
}
function ui32FieldLog(ev, nm){
  const k = ev && ev.kind, n = ev && ev.amount, t = ()=> nm(ev.targetDefId);
  switch(k){
    case 'en20Soak': return ev.tide ? {cls:'', text: TX(UI32_LOG_FIELD.tide), fieldKey:'tide'} : {cls:'', text: TX('ui.ui32-log-soak', {name: t(), n: ev.total != null ? ev.total : n})};
    case 'en20Dry': return ev.drain ? {cls:'', text: TX(UI32_LOG_FIELD.drain), fieldKey:'drain'} : {cls:'', text: TX('ui.ui32-log-dry', {name: t(), n: ev.total != null ? ev.total : 0})};
    case 'en20Douse': return {cls:'', text: TX('ui.ui32-log-douse', {name: t()})};
    case 'en20Ignite': return {cls:'', text: TX('ui.ui32-log-ignite', {name: t(), n: ev.total != null ? ev.total : n})};
    case 'en20Roll': return {cls:'', text: TX('ui.ui32-log-roll', {name: t(), n: n || 1})};
    case 'en20Thaw': return {cls:'', text: TX('ui.rules2-log-thaw', {name: t()})};
    case 'en20Glean': return {cls:'heal', text: TX('ui.ui32-log-glean', {name: t(), n: n || 0})};
    case 'crosswind': return {cls:'', text: TX('ui.ui32-log-cross', {n: n || 0}), fieldKey:'cross'};
    case 'en20LumberFeast': return {cls:'gold', text: TX('ui.ui32-log-feast', {name: t(), n: n || 0})};
  }
  return null;
}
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
function layoutSec(sec){ return sec / layoutSpeedFor(matchState && matchState.speedMult); }
function playGoTo(){ return ((matchState && matchState.speedMult) || 1) >= PLAY_GOTO_SPEED; }
function boardCardEl(uid){ return document.querySelector(`.board-card[data-uid="${uid}"]`); }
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
function allyTrailDot(x, y){
  const d = document.createElement('i'); d.className = 'ally-trail-dot'; d.setAttribute('aria-hidden', 'true');
  d.style.cssText = `left:${x}px; top:${y}px;`; document.body.appendChild(d); setTimeout(()=> d.remove(), 520);
}
function reserveSlotPut(m, pid, row, slot){
  if(!m || typeof document === 'undefined') return null;
  const rowEl = document.querySelector(`#battlefieldInner .reserve-row[data-respid="${pid}"][data-resrow="${row}"]`); if(!rowEl) return null;
  const range = m._slotRange || 0, cells = rowEl.querySelectorAll(':scope > .board-card'), i = slot + range;
  if(!range || cells.length !== 2 * range + 1 || i < 0 || i >= cells.length) return null;
  const pl = m.players[pid], c = pl && pl.reserve && pl.reserve[row - 1] && pl.reserve[row - 1][slot]; if(!c) return null;
  const tmp = document.createElement('div'); tmp.innerHTML = boardCardHTML(c, getCardDefs(), {pid, extraClass:'is-reserve'});
  const el = tmp.firstElementChild; if(!el) return null;
  cells[i].replaceWith(el); try{ knownBoardUids.add(String(c.uid)); }catch(e){}
  try{ applySkinClasses(el); }catch(e){}
  return el;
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
function pl2BrambleTile(el){ return el && (el.classList.contains('card-tile') ? el : (el.querySelector('.card-tile') || el)); }
function fxHostAt(el, ms, at){
  const r = ui23Rect(at) || ui23Rect(el && el.getBoundingClientRect && el.getBoundingClientRect()), h = document.createElement('div');
  h.className = 'fx-float-host'; h.setAttribute('aria-hidden', 'true');
  if(!r) return h;
  h.dataset.row = el && el.closest && el.closest('#rowEnemy, [data-row="enemy"]') ? 'enemy' : 'mine';
  h.style.cssText = `position:fixed; left:${r.left}px; top:${r.top}px; width:${r.width}px; height:${r.height}px; pointer-events:none; z-index:70;`;
  const cam = el && el.closest && el.isConnected ? el.closest('#battlefieldInner') : null;
  if(!(cam && fx9CamHost(cam, h, r))) document.body.appendChild(h); setTimeout(()=> h.remove(), ms || 1900);
  return h;
}
function bleedFadeDropVfx(uid){
  if(typeof fxLevel === 'function' && fxLevel() === 'none') return null;
  const el = boardCardEl(uid); if(!el) return null;
  const pip0 = el.querySelector('.abadge.bleed'), pip = pip0 && ui23Rect(pip0.getBoundingClientRect()) ? pip0 : null, r = (pip || el).getBoundingClientRect(), cr = el.getBoundingClientRect(); if(!ui23Rect(cr)) return null;
  const d = document.createElement('span'); d.className = 'bleed-drop'; d.textContent = '🩸'; d.setAttribute('aria-hidden', 'true');
  const fs = pip ? Math.max(17, Math.min(24, r.height * 1.15)) : 18, x0 = pip ? r.left + 1 : r.left + r.width / 2 - fs / 2, y0 = pip ? r.top : r.top + r.height * 0.3;
  d.style.cssText = `position:fixed; left:${x0}px; top:${y0}px; font-size:${fs}px; line-height:1; filter:grayscale(1) brightness(1.05) drop-shadow(0 1px 2px rgba(0,0,0,.55)); opacity:.95; pointer-events:none; z-index:71;`;
  document.body.appendChild(d);
  const fall = Math.max(20, cr.bottom - y0 + 6), dx = (pip && r.left > cr.left + cr.width / 2 ? 1 : -1) * Math.max(6, fs * 0.6);
  if(reducedMotion() || !d.animate){ d.style.transition = 'opacity .5s'; requestAnimationFrame(()=> d.style.opacity = '0'); setTimeout(()=> d.remove(), 600); return d; }
  const a = d.animate([
    {transform: 'translate(0, 0) rotate(0deg)', opacity: .9},
    {transform: `translate(${dx * .7}px, ${fall}px) rotate(${dx > 0 ? 30 : -30}deg)`, opacity: .85, offset: .62},
    {transform: `translate(${dx * .9}px, ${fall - fs * .45}px) rotate(${dx > 0 ? 38 : -38}deg)`, opacity: .8, offset: .76},
    {transform: `translate(${dx}px, ${fall}px) rotate(${dx > 0 ? 44 : -44}deg) scaleY(.75)`, opacity: .7, offset: .88},
    {transform: `translate(${dx}px, ${fall + 2}px) rotate(${dx > 0 ? 44 : -44}deg) scaleY(.4)`, opacity: 0}], {duration: 1100, easing: 'cubic-bezier(.5,0,.85,.55)', fill: 'forwards'});
  a.onfinish = ()=> d.remove(); setTimeout(()=> d.remove(), 1600); return d; }
function uip1RiseSound(el){ try{ const d = getCardDefs()[uip1DefOf(el)]; if(!d || !uip1Riser(d.id)) return; (d.subtype === 'undead' && SoundKit.boneClatter ? SoundKit.boneClatter : SoundKit.bushRustle || SoundKit.skitterPatter)(); }catch(e){} }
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
function rabidFrothVfx(el){ fx7Run(el, 1100, (add, r)=>{ add('rim', '--c:#d6402a;', [{opacity:0}, {opacity:.9, offset:.25}, {opacity:.35, offset:.5}, {opacity:.8, offset:.7}, {opacity:0}], {still:true, ms:850, peak:.7});
  for(let i = 0; i < 7; i++){ const w = 8 + (i % 3)*4, x = r.width*(.2 + ((i*37) % 60)/100);
    add('foam', `left:${x}px; top:${r.height*.55}px; width:${w}px; height:${w}px;`, [FX7_C(0, 0, .3, 0), Object.assign(FX7_C((i % 2 ? 6 : -6), -r.height*.12, 1, .95), {offset:.55}), FX7_C((i % 2 ? 10 : -10), -r.height*.24, 1.6, 0)], {ms:700, delay:i*60}); } }); }
function oreClangVfx(el){ fx7Run(el, 1000, (add, r)=>{ const cx = r.width/2, cy = r.height*.5;
  add('ring', `left:${cx - 30}px; top:${cy - 30}px; --c:#8fb0d8;`, [FX7_C(0, 0, .3, .9), FX7_C(0, 0, 1.5, 0)], {still:true, ms:600, peak:.7});
  for(let i = 0; i < 3; i++){ const dx = (i - 1)*r.width*.26;
    add('ore', `left:${cx - 7}px; top:${cy - 7}px;`, [FX7_C(0, 0, .3, 0), Object.assign(FX7_C(dx*.6, -r.height*.22 - (i % 2)*8, 1.1, 1), {offset:.35, easing:'ease-in'}), Object.assign(FX7_C(dx, -r.height*.02, 1, 1), {offset:.7}), FX7_C(dx, 4, .8, 0)], {ms:760, delay:i*70}); } }); }
function fx9Piece(host, cls, css){ const i = document.createElement('i'); i.className = 'fx9 fx9-' + cls; if(css) i.style.cssText = css; host.appendChild(i); return i; }
function fx9GuardMem(c, up){ const m = typeof matchState !== 'undefined' ? matchState : null; if(!m || !c || c.uid == null) return up;
  const mem = m._fx9Guard || (m._fx9Guard = new Map()), k = String(c.uid), was = mem.has(k) ? mem.get(k) : up; mem.set(k, up); return was; }
function fx9GuardSync(el, c){
  if(!el || !c || !el.classList.contains('has-guard')) return; const up = fx9GuardUp(c); fx9GuardMem(c, up);
  if(up === !el.classList.contains('guard-down')) return;
  clearTimeout(el._fx9GpT); el.classList.remove('gp-rise', 'gp-fall'); el.classList.toggle('guard-down', !up);
  if(fxLevel() === 'none') return; void el.offsetWidth; el.classList.add(up ? 'gp-rise' : 'gp-fall'); el._fx9GpT = setTimeout(()=> el.classList.remove('gp-rise', 'gp-fall'), 650);
}
function bnNext(){
  clearTimeout(BN.t); BN.cur = null;
  const n = BN.q.shift(); if(!n) return;
  const h = bnHost(); if(!h) return;
  const el = document.createElement('div'); el.className = 'bn-pill bn-' + (n.kind || 'info'); el.innerHTML = n.html;
  h.textContent = ''; h.appendChild(el); BN.cur = {el, key: n.key};
  const k = Math.max(0.5, (typeof matchState !== 'undefined' && matchState && matchState.speedMult) || 1), ms = Math.max(800, Math.round((n.ms || 1400) / Math.sqrt(k)));
  BN.t = setTimeout(()=>{ el.classList.add('bn-out'); BN.t = setTimeout(()=>{ el.remove(); bnNext(); }, 200); }, ms);
}
function battleNoticeClear(){ clearTimeout(BN.t); BN.q = []; BN.cur = null; document.querySelectorAll('.bn-host').forEach(e=> e.remove()); }
function updateEnemyHandCount(m){
  const el = document.getElementById('enemyHandCount'); if(!el || !m || !m.players || !m.players[2]) return;
  const n = (m.players[2].hand || []).length, txt = `${n} 🃏`; if(EmojiStyle.textOf(el) === txt) return;
  el.textContent = txt; el.classList.toggle('is-zero', !n); el.title = `Cards in the enemy's hand: ${n}`; el.setAttribute('aria-label', `Enemy hand: ${n} card${n===1?'':'s'}`);
  el.classList.remove('ehc-bump'); void el.offsetWidth; el.classList.add('ehc-bump');
}
function arrowFlightMs(){ const mult = (matchState && matchState.speedMult) || 1; return Math.max(120, Math.round(380 / mult)); }
function flashShield(el){
  if(!el) return;
  SoundKit.shield();
  const s = document.createElement('div');
  s.className = 'shield-flash';
  s.textContent = '🛡';
  el.appendChild(s);
  setTimeout(()=> s.remove(), 650);
}
function flashDodge(el, reason){
  if(!el) return;
  SoundKit.dodge();
  if(el.dataset && el.dataset.sfxDodge){ delete el.dataset.sfxDodge; return; }
  el.classList.add('dodge');
  setTimeout(()=> el.classList.remove('dodge'), 400);
  missCallout(el, reason);
}
function dmgLogText(dmg, dmgType, ev){ const di = DMG_ICON[dmgType], w = DMG_NAME[dmgType], n = ev ? dnLogNum(dmg, ev) : dmg; return di && w ? `${n} ${di[0]} ${w} damage` : String(n); }
function dnModKey(mods, blocked, dmg){
  const m = Array.isArray(mods) ? mods : [];
  if(m.includes('immune') && !(dmg > 0)) return 'immune';
  if(blocked && !(dmg > 0)) return 'blocked';
  if(m.includes('fragile')) return 'fragile';
  if(m.includes('weak') || m.includes('shocked') || m.includes('vulnerable')  ) return 'weak';
  if(m.some(k=> DN_REDUCED.includes(k))) return 'reduced';
  return null;
}
function dnMarkSoundKey(mods, blocked, dmg){
  const m = Array.isArray(mods) ? mods : [], k = dnModKey(m, blocked, dmg);
  if(!k) return null;
  if(k === 'blocked') return m.includes('shield') && !m.includes('armor') ? 'shield' : 'blocked';
  if(k === 'weak') return m.includes('weak') || m.includes('vulnerable') ? 'weak' : 'shocked';
  if(k === 'reduced') return DN_MARK_REDUCED_ORDER.find(x=> m.includes(x)) || 'armor';
  return k;
}
function keywordCuesForHit(ev, attEl, targetEl){
  const defs = getCardDefs();
  const attDef = defs[ev.attDefId] || {};
  const targetDef = ev.targetDefId ? (defs[ev.targetDefId]||{}) : null;
  const ae = attDef.effects||{}, te = (targetDef&&targetDef.effects)||{};
  if(ae.quick && attEl){ SoundKit.quick(); floatText(attEl, '⚡ Speed 2!', 'quick'); }
  if(ae.swift && attEl){ (SoundKit.swiftZip || SoundKit.quick)(); floatText(attEl, '💨 Swift!', 'quick'); }
  if(ae.rage && attEl && attEl.classList.contains('raging')) SoundKit.growl();
  if(ev.type==='hitHQ' && ae.stealth && targetEl){ SoundKit.stealthTone(); floatText(targetEl, '👻 Stealth!', 'debuff'); }
  if(ae.reload && attEl){ setTimeout(()=> { SoundKit.reloadTone(); floatText(attEl, '🔄 Reloading', ''); }, animMs().strike+40); }
  if(ev.ambush && attEl){ setTimeout(()=> { SoundKit.ambushTone(); floatText(attEl, '🗡 Ambush!', 'quick'); try{ ambushEcho(attEl); }catch(e){} }, animMs().windup-40); }
  if(ev.type==='hitHQ' && ev.siege && targetEl){ setTimeout(()=> { SoundKit.siegeTone(); floatText(targetEl, '🏰 Siege!', 'debuff'); }, 60); }
  if(ev.type==='hitHQ' && ev.bulwark>0 && targetEl){ setTimeout(()=> { SoundKit.bulwarkTone(); floatText(targetEl, '🛡 -'+ev.bulwark+' blocked', ''); }, 140); }
  if(ev.crit && !ev.ambush && (targetEl||attEl)){ setTimeout(()=> { SoundKit.critTone(); }, Math.max(0, animMs().windup-20)); }
  if(ev.pierced && targetEl){ setTimeout(()=> { SoundKit.rendTone(); floatText(targetEl, '🗡 Pierced!', 'debuff'); }, 100); }
  if(ev.festerBonus>0 && targetEl){ setTimeout(()=> { SoundKit.festerBite(); floatText(targetEl, '+'+ev.festerBonus+'☠ Fester', 'poison'); }, 170); }
  if(ev.ruptureBonus>0 && targetEl){ setTimeout(()=> { SoundKit.ruptureBite(); floatText(targetEl, '+'+ev.ruptureBonus+'🩸 Rupture', 'bleed'); }, 170); }
  if((ev.type==='hit' || ev.type==='hitHQ') && (ev.fork || ev.swipe || ev.sweep) && targetEl && !ev._cleave && ev.forkSwing == null){
    const label = ev.sweep ? '🪓 Cleave!' : ev.prong==='octolash' ? '🐙 Lash!' : ev.prong==='bulldoze' ? '🚜 Bulldoze!'   : ev.prong==='trident' ? '🔱 Trident!' : ev.prong==='pitchfork' ? '🔱 Pitchfork!' : '⇔ Fork!';
    const am = animMs(), at = ev.ranged ? am.windup + am.projectile : am.windup + am.impactPad;
    setTimeout(()=> { (ev.sweep ? SoundKit.sweepTone() : SoundKit.swipeTone()); floatText(targetEl, label, 'quick'); }, Math.max(0, at - 100));
  }
}
function killFeedOf(defId){
  const e = ((getCardDefs()[defId] || {}).effects) || {};
  if(Array.isArray(e.triggers) && e.triggers.some(t=> t && t.on === 'onKill')) return 'trigger';
  return (e.momentum || e.midas || e.slashBurn) ? 'skill' : null;
}
function killMarkVfx(targetEl, attUid){
  if(!targetEl || attUid == null || reducedMotion() || !fxAtLeast('low')) return;
  const r = targetEl.getBoundingClientRect(); if(!r.width) return;
  const old = killMarks.get(String(attUid)); if(old){ try{ old.el.remove(); old.done(); }catch(e){} killMarks.delete(String(attUid)); }
  const x = document.createElement('div'); x.className = 'kill-mark'; x.textContent = '✖'; x.setAttribute('aria-hidden', 'true');
  const cx = r.left + r.width/2, cy = r.top + r.height*0.45, H = 17;
  x.style.transform = `translate(${(cx - H).toFixed(1)}px, ${(cy - H).toFixed(1)}px)`; document.body.appendChild(x);
  const rec = {el:x, x:cx, y:cy, launched:false, done:null}; rec.promise = new Promise(res=> rec.done = res);
  killMarks.set(String(attUid), rec);
  const pop = Math.max(60, Math.round(140 / ((matchState && matchState.speedMult) || 1)));
  try{ x.animate([{transform:`translate(${(cx - H).toFixed(1)}px, ${(cy - H).toFixed(1)}px) scale(.2) rotate(-25deg)`, opacity:0}, {transform:`translate(${(cx - H).toFixed(1)}px, ${(cy - H).toFixed(1)}px) scale(1.3) rotate(4deg)`, opacity:1, offset:.6}, {transform:`translate(${(cx - H).toFixed(1)}px, ${(cy - H).toFixed(1)}px) scale(1)`, opacity:1}], {duration:pop, easing:'ease-out', fill:'forwards'}); }catch(e){}
  setTimeout(()=> launchKillMark(attUid), pop + 20);
  setTimeout(()=>{ if(killMarks.get(String(attUid)) === rec){ try{ x.remove(); }catch(e){} killMarks.delete(String(attUid)); rec.done(); } }, 2500);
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
function raidTideStamp(events, m){
  if(!m || !m.raidFull) return events;
  const hits = (events || []).filter(ev=> ev && ev.type === 'fieldTick' && ev.field === 'crushingHit' && ev.uid != null); if(!hits.length) return events;
  const down = raidTideDown(events), bf = document.getElementById('battlefieldEl'), r = bf ? bf.getBoundingClientRect() : null, mult = Math.max(1, m.speedMult || 1);
  hits.forEach(ev=>{ let w = 0; const el = boardCardEl(ev.uid);
    if(el && r && r.height){ const q = el.getBoundingClientRect(), f = Math.max(0, Math.min(.999, ((q.top + q.height / 2) - r.top) / r.height)); w = Math.floor((down ? f : 1 - f) * RAID_TIDE_WAVES); }
    ev._tideWave = w; ev._fxGap = (Number(ev._fxGap) || 0) + Math.round(w * RAID_TIDE_WAVE_MS / mult); });
  return events;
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
function bossGimmickRowKey(id){ return 'boss-' + id; }
function vfx5TideSame(m, ev){ const was = m._vfx5Tide; m._vfx5Tide = ev.tide; return was === ev.tide; }
function evadeImpactMs(ev){ const A = animMs(), pa = matchState && matchState.pendingArrow; if(ev._cleave) return A.windup; { const q = quickImpactMs(ev); if(q != null) return q; } if(ev.ranged && pa && String(pa.uid) === String(ev.attUid)) return Math.round(A.windup*0.6) + arrowFlightMs(); return A.windup + (ev.ranged ? A.projectile : A.impactPad); }
function fix3StandIn(t){ try{ const r = t.getBoundingClientRect(); if(!r.width) return null; const p = document.createElement('div'); p.className = 'fix3-portal-standin'; p.setAttribute('aria-hidden', 'true');
  p.style.cssText = `position:fixed; left:${r.left}px; top:${r.top}px; width:${r.width}px; height:${r.height}px; pointer-events:none; z-index:1;`; document.body.appendChild(p);
  setTimeout(()=> p.remove(), 1600); return p; }catch(e){ return null; } }
function shakeStrengthForArrival(hp){ hp = Number(hp)||0; return hp > 20 ? Math.min(1, (hp - 20) / 180) : 0; }
function shakeStrengthForHit(dmg){ dmg = Number(dmg)||0; return dmg > 15 ? Math.min(1, (dmg - 15) / 85) : 0; }
function drawLightningBolt(ev){
  const b = ev && ev._bolt; if(!b) return;
  try{ SoundKit.shockTone && SoundKit.shockTone(); }catch(e){}
  const t = b.chain[b.chain.length - 1];
  if(b.kind === 'dragonLightning' && t && t.classList){ setTimeout(()=>{ t.classList.add('dragon-struck'); setTimeout(()=> t.classList.remove('dragon-struck'), 700); }, b.ms); }
  if(reducedMotion()) return;
  try{
    if(b.sky){ if(t && window.FX && FX.A && FX.A.stormBolt) FX.A.stormBolt(t, {}); else if(t && window.SkillFX && SkillFX.lightning) SkillFX.lightning(hqTileEl(ev.side) || t, [t], {}); }
    else if(window.SkillFX && SkillFX.lightning && b.chain.length > 1) SkillFX.lightning(b.chain[0], b.chain.slice(1), {cls: b.cls});
  }catch(e){}
}
function electricityImpactMs(ev){ const n = Math.max(1, electricChain(ev).length - 1); return (n - 1)*152 + 70; }
function eighthHitAtMs(ev){
  { const lb = lightningBoltOf(ev); if(lb) return lb.ms; }
  const am = animMs(), pa = matchState && matchState.pendingArrow;
  if(ev._cleave) return am.windup;
  { const q = quickImpactMs(ev); if(q != null) return q; }
  { const c = castleShotMs(ev); if(c != null) return c; }
  if(ev.ranged && pa && String(pa.uid) === String(ev.attUid)) return Math.round(am.windup*0.6) + arrowFlightMs();
  return ev.ranged ? am.windup + am.projectile : am.windup + am.impactPad;
}
function vis5HzArm(ev){
  try{ const m = matchState; if(!m || !ev || !(ev.n > 0) || (ev.hidden && tiles1Hidden(ev.bySide === 'B' ? 2 : 1))) return;
    const e = m.vis5Hz[k] || (m.vis5Hz[k] = {h: {}, t: 0}); e.h[ev.kind] = ev.n; e.t = Date.now();
    const cell = w2CellEl(ev.pid, ev.slot);
    if(cell && !cell.querySelector('.w2-hazard-mark.' + ev.kind)){ cell.insertAdjacentHTML('beforeend', w2HazardMark({[ev.kind]: ev.n})); cell.classList.add('w2-hazard'); if(ev.kind === 'scorch') cell.classList.add('w2-scorch'); cell.removeAttribute('aria-hidden'); }
  }catch(e){}
}
function vis5HzDisarm(ev, el){
  try{ const m = matchState, k = ev.pid + ':s' + ev.slot, e = m && m.vis5Hz && m.vis5Hz[k]; if(e){ delete e.h[ev.kind]; if(!Object.keys(e.h).length) delete m.vis5Hz[k]; }
    const cell = w2CellEl(ev.pid, ev.slot);
    [el, cell].forEach(host=>{ if(!host) return; host.querySelectorAll('.w2-hazard-mark.' + ev.kind).forEach(x=> x.remove()); if(ev.kind === 'trap') host.querySelectorAll('.vis3-trap-ring').forEach(x=> x.remove()); });
  }catch(e){}
}
function eqHazardText(d){ const h = d.hazard || {}, k = EQ_HZ_TEXT[h.kind] ? h.kind : 'rubble'; return EQ_HZ_TEXT[k]({rounds: h.rounds || 3, n: h.n || 1}); }
function eqGrantText(grant){ return grant ? Object.entries(grant).map(([k, v])=>{ const rs = eqResistText(k, v); if(rs) return rs; const pd = PASSIVE_DEFS.find(p=> p.key === k); return (pd ? pd.label : k) + valSuffix(v); }).join(', ') : ''; }
function eqDetailLine(liveCard){
  const m = matchState, u = liveCard ? (eqLiveUnit(m, liveCard.uid) || liveCard) : null; if(!u || !u.equipment) return null;
  const d = getCardDefs()[u.equipment] || {}, g = eqGrantText((d.equip || {}).grant);
  return u.equipOn ? TX('ui.eq-equipped', {name: d.name || u.equipment, a: d.attack || 0, h: d.health || 0, grant: g ? ', ' + g : ''}) : TX('ui.eq-equipping', {name: d.name || u.equipment});
}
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
function eqPlayHazardAt(uid, cell, dropPoint){
  const m = matchState; if(!m || uid == null || !cell) return false;
  const [tp, sl] = String(cell.getAttribute('data-hzcell')).split(':').map(Number);
  const ok = (m.engine.hazardTargets(m.players, activePlayerId(m), (m.players[activePlayerId(m)].hand.find(h=> h.uid === uid) || {}).defId) || []).some(t=> t.pid === tp && t.slot === sl);
  if(!ok){ battleToast(TX('toast.eq-hz-no'), 'warn'); return true; }
  playCardByUid(uid, sl, dropPoint, {hazardPid: tp}); return true;
}
function eq2DurMax(defId){ const d = getCardDefs()[defId] || {}; try{ if(typeof BramblewoodBudget !== 'undefined' && BramblewoodBudget.equipDurOf) return BramblewoodBudget.equipDurOf(d); }catch(e){} return 3; }
function eq2PipsHTML(n, max){ let s = ''; for(let i = 0; i < max; i++) s += `<i class="eq2-pip${i < n ? ' on' : ''}"></i>`; return `<span class="eq2-pips" aria-hidden="true">${s}</span>`; }
function eq2Rc(uid){ const m = matchState; return m && m.replayCards && uid != null ? m.replayCards[uid] : null; }
function eq2Shatter(el, icon){
  if(!el || (typeof fxAtLeast === 'function' && !fxAtLeast('low'))) return;
  const s = document.createElement('span'); s.className = 'eq2-shatter'; s.setAttribute('aria-hidden', 'true');
  s.innerHTML = `<b>${icon || '⚒️'}</b>` + [0, 1, 2, 3, 4].map(i=> `<i style="--a:${i * 72 + 20}deg"></i>`).join('');
  el.appendChild(s); setTimeout(()=> s.remove(), 900);
}
function eq2LogText(ev, nm){
  switch(ev.type){
    case 'equipBreak': return {cls: '', text: ev.loose ? TX('ui.e10-log-break-loose', {item: nm(ev.equipDefId)}) : TX('ui.eq2-log-break', {unit: nm(ev.defId), item: nm(ev.equipDefId)})};
    case 'equipCrack': return {cls: '', text: ev.loose ? TX('ui.e10-log-crack-loose', {item: nm(ev.equipDefId), n: ev.lives}) : TX('ui.e10-log-crack', {unit: nm(ev.defId), item: nm(ev.equipDefId), n: ev.lives})};
    case 'equipWear': return ev.why === 'hit' ? null : {cls: '', text: TX('ui.eq2-log-wear-acid', {unit: nm(ev.defId), item: nm(ev.equipDefId), n: ev.dur})};
    case 'dive': return {cls: '', text: TX('ui.eq2-log-dive', {unit: nm(ev.attDefId), target: nm(ev.targetDefId), n: ev.bonus})};
    case 'parasiteAttach': return {cls: 'poison', text: TX('ui.eq2-log-attach', {unit: nm(ev.defId), target: nm(ev.targetDefId)})};
    case 'parasiteDrain': return {cls: 'poison', text: ev.gorge ? TX('ui.e10-log-gorge', {unit: nm(ev.defId), target: nm(ev.targetDefId), n: ev.dmg}) : TX('ui.eq2-log-drain', {unit: nm(ev.defId), target: nm(ev.targetDefId), n: ev.dmg})};
    case 'parasiteDrop': return {cls: '', text: ev.placed ? TX('ui.eq2-log-drop', {unit: nm(ev.defId)}) : TX('ui.eq2-log-drop-lost', {unit: nm(ev.defId)})};
    case 'raidStrike': return {cls: '', text: ev.uid == null ? TX('ui.eq2-log-strike-bramble', {name: ev.name, dmg: ev.dmg}) : ev.guard ? TX('ui.eq2-log-strike-guard', {guard: nm(ev.defId), unit: nm(ev.aimDefId), name: ev.name, dmg: ev.dmg}) : TX('ui.eq2-log-strike', {name: ev.name, unit: nm(ev.defId), dmg: ev.dmg})};
  }
  return null;
}
function en7DiveMarksHTML(c){
  if(c.diveMode === 'ground'){ const tg = TX('ui.eng32-tip-ground'); return `<span class="en7-shadow eng32-gshadow" aria-hidden="true"></span><span class="en7-dive-tag" title="${escapeAttr(tg)}" aria-label="${escapeAttr(tg)}">⤵️</span>`; }
  const under = c.diveMode === 'tide', tip = TX(under ? 'ui.en7-tip-under' : 'ui.en7-tip-aloft');
  return under ? `<span class="en7-water" aria-hidden="true"><i></i><i></i></span><span class="en7-dive-tag" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">🌊</span>`
    : `<span class="en7-shadow" aria-hidden="true"></span><span class="en7-dive-tag" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">☁️</span>`;
}
function en7Rc(uid){ const m = matchState; return m && m.replayCards && uid != null ? m.replayCards[uid] : null; }
function eng32DiveCls(c){ const m = c && c.diveMode; return m === 'tide' ? 'en7-under' : m === 'ground' ? 'eng32-ground eng32-t' + eng32Tilt(c.uid) : 'en7-aloft'; }
function eng32DiveToggle(el, on, mode, uid){ if(!el) return; const t = eng32Tilt(uid);
  el.classList.toggle('en7-aloft', !!on && mode !== 'tide' && mode !== 'ground'); el.classList.toggle('en7-under', !!on && mode === 'tide'); el.classList.toggle('eng32-ground', !!on && mode === 'ground');
  ENG32_TILTS.forEach((x, i)=> el.classList.toggle('eng32-t' + i, !!on && mode === 'ground' && i === t)); }
function en7LogText(ev, nm){
  if(ev.type === 'diveRise') return {cls:'', text: TX(ev.mode === 'tide' ? 'ui.en7-log-under' : ev.mode === 'ground' ? 'ui.eng32-log-ground' : 'ui.en7-log-aloft', {unit: nm(ev.defId)})};
  if(ev.type === 'diveLand') return {cls:'', text: TX('ui.en7-log-land', {unit: nm(ev.defId)})};
  if(ev.type === 'dive' && ev.strike){ const b = ev.bonus > 0;
    return {cls:'', text: ev.targetDefId ? TX(b ? 'ui.eq2-log-dive' : 'ui.eng32-log-dive0', {unit: nm(ev.attDefId), target: nm(ev.targetDefId), n: ev.bonus}) : TX(b ? 'ui.en7-log-strike-none' : 'ui.eng32-log-dive0-bramble', {unit: nm(ev.attDefId), n: ev.bonus})}; }
  if(ev.type === 'evaded' && (ev.reason === 'aloft' || ev.reason === 'under')) return {cls:'', text: TX('ui.en7-log-miss', {att: nm(ev.attDefId), unit: nm(ev.targetDefId)})};
  if(ev.type === 'evaded' && ev.reason === 'ritual') return {cls:'', text: TX('ui.rc1-log-ritual', {att: nm(ev.attDefId), unit: nm(ev.targetDefId)})};
  return null;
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
function qsSinkN(c){ if(!c || !(c.hp > 0) || !matchState || matchState.over) return 0; const fr = matchFieldRules(matchState) || {}; if(!fr.quicksand) return 0;
  const n = fr.quicksand === true ? 2 : (Number(fr.quicksand) > 0 ? Number(fr.quicksand) : 2); if(c.hp >= n) return 0;
  const d = getCardDefs()[c.defId] || {}, e = d.effects || {}; if(e.flying || (Array.isArray(d.archetypes) && d.archetypes.includes('Structure')) || d.type === 'Structure' || d.cardType === 'structure') return 0; return n; }
function funkyBanner(){
  const bf = document.getElementById('battlefieldEl'); if(!bf || !fxAtLeast('low')) return;
  const b = document.createElement('div'); b.className = 'tfx-banner tfx-funky'; b.setAttribute('aria-hidden', 'true');
  b.innerHTML = `${FIELD2.funkySpores.icon} ${textFxHTML(FIELD2.funkySpores.name, 'dance')}`;
  bf.appendChild(b); setTimeout(()=> b.remove(), (window.FX && FX.V ? FX.V.FUNKY_WARP_MS : 900) + 700);
}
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
function tf20Rings(ev, color, mud){
  if(!vfx7Draws()) return; const cols = ev.cols || [];
  cols.forEach((sl, i)=> [1, 2].forEach(pid=>{ const u = tiles1UnitAt(pid, sl), el = w2CellEl(pid, sl) || (u && boardCardEl(u.uid)); if(!el) return;
    if(mud){ if(!u) cd1MudSplat(el); return; }
    tf20Ring(el, color, 90*i + 40*(pid - 1)); }));
}
function sk2LogText(ev, nm){
  if(!ev) return null;
  if(ev.type === 'sk2'){ const name = nm(ev.defId);
    if(ev.kind === 'harvest') return {cls:'gold', text: ev.forced ? TX('ui.sk2-log-harvest-forced', {name, n: ev.amount}) : TX('ui.sk2-log-harvest', {name, n: ev.amount})};
    if(ev.kind === 'pickpocket') return {cls:'', text:TX('ui.sk2-log-pickpocket', {name, n: ev.amount, target: nm(ev.targetDefId)})};
    if(ev.kind === 'pickpocketRes') return {cls:'gold', text:TX('ui.sk2-log-pickpocket-res', {name, list: sk2ResList(ev.taken)})};
    if(ev.kind === 'sabotage') return {cls:'', text:TX('ui.sk2-log-sabotage', {name, list: sk2ResList(ev.lost)})};
    if(ev.kind === 'arson') return {cls:'', text:TX('ui.sk2-log-arson', {name, n: ev.amount})};
    if(ev.kind === 'plunder') return {cls:'gold', text:TX(ev.res === 'lumber' ? 'ui.econ-log-plunder-lumber' : 'ui.econ-log-plunder', {name, n: ev.amount})};
    if(ev.kind === 'fortify') return {cls:'', text:TX('ui.sk2-log-fortify', {name})};
    if(ev.kind === 'noRoom') return {cls:'', text:TX('ui.sk2-log-no-room', {name})};
    if(ev.kind === 'disarmFull') return {cls:'', text:TX('ui.sk2-log-disarm-full', {name})};
    if(ev.kind === 'disarm') return {cls:'gold', text: ev.lone ? TX('ui.sk2-log-disarm', {name, item: nm(ev.equipDefId)}) : TX('ui.sk2-log-disarm-from', {name, item: nm(ev.equipDefId), target: nm(ev.targetDefId)})};
    if(ev.kind === 'pay') return {cls:'', text:TX('ui.sk2-log-pay', {name, list: sk2ResList(ev.price)})};
    if(ev.kind === 'cantPay') return {cls:'', text:TX('ui.sk2-log-cant-pay', {name, list: sk2ResList(ev.price)})};
    return null; }
  if(ev.type === 'statusFx' && (ev.kind === 'sk2Scavenge' || ev.kind === 'sk2Salvage')){ const name = nm(ev.attDefId), stone = ev.kind === 'sk2Salvage';
    if(ev.gain > 0) return {cls:'gold', text: stone ? TX('ui.sk2-log-salvage-stone', {name, n: ev.gain}) : TX('ui.sk2-log-scavenge-lumber', {name, n: ev.gain})};
    return {cls:'', text: stone ? TX('ui.sk2-log-salvage', {name, total: ev.total}) : TX('ui.sk2-log-scavenge', {name, total: ev.total})}; }
  if(ev.type === 'equipLaid' && ev.forged) return {cls:'', text:TX('ui.sk2-log-forge', {name: nm(ev.byDefId), item: nm(ev.equipDefId)})};
  if(ev.type === 'statusFx' && ev.kind === 'transform') return {cls:'gold', text: ev.name && ev.name !== 'lycanthropy' && TRANSFORM_ICON[ev.name] ? TX('ui.log-tf-named', {name: nm(ev.attDefId), title: transformPresetName(ev.name)}) : TX('ui.log-transform', {name: nm(ev.attDefId)})};
  if(ev.type === 'crown'){ const who = ev.defId ? nm(ev.defId) : '', from = ev.fromDefId ? nm(ev.fromDefId) : '';
    if(ev.kind === 'take') return {cls:'gold', text:TX('ui.log-crown-take', {name: who})};
    if(ev.kind === 'drop') return {cls:'', text: who ? TX('ui.log-crown-drop', {name: who}) : TX('ui.log-crown-drop-gone')};
    if(ev.kind === 'pickup') return {cls:'gold', text:TX('ui.log-crown-pickup', {name: who})};
    if(ev.kind === 'liege') return {cls:'gold', text:TX('ui.log-crown-liege', {name: who})};
    if(ev.kind === 'steal') return {cls:'gold', text:TX('ui.log-crown-steal', {name: who, from})};
    if(ev.kind === 'fade') return {cls:'gold', text:TX('ui.log-crown-fade', {n: ev.gold || 0})};
    return null; }
  if(ev.type === 'gold') return ev.why === 'tribute' ? {cls:'gold', text:TX('ui.log-tribute', {name: nm(ev.defId), n: ev.amount})} : ev.defId ? {cls:'gold', text:TX('ui.log-econ-gold', {name: nm(ev.defId), n: ev.amount})} : null;
  if(ev.type === 'statusFx' && ev.kind === 'sk2Berry') return {cls:'', text:TX('ui.sk2-log-berry', {name: nm(ev.attDefId), total: ev.total})};
  if(ev.type === 'statusFx' && ev.kind === 'sk2BerryEat') return {cls:'', text:''};
  if(ev.type === 'heal' && ev.cause === 'repair') return {cls:'heal', text:TX('ui.sk2-log-repair', {name: nm(ev.attDefId), target: nm(ev.targetDefId), n: ev.amount})};
  if(ev.type === 'heal' && ev.cause === 'forage') return {cls:'heal', text:TX('ui.sk2-log-forage', {name: nm(ev.attDefId), target: nm(ev.targetDefId), n: ev.amount})};
  if(ev.type === 'rebuild' && ev.repair) return {cls:'heal', text:TX('ui.sk2-log-repair-bramble', {name: nm(ev.defId), n: ev.amount})};
  if(ev.type === 'skipTurn' && ev.reason === 'milling') return {cls:'', text:TX('ui.sk2-log-mill-holds', {name: nm(ev.defId)})};
  return null;
}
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
function w2LiveCreatures(pl){ return ['left','center','right'].some(s=> (pl.row[s]||[]).some(c=> c && !c.gap && c.hp > 0 && !c.cageOf && !((getCardDefs()[c.defId]||{}).archetypes||[]).includes('Structure'))); }
function enemySurrendersNow(m){ const e = m.players[2], me = m.players[1]; return !e.deck.length && !e.hand.some(h=> m.engine.canPlay(e, h.defId, h.uid)) && !w2LiveCreatures(e) && w2LiveCreatures(me); }
function eggCrackVfx(x, y){
  if(fxLevel() === 'none') return;
  const mk = (txt, cls)=>{ const d = document.createElement('div'); d.className = 'egg-crack-bit ' + (cls||''); d.textContent = txt; d.setAttribute('aria-hidden', 'true'); Object.assign(d.style, {left:x + 'px', top:y + 'px'}); document.body.appendChild(d); return d; };
  const a = mk('🥚', 'half-l'), b = mk('🥚', 'half-r');
  if(!hasGsap() || reducedMotion()){ setTimeout(()=>{ a.remove(); b.remove(); }, 400); return; }
  gsap.to(a, {x:-34, y:-18, rotation:-60, opacity:0, duration:.6, ease:'power2.out', onComplete:()=> a.remove()});
  gsap.to(b, {x:34, y:-18, rotation:60, opacity:0, duration:.6, ease:'power2.out', onComplete:()=> b.remove()});
  for(let i = 0; i < 6; i++){ const c = mk('•', 'chip'); gsap.to(c, {x:(Math.random()*2 - 1)*50, y:-10 - Math.random()*40, opacity:0, duration:.5 + Math.random()*.3, ease:'power2.out', onComplete:()=> c.remove()}); }
}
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
function en2Knock(el, ang, k){ if(!hasGsap() || !el) return; const t = el.querySelector('.card-tile') || el; k = k || 1; const dx = Math.cos(ang*Math.PI/180)*8*k, dy = Math.sin(ang*Math.PI/180)*8*k;
  gsap.timeline().to(t, {x:dx, y:dy, duration:.06, ease:'power2.out'}).to(t, {x:0, y:0, duration:.4, ease:'elastic.out(1, 0.45)', clearProps:'transform'}); }
function vis3BlockPulse(el){
  if(!el || !hasGsap() || reducedMotion() || !fxAtLeast('low')) return;
  const t = el.querySelector('.card-tile') || el, c = en2Ctr(t);
  try{ t.animate([{translate:'0 0'}, {translate:'-8px 0'}, {translate:'8px 0'}, {translate:'-7px 0'}, {translate:'7px 0'}, {translate:'-4px 0'}, {translate:'4px 0'}, {translate:'0 0'}], {duration:440, easing:'linear'}); }catch(e){}
  try{ t.animate([{filter:'brightness(1)'}, {filter:'brightness(1.5) saturate(1.2)'}, {filter:'brightness(1)'}], {duration:460, easing:'ease-out'}); }catch(e){}
  [0, .14].forEach((d, i)=>{ const a = en2Layer('', 'vis3-block-aura' + (i ? ' vis4-block-aura-2' : '')); gsap.set(a, {x:c.x, y:c.y, xPercent:-50, yPercent:-50, width:c.w, height:c.h, opacity:0, scale:1});
    gsap.timeline({onComplete:()=> a.remove()}).to(a, {opacity:1, duration:.05}, d).to(a, {scale: i ? 1.62 : 1.42, opacity:0, duration:.66, ease:'power2.out'}, d + .05); });
  try{ SoundKit.markArmor ? SoundKit.markArmor() : SoundKit.clang(); }catch(e){}
}
function en2Snap(cl, at, tl){ tl.to(cl.top, {rotation:-26, svgOrigin:'12 26', duration:.08, ease:'power2.out'}, at).to(cl.bot, {rotation:22, svgOrigin:'12 26', duration:.08, ease:'power2.out'}, at)
  .to([cl.top, cl.bot], {rotation:0, svgOrigin:'12 26', duration:.07, ease:'power3.in'}, at + .1); }
function en2Vfx(ev){
  if(!ev || !matchState) return; en2PatchInFlight();
  const defs = getCardDefs();
  if((ev.type === 'hit' || ev.type === 'hitHQ') && ev.liveAtk != null && ev.attUid != null && !ev.ranged){ const el = boardCardEl(ev.attUid), d = defs[ev.attDefId] || {};
    const a = el && el.querySelector('.stats .atk'); if(a && !(Number(d.attack) <= 0 && ev.liveAtk <= 0)) a.innerHTML = atkLabelHTML(ev.liveAtk, d.attack, d); }
  if((ev.type === 'hit' || ev.type === 'evaded'  ) && ev.guardianRedirect && ev.guardedUid != null) en2GuardStepIn(ev);
  if(ev.type === 'boomerangReturn' && ev.thrownBy == null){ if(matchState) matchState.boomerangBack = null; en2BoomOrphanFlight(ev); }
  if(ev.type === 'play' && !ev.reserve && ev.uid != null && ((defs[ev.defId] || {}).fx || {}).play === 'crabClack'){ const u = ev.uid; setTimeout(()=> en2CrabClack(boardCardEl(u)), 620); }
  if(ev.type === 'hit' && !ev.ranged && ((defs[ev.attDefId] || {}).fx || {}).attack === 'crabClaw'){ const am = animMs(); en2CrabClawHit(boardCardEl(ev.attUid), boardCardEl(ev.targetUid), am.windup + am.impactPad); }
}
function en3BoomMissThrow(ev){
  const a = boardCardEl(ev.uid), t = ev.castle ? hqTileEl(ev.targetSide) : (ev.targetUid != null ? boardCardEl(ev.targetUid) : null); if(!a || !t) return;
  const r = t.getBoundingClientRect(), side = (a.getBoundingClientRect().left + a.getBoundingClientRect().width/2) > (r.left + r.width/2) ? -1 : 1;
  const ghost = document.createElement('div'); ghost.className = 'en3-boom-miss-at'; ghost.setAttribute('aria-hidden', 'true');
  ghost.style.cssText = `position:fixed; left:${r.left + side * r.width * .62}px; top:${r.top + r.height * .1}px; width:${r.width}px; height:${r.height * .8}px; pointer-events:none; opacity:0;`;
  document.body.appendChild(ghost); setTimeout(()=> ghost.remove(), 2600);
  const key = String(ev.uid), go = ()=>{ try{ SoundKit.boomerangWhirr(); }catch(e){}
    if(ev.castle) en2BoomCastleThrow(a, ghost, {flight:420, key});
    else if(window.SkillFX && (SkillFX.boomerangThrow || SkillFX.boomerang)) (SkillFX.boomerangThrow || SkillFX.boomerang)(a, ghost, {flight:420, key}); };
  setTimeout(go, Math.max(0, animMs().windup - 60));
  setTimeout(()=>{ try{ floatText(a, TX('ui.en3-float-boom-miss'), 'quick'); }catch(e){} }, Math.max(0, animMs().windup + 120));
}
function en3RampartVfx(ev){
  const am = animMs(), at = am.windup + am.impactPad, rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid];
  const dies = !!(rc && (rc.hp||0) - (ev.dmg||0) <= 0);
  try{ vis3RampartStep(ev, at, dies); }catch(e){}
  if(rc) rc.hp = Math.max(0, (rc.hp||0) - (ev.dmg||0));
  setTimeout(()=>{ const u = boardCardEl(ev.uid), c = hqTileEl(ev.side); if(!u) return;
    if(c && hasGsap() && !reducedMotion() && fxAtLeast('low')){ const p = en2Ctr(c), q = en2Ctr(u), L = Math.hypot(q.x - p.x, q.y - p.y), ang = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI;
      const st = en2Layer('', 'en3-rampart-streak'); gsap.set(st, {x:p.x, y:p.y, width:L, height:6, rotation:ang, transformOrigin:'0% 50%', yPercent:-50, scaleX:0, opacity:1});
      gsap.timeline({onComplete:()=> st.remove()}).to(st, {scaleX:1, duration:.16, ease:'power2.out'}).to(st, {opacity:0, duration:.28}); }
    try{ if(reducedMotion() || !fxAtLeast('low')) shakeEl(u);   tintPulse(u, 'en3-rampart-pulse'); dnFloat(u, ev.dmg||0, {mods: ev.mods}); floatText(u, '🚧', 'buff'); }catch(e){}
    try{ updateCardHpDisplay(ev.uid); }catch(e){} }, at);
}
function en4ImpactMs(){ const am = animMs(); return am.windup + am.impactPad; }
function en4GreaterPoisonVfx(ev){
  const rc = matchState.replayCards && matchState.replayCards[ev.targetUid]; if(rc){ rc.gpoison = ev.total|0; rc.poison = ev.poison|0; }
  setTimeout(()=>{ const el = boardCardEl(ev.targetUid); if(!el) return; try{ updateCardStatusDisplay(ev.targetUid); }catch(e){}
    try{ floatText(el, ev.converted > 0 ? TX('ui.en4-float-gp-conv', {n: ev.converted}) : TX('ui.en4-float-gp', {n: ev.amount||1}), 'poison'); tintPulse(el, 'en4-gp-pulse'); SoundKit.poisonApply && SoundKit.poisonApply(); }catch(e){}
    if(hasGsap() && !reducedMotion() && fxAtLeast('low')){ const c = en2Ctr(el), sk = en2Layer('💀', 'en4-gp-skull'); gsap.set(sk, {x:c.x, y:c.y, xPercent:-50, yPercent:-50, scale:.3, opacity:0});
      gsap.timeline({onComplete:()=> sk.remove()}).to(sk, {scale:1.2, opacity:1, duration:.16, ease:'back.out(2.2)'}).to(sk, {scale:1, duration:.1}).to(sk, {opacity:0, y:'-=14', duration:.34, delay:.2}); } }, en4ImpactMs());
}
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
function fx1206Ring(x, y, kind, s1, ms, delay, flat){ const f = flat ? .32 : 1, S = v=> `scale(${v}, ${(v*f).toFixed(2)})`;
  const e = fx1206Node('fx1206-ring', x, y, [{transform:S(.35), opacity:0}, {transform:S(.8), opacity:1, offset:.25}, {transform:S(s1), opacity:0}], ms, delay); e.style.setProperty('--c', FX1206[kind].c); return e; }
function fx1206Flash(el, kind){ const t = fx1206Pip(el, kind) || (el && el.querySelector && el.querySelector('.badges:not(.only-bounty)')) || el; if(!t || !t.classList) return;
  t.style.setProperty('--f12c', FX1206[kind].c); t.classList.add('fxv-f12-flash'); fx1206Later(()=>{ t.classList.remove('fxv-f12-flash'); t.style.removeProperty('--f12c'); }, 250); }
function fx1206FoeSlot(){ const p = document.getElementById('hudDevilryPillEnemy'); if(p && p.getBoundingClientRect().width) return p;
  const bf = document.getElementById('battlefieldEl'), box = document.getElementById('fieldResEnemy'); if(!bf) return null; const br = bf.getBoundingClientRect(), r = box ? box.getBoundingClientRect() : {width:0, height:0}, w = innerWidth < 700 ? 44 : 60;
  return {x:(r.width > 0 ? r.left : br.left + 12) + w*.6, y:(r.height > 0 ? r.bottom : br.top + 36) + 10 + w*.62}; }
function cd1IsSlam(ev, kill){ const d = (ev && ev.dmg) || 0; return !!(ev && ev.type === 'hit' && !ev.armorBlocked && d > 0 && (d >= CD1_SLAM_DMG || kill)); }
function cd1Slam(ev, el, kill){
  if(!el || !cd1IsSlam(ev, kill)) return 0;
  if(!cd1Calm()) hitStop(cd1StopMs(ev.dmg, kill));
  if(vfx7Draws()){ cd1Flash(el, kill); cd1Kick(el, ev.dmg, kill); }
  return 1;
}
function cd1TileHTML(kind){ return CD1_TILE_LIVE[kind] ? `<span class="cd1-tile cd1-t-${kind}" aria-hidden="true"></span>` : ''; }
function vfxcWordColour(raw){ const t = String(raw || ''); if(t.length > 24 || !/[A-Za-z]{3}/.test(t)) return null; for(const [re, c] of VFXC_WORDS) if(re.test(t)) return c; return null; }
function vfxcTag(el, text, c, ms){
  if(!el || !fxAtLeast('low') || document.hidden || !document.body.animate) return null; const t = (el.querySelector && el.querySelector('.card-tile')) || el, r = t.getBoundingClientRect(); if(!r.width) return null;
  vfxcLive.a = vfxcLive.a.filter(x=> x.isConnected); if(vfxcLive.a.length >= 28) return null;
  const sp = vfx7Speed(), still = reducedMotion(), lane = vfxcLane(el, still), top0 = el.closest && el.closest('#rowEnemy, [data-row="enemy"]') ? .12 : .4;
  const kf = VFXC_RISE.map(([o, y], i)=> ({transform:`translateY(${still ? 0 : -y}px) scale(${i ? i === 1 ? 1.08 : 1 : .6})`, opacity:i && i < VFXC_RISE.length - 1 ? 1 : 0, offset:o}));
  const e = fx1206Node('vfxc-tag', r.left + r.width/2 + (lane % 2 ? 1 : -1)*Math.ceil(lane/2)*10, r.top + r.height*top0 + vfxcLaneY(el) + 10, kf, 870/sp, 0, text, 'linear');
  e.style.setProperty('--c', c); vfxcLive.a.push(e); return e;
}
function vfxcCaveEcho(el, crit){
  if(!crit || !el || !vfx7Draws()) return 0; const m = matchState, ids = (m && (m._vfx7 || (m._vfx7 = vfx7LooksFor(m)))) || [];
  if(!(vfxcMapNo() === 33 || ids.includes('echoes') || ids.includes('caveIn'))) return 0;
  vfx7Later(el, r=>{ const [x, y] = vfxcMid(r); vfxcN('fx1206-ring', x, y, [[0, 0, .6, 0], [0, 0, 1.4, .8], [0, 0, 5, 0]], 760/vfx7Speed(), 140/vfx7Speed(), {c:'#c9d4ff'}); }); return 1;
}
function vfxcRoundTag(ev){
  const m = matchState; if(!ev || ev.type !== 'roundStart' || !m || m.testKit || m.over || !vfx7Draws()) return null;
  const bf = document.getElementById('battlefieldEl'), r = bf && bf.getBoundingClientRect(); if(!r || !r.width) return null;
  const w = VFXC_WASH[currentTimeOfDay()] || VFXC_WASH.day, sp = vfx7Speed();
  const e = vfxcN('vfxc-tag', r.left + r.width/2, r.top + 20, [[0, -8, .7, 0], [0, 0, 1.05, 1], [0, 0, 1, 1], [0, 4, 1, 0]], 1300/sp, 120/sp, {c:w[0], text:'Round ' + (ev.round | 0)});
  if(e){ e.style.background = `linear-gradient(90deg, ${w[0]}, ${w[1]})`; e.dataset.tod = currentTimeOfDay(); } return e;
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
function vfxfLook(fam, a, t, bonus, hit){
  const L = VFXF_LOOKS[fam]; if(!L || !a || !t || !vfx7Draws()) return 0;
  const n = vfxcK(Math.min(16, 4 + 2*Math.max(0, bonus || 0))), sp = vfx7Speed(), T = Math.min(520, Math.max(120, hit || 420)); let ra = null;
  vfx7Later(a, r=>{ ra = r; }); vfx7Later(t, rb=>{ if(ra) L(ra, rb, n, T, sp, Math.min(1.5, Math.max(1, rb.width/80))); });
  return n;
}
function av1CineUpkeep(events, m){ const ev = (events || []).find(e=> av1CinePlan(m, av1CineOf(e))); return ev ? av1CinePlay(ev, m) : av1CinePlay(null, m); }
function av1CineArrivalIdx(events, m){ return (events || []).findIndex(e=> av1CinePlan(m, av1CineOf(e))); }
function loadRecentOpponents(){ try{ return JSON.parse(localStorage.getItem(RECENT_OPP_KEY)||'[]') || []; }catch(e){ return []; } }
function renderSim(){
  const root = document.getElementById('view-sim');
  root.innerHTML = recentOpponentsPanelHTML() + `
    <div class="panel"><h2>Run the simulation</h2>
      <p class="panel-sub" id="simDeckSummary">Deck A: ${deckTotal(simDecks.A)} cards vs Deck B: ${deckTotal(simDecks.B)} cards</p>
      <div class="run-row">
        <label>Games: <input type="number" id="nInput" value="10000" min="1" max="2000000"></label>
        <button class="btn small" data-preset="1000" aria-label="1,000 games">1k</button>
        <button class="btn small" data-preset="10000" aria-label="10,000 games">10k</button>
        <button class="btn small" data-preset="100000" aria-label="100,000 games">100k</button>
        <button class="btn primary" id="runBtn">▶ Run</button>
      </div>
      <p class="run-error" id="simRunError" hidden></p>
      <progress id="runProgress" value="0" max="1" hidden></progress>
      <div id="resultsPanel" hidden>
        <div class="win-bar" id="winBar"></div>
        <p id="resultsSummary" style="font-size:13px; color:var(--ink-muted);"></p>
        <p class="hint-text">Win% Played / Influence are colored by how extreme they are — near-50% (or near-0 Influence) is normal; the further toward either 0% or 100% a card's number gets, the stronger the color, and a genuine outlier (≥90% or ≤10% Win% Played) goes rainbow. Click a column header to sort.</p>
        <div class="table-wrap"><table class="results" id="resultsTable"></table></div>
      </div>
    </div>
    <div class="panel"><h2>🥊 Solo Power Test</h2>
      <p class="panel-sub">Tests every card on a typical 3v3 board. <b>Effective Score</b> = combat impact (damage dealt + damage soaked, plus lethality/bramble-pressure/lumber bonuses) ÷ lumber cost — higher is better value.</p>
      <div class="run-row">
        <label>Rounds/trial: <input type="number" id="ptRounds" value="10" min="5" max="50" class="w-56"></label>
        <label>Trials/card: <input type="number" id="ptTrials" value="15" min="1" max="200" class="w-56"></label>
        <button class="btn primary" id="ptRunBtn">🥊 Run Power Test (all cards)</button>
      </div>
      <progress id="ptProgress" value="0" max="1" hidden></progress>
      <div id="ptResultsPanel" hidden>
        <div class="run-row" style="margin-top:4px;">
          <label>Type filter: <select id="ptFilterType"><option value="">All types</option>${cardTypeNames().map(a=>`<option value="${a}">${ARCHETYPE_ICON[a]||'🌰'} ${a}</option>`).join('')}</select></label>
          <label>Availability: <select id="ptFilterLock"><option value="">All cards</option><option value="locked">Locked only</option><option value="unlocked">Unlocked only</option></select></label>
        </div>
        <p class="hint-text">Effective Score color scale: pink below 25, green at 25, trending red toward 100, trending black toward 999. Click a column header to sort.</p>
        <div class="table-wrap"><table class="results" id="ptResultsTable"></table></div>
      </div>
    </div>
    <div class="panel"><h2>Deck builders</h2>
      <!-- 2026-09-16 follow-up: "Run Myriad Simulation" relabeled to "Set Myriad Deck" (all
           it actually does is POPULATE both decks with one of every draftable card — running
           the simulation itself is still the ▶ Run button above) and moved down here to sit
           with the deck editor, alongside each deck's own Reset button, since both are
           deck-CONTENT actions rather than simulation-RUN actions. -->
      <div class="run-row" style="margin-bottom:10px;">
        <button class="btn primary" id="myriadBtn">🌌 Set Myriad Deck</button>
        <!-- Item #1 (2026-09-18): "Set Myriad Deck should have a toggle 'unlocked' only or
             'all'" — a plain two-option select next to the button; getMyriadIds() reads
             myriadIncludeLocked, so re-clicking "Set Myriad Deck" after flipping this re-fills
             both decks against the new roster (it doesn't auto-refill on its own — same
             one-shot-action convention the button itself already has). -->
        <label style="font-size:12px;">Roster: <select id="myriadLockFilter">
          <option value="unlocked"${myriadIncludeLocked?'':' selected'}>Unlocked only</option>
          <option value="all"${myriadIncludeLocked?' selected':''}>All cards</option>
        </select></label>
        <span class="hint-text">Fills BOTH decks below with one copy of every ${myriadIncludeLocked?'':'unlocked '}draftable card, for a full-roster simulation run.</span>
      </div>
      <div class="deck-cols">
        ${simDeckColHTML('A','Deck A')}
        ${simDeckColHTML('B','Deck B')}
      </div>
    </div>`;
  document.getElementById('myriadBtn').addEventListener('click', ()=>{ applyMyriad(); updateSimDeckSummary(); });
  const myriadLockFilter = document.getElementById('myriadLockFilter');
  if(myriadLockFilter) myriadLockFilter.addEventListener('change', (e)=>{
    const wasMyriadActive = simMyriadActive();
    myriadIncludeLocked = e.target.value==='all';
    if(wasMyriadActive){ applyMyriad(); updateSimDeckSummary(); } else { renderSim(); }
  });
  document.querySelectorAll('[data-reset-deck]').forEach(b=> b.addEventListener('click', ()=>{
    const side = b.getAttribute('data-reset-deck');
    simDecks[side] = {};
    renderSimPools();
  }));
  document.querySelectorAll('[data-pvp-test-deck]').forEach(sel=> sel.addEventListener('change', ()=>{ const d = sel.value === '' ? null : PVP_TEST_DECKS[+sel.value]; if(!d) return; simDecks[sel.dataset.pvpTestDeck] = Object.assign({}, d.cards); renderSimPools(); updateSimDeckSummary(); }));
  document.querySelectorAll('[data-preset]').forEach(b=> b.addEventListener('click', ()=>{ document.getElementById('nInput').value = b.getAttribute('data-preset'); }));
  document.getElementById('runBtn').addEventListener('click', runSimulation);
  wireRecentOpponents();
  document.getElementById('ptRunBtn').addEventListener('click', runPowerTest);
  const ptFilterType = document.getElementById('ptFilterType'), ptFilterLock = document.getElementById('ptFilterLock');
  if(ptFilterType) ptFilterType.addEventListener('change', renderPowerResults);
  if(ptFilterLock) ptFilterLock.addEventListener('change', renderPowerResults);
  if(powerResults) renderPowerResults();
  renderSimPools();
}
function renderPowerResults(){
  const panel = document.getElementById('ptResultsPanel'); if(!panel || !powerResults) return;
  panel.hidden = false;
  const typeFilter = document.getElementById('ptFilterType');
  const lockFilter = document.getElementById('ptFilterLock');
  const tv = typeFilter ? typeFilter.value : '';
  const lv = lockFilter ? lockFilter.value : '';
  let rows = powerResults;
  if(tv) rows = rows.filter(r=> r.archetypes.includes(tv));
  if(lv==='locked') rows = rows.filter(r=> r.locked);
  else if(lv==='unlocked') rows = rows.filter(r=> !r.locked);
  const cols = [['name','Card'],['archetypes','Type'],['locked','Availability'],['score','Effective Score'],['cost','Lumber Cost'],['lumberGen','Lumber Generated'],['dmgDone','Effective Damage Done'],['dmgTaken','Effective Damage Taken'],['lethalityPct','Lethality Ratio%'],['castleDmgT5','Bramble Damage (Turn 5)']];
  const table = document.getElementById('ptResultsTable');
  table.innerHTML = `<thead><tr>${cols.map(([k,l])=>`<th data-sort="${k}">${l}</th>`).join('')}</tr></thead><tbody>${powerRowsHTML(rows)}</tbody>`;
  table.querySelectorAll('th').forEach(th=> th.addEventListener('click', ()=>{
    const key = th.getAttribute('data-sort');
    rows.sort((a,b)=> typeof a[key]==='string' ? String(a[key]).localeCompare(String(b[key])) : (Number(b[key])-Number(a[key])));
    table.querySelector('tbody').innerHTML = powerRowsHTML(rows);
  }));
}
function simDeckColHTML(side, label){
  return `<div class="deck-col">
    <h3 style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">${label} <span style="font-weight:400; font-size:12px; color:var(--ink-muted);" id="count${side}">${deckTotal(simDecks[side])} cards</span>
      <button class="btn small ghost" data-reset-deck="${side}" title="Clear this deck back to empty" style="margin-left:auto;">↺ Reset</button>
    </h3>
    ${PVP_TEST_DECKS.length ? `<select data-pvp-test-deck="${side}" aria-label="PvP test deck" style="width:100%; margin-bottom:8px;"><option value="">PvP test deck…</option>${PVP_TEST_DECKS.map((d, i)=> `<option value="${i}">${escapeHtml(d.id + ' · ' + d.name)}</option>`).join('')}</select>` : ''  }
    <div class="deck-list-mini" id="deckList${side}"></div>
    <input data-text-filter autocomplete="off" type="text" placeholder="Filter pool…" id="poolFilter${side}" style="width:100%; margin-bottom:8px; padding:6px 8px; border:1px solid var(--surface-border); border-radius:8px;">
    <div class="pool-grid" id="pool${side}"></div>
  </div>`;
}
function simMyriadActive(){
  const ids = getMyriadIds();
  if(!ids.length) return false;
  return ['A','B'].every(side=> ids.every(id=> simDecks[side][id]===1) && Object.keys(simDecks[side]).length===ids.length);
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
function statColorClassForInfluence(frac){
  const pp = frac*100;
  const a = Math.abs(pp);
  if(a>=20) return 'stat-rainbow';
  if(pp>=10) return 'stat-great';
  if(pp>=5) return 'stat-good';
  if(pp>=1.5) return 'stat-mild-good';
  if(pp>=-1.5) return 'stat-normal';
  if(pp>=-5) return 'stat-mild-bad';
  if(pp>=-10) return 'stat-bad';
  return 'stat-terrible';
}
function forgeCopyDef(id, sel){ if(!sel || !copyModelOn() || !(myCardCopies[id]||[]).length) return sel; const uid = forgeUid(id), L = forgeCopyLevel(id, uid); let gem; try{ gem = socketGemOfCopy(id, copyByUid(id, uid)); }catch(e){ gem = undefined; } const d = copyDefAt(id, L, gem); return d ? Object.assign({}, d, {id}) : sel; }
function forgeCopyBreakdown(id){
  const m = new Map(); ((typeof myCardCopies !== 'undefined' && myCardCopies[id]) || []).forEach(c=>{ const t = forgeCopyTreatment(c); m.set(t, (m.get(t) || 0) + 1); });
  return [...m.entries()].sort((x, y)=> y[1] - x[1]).map(([t, n])=> t + ' ×' + n).join(', ');
}
function openForgeCopySheet(id){
  const defs = getCardDefs(), d = defs[id], a = myCardCopies[id] || []; if(!d || a.length < 2) return;
  const groups = forgeCopyGroups(id); if(!groups.length) return;
  document.querySelectorAll('.ux-fcs-ov').forEach(x=> x.remove());
  const cur = forgeAnvilCopyUid(id);
  let inDeck = 0; try{ inDeck = Math.max(0, ((myDecks||[]).find(x=> x.id === mainDeckId) || getActiveDeck() || {counts: myDeckCounts}).counts[id] | 0); }catch(e){ inDeck = (myDeckCounts||{})[id] | 0; }
  const deckUids = new Set(copyOrder(id).slice(0, inDeck).map(i=> a[i] && a[i].uid));
  const tile = g=>{ let td = null; try{ td = copyDefAt(id, g.level, socketGemOfCopy(id, g.copy)); }catch(e){ td = null; }
    const show = Object.assign({}, td || d, {id}), cls = [copyFinishClass(d, g.copy), g.copy.shiny ? 'is-shiny' : ''].filter(Boolean).join(' '), on = g.uids.includes(cur);
    return `<button type="button" class="ux-fcs-g ${on ? 'on' : ''}" data-fcs="${escapeAttr(g.key)}" aria-pressed="${on}">
      <span class="ux-fcs-tile">${cardTileHTML(show, {inPlay:true, extraClass: cls})}</span>
      <span class="ux-fcs-lbl"><b>${escapeHtml(TX('ui.nf-copy-level', {n: g.level}))}</b><small>${escapeHtml(g.label)}</small></span>
      ${g.uids.length > 1 ? `<b class="ux-fcs-n">×${g.uids.length}</b>` : ''}${g.uids.some(u=> deckUids.has(u)) ? `<em class="ux-fcs-deck" title="${escapeAttr(TX('ui.nf-copy-deck'))}">⭐</em>` : ''}</button>`; };
  const ov = document.createElement('div'); ov.className = 'modal-overlay bw-centre-dialog ux-fcs-ov';
  ov.innerHTML = `<div class="modal ux-fcs" role="dialog" aria-modal="true" aria-labelledby="uxFcsTitle">
    <div class="modal-head-row"><h2 id="uxFcsTitle">${escapeHtml(d.name)} <small class="ux-fcs-total">×${a.length}</small></h2><button type="button" class="modal-close-btn" data-x aria-label="${escapeAttr(TX('ui.ux-close'))}">✕</button></div>
    <p class="panel-sub ux-fcs-sub"><b>${escapeHtml(TX('ui.nf-copies-title'))}</b> · ${escapeHtml(TX('ui.fg-copies-help'))}</p>
    <div class="ux-fcs-grid">${groups.map(tile).join('')}</div></div>`;
  document.body.appendChild(ov);
  try{ decorateHolo(ov); }catch(e){}
  let closed = false;
  const close = ()=>{ if(closed) return; closed = true; document.removeEventListener('keydown', onKey, true); if(!reducedMotion()){ ov.classList.add('is-out'); setTimeout(()=> ov.remove(), 240); } else ov.remove(); };
  const onKey = e=>{ if(e.key === 'Escape'){ e.stopPropagation(); close(); } };
  document.addEventListener('keydown', onKey, true);
  ov.querySelectorAll('[data-x]').forEach(b=> b.onclick = close);
  ov.onclick = e=>{ if(e.target === ov) close(); };
  ov.querySelectorAll('[data-fcs]').forEach(b=> b.onclick = ()=>{ const g = groups.find(x=> x.key === b.dataset.fcs); if(!g || forgeBusy) return;
    forgeCopyPick = {id, uid: g.uids.includes(cur) ? cur : g.pick}; forgeMeltArmed = null; try{ SoundKit.gadget && SoundKit.gadget(); }catch(e){}
    close(); renderForge(); });
  setTimeout(()=>{ const f = ov.querySelector('.ux-fcs-g.on') || ov.querySelector('.ux-fcs-g'); if(f) try{ f.focus({preventScroll:false}); f.scrollIntoView({block:'nearest'}); }catch(e){} }, 30);
}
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
function scheduleForgeFlareUp(){
  if(forgeFlareTimer) return;
  forgeFlareTimer = setTimeout(()=>{ forgeFlareTimer = null; if(forgeOnScreen()){ forgeFlareUp(); scheduleForgeFlareUp(); } }, 45000 + Math.random()*30000);
}
function wireForgeMateriaBench(root){
  root.querySelectorAll('[data-fmb]').forEach(b=>{ if(b._fmb) return; b._fmb = 1; b.addEventListener('click', ()=>{
    if(b.dataset.fmb === 'hero'){ switchTab(tabOpen('stomp') ? 'stomp' : 'deck'); return; }
    if(b.dataset.fmb === 'open' || b.dataset.fmb === 'close'){ forgeBenchOpen = b.dataset.fmb === 'open'; renderForge(); return; }
    if(craftMateria()) renderForge();
  }); });
}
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
function smithRecipeVisible(r){
  if(adminModeEnabled) return true;
  if(!Object.keys(r.needs).every(id=> myUnlockedCardIds.has(id) || ownedCount(id) > 0)) return false;
  return !craftNeedsHeld(r.out);
}
function dropRankOk(node, mapId, id, opts){
  if(!opts || opts.rank === undefined) return true;
  const need = cardRewardRankFor(mapId, node, id); return !need || rankAtLeast(opts.rank, need);
}
function skirmishDropApplies(node, mapId){
  if(!node || node.tower || node.virtual || baseKind(node.kind || 'skirmish') !== 'skirmish') return false;
  if(nodeRewardCardIds(mapId, node.key).length) return false;
  if(cardRewardTokens(node).length) return false;
  if(nodeFirstClearPacks(mapId, node).length) return false;
  return true;
}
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
function dropShieldBonus(kind){ kind = kind || 'skirmish'; const b = DROP_SHIELD_BONUS[kind] != null ? DROP_SHIELD_BONUS[kind] : DROP_SHIELD_BONUS[baseKind(kind)]; return b || 0; }
function isTicketedDungeonFight(mapId){ try{ return isDailyDungeonMap(CONQUEST_MAPS.find(m=> m.id === mapId)); }catch(e){ return false; } }
function skirmishOwnDropIds(node, mapId){
  if(!node || node.tower || node.virtual || baseKind(node.kind || 'skirmish') !== 'skirmish') return [];
  try{ const defs = getCardDefs(); return nodeFirstClearCardIds(mapId, node.key).filter(id=> typeof rw3IsReward !== 'function' || !rw3IsReward(defs[id]) || copiesOwned(id) < rw3Want(defs[id])); }catch(e){ return []; }
}
function skirmishOwnDropOdds(mapId, node){
  const ids = skirmishOwnDropIds(node, mapId); if(!ids.length) return null;
  const all = nodeCardDropChance(mapId, node, {repeat:true});
  const own = ids.map(id=> ({id, p: SKIRMISH_OWN_REPEAT_DROP / ids.length}));
  return {all, own, pack: Math.max(0, all - own.reduce((t, x)=> t + x.p, 0))};
}
function res3ForgeTabOpen(k, mapOverride){
  if((typeof adminModeEnabled !== 'undefined' && adminModeEnabled) || (typeof devModeEnabled !== 'undefined' && devModeEnabled)) return true;
  const need = mapOverride != null ? mapOverride : RES3_FORGE_TAB_MAP[k]; if(need == null) return true;
  let reach = 999; try{ reach = playerMapReach(); }catch(e){} return reach >= need;
}
function forgeRaidCostHTML(raid, cost){
  const sh = raidShardsOf(raid.id);
  return btnCostHTML({dust: cost.dust, gold: cost.gold}, [{icon: raidShardIcon(raid), need: cost.shards, have: sh, label: raidShardName(raid)}]);
}
function forgeRefineIdx(id){ const uid = forgeUid(id); return uid ? copyIndexByUid(id, uid) : bestCopyIndex(id); }
function socketGemName(k){ const p = gemParts(k); if(p.length > 1) return p.map(socketGemName).join(' + '); const m = socketKind(k); return m ? TX('ui.h1-gem-' + m.id) : String(k || ''); }
function gemFuseHTML(){ const st = materiaStore();
  return `<div class="c3-fuse"><p class="forge-note"><b>${escapeHtml(TX('ui.c3-fuse-title'))}</b> ${escapeHtml(TX('ui.c3-fuse-how'))}</p><div class="ench-grid">${MATERIA_KINDS.map(m=>{ const into = socketKind(m.id + '2');
    return `<button type="button" class="ench-opt" data-gem-fuse="${m.id}" ${gemFuseProblem(m.id) ? 'aria-disabled="true"' : ''}><span class="eo-ico">${m.icon}${m.icon}</span><b>${escapeHtml(TX('ui.c3-fuse-into', {gem: socketGemName(into.id)}))}</b><small>${escapeHtml(socketGemFx(into.id))}</small><span class="eo-have">${escapeHtml(TX('ui.c3-fuse-have', {n: st[m.id]||0, g: st[into.id]||0}))}</span></button>`; }).join('')}</div>
    <p class="forge-note h1-cost-line">${escapeHtml(TX('ui.c3-fuse-cost'))}${btnCostHTML(GEM_FUSE_COST)}</p></div>`; }
function fuseCreditReach(id, L, credit){
  const c = {dust: Math.max(0, (credit && credit.dust) | 0), gold: Math.max(0, (credit && credit.gold) | 0)}; let to = L | 0;
  if(to < 1) return {to, pct: 0};
  while(to < 10){ const raw = levelUpCostRaw(to, id);
    if(c.dust >= raw.dust && c.gold >= raw.gold){ c.dust -= raw.dust; c.gold -= raw.gold; to++; continue; }
    return {to, pct: Math.max(0, Math.min(1, Math.min(raw.dust ? c.dust / raw.dust : 1, raw.gold ? c.gold / raw.gold : 1)))}; }
  return {to, pct: 0};
}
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
function fuseStageAnimation(n){
  return new Promise(resolve=>{
    const stage = document.getElementById('anvilStage'), target = stage && stage.querySelector('.forge-preview-wrap .card-tile');
    const chips = stage ? [...stage.querySelectorAll('.fg-fuse-chip')].reverse().slice(0, Math.max(1, Math.min(6, n | 0))) : [];
    if(!stage || !target || !chips.length || reducedMotion() || !target.animate){ resolve(); return; }
    stage.classList.add('is-fusing');
    const tr = target.getBoundingClientRect(), step = 170;
    chips.forEach((ch, k)=> setTimeout(()=>{
      const r = ch.getBoundingClientRect(), s = r.width / Math.max(1, ch.offsetWidth) || 1;
      const dx = ((tr.left + tr.width / 2) - (r.left + r.width / 2)) / s, dy = ((tr.top + tr.height / 2) - (r.top + r.height / 2)) / s;
      ch.animate([{transform:'translate(0,0) scale(1)', opacity:1}, {transform:`translate(${dx * .6}px, ${dy * .6 - 24}px) scale(.8)`, opacity:1, offset:.55}, {transform:`translate(${dx}px, ${dy}px) scale(.3)`, opacity:0}], {duration: 420, easing:'cubic-bezier(.5,0,.6,1)', fill:'forwards'})
        .onfinish = ()=>{ target.animate([{transform:'scale(1)', filter:'brightness(1)'}, {transform:'scale(1.07)', filter:'brightness(1.6)'}, {transform:'scale(1)', filter:'brightness(1)'}], {duration: 260, easing:'ease-out'}); try{ SoundKit.materiaForm && SoundKit.materiaForm(); }catch(e){} };
    }, k * step));
    setTimeout(()=>{ stage.classList.remove('is-fusing'); stage.classList.add('is-fused'); setTimeout(()=>{ stage.classList.remove('is-fused'); resolve(); }, 520); }, chips.length * step + 420);
  });
}
function forgeReinforceHTML(){
  const list = reinforceList(); if(!list.length) return `<div class="fg-rf"><p class="panel-sub">${escapeHtml(TX('ui.fg-rf-none'))}</p></div>`;
  const id = reinforcePickId(list), ch = CHARACTER_DEFS[id], p = reinforcePreview(id), lc = castleLeveled(ch, p.L);
  const tile = (c, L, extra)=> cardTileHTML(Object.assign({}, castleLeveled(c, L), {icon: c.icon || '🏰'}), {isCastle:true, inPlay:true, extraClass: extra || ''});
  const btn = p.atMax ? `<p class="forge-note forge-done">${escapeHtml(TX('ui.fg-rf-max'))}</p>`
    : `<button type="button" class="btn primary forge-act fg-rf-go" id="fgReinforceBtn" data-rf-id="${escapeAttr(id)}" ${p.ok ? '' : 'aria-disabled="true"'}>${p.breaking ? '💥' : '🧱'} ${escapeHtml(p.breaking ? TX('ui.fg-rf-break', {n: p.L + 1}) : TX('ui.fg-rf-to', {n: p.L + 1}))}${btnCostHTML({blossoms: p.cost.blossoms, dust: p.cost.dust, gold: p.cost.gold, mats: p.cost.mats})}</button>`;
  return `<div class="fg-rf" role="region" aria-label="${escapeAttr(TX('ui.fg-reinforce-tab'))}">
    <div class="fg-rf-main">
      <div class="fg-rf-stage" id="rfStage"><div class="fg-rf-glow" aria-hidden="true"></div><div class="fg-rf-big">${tile(ch, p.L, 'fg-rf-tile')}</div><span class="fg-rf-lv">${escapeHtml(TX('ui.nf-copy-level', {n: p.L}))}</span></div>
      <div class="fg-rf-info">
        <h3 class="fg-rf-name">${escapeHtml(ch.name)}${id === myCharacterId ? ` <small class="fg-rf-yours">⭐ ${escapeHtml(TX('ui.fg-rf-yours'))}</small>` : ''}</h3>
        <div class="fg-rf-stats">
          <div class="fg-rf-stat"><span class="k">${escapeHtml(TX('ui.fg-rf-level'))}</span><b>${p.L}</b>${p.atMax ? '' : `<i aria-hidden="true">→</i><b class="up">${p.L + 1}</b>`}<small>/ ${p.cap}</small></div>
          <div class="fg-rf-stat hp"><span class="k">❤ ${escapeHtml(TX('ui.fg-rf-health'))}</span><b>${p.health.now}</b>${p.atMax ? '' : `<i aria-hidden="true">→</i><b class="up">${p.health.next}</b><small>+${p.health.next - p.health.now}</small>`}</div>
        </div>
        <p class="fg-rf-passive">${escapeHtml(characterDescHTML(lc))}</p>
        ${p.gate ? `<p class="forge-note forge-gate">🗺️ ${escapeHtml(TX('ui.fg-rf-gate', {n: p.gate}))}</p>` : ''}
        ${btn}
        ${p.credit && (p.credit.blossoms || p.credit.dust || p.credit.gold) ? `<p class="forge-note">🧩 ${escapeHtml(TX('ui.fg-rf-credit', {dust: p.credit.dust, gold: p.credit.gold}))}${p.credit.blossoms ? ` <span class="fg-rf-credit-bl">· ${CURRENCY_META.blossoms.glyph} ${p.credit.blossoms}</span>` : ''}</p>` : ''}
        <p class="forge-note fg-rf-econ">${CURRENCY_META.blossoms.glyph} ${escapeHtml(TX('ui.econ1-rf-note', {have: myCurrencies.blossoms || 0}))}</p>
        <button type="button" class="btn small fg-rf-dups" data-fuse-castle="${escapeAttr(id)}" ${p.dups ? '' : 'disabled'} title="${escapeAttr(TX('ui.fg-rf-dups-tip'))}">🧩 ${escapeHtml(TX('ui.fg-rf-dups', {n: p.dups}))}</button>
      </div>
    </div>
    <h3 class="fg-rf-gridhead">${escapeHtml(TX('ui.fg-rf-grid'))}</h3>
    <div class="fg-rf-grid" role="group" aria-label="${escapeAttr(TX('ui.fg-rf-grid'))}">${list.map(c=>{ const q = reinforcePreview(c.id), on = c.id === id;
      return `<button type="button" class="fg-rf-pick ${on ? 'on' : ''} ${q.ok ? 'is-ready' : ''}" data-rf-pick="${escapeAttr(c.id)}" aria-pressed="${on}" aria-label="${escapeAttr(c.name + ' · ' + TX('ui.nf-copy-level', {n: q.L}))}">
        ${tile(c, q.L)}<span class="fg-rf-pick-lv">${escapeHtml(TX('ui.nf-copy-level', {n: q.L}))}</span>${q.ok ? '<span class="forge-ready-badge" aria-hidden="true">🧱</span>' : ''}${c.id === myCharacterId ? '<span class="fg-rf-star" aria-hidden="true">⭐</span>' : ''}<b class="fg-rf-pick-name">${escapeHtml(c.name)}</b></button>`; }).join('')}</div>
  </div>`;
}
function promotionTargets(id){ const d = getCardDefs()[id], defs = getCardDefs(); return d && Array.isArray(d.promotesTo) ? d.promotesTo.filter(t=> defs[t]) : []; }
function forgePromotionHTML(id, sel, L){
  const targets = promotionTargets(id); if(!targets.length) return '';
  if(!PROMOTION_PAGE_LIVE) return `<div class="forge-promote is-soon"><div class="fp-head">⬆ ${escapeHtml(TX('ui.tu2-promo-title'))} <span class="tu2-soon-chip">${escapeHtml(TX('ui.tu2-coming-soon'))}</span></div><p class="forge-note">${escapeHtml(TX('ui.tu2-promo-forge-note'))}</p><button type="button" class="btn small" data-go-promotion>${escapeHtml(TX('ui.tu2-promo-open'))}</button></div>`;
  const defs = getCardDefs(), at = Math.max(1, Number(sel.promoteAt)||3);
  if(L < at) return `<div class="forge-promote is-locked"><div class="fp-head">⬆ ${escapeHtml(_t('Promotion at Lv {n}', {n:at}))}</div><p class="forge-note">${targets.map(t=> `${defs[t].icon||''} ${escapeHtml(defs[t].name)}`).join(' · ')}</p></div>`;
  if(!targets.includes(forgePromotePick)) forgePromotePick = null;
  const afford = myCurrencies.gold >= PROMOTE_COST.gold && myCurrencies.dust >= PROMOTE_COST.dust;
  const pick = forgePromotePick && defs[forgePromotePick];
  return `<div class="forge-promote">
    <div class="fp-head">⬆ ${escapeHtml(_t('Promote'))}</div>
    <p class="forge-note">${escapeHtml(_t('Pick what it becomes. Your decks get the new card; this one goes back to level 0.'))}</p>
    <div class="fp-choices">${targets.map(t=> `<button type="button" class="fp-choice ${t===forgePromotePick?'selected':''}" data-promote="${escapeAttr(t)}" aria-pressed="${t===forgePromotePick}">${cardTileHTML(defs[t], {inPlay:true})}${myUnlockedCardIds.has(t) ? '<span class="fp-owned">✓</span>' : ''}</button>`).join('')}</div>
    <button type="button" class="btn primary forge-act" id="forgePromoteBtn" ${pick && afford ? '' : 'aria-disabled="true"'}>⬆ ${pick ? escapeHtml(_t('Promote to {name}', {name:pick.name})) : escapeHtml(_t('Pick a promotion'))}${btnCostHTML(PROMOTE_COST)}</button>
  </div>`;
}
function adminReelOpen(){
  if(!adminModeEnabled) return Promise.resolve();
  return ensureGroup('vfxreel').then(()=>{ if(adminModeEnabled && window.BwVfxReel) BwVfxReel.open(); }).catch(()=> showToast('The effects reel did not load.', 'warn'));
}
function itemDay(t){ const d = new Date(t || Date.now()); return Math.floor((d.getTime() - d.getTimezoneOffset()*60000) / 86400000); }
function saveItems(o){ try{ localStorage.setItem(ITEMS_KEY, JSON.stringify(o)); }catch(e){} }
function renameTickets(){ try{ return Math.max(0, Math.floor(Number(localStorage.getItem(RENAME_TICKET_KEY)) || 0)); }catch(e){ return 0; } }
function giftFounderRenameTicket(guild){
  if(!guild || !(Date.parse(guild.created_at) < RENAME_TICKET_GIFT_BEFORE)) return false;
  try{ if(localStorage.getItem(RENAME_TICKET_GIFT_KEY) === '1') return false; localStorage.setItem(RENAME_TICKET_GIFT_KEY, '1'); }catch(e){ return false; }
  addRenameTickets(1); return true;
}
function shopTicketOnShelf(){ return adminModeEnabled || (tabOpen('guild') && ownsGuild()); }
function shopTicketFull(){ return renameTickets() >= RENAME_TICKET_CAP; }
function addRaidBonusTickets(n){ const v = Math.max(0, raidBonusTickets() + Math.round(Number(n) || 0)); try{ localStorage.setItem(RAID_BONUS_TICKET_KEY, String(v)); }catch(e){} return v; }
function addRaidTicketItems(n){ const v = Math.max(0, raidTicketItems() + Math.round(Number(n) || 0)); try{ localStorage.setItem(RAID_TICKET_ITEM_KEY, String(v)); }catch(e){} return v; }
function shopRaidTicketOnShelf(){ if(adminModeEnabled) return true; if(!tabOpen('raid')) return false; return shopRaidTicketInStockDay(itemDay()); }
function shopRaidTicketFull(){ return raidTicketItems() >= RAID_TICKET_ITEM_CAP || shopRaidTicketStock() < 1; }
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
function itemFlight(id, from, rects){
  if(!from || !rects.length || reducedMotion() || !fxAtLeast('low')) return 0;
  const d = ITEM_DEFS[id], sx = from.left + from.width/2, sy = from.top + from.height/2, dur = 440;
  rects.slice(0, 8).forEach((tr, i)=>{
    const ex = tr.left + tr.width/2, ey = tr.top + tr.height/2, lift = Math.min(160, 60 + Math.abs(ex - sx) * .25);
    const f = document.createElement('div'); f.className = 'item-fly'; f.setAttribute('aria-hidden', 'true'); f.textContent = d.icon;
    f.style.setProperty('--ik', ITEM_TINT[id] || '#ffd36a');
    document.body.appendChild(f);
    const mx = (sx + ex)/2, my = Math.min(sy, ey) - lift;
    const at = (x, y, s, rot)=> `translate(${(x - 18).toFixed(1)}px, ${(y - 18).toFixed(1)}px) scale(${s}) rotate(${rot}deg)`;
    try{ f.animate([{transform: at(sx, sy, .6, 0), opacity:.0}, {transform: at(sx, sy - 10, 1.15, -8), opacity:1, offset:.12}, {transform: at(mx, my, 1.35, 140), opacity:1, offset:.55}, {transform: at(ex, ey, .9, 330), opacity:1}],
      {duration: dur, delay: i * 55, easing: 'cubic-bezier(.35,.1,.45,1)', fill: 'both'}); }catch(e){}
    setTimeout(()=> f.remove(), dur + i * 55 + 30);
  });
  return dur + Math.min(rects.length, 8) * 55 - 55;
}
function saveInvSeen(o){ try{ localStorage.setItem(INV_SEEN_KEY, JSON.stringify(o)); }catch(e){} }
function c18SpMarkDesc(n){ return TX('ui.c18-sp-mark-desc', {name: c18SpCardName(n)}); }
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
function tavernOffers(){ const st = tavernWeek(), defs = getCardDefs(); return st.ids.filter(id=> defs[id] && !(st.taken||[]).includes(id)); }
function tavernBeerHTML(){ const b = myCurrencies.beer||0;
  return `<div class="tv-beer" aria-label="Beer: ${b} of ${BEER_CAP}">${Array.from({length: BEER_CAP}, (_, i)=> `<i class="${i < b ? 'on' : ''}" aria-hidden="true">🍺</i>`).join('')} <span>${b}/${BEER_CAP} Beer</span></div>
    <p class="panel-sub" style="text-align:center; margin:0 0 4px;"><small>A Beer every Monday, and one for each of the first two weekly quest tiers you finish.</small></p>`; }
function commitDeckDraft(){
  deckDraftOn = false;
  try{ saveMyDeck(); saveMyCharacter(); saveMyLeader(); } finally { deckDraftOn = !!deckEditingId; }
  deckDirty = false; refreshDeckSaveBar();
  try{ SoundKit.deckSave(); }catch(e){}
}
function deckLeaveGuard(then){
  if(!deckDirty){ then(); return true; }
  const d = getActiveDeck();
  bwChoice({title:TX('dialog.save-your-deck'), body:TX('dialog.you-changed-without-saving', {v1: d ? '“' + d.name + '”' : 'this deck'}),
    choices:[{key:'save', label:TX('dialog.save'), primary:true}, {key:'discard', label:TX('dialog.discard-changes')}, {key:'stay', label:TX('dialog.keep-editing'), ghost:true}]})
  .then(k=>{ if(k==='save'){ commitDeckDraft(); then(); } else if(k==='discard'){ discardDeckDraft(); then(); } });
  return false;
}
function addTentPoles(root){ if(root && !root.querySelector(':scope > .tent-pole')) root.insertAdjacentHTML('afterbegin', '<span class="tent-pole left" aria-hidden="true"></span><span class="tent-pole right" aria-hidden="true"></span>'); }
function dlFourCards(d, defs){
  const counts = d.counts || {}, lead = d.leaderId && defs[d.leaderId] ? d.leaderId : null;
  const rest = Object.keys(counts).filter(id=> counts[id] > 0 && defs[id] && id !== lead).sort((a, b)=> counts[b] - counts[a] || swapStrength(defs[b]) - swapStrength(defs[a]) || a.localeCompare(b));
  return (lead ? [lead] : []).concat(rest).slice(0, 3);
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
async function importDeckCodeFlow(btnEl){
  if(deckSlotDenied(btnEl)) return;
  const raw = await bwTextDialog({title:'Import a deck', body:'Paste a Bramblewood deck code. It becomes a new deck; none of yours are changed.', placeholder:'Paste the code here', okLabel:'⬇ Import'});
  if(raw==null || !raw.trim()) return;
  const result = decodeDeckCode(raw);
  if(!result.ok){
    SoundKit.deny(); if(btnEl){ denyShake(btnEl); floatText(btnEl, '⚠ '+result.reason, 'debuff'); }
    return;
  }
  const fit = clampDeckToLimits(result.deck.counts, result.deck.leaderId);
  if(fit.cut.length){ const defs = getCardDefs(); setTimeout(()=> showToast(TX('toast.pg-import-cut', {n: fit.cut.reduce((s, c)=> s + c.from - c.to, 0), list: fit.cut.slice(0, 4).map(c=> `${(defs[c.id]||{}).name || c.id} ${c.from}→${c.to}`).join(', ')}), 'warn'), 600); }
  const nd = { id: genDeckId(), name: result.deck.name, characterId: result.deck.characterId, leaderId: result.deck.leaderId, counts: fit.counts };
  if(myDecks.some(x=>x.name===nd.name)) nd.name = nd.name + ' (imported)';
  myDecks.push(nd); saveMyDecks();
  switchActiveDeck(nd.id);
  SoundKit.codeImport();
  if(btnEl) floatText(btnEl, result.warnings.length ? '✅ Imported (see notes)' : '✅ Imported!', 'heal');
  if(result.warnings.length) console.warn('Deck import warnings:', result.warnings);
  deckEditingId = nd.id;
  renderDeckSection();
}
function packNumberOf(p){ if(!p) return null; const n = p.packNo != null ? +p.packNo : PACK_NUMBER_OF[p.baseId || p.id]; return n > 0 ? n : null; }
function packCommonShare(no){ if(!(no > 0)) return null; return no < PACK_COMMON_SHARE.length ? PACK_COMMON_SHARE[no] : 30; }
function packMerchant(p){ return p ? FEATURE_SPOTS.find(sp=> sp.merchant && sp.pack === p.id) || null : null; }
function shopPacksAll(){ const base = getShopPacks(); return base.concat(advancedPacksOpen().map(advancedPackOf)); }
function packCostHTML(pack){
  const bits = [];
  if(pack.cost.gold) bits.push(`${mapleLeafIconHTML()}${pack.cost.gold}`);
  if(pack.cost.gems) bits.push(`🍂${pack.cost.gems}`);
  return bits.join(' ');
}
function currencyPillHTML(kind, extraCls){
  const meta = CURRENCY_META[kind] || {glyph:'', label:kind};
  return `<span class="hud-pill cur-pill ${extraCls||''}" data-cur-kind="${escapeAttr(kind)}" title="${escapeAttr(meta.label)}">${meta.glyph} ${myCurrencies[kind]||0}<span class="cur-label">${escapeHtml(meta.label)}</span></span>`;
}
function shopKitToday(){
  if(!featureUnlockedSafe('fieldkit') && !adminModeEnabled) return null;
  const day = itemDay(), on = seededUnit('shopkit:' + day) < SHOP_KIT_CHANCE; if(!on && !adminModeEnabled) return null;
  const ids = Object.keys(ITEM_DEFS), id = ids[Math.floor(seededUnit('shopkit-item:' + day) * ids.length) % ids.length];
  return {id, day, def: ITEM_DEFS[id], price: SHOP_KIT_PRICE[id] || 100, adminOnly: !on};
}
function shelfPrice(p, qty){ return qty > 1 ? packSetCost(p, qty) : {gold:p.cost.gold||0, gems:p.cost.gems||0, discount:0}; }
function shopCounterIntoView(c){
  try{ requestAnimationFrame(()=>{ const r = c.getBoundingClientRect(), vh = window.innerHeight || document.documentElement.clientHeight;
    if(r.bottom > vh - 8 || r.top < 0) c.scrollIntoView({block: r.height > vh - 16 ? 'start' : 'end', behavior: reducedMotion() ? 'auto' : 'smooth'}); }); }catch(e){}
}
function pixelSpriteSVG(kind){
  const P = SHOP_FOLK_PIX[kind]; if(!P) return ''; let r = '';
  P.rows.forEach((row, y)=>{ for(let x = 0; x < row.length;){ const ch = row[x]; let n = 1; while(x + n < row.length && row[x + n] === ch) n++;
    if(ch !== '.' && P.pal[ch]) r += `<rect x="${x}" y="${y}" width="${n}" height="1" fill="${P.pal[ch]}"/>`; x += n; } });
  return `<svg viewBox="0 0 16 ${P.rows.length}" width="100%" height="100%" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
}
function ensureMarketStreet(){
  if(document.getElementById('marketStreet')) return;
  const el = document.createElement('div'); el.id = 'marketStreet'; el.className = 'market-street'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = marketStreetHTML(); document.body.appendChild(el);
}
function cartDoodadsHTML(){
  return `<div class="cart-doodads" aria-hidden="true"><i class="cd-lantern is-l"></i><i class="cd-lantern is-r"></i>
    <div class="cd-floor"><i class="cd-crate"></i><i class="cd-sack"></i><span class="cd-folk">${pixelSpriteSVG('mouse')}</span><i class="cd-barrel"></i><i class="cd-crate is-r"></i></div></div>`;
}
function nav1ShopTabsHTML(){ const prem = shopMode === 'premium';
  return `<div class="nav1-shop-tabs" role="tablist" aria-label="${escapeAttr(TX('ui.nav1-shop-tabs'))}">${[['normal', '🛒', TX('ui.shop1-normal')], ['premium', '🍂', TX('ui.shop1-premium')]].map(([k, ico, name])=> { const on = prem === (k === 'premium');
    return `<button type="button" class="btn small ${on ? 'primary' : ''}" role="tab" data-nav1shop="${k}" aria-selected="${on}"><span aria-hidden="true">${ico}</span> ${escapeHtml(name)}</button>`; }).join('')}</div>`; }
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
function nestSlotsOpen(n){ return Math.min(NEST_SLOTS, 1 + nestBuiltCount(n)); }
function buildNextNest(){
  const n = nestState(), nx = nextNestUnlock(n); if(!nx) return 'full'; if(!nx.reached) return 'locked'; if(!nx.affordable) return 'cost';
  myCurrencies.gold = (myCurrencies.gold||0) - (nx.cost.gold||0); myCurrencies.dust = (myCurrencies.dust||0) - (nx.cost.dust||0); saveCurrencies();
  n.built = nestBuiltCount(n) + 1; saveNestState(n); return 'ok';
}
function nestPoolFor(type){
  const t = NEST_TYPES[type] || NEST_TYPES.woodland, defs = getCardDefs();
  return Object.values(defs).filter(d=> d && !d.token && !d.test && !d.hero && !d.cardType && ['common','uncommon','rare'].includes(d.rarity || 'common') && ['map','pack'].includes(cardSourceOf(d).kind) && t.test(d));
}
function placeEggInNest(eggId, slot){ const n = nestState(), e = n.eggs.find(x=> x.id === eggId); if(!e || e.placed !== false) return false;
  const at = nestSlotFor(n, slot); if(!at.ok) return at.why;
  nestPinSlots(n); e.slot = at.slot;
  const now = Date.now(); e.placed = true; e.laidAt = now; e.hatchAt = now + Math.round((EGG_KINDS[e.kind] || EGG_KINDS.woodland).hatchHours*3600e3*nurseTimeFactor()); saveNestState(n);   if(e.kind !== 'baby') grantEggCardFor(e.kind); return true; }
function nurtureCostFor(id){ const n = id ? (nestSpeciesCounts()[nestSpeciesOf(id)] || 0) : 0; return Object.assign({}, NURTURE_COST, {kibble: Math.min(NURTURE_KIBBLE_CAP, NURTURE_COST.kibble + n)}); }
function neWalletHTML(kinds){
  return `<div class="ne-wallet" role="group" aria-label="${escapeAttr(TX('ui.ne-wallet-label'))}"><small class="ne-wallet-k">${escapeHtml(TX('ui.ne-wallet-label'))}</small>${(kinds || []).filter(k=> CURRENCY_META[k]).map(k=> currencyPillHTML(k, 'forge-cur-' + k)).join('')}</div>`;
}
function rescueBaby(type, from){ const n = nestState(); const t = babyRewardInfo(type).type; const now = Date.now();
  n.eggs.push({id:'baby'+now.toString(36)+Math.floor(Math.random()*1e4), kind:'baby', type:t, laidAt:now, hatchAt: now + Math.round(BABY_GROW_HOURS*3600e3*nurseTimeFactor()), from: from||''}); saveNestState(n);
  try{ const bi = babyRewardInfo(t); showToast(TX('toast.you-rescued-a-little-baby-it', {v1: bi.icon, v2: bi.name.toLowerCase()}), 'ok'); }catch(e){} }
function nestPicDef(e){ const defs = getCardDefs(); return e.kind === 'baby' ? defs[NEST_BABY_ART[e.type] || NEST_BABY_ART.woodland] : defs['egg-' + (EGG_KINDS[e.kind] ? e.kind : 'woodland')]; }
function nestPicHTML(d, fallback){ return d && d.art ? `<img class="nest-pic" src="${escapeAttr(d.art)}" alt="" draggable="false">` : escapeHtml(fallback || ''); }
function nestItemType(e){ return e.kind==='baby' ? (e.type || 'woodland') : ((EGG_KINDS[e.kind]||EGG_KINDS.woodland).type); }
function hatchRevealVfx(defId, eggIcon){
  const d = getCardDefs()[defId]; if(!d) return;
  const band = RARITY_TIER_BANDS.indexOf(d.rarity || 'common'), tier = band >= RARITY_TIER_BANDS.indexOf('rare') ? 'rare' : band >= RARITY_TIER_BANDS.indexOf('uncommon') ? 'uncommon' : 'common';
  const rdef = RARITY_DEFS.find(r=> r.key === (d.rarity || 'common')) || {};
  const hatchling = isHatchling(defId);
  const ov = document.createElement('div'); ov.className = 'hatch-ov hatch-' + tier; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Hatching');
  ov.innerHTML = `<div class="hatch-flash" aria-hidden="true"></div><div class="hatch-stage"><div class="hatch-rays" aria-hidden="true"></div><div class="hatch-beams" aria-hidden="true">${Array.from({length: 12}, (_, k)=> `<i style="--a:${k * 30}deg; --d:${(k % 3) * 0.08}s"></i>`).join('')}</div>
    <div class="hatch-egg" aria-hidden="true"><span class="he-ico">${eggIcon}</span>${hatchCrackSvg()}</div>
    <div class="hatch-card" hidden>${cardTileHTML(d, {inPlay:true, extraClass: tier === 'rare' ? holoClass(d) : ''})}</div>
    <div class="hatch-text" hidden><b>${escapeHtml(d.name)}</b><span class="hatch-rar" style="color:${escapeAttr(rdef.color || '#fff')}">${escapeHtml(rdef.label || d.rarity || '')}${hatchling ? ' · Level 0 hatchling' : ''}</span><small>${hatchling ? 'It joined your collection at Level 0. Train it to Level 1 in the Nest with 🦴 Kibble.' : 'It joined your collection.'}</small><button type="button" class="btn primary" data-hatch-ok>Lovely</button></div></div>`;
  document.body.appendChild(ov);
  try{ decorateHolo(ov); }catch(e){}
  const egg = ov.querySelector('.hatch-egg'), card = ov.querySelector('.hatch-card'), text = ov.querySelector('.hatch-text');
  const close = ()=>{ ov.classList.add('out'); setTimeout(()=> ov.remove(), 300); };
  ov.querySelector('[data-hatch-ok]').onclick = close;
  ov.addEventListener('keydown', e=>{ if(e.key === 'Escape') close(); });
  const reveal = ()=>{ egg.classList.add('burst'); ov.classList.add('is-open'); card.hidden = false; text.hidden = false; card.classList.add('from-light'); try{ SoundKit.unlockChime && SoundKit.unlockChime(); }catch(e){}
    if(hasGsap() && !reducedMotion()) gsap.fromTo(card, {scale:.55, y:30, opacity:0}, {scale:1, y:0, opacity:1, duration:.6, ease:'back.out(1.6)'});
    setTimeout(()=>{ try{ ov.querySelector('[data-hatch-ok]').focus(); }catch(e){} }, 400); };
  if(reducedMotion()){ reveal(); return; }
  [0, 700, 1300].forEach((t, i)=> setTimeout(()=>{ egg.classList.remove('rock'); void egg.offsetWidth; egg.classList.add('rock', 'crack' + (i + 1)); egg.style.setProperty('--rock', (6 + i*5) + 'deg'); try{ SoundKit.trigger && SoundKit.trigger(); }catch(e){} }, t));
  setTimeout(()=>{ ov.classList.add('is-shining'); egg.classList.remove('rock'); egg.classList.add('shine'); }, 1900);
  setTimeout(()=> ov.classList.add('is-flash'), 3000);
  setTimeout(reveal, 3250);
  setTimeout(()=> ov.classList.remove('is-flash'), 3500);
}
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
function openNursePicker(){
  const defs = getCardDefs(), n = nestState();
  const ids = Object.keys(defs).filter(id=> nurseEligible(id) && ((myCardCopies[id]||[]).length || id==='wandering-traveller'));
  const choice = ids.map(id=> ({id, label:`${defs[id].icon||''} ${defs[id].name}`})).sort((a, b)=> nurseMasteryOf(b.id) - nurseMasteryOf(a.id));
  if(!choice.length){ showToast(TX('toast.you-need-a-unique-card-or'), 'warn'); return; }
  const ov = document.createElement('div'); ov.className = 'modal-overlay'; ov.innerHTML = `<div class="modal" role="dialog" aria-label="Choose your Nurse master" style="max-width:420px"><h3>🧑‍🍼 Choose your Nurse master</h3><p class="panel-sub">Once you have one, you can swap but never go back to none. ${NURSE_ICON} is each card's Nursing mastery (Rarity + Level, +5 with Nursing, +3 once it reaches 10): the higher, the faster the nests work.</p><div class="lp-grid">${choice.map(c=> `<button type="button" class="lp-item ${c.id===n.nurse?'is-on':''}" data-nurse="${escapeAttr(c.id)}"><span class="lp-tile">${cardTileHTML(defs[c.id], {inPlay:true})}${nurseChipHTML(c.id)}</span><b>${escapeHtml(defs[c.id].name)}</b></button>`).join('')}</div><div class="modal-actions"><button type="button" class="btn" data-close>Close</button></div></div>`;
  document.body.appendChild(ov);
  ov.addEventListener('click', e=>{ const b = e.target.closest('[data-nurse]'); if(b){ const st = nestState(); st.nurse = b.dataset.nurse; saveNestState(st); ov.remove(); renderNest(); return; } if(e.target===ov || e.target.closest('[data-close]')) ov.remove(); });
}
function packCoverArt(pack, k){
  const ids = packCoverCandidates(pack); if(!ids.length) return '';
  const defs = getCardDefs();
  return defs[ids[(Math.abs(k|0)) % ids.length]].art;
}
function rollBonusCopy(r, source){
  const d = r && getCardDefs()[r.id]; if(!d || isFactionPoolDef(d)   || Math.random() >= bonusCopyChance(d.rarity)) return false;
  try{ unlockCardForPlayer(r.id, source, {foil: !!r.foil, finish: r.finish || undefined, shiny: !!r.shiny}); }catch(e){ return false; }
  r.bonusCopy = true; return true;
}
function loadSubfactions(){ try{ return new Set(JSON.parse(localStorage.getItem(SUBFACTIONS_KEY) || '[]')); }catch(e){ return new Set(); } }
function packRevealBusy(){ const ov = document.getElementById('packOpenOverlay'); return packRevealInFlight || !!(ov && !ov.hidden) || packRevealQueue.length > 0; }
function queuePackReveal(pack, o){ packRevealQueue.push({pack, o}); schedulePackReveals(); }
function packRevealReady(){
  const ov = document.getElementById('packOpenOverlay'); if(ov && !ov.hidden) return false;
  { const ag = document.getElementById('authGateOverlay'); if((ag && !ag.hidden) || document.querySelector('.bw-sheet-ov')) return false; }
  if(typeof matchState !== 'undefined' && matchState) return false;
  if(document.querySelector('.winloss-overlay')) return false;
  if(packHoldForReplay && Date.now() - packHoldForReplay < 6000) return false;
  try{ if(document.querySelector('.map-veil, .pl1-xp-float') || mapTitleHold() || (pl1XpPending && Date.now() - pl1XpPending.at < 15000 && !(typeof matchState !== 'undefined' && matchState))) return false; }catch(e){}
  return true;
}
function factionPackPool(fp, which){
  const defs = getCardDefs();
  if(which === 'general') return packCardPool(defs, 'basic', false, true  ).filter(id=> !(fp.own && packPoolOf(defs[id]) === fp.own));
  if(fp.kind === 'faction') return faction2SideIds(fp.faction);
  const ofPeople = id=>{ try{ const ps = peopleOfCard(defs[id]); return fp.people === 'folk' ? (ps.size === 0 || ps.has('folk')) : ps.has(fp.people); }catch(e){ return false; } };
  return packCardPool(defs, 'basic', false, true).filter(ofPeople);
}
function trackMapReached(){ try{ const prog = loadConquestProgress(); const mains = mainConquestMaps(); let hi = 0; mains.forEach((m, i)=>{ if(!m.endless   && (prog.completed||[]).some(cid=> cid.indexOf(m.id + ':') === 0)) hi = i; }); return hi; }catch(e){ return 0; } }
function factionTrackPool(){ const fp = FACTION_PACKS[myFactionPackId()]; return fp ? factionPackPool(fp, 'own') : []; }
function factionReceived(st){ st = st || loadFactionPool(); return Math.max(0, +st.received || 0); }
function factionRarityOpen(rarity, ctx){
  if(roadNever(rarity)) return false;
  const g = FACTION_RARITY_GATES[factionRarityKey(rarity)]; if(!g) return false;
  const map = ctx && ctx.map != null ? ctx.map : trackMapReached();
  if(!(map >= g.map)) return false;
  if(!g.side) return true;
  if(ctx && Array.isArray(ctx.sides)) return ctx.sides.includes(g.side);
  try{ return typeof conquestMapCleared === 'function' && conquestMapCleared(g.side); }catch(e){ return false; }
}
function factionOpenRarities(ctx){ return Object.keys(FACTION_RARITY_GATES).filter(k=> factionRarityOpen(k, ctx)); }
function noteFactionReceived(n, st){ const own = !st; st = st || loadFactionPool(); st.received = factionReceived(st) + Math.max(0, n|0); if(own) saveFactionPool(st); return st.received; }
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
function factionTakeOut(st, id){ st.left[id] -= 1; st.collected = (st.collected|0) + 1; st.given = st.given || {}; st.given[id] = (st.given[id] || 0) + 1; noteFactionReceived(1, st); }
function grantRewardTokens(node){ const out = []; cardRewardTokens(node).forEach(t=>{ const id = REWARD_TOKENS[t].run(); if(id) out.push(id); }); return out; }
function saveNodeField(mapId, nodeKey, field, value){
  const e = nodePatchFor(mapId);
  if(isAddedNode(mapId, nodeKey)) e.added = e.added.map(n=> n.key === nodeKey ? Object.assign({}, n, {[field]: value}) : n);
  else e.patches[nodeKey] = Object.assign({}, e.patches[nodeKey] || {}, {[field]: value});
  nodeEdits[mapId]._localAt = Date.now(); persistNodeEdits(); applyNodeEdits(); try{ publishNodeEdits(mapId); }catch(e){}
}
function loadJourneys(){ try{ const o = JSON.parse(localStorage.getItem(JOURNEYS_KEY) || '{}'); return (o && typeof o === 'object') ? o : {}; }catch(e){ return {}; } }
function journeysOpen(){ if(JOURNEYS_HIDDEN && !journeysAdminOnly()) return false; const i = mainConquestMaps().findIndex(m=> m.id === 'ml'); try{ return i >= 0 && isMapUnlocked(mainConquestMaps()[i], loadConquestProgress()); }catch(e){ return false; } }
function journeyStepFor(mapId, nodeKey){ const st = loadJourneys(); return Object.keys(SUBFACTION_JOURNEYS).find(k=>{ const j = SUBFACTION_JOURNEYS[k], n = st[k]|0, step = j.steps[n]; return step && step[0] === mapId && step[1] === nodeKey; }) || null; }
function subfactionTrackPool(id){ const fp = FACTION_PACKS[id]; return fp ? factionPackPool(fp, 'own') : []; }
function saveFreePacks(o){ try{ localStorage.setItem(FREE_PACKS_KEY, JSON.stringify(o)); }catch(e){} }
function rewardPackBoosterHTML(info, cls){ return info ? boosterHTML({id:info.id, name:info.name.replace(/^Free /, ''), icon:info.icon, tint:info.tint}, cls) : ''; }
function grantMapEndPacks(idx){
  if(!MAP_END_PACKS) return null; const map = mainConquestMaps()[idx]; if(!map) return null;
  const refs = mapEndPackRefs(map.id, map.nodes.find(n=> n.key === mapRewardNodeKey(map)));
  if(!armouryOpen()){ refs.forEach(holdPackForArmoury); return refs; }
  refs.forEach(ref=>{ if(ref.kind === 'end') grantEndPack(ref.id); else grantFactionPack(myFactionPackId(), 1); });
  return refs;
}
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
function packPressFeedback(pack, faceK){
  let ov = document.getElementById('packOpenOverlay'); if(!ov){ ov = document.createElement('div'); ov.id = 'packOpenOverlay'; document.body.appendChild(ov); }
  document.documentElement.classList.add('po2-open');
  const a = packCoverArt(pack, faceK) || packCoverArt(pack);
  ov.className = 'pack-open-overlay po2'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Opening ' + pack.name);
  ov.innerHTML = `<div class="po2-top"><span class="po2-count">${escapeHtml(pack.name)}</span></div><div class="po2-stage"><div class="po2-pile-wrap"><div class="po2-pack is-pending" id="poPack"><span class="po2-shadow" aria-hidden="true"></span><div class="po2-body"><div class="po2-art" style="${a ? `background-image:url('${escapeAttr(a)}')` : ''}"></div><div class="po2-label"><span class="po2-ico">${pack.icon}</span><b>${escapeHtml(pack.name)}</b></div></div></div></div></div>`;
  ov.hidden = false; document.documentElement.classList.add('po2-open');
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
async function joinGuild(guildId){
  if(!sbClient || !cloudUserId) return {error:'Not signed in.'};
  const g = (guildBrowseList||[]).find(x=> x.id===guildId);
  const role = g && g.created_by===cloudUserId ? 'owner' : 'member';
  const { error } = await sbClient.from('guild_members').insert({guild_id: guildId, profile_id: cloudUserId, role});
  if(error) return {error: /duplicate/i.test(error.message) ? 'You\'re already in a guild — leave it first.' : error.message};
  return {ok:true};
}
function guildRaidBonusText(){ const pct = guildBrambleHpPct(); if(!pct) return ''; return TX('ui.gskill-raid-bonus', {pct}) + (guildRaidLevels().preview ? ' ' + TX('ui.gskill-admin-tag') : ''); }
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
function aboutYouHTML(){
  const p = loadPersonal(); const [bm, bd] = (p.birthday || '').split('-').map(Number);
  return `<div class="ay-row"><span>🎂 Birthday</span><select id="ayBMonth" aria-label="Birthday month"><option value="">Month</option>${MONTHS.map((m, i)=> `<option value="${i+1}" ${bm===i+1?'selected':''}>${m}</option>`).join('')}</select>
      <select id="ayBDay" aria-label="Birthday day"><option value="">Day</option>${Array.from({length:31}, (_, i)=> `<option value="${i+1}" ${bd===i+1?'selected':''}>${i+1}</option>`).join('')}</select></div>`;
}
function wireAboutYou(){
  const m = document.getElementById('ayBMonth'), d = document.getElementById('ayBDay');
  if(!m) return;
  const save = ()=>{
    const p = loadPersonal();
    if(m.value && d.value) p.birthday = `${String(m.value).padStart(2,'0')}-${String(d.value).padStart(2,'0')}`;
    else if(!m.value && !d.value) delete p.birthday;
    savePersonal(p); checkBirthdayGift();
  };
  m.addEventListener('change', save); d.addEventListener('change', save);
}
function collectionStats(){
  const defs = getCardDefs();
  const ids = Object.keys(defs).filter(id=> { const d = defs[id]; return d && !d.token && !d.test && !d.hero && d.cardType !== 'materia' && !isHofVariant(d) && !d.derivedFrom && !(SPELLS_SHELVED && d.cardType === 'spell'); });
  const owned = ids.filter(id=> (!defs[id].locked && !isCardHiddenForPlayer(defs[id])) || (myCardCopies[id]||[]).length);
  const levelSum = owned.reduce((t, id)=> t + getCardLevel(id), 0);
  const SKINS_PER_CARD = 2;
  const skins = owned.length + owned.filter(id=> (myCardCopies[id]||[]).some(c=> c && c.foil)).length;
  return {total: ids.length, owned: owned.length, levelSum, levelMax: ids.length*10, skins, skinTotal: ids.length*SKINS_PER_CARD};
}
function res3LevelRewardName(k){ if(k === 'card') return TX('ui.res3-lt-card'); if(k === 'faction') return (FACTION_PACKS[myFactionPackIdSafe()] || {}).name || TX('ui.res3-lt-faction');
  if(k === 'leaves') return TX('ui.res4-lt-leaves', {gold: RES4_LEVEL_LEAVES.gold, dust: RES4_LEVEL_LEAVES.dust});
  const p = getShopPacks().find(x=> x.id === res4LevelPackId(k)); return p ? p.name : k; }
function myFactionPackIdSafe(){ try{ const f = loadFactionChoice(); return f === 'hummingbirds' ? 'hummingbird' : 'otter'; }catch(e){ return 'otter'; } }
function res4MonthName(key){ try{ const [y, m] = String(key).split('-').map(Number); return new Date(y, m - 1, 1).toLocaleString(undefined, {month:'long'}); }catch(e){ return key; } }
function res4TrailOnNotice(rank, claimedToday){
  const st = res4TrailState(); res4TrailEarn(st, TRAIL_NOTICE_PTS[rank] || TRAIL_NOTICE_PTS.C, 'ui.res4-why-notice', {rank});
  TRAIL_DAY_TIERS.forEach((t, i)=>{ if(claimedToday >= t.notices && !st.dayTiers.includes(i)){ st.dayTiers.push(i); res4TrailEarn(st, t.pts, 'ui.res4-why-day', {n: i + 1}); } });
}
function res4TrailOnCounter(counter, q){
  const st = res4TrailState();
  if(counter === 'wins' && st.winDay !== st.day){ st.winDay = st.day; res4TrailEarn(st, TRAIL_FIRST_WIN, 'ui.res4-why-win'); }
  res4TrailPayChallenges(st, q);
}
function res4TrailChallengeLabel(c){ return TX(c.label, {n: c.goal}); }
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
function res4TrailClaimChest(){
  const st = res4TrailState(); if((st.chests || 0) >= res4TrailChestsReached(st.pts)) return false;
  st.chests = (st.chests || 0) + 1; res4TrailSave(st); res4TrailGrantPack('bonus'); try{ res4TrailRefreshBadges(); }catch(e){} return true;
}
function res4TrailStopHTML(t, st, reached){
  const parts = res4TrailRewardParts(TRAIL_FREE[t - 1] || {}), got = st.claimed.includes(t), ready = t <= reached && !got;
  const label = parts.map(p=> p.name).join(' + '), state = got ? 'is-got' : ready ? 'is-ready' : t <= reached + 1 ? 'is-next' : 'is-ahead';
  const big = [5, 10, 15, 20, 25, 30].includes(t);
  return `<button type="button" class="tr-stop ${state}${big ? ' is-big' : ''}${res4TrailPick === t ? ' is-picked' : ''}" data-tr-tier="${t}" style="grid-column:${t + 1}" title="${escapeAttr(TX('ui.res4-tr-tier', {n: t}) + ': ' + label)}" aria-label="${escapeAttr(TX('ui.res4-tr-tier', {n: t}) + ': ' + label + (got ? ' · ' + TX('ui.res4-tr-got') : ready ? ' · ' + TX('ui.res4-tr-claim') : ''))}">
    <span class="tr-stop-ico" aria-hidden="true">${parts.map(p=> `<i>${p.icon}</i>`).join('')}</span>${parts[0] && parts[0].n ? `<b class="tr-stop-n" aria-hidden="true">${parts[0].n}</b>` : ''}${got ? '<span class="tr-tick" aria-hidden="true">✓</span>' : ''}</button>`;
}
function renderTrailPage(){
  const root = document.getElementById('view-trail'); if(!root) return;
  const st = res4TrailState(), q = loadQuestState(); res4TrailPayChallenges(st, q);
  const reached = res4TrailTier(st.pts), claimable = res4TrailClaimable(st), days = res4TrailDaysLeft();
  const into = reached >= TRAIL_TIERS ? TRAIL_TIER_COST : st.pts - reached * TRAIL_TIER_COST, chests = res4TrailChestsReached(st.pts);
  const now = new Date(), weekMs = new Date(now.getFullYear(), now.getMonth(), now.getDate() + (7 - ((now.getDay() + 6) % 7))) - now;
  const wd = Math.floor(weekMs / 86400000), wh = Math.floor((weekMs % 86400000) / 3600000);
  const milestones = Array.from({length: TRAIL_TIERS}, (_, i)=> `<span class="tr-mile${i + 1 <= reached ? ' is-on' : ''}" style="grid-column:${i + 2}" aria-hidden="true">${i + 1}</span>`).join('');
  const prem = TRAIL_PREMIUM.map((ic, i)=> `<span class="tr-prem-cell" style="grid-column:${i + 2}" aria-hidden="true"><i>${ic}</i></span>`).join('');
  const ch = (st.ch || []).map(id=> TRAIL_CHALLENGES.find(c=> c.id === id)).filter(Boolean).map(c=>{ const v = res4TrailChallengeProgress(c, q), done = st.chPaid.includes(c.id);
    return `<li class="tr-ch${done ? ' is-done' : ''}"><span class="tr-ch-ico" aria-hidden="true">${c.icon}</span><span class="tr-ch-main"><span class="tr-ch-label">${escapeHtml(res4TrailChallengeLabel(c))}</span><span class="tr-bar"><span style="width:${Math.round(v / c.goal * 100)}%"></span></span></span><b class="tr-ch-v">${done ? '✓' : `${v}/${c.goal}`}</b><span class="tr-ch-pts">+${TRAIL_CH_POINTS} 🏷️</span></li>`; }).join('');
  const claimedToday = (q.claimedDaily || []).length;
  const ways = [
    {ico:'📜', k: TX('ui.res4-way-notice'), v: 'D–B 10 · A 20 · S 40 · SS 60 · SSS 100'},
    {ico:'📌', k: TX('ui.res4-way-day'), v: TRAIL_DAY_TIERS.map((t, i)=> `${st.dayTiers.includes(i) ? '✓ ' : ''}${t.notices}: +${t.pts}`).join(' · '), sub: TX('ui.res4-way-day-sub', {n: claimedToday})},
    {ico:'🏆', k: TX('ui.res4-way-win'), v: (st.winDay === st.day ? '✓ ' : '') + '+' + TRAIL_FIRST_WIN},
    {ico:'🗓️', k: TX('ui.res4-way-week'), v: TRAIL_WEEK_TIER_PTS.map((p, i)=> `${st.weekTiers.includes(i) ? '✓ ' : ''}${i + 1}: +${p}`).join(' · ')},
  ];
  const log = (st.log || []).slice(0, 5).map(x=> `<li><b>+${x.n}</b> ${escapeHtml(TX(x.why, x.vars || {}))}</li>`).join('');
  const fromPts = Math.min(st.seen || 0, st.pts), vanAt = p=> Math.min(TRAIL_TIERS + 0.35, p / TRAIL_TIER_COST);
  root.innerHTML = `<div class="tr-stage ${mapStageClass(conquestSelectedMap)}" aria-hidden="true"><div class="season-veil season-${currentSeason()}"></div></div><section class="tr-page">
    <header class="tr-head">
      <div class="tr-title"><span class="tr-badge" aria-hidden="true">🚐</span><div><h2>${escapeHtml(TX('ui.res4-trail-name'))}</h2><small>${escapeHtml(TX('ui.res4-tr-sub', {month: res4MonthName(st.month)}))}</small></div></div>
      <div class="tr-facts">
        <span class="tr-fact"><i aria-hidden="true">🏷️</i><b>${st.pts.toLocaleString()}</b><small>${escapeHtml(TX('ui.res4-stickers'))}</small></span>
        <span class="tr-fact"><i aria-hidden="true">🛣️</i><b>${reached}/${TRAIL_TIERS}</b><small>${escapeHtml(reached >= TRAIL_TIERS ? TX('ui.res4-tr-done') : TX('ui.res4-tr-next', {n: TRAIL_TIER_COST - into}))}</small></span>
        <span class="tr-fact"><i aria-hidden="true">⏳</i><b>${days}</b><small>${escapeHtml(TX(days === 1 ? 'ui.res4-day-left' : 'ui.res4-days-left'))}</small></span>
      </div>
      ${claimable ? `<button type="button" class="btn primary tr-claim-all" id="trClaimAll">🎁 ${escapeHtml(TX('ui.res4-tr-claim-n', {n: claimable}))}</button>` : ''}
    </header>
    <div class="tr-road-wrap" id="trRoadWrap" role="group" aria-label="${escapeAttr(TX('ui.res4-tr-road-aria', {n: reached, total: TRAIL_TIERS}))}">
      <div class="tr-road" style="--tiers:${TRAIL_TIERS}">
        <span class="tr-lane-k tr-k-free">${escapeHtml(TX('ui.res4-tr-free'))}</span>
        ${Array.from({length: TRAIL_TIERS}, (_, i)=> res4TrailStopHTML(i + 1, st, reached)).join('')}
        <div class="tr-asphalt"><span class="tr-camp" aria-hidden="true">⛺</span><i class="tr-dash" aria-hidden="true"></i><span class="tr-flag" aria-hidden="true">🏁</span>
          <div class="tr-van" id="trVan" style="--at:${vanAt(fromPts)}" data-to="${vanAt(st.pts)}">${RES4_VAN_SVG}</div></div>
        ${milestones}
        <span class="tr-lane-k tr-k-prem">🔒 ${escapeHtml(TX('ui.res4-tr-premium'))}</span>
        ${prem}
      </div>
    </div>
    <div class="tr-pick-row" id="trPick">${res4TrailPickHTML(st, reached)}</div>
    ${reached >= TRAIL_TIERS ? `<div class="tr-bonus"><span aria-hidden="true">🎒</span><span>${escapeHtml(TX('ui.res4-tr-bonus', {n: TRAIL_CHEST_EVERY, max: TRAIL_CHEST_MAX, got: chests}))}</span>${chests > (st.chests || 0) ? `<button type="button" class="btn primary small" id="trChest">🎁 ${escapeHtml(TX('ui.res4-trail-chest'))}</button>` : ''}</div>` : ''}
    <div class="tr-cols">
      <section class="tr-card tr-week"><h3>${escapeHtml(TX('ui.res4-tr-week'))} <small>${escapeHtml(TX('ui.res4-tr-week-reset', {d: wd, h: wh}))}</small></h3><ul class="tr-ch-list">${ch}</ul></section>
      <section class="tr-card tr-ways"><h3>${escapeHtml(TX('ui.res4-tr-ways'))}</h3><ul>${ways.map(w=> `<li><span aria-hidden="true">${w.ico}</span><span class="tr-way-k">${escapeHtml(w.k)}${w.sub ? `<small>${escapeHtml(w.sub)}</small>` : ''}</span><b>${escapeHtml(w.v)}</b></li>`).join('')}</ul>
        ${log ? `<h4>${escapeHtml(TX('ui.res4-tr-recent'))}</h4><ul class="tr-log">${log}</ul>` : ''}
        ${(st.titles || []).length ? `<p class="tr-titles">${st.titles.map(x=> `<span>🏷️ ${escapeHtml(x)}</span>`).join('')}</p>` : ''}</section>
    </div>
  </section>`;
  const van = document.getElementById('trVan'), wrap = document.getElementById('trRoadWrap');
  const centre = at=>{ if(!wrap) return; const a = wrap.querySelector('.tr-stop[data-tr-tier="1"]'), b = wrap.querySelector('.tr-stop[data-tr-tier="2"]'); if(!a || !b) return;
    const step = b.offsetLeft - a.offsetLeft, x = a.offsetLeft + a.offsetWidth / 2 + (at - 1) * step; wrap.scrollLeft = Math.max(0, x - wrap.clientWidth / 2); };
  if(van){ const to = +van.dataset.to, from = vanAt(fromPts); centre(from);
    if(to !== from && !reducedMotion()){ requestAnimationFrame(()=> requestAnimationFrame(()=>{ van.classList.add('is-driving'); van.style.setProperty('--at', to); centre(to); setTimeout(()=> van.classList.remove('is-driving'), 1700); })); }
    else { van.style.setProperty('--at', to); centre(to); } }
  if(st.seen !== st.pts){ st.seen = st.pts; res4TrailSave(st); }
  root.querySelectorAll('[data-tr-tier]').forEach(b=> b.onclick = ()=>{ const t = +b.dataset.trTier; const got = st.claimed.includes(t);
    if(t <= reached && !got){ const r = b.getBoundingClientRect(), cur = res4TrailClaim(t); res4TrailPick = t; renderTrailPage(); if(cur) try{ rewardRush(r, cur); }catch(e){} return; }
    res4TrailPick = res4TrailPick === t ? null : t; root.querySelectorAll('.tr-stop.is-picked').forEach(x=> x.classList.remove('is-picked')); if(res4TrailPick) b.classList.add('is-picked');
    document.getElementById('trPick').innerHTML = res4TrailPickHTML(st, reached); wirePick(); });
  const wirePick = ()=> root.querySelectorAll('[data-tr-claim]').forEach(b=> b.onclick = ()=>{ const r = b.getBoundingClientRect(), cur = res4TrailClaim(+b.dataset.trClaim); renderTrailPage(); if(cur) try{ rewardRush(r, cur); }catch(e){} });
  wirePick();
  const all = document.getElementById('trClaimAll'); if(all) all.onclick = ()=>{ const r = all.getBoundingClientRect(), cur = res4TrailClaimAll(); renderTrailPage(); try{ rewardRush(r, cur); }catch(e){} };
  const chest = document.getElementById('trChest'); if(chest) chest.onclick = ()=>{ if(res4TrailClaimChest()) renderTrailPage(); else denyShake(chest); };
}
function profileAccountHTML(extra){
  const on = isSignedIn();
  const body = !on ? `<span class="sr-only" id="cloudSyncStatusLine"></span>${authFormHTML('profile')}` : `<p class="pf-acct-line">${cloudUserEmail ? escapeHtml(cloudUserEmail) + ' · ' : ''}<span id="cloudSyncStatusLine">Checking…</span></p>
    ${userHasPasswordIdentity() ? '' : `<details class="add-password"><summary>Add a password (to also log in with email)</summary>
      <form id="addPasswordForm" class="auth-email-form"><input id="addPasswordInput" type="password" placeholder="New password (8+ characters)" autocomplete="new-password" minlength="8"><div class="auth-actions"><button type="submit" class="btn primary">Save password</button></div><div class="cloud-link-msg" id="addPasswordMsg" hidden></div></form></details>`}`;
  return `<details class="panel pf-account" id="cloudAccountPanel"><summary><span class="pf-dot${on ? ' ok' : ''}" aria-hidden="true"></span>${on ? `<b>${escapeHtml(cloudUserLabel || 'Your account')}</b>` : `<b>${escapeHtml(TX('ui.pf-signin'))}</b>`}<span class="pf-go" aria-hidden="true">›</span></summary>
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
function searchResultsHTML(){
  if(Social.searching) return '<p class="fr-empty">Searching…</p>';
  if(Social.searchResults===null) return '';
  if(!Social.searchResults.length) return `<p class="fr-empty">No players found for “${escapeHtml(Social.searchTerm)}”. Names need 3+ letters; friend codes are 6 characters.</p>`;
  const known = new Map(Social.rows.map(r=> [r.requester_id===cloudUserId ? r.addressee_id : r.requester_id, r]));
  return Social.searchResults.map(p=>{
    const r = known.get(p.id);
    const state = !r ? `<button type="button" class="btn small primary" data-fr-add="${p.id}">＋ Add</button>`
      : r.status==='accepted' ? '<span class="fr-pending">Friends ✓</span>'
      : r.status==='pending' ? (r.addressee_id===cloudUserId ? `<button type="button" class="btn small primary" data-fr-accept="${r.id}">Accept</button>` : '<span class="fr-pending">Requested</span>')
      : '<span class="fr-pending">Blocked</span>';
    return `<div class="fr-row"><div class="fr-avatar" aria-hidden="true">${escapeHtml((p.display_name||'?').charAt(0).toUpperCase())}</div><div class="fr-main"><div class="fr-name">${escapeHtml(p.display_name||'Player')}</div><div class="fr-sub">#${escapeHtml(p.friend_code||'')} · Rating ${Math.round(p.rating||1500)}</div></div><div class="fr-actions">${state}</div></div>`;
  }).join('');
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
function renderFriendsListOnly(){ const el = document.getElementById('frLists'); if(el){ el.innerHTML = friendsListHTML(); } }
async function cancelMyInvite(){
  const inv = Social.outgoingInvite; if(!inv) return;
  Social.outgoingInvite = null; clearTimeout(myInvitePoll);
  let err = null;
  try{ ({ error: err } = await sbClient.rpc('cancel_match_invite', {p_id: inv.id})); }catch(e){ err = e; }
  if(err){ Social.outgoingInvite = inv; pollMyInvite(); showToast(TX('toast.couldn-t-cancel-the-invite', {err: netErrText(err)}), 'error'); }
  if(currentTab==='friends') renderFriends();
}
function marketNet(price){ return Math.max(1, Math.floor((Math.floor(Number(price)||0) * Math.round((1-MARKET_FEE)*100)) / 100)); }
function rpcMissing(err){ const code = String((err && err.code) || ''), msg = String((err && (err.message || err.details)) || ''); return code === 'PGRST202' || code === '42883' || /could not find the function/i.test(msg); }
async function rpcV2(name, args){
  if(!marketV2Missing[name]){
    const r = await sbClient.rpc(name + '_v2', args);
    if(!r.error || !rpcMissing(r.error)) return r;
    marketV2Missing[name] = true;
  }
  return sbClient.rpc(name, args);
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
function marketSellIdx(id){ const i = spendableCopyIdx(id)[0]; return (myCardCopies[id] || []).length > 1 && i != null ? i : -1; }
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
function placeOverlay(cls, html, ms){
  const f = document.createElement('div'); f.className = cls; f.setAttribute('aria-hidden','true'); f.innerHTML = html || '';
  document.body.appendChild(f); setTimeout(()=> f.remove(), ms || 900);
}
function goHome(){
  playSubTab = 'conquest';
  switchTab('home');
}
function caveSeeded(str){ let h = 2166136261 >>> 0; for(let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return ()=>{ h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
function mountCaveFires(canvas, map){
  canvas.querySelectorAll(':scope > .cave-fire').forEach(e=> e.remove());
  if(!mapBlotsOut(map) || map.endless) return;
  const progress = loadConquestProgress();
  const nodes = [...canvas.querySelectorAll(':scope > .map-node[data-lkey]:not(.kind-tutorial)')].map(n=> ({key: n.dataset.lkey, x: parseFloat(n.style.left), y: parseFloat(n.style.top)})).filter(q=> isFinite(q.x) && isFinite(q.y));
  const seen = caveFiresSeen[map.id], first = !seen, lit = new Set(seen || []), glow = map.id === 'mj', reduce = reducedMotion();
  let k = 0;
  caveFireSpots(map.id, nodes).forEach(sp=>{
    const done = progress.completed.includes(conquestNodeId(map.id, sp.key)), fresh = done && !first && !lit.has(sp.key + '@' + sp.x.toFixed(1));
    const f = document.createElement('span'); f.className = 'cave-fire' + (glow ? ' is-glow' : '') + (done && !fresh ? ' is-lit' : ''); f.setAttribute('aria-hidden', 'true');
    f.dataset.fireNode = sp.key; f.style.left = sp.x.toFixed(2) + '%'; f.style.top = sp.y.toFixed(2) + '%';
    f.innerHTML = '<i class="cf-glow"></i><i class="cf-stones"></i><i class="cf-logs"></i><i class="cf-flame"></i><i class="cf-flame cf-f2"></i><i class="cf-spark"></i>';
    canvas.appendChild(f);
    if(fresh){ const delay = (reduce ? 300 : 1500) + (k++) * 450;
      setTimeout(()=>{ if(!f.isConnected) return; f.classList.add('is-lit', 'is-igniting'); try{ SoundKit.fireIgnite && SoundKit.fireIgnite(); }catch(e){} setTimeout(()=> f.classList.remove('is-igniting'), 1600); }, delay); }
    if(done) lit.add(sp.key + '@' + sp.x.toFixed(1));
  });
  caveFiresSeen[map.id] = lit;
  try{ ui13MountTorch(canvas, map); }catch(e){}
}
function emptyFieldPoint(bf){
  const b = bf.getBoundingClientRect();
  const cards = [...bf.querySelectorAll('.board-card:not(.slot-target):not(.empty-slot):not(.center-slot-empty)')].map(c=> c.getBoundingClientRect()).filter(r=> r.width);
  for(let t = 0; t < 40; t++){
    const x = b.left + b.width*(0.08 + Math.random()*0.84), y = b.top + b.height*(0.15 + Math.random()*0.7);
    if(cards.every(r=> x < r.left - 30 || x > r.right + 30 || y < r.top - 20 || y > r.bottom + 20)) return {x, y, b};
  }
  return null;
}
function battleLightAt(el, dmgType, big){
  if(!battleWeather || !battleWeather.flash || !el) return;
  const bf = document.getElementById('battlefieldEl'); if(!bf) return;
  const b = bf.getBoundingClientRect(), r = el.getBoundingClientRect();
  const x = Math.max(0, Math.min(1, (r.left + r.width/2 - b.left)/b.width));
  const y = Math.max(0, Math.min(1, (r.top + r.height/2 - b.top)/b.height));
  battleWeather.flash(x, y, LIGHT_COLORS[dmgType] || LIGHT_COLORS.physical, big ? 0.9 : 0.55, big ? 0.6 : 0.32, big ? 900 : 520);
  if(big && battleWeather.wave) battleWeather.wave(x, y, LIGHT_COLORS[dmgType] || LIGHT_COLORS.physical, 0.9, 760);
}
function setShadersEnabled(on){
  try{ localStorage.setItem(SHADER_KEY, on ? 'on' : 'off'); }catch(e){}
  if(!on){ if(ShaderM) ShaderM.destroyAll(); return; }
  mountEntranceShaders();
  try{ if(currentTab==='home') mountSceneShader(document.querySelector('#view-home .hs-back'), {scale: 0.5, intensity: 0.8});
       if(currentTab==='play' && playSubTab==='conquest' && !matchState && !conquestWorldView) mountMapShader(conquestShaderHost(), conquestSelectedMap); }catch(e){}
}
function closeAnyOpenSettingsPanel(){
  SETTINGS_OPEN.clear(); settingsFlagSync();
  document.querySelectorAll('.settings-panel').forEach(p=>{
    if(p.hidden) return;
    p.hidden = true;
    const btn = document.getElementById(p.id.replace('settingsPanel','settingsBtn'));
    if(btn){ btn.classList.remove('is-open'); btn.setAttribute('aria-expanded','false'); }
  });
}
function showSpeechBubble(el, text, extraClass, opts){
  if(!el) return;
  const holdS = opts && opts.hold != null ? opts.hold : 1.4;
  if(el._bubble && el._bubble.isConnected) el._bubble.remove();
  const b = document.createElement('div'); el._bubble = b;
  b.className = 'speech-bubble' + (extraClass ? ' ' + extraClass : '');
  b.textContent = text;
  document.body.appendChild(b);
  const bubbleRect = {width: b.offsetWidth, height: b.offsetHeight};
  const uid = el.getAttribute && el.getAttribute('data-uid'), lkey = el.getAttribute && el.getAttribute('data-lkey');
  const f = {b, anchor: el, uid, lkey, bw: bubbleRect.width, bh: bubbleRect.height, l: null, t: null};
  bubbleFollowRead(f); bubbleFollowWrite(f);
  bubbleFollowers.add(f); bubbleFollowStart();
  if(window.StoryUI && StoryUI.bubble(b, holdS)){   }
  else if(hasGsap()){
    gsap.timeline({onComplete:()=> b.remove()})
      .to(b, {opacity:1, scale:1, y:0, duration:.22, ease:'back.out(2.2)'})
      .to(b, {opacity:1, duration:holdS})
      .to(b, {opacity:0, y:-8, duration:.3, ease:'power1.in'});
  } else {
    b.style.opacity = '1'; b.style.transform = 'translateY(0) scale(1)';
    setTimeout(()=>{ b.style.opacity='0'; }, 300 + holdS*1000);
    setTimeout(()=> b.remove(), 650 + holdS*1000);
  }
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
function rankText(sh, place){
  const L = BramblewoodRank.config().ladder;
  if(!sh || sh.placement || sh.lv === 0) return '?';
  if(sh.top) return _t(L.top.name) + (place ? ' #' + place : '');
  return _t(L.names[sh.tier - 1]) + (sh.step ? ' ' + sh.step : '');
}
function rankPoolRating(){ return rankToRating(rankSeek('collection')); }
function rankTake(kind, s, d){
  const note = d.status === 'unknown' ? 'offline' : d.draw ? 'draw' : d.refused === 'fast' ? 'fast' : d.refused || d.status === 'lapsed' ? 'lapsed' : null;
  const out = note || !d.state ? {note: note || 'lapsed'} : rankOut(kind, rankState(kind, s), d.state, d);
  if(d.state) s[kind] = d.state; delete rankHomeAt[kind]; return rankLast(kind, s, out);
}
function rankGone(kind, s, g){
  const out = g.free ? {note: 'gone-free', n: g.n | 0, max: g.max | 0} : g.delta == null ? {note: 'gone-place'} : {note: 'gone', d: Math.round(g.delta)}; rankLast(kind, s, out);
  try{ showToast(rankNoteText(out), g.free ? 'ok' : 'warn'); }catch(e){}
}
function rankFinish(kind, id, outcome, oppPts, done){
  const ref = rankRef(id), s = rankLoad(), o = s.open[kind], how = o && o.ref === ref ? o.how : s.srv ? 'fail' : 'local', keep = out=>{ rankLast(kind, s, out); rankSave(s); return out; };
  if(rankStarts[ref]){
    rankEnded.add(ref); if(o && o.ref === ref) o.out = outcome; const now = keep({note: 'counting'}), st = rankStarts[ref];
    rankLine(kind, ()=> st.then(()=> new Promise(res=>{ const end = a=>{ try{ if(done) done(a); }catch(e){} res(); }, a = rankFinish(kind, id, outcome, oppPts, end); if(a.note !== 'counting') end(a); }))); return now; }
  if(o && o.ref === ref) delete s.open[kind];
  const local = s=>{
    if(kind === 'collection' && !outcome){ rankLast(kind, s, {note: 'draw'}); rankSave(s); return s.last[kind]; }
    const st = rankState(kind, s), me = st.pts != null ? st.pts : BramblewoodRank.placementNext(st).pts, opp = Math.min(me + 200, oppPts == null ? Math.min(me, RANK_OPP_TOP) : Math.min(oppPts, RANK_PEER_TOP));
    const r = BramblewoodRank.applyResult(st, kind === 'expedition' ? {wentOutAt: outcome, opponents: [{pts: opp}]} : {wins: outcome > 0 ? 1 : 0, losses: outcome < 0 ? 1 : 0, opponents: [{pts: opp}]});
    const out = rankOut(kind, st, r.state, r); s[kind] = r.state; rankLast(kind, s, out); rankSave(s); rankMoment(out); return out; };
  if(how === 'local' || rankMissing) return local(s);
  if(how === 'fail' || s.wait[kind] && s.wait[kind].ref !== ref) return keep({note: 'offline'});
  if(!rankOnline() && !s.srv) return local(s);
  s.wait[kind] = {ref, outcome}; if(!rankOnline()) return keep({note: 'wait'}); const now = keep({note: 'counting'});
  const sent = rankCall('rank_report', {p_kind: kind, p_ref: ref, p_outcome: outcome}).then(d=>{ const s2 = rankLoad(); let a;
    if(d.err && s2.srv && !rankMissing){ a = s2.wait[kind] && s2.wait[kind].ref === ref ? rankLast(kind, s2, {note: 'wait'}) : s2.last[kind]; rankSave(s2); return done(a); }
    if(!rankWaitDone(kind, s2, ref)) return done(s2.last[kind]);
    if(rankMissing || d.err || d.status === 'unknown' && !s2.srv) return done(local(s2));
    a = rankTake(kind, s2, d); rankSave(s2); if(a.a) rankMoment(a); done(a); }).catch(()=>{});
  rankQ[kind] = (rankQ[kind] || Promise.resolve()).then(()=> sent);
  return now;
}
function rankHex(lv, title){ const t = (((typeof window !== 'undefined' && window.FX || {}).V || {}).rankTiers || [])[Math.max(0, (lv || 1) - 1)] || {icon: '', c: '#d8b07a', d: '#6a4420'};
  return `<i class="rank2-hex" style="--c:${t.c};--d:${t.d}" ${title ? `role="img" title="${escapeAttr(title)}" aria-label="${escapeAttr(title)}"` : 'aria-hidden="true"'}><span>${t.icon}</span></i>`; }
function rankOutHTML(o){
  if(!o) return ''; if(RANK_NOTE[o.note]) return `<span class="rank2-out" role="status">${escapeHtml(rankNoteText(o))}</span>`;
  const a = o.a; if(!a) return '';
  if(!a.lv) return `<span class="rank2-out"><b>${escapeHtml(TX(a.final ? 'ui.rank2-final' : 'ui.rank2-place', {n: a.n | 0, max: a.max | 0}))}</b>${rankPips(a.n, a.max)}</span>`;
  const d = rankNum(o.d), sg = rankSg;
  return `<span class="rank2-out">${rankHex(a.lv)}<b>${escapeHtml(rankText(a))}</b>${d == null ? '' : `<span class="rank2-d ${d >= 0 ? 'raid-rating-up' : 'raid-rating-down'}" aria-label="${escapeAttr(TX('ui.rank2-pts', {n: sg(d)}))}">${d >= 0 ? '▲' : '▼'} <b>${Math.abs(d)}</b></span>`}</span>${
    Array.isArray(o.why) && o.why.length > 1 ? `<span class="rank2-why">${o.why.filter(w=> RANK_WHY[w[0]]).map(w=> `<span>${escapeHtml(_t(TX(RANK_WHY[w[0]])))  } ${sg(Number(w[1]) || 0)}</span>`).join('')}</span>` : ''}`;
}
async function rankHomeLoad(kind){
  if(!rankOnline() || rankHomeAt[kind] === 'busy') return; rankHomeAt[kind] = 'busy'; await rankFlush(kind); const d = await rankCall('rank_home', {p_kind: kind}); rankHomeAt[kind] = Date.now(); rankHomeErr[kind] = !!d.err && !rankMissing;
  if(!d.err){ rankHome[kind] = d; const s = rankLoad(); s.srv = 1; if(d.me && d.me.state) s[kind] = d.me.state; rankSave(s); }
  if(currentTab === 'ranking') renderRanking();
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