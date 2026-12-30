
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
function transformWhenText(tf){ const w = transformCondsOf(tf).map(k=> transformCondName(k, tf)); return w.join(tf && tf.mode === 'or' ? ' or ' : ' & ') || '?'; }
function whoOfAction(t){ return t.who || ({buff:'self', shield:'self', grantFastForward:'self', exile:'self', harden:'ally', embolden:'ally', grant:'ally'})[t.do] || 'enemy'; }
function thrGrantApp(k, e){ const g = e && e[k + 'Grant']; return g && typeof g === 'object' && Object.keys(g).length ? g : {attack: 2, health: 2}; }
function eng27GrantN(g){ return Math.max(1, Math.round(Number(g && g.n) || 2)); }
function eng30Carrier(c, defs){ const d = c && defs ? defs[c._condBase || c.defId] || defs[c.defId] : null, e = (d && d.effects) || {}; return !!(e.consecration || e.desecration); }
function eqHardyOf(d){ const e = (d && d.equip) || {}, v = e.hardy != null ? e.hardy : e.lives; return v != null && Number(v) > 0 ? Math.max(1, Math.min(9, Math.round(Number(v)))) : 1; }
function maxCopiesForRarity(rarity){ const k = rarity||'common'; if(RARITY_MAX_COPIES[k] != null) return RARITY_MAX_COPIES[k]; const d = typeof RARITY_DEFS !== 'undefined' && RARITY_DEFS.find(x=> x.key === k); return (d && d.as && RARITY_MAX_COPIES[d.as]) || RARITY_MAX_COPIES.common; }
function rarityRevealedForPlayer(r, reach){
  const k = ROAD_RARITY_STEPS[roadRarityStep(r)], at = RARITY_INTRO[k] || 0;
  if(reach == null){ try{ reach = trackMapReached(); }catch(e){ reach = 0; } }
  const side = Object.keys(SIDE_RARITY_INTRO).find(id=> SIDE_RARITY_INTRO[id] === k);
  if(roadNever(r)) return false;
  if(side){ if(reach >= (ROAD_MAIN_FROM[k] || ROAD_EPIC_HEROIC_FROM)) return true; try{ return typeof conquestMapCleared === 'function' && conquestMapCleared(side); }catch(e){ return false; } }
  return reach >= at;
}
function archetypesOf(d){
  if(Array.isArray(d.archetypes) && d.archetypes.length) return d.archetypes;
  if(d.archetype) return [d.archetype];
  return ['Misc'];
}
function cardBackClass(d, who){ let p3 = ''; try{ p3 = p3BackCls(who === 'rival' ? p3Rival() : who === 1 || who === 2 ? p3LookOf(who) : COS.myLook()); }catch(e){} return 'bw-back bk-' + (CARD_BACKINGS[d] ? d : cardBackingKind(d)) + p3; }
function amoreLiveState(c){ const lc = c ? (currentCardByUidSafe(c.uid) || c) : null; return !lc ? 'single' : lc.amoreBroken ? 'broken' : lc.amoreWith != null ? 'love' : 'single'; }
function pounceWords(v){ const m = pounceMode(v); return m === 'attack' ? '&lt;Att&gt;' : m === 'health' ? '&lt;Hp&gt;' : String(numOr(Array.isArray(v) ? v[1] : v, 1)); }
function skillMetNow(){ try{ const q = seenCardIds().size + ':' + coachSeen.size + ':' + Object.keys(myCardCopies || {}).length + ':' + Object.keys(liveCards || {}).length, now = Date.now();
  if(skillMetMemo && skillMetMemo.q === q && (skillMetMemo.sync || now - skillMetMemo.at < 400 || (now - skillMetMemo.at < 20000 && document.documentElement.classList.contains('po2-open')))) return skillMetMemo.set;   const set = skillBookSeen(), memo = skillMetMemo = {q, at: now, set, sync: true}; queueMicrotask(()=>{ memo.sync = false; }); return set; }catch(e){ return null; } }
function bt3Unpremiered(d){ const m = typeof matchState !== 'undefined' ? matchState : null;
  if(!d._foe || !m || !m.conquestNode || (typeof adminModeEnabled !== 'undefined' && adminModeEnabled)) return [];
  const n = mapNumberOf(m.conquestNode.mapId); return n == null ? [] : Object.keys(d.effects).filter(k=> skillValOn(d.effects[k]) && premiereMapOf(k) > n); }
function ui23DarkBlindPip(c){ try{ const m = matchState; if(!c || !m || m.over || !m.engine || !m.engine.darkMissOf || !m.players) return '';
  let pid = null; [1, 2].forEach(p=>{ const pl = m.players[p]; if(pl && pl.row && [...pl.row.left, ...pl.row.center, ...pl.row.right].some(x=> x && x.uid === c.uid)) pid = p; }); if(pid == null) return '';
  const x = m.engine.darkMissOf(c, pid, m.players); if(!(x > 0)) return '';
  const tip = x >= 1 ? TX('ui.dark-miss-all') : TX('ui.dark-miss-share', {share: x >= 0.5 ? '1/2' : '1/4'});
  return `<span class="abadge blind ui23-darkblind" title="${escapeAttr(tip)}">${iconHTML('blind-now', '🕶️')}</span>`; }catch(e){ return ''; } }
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
function ui23SnapCollection(m){ if(!m || m._ui23Seen) return; m._ui23Seen = new Set(seenCardIds()); m._ui23Owned = new Set([...(myUnlockedCardIds || [])].concat(Object.keys(myCardCopies || {}).filter(id=> (myCardCopies[id] || []).length))); }
function isEasterEgg(d){ return !!(d && (d.easterEgg || EASTER_EGG_IDS.includes(d.derivedFrom || d.id) || (d.source && d.source.kind === 'easteregg'))); }
function hslToRgb(h, s, l){ s /= 100; l /= 100; const k = n=> (n + h/30) % 12, a = s * Math.min(l, 1 - l), f = n=> l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return [255*f(0), 255*f(8), 255*f(4)]; }
function bwAudioWake(){ try{ if(document.hidden || SoundKit.getMasterVolume() <= 0) return; const c = SoundKit.audioContext();
  if(c && c.state !== 'running' && c.state !== 'closed') c.resume().then(()=> bwLoopWake(false), ()=>{}); }catch(e){} }
function eng28PrintedDef(d){ try{ const id = d && d.printedFrom; const p = id ? getCardDefs()[id] : null; return p && p !== d ? p : null; }catch(e){ return null; } }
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
function codexSkillsChosen(){ return Array.isArray(codexFilter.skills) ? codexFilter.skills.filter(k=> typeof k === 'string') : []; }
function skillDefOf(key){ return SKILL_DEFS.find(x=> x.key === key) || PASSIVE_DEFS.find(x=> x.key === key) || null; }
function skillAggregateOf(id){ return SKILL_AGGREGATES.find(a=> a.id === id) || null; }
function cfApply(ids, defs, f){ return ids.filter(id=> cfMatch(defs[id], f)); }
function amendNum(now, own){ const c = amendCls(now, own); return c ? `<span class="${c}">${now}</span>` : String(now); }
function shieldRunHTML(now, own, magic){
  if(!(now > 0) && !(own > 0)) return '';
  const c = amendCls(now, own), num = now !== 1;
  const label = magic ? `${TX('ui.skn-magic-armor')} ${now}: ${TX('ui.eng9-magic-armor', {n: now})}` : `${skillDefOf('armor').label} ${now}: ${TX('ui.eng9-armor', {n: now})}`;
  return `<span class="ar-run${magic ? ' ar-magic' : ''}${num ? ' is-num' : ''}" data-n="${now}" title="${escapeAttr(label)}" aria-label="${escapeAttr(label)}" role="img">${shieldSVG(c, num ? false : magic)}${num ? `<b class="ar-n">${now}</b>` : ''}</span>`;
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
function trigLeadIcon(t){ const on = t && t.on; return on === 'perTurn' ? '🕐' : on === 'onSacrifice' ? '🦷' : on === 'onPitch' ? '🃏' : eng28DeathTrig(t) ? '💀' : on === 'onSpawn' ? '⬆️' : '⚡'; }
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
function renderEditor(){ return ensureGroup("admin").then(()=> renderEditor.apply(this, arguments)); }
function mountEditorSide(){ return ensureGroup("admin").then(()=> mountEditorSide.apply(this, arguments)); }
function renderEditorInner(){ return ensureGroup("admin").then(()=> renderEditorInner.apply(this, arguments)); }
function conquestNodeBeaten(progress, mapId, key){ const id = conquestNodeId(mapId, key); return !!(progress && progress.clearedAt && progress.clearedAt[id] && (progress.completed||[]).includes(id)); }
function ui36NextRarities(n){
  try{
    const st = loadFactionPool(), defs = getCardDefs(), map = trackMapReached(), owed = faction2Owed(st);
    const ids = [].concat(...faction2OwnSides().map(faction2SideIds)).filter(id=> faction2Drawable(st, id, map, owed) > 0);
    const r = ids.map(id=> defs[id].rarity || 'common').sort((a, b)=> RARITY_TIER_BANDS.indexOf(a) - RARITY_TIER_BANDS.indexOf(b))[0] || 'common';
    return Array(n).fill(r);
  }catch(e){ return Array(n).fill('common'); }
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
function sync2BaseHold(rows, whole, uid){
  uid = ((rows || []).find(r=> r && r.profile_id) || {}).profile_id || uid; if(!uid) return;
  const k = SYNC2_BASE_KEY + ':' + uid, b = (!whole && sync2BaseRead(uid)) || {};
  (rows || []).forEach(r=>{ if(!r || !r.card_id || !('copies' in r) || (r.profile_id && r.profile_id !== uid)) return;
    const m = {}; (Array.isArray(r.copies) ? r.copies : []).forEach(e=>{ if(e && typeof e.u === 'string') m[e.u] = e.l | 0; }); b[r.card_id] = m; });
  try{ localStorage.setItem(SYNC2_BASE_KEY + ':synced:' + uid, '1'); localStorage.setItem(k, JSON.stringify(b)); }catch(e){ try{ localStorage.removeItem(k); }catch(e2){} }
}
function deckSyncNetError(error){ return !error || error.name === 'TypeError' || /fetch|network|timeout|offline|Load failed/i.test(String(error.message || error)) || error.status === 0; }
function deckSyncRetrySoon(){ if(deckSyncRetryTimer) return; deckSyncRetryTimer = setTimeout(()=>{ deckSyncRetryTimer = null; if(isSignedIn()) deckSyncPull('retry'); }, DECK_SYNC_RETRY_MS); }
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
function saveRatingLocal(){ try{ localStorage.setItem('bramblewood_arena_rating', String(myRating)); }catch(e){} soonCheckMilestones(); }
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
function ui2EnergyPulse(pill){ if(!pill) return; pill.classList.remove('ui2-energy-pulse'); void pill.offsetWidth; pill.classList.add('ui2-energy-pulse'); clearTimeout(pill._ui2T); pill._ui2T = setTimeout(()=> pill.classList.remove('ui2-energy-pulse'), 520); }
function energyShortToast(cost){
  try{ SoundKit.deny && SoundKit.deny(); }catch(e){}
  let t = document.getElementById('energyShortToast');
  if(t) t.remove();
  t = document.createElement('div'); t.id = 'energyShortToast'; t.className = 'energy-short-toast'; t.setAttribute('role', 'status');
  t.innerHTML = `You don’t have enough energy <small>${cost ? `needs ${cost}⚡, you have ${currentEnergy()}⚡` : `you have ${currentEnergy()}⚡`}</small>`;
  document.body.appendChild(t);
  setTimeout(()=>{ t.classList.add('is-out'); setTimeout(()=> t.remove(), 450); }, 2000);
}
function cardBaseLevel(d){
  if(!d) return 1;
  if(d.kind === 'baby' && !d.token) return 0;
  if(d.baseLevel != null && Number.isFinite(Number(d.baseLevel))) return Number(d.baseLevel);
  const qs = d.source && (d.source.kind==='quest' || d.source.kind==='errand' || d.source.kind==='base');
  if(d.faction || d.id==='wandering-traveller') return 1;
  if(['bee-knight', 'forager-ant'].includes(d.derivedFrom || d.id)) return 1;
  return (d.basic || d.rarity==='starter' || d.tutorial || d.quest || qs) ? 0 : 1;
}
function loadUnlockedCardIds(){
  try{ const raw = localStorage.getItem('bramblewood_arena_unlocked'); if(raw){ const arr = JSON.parse(raw); if(Array.isArray(arr)) return new Set(arr); } }catch(e){}
  return new Set();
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
function cardRarityTier(d){ if(!d) return 'common'; const r = d.rarity || 'common'; if(LEVEL_COST_MULT[r] != null && r !== 'starter') return r; const as = (RARITY_DEFS.find(x=> x.key===r) || {}).as; return as || (r === 'starter' ? 'common' : 'common'); }
function grantDropCastle(id){ const s = ownedDropCastles(); if(s.has(id)){ addCastleDuplicate(id, 1); return 'spare'; } s.add(id); try{ localStorage.setItem(CASTLES_OWNED_KEY, JSON.stringify([...s])); }catch(e){} return 'new'; }
function castleUnlocked(ch){
  if(ch && ch.drop) return ownedDropCastles().has(ch.id);
  if(!ch || !ch.unlockMap) return true;
  try{ const m = CONQUEST_MAPS.find(x=> x.id===ch.unlockMap); const b = mapEnderNodeOf(ch.unlockMap); return !!(b && (loadConquestProgress().completed||[]).includes(conquestNodeId(m.id, b.key))); }catch(e){ return false; }
}
function forgeCastlesHTML(){ return forgeReinforceHTML(); }
function castleCanTemper(id){ const L = castleLevelOf(id); if(L >= CASTLE_LIMIT_MAX) return false; if(L >= 20 && levelGateNeed(LIMIT_BREAK_LEVEL)) return false;   const c = castleNetCost(L, id); return (myCurrencies.blossoms||0) >= (c.blossoms||0) && (myCurrencies.dust||0) >= c.dust && (myCurrencies.gold||0) >= c.gold && Object.entries(c.mats||{}).every(([m, n])=> ownedCount(m) >= n); }
function wireDeckTop(){
  { const st = document.querySelector('#deckHeroBanner [data-deck-stats]'); if(st) st.onclick = ()=>{ deckStatsOn = !deckStatsOn; refreshDeckHeroBanner(); const n = document.querySelector('#deckHeroBanner [data-deck-stats]'); if(n) n.focus({preventScroll: true}); }; }
  document.querySelectorAll('#deckHeroBanner [data-loadout]').forEach(b=> b.addEventListener('click', ()=> openLoadoutPicker(b.dataset.loadout)));
  const nm = document.querySelector('#deckHeroBanner [data-rename-deck]');
  if(nm){ nm.addEventListener('click', ()=> startDeckRename(nm, nm.dataset.renameDeck));
    nm.addEventListener('keydown', e=>{ if((e.key==='Enter' || e.key===' ') && !nm.querySelector('input')){ e.preventDefault(); startDeckRename(nm, nm.dataset.renameDeck); } }); }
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
function heroHallLevelFlourish(body){
  if(!heroLevelUpPending) return; heroLevelUpPending = 0;
  if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const card = body.querySelector('.hero-card-big'); if(!card) return;
  card.classList.remove('is-levelling'); void card.offsetWidth; card.classList.add('is-levelling');
  setTimeout(()=> card.classList.remove('is-levelling'), 1500);
}
function socketApply(id, uid, kind){
  if(socketApplyProblem(id, uid, kind)) return null;
  const d = getCardDefs()[id], c = socketCopyOf(id, uid), cost = socketCost(d, 'apply');
  if(!socketPay(cost)) return null;
  const st = materiaStore(); st[kind]--; saveMateria();
  (myCardSockets[id] = myCardSockets[id] || {})[c.uid] = gemParts(copySocketGem(id, c.uid)).concat(kind).join('+'); saveCardSockets(); invalidateCardDefs();
  return {id, uid: c.uid, kind, cost};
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
function loadMyProfile(){
  try{ const raw = localStorage.getItem('bramblewood_arena_profile'); if(raw) return JSON.parse(raw); }catch(e){}
  return null;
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
function livePushRaidAttempt(a, onDone){
  if(!liveCanWrite()){ onDone && onDone(false); return; }
  sbClient.from('raid_week_attempts').insert({boss_id: a.bossId, cycle: a.cycle, owner_id: cloudUserId, display_name: a.name, avatar: a.avatar, deck: publicDeck(a.deck), damage: Math.max(0, Math.min(10000, a.damage|0)), won: !!a.won})
    .then(({error})=>{ if(liveTableMissing(error)) LiveData.available = false; onDone && onDone(!error); }, ()=> onDone && onDone(false));
}
function expeditionLateDraw(){ try{ if(expeditionOpen() && !matchState){ if(currentTab === 'home') renderHome(); else if(currentTab === 'play') renderPlay(); } }catch(e){} }
function expandDialogueDock(){ if(!dialogueDockCollapsed) return; dialogueDock(); const dock = document.getElementById('dialogueDock'); if(dock && dock._setCollapsed) dock._setCollapsed(false); else dialogueDockCollapsed = false; }
function nthFightKey(mapId, k){ const m = CONQUEST_MAPS.find(x=> x.id===mapId); const f = m ? m.nodes.filter(x=> x.kind!=='tutorial' && x.kind!=='raidboss') : []; return f[k-1] ? f[k-1].key : null; }
function spotAvailable(spot, progress){
  progress = progress || loadConquestProgress();
  const map = CONQUEST_MAPS.find(m=> m.id===spot.map); if(!map || !isMapUnlocked(map, progress)) return false;
  const after = spotAfterKeys(spot);
  return after.every(k=> (progress.completed||[]).includes(conquestNodeId(spot.map, k)));
}
function areaSpriteOf(key){ return AREA_SPRITE_OF[key] || (/^coop-/.test(String(key)) ? 'dungeon' : null); }
function mapWellHTML(){
  if(!decorShown('m1', '~well', '0-1')) return '';
  const seen = !!loadDialogueFlags()['seen:well_m1'];
  const p = decorPos('m1', '~well', {x:67, y:79});
  const gated = !decorRevealed('m1', '~well', '0-1'), m1 = CONQUEST_MAPS.find(m=> m.id==='m1');
  return `<button type="button" class="map-well ${seen ? 'is-done' : 'is-new'} ${gated ? 'is-gated' : ''}" id="mapWell" data-lkey="~well" style="left:${p.x}%; top:${p.y}%;" title="${escapeAttr('An old well' + (m1 ? decorGateNote(m1, '~well', '0-1') : ''))}" aria-label="An old well">
    ${waySpriteHTML('well', '🪣')}
    ${seen ? '' : '<span class="map-spot-new">!</span>'}</button>`;
}
function wandererDealCost(p){ return {gold: Math.round((p.cost.gold||0)*(1 - WANDERER_DISCOUNT)), gems: Math.round((p.cost.gems||0)*(1 - WANDERER_DISCOUNT))}; }
function mapOfNode(node){ const all = typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : []; const hint = node && NODE_MAP_HINT.get(node); return (hint && all.find(m=> m.id===hint)) || all.find(m=> (m.nodes||[]).includes(node)) || null; }
function fightMapNumber(node){
  const no = nodeMapNumber(node), m = mapOfNode(node); if(!m || !m.sub || m.tower) return no;
  const parentNo = mapNumberOf(m.parent); return parentNo == null ? no : Math.max(no, parentNo + sideMapAhead(m));
}
function brambleHp(v){ const n = Number(v); return n > 0 ? Math.max(1, Math.round(n * BRAMBLE_SCALE)) : v; }
function skirmishLeadersOf(node, mapId){
  if(!node) return [];
  if(Array.isArray(node.leaders)) return node.leaders.filter(Boolean);
  if(node.leaderId) return [node.leaderId];
  const bk = baseKind(node.kind || 'skirmish'), bossy = LEADER_KINDS.includes(bk);
  if(node.virtual || (bk !== 'skirmish' && !bossy)) return [];
  let m = null; try{ m = (mapId && CONQUEST_MAPS.find(x=> x.id === mapId)) || mapOfNode(node) || mapOfNode(edRealNode(node)); }catch(e){}
  if(!m || m.endless || m.tower || m.reserved || m.id === 'mtut') return [];
  const no = mapNumberOf(m.id); if(no == null || (!bossy && no < SKIRMISH_LEADER_FROM_MAP)) return [];
  const sid = nodeShowcaseId(node); return sid ? [sid] : [];
}
function fieldKindRows(r, defs){ if(!(r && r.fieldKinds)) return []; let list = []; try{ list = fieldKindEntries(r.fieldKinds); }catch(e){} if(!Array.isArray(list)) return [];
  return list.filter(e=> FIELD_KIND_LOOK[e.id] && fieldKindCanHold(e, r, defs)).map(e=>{ const rule = TX('ui.fk-' + e.id), codex = e.id === 'tunnelers' ? ' ' + TX('ui.fk-tunnelers-codex') : '';
    return {key: 'fk-' + e.id, fk: e.id, fkOn: e.on, icon: FIELD_KIND_LOOK[e.id][0], name: TX('ui.fk-' + e.id + '-name'), text: rule + codex, tip: '', short: rule}; }); }
function boonText(id){ return TX('ui.df3-' + id); }
function boonRowWithCount(row, st){ if(!row || !st) return row; row.short = row.selfish ? boonTheme(row.selfish)     : boonCountLine(st); row.boonOn = !!st.on; return row; }
function revealGateTip(ra){ try{ if(!ra) return '';
  if(ra.mapNum != null) return Number(ra.mapNum) > 20 ? TX('ui.rel2-gate-later') : TX('ui.reveal-gate-mapnum', {n: Number(ra.mapNum)});
  if(ra.map){ const n = mapNumberOf(ra.map); return n != null && n > 20 ? TX('ui.rel2-gate-later') : TX('ui.reveal-gate-map', {n: n != null ? n : ra.map}); } }catch(e){} return ''; }
function refDeckName(name){ if(!name || !name.lead) return '';
  let lead = name.lead; try{ const d = getCardDefs()[name.lead]; if(d && d.name) lead = d.name; }catch(e){}
  const word = typeof TX === 'function' ? TX('ui.bal13-tactic-' + name.tactic) : name.tactic, roman = ['', ' II', ' III', ' IV', ' V', ' VI', ' VII', ' VIII', ' IX', ' X'][(name.n || 1) - 1] || '';
  return (typeof TX === 'function' ? TX('ui.bal13-deck-name', {lead, tactic: word}) : lead + ' ' + word) + roman; }
function saveXp(x){ try{ localStorage.setItem(XP_KEY, JSON.stringify(x)); }catch(e){} }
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
function medalTier(counter, value){ const m = STAT_MEDALS.find(x=> x.counter===counter); let t = -1; if(m) m.steps.forEach((s,i)=>{ if(value>=s) t = i; }); return t; }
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
function castleTileHTML(c, extra){ return `<div class="ab-castle-tile ${extra||''}"><div class="ab-castle-ico">${c.icon||'🏰'}</div><div class="ab-castle-name">${escapeHtml(c.name)}</div><div class="ab-castle-hp">🏰 ${c.health} HP</div><div class="ab-castle-fx">${escapeHtml(castleBlurb(c))}</div></div>`; }
function clearAsyncMatchState(){ try{ localStorage.removeItem(ASYNC_MATCH_KEY); }catch(e){} }
function applyJumperSkirmishes(){
  const progress = loadConquestProgress(), admin = typeof adminModeEnabled !== 'undefined' && adminModeEnabled, optional = new Set();
  JUMPER_SKIRMISHES.forEach(j=>{
    const map = CONQUEST_MAPS.find(m=> m.id === j.map); if(!map) return;
    const done = k=> (progress.completed || []).includes(conquestNodeId(j.map, k));
    const before = map.nodes.find(n=> n.key === j.before), i = map.nodes.findIndex(n=> n.key === j.node.key);
    if(before && !Array.isArray(before._designRequires)){ const p = ((nodeEdits[j.map]||{}).patches||{})[j.before];
      before._designRequires = (p && Array.isArray(p.requires)) ? (before.requires || []).slice() : jumperBeforeLinks(before.requires, j); }
    const show = admin || done(j.after) || done(j.node.key);
    if(!show){ if(i >= 0 && map.nodes[i].jumper) map.nodes.splice(i, 1); return; }
    const opt = !admin && !!before && done(j.before) && !done(j.node.key);
    let node = i >= 0 ? map.nodes[i] : null;
    if(!node){
      const plain = Object.assign({}, map, {nodes: map.nodes.filter(n=> !n.secret && !n.jumper)}), ps = mapNodePositions(plain);
      const a = ps[plain.nodes.findIndex(n=> n.key === j.after)] || {x:45, y:50}, b = ps[plain.nodes.findIndex(n=> n.key === j.before)] || {x:55, y:50};
      const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, off = j.offset == null ? 7 : j.offset;
      const pos = {x: Math.max(6, Math.min(94, (a.x + b.x)/2 - dy/L*off)), y: Math.max(8, Math.min(92, (a.y + b.y)/2 + dx/L*off))};
      const patch = cleanSecretPatch(((nodeEdits[j.map]||{}).patches||{})[j.node.key]);
      node = Object.assign(JSON.parse(JSON.stringify(j.node)), {jumper:true, entrance: j.entrance, requires: secretDesignedLinks(j.map, j.node.key), fixedPos: pos}, patch);
      map.nodes.splice(Math.max(0, map.nodes.indexOf(before)), 0, node);
    }
    node.secret = opt || undefined; if(!node.secret) delete node.secret;
    if(opt) optional.add(j.map + ':' + j.node.key);
  });
  [...new Set(HIDDEN_SKIRMISHES.map(h=> h.map).concat(JUMPER_SKIRMISHES.map(j=> j.map)))].forEach(mid=>{
    const map = CONQUEST_MAPS.find(m=> m.id === mid); if(!map) return;
    resolveSecretLinks(map, new Set(JUMPER_SKIRMISHES.filter(j=> j.map === mid && optional.has(mid + ':' + j.node.key)).map(j=> j.node.key)));
  });
}
function jumperArrivals(map, canvas){
  if(!map || !canvas || (typeof adminModeEnabled !== 'undefined' && adminModeEnabled) || conquestLayoutEdit) return;
  const st = jumperState(); let changed = false;
  JUMPER_SKIRMISHES.filter(j=> j.map === map.id).forEach(j=>{
    const node = map.nodes.find(n=> n.key === j.node.key); if(!node || node.secret || st.arrived[j.node.key]) return;
    const done = (loadConquestProgress().completed || []).includes(conquestNodeId(map.id, j.node.key)); st.arrived[j.node.key] = Date.now(); changed = true; if(done) return;
    const el = canvas.querySelector(`.map-node[data-lkey="${j.node.key}"]`); if(!el) return;
    const ps = mapNodePositions(map), at = k=> ps[map.nodes.findIndex(n=> n.key === k)];
    fxHook('mapJumperArrive', el, node.entrance || j.entrance || 'meteor', {canvas, from: at(j.after), to: at(j.before)});
    setTimeout(()=>{ try{ showToast(TX('toast.jumps-you-on-the-road-beat', {icon: node.icon, name: node.name}), 'warn'); }catch(e){} }, 2600);
  });
  if(changed) saveJumperState(st);
}
function mfxSplitLayers(css){
  const out = []; let depth = 0, cur = '';
  for(const ch of css){ if(ch === '(') depth++; else if(ch === ')') depth--; if(ch === ',' && !depth){ out.push(cur.trim()); cur = ''; } else cur += ch; }
  if(cur.trim()) out.push(cur.trim()); return out;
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
function fitFirstClearLabels(){
  document.querySelectorAll('.cnp-rw.is-done').forEach(box=>{
    const lab = box.querySelector('.cnp-rw-label'); if(!lab || !box.offsetWidth) return;
    box.classList.remove('label-tick');
    if(lab.offsetWidth > box.offsetWidth * 0.8) box.classList.add('label-tick');
  });
}
function rememberLastMap(mapId, nodeKey, pick){ try{ const v = JSON.stringify({map: mapId, node: nodeKey || null}); if(localStorage.getItem(LAST_MAP_KEY) === v) return; localStorage.setItem(LAST_MAP_KEY, v);
  if(pick){ clearTimeout(lastMapPushT); lastMapPushT = setTimeout(()=>{ try{ livePushProgress(false); }catch(e){} }, 2000); } }catch(e){} }
function bal24RefLineHTML(key, weak, m){
  m = m || bal24Mark(key); if(!m || m.mapRef == null) return '';
  const r = BAL24_PRO_MARKS.rule || {}, cut = Math.round((weak ? r.wkStrong : r.skEasy) * 100), pct = Math.round(m.mapRef * 100), bad = !!m.flag, gen = String(BAL24_PRO_MARKS.generated || '').slice(0, 10);
  const tip = TX('ui.ui35-ref-tip', {date: gen || '?'});
  return `<span class="bal24-refline" data-flag="${bad ? m.flag : ''}" data-ref-pct="${pct}" title="${escapeAttr(tip)}"><b>${escapeHtml(TX(weak ? 'ui.ui35-ref-wk' : 'ui.ui35-ref-sk', {pct}))}</b> <span class="bal24-band">${escapeHtml(TX(weak ? 'ui.ui35-ref-cut-wk' : 'ui.ui35-ref-cut-sk', {cut}))}${bad && m.flagRef != null ? ' · ' + escapeHtml(TX('ui.ui35-ref-worst', {pct: Math.round(m.flagRef * 100)})) : ''}</span>${gen ? ` <small class="ui35-ref-date">${escapeHtml(gen)}</small>` : ''}</span>`;
}
function pl2ProPreview(key){
  const f = findProFight(key); if(!f){ showToast(TX('ui.pro-unknown', {key: String(key || '')}), 'warn'); return false; }
  if(matchState && !matchState.over){ showToast(TX('ui.pro-busy'), 'warn'); return false; }
  if(!adminModeEnabled && !isMapUnlocked(f.map, loadConquestProgress())) return startProFight(key);
  if(matchState && matchState.over) endMatch();
  { const o = document.getElementById('skirmishEditorOverlay'); if(o && !o.hidden){ o.hidden = true; o.innerHTML = ''; } }
  conquestWorldView = false; conquestSelectedMap = f.map.id; conquestSelectedNodeKey = f.node.key; playSubTab = 'conquest';
  if(currentTab === 'play') renderPlay(); else switchTab('play');
  return true;
}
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
function dungeonRunLost(mapId){
  const map = CONQUEST_MAPS.find(m=> m.id === mapId); if(!isDailyDungeonMap(map)) return 0;
  const best = dungeonBestFloor(mapId), s = loadDungeonTickets(); s.best = s.best || {}; s.best[mapId] = best; saveDungeonTickets(s);
  const p = loadConquestProgress(), ids = new Set(map.nodes.map(n=> conquestNodeId(map.id, n.key))), before = p.completed.length;
  p.completed = p.completed.filter(id=> !ids.has(id)); const wiped = before - p.completed.length;
  if(wiped) saveConquestProgress(p); return wiped;
}
function sw2ArenaPane(){ return pl2ArenaPane === 'casual' ? 'casual' : 'modes'; }
function gdDefOf(id){ return gdDefs()[id] || (matchState && matchState.coop && matchState.coop.T.defs[id]) || null; }
function gdSeatName(i){ const r = GD.s && GD.s.room, x = r && r.seats[i]; if(!x) return TX('ui.ar3-seat-empty'); return x.cpu ? TX('ui.coop2-cpu-name') : (x.name || TX('ui.ar3-you')); }
function gdPeopleHTML(opt){ opt = opt || {}; const size = opt.size || gdPlayers(); let icons = '', label;
  if(opt.fixed){ icons = Array.from({length: size}, ()=> '<i class="gd-p is-on">👤</i>').join(''); label = TX('ui.coop2-players-n', {n: size}); }
  else { const humans = opt.humans || 0, cpu = opt.cpu || 0;
    for(let i = 0; i < size; i++) icons += i < humans ? '<i class="gd-p is-on">👤</i>' : i < humans + cpu ? '<i class="gd-p is-cpu">🤖</i>' : '<i class="gd-p is-free">👤</i>';
    label = TX('ui.en5-gd-players-in', {n: humans + cpu, size}); }
  return `<span class="gd-people" role="img" aria-label="${escapeAttr(label)}" title="${escapeAttr(label)}">${icons}<small>${escapeHtml(opt.fixed ? label : `${(opt.humans || 0) + (opt.cpu || 0)} / ${size}`)}</small></span>`; }
function gdCodeClean(v){ return String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); }
function gdLocalTaken(key){ return !!gdLocalCodes()[key]; }
function gdRowLabel(m, r){ const s = CoopM.seatOfRow(m.coop.T.typeId, r); return s == null ? '' : (s === m.coop.seat ? TX('ui.coop2-row-yours') : TX('ui.coop2-row-of', {name: gdSeatName(s)})); }
function rarityAtLeastRare(r){
  const d = RARITY_DEFS.find(x=> x.key === r), key = d ? (d.as || d.key) : 'common';
  return RARITY_DEFS.findIndex(x=> x.key === key) >= RARITY_DEFS.findIndex(x=> x.key === 'rare');
}
function cardRewardGotMap(){ try{ const o = JSON.parse(localStorage.getItem(CARD_REWARD_GOT_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; }catch(e){ return {}; } }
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
function allRaidDefs(){ const base = RAID_DEFS_BASE.map(d=>{ const e0 = raidDefEdits[d.id]; if(!e0) return d; const e = raidEditScaled(e0, d); const add = RAID_NEW_KEYS.filter(k=> !(k in e) && (k in d)).concat(e.roundsV >= 2 ? [] : Object.keys(RAID_RETIRED_VALUES).filter(k=> e[k] === RAID_RETIRED_VALUES[k] && (k in d) && d[k] !== e[k])); return add.length ? Object.assign({}, e, Object.fromEntries(add.map(k=> [k, d[k]]))) : e; }); Object.keys(raidDefEdits).forEach(id=>{ if(!RAID_DEFS_BASE.some(d=> d.id===id)) base.push(raidEditScaled(raidDefEdits[id], null)); }); return base; }
function currentRaidAttempts(def, cycle, inst){
  inst = inst || myRaidInstance(def, cycle);
  const live = (liveRaidParts[def.id+':'+cycle] || {}).rows || [];
  return live.concat(raidOwnAttempts(def, cycle).filter(a=> !a.pushed)).filter(a=> (a.instance || 1) === inst);
}
function raidRewardFromLabel(from){ return from === 'pack' ? TX('results.rc-claim-pack-card') : from === 'faction' ? TX('results.rc-claim-faction-card') : TX('results.raid-claim-card'); }
function raidRewardCardInfo(id, from){
  const d = getCardDefs()[id]; if(!d) return null;
  const r = rarityDef(d.rarity || 'common') || {}, name = d.name || id, rarity = r.label || d.rarity || '', fromLabel = raidRewardFromLabel(from);
  return {d, name, rarity, color: r.color || '', fromLabel, aria: [name, rarity, fromLabel].filter(Boolean).join(' · '), tip: TX('results.rw3-card-open')};
}
function openRaidEditor(){ return ensureGroup("admin").then(()=> openRaidEditor.apply(this, arguments)); }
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
function raidAtkDmgText(a){ const {lo, hi} = raidAtkRange(a); return hi > lo ? lo + '–' + hi : String(hi); }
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
function starterDeckTarget(pick){ let r = 0; try{ r = typeof TUTORIAL_FACTION_REWARDS !== 'undefined' && TUTORIAL_FACTION_REWARDS ? TUTORIAL_FACTION_REWARDS[0] + TUTORIAL_FACTION_REWARDS[1]   : tutorialRewardIds().length + tutorialRewards2(pick || 'both').length; }catch(e){} return Math.max(STARTER_SHOWN, DECK_SIZE - r); }
function showFactionScreen(){
  if(loadFactionChoice() && matchState && matchState.mode === 'tutorial') return;
  const el = document.getElementById('factionScreen');
  if(!el){ beginTutorialStage(1); return; }
  el.hidden = false;
  if(factionCountdownTimer){ clearInterval(factionCountdownTimer); clearTimeout(factionCountdownTimer); factionCountdownTimer = null; }
  const rb = document.getElementById('factionRandomBtn');
  if(rb){ rb.hidden = true; factionCountdownTimer = setTimeout(()=>{ rb.hidden = false; rb.classList.add('fs-appear'); factionCountdownTimer = null; }, 15000); }
  if(rb) rb.onclick = ()=>{ const pick = Math.random() < 0.5 ? 'otters' : 'hummingbirds'; try{ SoundKit.unlock && SoundKit.unlock(); }catch(e){} showToast(pick === 'otters' ? TX('toast.the-river-chose-the-otters') : TX('toast.the-river-chose-the-hummingbirds'), 'ok'); setTimeout(()=> resolveFactionChoice(pick), 350); };
  const lore = document.getElementById('factionLore');
  const setLore = key=>{ if(!lore) return; const L = FACTION_LORE[key]; lore.innerHTML = L ? `<b>${escapeHtml(L.name)}</b>${escapeHtml(L.play)}<details class="faction-story"><summary>${escapeHtml(TX('ui.uxf-story'))}</summary>${escapeHtml(L.lore)}</details>` : escapeHtml(TX('ui.uxf-side-hint')); };
  [['factionOtterBtn','otters'],['factionHummingbirdBtn','hummingbirds'],['factionRandomBtn','random']].forEach(([id, key])=>{ const b0 = document.getElementById(id); if(!b0) return;
    b0.addEventListener('mouseenter', ()=> setLore(key)); b0.addEventListener('focus', ()=> setLore(key)); });
  const otterBtn = document.getElementById('factionOtterBtn'); if(otterBtn) otterBtn.onclick = ()=> resolveFactionChoice('otters');
  const hbBtn = document.getElementById('factionHummingbirdBtn'); if(hbBtn) hbBtn.onclick = ()=> resolveFactionChoice('hummingbirds');
  setLore(null);
  wireFactionShowcase(el);
}
function saveTutorialCfg(){ try{ localStorage.setItem(TUTORIAL_CFG_KEY, JSON.stringify(tutorialCfg)); }catch(e){} }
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
function isFactionPoolDef(d){ const s = d && cardSourceOf(d); return !!(s && s.kind === 'pack' && (parseInt(s.tier, 10) || 1) === 11); }
function factionCopyLevel0(id){
  try{ if(!FACTION_COPY_LEVEL0 || !copyModelOn()) return; const d = copyBaseDef(id); if(!isFactionLevel0Def(d)) return;
    const a = myCardCopies[id] || [], c = a[a.length - 1]; if(!c) return;
    if(a.slice(0, -1).some(x=> x && copyLevel(id, x) > 0) || (myCardLevels[id] | 0) > cardBaseLevel(d)) return;
    c.level = 0; c.lv0 = 1; if(cardBaseLevel(d) > 0) c.hatch = 1;
    tutorialHatchlingIfAllZero(id); saveCardCopies(); }catch(e){}
}
function eggChoiceBusy(){ try{ if(typeof matchState !== 'undefined' && matchState && !matchState.over) return true; return !!document.querySelector('.modal-overlay'); }catch(e){ return true; } }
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
function dungeonWaveVfx(m){
  const d = m.dungeon; if(!d) return;
  try{ battleToast(`🗝️ ${_t('A new bramble rises')}: ${d.wave + 1}/${d.waves.length}${d.lastCarry ? ` (+${d.lastCarry} ${_t('Health carried over')})` : ''}`, 'ok', 'wave'); }catch(e){}
  try{ SoundKit.bossRumble && SoundKit.bossRumble(); }catch(e){}
  const castle = document.querySelector('[data-hq="B"]'); if(castle){ castle.classList.remove('castle-pop'); void castle.offsetWidth; castle.classList.add('castle-pop'); }
  (d.justSpawned||[]).forEach((uid, i)=>{ const el = boardCardEl(uid); if(!el || typeof gsap === 'undefined' || reducedMotion()) return;
    gsap.fromTo(el, {y: -260, opacity: 0, rotation: (i % 2 ? 6 : -6)}, {y: 0, opacity: 1, rotation: 0, duration: .9, delay: .15 + i*.18, ease: 'power3.out', clearProps: 'transform,opacity'}); });
  d.justSpawned = null;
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
function bosslvl1Bonus(no){ return bosslvl1StepDust(no >= 1 ? 2 + Math.floor((no - 1) / 10) : 2); }
function bosslvl1Boss(node){
  let m = null; try{ m = node && mapOfNode(node); }catch(e){} if(!m || m.sub || m.endless || m.tower || m.reserved) return null; const no = mapNumberOf(m.id); if(no == null) return null;
  const fl = roadCurveFights(m), hard = fl.filter(n=> roadFightHardness(n) === 1), boss = hard.filter(n=> baseKind(n.kind || 'skirmish') !== 'skirmish').pop() || hard.pop(); if(!boss || boss.key !== node.key) return null;
  const sk = fl.filter(n=> n !== boss && baseKind(n.kind || 'skirmish') === 'skirmish'); if(!sk.length) return null;
  const avg = sk.reduce((t, n)=> t + (roadEnemyLevelExact(n) || 0), 0) / sk.length, lead = skirmishLeadersOf(node, m.id);
  return {ids: lead.length ? lead : [nodeShowcaseId(node)].filter(Boolean), level: Math.max(roadEnemyLevelExact(node) || 0, bosslvl1LevelOf(bosslvl1Exp(avg) + bosslvl1Bonus(no))), avg};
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
function ui32SkillText(m){ const ks = Object.keys(m); if(!ks.length) return TX('ui.ui32-no-skills'); return ks.map(k=>{ const p = skillDefOf(k); return (p && p.label ? p.label : k) + (m[k] > 1 ? ' ' + m[k] : ''); }).join(', '); }
function skaud1RetireDef(d){ const L = eng35Lib(); return L && L.retireDef && d ? L.retireDef(d) : d; }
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
function ms1Done(){ try{ return JSON.parse(localStorage.getItem(MS1_KEY) || '{}') || {}; }catch(e){ return {}; } }
function mapui2AtLevel(r, defs, lv){
  if(lv == null) return r; const keysOf = typeof ux8CardSkillKeys === 'function' ? ux8CardSkillKeys : ui18CardSkillKeys;
  return Object.assign({}, r, {ids: r.ids.filter(id=>{ const d = defs[id], x = d && keysOf(d).find(q=> q.key === r.key); return !!x && x.lvl <= Math.max(lv, typeof cardBaseLevel === 'function' ? cardBaseLevel(d) : 0); })});
}
function mapskPremText(key){
  if(!mapskPrem) return ''; const a = mapskPrem.first.get(key), p = mapskPrem.plan.get(key);
  return (a != null ? TX('ui.mapsk-map', {n: a}) : TX('ui.mapsk-none')) + (p != null && p !== a ? ' · ' + TX('ui.mapsk-planned', {n: p}) : '');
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
function rw3FreeSource(id, d, fi){
  const f = (fi.get(id) || [])[0]; if(f) return {code: f.code};
  if(rw3IsBaby(d) && rw3Want(d) > 0) return {general: true};
  const pt = basicPackTierOf(d); if(pt) return {txt: TX('ui.pk1-in-pack', {n: pt})};
  const k = cardSourceOf(d).kind, em = {nest: '🥚', quest: '🗝️', smith: '⚒️', secret: '❔'}[k]; return em ? {txt: em, tip: cardWhereToGetText(d)} : null;
}
function rw3FreeRows(defs){ const fi = rw3FightIndex(); return rw3FreeIds(defs).map(id=> ({id, src: rw3FreeSource(id, defs[id], fi)})); }
function ui37Save(){ try{ localStorage.setItem(UI37_KEY, JSON.stringify(ui37Picks)); }catch(e){} }
function ui37Arr(a){ return [...new Set((Array.isArray(a) ? a : []).filter(x=> typeof x === 'string' && x))]; }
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
function ui37Publish(top){
  clearTimeout(ui37Timers[top]);
  ui37Timers[top] = setTimeout(async ()=>{
    const e = ui37Picks[top], row = e ? {data: Object.assign({kind: 'map-picks', mapId: top, mapNo: mapNumberOf(top), yes: ui37Arr(e.yes), no: ui37Arr(e.no), targets: e.t || {}}, typeof e.after === 'string' && e.after ? {sub: true, after: e.after, afterNo: mapNumberOf(e.after)} : {})  , deleted: false, deleted_snapshot: null} : {data: null, deleted: true, deleted_snapshot: null};
    let ok = false; try{ ok = (typeof cloudCardAdmin !== 'undefined' && cloudCardAdmin) ? await cloudWriteCardOverride('__cfg:map-picks:' + top, row) : false; }catch(x){ ok = false; }
    ui37Status = {ok, at: Date.now()}; const s = document.getElementById('ui37Status'); if(s) s.textContent = ui37StatusText();
  }, 700);
}
function ui29Ok(defs){ return id=>{ const d = defs[id]; return !!d && !d.token && !d.test && !d.derivedFrom && !/@(lv|p)\d/.test(id) && (adminModeEnabled || !isEasterEgg(d)); }; }
function ui29LiveIndex(){
  const defs = getCardDefs(), out = {};
  ui29Lists().forEach(x=>{ if(x.adv || !(x.kind === 'shop' || x.kind === 'unsold') || !(x.pool >= 1 && x.pool <= 10)) return; ui29ListCards(x, defs).forEach(id=>{ if(!out[id]) out[id] = x.plan; }); });
  return out;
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
function sbRitualPts(d){ const r = d && d.effects && d.effects.ritual; return r && typeof r === 'object' ? Object.values(r).reduce((a, b)=> a + (Number(b)||0), 0) : 0; }
function sbSkillCost(effects, cfg){
  let t = 0; Object.entries(effects||{}).forEach(([k, v])=>{
    const BB = typeof BramblewoodBudget !== 'undefined' ? BramblewoodBudget : null;
    if(BB && BB.contextFlagCovered && BB.contextFlagCovered(k, effects)) return;
    { const cx = BB && BB.contextS ? BB.contextS(k, v, inner=> sbSkillCost(inner, cfg)) : null; if(cx){ t += cx.S; return; } }
    const rule = cfg.skills[k] !== undefined ? cfg.skills[k] : SB_DEFAULT_SKILLS[k], num = typeof v === 'number' ? v : (Array.isArray(v) ? v.reduce((a, b)=> a + (+b||0), 0) : 0);
    if(rule === 'v') t += Math.max(1, num); else if(rule === '-v') t -= Math.max(1, v === true ? (SB_PAY_DEF[k] || 1) : num);   else if(typeof rule === 'number') t += rule; else t += 1 + (num > 1 ? Math.floor(num / 2) : 0); });
  return t;
}
function ui27SkillCount(){ return ensureGroup("admin").then(()=> ui27SkillCount.apply(this, arguments)); }
function testKitSkillDefs(){ return Registry.skills().filter(sd=> TESTKIT_SKILL_KINDS.has(sd.kind) && !sd.retired); }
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
function testKitTourHTML(){
  const all = testKitSkillDefs(), i = testKit.tour, cur = i >= 0 && all[i];
  return `<div class="tk-tour"><span class="tk-tour-label">One at a time</span><button type="button" class="btn small" id="tkTourPrev" aria-label="Previous skill">◀</button><span class="tk-tour-name">${cur ? `${i+1}/${all.length} · ${escapeHtml(cur.label)}` : `${all.length} skills`}</span><button type="button" class="btn small" id="tkTourNext" aria-label="Next skill">▶</button></div>`;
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
function packsetRowsHTML(){ return ensureGroup("admin").then(()=> packsetRowsHTML.apply(this, arguments)); }
function adminu1Map(r){
  const ids = Array.isArray(r.maps_cleared) ? r.maps_cleared : []; let best = -1, map = null;
  (typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : []).forEach((m, i)=>{ if(ids.includes(m.id) && i > best){ best = i; map = m; } });
  return {idx: best, label: map ? (map.icon || '') + ' ' + map.name : ''};
}
function ui17NeedsSql(err){ const t = String((err && (err.code + ' ' + err.message)) || err || ''); return /PGRST202|42883|does not exist|not find the function|schema cache/i.test(t); }
async function loadRaidBosses(){
  if(!sbClient) { setTimeout(()=>{ if(sbClient) loadRaidBosses(); }, 1500); return; }
  try{
    const { data, error } = await sbClient.from('raid_bosses').select('*').eq('active', true).order('strength', {ascending:true});
    if(error) throw error;
    cloudRaidBosses = data || []; cloudRaidBossesError = false;
  }catch(e){ cloudRaidBosses = []; cloudRaidBossesError = true; }
  if(document.getElementById('playSubBody') && playSubTab==='raid' && !matchState) renderRaidSubTab(document.getElementById('playSubBody'));
}
function lookStock(id){
  const total = ownedCopiesOf(id), shiny = Math.min(shinyCopiesOwned(id), total === Infinity ? 99 : total), skins = {};
  skinsOwnedFor(id).forEach(k=> skins[k.id] = 1);
  return {total, shiny, skins, plain: total === Infinity ? Infinity : Math.max(0, total - shiny)};
}
function neDeckUsed(id){ return (myDeckCounts[id] | 0) + (id && id === myLeaderId ? 1 : 0); }
function neDeckPoolStackHTML(id, defs){
  const d = defs[id], owned = ownedCopiesOf(id), used = neDeckUsed(id), left = owned === Infinity ? Infinity : Math.max(0, owned - used), full = neDeckFull(id, defs);
  const fan = neFanCopies(id).length > 1 || neFanSkins(id).length > 0;
  const tile = cardTileHTML(d, {magnetic:true, size:'full'  , extraClass: owned ? p3TileCls(id, 'tile') : ''  });
  const st = stackHTML(tile, owned === Infinity ? 3 : owned, owned === Infinity ? '' : `${left}/${owned}`, (full ? 'is-spent ne-full' : '') + (fan ? ' ne-fan-host' : ''), deckLimitChipHTML(id, used));
  return fan ? st.replace('<div class="pool-stack', `<div data-ne-fan="${escapeAttr(id)}" class="pool-stack`) : st;
}
function todaysArenaRuleset(d){
  const day = arenaDayNumber(d);
  try{ const forced = localStorage.getItem('bramblewood_arena_ruleset'); const f = ARENA_RULESETS.find(r=> r.id===forced); if(f) return Object.assign({battleMode:'open'}, f); }catch(e){}
  return arenaThemeFor(day);
}
function arenaRuleCardsHTML(rs){
  const rows = arenaAllRows(rs); if(!rows.length) return '<p class="panel-sub">Classic rules today.</p>';
  return rows.map((row, i)=> `<figure class="ar2-rule">${envCardHTML(row, i, row.art || fieldArtKeyOfRow(row, (rs && rs.rules) || {}))}<figcaption><b>${row.icon} ${escapeHtml(row.name)}</b><span>${keywordizeHTML(escapeHtml(row.text))}</span></figcaption></figure>`).join('');
}
function noteMatchReturnSpot(){
  try{ const wrap = document.getElementById('appWrap'); if(matchReturnSpot || (wrap && wrap.classList.contains('in-match'))) return;
    const main = document.querySelector('#view-play .conquest-main'), sub = document.querySelector('#playSubBody');
    matchReturnSpot = {tab: currentTab, sub: playSubTab, map: typeof conquestSelectedMap !== 'undefined' ? conquestSelectedMap : null, y: window.scrollY,
      mainTop: main ? main.scrollTop : null, mainLeft: main ? main.scrollLeft : null, subTop: sub ? sub.scrollTop : null}; }catch(e){}
}
function noteMatchFx(ms, m){
  m = m || (typeof matchState !== 'undefined' ? matchState : null); if(!m) return;
  const until = performance.now() + Math.max(0, ms || 0);
  if(!(m._fxBusyUntil > until)) m._fxBusyUntil = until;
}
function boardOrderOf(m, pid){
  const pl = m.players[pid];
  if(isSlotMatch(m)) return allCardsOnBoard(pl).slice().sort((a,b)=> (a.slot||0)-(b.slot||0)).map(c=> ({uid:c.uid, p:c.slot||0}));
  const list = [...pl.row.left].reverse().concat(pl.row.center, pl.row.right).filter(c=> c.hp>0);
  return list.map((c,k)=> ({uid:c.uid, p:(k+1) - list.length/2}));
}
function stampedeExpected(atk, hp, armor){ return Math.max(0, (Number(atk)||0) - Math.max(0, Number(armor)||0) - Math.max(0, Number(hp)||0)); }
function autoplayBtnInner(on){ return on ? '⏸<span class="trc-lbl"> Auto-play on</span>' : '🤖<span class="trc-lbl"> Auto-play</span>'; }
function nearestSlotTarget(rowEl, clientX){
  let best = null, bestD = Infinity;
  rowEl.querySelectorAll('.slot-target').forEach(el=>{
    const r = el.getBoundingClientRect(); const d = Math.abs((r.left + r.width/2) - clientX);
    if(d < bestD){ bestD = d; best = el; }
  });
  return best;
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
function rt1RiteMarkup(conds, o){ o = o || {}; const n = conds.length, pts = rt1Corners(n), T = 1000 + 250 * (n - 1), f = v=> v.toFixed(1);
  const shape = n >= 3 ? `<polygon points="${pts.map(p=> f(p[0]) + ',' + f(p[1])).join(' ')}"/>` : n === 2 ? `<line x1="${f(pts[0][0])}" y1="${f(pts[0][1])}" x2="${f(pts[1][0])}" y2="${f(pts[1][1])}"/>` : '';
  const candles = conds.map((q, i)=>{ const le = (o.litEl || [])[i]; return `<i class="rt1-candle${q.met ? ' is-lit' : ''}${q.met && le != null ? ' rt1-catch' : ''}" data-k="${q.k}" style="left:${f(pts[i][0])}%; top:${f(pts[i][1])}%; --i:${i}${q.met && le != null ? `; --rt1-lit-el:${-Math.round(le)}ms` : ''}">${EN20_CANDLE_SVG}<b class="rt1-flame"></b></i>`; }).join('');
  return `<div class="rt1-rite${o.enterEl != null ? ' rt1-enter' : ''}" data-sig="${conds.map(q=> q.met ? 1 : 0).join('')}" style="--rt1-n:${n}; --rt1-t:${T}ms; --rt1-el:${-Math.round(o.enterEl || 0)}ms" aria-hidden="true"><i class="rt1-veil"></i><svg class="rt1-shape" viewBox="0 0 100 100" preserveAspectRatio="none">${shape}</svg>${candles}</div>`; }
function hasSacrificeTrigger(d){ return !!(d && d.effects && Array.isArray(d.effects.triggers) && d.effects.triggers.some(t=> t && t.on === 'onSacrifice')); }
function fogPeekGet(m, c, d){
  if(!m._fogPeek) m._fogPeek = new Map();
  if(m._fogPeek.has(c.uid)) return m._fogPeek.get(c.uid);
  const eff = {}; Object.keys((d && d.effects) || {}).forEach(k=>{ if(d.effects[k] && PASSIVE_DEFS.some(p=> p.key === k)) eff[k] = d.effects[k]; });
  let roll = null; try{ roll = fogPeekRoll(currentMatchSeed || 1, c.uid, {effects: eff}); }catch(e){}
  m._fogPeek.set(c.uid, roll); return roll;
}
function ui30TickOn(){ try{ if(typeof reducedMotion === 'function' && reducedMotion()) return false; return !(typeof fxLevel === 'function' && fxLevel() === 'none'); }catch(e){ return true; } }
function isEvoluteCardApp(d){ const e = (d && d.effects) || {}; return !!(e.evolute || e.evoluteAlpha || e.evoluteOmega); }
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
function setDangerFrom(v){ try{ localStorage.setItem(DANGER_FROM_KEY, v); localStorage.removeItem(DANGER_STATE_KEY); }catch(e){} }
function editorPitchColsOf(){ return ensureGroup("admin").then(()=> editorPitchColsOf.apply(this, arguments)); }
function idleSweepTarget(){ try{ return JSON.parse(localStorage.getItem(IDLE_SWEEP_KEY) || 'null'); }catch(e){ return null; } }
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
function isFireDef(d){ return !!(d && !isMagicDef(d) && (d.dmgType === 'heat' || d.dmgType === 'fire')); }
function eng21InspNumFx(uid, kind){
  try{ if(typeof fxAtLeast === 'function' && !fxAtLeast('low')) return; const el = boardCardEl(uid), a = el && el.querySelector('.stats .atk'); if(!a) return;
    if(!document.getElementById('eng21InspCss')){ const st = document.createElement('style'); st.id = 'eng21InspCss'; st.textContent = ENG21_INSP_CSS; (document.head || document.documentElement).appendChild(st); }
    const cls = reducedMotion() ? 'eng21-insp-still' : kind === 'spend' ? 'eng21-insp-spend' : 'eng21-insp-gain';
    a.classList.remove('eng21-insp-gain', 'eng21-insp-spend', 'eng21-insp-still'); void a.offsetWidth; a.classList.add(cls);
    setTimeout(()=>{ try{ a.classList.remove(cls); }catch(e){} }, cls === 'eng21-insp-still' ? 700 : 800);
  }catch(e){}
}
function biomePuff(el){
  let glyphs = null;
  try{ const m = matchState, mid = m && m.conquestNode && m.conquestNode.mapId; const k = mid && typeof ShaderM !== 'undefined' && ShaderM.MAP_KIND ? ShaderM.MAP_KIND[mid] : null; if(k != null) glyphs = BIOME_PUFF[k]; }catch(e){}
  if(!glyphs && matchState && fieldEffectOf(matchState)==='frozen') glyphs = BIOME_PUFF[5];
  leafPuff(el, glyphs);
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
function tideEvadeLive(m){ try{ return !!(m && m.engine && m.engine.tideEvadeOn && m.engine.tideEvadeOn()); }catch(e){ return false; } }
function fieldCondCardHTML(m){
  const fr = matchFieldRules(m), rows = matchFieldCondRows(m, fr);
  if(m && m.mode !== 'tutorial' && !matchFieldUnrevealed(m)) rows.forEach(row=>{ if(FIELD_ROWS_AT_START.has(row.key) || /^fk-/.test(row.key)) markFieldRow(row.key); });
  const tr = terrainOfMatch(m);
  if(tr) maybeTerrainIntro(m);
  if(!rows.length) return '';
  const n = rows.length;
  const cards = rows.map((row, i)=>{
    const st = fieldRowState(row.key), unknown = fieldRowHidden(row.key) && !(m && m.fxLib);
    const def = {id:'__fieldcond', name: row.name.replace(/ · .*$/, ''), icon: row.icon, art: fieldArtOf(fieldArtKeyOfRow(row, fr)), rarity:'common', field:{label:'🌿 <span class="fl-w">Environment</span>', title: unknown ? '?' : row.text}};
    const pip = fieldPipOf(row) ? `<span class="env-pip" aria-hidden="true">${fieldPipOf(row)}</span>` : '';
    const line = `${pip}<div class="env-line">${unknown ? '?' : escapeHtml(row.short)}</div><div class="env-ribbon" aria-hidden="true">${row.selfish ? escapeHtml(TX('ui.df3-theirs')) : 'Environment'}</div>`;
    return matchFieldTileHTML(def, `field-cond env-card biome-${fieldEnvBiome(row.key)}${st === 'new' ? ' has-new' : ''}${row.fk ? ' is-fk' : ''}${row.selfish ? ' is-selfish ' + (row.boonOn ? 'is-boon-on' : 'is-boon-off') : ''}`, `tabindex="0" data-fieldhover="cond:${escapeAttr(row.key)}" role="button" style="--i:${i}" aria-label="${escapeAttr('Environment: ' + row.name + '. ' + (unknown ? fieldRowQTip(row) : row.text))}"`, line);
  }).join('');
  return `<div class="env-stack${n > 1 ? ' is-fanned' : ''}" id="fieldCondCard" style="--n:${n}" role="group" aria-label="Environment cards">${cards}</div>`;
}
function ui16LookName(kind, id){ return TX('ui.ui16-' + kind + '-' + ui16LookOf(kind, id).id); }
function cos2SyncAvatar(){
  const av = loadAvatar(), p = COS.avatarPatch(), before = JSON.stringify(av);
  p.nameGrad = COS.profile().nameGrad;
  Object.keys(p).forEach(k=>{ if(p[k] != null) av[k] = p[k]; else if(k === 'character') av.character = defaultAvatar().character; else delete av[k]; });
  if(JSON.stringify(av) !== before) saveAvatar(av);
}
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
function p3Rival(m){ m = m || matchState; if(!m) return COS.cleanLook(null);
  return m._p3Rival || (m._p3Rival = COS.cleanLook(m.rivalLook || (m.asyncGhost || m.pvpGhost || {}).avatar)); }
function p3RivalLookIn(p){
  const m = matchState; if(!m || m.mode !== 'liveRanked' || !p || typeof p !== 'object') return;
  m.rivalLook = p; m._p3Rival = null; if(!p.reply) p3SendLook(liveMatchSub, true);
  try{ if(!m.resolving && !m.over) renderMatchUI(); }catch(e){} }
function p3Preview(el, it){ if(!el || !it || !fxAtLeast('low') || reducedMotion() || !window.FX || !FX.V || !FX.V.cardArrival) return;
  if(it.category === 'arrival') FX.V.cardArrival(el, p3Slug(it)); else if(it.category === 'farewell') FX.V.cardFarewell(el, p3Slug(it)); }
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
function eng24DefeatAdviceOk(){ try{ const sp = FEATURE_SPOTS.find(x=> x.key === 'deck'); return tabOpen('deck') || (loadTutorialDone() && spotAvailable(sp, loadConquestProgress())); }catch(e){ return true; } }
function collectionRarityFloor(level){
  let row = DECK_PROMPT_FLOORS[0];
  DECK_PROMPT_FLOORS.forEach(r=>{ if((level || 0) >= r.level) row = r; });
  return row.floor == null ? Infinity : Math.max(0, RARITY_TIER_BANDS.indexOf(row.floor));
}
function rewardCastleDrops(m){ return ((m && m.conquestCastleDrops) || []).filter(x=> x && CHARACTER_DEFS[x.id]); }
function chest1NodeOf(m){ return m.conquestNode && ((findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId) || {}).node || m.conquestNode); }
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
function layoutSec(sec){ return sec / layoutSpeedFor(matchState && matchState.speedMult); }
function allyTrailDot(x, y){
  const d = document.createElement('i'); d.className = 'ally-trail-dot'; d.setAttribute('aria-hidden', 'true');
  d.style.cssText = `left:${x}px; top:${y}px;`; document.body.appendChild(d); setTimeout(()=> d.remove(), 520);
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
function oreClangVfx(el){ fx7Run(el, 1000, (add, r)=>{ const cx = r.width/2, cy = r.height*.5;
  add('ring', `left:${cx - 30}px; top:${cy - 30}px; --c:#8fb0d8;`, [FX7_C(0, 0, .3, .9), FX7_C(0, 0, 1.5, 0)], {still:true, ms:600, peak:.7});
  for(let i = 0; i < 3; i++){ const dx = (i - 1)*r.width*.26;
    add('ore', `left:${cx - 7}px; top:${cy - 7}px;`, [FX7_C(0, 0, .3, 0), Object.assign(FX7_C(dx*.6, -r.height*.22 - (i % 2)*8, 1.1, 1), {offset:.35, easing:'ease-in'}), Object.assign(FX7_C(dx, -r.height*.02, 1, 1), {offset:.7}), FX7_C(dx, 4, .8, 0)], {ms:760, delay:i*70}); } }); }
function fx9Piece(host, cls, css){ const i = document.createElement('i'); i.className = 'fx9 fx9-' + cls; if(css) i.style.cssText = css; host.appendChild(i); return i; }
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
function dmgLogText(dmg, dmgType, ev){ const di = DMG_ICON[dmgType], w = DMG_NAME[dmgType], n = ev ? dnLogNum(dmg, ev) : dmg; return di && w ? `${n} ${di[0]} ${w} damage` : String(n); }
function dnMarkSoundKey(mods, blocked, dmg){
  const m = Array.isArray(mods) ? mods : [], k = dnModKey(m, blocked, dmg);
  if(!k) return null;
  if(k === 'blocked') return m.includes('shield') && !m.includes('armor') ? 'shield' : 'blocked';
  if(k === 'weak') return m.includes('weak') || m.includes('vulnerable') ? 'weak' : 'shocked';
  if(k === 'reduced') return DN_MARK_REDUCED_ORDER.find(x=> m.includes(x)) || 'armor';
  return k;
}
function dnText(dmg, type, mods, crit, blocked){ const p = dmgFloatParts(dmg, type, crit, mods, blocked); return p.text.replace(' ', '') + (p.post || ''); }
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
function raidSmackStage(events, m){
  const smacks = (events || []).filter(ev=> ev && ev.type === 'raidSmack');
  if(!smacks.length || !m) return null;
  const owner = {}, deaths = {}, landed = new Set(), waits = [], speed = ()=> Math.max(1, (m && m.speedMult) || 1);
  let lastDeath = 0;
  m._smackHeld = {};
  const land = s=>{ const k = String(s.uid); if(landed.has(k)) return; landed.add(k);
    if(m._smackHeld) delete m._smackHeld[k];
    if(matchState !== m) return;
    const el = boardCardEl(s.uid);
    if(el){ const r = el.getBoundingClientRect();
      if(r.width && Number(s.dmg) > 0){ try{ dnFloat(fxHostAt(el, 1900, r), s.dmg, {type:'physical', mods: s.mods, fit:true}); }catch(e){} }
      try{ if(currentCardByUid(s.uid)) updateCardHpDisplay(s.uid); else {
        const c = [1, 2].map(pid=> ((m.players[pid] || {}).reserve || []).map(row=> Object.values(row || {}).find(x=> x && String(x.uid) === k)).find(Boolean)).find(Boolean);
        const sp = el.querySelector('.stats .hp'); if(sp) pl2SetStat(sp, c ? hpLabelHTML(c, Math.max(0, c.hp)) : '<i class="sg">❤</i>0'); } }catch(e){} }
    const d = deaths[k]; if(d){ delete deaths[k]; const beat = Math.round(140 / speed()); lastDeath = performance.now() + beat;
      setTimeout(()=>{ if(matchState !== m) return; floatDetachDepth++; try{ renderVfxForEvent(d); }catch(e){} finally { floatDetachDepth--; } }, beat); } };
  smacks.forEach(ev=>{
    const struck = (ev.struck || []).filter(s=> s && s.uid != null); let res; const p = new Promise(r=> res = r);
    struck.forEach(s=>{ const k = String(s.uid); owner[k] = true; m._smackHeld[k] = (m._smackHeld[k] || 0) + (Number(s.dmg) || 0); });
    const hook = {claimed:false,
      reach: uid=>{ const s = struck.find(x=> String(x.uid) === String(uid)); if(s) land(s); },
      impact: ()=> struck.forEach(land),
      done: ()=>{ hook.impact(); res(); }};
    ev._smack = hook; waits.push(p);
  });
  return {
    defer: ev=>{ if(!ev || ev.type !== 'death' || ev.uid == null) return false; const k = String(ev.uid);
      if(!owner[k] || landed.has(k)) return false; deaths[k] = ev; return true; },
    played: ev=>{ if(ev && ev._smack && !ev._smack.claimed) ev._smack.done(); },
    wait: async ()=>{
      let all = false; const allP = Promise.all(waits).then(()=>{ all = true; }), t0 = performance.now();
      await Promise.race([allP, sleep(RAID_SMACK_WAIT_MS)]);
      while(!all && matchState === m && document.querySelector('.fxf-tenth .fxf-tentacle') && performance.now() - t0 < 15000) await Promise.race([allP, sleep(200)]);
      smacks.forEach(ev=>{ if(ev._smack) ev._smack.done(); });
      const tail = lastDeath ? lastDeath + Math.round(650 / speed()) - performance.now() : 0;
      if(tail > 0) await sleep(tail);
    },
    end: ()=>{ smacks.forEach(ev=>{ if(ev._smack) ev._smack.done(); }); Object.keys(deaths).forEach(k=>{ const d = deaths[k]; delete deaths[k]; try{ renderVfxForEvent(d); }catch(e){} }); m._smackHeld = null; },
  };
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
function evadeImpactMs(ev){ const A = animMs(), pa = matchState && matchState.pendingArrow; if(ev._cleave) return A.windup; { const q = quickImpactMs(ev); if(q != null) return q; } if(ev.ranged && pa && String(pa.uid) === String(ev.attUid)) return Math.round(A.windup*0.6) + arrowFlightMs(); return A.windup + (ev.ranged ? A.projectile : A.impactPad); }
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
function vis5HzDisarm(ev, el){
  try{ const m = matchState, k = ev.pid + ':s' + ev.slot, e = m && m.vis5Hz && m.vis5Hz[k]; if(e){ delete e.h[ev.kind]; if(!Object.keys(e.h).length) delete m.vis5Hz[k]; }
    const cell = w2CellEl(ev.pid, ev.slot);
    [el, cell].forEach(host=>{ if(!host) return; host.querySelectorAll('.w2-hazard-mark.' + ev.kind).forEach(x=> x.remove()); if(ev.kind === 'trap') host.querySelectorAll('.vis3-trap-ring').forEach(x=> x.remove()); });
  }catch(e){}
}
function eqDetailLine(liveCard){
  const m = matchState, u = liveCard ? (eqLiveUnit(m, liveCard.uid) || liveCard) : null; if(!u || !u.equipment) return null;
  const d = getCardDefs()[u.equipment] || {}, g = eqGrantText((d.equip || {}).grant);
  return u.equipOn ? TX('ui.eq-equipped', {name: d.name || u.equipment, a: d.attack || 0, h: d.health || 0, grant: g ? ', ' + g : ''}) : TX('ui.eq-equipping', {name: d.name || u.equipment});
}
function eq2Rc(uid){ const m = matchState; return m && m.replayCards && uid != null ? m.replayCards[uid] : null; }
function en7LogText(ev, nm){
  if(ev.type === 'diveRise') return {cls:'', text: TX(ev.mode === 'tide' ? 'ui.en7-log-under' : ev.mode === 'ground' ? 'ui.eng32-log-ground' : 'ui.en7-log-aloft', {unit: nm(ev.defId)})};
  if(ev.type === 'diveLand') return {cls:'', text: TX('ui.en7-log-land', {unit: nm(ev.defId)})};
  if(ev.type === 'dive' && ev.strike){ const b = ev.bonus > 0;
    return {cls:'', text: ev.targetDefId ? TX(b ? 'ui.eq2-log-dive' : 'ui.eng32-log-dive0', {unit: nm(ev.attDefId), target: nm(ev.targetDefId), n: ev.bonus}) : TX(b ? 'ui.en7-log-strike-none' : 'ui.eng32-log-dive0-bramble', {unit: nm(ev.attDefId), n: ev.bonus})}; }
  if(ev.type === 'evaded' && (ev.reason === 'aloft' || ev.reason === 'under')) return {cls:'', text: TX('ui.en7-log-miss', {att: nm(ev.attDefId), unit: nm(ev.targetDefId)})};
  if(ev.type === 'evaded' && ev.reason === 'ritual') return {cls:'', text: TX('ui.rc1-log-ritual', {att: nm(ev.attDefId), unit: nm(ev.targetDefId)})};
  return null;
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
function cd1TileHTML(kind){ return CD1_TILE_LIVE[kind] ? `<span class="cd1-tile cd1-t-${kind}" aria-hidden="true"></span>` : ''; }
function vfxcWordColour(raw){ const t = String(raw || ''); if(t.length > 24 || !/[A-Za-z]{3}/.test(t)) return null; for(const [re, c] of VFXC_WORDS) if(re.test(t)) return c; return null; }
function vfxcCaveEcho(el, crit){
  if(!crit || !el || !vfx7Draws()) return 0; const m = matchState, ids = (m && (m._vfx7 || (m._vfx7 = vfx7LooksFor(m)))) || [];
  if(!(vfxcMapNo() === 33 || ids.includes('echoes') || ids.includes('caveIn'))) return 0;
  vfx7Later(el, r=>{ const [x, y] = vfxcMid(r); vfxcN('fx1206-ring', x, y, [[0, 0, .6, 0], [0, 0, 1.4, .8], [0, 0, 5, 0]], 760/vfx7Speed(), 140/vfx7Speed(), {c:'#c9d4ff'}); }); return 1;
}
function vfxdGlints(el, k){
  if(!el || !vfx7Draws()) return 0;
  vfx7Later(el, r=>{ const sp = vfx7Speed(), z = Math.max(11, r.width*.11); for(let i = 0; i < k; i++){ const last = i === k - 1;
    vfxcN('vfxd-glint', r.right - r.width*.05, r.top + r.height*(.62 - .12*i), [[0, 0, .3, 0, 0], [0, 0, last ? 1.5 : 1, 1, 45], [0, 0, last ? 1.1 : .7, 0, 90]], (last ? 640 : 460)/sp, (200 + i*70)/sp, {w:z, h:z}); } });
  return k;
}
function av1CineUpkeep(events, m){ const ev = (events || []).find(e=> av1CinePlan(m, av1CineOf(e))); return ev ? av1CinePlay(ev, m) : av1CinePlay(null, m); }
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
function smithRecipeVisible(r){
  if(adminModeEnabled) return true;
  if(!Object.keys(r.needs).every(id=> myUnlockedCardIds.has(id) || ownedCount(id) > 0)) return false;
  return !craftNeedsHeld(r.out);
}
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
function forgeRaidCostHTML(raid, cost){
  const sh = raidShardsOf(raid.id);
  return btnCostHTML({dust: cost.dust, gold: cost.gold}, [{icon: raidShardIcon(raid), need: cost.shards, have: sh, label: raidShardName(raid)}]);
}
function homeChipsHTML(){
  const out = []; const chip = (id, ico, n, label)=> `<button type="button" class="hv2-chip" id="${id}" aria-label="${escapeAttr(label)}"><span aria-hidden="true">${ico}</span><b>${escapeHtml(n)}</b></button>`;
  try{ if(tabOpen('raid') && featureUnlocked('raid')){ const d = liveRaidDefs()[0]; if(d){ const st = currentRaidStateFor(d), pct = st.total ? Math.max(0, Math.min(100, Math.round(100 * st.remaining / st.total))) : 0; out.push(chip('homeChipRaid', '🐲', pct + '%', TX('ui.uiux1c-chip-raid', {n: pct}))); } } }catch(e){}
  try{ const eggs = nestState().eggs.filter(e=> e.hatchAt), now = Date.now(); if(eggs.length){ const soon = Math.min(...eggs.map(e=> e.hatchAt)), left = soon - now;
    out.push(chip('homeChipEgg', '🥚', left <= 0 ? '✓' : fmtCountdown(left), left <= 0 ? TX('ui.uiux1c-chip-egg-ready') : TX('ui.uiux1c-chip-egg', {t: fmtCountdown(left)}))); } }catch(e){}
  const r = homeReadyCount(), n = r.q + r.a; if(n) out.push(chip('homeChipClaim', '🎁', String(n), TX('ui.uiux1c-chip-claim', {n})));
  return out.length ? `<div class="hv2-chips">${out.join('')}</div>` : '';
}
function giftFounderRenameTicket(guild){
  if(!guild || !(Date.parse(guild.created_at) < RENAME_TICKET_GIFT_BEFORE)) return false;
  try{ if(localStorage.getItem(RENAME_TICKET_GIFT_KEY) === '1') return false; localStorage.setItem(RENAME_TICKET_GIFT_KEY, '1'); }catch(e){ return false; }
  addRenameTickets(1); return true;
}
function shopTicketOnShelf(){ return adminModeEnabled || (tabOpen('guild') && ownsGuild()); }
function itemsUsableIn(m){ return !!m && !m.over && ITEM_PVE_MODES.has(m.mode) && !m.testKit && featureUnlockedSafe('fieldkit'); }
function saveInvSeen(o){ try{ localStorage.setItem(INV_SEEN_KEY, JSON.stringify(o)); }catch(e){} }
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
function addTentPoles(root){ if(root && !root.querySelector(':scope > .tent-pole')) root.insertAdjacentHTML('afterbegin', '<span class="tent-pole left" aria-hidden="true"></span><span class="tent-pole right" aria-hidden="true"></span>'); }
function packCostHTML(pack){
  const bits = [];
  if(pack.cost.gold) bits.push(`${mapleLeafIconHTML()}${pack.cost.gold}`);
  if(pack.cost.gems) bits.push(`🍂${pack.cost.gems}`);
  return bits.join(' ');
}
function refreshPageBar(tab){
  tab = tab || (typeof currentTab !== 'undefined' ? currentTab : 'home');
  const bar = document.getElementById('pageBackBar'); if(!bar) return;
  bar.hidden = tab === 'admin'; if(bar.hidden){ bar.innerHTML = ''; return; }
  try{ refreshTopbarDungeonKey(tab); ui14SyncMapNav(tab); nav4Tier1Sync(tab); }catch(e){}
  const c = pageCameFrom, home = tab === 'home', play = tab === 'play', back = c && c.tab === 'play' ? 'Back to the map' : c && c.tab !== 'home' && c.tab !== tab ? 'Back' : 'Home';
  const sc = nav4Items(tab), many = sc.length > 1; bar.classList.toggle('has-many', many); bar.classList.remove('is-play');
  const lead = backBtnHTML('pageBackBtn', home || (play && playSubTab !== 'autobattle') ? _t('Back') : play && playSubTab === 'autobattle' ? TX('ui.sw2-practice-back') : back).replace('<button ', home ? '<button hidden ' : '<button ');
  bar.innerHTML = `${lead}<b class="pb-title" id="pbTitle"></b>${many ? `<nav class="pb-shortcuts" aria-label="${escapeAttr(nav4Title(tab))}">${sc.map(x=> `<button type="button" class="pb-sc ${x.here(tab) ? 'is-here' : ''}" data-pbsc="${x.key}" ${x.attr || ''} title="${escapeAttr(x.tip || x.name)}" aria-label="${escapeAttr(x.name)}"${x.tip ? ` aria-description="${escapeAttr(x.tip)}"` : ''  } ${x.here(tab) ? 'aria-current="page"' : ''}><span aria-hidden="true">${x.icon}</span><b>${escapeHtml(x.name)}</b></button>`).join('')}</nav>` : ''}`;
  bar.querySelectorAll('[data-pbsc]').forEach(b=> b.onclick = ()=>{ const x = sc.find(y=> y.key === b.dataset.pbsc); if(x && !x.here(tab)){ try{ SoundKit.woodKnock(); }catch(e){} x.go(); } });
  const bb = bar.querySelector('#pageBackBtn'); if(bb) bb.onclick = ()=>{ if(pageBackOverride){ pageBackOverride(); return; }
    if(play){ exitConquestImmersive(); if(playSubTab === 'autobattle'){ playSubTab = 'practice'; renderPlay(); } else switchTab('home'); return; }
    const c2 = pageCameFrom; pageCameFrom = null; if(c2 && c2.tab === 'play'){ if(c2.sub) playSubTab = c2.sub; if(c2.map) conquestSelectedMap = c2.map; } if(c2 && c2.forge) codexSubTab = 'forge'; switchTab(c2 && c2.tab !== tab ? c2.tab : 'home'); };
  try{ res4TrailRefreshBadges(); }catch(e){}
  nav2Sync();
  requestAnimationFrame(()=>{ const row = bar.querySelector('.pb-shortcuts'), cur = row && row.querySelector('.pb-sc.is-here, .pb-sc[aria-current]'); if(cur && row.scrollWidth > row.clientWidth) row.scrollLeft = Math.max(0, row.scrollLeft + cur.getBoundingClientRect().left - row.getBoundingClientRect().left - (row.clientWidth - cur.offsetWidth) / 2); });
}
function handPoseAt(x, y){
  if(!document.body.classList.contains('bw-in-match')){ handBoxC = null; return handPose(''); }
  const g = handBoxC || (handBoxC = handBox()); if(!g) return handPose('');
  const dx = parseFloat(document.documentElement.style.getPropertyValue('--hand-dx')) || 0, cur = document.documentElement.dataset.hand;
  const top = g.t + (cur === 'down' ? 4 : cur === 'up' ? -12 : 0);
  handPose(y >= top && x >= g.l + dx - 12 && x <= g.r + dx + 12 ? 'up' : y < g.bfB ? 'down' : '');
}
function rescueBaby(type, from){ const n = nestState(); const t = babyRewardInfo(type).type; const now = Date.now();
  n.eggs.push({id:'baby'+now.toString(36)+Math.floor(Math.random()*1e4), kind:'baby', type:t, laidAt:now, hatchAt: now + Math.round(BABY_GROW_HOURS*3600e3*nurseTimeFactor()), from: from||''}); saveNestState(n);
  try{ const bi = babyRewardInfo(t); showToast(TX('toast.you-rescued-a-little-baby-it', {v1: bi.icon, v2: bi.name.toLowerCase()}), 'ok'); }catch(e){} }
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
function packCoverArt(pack, k){
  const ids = packCoverCandidates(pack); if(!ids.length) return '';
  const defs = getCardDefs();
  return defs[ids[(Math.abs(k|0)) % ids.length]].art;
}
function packRevealBusy(){ const ov = document.getElementById('packOpenOverlay'); return packRevealInFlight || !!(ov && !ov.hidden) || packRevealQueue.length > 0; }
function trackMapReached(){ try{ const prog = loadConquestProgress(); const mains = mainConquestMaps(); let hi = 0; mains.forEach((m, i)=>{ if(!m.endless   && (prog.completed||[]).some(cid=> cid.indexOf(m.id + ':') === 0)) hi = i; }); return hi; }catch(e){ return 0; } }
function factionOpenRarities(ctx){ return Object.keys(FACTION_RARITY_GATES).filter(k=> factionRarityOpen(k, ctx)); }
function netErrText(err){ const raw = String((err && (err.message || err.details)) || ''); return raw || TX('net.something-went-wrong'); }
function guildRaidBonusText(){ const pct = guildBrambleHpPct(); if(!pct) return ''; return TX('ui.gskill-raid-bonus', {pct}) + (guildRaidLevels().preview ? ' ' + TX('ui.gskill-admin-tag') : ''); }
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
function adminWipeProgress(){ try{ Object.keys(localStorage).filter(k=> /^(bramblewood|bw_)/.test(k) && !DEVICE_SETTING_KEYS.test(k) && !RESET_KEEP.test(k)).forEach(k=> localStorage.removeItem(k)); sessionStorage.clear(); }catch(e){}
  try{ localStorage.setItem(PROGRESS_SHRINK_OK_KEY, '1'); }catch(e){} }
function refreshFriendsBadge(){
  const n = socialBuckets().incoming.length + Social.incomingInvites.length;
  document.querySelectorAll('[data-hometab="friends"] .home-badge').forEach(b=> b.remove());
  if(n>0) document.querySelectorAll('[data-hometab="friends"]').forEach(btn=>{ const s = document.createElement('span'); s.className = 'home-badge'; s.textContent = n; btn.appendChild(s); });
}
function saveNpcFriends(a){ try{ localStorage.setItem(NPC_FRIENDS_KEY, JSON.stringify(a)); }catch(e){} }
function conquestShaderHost(){ return document.getElementById('conquestLayout') || document.getElementById('conquestCanvas'); }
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
function closeAnyOpenSettingsPanel(){
  SETTINGS_OPEN.clear(); settingsFlagSync();
  document.querySelectorAll('.settings-panel').forEach(p=>{
    if(p.hidden) return;
    p.hidden = true;
    const btn = document.getElementById(p.id.replace('settingsPanel','settingsBtn'));
    if(btn){ btn.classList.remove('is-open'); btn.setAttribute('aria-expanded','false'); }
  });
}
function chatterSideOf(el){
  try{ const bf = document.getElementById('battlefieldEl'), r = el.getBoundingClientRect(), b = bf.getBoundingClientRect(); return (r.top + r.height/2) < (b.top + b.height/2) ? 'B' : 'A'; }catch(e){ return 'A'; }
}
function rankText(sh, place){
  const L = BramblewoodRank.config().ladder;
  if(!sh || sh.placement || sh.lv === 0) return '?';
  if(sh.top) return _t(L.top.name) + (place ? ' #' + place : '');
  return _t(L.names[sh.tier - 1]) + (sh.step ? ' ' + sh.step : '');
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