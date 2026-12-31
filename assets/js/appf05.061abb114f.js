
function chargeParts(c){ if(!c || typeof c !== 'object') return null; const n = Math.max(1, Math.floor(Number(c.n)||1)); const act = c.do && typeof c.do === 'object' ? c.do : c; return act && act.do ? {n, act} : {n, act:null}; }
function triggerDetailText(t){ let p = ''; try{ p = triggerPreviewText(t); }catch(e){ return ''; } const i = p.indexOf(', '); const d = i >= 0 ? p.slice(i + 2) : p; return d.charAt(0).toUpperCase() + d.slice(1); }
function bloomCopyLabel(bc){ return TX('ui.bl-head', {when: bloomCopyWhenText(bc)}); }
function parseBloomCopyText(v){ if(v && typeof v === 'object' && !Array.isArray(v)) return v.when ? v : null;
  let t = String(v||'').toLowerCase().replace(/full moon/g, 'fullmoon').replace(/poison\s*kill\w*/g, ' poisonkill ').replace(/\b(another dies|a unit dies|dies)\b/g, ' death ').replace(/\b(killed an enemy|killed|kills?)\b/g, ' kill ');
  const lm = t.match(/(\d+)\s*lumber/); t = t.replace(lm ? lm[0] : '', ' ');
  const when = Object.keys(BLOOM_COPY_COND_NAMES).filter(k=> new RegExp('\\b' + k + '\\b').test(t)); if(!when.length) return null;
  const out = {when, mode: /\bor\b/.test(t) ? 'or' : 'and'}; if(lm && Number(lm[1]) > 0) out.lumber = Number(lm[1]); return out; }
function transformCondsOf(tf){ const w = tf && (tf.when != null ? tf.when : TRANSFORM_PRESETS_APP[tf.name]); return (Array.isArray(w) ? w : [w]).filter(Boolean).map(x=> String(x).toLowerCase().replace(/\s+/g, '')); }
function valSuffix(v){ return (v === true || v === 1 || v === '1' || v == null) ? '' : ' ' + v; }
function parseGrantText(v){
  if(v && typeof v === 'object') return v;
  const out = {};
  String(v||'').replace(/[{}]/g, '').split(/[,;]+/).map(x=> x.trim()).filter(Boolean).forEach(part=>{
    const st = part.match(/^(?:gain\s+)?\+?(-?\d+)\s*\/\s*\+?(-?\d+)$/i); if(st){ out.attack = Number(st[1]); out.health = Number(st[2]); return; }
    const m = part.match(/^(.*?)(?:\s+(-?\d+(?:\.\d+)?))?$/); if(!m) return;
    const name = m[1].trim().toLowerCase().replace(/\s+/g, ' ');
    const pd = (typeof PASSIVE_DEFS !== 'undefined' ? PASSIVE_DEFS : []).find(p=> p.key.toLowerCase() === name.replace(/ /g, '') || String(p.label||'').toLowerCase() === name);
    const key = pd ? pd.key : name.replace(/ (\w)/g, (_, c)=> c.toUpperCase());
    if(key) out[key] = m[2] != null ? Number(m[2]) : true;
  });
  return out;
}
function e22FortifyParts(v){ const out = {}; if(!v) return out;
  if(typeof v === 'object'){ E22_FP.forEach(k=>{ const n = Math.round(Number(v[k])||0); if(n > 0) out[k] = n; }); return out; }
  String(v).split(/[,;&]/).forEach(x=>{ const t = x.trim().toLowerCase(); if(!t) return; const m = /([+-]?\d+)/.exec(t), n = m ? Math.abs(Number(m[1])) : 1;
    const k = /health|hp/.test(t) ? 'health' : /thorn/.test(t) ? 'thorns' : /regen/.test(t) ? 'regen' : /bolt/.test(t) ? 'bolt' : /shield/.test(t) ? 'shield' : /armou?r/.test(t) ? 'armor' : null;
    if(k && n > 0) out[k] = (out[k]||0) + n; }); return out; }
function bloom2TinyLeft(m, pl){ try{ return !!(m && pl && pl.hand && pl.hand.some(h=> bloom2IsTiny(h.defId) && m.engine.canPlay(pl, h.defId, h.uid))); }catch(e){ return false; } }
function eng23MigrateDelivery(d){ const e = d && d.effects; if(!e || !(e.stockpile || e.onReadyGold || e.pearl || e.pearlBed) || e.delivery || e.deliveryEvery) return d;
  const fx = Object.assign({}, e); if(fx.stockpile){ fx.delivery = fx.stockpile === true ? 1 : fx.stockpile; delete fx.stockpile; }
  if(fx.onReadyGold){ fx.deliveryEvery = fx.onReadyGold === true ? 1 : fx.onReadyGold; delete fx.onReadyGold; }
  if(fx.pearl){ fx.delivery = fx.pearl === true ? 1 : fx.pearl; fx.deliveryRes = 'pearl'; delete fx.pearl; }
  else if(fx.pearlBed){ fx.deliveryEvery = fx.pearlBed === true ? 1 : fx.pearlBed; fx.deliveryRes = 'pearl'; delete fx.pearlBed; }
  return Object.assign({}, d, {effects: fx}); } function skillDefaultGet(k){ return skillDefaultGets[k] || (skillDefaultGets[k] = e=> e[k]); }
function roadSkirmishCap(n, side){ return n >= 70 ? 'mythic' : n >= 60 ? 'legendary' : n >= 50 ? 'unique' : n >= 40 ? 'heroic' : n >= 30 ? 'epic' : n >= 20 ? 'superrare' : n >= (side ? 10 : 15) ? 'veryrare' : n >= (side ? 5 : 10) ? 'rare' : n >= 2 ? 'uncommon' : 'common'; }
function foilClass(d){ return (d && d.splashEffect==='foil') ? 'card-tile-foil' : ''; }
function swarmWhat(t){ const k = String(t).startsWith('skill:') ? String(t).slice(6) : '', d = k && skillDefOf(k); return k ? (d && d.label) || k : String(t); }
function sknew1WhoText(k, w){ return TX('ui.sknew1-who-' + (w === 'random' ? (SKNEW1_TOK[k].buff ? 'random-ally' : 'random-foe') : w)); }
function skillNameOnlyNow(key){ const r = SKILL_REVEAL_MAP[key]; if(!r || r.nameFrom == null) return false; if(typeof adminModeEnabled !== 'undefined' && adminModeEnabled) return false;
  try{ if(skillRevealState().keys.includes(key) || ui27Ungated(key)) return false;   const far = furthestMapReached(); return far >= r.nameFrom && far < r.from; }catch(e){ return false; } }
function skillOrderSortChips(out, kOf){ let prev = ''; const ks = new Map(); out.forEach(h=>{ const k = kOf.get(h) || (/data-sk="(\w+)"/.exec(h) || [])[1] || prev; ks.set(h, k); prev = k; });
  const sorted = skillOrderSort(out, h=> ks.get(h)); out.length = 0; sorted.forEach(h=> out.push(h)); }
function persistLocalTxns(){
  const slim = d=> d && typeof d.art==='string' && d.art.startsWith('data:') ? Object.assign({}, d, {art:'__uploaded__'}) : d;
  try{ localStorage.setItem(TXNS_KEY, JSON.stringify(localTxns.slice(0,120).map(t=> Object.assign({}, t, {before:slim(t.before), after:slim(t.after)})))); }catch(e){}
}
function cheat2FightEnd(m){
  if(!m || m.mode !== 'conquest' || m.adminTest || m.adminWin || m.cheat2Flags) return [];
  const f = cheat2Mem.fight, now = Date.now(), out = [];
  if(f) m.cheat2Ms = now - f.at;
  if(m.winner === 1){
    if(f && now - f.at < CHEAT2_FIGHT_MIN_MS) out.push(['fight-too-fast', {ms: now - f.at, round: m.round}]);
    if(!(m.round >= 1 && m.round <= CHEAT2_ROUNDS_MAX)) out.push(['fight-rounds', {round: m.round}]);
    cheat2Mem.wins = cheat2Mem.wins.filter(t=> now - t < CHEAT2_WINS_MS).concat(now);
    if(cheat2Mem.wins.length > CHEAT2_WINS_MAX) out.push(['win-streak', {n: cheat2Mem.wins.length}]);
    if(f && f.missing.length) out.push(['deck-unowned', {ids: f.missing.slice(0, 10)}]);
  }
  const node = m.conquestNode ? m.conquestNode.mapId + ':' + m.conquestNode.nodeId : null;
  out.forEach(([k, d])=> cheat2Flag(k, Object.assign({node}, d)));
  return (m.cheat2Flags = out.map(x=> x[0]));
}
function bwSwOn(){ try{ if(BW.packed || bwSwStop || !navigator.serviceWorker || location.protocol !== 'https:' || window.top !== window || (navigator.connection || {}).saveData) return; if(/[?&]nosw\b/.test(location.search)) return bwSwOff(); navigator.serviceWorker.register('sw.js', {updateViaCache: 'none'}).catch(()=>{}); }catch(e){} }
function ui27UpdateRec(){ try{ return JSON.parse(sessionStorage.getItem(UI27_UPDATE_KEY) || 'null'); }catch(e){ return null; } }
function loadStandardDeck(){
  try{ const raw = localStorage.getItem(STANDARD_DECK_KEY); if(raw) return JSON.parse(raw)||{}; }catch(e){}
  const out = {}; Object.keys(myDeckCounts||{}).forEach(id=>{ if(id!==HERO_ID) out[id] = myDeckCounts[id]; }); return out;
}
function ui23Owned(id){ return !!((myUnlockedCardIds && myUnlockedCardIds.has(id)) || (myCardCopies[id] || []).length); }
function easterEggMasked(d){ return isEasterEgg(d) && !easterEggSeen(d.id) && !(adminModeEnabled && codexShowUnseen); }
function packsetTierOf(d){ const st = packsetState; return packsetOff || !st || !st.tiers ? 0 : st.tiers[d.derivedFrom || d.id] || 0; }
function u3WireChipPeek(listEl){
  if(!listEl || listEl.dataset.u3Peek) return; listEl.dataset.u3Peek = '1';
  let t = 0, x0 = 0, y0 = 0, peek = null, held = false;
  const clear = ()=>{ clearTimeout(t); t = 0; };
  const hide = ()=>{ if(peek){ const p = peek; peek = null; setTimeout(()=> p.remove(), 900); } };
  listEl.addEventListener('pointerdown', e=>{
    if(e.pointerType !== 'touch') return; const chip = e.target.closest('.conquest-map-item'); if(!chip) return;
    held = false; x0 = e.clientX; y0 = e.clientY; clear();
    t = setTimeout(()=>{ t = 0; held = true; document.querySelectorAll('.u3-chip-peek').forEach(p=> p.remove());
      const tip = chip.getAttribute('aria-label') || chip.getAttribute('title') || ''; if(!tip) return;
      const r = chip.getBoundingClientRect(); peek = document.createElement('div'); peek.className = 'u3-chip-peek'; peek.setAttribute('role', 'tooltip'); peek.textContent = tip;
      peek.style.left = Math.max(70, Math.min(innerWidth - 70, r.left + r.width/2)) + 'px'; peek.style.top = (r.bottom + 8) + 'px'; document.body.appendChild(peek);
      try{ navigator.vibrate && navigator.vibrate(8); }catch(_){} }, 450);
  }, {passive:true});
  listEl.addEventListener('pointermove', e=>{ if(t && Math.hypot(e.clientX - x0, e.clientY - y0) > 10) clear(); }, {passive:true});
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(k=> listEl.addEventListener(k, ()=>{ clear(); hide(); }, {passive:true}));
  listEl.addEventListener('click', e=>{ if(held){ held = false; e.stopPropagation(); e.preventDefault(); } }, true);
  listEl.addEventListener('contextmenu', e=>{ if(e.target.closest('.conquest-map-item')) e.preventDefault(); });
}
function mapUnlockNumberOf(mapId, seen){
  const all = typeof CONQUEST_MAPS!=='undefined' ? CONQUEST_MAPS : [], m = all.find(x=> x.id===mapId); if(!m) return null;
  const n = mapNumberOf(mapId); if(!m.sub) return n; seen = seen || new Set(); if(seen.has(mapId)) return n; seen.add(mapId);
  const after = m.entry && m.entry.afterMapCleared, an = after ? mapUnlockNumberOf(after, seen) : null;
  return Math.max(n || 0, an || 0);
}
function mainConquestMaps(){ return (typeof CONQUEST_MAPS!=='undefined' ? CONQUEST_MAPS : []).filter(m=> !m.sub); }
function packPoolSection(k){ const row = k >= 1 && k <= 10 && typeof PACK_SCHEDULE !== 'undefined' ? PACK_SCHEDULE[k - 1] : null;
  return k === 11 ? {label:TX('ui.cx-sec-factions'), tip:TX('ui.cx-sec-factions-tip')} : k === 99 ? {label:TX('ui.cx-sec-mystery'), tip:TX('ui.cx-sec-mystery-tip')} : k === 98 ? {label:TX('ui.packs4a-cx-hamper'), tip:TX('ui.packs4a-cx-hamper-tip')}
  : row && typeof packTierName === 'function' && packTierName(k) ? {label:TX('ui.rw5-cx-pack', {n: k, name: packTierName(k)}), tip:TX('ui.rw5-cx-pack-tip', {from: row.from, to: row.to})}
  : row ? {label:TX('ui.rw5-cx-pack-later'), tip:TX('ui.rw5-cx-pack-later-tip')} : {label:TX('ui.cx-sec-packs'), tip:TX('ui.cx-sec-packs-tip')}; }
function onCardsChanged(){
  invalidateCardDefs();
  if(currentTab==='codex') renderCodex();
  if(currentTab==='deck' && deckSubTab==='sim') { renderSimPools(); }
  if(currentTab==='play') { renderHand(); renderBoard(); }
}
function dropStaleArtPath(id, d){
  if(!d || typeof d.art !== 'string') return d;
  const m = /^assets\/cards\/([^/?.]+)\.(png|webp|jpe?g)(\?|$)/.exec(d.art);
  if(!m || m[1] !== id) return d;
  const base = CARD_DEFS_BASELINE[id]; if(!base || !base.art) return d;
  return Object.assign({}, d, {art: base.art});
}
function net1OvrSlim(r){ return r.deleted ? r : {id: r.id, data: r.data, deleted: r.deleted, deleted_snapshot: null, updated_at: r.updated_at}; }
function net1OvrCacheWrite(rows, at, merge){
  try{
    let cache = merge ? JSON.parse(localStorage.getItem(NET1_OVR_CACHE_KEY) || 'null') : {build: NET1_OVR_FMT, at, rows: {}};
    if(!cache || cache.build !== NET1_OVR_FMT || !cache.rows) return;
    rows.forEach(r=>{ if(r && typeof r.id === 'string') cache.rows[r.id] = net1OvrSlim(r); });
    localStorage.setItem(NET1_OVR_CACHE_KEY, JSON.stringify(cache));
  }catch(e){ try{ localStorage.removeItem(NET1_OVR_CACHE_KEY); }catch(e2){} }
}
function applyOverrideRow(r){
  if(!r || typeof r.id !== 'string') return null;
  ovrOnPage[r.id] = r.updated_at;
  if(r.id.startsWith('__cfg:')){ applyCloudCfgRow(r); return 'cfg'; }
  if(CARD_ID_RENAMED[r.id]) return null;
  cloudOverrideIds.add(r.id);
  if(r.deleted){ liveDeletes[r.id] = true; liveTombstones[r.id] = {id:r.id, __deleted:true, deletedSnapshot:r.deleted_snapshot, deletedAt:r.updated_at}; delete liveCards[r.id]; }
  else { const d = r.data && cloudCardData(r); if(d) liveCards[r.id] = d; else delete liveCards[r.id]; delete liveDeletes[r.id]; delete liveTombstones[r.id]; }
  return 'card';
}
async function publishNodeEdits(mapId){
  persistNodeEdits();
  const edits = nodeEdits[mapId];
  const row = edits ? {data:{kind:'map-nodes', mapId, edits}, deleted:false, deleted_snapshot:null} : {data:null, deleted:true, deleted_snapshot:null};
  return cloudWriteCardOverride(`__cfg:map-nodes:${mapId}`, row);
}
function eng27PaintFort(side){ const t = hqTileEl(side); if(!t) return; paintArmorRow(t, armorRowHTML(castleArmorNow(side), 0, 0, 0)); const old = t.querySelector('.eng27-fort'); if(old) old.remove(); const h = eng27FortPipsHTML(side); if(h) t.insertAdjacentHTML('beforeend', h); }
function uiStickySave(page, obj){ try{ const all = uiStickyAll(); all[page] = uiStickyNoText(Object.assign({}, all[page] || {}, obj)); localStorage.setItem(UI_FILTERS_KEY, JSON.stringify(all)); }catch(e){} }
function codexViewModeStored(){ const m = uiSticky('codexView').mode; return m === 'full' ? 'full' : m === 'grid' ? 'compressed' : 'album'; }
function applyFxLevel(){ try{ document.documentElement.dataset.fx = fxLevelShown();   }catch(e){} }
function fxAutoEnabled(){ try{ return localStorage.getItem(FX_AUTO_KEY) !== 'off'; }catch(e){ return true; } }
function codexLadderHTML(defs){
  const have = new Set(Object.values(defs).filter(d=> !d.test).map(d=> d.rarity || 'common'));
  return `<div class="cx-ladder" role="group" aria-label="${escapeAttr(TX('ui.codex-all-rarities'))}">${RARITY_DEFS.filter(r=> !r.special && have.has(r.key)).map(r=> `<button type="button" class="cx-rung" data-rung="${r.key}" style="--g:${r.color}" aria-pressed="${codexFilter.rarity === r.key}" aria-label="${escapeAttr(r.label)}" title="${escapeAttr(r.label)}"><i class="cx-gem" aria-hidden="true"></i><span class="cx-rn" aria-hidden="true"></span><span class="cx-bar" aria-hidden="true"><b></b></span><span class="cx-rl">${escapeHtml(r.label)}</span></button>`).join('')}</div>`;
}
function cfSortValue(key, id, d){
  if(key === 'cost') return Number(d.cost) || 0; if(key === 'wait') return Number(d.wait) || 0; if(key === 'attack') return Number(d.attack) || 0;
  if(key === 'health') return Number(d.health) || 0; if(key === 'rarity') return RARITY_TIER_BANDS.indexOf(d.rarity || 'common');
  if(key === 'level') return cardLevelForSort(id); if(key === 'br') return cardBR(id, d); return 0;
}
function cfActiveCount(f){ return [f.archetype, f.animal, f.phylum, f.rarity, f.mechLine, (f.skills||[]).length ? 1 : ''].filter(Boolean).length; }
function cfMatch(d, f){
  if(!d || !f) return true;
  if(f.archetype && !taxIsA(d, f.archetype)) return false;
  if(f.animal && animalGroupOf(d.animal) !== f.animal) return false;
  if(f.phylum && !phylumOf(d).split(' & ').includes(f.phylum)) return false;
  if(f.rarity && (d.rarity || 'common') !== f.rarity) return false;
  if(f.mechLine && inferMechanicLine(d) !== f.mechLine) return false;
  const sk = (f.skills || []).filter(k=> typeof k === 'string'); if(sk.length && (easterEggMasked(d) || !sk.every(k=> ui18CardMatchesPick(d, k)))) return false;
  return true;
}
function albumPaginate(groups, per, cols){
  const pages = [], rowsMax = Math.round(per / cols); let cur = null, used = 0;
  const mk = part=> ({parts:[part], sec:part.sec, ids:part.ids.slice(), all:part.all, cont:part.cont});
  groups.forEach(g=>{
    if(!g.ids.length){ if(!g.sec.bare) pages.push(mk({sec:g.sec, ids:[], all:g.all, cont:false})); cur = null; return; }
    for(let i = 0; i < g.ids.length; i += per){
      const part = {sec:g.sec, ids:g.ids.slice(i, i + per), all:g.all, cont:i > 0}, rows = Math.ceil(part.ids.length / cols);
      if(cur && used + rows + .5 <= rowsMax){ cur.parts.push(part); cur.ids.push(...part.ids); used += rows + .5; }
      else { cur = mk(part); pages.push(cur); used = rows; }
    }
  });
  return pages;
}
function codexDrawAlbum(gridEl, groups, tileFor, groupIds, keepPage){
  if(gridEl._cxMore){ try{ gridEl._cxMore(); }catch(e){} gridEl._cxMore = null; }
  const L = albumLayout(), pages = albumPaginate(groups, L.cols * L.rows, L.cols);
  const prev = codexAlbumState, firstId = keepPage && prev && prev.L.key !== L.key && prev.pages[codexPage] ? prev.pages[codexPage].ids[0] : null;
  if(!keepPage) codexPage = 0;
  if(firstId){ const i = pages.findIndex(p=> p.ids.includes(firstId)); if(i >= 0) codexPage = i; }
  codexAlbumState = {pages, L, tileFor, groupIds, groups, gridEl};
  codexWireGridClick(gridEl); codexWireSwipe(gridEl);
  albumDraw();
}
function codexPagerNavHTML(kind, first, per, total, sections){
  const last = Math.min(total, first + per);
  const label = last - first > 1 ? TX('ui.codex-pages-of', {n: first + 1, to: last, total}) : TX('ui.codex-page-of', {n: first + 1, total});
  const jump = sections && sections.length > 1 ? `<select class="pg-jump" data-pgjump aria-label="${escapeAttr(TX('ui.codex-go-to-section'))}"><option value="">${escapeHtml(TX('ui.codex-go-to-section'))}</option>${sections.map(s=> `<option value="${s.page}">${escapeHtml(s.label)}</option>`).join('')}</select>` : '';
  if(kind === 'album' && !jump && total <= per) return '';
  return `<div class="pg-info pg-info-${kind}"><span class="pg-of" aria-live="polite">${escapeHtml(label)}</span>${jump}</div>`;
}
function codexWireSwipe(el){
  if(!el || el._cxSwipe) return; el._cxSwipe = 1;
  let x0 = null, y0 = 0, t0 = 0;
  el.addEventListener('pointerdown', e=>{ if(!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return; if(e.target && e.target.closest && e.target.closest('input, select, textarea')) return; x0 = e.clientX; y0 = e.clientY; t0 = Date.now(); });
  el.addEventListener('pointercancel', ()=>{ x0 = null; });
  el.addEventListener('pointerup', e=>{ if(x0 == null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
    if(Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 1.5 && Date.now() - t0 < 900 && codexTurnFn){ codexSwipedAt = Date.now(); codexTurnFn(dx < 0 ? 1 : -1); } });
}
function artPosStyle(d){ const n = artPosOf(d); return n === null ? '' : ` data-apy style="--apy:${n}; object-position:50% ${n}%"`; }
function cardArchetypeKey(d){
  const line = inferMechanicLine(d||{}); if(line && line !== 'none' && line !== 'None' && CARD_ARCHETYPE_MARK[line]) return line;
  if((d.archetypes||[]).includes('Ecclesia') || d.prayerReq > 0) return 'grace';
  return null;
}
function socketsRevealed(){ try{ if(typeof adminModeEnabled !== 'undefined' && adminModeEnabled && adminAllowed()) return true; }catch(e){} try{ return furthestMapReached() >= SOCKET_REVEAL_MAP; }catch(e){ return false; } }
function cardSizeAttr(opts){ const s = opts && opts.size; return CARD_SIZES.includes(s) ? ` data-size="${s}"` : ''; }
function nmShown(name){ try{ return (window.BramblewoodI18n && BramblewoodI18n.translate(String(name || ''))) || name; }catch(e){ return name; } }
function triggerActionEmoji(t){
  const defs = getCardDefs();
  switch(t.do){
    case 'spawnCard': return (defs[t.defId] && defs[t.defId].icon) || '🐣';
    case 'damage': return (t.who==='enemy' && t.sub==='random') ? '🏹' : '💥';
    case 'missile': case 'arrow': return '🏹';
    case 'muster': return '🎺';
    case 'positionBeam': return '🌈';
    case 'gain': return ({lumber:'🪵', grace:'🕊️', stone:'🪨', devilry:'★'})[t.resource||'lumber'] || '🪵';
    case 'exileGrave': return '🪦';
    case 'exile': return whoOfAction(t)==='self' ? '🪦' : '🌫';
    case 'drawCard': return '🂠';
    case 'buff': return '💪';
    case 'debuff': return '🔻';
    case 'poison': return '☠';
    case 'bleed': return '🩸';
    case 'expose': return '🎯';
    case 'stun': return '💫';
    case 'stunPlayer': return '🚫';
    case 'heal': return '💚';
    case 'shield': return '💠';
    case 'rebuild': return '🔨';
    case 'cleanse': return '🫧';
    case 'addWait': return '⏳';
    case 'grantFastForward': return '⏩';
    case 'reduceWaitOfSpawned': return '⏩';
    case 'swapPositions': return '🔄';
    case 'mindControl': return '🪢';
    case 'refine': return '✨';
    case 'rend': return '💔'; case 'enfeeble': return '🪶'; case 'harden': return '🗻'; case 'embolden': return '💪';
    default: return '❔';
  }
}
function ui11BloomImpossible(bw, bopts){
  try{ if(!(bopts && bopts.live) || !matchState || matchState.over || bopts.live.inBloom || !bw || typeof bw !== 'object') return false;
    const when = (Array.isArray(bw.when) ? bw.when : [bw.when]).filter(Boolean); if(!when.length) return false;
    const can = k=> (k === 'tide' || k === 'ebb') ? !!matchHasTide(matchState) : true, oks = when.map(can);
    return bw.mode === 'or' ? !oks.some(Boolean) : !oks.every(Boolean);
  }catch(e){ return false; }
}
function pips4Res(m, lv, res, k){ return pips4Eng(m, e=> !!e.resourceInFight(m.players, (lv && lv.pid) || 1, res)[k]); }
function cp1HandPip(k, d, html){ try{ if(!CP1_COUNT.has(k) || !d || !matchState || matchState.over) return html; const r = cp1Prog(matchState.players, viewerHandPid(matchState), {defId: d.id, uid: -1}, k); if(!r) return html; const o = cp1Out(k, r);
  return `<span class="p2-pip p2-cnt ${o.on ? 'p2-on' : 'p2-off'}${o.inl ? ' p2-col' : ''}" data-p2="${k}" title="${escapeAttr(o.tip)}" aria-label="${escapeAttr(o.tip)}">${html.replace(/ (title|aria-label)="[^"]*"/g, '')}${o.inl ? `<b class="p2-n">${o.inl}</b>` : ''}</span>`; }catch(err){ return html; } }
function abilityBadges(d, bopts){
  d = maskHiddenSkills(d);
  const e = quickLiveFx(d.effects||{}, bopts && bopts.live);
  const n1 = v=> (v === 1 || v === true || v === '1') ? '' : v;
  const out = [], kOf = new Map(), put = (k, h)=>{ if(h) kOf.set(h, k); out.push(h); };
  if(e.poison){ const ui7P = !!(bopts && bopts.live), ui7T = ui7P ? escapeAttr(TX('ui.ui7-poison-skill-tip', {n: e.poison === true ? 1 : e.poison})) : '';
    put('poison', `<span class="ab-poison"${ui7P ? ` title="${ui7T}" aria-label="${ui7T}"` : ''}>${iconHTML('poison', '☠')}${ui7P ? '' : n1(e.poison)}</span>`); }
  if(e.bounty) put('bounty', `<span class="ab-bounty">${iconHTML('bounty', '🏆')}${n1(e.bounty)}</span>`);
  if(e.explode) put('explode', `${iconHTML('explode', '💣')}${e.explode.time}/${e.explode.damage}`);
  if(e.thorns) put('thorns', `${iconHTML('thorns', '🌵')}${n1(e.thorns)}`);
  if(e.evasive) put('evasive', `<span class="ab-evasive" title="Evasive: dodges half of single-target hits">${iconHTML('evasive', '🍃')}</span>`);
  if(e.thanatosis){ const lv = bopts && bopts.live, used = !!(lv && lv.uid != null && (()=>{ try{ const lc = currentCardByUidSafe(lv.uid); return lc && lc.thanatosisUsed; }catch(err){ return false; } })());
    put('thanatosis', `<span class="ab-sk${used ? ' is-used' : ''}" data-sk="thanatosis" title="${escapeAttr(TX(used ? 'ui.eng33-thanatosis-used' : 'ui.eng33-thanatosis-chip'))}">${iconHTML('thanatosis', '😵')}</span>`); }
  if(e.undead){ const lv = bopts && bopts.live; let used = !!(lv && lv.uid != null && (()=>{ try{ const lc = currentCardByUidSafe(lv.uid); return lc && lc.revivedOnce; }catch(err){ return false; } })());
    if(lv && used && pips3Ghost(bopts)) used = false;
    if(lv && used) {   } else
    put('undead', lv ? `<span class="ab-revive ab-revive-label${used ? ' is-used' : ''}" title="${escapeAttr(TX(used ? 'ui.eng9-undead-used' : 'ui.eng9-undead-chip'))}">${iconHTML('revive', '↺')}<b>${escapeHtml(TX('ui.eng9-undead-name'))}</b></span>` : `<span class="ab-revive" title="${escapeAttr(TX('ui.eng9-undead-chip'))}">${iconHTML('revive', '↺')}</span>`); }
  { const ui5Fight = !!(bopts && (bopts.live || bopts.hand)) && (()=>{ try{ return !!(matchState && !matchState.over); }catch(err){ return false; } })();
    const ui5Map = !ui5Fight || (()=>{ try{ return !!matchHasTide(matchState); }catch(err){ return true; } })();
    const p3Live = !!(ui5Fight && bopts.live && bopts.live.uid != null), ui5Show = ui5Map || p3Live;
    const isHandChip = !!(ui5Fight && bopts.hand && !bopts.live);
    const lt = (e.tide || e.swimmer) && bopts && (bopts.live || bopts.hand) && ui5Map ? liveTideState(e) : null;
    const hcls = isHandChip ? ' tide-hand' + (lt ? '' : ' tide-hand-off') : '', hdat = isHandChip ? ` data-tide-on="${lt ? 1 : 0}"` : '';
    const tideN = typeof eng25TideN === 'function' ? eng25TideN(e) : 1;
    if(e.tide && ui5Show) put('tide', `<span class="ab-tide${lt ? ' tide-live tide-' + lt.k : ''}${hcls}"${hdat} title="${lt ? escapeAttr((tideN > 1 ? 'Tide ' + tideN + ': ' : '') + lt.name + ' – ' + lt.bonus) : 'Tide'}">${lt && lt.k === 'ebb' ? iconHTML('tide-ebb', '🐚') : iconHTML('tide', '🌊')}${tideN > 1 ? tideN : ''}</span>`);
    if(e.swimmer && ui5Show) put('swimmer', lt ? `<span class="ab-tide tide-live tide-${lt.k}${hcls}"${hdat} title="${escapeAttr('Swimmer – ' + (lt.k === 'ebb' ? 'Ebb' : lt.k === 'high' ? 'High Tide' : 'On Tide') + ', ' + lt.bonus)}">${iconHTML('swimmer', '🏊')}</span>` : `<span${isHandChip ? ` class="${hcls.trim()}"${hdat}` : ''} title="${escapeAttr(swimmerLine(e))}">${iconHTML('swimmer', '🏊')}</span>`); }
  if(e.rainmaker) put('rainmaker', `${iconHTML('rainmaker', '🌧️')}`); if(e.rainrunner) put('rainrunner', `${iconHTML('rainrunner', '🌦️')}${n1(e.rainrunner)}`); if(e.moonborn) put('moonborn', `${iconHTML('moonborn', '🌕')}${n1(e.moonborn)}`); if(e.frostbite) put('frostbite', `${iconHTML('frostbite', '🦷❄️')}`);
  if(e.esprit) put('esprit', `<span title="Esprit">${iconHTML('esprit', '🤝')}${n1(e.esprit)}</span>`); if(e.rally) put('rally', `<span title="Rally">${iconHTML('rally', '🚩')}${n1(e.rally)}</span>`);
  if(e.natureForce) put('natureForce', `<span title="Nature's Force">${iconHTML('nature-force', '🌪️')}${n1(e.natureForce)}</span>`);
  if(e.crepuscular || e.crepuscularHp) put('crepuscular', `<span title="Crepuscular">${iconHTML('crepuscular', '🌆')}</span>`); if((e.sunshy || e.nightblind) && !(bopts && bopts.live)) { if(e.sunshy) put('sunshy', `<span title="Sun-shy">${iconHTML('sunshy', '🕶️')}</span>`); if(e.nightblind) put('nightblind', `<span title="Night-blind">${iconHTML('nightblind', '🌑')}</span>`); }
  else if(e.sunshy || e.nightblind){ const lv = bopts.live; if(ui3SightBlindNow(e, lv) && !(lv.blind > 0)) put('sunshy', `<span class="ab-blindnow" title="${escapeAttr('Blind: ' + (STATUS_KEYWORDS.find(k=> k.k === 'blind') || {}).text)}">${iconHTML('blind-now', '🕶️')}</span>`); }
  if(e.shedding) put('shedding', `<span title="Shedding">${iconHTML('shedding', '🐍')}${e.shedding===3||e.shedding===true?'':e.shedding}</span>`);
  if(e.molting) put('molting', `<span title="Molting">${iconHTML('molting', '🦀')}${e.molting}</span>`);
  if(e.dynamite) put('dynamite', `<span class="ab-dyn" title="Dynamite: explodes ${e.dynamite} rounds after it lands, for ${Number(e.dynamiteDmg)||5} fire damage">${iconHTML('dynamite', '🧨')}${e.dynamite}</span>`);
  if(e.helmet && (!eng27HelmetGone(bopts) || pips3Ghost(bopts))) put('helmet', `<span title="Helmet: half the shots aimed at it glance off"><svg class="ab-helm" viewBox="0 0 24 20" width="1em" height="0.85em" aria-hidden="true"><path d="M3 14 C3 6 8 2 12 2 C16 2 21 6 21 14 Z" fill="#8fa3b8" stroke="#3b4652" stroke-width="1.4"/><path d="M1 14 H23 V16.5 Q12 19 1 16.5 Z" fill="#6e8296" stroke="#3b4652" stroke-width="1.2"/><circle cx="8" cy="9" r="1" fill="#e9f1f8"/><circle cx="12" cy="6" r="1" fill="#e9f1f8"/><circle cx="16" cy="9" r="1" fill="#e9f1f8"/><path d="M6 8 Q8 5 11 4.5" stroke="#d8e6f2" stroke-width="1" fill="none" opacity=".7"/></svg></span>`);
  if(e.bludgeon) put('bludgeon', `<span title="Bludgeon">${iconHTML('bludgeon', '🔨')}</span>`); if(e.snipe) put('snipe', `<span title="Snipe">${iconHTML('snipe', '🎯')}${n1(e.snipe)}</span>`);
  if(e.kinship) put('kinship', `<span title="Kinship ${escapeAttr(e.kinship.type||'')}: +${e.kinship.atk||0}/+${e.kinship.hp||0}">${iconHTML('kinship', '🫶')}</span>`); if(e.rocket) put('rocket', `<span title="Rocket">${iconHTML('rocket', '🚀')}${n1(e.rocket)}</span>`);
  if(e.loneWolf) put('loneWolf', `<span title="Lone Wolf">${iconHTML('lone-wolf', '🐺')}</span>`); if(e.sociable) put('sociable', `<span title="Sociable">${iconHTML('sociable', '🫂')}</span>`);
  if(e.coffee) put('coffee', `<span title="Coffee">${iconHTML('coffee', '☕')}${n1(e.coffee)}</span>`); if(e.dry) put('dry', `<span title="Dry">${iconHTML('dry', '🏜️')}</span>`);
  if(e.darksight) put('darksight', `<span title="Darksight: it can see in darkness">${iconHTML('darksight', '👁️')}</span>`);
  if(e.castDarkness) put('castDarkness', `<span title="${escapeAttr(TX('ui.sk-cast-darkness'))}">${iconHTML('cast-darkness', '🌘')}</span>`); if(e.trueStrike) put('trueStrike', `<span title="${escapeAttr(TX('ui.sk-true-strike'))}">${iconHTML('true-strike', '💯')}</span>`);
  if(e.illuminate || e.lantern) put('illuminate', `<span title="Illuminate: lights up the dark">${iconHTML('illuminate', '🏮')}</span>`);
  if(e.nursing) put('nursing', `<span title="${escapeAttr(TX('ui.eng52-chip-nursing'))}">${iconHTML('nursing', '🍼')}${n1(e.nursing === true ? 2 : e.nursing)}</span>`);
  if(e.landslide) put('landslide', `<span title="Landslide">${iconHTML('landslide', '🪨')}${n1(e.landslide)}</span>`);
  if(e.inspiring) put('inspiring', `${iconHTML('inspiring', '📯')}${n1(e.inspiring)}`);
  if(e.friction) put('friction', `<span class="ab-friction" title="Friction: hurts its adjacent allies when it attacks">${iconHTML('friction', '⚙️')}${n1(e.friction)}</span>`);
  if(e.lumberjack) put('lumberjack', `${iconHTML('lumberjack', '🪓')}`); if(e.heavyMetal) put('heavyMetal', `${iconHTML('heavy-metal', '🤘')}`);
  if(e.timber) put('timber', `${iconHTML('timber', '🌲')}`); if(e.rockSolid) put('rockSolid', `${iconHTML('rock-solid', '🪨')}`); if(e.ironWill) put('ironWill', `${iconHTML('iron-will', '🔩')}`);
  if(e.loyal || e.loyalGrant) put('loyal', `<span class="ab-sk${zeitLitNow('loyal', bopts) ? ' zeit-live' : ''}" data-sk="loyal">${iconHTML('loyal', '🎖️')}</span>`); if(e.usurper || e.usurperGrant) put('usurper', `<span class="ab-pair${zeitLitNow('usurper', bopts) ? ' ab-sk zeit-live' : ''}" data-sk="usurper">${iconHTML('usurper', '👑')}<i>🗡️</i></span>`);
  if(e.shell) put('shell', `<span title="Shell">${iconHTML('shell', '🐢')}${n1(e.shell)}</span>`); if(e.pitchfork) put('pitchfork', `<span title="Pitchfork: one swing, 4 prongs, half Attack each">${iconHTML('pitchfork', '🍴')}</span>`); if(e.trident) put('trident', `<span title="Trident: one swing, full Attack in front, half beside it">${iconHTML('trident', '🔱')}</span>`); if(e.octolash) put('octolash', `<span title="Octolash: the 8 nearest enemy units">${iconHTML('octolash', '🐙')}</span>`);
  { const lv = bopts && bopts.live && bopts.live.speed != null ? Number(bopts.live.speed)||0 : (Number(e.speed)||0);
    if(lv) put('speed', `<span class="ab-speed" title="Speed ${lv}: the fastest units swing first">🐇${amendNum(lv, (ownDefOf(d).effects||{}).speed)}</span>`); }
  if(e.haste){ const t = eng28PipTip('haste', e.haste, e, ''); put('haste', `<span title="${escapeAttr(t)}">${iconHTML('haste', '🏃')}</span>`); }
  if(e.rabid) put('rabid', `<span title="Rabid ${numOr(e.rabid, 2)}: hits add ${numOr(e.rabid, 2)} Poison; Swimmers and water hit it for double">${iconHTML('rabid', '🤬')}${numOr(e.rabid, 2) === 2 ? '' : numOr(e.rabid, 2)}</span>`);
  if(e.cower) put('cower', eng15CowerChip(e, !!(bopts && bopts.live && bopts.live.cowering)));
  if(e.ghost) put('ghost', `<span title="Ghost: normal attacks pass through it">${iconHTML('ghost', '👻')}</span>`);
  if(e.ichor) put('ichor', `<span title="Ichor ${e.ichor}: whoever hits it takes ${e.ichor} acid, loses 1 Armor, Bleeds 1">${iconHTML('ichor', '🧪')}${n1(e.ichor)}</span>`);
  if(e.irradiated) put('irradiated', `<span title="Irradiated ${e.irradiated}: gives Irradiation to its adjacent units and the enemy facing it">${iconHTML('irradiated', '☢️')}${n1(e.irradiated)}</span>`);
  if(e.shade) put('shade', `<span title="Shade: half damage from non-magic attacks at night or in darkness">${iconHTML('shade', '🌫️')}</span>`);
  if(e.shadow) put('shadow', `<span title="Shadow: at night or in darkness, attacks at it miss 1 in 2">${iconHTML('shadow-skill', '👤')}</span>`);
  if(e.supreme) put('supreme', `<span class="ab-supreme" title="Supreme: magic attacks that crush every defence; takes half from non-magic damage">${iconHTML('supreme', '✨')}</span>`);
  if(e.twin) put('twin', `<span title="Twin: a token twin arrives with it">${iconHTML('twin', '👯')}</span>`);
  if(e.sprout) put('sprout', `<span title="Sprout: Growth Sprouts arrive with it">${iconHTML('sprout', '🌱')}${n1(e.sprout)}</span>`);
  if(e.growth) put('growth', `<span title="Growth: counts toward every Swarm">${iconHTML('growth', '🌿')}</span>`);
  if(e.moonpull) put('moonpull', `<span class="ab-pair" title="Moonpull: when it arrives, the Tide comes in">${iconHTML('moonpull', '🌙')}<i>🌊</i></span>`);
  if(e.bloomCopy && !(bopts && bopts.live && (bopts.live.bloomed || bopts.live.bloomCopy)) && !ui11BloomImpossible(e.bloomCopy, bopts)){   const lv = bopts && bopts.live, spent = !!(lv && lv.bloomed);   put('bloomCopy', `<span class="ab-bloom ab-bloomcopy${spent ? ' is-spent' : ''}" title="${escapeAttr(bloomCopyLabel(e.bloomCopy) + (lv && lv.bloomCopy ? ' · ' + TX('ui.bl-is-copy') : spent ? ' · ' + TX('ui.bl-bloomed') : '') + '\n' + eng19BloomFillText(e.bloomCopy)  )}">🌸</span>`); }
  if(e.bloomWhen && !ui11BloomImpossible(e.bloomWhen, bopts)){ const on = !!(bopts && bopts.live && bopts.live.inBloom); put('bloomWhen', `<span class="ab-bloom${on ? ' is-on' : ''}" title="${escapeAttr(bloomLabel(e.bloomWhen) + (on ? ' (in bloom now)' : ''))}">${on ? '🌸' : '🌷'}</span>`); }
  if(e.wave){ const w = waveParts(undefined, e); put('wave', `<span title="Wave${w.n > 1 ? ' ' + w.n : ''}: its hits push the unit ${w.n === 1 ? 'one column' : w.n + ' columns'} ${w.way === 'either' ? 'either way, leaning inward' : w.way === 'alternate' ? 'left, then right' : w.way}; a crash hurts both">〰️${w.n > 1 ? n1(w.n) : ''}</span>`); }
  if(e.brood) put('brood', `<span title="Brood ${e.brood === true ? 1 : e.brood}: brood tokens hatch beside it">${iconHTML('brood', '🥚')}${n1(e.brood)}</span>`);
  if(e.supremeTide) put('supremeTide', `<span class="ab-supreme ab-supreme-tide" title="Supreme Tide: +2 Attack and +2 Armor every round, Flood or Ebb"><span class="ab-pair">${iconHTML('supreme-tide', '✨')}<i>🌊</i></span></span>`);
  if(e.crabClaws) put('crabClaws', `<span title="Crab Claws: attacks left or right only (the bramble when neither has a unit)">${iconHTML('crab-claws', '🦞')}</span>`);
  if(e.meiosis) put('meiosis', `<span title="Meiosis ${e.meiosis === true ? 1 : e.meiosis}: splits in two when it dies">${iconHTML('meiosis', '🧫')}${n1(e.meiosis)}</span>`);
  if(e.nullify) put('nullify', `<span class="ab-nullify" title="Nullify: its hits get no reaction; what it kills goes to the ${EXILE_ZONE_NAME}">${iconHTML('nullify', '🚫')}</span>`);
  if(e.restless) put('restless', `<span title="Restless: steps toward the nearest enemy every round">${iconHTML('restless', '👣')}</span>`);
  if(e.charge){ const cp = chargeParts(e.charge) || {n:1}; put('charge', `<span class="ab-charge" title="${escapeAttr(chargeLabel(e.charge))}">${iconHTML('charge', '⏲️')}${cp.n}</span>`); }
  if(e.tornado) put('tornado', `<span title="Tornado ${e.tornado === true ? 1 : e.tornado}: when it arrives, enemy units are flung to other columns">${iconHTML('tornado', '🌪️')}💨${n1(e.tornado)}</span>`);
  if(e.avalanche) put('avalanche', `<span title="Avalanche ${e.avalanche === true ? 1 : e.avalanche}: when it arrives, every grounded enemy takes damage and +1 Wait">${iconHTML('avalanche', '🏔️')}${n1(e.avalanche)}</span>`);
  if(e.tsunami) put('tsunami', `<span title="Tsunami ${e.tsunami === true ? 1 : e.tsunami}: when it arrives, every enemy +1 Wait; non-swimmers take damage">${iconHTML('tsunami', '🌊')}💥${n1(e.tsunami)}</span>`);
  if(e.dragonLightning) put('dragonLightning', `<span class="ab-dragon-bolt" title="Dragon Lightning ${e.dragonLightning === true ? 1 : e.dragonLightning}: its hits call red lightning on the target and a unit adjacent to it">${iconHTML('dragon-lightning', '🐉')}⚡${n1(e.dragonLightning)}</span>`);
  if(e.wither) put('wither', `<span title="Wither ${e.wither === true ? 1 : e.wither}: its hits wither the target (max Health falls for 3 rounds, no healing)">${iconHTML('wither', '💀')}${n1(e.wither)}</span>`);
  if(d.hatchInto) put('hatchInto', `<span title="Egg: cracks open into a random ${escapeAttr(eggKindLabel(d))} card when Ready">${iconHTML('hatch-into', '🥚')}</span>`);
  if(e.fencing) put('fencing', `<span title="Fencing: Evasive and Swift units can't dodge its attacks">${iconHTML('fencing', '🤺')}</span>`);
  if(e.fireball) put('fireball', `<span class="ab-fireball" title="Fireball ${numOr(e.fireball, 15)}: when Ready, a 3-wide fireball on a random enemy unit">${iconHTML('fireball', '🟠')}${n1(numOr(e.fireball, 15))}</span>`);
  if(e.meteor) put('meteor', `<span title="Meteor ${numOr(e.meteor, 20)}: when Ready, a meteor crashes onto a random enemy column">${iconHTML('meteor', '☄️')}${n1(numOr(e.meteor, 20))}</span>`);
  if(e.banana) put('banana', `<span title="Banana ${numOr(e.banana, 3)}: every round, last, it eats it (if hurt) or throws it">${iconHTML('banana', '🍌')}${n1(numOr(e.banana, 3))}</span>`);
  if(e.bananarang) put('bananarang', `<span class="ab-pair" title="Bananarang ${numOr(e.bananarang, 3)}: a boomerang it may eat when it comes home">${iconHTML('bananarang', '🍌')}<i>🪃</i></span>`);
  if(e.durian){ const db = bopts && bopts.live ? (Number(bopts.live.thornsBonus)||0) : 0; put('durian', `<span class="ab-durian" title="Durian${numOr(e.durian, 1) > 1 ? ' ' + numOr(e.durian, 1) : ''}: 1 in 2 each round it eats one for Thorns +${numOr(e.durian, 1)}${db ? ` (Thorns +${db} so far)` : ''}">${iconHTML('durian', '🌰')}${db ? '+' + db : ''}</span>`); }
  if(bopts && bopts.live){ const sa = d._foe && d._hiddenSkills && !e.shield ? 0 : Number(bopts.live.shieldAmt) || 0; if(sa > 0) put('shield', vis3ShieldHTML(null, sa)); }
  else if(e.shield && Number(e.shieldArmor) > 0) put('shield', `<span class="ab-unit-shield" title="${escapeAttr(TX('ui.skn-shield-armor') + ' ' + numOr(e.shield, 1) + ': ' + TX('ui.sk-shield-armor', {n: numOr(e.shield, 1), m: Number(e.shieldArmor)}))}">${iconHTML('shieldArmor', SKILL_ICON.shieldArmor)}${n1(numOr(e.shield, 1))}</span>`);
  else if(e.shield) put('shield', `<span class="ab-unit-shield" title="Shield ${numOr(e.shield, 1)}: arrives with temporary Health that soaks damage first">${iconHTML('shield', '💠')}${n1(numOr(e.shield, 1))}</span>`);
  ['delivery', 'deliveryEvery', 'tribeDelivery'].forEach(k=>{ if(!e[k]) return; const t = e22Head(k, e[k], e) || k, n = k === 'tribeDelivery' ? '' : n1(numOr(e[k], 1));
    put(k, `<span class="ab-sk ab-delivery" data-sk="${k}" title="${escapeAttr(t)}" aria-label="${escapeAttr(t)}">${iconHTML('delivery', '📦')}${n}</span>`); });
  if(e.electricity) put('electricity', `<span title="Electricity ${numOr(e.electricity, 1)}: its hits arc to a unit adjacent to the target">${iconHTML('electricity', '🔌')}${n1(numOr(e.electricity, 1))}</span>`);
  if(e.chainLightning) put('chainLightning', `<span class="ab-chain-lightning" title="Chain Lightning ${numOr(e.chainLightning, 2)}: its hits chain lightning on through 2 more enemy units adjacent to the target">${iconHTML('chain-lightning', '🌩️')}${n1(numOr(e.chainLightning, 2))}</span>`);
  if(e.keenSense && !eng28DarkPipOff(bopts)) put('keenSense', `<span title="${escapeAttr(TX('ui.daunt2-keen-pip'))}">${iconHTML('keen-sense', '👃')}</span>`);
  if(e.psychic) put('psychic', `<span class="ab-psychic" title="Psychic ${numOr(e.psychic, 1)}: its hits also deal ${numOr(e.psychic, 1)} psychic damage through Armor, Shield, Shell and Ghost">${iconHTML('psychic', '💭')}${n1(numOr(e.psychic, 1))}</span>`);
  [['iceArrow', 'Ice Arrow', 2], ['twinShot', 'Twin Shot', 2], ['volley', 'Volley', 1], ['fireBolt', 'Fire Bolt', 2], ['acidBolt', 'Acid Bolt', 2], ['poisonBolt', 'Poison Bolt', 2], ['iceBolt', 'Ice Bolt', 2], ['shockBolt', 'Shock Bolt', 2], ['chilli', 'Chilli', 2]].forEach(([k, nm, dv])=>{
    if(e[k]) put(k, `<span class="ab-${k.toLowerCase()}" title="${escapeAttr(nm + ' ' + numOr(e[k], dv) + ': ' + ((SKILL_TEXT[k] && SKILL_TEXT[k](e[k])) || ''))}">${iconHTML(k, SKILL_ICON[k])}${n1(numOr(e[k], dv))}</span>`); });
  [['venomous', 'Venomous', 2], ['toxin', 'Toxin', 1], ['weaken', 'Weaken', 1], ['wilting', 'Wilting', 1], ['bulldoze', 'Bulldoze', 0  ], ['tangle', 'Tangleweed', 1], ['strangle', 'Strangle', 2],
    ['invincible', 'Invincible', 1], ['invisible', 'Invisible', 2], ['sonar', 'Echolocation', 0], ['poisonGas', 'Poison Gas', 2], ['absoluteZero', 'Absolute Zero', 0], ['spitfire', 'Spitfire', 2],
    ['slashBurn', 'Slash & Burn', 3], ['trap', 'Trap', 5], ['predator', 'Predator', 1], ['prey', 'Prey', 0], ['nova', 'Nova', 3], ['crystallise', 'Crystallise', 5], ['cure', 'Cure', 1],
    ['mountainClimber', 'Mountain Climber', 0], ['taunt', 'Taunt', 0], ['penance', 'Penance', 3], ['bloodTithe', 'Blood Tithe', 2], ['atheist', 'Atheist', 0]].forEach(([k, nm, dv])=>{
    if(k === 'trap' && bopts && bopts.live && matchState && matchState.ui9Laid && matchState.ui9Laid[bopts.live.uid]) return;
    if(k === 'sonar' && echo1PipOff(bopts)) return;
    if(e[k]) put(k, `<span class="ab-w2 ab-${k.toLowerCase()}" title="${escapeAttr(nm + (dv ? ' ' + numOr(e[k], dv) : '') + ': ' + ((SKILL_TEXT[k] && SKILL_TEXT[k](e[k])) || ''))}">${iconHTML(k, SKILL_ICON[k])}${dv ? n1(numOr(e[k], dv)) : ''}</span>`); });
  if(e.smokeBomb) put('smokeBomb', `<span class="ab-smokebomb" title="Smoke Bomb: 1 in 2 each round, a smoke bomb at a random unit: Smoke for an ally, Blind for an enemy">${iconHTML('smoke-bomb', '💣')}</span>`);
  if(bopts && bopts.oreCostBadges){ if(d.stoneCost) out.push(`<span title="Costs ${d.stoneCost} Stone to play. Stone comes from cards that quarry it">${iconHTML('stone-cost', '🪨')}${d.stoneCost}</span>`); if(d.metalCost) out.push(`<span title="Costs ${d.metalCost} Metal to play">${iconHTML('metal-cost', '🔩')}${d.metalCost}</span>`); if(d.uraniumCost) out.push(`<span title="Costs ${d.uraniumCost} Uranium to play">${iconHTML('uranium-cost', '☢️')}${d.uraniumCost}</span>`); }
  if(e.boomerang || e.antiAir) put('boomerang', `${iconHTML('boomerang', '🪃')}`);
  if(e.demolisher) put('demolisher', `${iconHTML('demolisher', '⛏️')}${n1(e.demolisher)}`);
  if(e.changeling) put('changeling', `${iconHTML('changeling', '🎭')}`);
  if(e.keenEye) put('keenEye', `${iconHTML('keen-eye', '👁️')}`);
  if(e.primed) put('primed', `${iconHTML('primed', '🔋')}`);
  if(e.drunk) put('drunk', `${iconHTML('drunk', '🍺')}`); if(e.purblind && !(bopts && bopts.live && bopts.live.blind > 0)) put('purblind', `${iconHTML('purblind', '🕶️')}`);   if(e.scatterbrained) put('scatterbrained', `${iconHTML('scatterbrained', '❓')}`);
  if(e.tipsy) put('tipsy', `${iconHTML('tipsy', '🍺')}${e.tipsy.chance||''}%`); if(e.confuse) put('confuse', `${iconHTML('confuse', '❓')}${e.confuse.chance||''}%`);
  if(e.overwhelm) put('overwhelm', `${iconHTML('overwhelm', '🐘')}`);
  if(e.fork || e.swipe === true) put('fork', isCrabDef(d) ? `<span class="ab-fork ab-crab" title="Fork: one swing, its claws hit left and right, or just the one in front">🦞</span>` : `<span class="ab-fork" title="Fork: one swing, left and right, or just the one in front">⇔</span>`);
  if(typeof e.swipe === 'number' && e.swipe > 0) put('swipe', `🫳${n1(e.swipe)}`);
  if(e.twinStrike) put('twinStrike', `<span class="ab-pair">${iconHTML('twin-strike', '⚔')}<i>⚔</i></span>`);
  if(e.converge) put('converge', `${iconHTML('converge', '🧲')}`);
  if(e.defiance) put('defiance', `${iconHTML('defiance', '😤')}${(Number(e.defianceN)||1) > 1 ? e.defianceN : ''}`);
  { const lv = bopts && bopts.live; const pn = e.pack === true ? 2 : e.pack;
    if(e.pack) put('pack', lv && lv.packChain ? `<span class="ab-pack is-on" title="Pack ${pn}: in a chain of ${lv.packChain}, +${lv.packChainBonus||0}/+${lv.packChainBonus||0}">🐺×${lv.packChain}</span>` : `<span class="ab-pack" title="Pack ${pn}">🐺${n1(pn)}</span>`);
    if(e.packLeader) put('packLeader', `<span class="ab-pair${lv && lv.packChain ? ' is-on' : ''}" title="Pack Leader${lv && lv.packChain ? `: leading ${lv.packChain - 1} (+${lv.packChainBonus||0}/+${lv.packChainBonus||0})` : ''}">🐺<i>👑</i></span>`); }
  if(e.fastForward) put('fastForward', `${iconHTML('fast-forward', '⏩')}${n1(e.fastForward)}`);
  if(e.daunt) put('daunt', `<span title="Daunt ${e.daunt}">${iconHTML('daunt', '😨')}${n1(e.daunt)}</span>`); if(e.recoil) put('recoil', `<span title="Recoil ${e.recoil}">${iconHTML('recoil', '💢')}${n1(e.recoil)}</span>`);
  if(e.sweep) put('sweep', `<span title="Cleave ${e.sweep}">${iconHTML('sweep', '🪓')}${n1(e.sweep)}</span>`);
  if(e.puncture) put('puncture', `${iconHTML('puncture', '🎯')}${n1(e.puncture)}`);
  if(e.rage) put('rage', `${iconHTML('rage', '😡')}`);
  if(e.missile
  ) put('onTrigger', `🏹`);
  if(e.render) put('render', `${iconHTML('render', '📉')}`);
  if(e.onDeathSpawn||e.onAttackedSpawn) put('onDeathSpawn', `${iconHTML('on-death-spawn', '🐛')}`);
  if(e.onSpawnGold||e.onReadyGold) put('onSpawnGold', `${iconHTML('on-spawn-gold', '🪵')}`);
  if(e.onSpawnGrace||e.onReadyGrace) put('onSpawnGrace', `${iconHTML('on-spawn-grace', '🕊️')}`);
  if(e.onSpawnDevilry||e.onReadyDevilry||e.inherentDarkness||e.coreEvil) put('onSpawnDevilry', `${iconHTML('on-spawn-devilry', '★')}`);
  const lw = e.flying && bopts && bopts.live ? liveWindState(bopts.live.pid) : null;
  flyerWindPips(e, lw).forEach(h=> put('flying', h));
  if(e.swift) put('swift', `${iconHTML('swift', '🥾')}`);
  if(e.earthquake) put('earthquake', `<span class="ab-pair">${iconHTML('earthquake', '🌎')}<i>💥</i></span>${n1(e.earthquake)}`);
  if(e.amore){ const st = bopts && bopts.live ? amoreLiveState(bopts.live) : 'single';
    put('amore', `<span class="ab-amore is-${st}" title="${escapeAttr(st === 'love' ? 'Amore: in love — +0/+3 and Regenerate 3 while its partner lives' : st === 'broken' ? 'Amore: heartbroken — its partner died; it kept +0/+3, lost Regenerate 3' : 'Amore: pairs with your next Amore unit of the same Type')}">${st === 'love' ? '❤️' : st === 'broken' ? '🤎' : '💕'}</span>`); }
  if(e.pounce && (!eng21PounceSpent(bopts) || pips3Ghost(bopts))){ const pm = pounceMode(e.pounce), pl = bopts && bopts.live && bopts.live.pounceN != null ? bopts.live.pounceN : null;
    put('pounce', `<span title="Pounce ${pm ? (pm === 'attack' ? '(its Attack)' : '(its Health)') : numOr(e.pounce, 1)}">${iconHTML('pounce', '🐾')}${pm ? (pl != null ? `<b class="atk-bonus">${pl}</b>` : (pm === 'attack' ? '⚔' : '❤')) : n1(e.pounce)}</span>`); }
  if(e.bloodlust) put('bloodlust', `<span title="Bloodlust: when it kills the unit facing it, it leaps to the next creature">${iconHTML('bloodlust', '🩸⚔️')}</span>`);
  if(e.kingSlayer) put('kingSlayer', `<span class="ab-pair">${iconHTML('king-slayer', '👑')}<i>⚔️</i></span>${n1(e.kingSlayer)}`);
  if(d.graceCost) out.push(`${iconHTML('grace-cost', '🕊️')}cost`);
  if(d.exileCost) out.push(`${iconHTML('exile-cost', '🌫')}cost`);
  CHIP_FALLBACK_SKILLS.forEach(k=>{ const v = e[k]; if(!v) return;
    if(k === 'remember' && en20RememberSpent(bopts) && !pips3Ghost(bopts)) return;
    if(k === 'magic') return;
    const ui7NoNum = !!(bopts && bopts.live) && k === 'regen';
    const num = !ui7NoNum && !(CP1_COUNT.has(k) && !CP1_KEEPN.has(k) && bopts && (bopts.live || bopts.hand))   && (typeof v === 'number' || /^\d+$/.test(String(v))) ? n1(v) : '', ui7Tip = escapeAttr(ui7NoNum ? TX('ui.ui7-regen-tip', {n: v}) : eng28PipTip(k, v, e, num));
    const chipH = `<span class="ab-sk${zeitLitNow(k, bopts) ? ' zeit-live' : ''}" data-sk="${k}"${ui7Tip ? ` title="${ui7Tip}" aria-label="${ui7Tip}"` : ''}>${iconHTML(k, SKILL_ICON[k] || '✦')}${num}</span>`;
    out.push(bopts && bopts.hand && !bopts.live ? cp1HandPip(k, d, chipH) : chipH); });
  { const lv = bopts && bopts.live; if(lv && lv.uid != null){ try{ const lc = currentCardByUidSafe(lv.uid); if(lc && lv.pid === 2 && boardIsLeader(lc) && !canLeadDef(d)){ const t = escapeAttr(TX('ui.sklead1-tag') + ' — ' + TX('ui.sklead1-tip')); put('sklead', `<span class="ab-sklead" title="${t}" aria-label="${t}">${iconHTML('sklead', '🚩')}</span>`); } }catch(err){} } }
  eng28GenericPips(e, out, bopts, n1);
  pips2Post(out, kOf, bopts);
  { const own = ownDefOf(d); if(own !== d) for(let i = 0; i < out.length; i++){ const k = kOf.get(out[i]), now = Number(e[k]), was = Number((own.effects||{})[k]) || 0;
    if(k && k !== 'speed' && now > 1 && now !== was){ const h = `<span class="${amendCls(now, was)}">${out[i]}</span>`; kOf.set(h, k); out[i] = h; } } }
  skillOrderSortChips(out, kOf);
  for(let i = 0; i < out.length; i++){ const h = out[i]; if(typeof h !== 'string') continue; const n = h.replace(/<[^>]*>/g, '').replace(/[\s\uFE0F\u200D]|\p{Extended_Pictographic}/gu, ''); if(!/^\d+$/.test(n)) continue;
    const m = /title="([^"]*)"/.exec(h); if(!m){ const sd = skillDefOf(kOf.get(h)); if(sd && sd.label) out[i] = `<span title="${escapeAttr(sd.label + ' ' + n)}">${h}</span>`; continue; } const nm = /^[^:–]*/.exec(m[1])[0]; if(!nm.trim() || /\d/.test(nm)) continue;
    out[i] = h.split('="' + m[1] + '"').join('="' + nm.trimEnd() + ' ' + n + m[1].slice(nm.trimEnd().length) + '"'); }
  out.push(...triggerBadges(d, bopts && bopts.live).filter(Boolean));
  if(!out.length) return '';
  if(out.every(b=> /ab-trig is-spent/.test(b))){ const age = Number((/animation-delay:-(\d+)ms/.exec(out[0])||[])[1])||0;
    return `<div class="badges badge-slots is-all-spent" style="animation-delay:-${age}ms">${out.map(b=> `<span class="abadge${ui11IconOnly(b)}">${b}</span>`).join('')}</div>`; }
  const maxSlots = (bopts && bopts.compact) ? 3 : 4;
  const pip5 = b=> `<span class="abadge${ui11IconOnly(b)}">${b}</span>`, lit5 = b=> /p2-on|tide-live|zeit-live|cower-live|wind-live/.test(b) && !/tide-hand-off|is-spent/.test(b), act5 = out.filter(lit5);
  const pill5 = act5.length ? `<span class="badge-pill" data-n="${act5.length}">${act5.map(pip5).join('')}</span>` : '';
  if(out.length > maxSlots){
    const rest5 = out.filter(b=> !lit5(b)), cap5 = Math.max(1, maxSlots - act5.length);
    if(act5.length && rest5.length <= cap5) return `<div class="badges badge-slots">${rest5.map(pip5).join('')}${pill5}</div>`;
    const pages = []; for(let i = 0; i < rest5.length; i += cap5) pages.push(rest5.slice(i, i + cap5));
    const shown = BADGE_CYCLE_TICK % pages.length;
    const slots = []; for(let j = 0; j < cap5; j++) slots.push(`<span class="abadge badge-cycle${pages[shown][j] == null ? ' is-gone' : ''}"${j === 0 ? ` title="${rest5.length} skills, cycling"` : ''}>${pages.map((pg, p)=> `<span class="bc-item${p === shown ? ' is-shown' : ''}${pg[j] == null ? ' is-empty' : ''}">${pg[j] == null ? '' : pg[j]}</span>`).join('')}</span>`);
    return `<div class="badges badge-slots has-cycle">${slots.join('')}${pill5}</div>`;
  }
  const onlyBounty = out.every(b=> /class="ab-bounty"/.test(b));
  if(true) return `<div class="badges badge-slots${onlyBounty ? ' only-bounty' : ''}">${out.filter(b=> !lit5(b)).map(pip5).join('')}${pill5}</div>`;
  const pills = out.map(b=>`<span class="abadge${ui11IconOnly(b)}">${b}</span>`);
  if(pills.length>8){
    return `<div class="badges badges-2row"><div class="badges-row">${pills.slice(0,8).join('')}</div><div class="badges-row">${pills.slice(8).join('')}</div></div>`;
  }
  return `<div class="badges">${pills.join('')}</div>`;
}
function escapeAttr(s){ return (s==null || s===false ? '' : String(s)).replace(/"/g,'&quot;'); }
function skillsByMapHTML(){
  const defs = getCardDefs(), skills = Registry.skills().filter(sd=> !sd.retired), seenMap = {}, order = [];
  const progress = (()=>{ try{ return loadConquestProgress(); }catch(e){ return {completed:[]}; } })();
  CONQUEST_MAPS.filter(m=> !m.reserved).forEach(m=>{
    const here = [];
    m.nodes.forEach(n=> Object.keys(n.deck||{}).forEach(id=>{ const d = defs[id]; if(!d || !d.effects) return;
      skills.forEach(sd=>{ if(seenMap[sd.key]) return; let v; try{ v = sd.get(d.effects); }catch(e){} if(v!==undefined && v!==false && v!==0){ seenMap[sd.key] = m.id; here.push(sd); } }); }));
    if(here.length) order.push({m, here});
  });
  const rows = order.map(({m, here})=>{
    const num = mapNumberOf(m.id), open = (()=>{ try{ return isMapUnlocked(m, progress); }catch(e){ return true; } })();
    const chips = here.map(sd=>{
      const hid = skillHiddenNow(sd.key), met = coachSeen.has('skill-'+sd.key) && !hid, icon = SKILL_ICON[sd.key] || '✨';
      if(hid) return open ? `<span class="sbm-chip" title="${escapeAttr(SKILL_Q_TIP)}">?</span>` : '';
      if(met){ const desc = (()=>{ try{ return skillText(sd, 1, {});   }catch(e){ return ''; } })(); return `<span class="sbm-chip is-met" title="${escapeAttr(desc)}">${icon} ${escapeHtml(sd.label)}</span>`; }
      return open ? `<span class="sbm-chip" title="You haven't met this one yet">${icon} ?</span>` : '';
    }).join('');
    const label = open ? escapeHtml(m.name || m.id) : 'Further along the road';
    return `<div class="sbm-row ${open ? '' : 'is-locked'}"><span class="sbm-map">${num!=null ? `<b>${m.sub ? num+'-A' : num}</b>` : ''} ${label}</span><span class="sbm-chips">${open ? chips : `<span class="sbm-chip"><b>${here.length}</b> <span>to find</span></span>`}</span></div>`;
  }).join('');
  return `<div class="panel sbm"><h3 class="ref-heading">Skills along the road</h3><p class="panel-sub">Where each skill first turns up. Hover one you've met to read it again.</p>${rows}</div>`;
}
function skillBookEntries(){
  const sig = skillBookSig();
  if(skillBookMemo && skillBookMemo.sig === sig) return skillBookMemo.list;
  const list = skillBookEntriesNow(); skillBookMemo = {sig, list}; return list;
}
function bookEntryHTML(e, letter){
  const open = e.hint ? '' : ' role="button" tabindex="0" data-bkopen="' + escapeAttr(e.key || '') + '"', kind = bookKindOf(e);
  return `<article class="bk-entry${e.hint ? ' is-hint' : ''}${letter != null ? ' has-az' : ''}"${open}>${letter != null ? `<i class="bk-letter" aria-hidden="true">${escapeHtml(letter)}</i>` : ''}<div class="bk-ico" data-sk="${escapeAttr(e.key || '')}" aria-hidden="true">${e.icon || '?'}</div><div class="bk-txt"><h4>${skillNameHTML(e.key, e.name)}${legendaryTagHTML(e)  }${e.planned ? `<span class="bk-planned">${e.fav ? `<span class="bk-fav" aria-hidden="true">★</span> ` : ''}${escapeHtml(TX('ui.codexsk1-tag'))}</span>` : ''}${kind ? `<small class="bk-kind">${kind.icon} ${escapeHtml(kind.label())}</small>` : ''}${bookFirstMapHTML(e)}</h4><p>${e.html}</p></div></article>`;
}
function wireMapCodex(root){
  const panel = root.querySelector('.mx-panel'); if(!panel) return;
  mcxStripScroll(panel);
  codexWireSwipe(panel.querySelector('.mx-one'));
  codexTurnFn = d=>{ if(d === 'first' || d === 'last'){ const S = mcxMaps(), m = S.mains[d === 'first' ? 0 : S.mains.length - 1]; if(m) mcxShow(panel, m.id, d === 'first' ? -1 : 1); } else mcxStep(panel, d); };
  panel.addEventListener('click', ev=>{
    const chip = ev.target.closest('[data-mxcard]'); if(chip){ try{ openCardDetail(chip.getAttribute('data-mxcard'), {generic:true}); }catch(e){} return; }
    const step = ev.target.closest('[data-mxstep]'); if(step){ mcxStep(panel, +step.dataset.mxstep); return; }
    const go = ev.target.closest('[data-mxgo]'); if(go){ mcxShow(panel, go.dataset.mxgo, 1); return; }
    const btn = ev.target.closest('.mx-roll'); if(!btn) return;
    const el = btn.parentElement, id = el.getAttribute('data-mxs'), open = !el.classList.contains('is-open'), inner = el.querySelector(':scope > .mx-fold > .mx-in');
    if(open){ mcxOpen.add(id); if(!inner.firstChild){ const m = mpMapById(id.slice(2)); if(m) inner.innerHTML = mcxMapBody(m, mcxMaps()); } }
    else mcxOpen.delete(id);
    el.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', open);
    try{ if(typeof SoundKit !== 'undefined' && SoundKit.mapUnroll) SoundKit.mapUnroll(); }catch(e){}
  });
}
function renderTxnsTab(body){
  body.innerHTML = `
    <div class="panel"><h2>🧾 Log</h2><p class="panel-sub">Every create, edit, delete, and restore made through the Codex editor, newest first. This view has no sign-in, so entries record what changed and when, not who made the change.</p>
      <div id="txnList" class="empty-hint">Loading…</div>
    </div>`;
  fetchTxns().then(txns=>{
    const list = document.getElementById('txnList');
    if(!list) return;
    if(!txns.length){ list.innerHTML = '<div class="empty-hint">No transactions logged yet.</div>'; return; }
    list.className = '';
    list.innerHTML = `<div class="battle-log" style="max-height:520px;">${txns.map(txnRowHTML).join('')}</div>`;
  });
}
function spawnerOrigin(ev){
  try{
    let el = null;
    if(ev.nearUid != null) el = boardCardEl(ev.nearUid);
    if(!el && ev.fromUid != null) el = boardCardEl(ev.fromUid);
    if(!el && ev.side) el = hqTileEl(ev.side);
    const r = el && el.getBoundingClientRect(); if(!r || !r.width) return null;
    return {x: r.left + r.width/2, y: r.top + r.height/2, rotate: Math.random()*16 - 8, kind: ev.kind === 'bulwark' ? 'rise' : 'spawn'  };
  }catch(e){ return null; }
}
function addCardStats(add){
  if(!add || !Object.keys(add).length) return;
  const store = loadCardStats();
  Object.keys(add).forEach(id=>{ const a = add[id], cur = Array.isArray(store[id]) ? store[id].slice() : [];
    for(let i = 0; i < a.length; i++) cur[i] = (Number(cur[i]) || 0) + (Number(a[i]) || 0);
    store[id] = cardStatsTrim(cur); });
  try{ localStorage.setItem(CARD_STATS_KEY, JSON.stringify(store)); }catch(e){}
}
function packPoolOptionsHTML(sel){
  const packs = getShopPacks(), pools = [...new Set(packs.map(p=> p.pool||1).concat([11, sel]))].filter(n=> n !== WORLD1_POOL  ).sort((a,b)=> a-b);
  const next = Math.max(...pools) + 1;
  return pools.map(n=>{ const names = n === 11 ? ['Factions pool: faction rewards, in no pack']   : packs.filter(p=> (p.pool||1)===n).map(p=> p.name); return `<option value="${n}" ${n===sel?'selected':''}>Pool ${n}${names.length ? ': ' + escapeHtml(names.join(', ')) : ' (no pack uses it yet)'}</option>`; }).join('') + `<option value="${next}">Pool ${next} (new)</option>`;
}
function cdpNotObtainableText(d){ try{ if(isBasicPackSource(cardSourceOf(d)) && !basicPackTierOf(d)) return '⛔ ' + TX('ui.pk1-not-in-pack'); }catch(e){} return '⛔ Not obtainable: no source yet. Pick one above.'; }
function editorDraftFromForm(){ return ensureGroup("admin").then(()=> editorDraftFromForm.apply(this, arguments)); }
function ceRefreshMapChips(kind){
  if(kind === 'status' || typeof editingCard === 'undefined' || !editingCard) return;
  const box = document.getElementById('ceMapChips'); if(!box || !box.closest('#editorOverlay')) return;
  const t = document.createElement('template'); let h = cardFirstMapHTML(editingCard).trim(); try{ h = EmojiStyle.htmlBlock(h); }catch(e){}   t.innerHTML = h; const nb = t.content.firstElementChild; if(!nb) return;
  box.replaceWith(nb); ceBindMapChips(nb);
}
function readTriggerRow(row){
  const on = readOnValue(row);
  const pick = row.querySelector('[data-t="do"]').value, whatEl = row.querySelector('[data-t="doWhat"]');
  const t = {on, do: pick[0] === '@' ? (whatEl ? whatEl.value : 'buff') : pick};
  if(pick === '@gain') t.who = 'self'; else if(pick === '@grant') t.who = 'ally';
  const amountEl = row.querySelector('[data-t="amount"]');
  if(amountEl && amountEl.value!=='') t.amount = Number(amountEl.value);
  const amtModeEl = row.querySelector('[data-t="amtMode"]');
  if(amtModeEl && amtModeEl.value!=='custom') t.amount = amtModeEl.value;
  const amount2El = row.querySelector('[data-t="amount2"]');
  if(amount2El && amount2El.value!=='') t.amount2 = Number(amount2El.value);
  const nameMatchEl = row.querySelector('[data-t="nameMatch"]');
  if(nameMatchEl && nameMatchEl.value.trim()) t.nameMatch = nameMatchEl.value.trim();
  const matchModeEl = row.querySelector('[data-t="matchMode"]');
  if(matchModeEl) t.matchMode = matchModeEl.value;
  const filterArchEl = row.querySelector('[data-t="filterArchetype"]');
  if(filterArchEl && filterArchEl.value) t.filterArchetype = filterArchEl.value;
  Object.keys(TRIG_PARAMS[on] || {}).forEach(f=>{ const el = row.querySelector(`[data-t="${f}"]`); if(el && el.value) t[f] = /^\d+$/.test(el.value) ? Number(el.value) : el.value; });
  const whileWaitingEl = row.querySelector('[data-t="whileWaiting"]');
  if(whileWaitingEl && whileWaitingEl.checked) t.whileWaiting = true;
  { const x = row.querySelector('[data-t="times"]'); if(x && Number(x.value) > 1) t.times = Math.min(8, Math.floor(Number(x.value))); }
  const countEl = row.querySelector('[data-t="count"]');
  if(countEl && countEl.value!=='') t.count = Number(countEl.value)||1;
  const dmgEl = row.querySelector('[data-t="dmgType"]');
  if(dmgEl) t.dmgType = dmgEl.value;
  if(row.querySelector('[data-t="musterWho"]')){ const g = f=>{ const x = row.querySelector(`[data-t="${f}"]`); return x ? x.value : ''; }, fit = {}; if(g('musterWho')) t.who = 'enemy';
    Object.keys(MUSTER_NUMS).forEach(k=>{ const op = g('fit-' + k); if(op) fit[k] = op + Math.max(0, Math.floor(Number(g('fitn-' + k)) || 0)); }); ['type', 'skill'].forEach(k=>{ if(g('fit-' + k)) fit[k] = g('fit-' + k); });
    if(Object.keys(fit).length) t.fit = fit; if(t.count === 1) delete t.count; }
  const resourceEl = row.querySelector('[data-t="resource"]');
  if(resourceEl) t.resource = resourceEl.value;
  { const tk = row.querySelector('[data-t="tileKind"]'); if(tk) t.kind = tk.value; }
  const whoEl = pick === '@gain' ? null : row.querySelector('[data-t="who"]');
  if(whoEl) t.who = whoEl.value;
  const subEl = pick === '@gain' ? null : row.querySelector('[data-t="sub"]');
  if(subEl) t.sub = subEl.value;
  const targetsEl = row.querySelector('[data-t="targets"]');
  if(targetsEl && Number(targetsEl.value) > 1 && t.who !== 'self' && t.sub !== 'all') t.targets = Math.min(8, Math.floor(Number(targetsEl.value)));
  { const g = row.querySelector('[data-t="grantSkill"]'), n = row.querySelector('[data-t="grantN"]'); if(g && g.value){ t.skill = g.value; t[g.value] = n ? Math.max(1, Number(n.value) || 1) : true; } }
  const defIdEl = row.querySelector('[data-t="defId"]');
  if(defIdEl && defIdEl.value.trim()) t.defId = defIdEl.value.trim();
  { const brEl = row.querySelector('[data-t="bramble"]'); if(brEl && brEl.checked && EN6_BRAMBLE_ACTS.includes(t.do)) t.bramble = true; }
  ['withPoison', 'withBleed'].forEach(f=>{ const x = row.querySelector(`[data-t="${f}"]`); if(x && x.checked && EN7_TIP_ACTS.includes(t.do)) t[f] = true; });
  const costEl = row.querySelector('[data-t="cost"]');
  if(costEl && costEl.value) t.cost = costEl.value;
  return t;
}
function loadMatchStats(){
  try{
    const raw = localStorage.getItem('bramblewood_arena_stats');
    if(raw){
      const s = JSON.parse(raw);
      if(s.curStreak==null) s.curStreak = 0;
      if(s.curStreakType==null) s.curStreakType = null;
      if(s.bestWinStreak==null) s.bestWinStreak = 0;
      return s;
    }
  }catch(e){}
  return {played:0, wins:0, losses:0, draws:0, curStreak:0, curStreakType:null, bestWinStreak:0};
}
function saveClaimedAchievements(){ try{ localStorage.setItem('bramblewood_arena_achievements', JSON.stringify(Array.from(myClaimedAchievements))); }catch(e){} }
function ui36AchvCardCount(def){ return achievementFactionCards(def.id) + (Array.isArray(def.cardIds) ? def.cardIds.length : 0); }
function packsOpen(){ return isSignedIn() || !BW.signIn; }
function isHostedOnline(){ try{ return /^https?:$/.test(location.protocol); }catch(e){ return false; } }
async function applySessionIdentityInner(user){
  if(cloudSyncSettledUid !== user.id) cloudSyncSettledUid = null;
  const uid = user.id;
  cloudSessionUser = user;
  cloudUserId = user.id;
  cloudUserEmail = user.email || null;
  const meta = user.user_metadata || {};
  cloudUserLabel = meta.full_name || meta.name || user.email || null;
  cloudUserAvatar = (typeof (meta.avatar_url || meta.picture)==='string' && /^https:\/\//.test(meta.avatar_url || meta.picture)) ? (meta.avatar_url || meta.picture) : null;
  cloudIsAnonymous = user.is_anonymous === true;
  if(isSignedIn() && typeof cloudAskAll === 'function') cloudAskAll(uid);
  const { data: existingProfile, error: profileErr } = await (typeof cloudOwnProfile === 'function' ? cloudOwnProfile() : sbClient.from('profiles').select('id, rating, display_name').eq('id', uid).maybeSingle());
  if(cloudUserId !== uid) return;
  if(profileErr){ ui12ScheduleCloudRetry(uid); return; }
  refreshPremiumFlag();
  if(!existingProfile){
    await sbClient.from('profiles').upsert({ id: uid, display_name: (myProfile && myProfile.name) || 'Woodland Warrior' }); if(typeof cloudOwnProfile === 'function') cloudOwnProfile(true);
    if(cloudUserId !== uid) return;
    cloudSyncSettledUid = uid;
    if(isSignedIn()) await Promise.all([cloudPushCurrencies(), cloudPushCardLevels(), cloudPushDecks(true)]);
    await livePullProgress();
  } else {
    myRating = Number(existingProfile.rating) || myRating;
    saveRatingLocal();
    if(isSignedIn() && fix3SignupPending(uid)){ cloudSyncSettledUid = uid; try{ await Promise.all([cloudPushCurrencies(), cloudPushCardLevels(), cloudPushDecks(true)]); }catch(e){} }
    else {
      const nm = String(existingProfile.display_name || '').trim();
      if(isSignedIn() && nm && nm !== 'Woodland Warrior'){ try{ saveMyProfile(Object.assign({}, myProfile || {}, {name: nm.slice(0, 24)})); markNameChosen(); }catch(e){} }
      const okState = isSignedIn() ? await cloudPullState() : true;
      if(cloudUserId !== uid) return;
      const okProgress = await livePullProgress();
      if(cloudUserId !== uid) return;
      if(okState && okProgress){ cloudSyncSettledUid = uid; ui12CloudRetryN = 0; try{ if(LiveData.progressPushPending) livePushProgress(true); }catch(e){}
        try{ cloudPushCurrencies(); cloudPushCardLevels(); }catch(e){}
        fightPayResume(); }
      else ui12ScheduleCloudRetry(uid);
    }
  }
  if(cloudSyncSettled() && isSignedIn() && fix3SignupPending(uid)){ fix3SetSignupPending(null); try{ livePushProgress(true); }catch(e){} }
  try{ if(cloudSyncSettled() && isSignedIn() && !hasChosenName()) setTimeout(()=>{ if(!hasChosenName()) openNamePrompt(); }, 600); }catch(e){}
}
function cloudTestOffline(){ try{ return !!navigator.webdriver && !window.__bwAllowCloud; }catch(e){ return false; } }
async function signOutAndSwitch(){
  const real = isSignedIn();
  await cloudSignOut();
  if(real){ try{ Object.keys(localStorage).filter(k=> /^(bramblewood|bw_)/.test(k) && !DEVICE_SETTING_KEYS.test(k) && k !== FIGHT_PAY_KEY).forEach(k=> localStorage.removeItem(k)); sessionStorage.clear(); }catch(e){} }
  location.reload();
}
function cloudShardsRefused(error){ return !!error && error.code !== 'PGRST204' && error.code !== '42703' && /raid_shards/i.test(error.message || '') && !/could not find|column/i.test(error.message || ''); }
function cloudPushCurrencies(){
  if(!sbClient || !isSignedIn() || !cloudSyncSettled()) return;
  if(cloudCurPushQueued) return cloudCurPushQueued;
  const send = ()=>{ cloudCurPushQueued = null; if(!sbClient || !isSignedIn() || !cloudSyncSettled()) return Promise.resolve();
    walletAdopt();
    const row = { profile_id: cloudUserId, gold: myCurrencies.gold, gems: myCurrencies.gems, dust: myCurrencies.dust, metal: myCurrencies.metal||0, raid_points: myCurrencies.raidPoints||0, raid_points_updated_at: myCurrencies.raidPointsUpdatedAt||new Date().toISOString() };
    if(cloudShardsColumn !== false) row.raid_shards = raidShardsClean(myCurrencies.raidShards);
    if(Date.now() < cloudShardsHoldUntil) delete row.raid_shards;
    if(cloudBlossomsColumn !== false) row.blossoms = Math.max(0, Math.floor(myCurrencies.blossoms || 0));
    const retry = (error, n)=>{ let again = false;
      if(row.blossoms != null && cloudBlossomsColumnMissing(error)){ cloudBlossomsColumn = false; delete row.blossoms; again = true; }
      else if(row.raid_shards && cloudShardsRefused(error)){ cloudShardsHoldUntil = Date.now() + 600000; delete row.raid_shards; again = true; }
      else if(row.raid_shards && cloudShardsColumnMissing(error)){ cloudShardsColumn = false; delete row.raid_shards; again = true; }
      if(!again || n > 2) return; return walletWrite(row).then(r=>{ const e = r && r.error; if(e) return retry(e, n + 1); }, ()=>{}); };
    return walletWrite(row).then(r=>{ const error = r && r.error;
      if(error) return retry(error, 0);
      if(row.raid_shards) cloudShardsColumn = true; if(row.blossoms != null) cloudBlossomsColumn = true; }, ()=>{}); };
  const p = (cloudCurPushInFlight || Promise.resolve()).then(send);
  cloudCurPushQueued = p;
  const tail = p.then(()=>{ if(cloudCurPushInFlight === tail) cloudCurPushInFlight = null; });
  cloudCurPushInFlight = tail;
  return p;
}
async function cloudCardRows(uid, cols){
  const rows = [];
  for(;;){
    let q = sbClient.from('player_card_unlocks').select(cols, {count: 'exact'}).eq('profile_id', uid); if(rows.length) q = q.gt('card_id', rows[rows.length - 1].card_id);
    const { data, error, count } = await q.order('card_id');
    if(error || !Array.isArray(data)) return {data: null, error: error || {message: 'no card rows'}};
    rows.push(...data);
    if(data.length >= (Number.isFinite(count) ? count : data.length < 1000 ? 0 : Infinity)) return {data: rows, error: null};
    if(!data.length) return {data: null, error: {message: 'card rows cut short'}};
  }
}
function deckSyncTomb(id, now){ if(!id) return; const t = deckSyncRead(deckSyncKey(DECK_SYNC_TOMBS_KEY)); t[id] = now || Date.now(); deckSyncWrite(deckSyncKey(DECK_SYNC_TOMBS_KEY), t); }
async function gsiHandleCredential(response, rawNonce){
  if(!sbClient) throw new Error('Cloud sync is not available right now.');
  if(!response || !response.credential) throw new Error('Google did not send a sign-in. Try again.');
  cloudAuthBusyAdd(1);
  try{
    const { data, error } = await sbClient.auth.signInWithIdToken({ provider: 'google', token: response.credential, nonce: rawNonce });
    if(error) throw error;
    const user = data && (data.user || (data.session && data.session.user));
    if(user && cloudSyncSettledUid !== user.id) await applySessionIdentity(user);
    else if(cloudIdentityJob) await cloudIdentityJob;
    cloudReady = true;
  } finally { cloudAuthBusyAdd(-1); }
}
function econPayAll(src, obj){ const o = {}; Object.keys(obj || {}).forEach(k=>{ o[k] = typeof obj[k] === 'number' && ECON_HALVED_KINDS.indexOf(k) >= 0 ? econPay(src, k, obj[k]) : obj[k]; }); return o; }
function staminaLockedBy(where){ const i = STAMINA_ORDER.indexOf(where); for(let j = 0; j < i; j++){ const w = STAMINA_ORDER[j]; if(placeStamina(w) < STAMINA_PLACES[w].costs.length) return w; } return null; }
function staminaPanelHTML(where){
  const P = STAMINA_PLACES[where]; if(!P) return '';
  const k = placeStamina(where), steps = P.costs.length, full = k >= steps, lock = staminaLockedBy(where), c = staminaCost(where);
  const blurb = {nest:'Rest in the down of the Nest: +5 max Energy a step, from 20 up to 30.', forge:'Temper your stamina at the Forge: +5 max Energy a step, from 30 up to 50.', tavern:'A hearty meal at the Tavern: +2 max Energy a step, from 50 up to 60.'}[where];
  const done = {nest:'Done: 30 from the Nest. The Forge takes it to 50.', forge:'Done: 50 from the Forge. The Tavern takes it to 60.', tavern:'Done: 60. More will come from elsewhere.'}[where];
  return `<section class="stamina-panel" aria-label="Max Energy"><h3>⚡ Max Energy <b>${energyMax()}</b></h3>
    <p>${blurb}</p>
    <div class="wp-stam-row"><span class="wp-stam-pips" role="img" aria-label="${k} of ${steps}">${Array.from({length: steps}, (_, i)=> `<i class="${i < k ? 'on' : ''}"></i>`).join('')}</span>
    ${full ? `<small>${done}</small>` : lock ? `<small>Raise it to ${STAMINA_PLACES[lock].to} in the ${STAMINA_PLACES[lock].label} first.</small>` : `<button type="button" class="btn small primary" data-stamina-buy="${where}" ${staminaAffordable(c) ? '' : 'aria-disabled="true"'}>Raise to ${energyMax() + P.each}${btnCostHTML(c)}</button>`}</div></section>`;
}
function facilityTabsHTML(place, current, tabs){
  return `<div class="facility-tabs" role="tablist" aria-label="${escapeAttr(place)}">${tabs.map(([k, label])=> `<button type="button" role="tab" class="chip facility-tab ${current === k ? 'on' : ''} ${k === 'upgrades' && facilityUpgradeState(place).ready ? 'has-ready' : ''}" data-facility-tab="${escapeAttr(place)}:${k}" aria-selected="${current === k}">${escapeHtml(label)}</button>`).join('')}</div>`;
}
function openFacilityUpgrades(place){
  if(place === 'forge'){ forgeMode = 'facility'; codexSubTab = 'forge'; switchTab('codex'); }
  else if(place === 'nest'){ nestTab = 'upgrades'; switchTab('nest'); }
  else if(place === 'tavern'){ tavernTab = 'upgrades'; openTavern(); }
}
function energyMax(){ return ENERGY_MAX_BASE + STAMINA_ORDER.reduce((s, w)=> s + STAMINA_PLACES[w].each * placeStamina(w), 0); }
function ui17InfEnergyStored(){ try{ return localStorage.getItem(UI17_INF_ENERGY_KEY) === '1'; }catch(e){ return false; } }
function openEnergyPanel(anchor){
  closeEnergyPanel();
  const s = settleEnergy(), isAdmin = adminModeEnabled || (typeof cloudCardAdmin!=='undefined' && cloudCardAdmin) || (typeof adminAllowed==='function' && adminAllowed()), claimed = freeEnergyClaimedToday();
  const pop = document.createElement('div'); pop.className = 'energy-panel'; pop.id = 'energyPanel'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Energy');
  const capN = energyCapsules(), capTip = capN ? TX('ui.rw4-capsules', {n: capN}) + ' · ' + TX('ui.rw4-capsule-each', {n: ENERGY_CAPSULE_AMOUNT}) : '';
  pop.innerHTML = `<b class="ep-count" title="${escapeAttr(energyNextStepText())}">⚡ ${s.ui17Inf ? '∞'   : `${s.current}/${energyMax()}`}</b><small>Refills 1 every ${Math.round(ENERGY_REGEN_MS/60000)} minutes. Fights cost 1–5.</small>
    <div class="ep-row"><button type="button" class="btn primary small" id="epFree" ${claimed ? 'disabled' : ''}>${claimed ? 'Free Energy claimed today' : `+${FREE_ENERGY_AMOUNT} free Energy`}</button>${capN ? `<button type="button" class="btn small ep-cap-btn" id="epCapsule" title="${escapeAttr(capTip)}" aria-label="${escapeAttr(capTip + ' · ' + TX('ui.rw4-use'))}"><span aria-hidden="true">🔋×${capN}</span> ${escapeHtml(TX('ui.rw4-use'))}</button>` : ''}</div>
    ${isAdmin ? `<div class="ep-admin" role="group" aria-label="Admin Energy controls"><span class="ep-admin-h">🚨 Admin</span>
      <div class="ep-admin-row"><button type="button" class="btn small" data-ep="-5" aria-label="Take 5 Energy">−5</button><button type="button" class="btn small" data-ep="-1" aria-label="Take 1 Energy">−1</button><button type="button" class="btn small" data-ep="1" aria-label="Give 1 Energy">+1</button><button type="button" class="btn small" data-ep="5" aria-label="Give 5 Energy">+5</button></div>
      <div class="ep-admin-row"><button type="button" class="btn small" data-ep="empty">Empty</button><button type="button" class="btn small primary" id="epRefill">Fill</button><input type="number" min="0" max="999" class="w-60" id="epSet" value="${s.current}" aria-label="Set Energy"><button type="button" class="btn small" data-ep="set">Set</button></div>
      <div class="ep-admin-row"><button type="button" class="btn small" data-ep="tick">Next refill now</button></div>
      ${adminAllowed() ? `<label class="ep-admin-row ui17-inf-row"><input type="checkbox" id="epInfinite" ${ui17InfEnergyStored() ? 'checked' : ''} ${adminModeEnabled ? '' : 'disabled'}> ${escapeHtml(TX('ui.ui17-inf-energy'))}</label>` : ''  }</div>` : ''}`;
  document.body.appendChild(pop);
  const r = anchor.getBoundingClientRect(), w = Math.min(isAdmin ? 290 : 260, innerWidth - 24);
  pop.style.width = w + 'px'; pop.style.top = Math.min(innerHeight - (isAdmin ? 290 : 160), r.bottom + 8) + 'px'; pop.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width/2 - w/2)) + 'px';
  const done = msg=>{ refreshEnergyHud(); try{ refreshEnergyButtons(); }catch(e){} closeEnergyPanel(); showToast(msg, 'ok'); };
  const fb = pop.querySelector('#epFree'); if(fb) fb.onclick = ()=>{ if(freeEnergyClaimedToday()) return; const st = settleEnergy(); st.current += FREE_ENERGY_AMOUNT; saveEnergyState(st); try{ localStorage.setItem(FREE_ENERGY_KEY, todayKey()); }catch(e){} try{ SoundKit.energyRefill(); }catch(e){} done(`⚡ +${FREE_ENERGY_AMOUNT} Energy. Come back tomorrow for more.`); };
  const cb = pop.querySelector('#epCapsule'); if(cb) cb.onclick = ()=>{ const from = cb.getBoundingClientRect(); if(useEnergyCapsule()){ try{ SoundKit.energyRefill(); }catch(e){} done(`🔋 +${ENERGY_CAPSULE_AMOUNT} Energy from a capsule.`); try{ ui2EnergyZap(from); }catch(e){} } };
  pop.addEventListener('click', e=>{ const b = e.target.closest && e.target.closest('#epFree:not([disabled]), #epCapsule'); if(b) try{ fxHook('energyRefill', b.id === 'epCapsule' ? ENERGY_CAPSULE_AMOUNT : FREE_ENERGY_AMOUNT, b.id, b.getBoundingClientRect()); }catch(_){} }, true);
  const inf = pop.querySelector('#epInfinite'); if(inf) inf.onchange = ()=>{ ui17SetInfiniteEnergy(inf.checked); const head = pop.querySelector('.ep-count'); const st = settleEnergy(); if(head) head.textContent = st.ui17Inf ? '⚡ ∞' : `⚡ ${st.current}/${energyMax()}`; };
  const rb = pop.querySelector('#epRefill'); if(rb) rb.onclick = ()=>{ const st = settleEnergy(); st.current = Math.max(st.current, energyMax()); saveEnergyState(st); done('⚡ Energy full.'); };
  pop.querySelectorAll('[data-ep]').forEach(b=> b.onclick = ()=>{
    const st = settleEnergy(), k = b.dataset.ep;
    if(k === 'empty') st.current = 0;
    else if(k === 'set'){ const v = Math.max(0, Math.min(999, Math.round(Number((pop.querySelector('#epSet')||{}).value)||0))); st.current = v; }
    else if(k === 'tick'){ st.current += 1; st.lastRegenAt = Date.now(); }
    else st.current = Math.max(0, st.current + (Number(k)||0));
    saveEnergyState(st); refreshEnergyHud(); try{ refreshEnergyButtons(); }catch(e){}
    const head = pop.querySelector('.ep-count'); if(head) head.textContent = `⚡ ${st.current}/${energyMax()}`;   const inp = pop.querySelector('#epSet'); if(inp) inp.value = st.current;
  });
  setTimeout(()=> document.addEventListener('pointerdown', closeEnergyPanelOutside, true), 0);
}
function formatEnergyCountdown(ms){
  const total = Math.ceil(ms/1000);
  const m = Math.floor(total/60), sec = total%60;
  return `${m}:${String(sec).padStart(2,'0')}`;
}
function settleRaidPoints(){
  const RM = raidTicketModel(); if(!RM){ if(myCurrencies.raidPoints==null) myCurrencies.raidPoints = RAID_POINTS_MAX; return myCurrencies.raidPoints; }
  const box = raidTicketBox(), s = RM.settleTickets(box, Date.now(), {cap: RAID_POINTS_MAX, regenMs: RAID_POINTS_REGEN_MS});
  if(s.n !== box.n || s.cycle !== box.cycle || (s.n < RAID_POINTS_MAX && s.at !== box.at)) storeRaidTicketBox(s);
  return myCurrencies.raidPoints;
}
function saveCardLevels(skipCloudPush){ try{ invalidateCardDefs(); }catch(e){} try{ localStorage.setItem('bramblewood_arena_levels', JSON.stringify(myCardLevels)); }catch(e){} if(!skipCloudPush) cloudPushCardLevels(); }
function nextPrestigeTier(defId){
  const cur = getCardPrestige(defId);
  return cur<PRESTIGE_TIERS.length ? PRESTIGE_TIERS[cur] : null;
}
function hatchlingIds(){ if(!window.__bwHatch){ try{ window.__bwHatch = new Set(JSON.parse(localStorage.getItem('bramblewood_hatchlings_v1') || '[]')); }catch(e){ window.__bwHatch = new Set(); } } return window.__bwHatch; }
function copiesOtherTab(){ try{ return localStorage.getItem('bramblewood_arena_card_copies') !== copiesSavedText; }catch(e){ return false; } }
function copyPaidLevels(id, c){ return Math.max(0, copyLevel(id, c) - copyBaseLevelOf(id)); }
function bestCopyIdx(id){ const o = copyOrder(id); return o.length ? o[0] : -1; }
function topCopyLevel(id){ const a = myCardCopies[id] || []; let t = -1; a.forEach(c=>{ const L = copyLevel(id, c); if(L > t) t = L; }); return t; }
function fuseAllCountFor(id, cap){ if(isFactionPoolDef(getCardDefs()[id])) return 0;   const a = myCardCopies[id] || []; return Math.min(copySpareIdx(id).length, copiesBeyondCap(a.length, cap)); }
function meltCard(id, uid){
  const v = meltCardValue(id, uid); if(!v) return null;
  const drop = new Set(disenchantableCopies(id, v.uid));
  myCardCopies[id] = (myCardCopies[id]||[]).filter((x, i)=> !drop.has(i));
  delete myForgeCredit[id]; saveForgeCredit(); { const c = copyByUid(id, v.uid); if(c) delete c.free; } setCopyLevel(id, v.uid, v.base);
  try{ invalidateCardDefs(); }catch(e){}
  grantCurrency('dust', v.dust); if(v.gold) grantCurrency('gold', v.gold); saveCurrencies();
  return v;
}
function syncTestRules(){ try{ const o = {}; TEST_RULE_DEFS.forEach(r=>{ o[r.key] = testRuleOn(r.key); }); globalThis.BramblewoodTestRules = o; }catch(e){} }
function levelUpCostRaw(currentLevel, defId){
  if((currentLevel||0) <= 0 && typeof MATERIA_MOTE !== 'undefined') return {dust: MATERIA_MOTE.dust, gold: MATERIA_MOTE.gold, mote:true};
  const L = Math.max(1, Math.min(9, currentLevel||0)), k = levelCostMult(defId), dust = FORGE_STEP_DUST[L];
  return {dust: Math.round(dust * k), gold: Math.round(dust * 2 / 3 * k)};
}
function forgeSpentOn(defId, toLevel){ const d = forgeBaseDef(defId), from = cardBaseLevel(d); let dust = 0, gold = 0; for(let L = from; L < Math.min(10, toLevel); L++){ const c = levelUpCostRaw(L, defId); dust += c.dust; gold += c.gold; } if(toLevel > 10){ const lb = forgeSpentOn(defId, 10); dust += lb.dust * LIMIT_BREAK_COST_MULT; gold += lb.gold * LIMIT_BREAK_COST_MULT; } return {dust, gold}; }
function noteDuplicateFed(id){ myDupsFed[id] = (myDupsFed[id]|0) + 1; try{ localStorage.setItem(DUPS_FED_KEY, JSON.stringify(myDupsFed)); }catch(e){} }
function forgeCopyLevel(defId, uid){ if(copyModelOn() && (myCardCopies[defId] || []).length){ copyModelSync(defId); return copyLevel(defId, copyByUid(defId, uid)); } return getCardLevel(defId); }
function playerMapReach(){ try{ const p = loadConquestProgress(); let hi = 0; mainConquestMaps().forEach(m=>{ if(!m.reserved && !m.endless   && isMapUnlocked(m, p)){ const n = mapNumberOf(m.id); if(n != null && n > hi) hi = n; } }); return hi; }catch(e){ return 999; } }
function limitBreakCard(defId, uid){
  const st = limitBreakState(defId, uid); if(!st.ok) return false;
  const c = st.cost; myCurrencies.dust -= c.dust; myCurrencies.gold -= c.gold; saveCurrencies();
  if(c.credit.dust || c.credit.gold) spendForgeCredit(defId, c.credit, uid);
  forgeSetCopyLevel(defId, uid, LIMIT_BREAK_LEVEL);
  try{ logTxn({action:'limitBreak', cardId:defId, cardName:(getCardDefs()[defId]||{}).name, source:'Forge limit break', before:10, after:LIMIT_BREAK_LEVEL}); }catch(e){}
  return true;
}
function openForgeTierEditor(){
  let ov = document.getElementById('forgeTierEditOverlay');
  if(!ov){ ov = document.createElement('div'); ov.id = 'forgeTierEditOverlay'; ov.className = 'modal-overlay std-deck-overlay'; document.body.appendChild(ov); }
  const rows = FORGE_TIERS.filter(t=> t.cost).map(t=> `<tr><th scope="row">${t.tier}. ${escapeHtml(t.name)}</th>${['gold','dust','strange','map'].map(k=> `<td><input type="number" min="0" class="w-60" data-ft="${t.tier}" data-k="${k}" value="${k==='gold'||k==='dust' ? t.cost[k] : (t[k]||0)}" aria-label="${escapeAttr(t.name + ' ' + k)}"></td>`).join('')}</tr>`).join('');
  ov.innerHTML = `<div class="modal" role="dialog" aria-labelledby="ftTitle" style="max-width:620px">
    <div class="modal-head-row"><h2 id="ftTitle">🏭 Forge tier prices</h2><button class="modal-close-btn" id="ftClose" aria-label="Close">✕</button></div>
    <div style="overflow-x:auto"><table class="ft-table"><thead><tr><th>Tier</th><th>🪙 Gold</th><th>✨ Dust</th><th>🔮 Strange</th><th>🗺️ Map</th></tr></thead><tbody>${rows}</tbody></table></div>
    <div class="auth-actions"><button type="button" class="btn" id="ftReset">Reset to defaults</button><button type="button" class="btn primary" id="ftSave">Save for everyone</button></div></div>`;
  ov.hidden = false;
  const close = ()=>{ ov.hidden = true; ov.innerHTML = ''; };
  const save = async ed=>{ try{ localStorage.setItem(FORGE_TIER_EDITS_KEY, JSON.stringify(ed)); }catch(e){} applyForgeTierEdits(ed); close(); try{ renderForge(); }catch(e){}
    const ok = await cloudWriteCardOverride('__cfg:forge-tiers', Object.keys(ed).length ? {data:{kind:'forge-tiers', edits: ed}, deleted:false, deleted_snapshot:null} : {data:null, deleted:true, deleted_snapshot:null});
    showToast(ok ? '🏭 Forge prices saved and published.' : '🏭 Forge prices saved in this browser. Sign in as an admin to publish them.', ok ? 'ok' : 'warn'); };
  ov.querySelector('#ftClose').onclick = close;
  ov.querySelector('#ftReset').onclick = ()=> save({});
  ov.querySelector('#ftSave').onclick = ()=>{ const ed = {}; ov.querySelectorAll('[data-ft]').forEach(i=>{ (ed[i.dataset.ft] = ed[i.dataset.ft] || {})[i.dataset.k] = Math.max(0, Math.round(+i.value || 0)); }); save(ed); };
}
function forgeRarityOK(defId){
  if(adminModeEnabled) return true;
  const d = getCardDefs()[defId] || {}, band = RARITY_TIER_BANDS.indexOf(d.rarity || 'common');
  return band <= RARITY_TIER_BANDS.indexOf(forgeTierInfo().upTo);
}
function forgeUpgradeHTML(){
  const cur = forgeTierInfo(), next = FORGE_TIERS[cur.tier], c = canUpgradeForge();
  const rarName = k=> ((RARITY_DEFS.find(r=> r.key===k)||{}).label || k);
  return `<div class="forge-upgrade" role="group" aria-label="Forge upgrade">
    ${
''}
    <div class="fu-now" title="${escapeAttr(cur.name + ': tempers to Lv ' + cur.cap + ', cards up to ' + rarName(cur.upTo))}"><b>🏭 Forge</b> <small>Tier ${cur.tier}</small></div>
    ${next ? `<div class="fu-next"><span>Next: <b>${escapeHtml(next.name)}</b>, Lv ${next.cap} and up to ${escapeHtml(rarName(next.upTo))}</span>
      ${c.why === 'map' ? `<span class="fu-gate">🗺️ ${mapLockText(next.map, `Opens at Map ${next.map}`)  }</span>` : ''}
      <button type="button" class="btn small primary" id="forgeUpgradeBtn" ${c.ok ? '' : 'aria-disabled="true"'}>⬆️ Upgrade the Forge${btnCostHTML(Object.assign({}, next.cost, next.metal ? {metal: next.metal} : {})  , next.strange ? [{icon:'🔮', need:next.strange, have:ownedCount('strange-materia'), label:strangeMateriaSourceText()}] : [])}</button></div>` : `<div class="fu-next"><span>Fully upgraded. 🔥</span></div>`}
    ${adminModeEnabled ? `<button type="button" class="btn small ghost" id="forgeTierEditBtn">✏️ Edit tier prices</button>` : ''}
  </div>`;
}
function castleLevelUpCost(L, id){
  const raw = castleLevelUpCostRaw(L, id), out = {blossoms: Math.round(raw.dust * BRAMBLE_COST.blossomsPerDust), dust: Math.round(raw.dust * BRAMBLE_COST.normalShare), gold: Math.round(raw.gold * BRAMBLE_COST.normalShare)};
  if(raw.mats) out.mats = raw.mats; return out;
}
function castleCreditMigrate(){
  const cr = loadJSONKey(CASTLE_CREDIT_KEY); let ch = false;
  Object.keys(cr).forEach(id=>{ const c = cr[id]; if(!c || c.v === 2) return; ch = true;
    cr[id] = {v: 2, blossoms: Math.round((c.dust|0) * BRAMBLE_COST.blossomsPerDust), dust: Math.round((c.dust|0) * BRAMBLE_COST.normalShare), gold: Math.round((c.gold|0) * BRAMBLE_COST.normalShare)}; });
  if(ch) try{ localStorage.setItem(CASTLE_CREDIT_KEY, JSON.stringify(cr)); }catch(e){}
  return cr;
}
function castleNetCost(L, id){ const c = castleLevelUpCost(L, id), cr = castleCreditOf(id), b = c.blossoms || 0, cb = cr.blossoms || 0;
  return Object.assign({}, c, {blossoms: Math.max(0, b - cb), dust: Math.max(0, c.dust - (cr.dust||0)), gold: Math.max(0, c.gold - (cr.gold||0)), credit:{blossoms: Math.min(cb, b), dust: Math.min(cr.dust||0, c.dust), gold: Math.min(cr.gold||0, c.gold)}}); }
function deckLeaderIdOf(d){ let ld = null; try{ ld = d && d.leaderId && getCardDefs()[d.leaderId]; }catch(e){} return ld && !(!ld.cardType || ld.cardType === 'unit') ? DECK_DEFAULT_LEADER_ID : ((d && d.leaderId) || DECK_DEFAULT_LEADER_ID); }
function loadHero(){ try{ const h = JSON.parse(localStorage.getItem(HERO_KEY)||'null'); if(h && HERO_PEOPLES[h.people]) return heroXpMigrate(Object.assign({xp:0, alloc:{atk:0,hp:0,speed:0}, picks:{}, materia:{}, battles:0, wins:0}, h)); }catch(e){} return null; }
function heroXpToNext(L){ return Math.round(10 + 1.5*L + 0.04*L*L); }
function heroXpSections(L){ const need = heroXpToNext(L), a = Math.round(need / 3); return {need, battle: a, materia: a, either: need - 2 * a}; }
function heroRarityForLevel(L){ let r = 'common'; HERO_RARITY_STEPS.forEach(([at, k])=>{ if(L >= at) r = k; }); return r; }
function materiaStore(){
  if(!myMateria){ myMateria = {}; try{ if(typeof myHero!=='undefined' && myHero && myHero.materia) Object.assign(myMateria, myHero.materia); }catch(e){} saveMateria(); }
  return myMateria;
}
function gemFuse(kind){ if(gemFuseProblem(kind)) return null; if(!socketPay(GEM_FUSE_COST)) return null;
  const st = materiaStore(); st[kind] -= 2; st[kind + '2'] = (st[kind + '2'] || 0) + 1; saveMateria(); return {kind, into: kind + '2'}; }
function publicDeck(counts){ const out = Object.assign({}, counts||{}); delete out[HERO_ID]; return out; }
function deckPowerLevel(counts, leaderId){
  if(typeof BramblewoodAutobattle==='undefined') return 0;
  return BramblewoodAutobattle.deckLevelOf(getCardDefs(), counts, id=> Math.max(1, (myCardLevels||{})[id]||0), leaderId ? [leaderId] : []);
}
function clearMyProfile(){ try{ localStorage.removeItem('bramblewood_arena_profile'); }catch(e){} myProfile = null; }
function renderPlayerSubTab(body){
  const defs = getCardDefs();
  const archetypes = [...new Set(getDraftableIds().flatMap(id=>archetypesOf(defs[id])))].sort();
  body.innerHTML = `
    <div class="panel deckbuilder-panel">
      ${deckHeroBannerHTML()}
      ${''  }
      <div class="de-deck">
      <div class="deck-count-row"><p class="panel-sub deck-count-line"><span id="myDeckSizeBadge">${deckSizeBadgeHTML(myDeckCounts)}</span></p><button type="button" class="btn small" id="deckSwapBtn">⇄ ${escapeHtml(TX('ui.deck2-suggest'))}</button><button type="button" class="btn small ghost" id="deckAllBtn" aria-pressed="false" aria-label="${escapeAttr(TX('ui.editor-whole-deck'))}" title="${escapeAttr(TX('ui.editor-whole-deck'))}">▾</button>${deckDraftOn ? deckSaveBarHTML() : ''}</div>
      <div class="deck-list-mini" id="myDeckList"></div>
      </div>
      <div class="de-pool">
      <div class="codex-toolbar deck-toolbar">
        <input data-text-filter autocomplete="off" id="deckSearch" type="search" placeholder="🔍 ${escapeAttr(TX('ui.deck2-add-cards'))}" aria-label="${escapeAttr(TX('ui.deck2-add-cards'))}">
        ${cfBarHTML(deckCfState, 'dk', defs)  }
        <select id="deckKindFilter"><option value="">All kinds</option><option>Structure</option><option>Unit</option></select>
        <select id="deckLevelFilter" title="Card level — levels only show while this filter is on"><option value="">Any level</option><option value="1">Lv 1+</option><option value="3">Lv 3+</option><option value="5">Lv 5+</option><option value="10">Lv 10+</option><option value="sort">Sort by level</option></select>
        ${ui35DeckViewBarHTML()  }
        ${neShiftHintHTML()  }
      </div>
      <div class="pool-grid" id="myDeckPool"></div>
      </div>
    </div>
`;
  { const pn = document.getElementById('dkPanel'); if(pn){ pn.prepend(document.getElementById('dkSort'), document.getElementById('dkSortDir')); pn.append(...body.querySelectorAll('#deckKindFilter, #deckLevelFilter, .ui35-view, #neShiftHint')); } }
  stickyControls('camp', ['deckSearch', 'deckKindFilter', 'deckLevelFilter']);
  renderMyDeckPanels();
  wireCardTileFlourish(body);
  body.querySelectorAll('.char-card').forEach(el=> el.addEventListener('click', ()=>{
    myCharacterId = el.getAttribute('data-charid'); saveMyCharacter();
    refreshDeckHeroBanner();
    body.querySelectorAll('.char-card').forEach(c=> c.classList.toggle('selected', c.getAttribute('data-charid')===myCharacterId));
  }));
  cfWire(body, deckCfState, 'dk', ()=>{ deckCfSave(); renderMyDeckPanels(); });
  body.querySelectorAll('[data-ui35-view]').forEach(b=> b.addEventListener('click', ()=>{ ui35SetDeckView(b.getAttribute('data-ui35-view')); body.querySelectorAll('[data-ui35-view]').forEach(x=> x.setAttribute('aria-pressed', String(x.getAttribute('data-ui35-view') === deckCardView))); renderMyDeckPanels(); }));
  document.getElementById('deckSearch').addEventListener('input', renderMyDeckPanels);
  document.getElementById('deckKindFilter').addEventListener('change', renderMyDeckPanels);
  document.getElementById('deckLevelFilter').addEventListener('change', renderMyDeckPanels);
  { const sh = document.getElementById('neShiftHint'); if(sh) sh.addEventListener('click', ()=>{ neShowLimits = !neShowLimits; sh.classList.toggle('is-on', neShowLimits); sh.setAttribute('aria-pressed', neShowLimits); const pool = document.getElementById('myDeckPool'); if(pool) pool.classList.toggle('ne-show-limits', neShowLimits); }); }
  document.getElementById('deckAllBtn').addEventListener('click', e=> e.currentTarget.setAttribute('aria-pressed', document.getElementById('myDeckList').classList.toggle('is-all')));
  document.getElementById('deckSwapBtn').addEventListener('click', ()=> openDeckSwapSheet(null));
  wireDeckTop();
  wireDeckListDrop();
}
function loadGauntletStreak(){ try{ return Number(localStorage.getItem(GAUNTLET_STREAK_KEY))||0; }catch(e){ return 0; } }
function loadGauntletBest(){ try{ return Number(localStorage.getItem(GAUNTLET_BEST_KEY))||0; }catch(e){ return 0; } }
async function pollLiveQueue(){
  if(!liveQueueing) return;
  if(!liveQueueDeckOk()){ cancelLiveRankedQueue(); return; }
  try{
    const { data, error } = await sbClient.rpc('find_ranked_match', {
      p_rating: myRating, p_deck: publicDeck(myDeckCounts), p_character: myCharacterId, p_leader: matchLeaderId() || null,
    });
    if(error){ console.warn('find_ranked_match error', error); pollLiveQueue.fails = (pollLiveQueue.fails||0) + 1; }
    else { pollLiveQueue.fails = 0; if(data){ await enterLiveMatch(data); return; } }
  }catch(e){ console.warn('find_ranked_match threw', e); pollLiveQueue.fails = (pollLiveQueue.fails||0) + 1; }
  if(pollLiveQueue.fails===3) showToast(TX('toast.can-t-reach-matchmaking-still-trying'), 'error');
  if(liveQueueing) liveQueuePollTimer = setTimeout(pollLiveQueue, Date.now() - (pollLiveQueue.startedAt || 0) > 30000 ? 4000 : 2200);
}
function liveQueueDeckOk(){
  if(deckTotal(myDeckCounts)!==DECK_SIZE){ showToast(TX('toast.your-main-deck-has-cards-it-2', {v1: deckTotal(myDeckCounts), DECK_SIZE}), 'warn'); return false; }
  return deckRankOkOrWarn(myDeckCounts, deckLeaderIds()) && liveCopyOkOrWarn(myDeckCounts);
}
function handlePeerAbandoned(){
  const m = matchState;
  if(!m || m.mode!=='liveRanked' || m.over) return;
  showToast(TX('dialog.your-opponent-left-the-match'), 'warn');
  cleanupLiveMatch();
  matchState = null;
  renderPlay();
}
function liveTakeRating(m, r){
  if(m.liveRankAfter) return;
  m.liveRatingDelta = Math.round(r - myRating); myRating = r; saveRatingLocal(); m.liveRankAfter = rankForRating(myRating);
}
function liveResultRefresh(m){ try{ const el = matchState === m && document.querySelector('.winloss-card .live-result'); if(el) el.outerHTML = liveResultHTML(m); }catch(e){} }
function asyncStagePool(stage){
  const rec = loadAsyncGhosts().filter(g=> g.owner!==myGhostOwnerId());
  return Ghosts.buildStagePool(getCardDefs(), stage, rec, Date.now());
}
function rel3CloseOnTabChange(){
  try{ if(window.StoryUI && StoryUI.dismiss) StoryUI.dismiss('tab'); }catch(e){}
  storyClearDock();
  document.querySelectorAll('.speech-bubble').forEach(b=> b.remove()); try{ bubbleFollowers.clear(); }catch(e){}
  const sw = document.getElementById('deckSwapOverlay'); if(sw && sw.querySelector('#dsKeep')) sw.remove();
}
function dlgHeld(){ stackSync(); return stackBusy(); }
function saveNodeShowcase(){ return ensureGroup("admin").then(()=> saveNodeShowcase.apply(this, arguments)); }
function storyStageRun(script){ const out = []; for(const l of (script && script.lines) || []){ if(l.options || l.act || l.goto || l.label) break; out.push(l); } return out; }
function s1lWho(w){ return factionVoice() === 'aurelia' ? ({shieldback:'aurelia', swiftpaw:'vesper'}[w] || w) : w; }
async function s1lPlay(map, rows, o){
  if(s1lRun) return; s1lRun = true;
  try{ for(const grp of [rows.filter(r=> r[4]), rows.filter(r=> !r[4])]){ if(!grp.length) continue;
      if(!(o && o.now) && !(await s1lWhenFree(map))) return;
      const ok = grp.filter(r=>{ const t = s1lTx(r[0]); return t && t.indexOf('ui.s1l-') !== 0; });
      if(!ok.length) continue;
      const id = 's1l:' + ok.map(r=> r[0]).join(','); DIALOGUES[id] = {lines: ok.map(r=> ({who: s1lWho(r[1]), text: s1lTx(r[0])}))};
      const res = await playDialogue(id, {force:true, stage: !!grp[0][4]});
      if(res && !res.interrupted) ok.forEach(r=> setDialogueFlag('s1l:' + r[0], true)); else return; } }
  finally{ s1lRun = false; }
}
function mapLockText(n, chartedText){ return mapIsCharted(n) ? chartedText : UNCHARTED_LOCK; }
function spotAfterKeys(spot){ const a = spotAfterRaw(spot); return (Array.isArray(a) ? a : [a]).filter(Boolean); }
function pl2SpotHidden(sp){ return !!(sp && sp.adminOnly && !(typeof adminModeEnabled !== 'undefined' && adminModeEnabled)); }
function mapTapGate(el, ms){
  if(!el) return true; const now = Date.now();
  if(el._tapUntil && now < el._tapUntil) return false;
  el._tapUntil = now + (ms || 2600); return true;
}
function spreadMapSpots(canvas){
  if(!canvas || decorEditing()) return; const cr = canvas.getBoundingClientRect(); if(!cr.width) return;
  const box = e=>{ const n = e.querySelector('.map-spot-name'), ra = e.getBoundingClientRect()  , rn = n ? n.getBoundingClientRect() : ra;
    return {l: Math.min(ra.left, rn.left), r: Math.max(ra.right, rn.right), t: Math.min(ra.top, rn.top), b: Math.max(ra.bottom, rn.bottom)}; };
  const hit = (a, b, dx)=> a.l + dx < b.r && a.r + dx > b.l && a.t < b.b && a.b > b.t;
  const sp = [...canvas.querySelectorAll('.map-spot:not(.ui6-map-hidden)')].filter(e=> e.offsetParent).map(e=> ({e, r: box(e)})).sort((a, b)=> a.r.l - b.r.l), done = [];
  for(const x of sp){ let dx = 0;
    for(const q of done) if(hit(x.r, q.r, dx)) dx = q.r.r + 2 - x.r.l;
    if(dx && x.r.r + dx > cr.right - 2) dx = 0;
    if(dx){ const pct = dx / cr.width * 100, k = x.e.dataset.lkey, nx = (parseFloat(x.e.style.left) || 0) + pct; x.e.style.left = nx + '%'; x.r.l += dx; x.r.r += dx;
      const ln = k && canvas.querySelector(`.map-spot-links line[data-b="${CSS.escape(k)}"]`); if(ln) ln.setAttribute('x2', nx); }
    done.push(x); }
}
function fix3MapZeroQuiet(mapId){ try{ return mapId === 'm1' && mapsPassed() >= 10; }catch(e){ return false; } }
function visitCuriosity(key, el){
  const c = MAP_CURIOSITIES.find(x=> x.key === key); if(!c) return;
  if(!mapTapGate(el, 2600)) return;
  if(fix3MapZeroQuiet(c.map)){ try{ fxHook('curioBubble', el); }catch(e){} fix3QuietTip(el, c.icon, c.name, 'seen:' + c.dialogue); return; }
  pzCall('wayCurio', c, el);
}
function wanderingMerchantToday(){
  if(!featureUnlocked('shop')) return null;
  const pr = loadConquestProgress();
  const maps = CONQUEST_MAPS.filter(m=> !m.sub && isMapUnlocked(m, pr));
  if(!maps.length) return null;
  const r = seededRng(hashStr('wanderer:' + localDayKey()));
  const map = maps[Math.floor(r()*maps.length)], who = WANDERERS[Math.floor(r()*WANDERERS.length)];
  return Object.assign({mapId: map.id, mapName: map.name, seed: Math.floor(r()*1e9)}, who);
}
function openWandererDeal(w){
  w = w || wanderingMerchantToday(); if(!w) return;
  const st = wandererState(), p = wandererDealPack(), mp = wandererMysteryPack();
  let ov = document.getElementById('npcPromptOverlay');
  if(!ov){ ov = document.createElement('div'); ov.id = 'npcPromptOverlay'; ov.className = 'modal-overlay npc-prompt-overlay'; document.body.appendChild(ov); }
  const close = ()=>{ ov.hidden = true; ov.innerHTML = ''; ov.classList.remove('way-scene'); };
  const rows = [];
  if(p) rows.push({pack:p, cost:wandererDealCost(p), name:`${p.icon} <b>${escapeHtml(p.name)}</b>`, was:packCostHTML(p), sold:!!st.bought, soldText:'Bought today', buy:()=> buyPack(p.id, null, 1, {wanderer:true})});
  if(mp) rows.push({pack:mp, cost:mp.cost, name:wandererMysteryLineHTML(), sold:!mysteryPacksLeft(), soldText:'Sold out', buy:()=> buyPack(mp.id, null, 1)});
  if(!rows.length){ ov.innerHTML = `<div class="npc-prompt" role="dialog" aria-label="${escapeAttr(w.name)}"><div class="npc-face"><span>${w.icon}</span></div><div class="npc-body"><b class="npc-name">${escapeHtml(w.name)}</b><p>Nothing on the barrow for you today, friend. Come find me tomorrow.</p><button type="button" class="btn primary" data-wd-close>Bye</button></div></div>`; ov.hidden = false; ov.querySelector('[data-wd-close]').onclick = close; pzCall('wayBarrow', ov, w); return; }
  const priceOf = c=> [c.gold ? `${mapleLeafIconHTML()} ${c.gold}` : '', c.gems ? `🍂 ${c.gems}` : ''].filter(Boolean).join(' · ');
  const canPay = r=> canAffordPacks(Object.assign({}, r.pack, {cost:r.cost}), 1), live = rows.filter(r=> !r.sold);
  const have = `${mapleLeafIconHTML()} ${myCurrencies.gold||0}${(live.some(r=> r.cost.gems) ? ` · 🍂 ${myCurrencies.gems||0}` : '')}`;
  const speech = !p ? `“${escapeHtml(w.line)}”` : st.bought ? 'Already sold you my best today. Same road tomorrow, maybe.' : `“${escapeHtml(w.line)} One ${escapeHtml(p.name)}, a quarter off. Just the one, mind.”`;
  ov.innerHTML = `<div class="npc-prompt wander-deal" role="dialog" aria-label="${escapeAttr(w.name)}">
    <div class="npc-face"><span>${w.icon}</span></div>
    <div class="npc-body"><b class="npc-name">${escapeHtml(w.name)}</b>
      <p>${speech}</p>
      ${rows.map((r, i)=> `<div class="wd-offer${r.sold ? ' is-sold' : ''}"><span class="wd-pack">${r.name}</span><span class="wd-price">${r.was ? `<s>${r.was}</s> ` : ''}<b>${priceOf(r.cost)}</b></span>
        ${r.sold ? `<button type="button" class="btn" disabled>${r.soldText}</button>` : `<button type="button" class="btn primary" data-wd-buy="${i}" ${canPay(r) ? '' : 'aria-disabled="true"'}>Buy it · ${priceOf(r.cost)}</button>`}</div>`).join('')}
      ${live.length ? `<small class="wd-have">You have ${have}${live.some(canPay) ? '' : ' (not enough)'}</small>` : ''}
      <div class="wd-actions"><button type="button" class="btn ${live.length ? 'ghost' : 'primary'}" data-wd-close>${live.length ? 'Not today' : 'Bye'}</button></div>
    </div></div>`;
  ov.hidden = false;
  ov.querySelectorAll('[data-wd-close]').forEach(b=> b.onclick = close);
  ov.querySelectorAll('[data-wd-buy]').forEach(b=> b.onclick = ()=>{ if(b.getAttribute('aria-disabled') === 'true'){ denyShake(b); return; } close(); requireSignIn('to buy packs', ()=> rows[+b.dataset.wdBuy].buy()); });
  setTimeout(()=>{ try{ (ov.querySelector('[data-wd-buy]') || ov.querySelector('[data-wd-close]')).focus(); }catch(e){} }, 40);
  pzCall('wayBarrow', ov, w);
}
function wandererMysteryPack(){ const mp = getShopPacks().find(x=> x.id === MYSTERY_PACK_ID); return mp && !mp.anytime && (mysteryPacksLeft() || (wandererState().mystery||0)) ? mp : null; }
function isAddedNode(mapId, key){ return ((nodeEdits[mapId]||{}).added||[]).some(n=> n.key===key); }
function cpuBramblePassive(node, cid){ const m = mapOfNode(node); return !!(m && cid && CPU_BRAMBLE_PASSIVE[m.id] === cid); }
function leadersShownFor(node, mapId){
  if(!node || node.virtual || node.kind === 'tutorial') return [];
  const own = Array.isArray(node.leaders) || node.leaderId;
  if(!own && !LEADER_KINDS.includes(baseKind(node.kind || 'skirmish'))) return [];
  try{ const defs = getCardDefs(); return skirmishLeadersOf(node, mapId).filter(id=> defs[id]); }catch(e){ return []; }
}
function mapDayNight(mid){ return MAP_DAYNIGHT[mid] || (mid ? 'cycle' : 'day'); }
function terrainTierFor(map, node){
  if(!map || !node) return 0;
  const k = baseKind(node.kind || 'skirmish');
  if(k === 'tutorial') return 0;
  const fights = map.nodes.filter(n=> !/tutorial|raidboss/.test(n.kind || ''));
  if(map.id === 'm1'){ const i = fights.findIndex(n=> n === node || n.key === node.key); return i < 0 ? 0 : i === fights.length - 1 ? 2 : i >= 2 ? 1 : 0; }
  if(/boss/.test(k)) return fights.length >= 8 ? 3 : 2;
  if(k === 'elite' || k === 'champion') return 2;
  const sk = map.nodes.filter(n=> baseKind(n.kind || 'skirmish') === 'skirmish');
  return sk[0] && (sk[0] === node || sk[0].key === node.key) ? 0 : 1;
}
function terrainFor(mapId, node){
  const map = CONQUEST_MAPS.find(m=> m.id === mapId); if(!map || !node) return null;
  const biome = MAP_BIOME_OF[mapId] || (map.parent && MAP_BIOME_OF[map.parent]); const b = biome && TERRAIN_BIOMES[biome]; if(!b) return null;
  return terrainObj(biome, terrainTierFor(map, node));
}
function fieldGradeName(name, g){ g = Math.round(Number(g) || 1); if(!(g > 1)) return name; return g <= 3 ? TX('ui.tf20-grade-' + g, {name}) : name + ' ' + (['IV', 'V', 'VI'][g - 4] || g); }
function fieldConditionRows(r, defs){
  r = r || {}; const rows = [], add = (key, icon, name, text, tip, short, codex)=>{ const row = {key, icon, name, text, tip, short: short || name}; if(codex) row.codex = codex; rows.push(row); return row; };
  if(volcanoRulesOn(r)){ const o = volcanoOddsOf(r, 2);
    const SH = {lavaTide:'Lava may flood a column', petrify:'A unit may turn to stone', eruption:'Eruptions, then comets'};
    VOLCANO_HAZARDS.forEach(h=>{ if(!(o[h.key] > 0)) return; const w = volcanoChanceWord(r, h.key); add(h.key, h.icon, `${h.name} · ${w}`, `${h.text(r)} Chance each round: ${w}.`, `Chance each round: ${w}`, `${SH[h.key]} (${w})`, h.codex); }); }
  else if(Number(r.eruption) > 0) add('eruption', '🔥', SCORCHED_NAME, scorchedGroundText(), '', TX('ui.fx-scorched-short'), TX('ui.fxx-scorched'));
  const wind = r.wind || ((r.sandstorm || r.glassStorm) ? 'windy' : null);
  const en20W = (Number(r.heavyWind) > 0 || Number(r.crosswind) > 0) ? ' ' + TX('ui.eng20-wind-codex') : '';
  if(r.tunnelWind) add('tunnelWind', '🌬️', TX('ui.b3-tunnel-wind'), TX('ui.b3-tunnel-wind-text'), '', TX('ui.b3-tunnel-wind-short'));
  else if(wind === 'gale') add('gale', '🌪️', 'Gale', WIND_TEXT.gale, '', WIND_SHORT.gale, WIND_CODEX.gale + en20W);
  else if(wind) add('wind', '🌬️', 'Windy', WIND_TEXT.windy, '', WIND_SHORT.windy, WIND_CODEX.windy + en20W);
  const darkCast = r.darkCast ? ' ' + TX('ui.field-dark-cast') : '';
  if(r.dark === 'absolute') add('dark', '⚫', 'Absolute darkness', DARK_LEVEL_TEXT.absolute, '', DARK_LEVEL_TEXT.absolute, DARK_CODEX_TEXT);
  else if(r.dark === 'pitch') add('dark', '🌑', DARK_LEVEL_NAME.pitch, DARK_LEVEL_TEXT.pitch, '', DARK_LEVEL_TEXT.pitch, DARK_CODEX_TEXT);
  else if(r.dark) add('dark', '🌘', DARK_LEVEL_NAME.dark, DARK_LEVEL_TEXT.dark + darkCast, '', DARK_LEVEL_TEXT.dark, DARK_CODEX_TEXT);
  if(r.cloudy) add('cloudy', '☁️', 'Cloudy', CLOUDY_TEXT, '', 'Clouds halve the day bonus');
  if(r.misty){ add('misty', '🌫️', 'Mist', MISTY_TEXT, '', MISTY_SHORT); rows[rows.length - 1].qTip = MISTY_Q_TIP; }
  if(r.phase === 'night') add('night', '🌙', 'Night', 'Night all match: Nocturnal units get their bonus. Night-blind units miss 1 attack in 2.', '', 'Always night');
  if(r.twilight) add('twilight', '🌆', 'Twilight', 'Day, Night, Day, Night, then Twilight. In Twilight, Nocturnal and Diurnal bonuses both apply.', '', 'Day, night, then twilight');
  if(r.permaTide) add('permaTide', '🌊', r.rapids ? 'River Rapids' : 'Perma-tide', r.rapids ? 'Always Flood: the Tide is in all match, and nothing can turn it.' : "Always Flooded. Tide effects can't change it.", '', r.rapids ? 'Always Flood' : 'Always Flooded');
  if(r.swampFever) add('swampFever', '🤢', 'Swamp Fever', TX('ui.fx-swamp-fever', {odds: r.swampFever === true || Number(r.swampFever) === 50 ? '1 in 2' : (Number(r.swampFever)||50) + '%'}), '', 'Units may catch Poison', TX('ui.fxx-swamp-fever'));
  if(r.freezing) add('freezing', '🧊', 'Freezing', 'Every unit arrives frozen (one freeze counter: +1 on its clock). Units that resist cold are spared.', '', 'Units arrive frozen');
  if(r.sandstorm === 'blind') add('sandstorm', '🌪️', TX('ui.c3-fx-sandstorm-blind-name'), TX('ui.c3-fx-sandstorm-blind'), '', TX('ui.c3-fx-sandstorm-blind-short'));
  else if(r.sandstorm) add('sandstorm', '🏜️', 'Sandstorm', 'Attacks at units miss 1 in 4, except from Dry units.', '', 'Attacks miss 1 in 4');
  if(r.highTide && !r.permaTide) add('highTide', '🌊', 'High Tide', 'Periodic High Tides.', '', 'Periodic High Tides');
  if(r.tide && !r.permaTide && !r.highTide){ const f = FIELD2.tide; add('tide', f.icon, f.name, f.text, '', f.short); }
  if(r.tideSpout) add('tideSpout', '⛲', 'Tide-spout', TIDESPOUT_TEXT, '', 'A spout pushes a column back');
  if(r.frostWait || r.frostCount || r.frostbite || (r.frostResist||[]).length){
    const n = Math.max(1, Number(r.frostCount)||1, Number(r.frostWait)||1);
    add('frost', '❄️', 'Frost', `Each round ${n > 1 ? n + ' random units' : 'one random unit'} on each side ${n > 1 ? 'get' : 'gets'} +1 Wait. Units weak to cold also take 1 damage.`, '', `Chills ${n} a side each round`);
    if((r.frostResist||[]).length){ const fr = rows[rows.length - 1]; fr.codex = `Their ${r.frostResist.join(', ')} units never feel it.`; }
    if(r.frostbite) add('frostbite', '🥶', 'Frostbite', `An enemy unit the frost chills gains +${r.frostbite}/+${r.frostbite}.`, '', `Chilled foes gain +${r.frostbite}/+${r.frostbite}`);
  }
  Object.keys(FIELD2).forEach(k=>{ if(k === 'tide' || !r[k]) return; if(k === 'undergrowth' && r.canopy) return; const f = FIELD2[k];
    if(k === 'fogOfWar' && r.fogPeek){ add(k, f.icon, TX('ui.fx-name-fog-peek'), TX('ui.fx-fog-peek'), '', TX('ui.fx-fog-peek-short'), f.codex); return; }
    if(k === 'funkySpores'){ const fn = Math.max(1, Number(r.funkySpores) || 1), fe = Math.max(1, Number(r.funkySporesEvery) || 2); add(k, f.icon, f.name, TX('ui.f3-funky', {n: fn, e: fe}), '', TX('ui.f3-funky-short', {e: fe}), f.codex).grade = fn; return; }
    if(k === 'icefall'){ const io = Number(r.icefall) > 0 ? Number(r.icefall) : 25; add(k, f.icon, f.name, TX('ui.f3-icefall', {n: io}), '', TX('ui.f3-icefall-short', {n: io})); return; }
    if(k === 'slippery'){ const so = slipPctOf(r.slippery); add(k, f.icon, f.name, TX('ui.sliptxt1-text', {n: so}), '', TX('ui.sliptxt1-short', {n: so}), f.codex); return; }
    const f3n = Math.round(Number(r[k + 'Count']) || 1), f3x = f3n > 1 ? ' ×' + f3n : '', f3t = f3n > 1 ? ' ' + TX('ui.f3-count', {n: f3n}) : '';
    if(k === 'thunderstorm' && (Number(r.thunderstorm) > 1 || f3x)){ const tn = Number(r.thunderstorm) > 1 ? Number(r.thunderstorm) : 1; add(k, f.icon, f.name, TX('ui.fx-thunderstorm', {n: tn}) + f3t, '', TX('ui.fx-thunderstorm-short', {n: tn}) + f3x, f.codex).grade = Math.max(tn, f3n); return; }
    if(f3x){ add(k, f.icon, f.name, f.text + f3t, '', f.short + f3x, f.codex).grade = f3n; return; }
    if(TF20_N[k]){ const tn = tf20RowN(k, r[k]); add(k, f.icon, f.name, TX(TF20_N[k][0], {n: tn}), '', TX(TF20_N[k][0] + '-short', {n: tn}), f.codex); return; }
    const n = Number(r[k]), dflt = {crushingDepths:1, hail:1}[k];
    if(dflt && n > 0 && n !== dflt){ add(k, f.icon, f.name, f.text.replace(dflt + ' water damage', n + ' water damage').replace(dflt + ' ice damage', n + ' ice damage'), '', f.short.replace(String(dflt), String(n)), f.codex); return; }
    add(k, f.icon, f.name, f.text, '', f.short, f.codex); });
  if(!r.ashy && r.ashyAfterEruption && volcanoRulesOn(r)) add('ashyAfter', FIELD2.ashy.icon, 'Ashy (after an Eruption)', ASHY_AFTER_TEXT, '', 'An Eruption leaves the ground Ashy', FIELD2.ashy.codex);
  if((r.phase === 'cycle' || r.phase === 'nightFirst') && (Number(r.phaseDay) > 0 || Number(r.phaseNight) > 0)){ const PL = Number(r.phaseLen) || 3, d = Number(r.phaseDay) || PL, n = Number(r.phaseNight) || PL;
    if(d !== n) add('volcanoGlow', '🌋', 'Volcano Glow', VOLCANO_GLOW_TEXT(d, n), '', `Day ${d} rounds, Night ${n}`); }
  if(r.bossSurge) add('bossSurge', '💢', 'Boss surge', `Their boss surges +${r.bossSurge.atk}/+${r.bossSurge.hp} when it's cast.`, '', `Their boss arrives +${r.bossSurge.atk}/+${r.bossSurge.hp}`);
  if(r.enemyOre) add('enemyOre', '⛏️', 'Deep mines', 'Their side digs the Stone and Metal it needs.', '', 'They dig Stone and Metal');
  if(r.boon && boonDefOf(r.boon)){ const row = add('boon', boonDefOf(r.boon).icon, boonName(r.boon), boonShortText(r.boon), '', boonName(r.boon)); row.selfish = r.boon; }
  if(r.bossGimmick && bossGimmickDefOf(r.bossGimmick)){ const id = r.bossGimmick; const row = add(bossGimmickRowKey(id), bossGimmickDefOf(id).icon, TX('ui.c11-' + id + '-name'), TX('ui.c11-' + id), TX('ui.c11-boss-tag'), TX('ui.c11-' + id + '-name')); row.bossGimmick = id; }
  fieldKindRows(r, defs).forEach(row=> rows.push(row));
  rows.forEach(row=>{ const id = r[row.key + 'As'], a = FIELD_AS[id]; if(!a) return; row.as = id; row.icon = a.icon; row.name = a.name; if(a.text) row.text = a.text; });
  rows.forEach(row=>{ if(row.key === 'gale') row.grade = 2; if(row.grade > 1) row.name = fieldGradeName(row.name, row.grade); });
  return rows;
}
function fieldRowQTip(row){ return fieldRowGateTip(row) || (row && row.qTip) || 'Shows what it does once it first happens'; }
function res3FieldNewHTML(key, alias){
  if(!key) return ''; const o = res3FieldNewStore(), now = Date.now();
  if(o[key] == null){
    let before = false; try{ const seen = fieldRowsSeen(); before = seen[alias || key] != null && !(matchState && !matchState.over && seen[alias || key] === fightSerial()); }catch(e){}
    o[key] = before ? 0 : now; try{ localStorage.setItem(RES3_FIELD_NEW_KEY, JSON.stringify(o)); }catch(e){}
    if(before) return '';
  }
  const age = now - (o[key] || 0); if(!(o[key] > 0) || age >= RES3_FIELD_NEW_MS) return '';
  return `<b class="res3-fnew" aria-hidden="true" style="animation-delay:-${Math.max(0, age)}ms">${escapeHtml(TX('results.new'))}</b>`;
}
function noteFieldEvent(ev){
  const m = matchState; if(!m || !ev) return;
  if(matchFieldUnrevealed(m)) return;
  const r = matchFieldRules(m) || {}; let hit = null;
  if(ev.type === 'fieldTick' && ev.field === 'frozen'){ hit = markFieldRow('frost'); }
  else if(ev.type === 'statusFx' && ev.kind === 'frostbite') hit = markFieldRow('frostbite');
  else if(ev.type === 'fieldTick' && (ev.field === 'eruption' || ev.field === 'lavaTide' || ev.field === 'petrify')) hit = markFieldRow(ev.field);
  else if(ev.type === 'fieldTick' && ev.field === 'scorched') hit = markFieldRow('eruption');
  else if(ev.type === 'fieldTick' && (ev.field === 'wildfire' || ev.field === 'wildfireSweep')) hit = markFieldRow('wildfire');
  else if(ev.type === 'wind' && ev.windy) hit = markFieldRow(r.wind === 'gale' ? 'gale' : 'wind');
  else if(ev.type === 'blindMiss' && r.dark) hit = markFieldRow('dark');
  else if(ev.type === 'darkCast' && ev.on) hit = markFieldRow('dark');
  else if(ev.type === 'tide' && (ev.tide === 'high' || ev.to === 'high')) hit = markFieldRow('highTide');
  else if(ev.type === 'fieldTick' && ev.field === 'tideSpout') hit = markFieldRow('tideSpout');
  else if(ev.type === 'fieldTick' && (ev.field === 'swampFever' || ev.field === 'freezing')) hit = markFieldRow(ev.field);
  else if(ev.type === 'evaded' && ev.reason === 'sandstorm') hit = markFieldRow('sandstorm');
  else if(ev.type === 'phase' && (ev.phase === 'twilight' || ev.to === 'twilight')) hit = markFieldRow('twilight');
  else if(ev.type === 'fieldTick' && ['landslide', 'crushingDepths', 'hail', 'glassStorm', 'lavaSpout', 'consternation', 'mirage', 'haunted', 'sporeCloud', 'thunderstorm', 'tangledRoots', 'graspingBriars'  , 'quicksand'  ].includes(ev.field)) hit = markFieldRow(ev.field);
  else if(ev.type === 'fieldTick' && (ev.field === 'funkySpores' || ev.field === 'icefall')) hit = markFieldRow(ev.field);
  else if(ev.type === 'fieldTick' && ['stalactites', 'timberfall', 'mudFlats', 'desertChill', 'gatorChannels', 'highBranches'].includes(ev.field)) hit = markFieldRow(ev.field);
  else if(ev.type === 'fieldTick' && ev.field === 'leylines') hit = markFieldRow('leylines3');
  else if(ev.type === 'lumber' && ev.leylines && r.leylines2) hit = markFieldRow('leylines2');
  else if(ev.type === 'tide' && r.tide) hit = markFieldRow('tide');
  else if((ev.type === 'evaded' && ev.reason === 'slippery') || ev.type === 'slipFizzle') hit = markFieldRow('slippery');
  else if(ev.type === 'fieldTick' && ['sulphurFumes', 'ashRain', 'arrowSlits', 'awash'].includes(ev.field)) hit = markFieldRow(ev.field);
  else if(ev.type === 'fieldTick' && ev.field === 'ashy') hit = markFieldRow('ashyAfter');
  else if(ev.type === 'evaded' && ev.reason === 'ashy') hit = markFieldRow(r.ashy ? 'ashy' : 'ashyAfter');
  else if((ev.type === 'psychic' && ev.dampened) || ev.type === 'dampened') hit = markFieldRow('psychicDampener');
  else if(ev.type === 'quiet') hit = markFieldRow('quietContemplation');
  else if(ev.type === 'lumber' && ev.rule && !ev.fieldKind && r.lumberEvery) hit = markFieldRow('lumberEvery');
  if(hit){ const p = document.getElementById('fieldCondCard'); if(p){ p.classList.add('has-new'); try{ fxHook('fieldReveal', p); }catch(e){} } }
}
function refPartsDeck(parts, base, overlay){
  const out = {};
  (parts || []).forEach(([id, k, level])=>{ const b = base[id]; if(b && isBaseLevelCapped(b) && level > BASE_CARD_LEVEL_CAP) level = BASE_CARD_LEVEL_CAP;
    if(!b || cardBaseLevel(b) >= level || (b.attack == null && b.health == null)){ out[id] = (out[id] || 0) + k; return; }
    const did = id + '@p' + level;
    if(!overlay[did]){ const st = statsAtLevel(b, level), o = Object.assign({}, b, {id: did, derivedFrom: id, attack: st.attack, health: st.health, level, baseLevel: cardBaseLevel(b), locked: false});
      if(b.levelSkills || b.levelBonus || level < 1) o.effects = effectsAtLevel(b, level, b.levelSkills ? null : o.effects);
      overlay[did] = o; }
    out[did] = (out[did] || 0) + k; });
  return out;
}
function bwDataReady(name){ return !BW_DATA_URLS[name] || !!BW_DATA_LOADED[name]; }
function refSetFor(setId, mapId, node, opts){
  const r = referenceDeckFor(mapId, node);
  if(!setId || setId === 'map') return {set: 'map', label: 'Map reference', mapNo: r.mapNo, deck: r.deck, parts: levelMixDeck(r.deck, r.level), level: r.level, leader: null};
  const multi = refMultiOf(setId);
  if(multi){
    let k = null, list = [];
    if(multi.set.byMapId){
      const mm = mapOfNode(node) || CONQUEST_MAPS.find(x=> x.id === mapId) || null, D = multi.set.decks || {}, mo = multi.set.mainOf || {};
      if(mm && D[mm.id]) k = mm.id; else if(mm && mm.parent && D[mm.parent]) k = mm.parent;
      else { const want = refMultiMapNo(mapId, node, r), nums = Object.keys(mo).map(Number).filter(Number.isFinite).sort((a, b)=> a - b); if(!nums.length) return null; const kn = nums.filter(x=> x <= want).pop(); k = mo[kn != null ? kn : nums[0]]; }
      list = D[k] || []; if(!list.length) return null;
    } else {
    const want = refMultiMapNo(mapId, node, r), keys = Object.keys(multi.set.decks || {}).map(Number).filter(Number.isFinite).sort((a, b)=> a - b); if(!keys.length) return null;
    k = keys.filter(x=> x <= want).pop(); list = multi.set.decks[k != null ? k : keys[0]] || []; if(!list.length) return null; k = k != null ? k : keys[0];
    }
    const i = multi.pick != null ? Math.min(list.length, multi.pick) : 1 + Math.floor(((opts && opts.rnd) || Math.random)() * list.length), e = list[i - 1];
    const parts = (e.parts || []).map(p=> [p[0], p[1] | 0, +p[2] || 0]), n = parts.reduce((t, p)=> t + p[1], 0);
    return {set: setId, multi: multi.id, pick: i, of: list.length, label: refMultiLabel(i, list.length, e.name), name: e.name || null, mapNo: r.mapNo, deckMap: k, deck: Object.assign({}, e.counts), parts,
      level: n ? Math.round(parts.reduce((t, p)=> t + p[1] * p[2], 0) / n * 100) / 100 : 0, leader: e.leader || null, bramble: e.bramble || null};
  }
  const set = (REF_DECK_SETS || {})[setId]; if(!set) return null;
  const base = referenceBaseDefs(), copies = refSetCopyLevels(set, r.mapNo, base), by = new Map();
  copies.forEach(c=>{ const L = cardBaseLevel(base[c.id]) + c.bump, k = c.id + '|' + L; by.set(k, (by.get(k) || 0) + 1); });
  const parts = [...by.entries()].map(([k, n])=>{ const i = k.lastIndexOf('|'); return [k.slice(0, i), n, +k.slice(i + 1)]; });
  const gained = copies.reduce((t, c)=> t + c.bump, 0);
  return {set: setId, label: set.label || setId, mapNo: r.mapNo, deck: Object.assign({}, set.counts), parts, level: copies.length ? Math.round(gained / copies.length * 100) / 100 : 0, gained, leader: set.leader || null, bramble: set.bramble || null  };
}
function skirmishCurveSig(mapId, n, games){
  const ref = referenceDeckFor(mapId, n), lc = typeof liveCards !== 'undefined' ? Object.keys(liveCards).length : 0;
  return JSON.stringify([mapId, n.key, n.deck, n.rules || null, n.battleMode || null, n.hqHp, n.characterId || null, n.castle || null, n.castleLevel != null ? n.castleLevel : null,
    n.shieldOverride != null ? n.shieldOverride : null, n.brambleHealth != null ? n.brambleHealth : null  , n.kind || null, n.setup || null, skirmishLeadersOf(n, mapId)  , n.leaderGrant || null, n.cardLevels || null, n.ai || null, n.floor || null, ref.deckMap, ref.level, games, lc]);
}
function edNodeKindChipHTML(){ return ensureGroup("admin").then(()=> edNodeKindChipHTML.apply(this, arguments)); }
function mapPoolScope(mapId){ const sub = mpIsSub(mapId), top = mpTopOf(mapId); return {mapId, top, sub, ent: mpEntry(top)}; }
function loadXp(){ try{ const x = JSON.parse(localStorage.getItem(XP_KEY)||'null'); if(x && typeof x.xp==='number') return Object.assign({milestones:[]}, x); }catch(e){} return {xp:0, milestones:[]}; }
function soonCheckMilestones(){
  if(typeof window === 'undefined') return;
  clearTimeout(milestoneCheckTimer);
  milestoneCheckTimer = setTimeout(()=>{ try{ checkXpMilestones(); }catch(e){} try{ dopaAchvCheck(); }catch(e){}   }, 700);
}
function dopaFree(kind, j){
  if(document.hidden || (window.FX && FX.V && FX.V.dopaState && FX.V.dopaState().open) || rel3MomentOn()) return false;
  if(kind === 'level' && j && document.querySelector('.fxf-lvlh')) j.star = 2;
  const card = document.querySelector('.winloss-card'), up = !!(card && card.getClientRects().length), inMatch = document.body.classList.contains('bw-in-match');
  dopaResultsAt = up ? (dopaResultsAt || performance.now()) : 0;
  const ok = kind === 'rank' ? (up ? performance.now() - dopaResultsAt > 2200 : !inMatch) : (!up && !inMatch);
  const sel = kind === 'claim' ? DOPA_BUSY : DOPA_BUSY + ', ' + DOPA_SOFT + (kind === 'level' ? ', ' + DOPA_AFTER_LEVEL : '');
  const free = ok && ![...document.querySelectorAll(sel)].some(e=> !e.hidden && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden');
  if(kind !== 'level' || !j) return free;
  let packs = 1; try{ packs = packRevealQueue.length; }catch(e){}
  if(!free || (pl1XpPending && Date.now() - pl1XpPending.at < 15000) || packs){ j.freeAt = 0; return false; }
  const now = performance.now(); j.freeAt = j.freeAt || now;
  return j.star !== 1 || now - j.freeAt > 1500;
}
function dopaPump(){
  clearTimeout(dopaQT); if(!dopaQ.length) return;
  const i = dopaQ.findIndex(j=> dopaFree(j.kind, j)); if(i < 0){ dopaQT = setTimeout(dopaPump, 400); return; }
  const j = dopaQ.splice(i, 1)[0]; let p = null; dopaCurJob = j; try{ p = j.play(); }catch(e){}
  const next = ()=>{ if(dopaCurJob === j) dopaCurJob = null; dopaQT = setTimeout(dopaPump, 350); }; Promise.resolve(p).then(next, next);
}
function refreshLevelBadge(){ const el = document.getElementById('playerLevelBadge'); const L = playerLevelInfo(), prev = ui25LastBadge; ui25LastBadge = L;
  if(el){ el.outerHTML = levelBadgeHTML(L); try{ if(prev && (L.level > prev.level || (L.level === prev.level && L.into > prev.into)) && fxLevel() !== 'none' && !reducedMotion()) ui25AnimateBadge(document.getElementById('playerLevelBadge'), prev, L); }catch(e){} }
  try{ res3CheckLevelTrack(); }catch(e){} }
function dailyNoticeProgress(q, x){ return Math.max(0, Math.min(x.goal, ((q.daily||{})[x.counter]||0) - (x.base||0))); }
function rewardRushStars(cx, cy, n){
  const glyphs = ['★', '✦', '✧', '★', '✶'];
  for(let i = 0; i < n; i++){
    const st = document.createElement('span'); st.className = 'rr-star'; st.textContent = glyphs[i % glyphs.length];
    st.style.left = cx + 'px'; st.style.top = cy + 'px'; st.style.fontSize = (12 + Math.random()*16) + 'px';
    if(i % 3 === 0) st.style.color = '#fff7d1';
    document.body.appendChild(st);
    const ang = (i / n) * Math.PI * 2 + Math.random()*0.5, dist = 70 + Math.random()*110;
    const a = st.animate([{transform:'translate(-50%,-50%) scale(.2) rotate(0deg)', opacity:1},
      {transform:`translate(calc(-50% + ${Math.cos(ang)*dist*0.7}px), calc(-50% + ${Math.sin(ang)*dist*0.7}px)) scale(1.2) rotate(${180 + Math.random()*180}deg)`, opacity:1, offset:.55},
      {transform:`translate(calc(-50% + ${Math.cos(ang)*dist}px), calc(-50% + ${Math.sin(ang)*dist + 30}px)) scale(.5) rotate(${360 + Math.random()*180}deg)`, opacity:0}],
      {duration:850 + Math.random()*350, easing:'cubic-bezier(.15,.8,.3,1)', fill:'forwards'});
    a.onfinish = ()=> st.remove();
  }
  const ring = document.createElement('span'); ring.className = 'rr-ring'; ring.style.left = cx + 'px'; ring.style.top = cy + 'px'; document.body.appendChild(ring);
  setTimeout(()=> ring.remove(), 900);
}
function saveErrands(e){ try{ localStorage.setItem(ERRANDS_KEY, JSON.stringify(e)); }catch(_){} }
function acceptErrand(tid){
  const e = loadErrands(), t = ERRAND_TEMPLATES.find(x=> x.id===tid); if(!t || e.active.length >= ERRANDS_MAX || e.active.some(x=> x.tid===tid)) return false;
  e.offers = e.offers.filter(x=> x.tid !== tid);
  e.active.push({id:'er-' + Date.now().toString(36), tid, who:t.who, counter:t.counter, goal:t.goal, base:(loadLifetimeStats()[t.counter]||0), label:t.label, at:Date.now()});
  saveErrands(e); try{ refreshQuestBadge(); }catch(_){} return true;
}
function refreshQuestBadge(){
  const n = claimableQuestCount();
  document.querySelectorAll('#homeQuestsBtn .home-badge').forEach(b=> b.remove());
  if(n>0) document.querySelectorAll('#homeQuestsBtn').forEach(btn=>{ const s = document.createElement('span'); s.className = 'home-badge'; s.textContent = n; btn.appendChild(s); });
}
function loadPvpDecks(){ try{ return JSON.parse(localStorage.getItem(PVP_DECKS_KEY)||'[]') || []; }catch(e){ return []; } }
function recordMyPvpDeck(stdDeck){
  if(!Ghosts) return;
  const mine = rankPoolRating(), tier = Ghosts.tierIndexForRating(mine);
  if(stdDeck){
    const se = {owner: myGhostOwnerId(), name: (myProfile && myProfile.name) || 'You', avatar: loadAvatar(), deck: Object.assign({}, stdDeck), leaders: [], stage: tier, rating: mine, deckLevel: deckPowerLevel(stdDeck, null) || 1, at: Date.now(), source:'player', format:'standard'};
    try{ localStorage.setItem(PVP_STD_DECKS_KEY, JSON.stringify(Ghosts.recordAsyncGhost(loadPvpStdDecks(), se, 200))); }catch(e){}
    livePushGhost('pvp', PVP_STD_STAGE + tier, {deck: se.deck, rating: se.rating, deckLevel: se.deckLevel, format:'standard'});
    return;
  }
  const entry = {owner: myGhostOwnerId(), name: (myProfile && myProfile.name) || 'You', avatar: loadAvatar(), deck: Object.assign({}, myDeckCounts), leaders: deckLeaderIds(), stage: tier, rating: mine, deckLevel: myPvpDeckLevel(), at: Date.now(), source:'player'};
  try{ localStorage.setItem(PVP_DECKS_KEY, JSON.stringify(Ghosts.recordAsyncGhost(loadPvpDecks(), entry, 200))); }catch(e){}
  livePushGhost('pvp', tier, {deck: entry.deck, rating: entry.rating, deckLevel: entry.deckLevel});
}
function loadAsyncMatchState(){
  try{ const raw = localStorage.getItem(ASYNC_MATCH_KEY); return raw ? JSON.parse(raw) : null; }catch(e){ return null; }
}
function resumeAbandonedMatchNow(){
  const snap = loadResumeSnapshot(); if(!snap) return false;
  if(snap.mode === 'coop') return gdResumeRun(snap);
  try{
    standardMatchActive = !!snap.standard; _stdDefsCache = null;
    resumeDerivedDefs(snap);
    const rogueRn = snap.rogue ? snap.rogue.rn | 0 : 0, rogueRng = snap.rogue ? expeditionRng(snap.rogue) : null;
    const engine = makeSimEngine(getCardDefs(), rogueRng || nextMatchRng(), snap.mode === 'raidOffline' ? raidResumeEngineOpts(snap) : {recordEvents:true, battleMode: snap.battleMode || 'open', rules: (snap.arenaRuleset && snap.arenaRuleset.rules) || (snap.rogue && snap.rogue.rules) || (snap.conquestNode && fightRules(snap.conquestNode.mapId, (findConquestNode(snap.conquestNode.mapId, snap.conquestNode.nodeId)||{node:{}}).node)) || undefined});
    storyBeforeFight();
    matchState = Object.assign({engine, sideOf:id=> id===1?'A':'B', over:false, winner:0, log:snap.log||[], resolving:false, active:1, turnDone:{1:false,2:false}, awaitingPass:false, speedMult:1}, snap);
    engine.resumeAt(matchState.players, matchState.mode === 'tutorial' ? 0 : matchState.round);
    if(rogueRng){ rogueRng.round(snap.round || 1, rogueRn); matchState._rogueRng = rogueRng; }
    if(snap.mode === 'raidOffline') raidResumeWire(matchState);
    if(matchState.mode === 'rogue' && matchState.rogue && matchState.rogue.v4) expeditionWatch(matchState);
    delete matchState.savedAt; delete matchState.coin; delete matchState.defsOverlay; if(engine.setCoin) engine.setCoin(snap.coin || ((snap.round || 1) % 2 === 0 ? 1 : 2));
    if(matchState.proFight || matchState.refDeck || (matchState.conquestNode && c13NodeIsAdminTest(matchState.conquestNode.mapId))) matchState.adminTest = true;
    lastBoardSig = {1:null, 2:null}; knownBoardUids = new Set();
    switchTab('play');
    if(matchState.raidFull && (matchState._alliesOpening || matchState._raidAlliesDue)){ const m = matchState, first = !!m._alliesOpening; m._raidAlliesDue = false; raidAlliesTurn(m, null, first); saveResumeSnapshot(); }
    showToast(TX('toast.picking-up-your-unfinished-match-where', {n: matchState.round}));
    return true;
  }catch(e){ console.error('[Bramblewood] resume failed', e); clearResumeSnapshot(); matchState = null; return false; }
}
function renderArenaSubTab(body){
  if(!body) return;
  const title = TX('ui.ar-title');
  if(!arenaDataReady()){
    body.innerHTML = `<div class="ar3-scene map-theme-marena" data-sign="${escapeAttr('🏟️ ' + (window.i18 ? i18(title) : title))}"><i class="ar2-bunting" aria-hidden="true"></i>${arenaStateHTML(arenaLoadTries < 20 ? 'loading' : 'error')}</div>`;
    if(arenaLoadTries++ < 20) setTimeout(()=> renderArenaSubTabIfOpen(), 250);
    else { const rb = document.getElementById('arenaRetryBtn'); if(rb) rb.onclick = ()=>{ arenaLoadTries = 0; renderArenaSubTab(body); }; }
    return;
  }
  arenaLoadTries = 0;
  try{ renderArenaSubTabInner(body, title); }
  catch(e){
    try{ console.error('[Bramblewood] the Arena failed to draw:', e); }catch(_){}
    body.innerHTML = `<div class="ar3-scene map-theme-marena" data-sign="${escapeAttr('🏟️ ' + (window.i18 ? i18(title) : title))}"><i class="ar2-bunting" aria-hidden="true"></i>${arenaStateHTML('error')}</div>`;
    const rb = document.getElementById('arenaRetryBtn'); if(rb) rb.onclick = ()=> renderArenaSubTab(body);
  }
}
function ambushFoe(){ const f = (typeof loadFactionChoice === 'function') ? loadFactionChoice() : 'otters'; return f === 'hummingbirds' ? 'otters' : 'hummingbirds'; }
function ambushDeckSize(){ return {min: 16, target: 18, max: 20}; }
function saveHiddenState(s){ try{ localStorage.setItem(HIDDEN_KEY, JSON.stringify(s)); }catch(e){} }
function ambushTheftRoll(){ const cap = ambushTheftCap(), lo = Math.min(10, cap); return lo + Math.floor(Math.random() * (cap - lo + 1)); }
function generatedMapDecor(map, positions){
  const biome = MAP_BIOMES[MAP_BIOME_OF[map.id]] || MAP_BIOMES.forest;
  const rnd = seededRng(hashStr('decor:'+map.id));
  const idx = {}; map.nodes.forEach((n,i)=> idx[n.key]=i);
  const segs = [];
  map.nodes.forEach((n,i)=> (n.requires||[]).forEach(k=>{ const j = idx[k]; if(j!=null && map.nodes[j].kind!=='tutorial') segs.push([positions[j], positions[i]]); }));
  const taken = (MAP_DECOR[map.id]||[]).map(d=> ({x:d.x, y:d.y, r:d.type==='pond' ? Math.max(d.w,d.h)/2+3 : 4}));
  const clear = (x,y,r)=> positions.every(p=> Math.hypot(p.x-x, (p.y-y)*0.8) > 8+r) && segs.every(([a,b])=> distToSeg(x,y,a.x,a.y,b.x,b.y) > 3.2+r*0.4) && taken.every(t=> Math.hypot(t.x-x, t.y-y) > t.r + r);
  const out = [];
  const place = (count, r, make)=>{ let tries = 0; while(count>0 && tries<400){ tries++; const x = 3+rnd()*94, y = 6+rnd()*88; if(!clear(x,y,r)) continue; taken.push({x,y,r}); out.push(make(x,y)); count--; } };
  place(9, 4, (x,y)=> ({cls:'map-tree', emoji: biome.trees[Math.floor(rnd()*biome.trees.length)], x, y, size: 22+Math.floor(rnd()*14)}));
  place(30, 2, (x,y)=> ({cls:'map-small', emoji: biome.small[Math.floor(rnd()*biome.small.length)], x, y, size: 11+Math.floor(rnd()*7), rot: Math.round(rnd()*20-10)}));
  return out;
}
function findCrystalPixels(url, cb){
  if(crystalSpots[url]){ cb(crystalSpots[url]); return; }
  const img = new Image(); img.onload = ()=>{ try{
    const w = img.naturalWidth, h = img.naturalHeight, c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d', {willReadFrequently:true}); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, w, h).data, out = [];
    for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){ const i = (y*w + x)*4, r = d[i], gg = d[i+1], b = d[i+2];
      const purple = b > 150 && r > 110 && gg < 150 && b - gg > 60, cyan = b > 170 && gg > 150 && r < 140, pale = r > 200 && gg > 200 && b > 225;
      if(purple || cyan || pale) out.push([x, y]); }
    crystalSpots[url] = {w, h, pts: out}; cb(crystalSpots[url]);
  }catch(e){ cb(null); } }; img.src = url;
}
function uiFlag(k){ try{ const f = JSON.parse(localStorage.getItem(UI_FLAGS_KEY) || '{}'); if(f[k] != null) return !!f[k]; }catch(e){} return !!UI_FLAG_DEFAULTS[k]; }
function faction2TrackLineHTML(mapId, node){
  if(!node || node.kind === 'tutorial' || node.virtual || !factionMilestone(node)) return '';
  let nx = null; try{ nx = faction2TrackNext(); }catch(e){} const d = nx && getCardDefs()[nx.id]; if(!d) return '';
  const where = typeof nx.step === 'number' ? TX('ui.pg-map-n', {n: nx.step}) : TX('tutorial.tutorial'), tip = TX('ui.fx2-track') + '|' + TX('ui.fx2-track-tip');
  return `<div class="cnp-drops fx2-track"><span class="cnp-drops-l" tabindex="0" data-zoom-tip="${escapeAttr(tip)}">🧭 ${escapeHtml(TX('ui.fx2-track'))}</span> <span class="cnp-drop" role="img" aria-label="${escapeAttr(d.name + (nx.copies > 1 ? ' ×' + nx.copies : '') + ', ' + where)}"><span class="cnp-drop-tile" data-zoom="${escapeAttr(nx.id)}" tabindex="0" aria-hidden="true">${cardChipHTML(d, {noDefid:true})}</span><span aria-hidden="true">${nx.copies > 1 ? '×' + nx.copies + ' ' : ''}· ${escapeHtml(where)}</span></span></div>`;
}
function skirmRankLabel(r){ return r == null ? '' : (r >= 5 ? '5+' : String(r)); }
function skirmRefRating(parts){ const defs = getCardDefs(); return (parts || []).reduce((t, p)=>{ const d = defs[String(p[0]).split('~')[0]]; return t + (d ? (p[1] | 0) * ratingWeightOf(d) * ratingLevelFactor(+p[2] || 0) : 0); }, 0); }
function proNodeOf(mapId, e, ent){
  const ck = mapId + ':' + e.id; let n = e.skirm ? null : PRO_NODE_CACHE.get(ck); if(n) return n;
  const f = (ent && ent.field) || {}, rules = Object.assign({}, f.rules || {}), ai = CPU_AI_KEYS[((PRO_SKIRMISHES.rule || {}).ai != null ? PRO_SKIRMISHES.rule.ai : 1)] || 'smart';
  let lv = e.level != null ? e.level : 1; { const late = proLateSideLevel(mapId); if(late != null && late > lv) lv = late; }
  const pend = e.skirm && skirmPending && skirmPending.key === e.id ? skirmPending.pick
    : (e.skirm && skirmDraw && skirmDraw.key === e.id ? skirmDraw.enemy : null);
  n = {key: e.id, kind: 'skirmish', name: e.name || e.id, icon: e.weak ? '🌱' : '🏆', pro: true, skirm: !!e.skirm, weak: !!e.weak  , deck: Object.assign({}, pend ? pend.deck : (e.deck || {})), enemyLevel: lv,
    leaders: (e.leaders || []).slice(), ai, rules, requires: [], flavor: ''};
  if((e.leaders || [])[0]) n.showcase = e.leaders[0];
  if(e.skirm){ const sc = skirmMapShowcase(mapId); if(sc) n.mapShowcase = sc; }
  NODE_MAP_HINT.set(n, mapId);
  if(f.terrain) rules.terrain = terrainObj(f.terrain.biome, f.terrain.tier) || false;
  else { try{ if(fightRules(mapId, n).terrain) rules.terrain = false; }catch(err){} }
  if(!e.skirm) PRO_NODE_CACHE.set(ck, n); return n;
}
function setXrefVs(entId, proId){ let o = {}; try{ o = JSON.parse(localStorage.getItem(XREF_VS_KEY) || '{}') || {}; }catch(e){} o[entId] = proId; try{ localStorage.setItem(XREF_VS_KEY, JSON.stringify(o)); }catch(e){} }
function refPlayToggleHTML(){ return ensureGroup("admin").then(()=> refPlayToggleHTML.apply(this, arguments)); }
function proDeepLinkKey(hash){ const m = /(?:^#|&)pro=([^&]+)/.exec(hash == null ? ((typeof location !== 'undefined' && location.hash) || '') : hash); try{ return m ? decodeURIComponent(m[1]) : null; }catch(e){ return null; } }
function mapEditList(map){
  const e = nodeEdits[map.id] || {}, out = [];
  const nodeName = k=> { const n = map.nodes.find(x=> x.key===k); return n ? `${n.icon||''} ${n.name}`.trim() : k; };
  (e.added||[]).forEach(n=> out.push({type:'added', key:n.key, label:`${n.icon||''} ${n.name}`.trim(), detail:'Added skirmish'}));
  Object.keys(e.patches||{}).filter(k=> !isAddedNode(map.id, k)).forEach(k=> out.push({type:'patch', key:k, label:nodeName(k), detail:'Changed: ' + Object.keys(e.patches[k]).map(f=> SE_FIELD_LABEL[f]||f).join(', ')}));
  if(mapLayoutOverrides[map.id]) out.push({type:'layout', key:'', label:'📐 Layout', detail:'Skirmishes moved by hand'});
  return out;
}
function wireMapLayoutEditor(map, body){
  const rerender = ()=> renderConquestSubTab(body);
  const on = (id, fn)=>{ const el = document.getElementById(id); if(el) el.addEventListener('click', fn); };
  on('mlNewSkirmish', ()=> addSkirmishToMap(map.id));
  on('mlMapCards', ()=> openMapCardsEditor(map.id));
  on('mlPacks', ()=>{ if(typeof ui29OpenPackEditor === 'function') ui29OpenPackEditor(ui29KeyForMap(map.id)); });
  on('mlClearMap', ()=>{ adminCompleteNodes(map.id, map.nodes.filter(n=> n.kind!=='tutorial').map(n=> n.key), {allRewards:true}); rerender(); });
  on('mlUnclearMap', ()=>{ adminUnclearMap(map.id); rerender(); });
  on('mlEdits', ()=> openMapEditsList(map.id));
  on('mlPlayers', ()=> openAdminUserList());
  on('mlLinks', ()=>{ conquestLinkEdit = true; conquestLinkFrom = null; rerender(); });
  on('mlLinksDone', ()=>{ conquestLinkEdit = false; conquestLinkFrom = null; rerender(); });
  if(conquestLinkEdit){
    const cv = document.getElementById('conquestCanvas');
    if(cv && !cv.dataset.linkWired){ cv.dataset.linkWired = '1';
      cv.classList.add('link-editing');
      if(conquestLinkFrom){ const f = cv.querySelector(`[data-lkey="${conquestLinkFrom}"]`); if(f) f.classList.add('link-from'); }
      cv.addEventListener('click', async ev=>{
        if(!conquestLinkEdit) return;
        const t = ev.target.closest('[data-lkey]'); if(!t) return;
        ev.stopPropagation(); ev.preventDefault();
        const key = t.getAttribute('data-lkey');
        if(t.classList.contains('is-ambush')) return;
        if(key.startsWith('~')){
          if(!conquestLinkFrom || conquestLinkFrom.startsWith('~')){ showToast('Click a skirmish first, then the map tile it should reveal.', 'warn'); return; }
          const from = conquestLinkFrom; conquestLinkFrom = null;
          await setDecorGate(map, key, from); rerender(); return;
        }
        if(!conquestLinkFrom || conquestLinkFrom === key){ conquestLinkFrom = conquestLinkFrom === key ? null : key; cv.querySelectorAll('.link-from').forEach(x=> x.classList.remove('link-from')); if(conquestLinkFrom) t.classList.add('link-from'); return; }
        const from = conquestLinkFrom; conquestLinkFrom = null;
        await toggleNodeLink(map, from, key); rerender();
      }, true);
    }
  }
  on('mlEdit', ()=>{
    conquestLayoutEdit = true;
    mapLayoutSnapshotMap = map.id;
    mapLayoutSnapshot = mapLayoutOverrides[map.id] ? JSON.parse(JSON.stringify(mapLayoutOverrides[map.id])) : null;
    rerender();
  });
  if(!conquestLayoutEdit) return;
  const exit = ()=>{ conquestLayoutEdit = false; mapLayoutSnapshot = null; mapLayoutSnapshotMap = null; rerender(); };
  on('mlCancel', ()=>{ abandonMapLayoutEdit(); rerender(); });
  on('mlReset', ()=>{ delete mapLayoutOverrides[map.id]; rerender(); });
  on('mlSave', async ()=>{
    const published = await publishMapLayout(map.id);
    showToast(published ? `☁️ ${map.name} layout published — live for every player.` : `📐 ${map.name} layout saved in this browser.`, 'ok');
    exit();
  });
  document.querySelectorAll('[data-mlgrid]').forEach(b=> b.addEventListener('click', ()=>{ mapLayoutGrid = +b.getAttribute('data-mlgrid'); rerender(); }));
  const canvas = document.getElementById('conquestCanvas');
  if(!canvas) return;
  const snap = v=> mapLayoutGrid ? Math.round(v/mapLayoutGrid)*mapLayoutGrid : Math.round(v*10)/10;
  const clamp = v=> Math.max(3, Math.min(97, v));
  const ensureLayout = ()=>{
    if(mapLayoutOverrides[map.id]) return mapLayoutOverrides[map.id];
    const pos = mapNodePositions(map), lay = JSON.parse(JSON.stringify(mapLayoutFileOf(map.id) || {}));
    map.nodes.forEach((n,i)=>{ if(n.ambush || lay[n.key]) return;   lay[n.key] = {x:+pos[i].x.toFixed(1), y:+pos[i].y.toFixed(1)}; });
    return (mapLayoutOverrides[map.id] = lay);
  };
  const place = (el, key, x, y)=>{
    x = clamp(snap(x)); y = clamp(snap(y));
    { const L = ensureLayout(); L[key] = Object.assign({}, L[key], {x, y}); }
    el.style.left = x+'%'; el.style.top = y+'%';
    { const am = canvas.querySelector('.map-node.is-ambush'); if(am){ const sp = ambushRoadSpot(map, mapNodePositionsRaw(map)); if(sp){ am.style.left = sp.x + '%'; am.style.top = sp.y + '%'; } } }
    canvas.querySelectorAll(`line[data-a="${key}"]`).forEach(l=>{ l.setAttribute('x1', x); l.setAttribute('y1', y); });
    canvas.querySelectorAll(`line[data-b="${key}"]`).forEach(l=>{ l.setAttribute('x2', x); l.setAttribute('y2', y); });
    canvas.querySelectorAll(`path[data-a="${key}"], path[data-b="${key}"]`).forEach(pa=>{ const m = (pa.getAttribute('d') || '').match(/M\s*([-\d.]+)\s+([-\d.]+)\s*Q\s*([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)/); if(!m) return;
      const a = pa.dataset.a === key ? [x, y] : [m[1], m[2]], b = pa.dataset.b === key ? [x, y] : [m[5], m[6]];
      pa.setAttribute('d', `M ${a[0]} ${a[1]} Q ${m[3]} ${m[4]} ${b[0]} ${b[1]}`); });
  };
  canvas.querySelectorAll('[data-lkey]').forEach(el=>{
    const key = el.getAttribute('data-lkey');
    if(el.classList.contains('is-ambush')){ el.title = TX('ui.rv2-ambush-fixed'); return; }
    el.setAttribute('tabindex', '0');
    el.removeAttribute('aria-hidden');
    el.title = 'Drag to move';
    el.addEventListener('pointerdown', ev=>{
      ev.preventDefault();
      el.focus({preventScroll:true});
      el.setPointerCapture(ev.pointerId);
      el.classList.add('ml-dragging');
      const move = e=>{
        const r = canvas.getBoundingClientRect();
        place(el, key, (e.clientX - r.left)/r.width*100, (e.clientY - r.top)/r.height*100);
      };
      const up = ()=>{ el.classList.remove('ml-dragging'); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
    });
    el.addEventListener('keydown', ev=>{
      const d = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1]}[ev.key];
      if(!d) return;
      ev.preventDefault();
      const step = mapLayoutGrid || (ev.shiftKey ? 2 : 0.5);
      const cur = ensureLayout()[key];
      place(el, key, cur.x + d[0]*step, cur.y + d[1]*step);
    });
  });
}
function mapPawnNow(mapId){
  const w = mapPawnWalk; if(!w || w.mapId !== mapId) return null;
  const now = performance.now();
  for(const L of w.legs){ const p = (now - L.t0) / (L.dur*1000); if(p < 1){ if(p < 0) return {x:L.from.x, y:L.from.y, leg:L, p:0}; return {x:L.from.x + (L.to.x - L.from.x)*p, y:L.from.y + (L.to.y - L.from.y)*p, leg:L, p}; } }
  return null;
}
function mapPawnGraph(map, positions){
  const idx = {}; map.nodes.forEach((n, i)=> idx[n.key] = i);
  const adj = {}; const add = (a, b, pts)=> (adj[a] = adj[a] || []).push({to:b, pts});
  map.nodes.forEach((n, i)=>{
    const reqs = Array.isArray(n.requires) ? n.requires : (i > 0 ? [map.nodes[i-1].key] : []);
    reqs.forEach(rk=>{ const j = idx[rk]; if(j === undefined || !positions[i] || !positions[j]) return;
      const A = positions[j], B = positions[i], dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1;
      const blocked = positions.some((P, k)=>{ if(k===i || k===j || !P) return false; const t = ((P.x-A.x)*dx + (P.y-A.y)*dy) / (L*L); if(t < 0.08 || t > 0.92) return false; return Math.abs((P.x-A.x)*dy - (P.y-A.y)*dx) / L < 4.5; });
      let pts = [A, B];
      if(blocked){ const nx = -dy / L, ny = dx / L, bow = Math.min(18, 6 + L*0.18), cx = (A.x+B.x)/2 + nx*bow*(ny > 0 ? -1 : 1), cy = (A.y+B.y)/2 + ny*bow*(ny > 0 ? -1 : 1);
        const q = t=> ({x:(1-t)*(1-t)*A.x + 2*t*(1-t)*cx + t*t*B.x, y:(1-t)*(1-t)*A.y + 2*t*(1-t)*cy + t*t*B.y}); pts = [A, q(.25), q(.5), q(.75), B]; }
      add(rk, n.key, pts); add(n.key, rk, pts.slice().reverse()); });
  });
  return adj;
}
function openConquestWorld(body){
  abandonMapLayoutEdit();
  const go = ()=>{ conquestWorldView = true; conquestSelectedNodeKey = null; renderConquestSubTab(body || document.getElementById('playSubBody'));
    const w = document.getElementById('conquestMain'); if(w && w.animate && !reducedMotion()) w.animate([{transform:'scale(1.35)', opacity:0, filter:'blur(6px)'}, {transform:'none', opacity:1, filter:'blur(0px)'}], {duration:380, easing:'cubic-bezier(.2,.8,.3,1)'}); };
  const mainEl = document.getElementById('conquestMain');
  if(conquestWorldView || !mainEl || !mainEl.animate || reducedMotion()){ go(); return; }
  mainEl.animate([{transform:'none', opacity:1, filter:'blur(0px)'}, {transform:'scale(.6)', opacity:0, filter:'blur(8px)'}], {duration:280, easing:'ease-in', fill:'forwards'});
  setTimeout(go, 270);
}
function compassDiamondSVG(mapId, locked){
  const g = 'cd-' + mapId;
  return `<svg class="compass-diamond" viewBox="0 0 100 100" aria-hidden="true">
    <defs><radialGradient id="${g}" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="var(--mt-a)"/><stop offset=".55" stop-color="var(--mt-b)"/><stop offset="1" stop-color="var(--mt-c)"/></radialGradient></defs>
    <polygon points="50,3 97,50 50,97 3,50" fill="${locked ? '#55585c' : `url(#${g})`}" stroke="#e9c46a" stroke-width="3.5"/>
    <polygon points="50,11 89,50 50,89 11,50" fill="none" stroke="rgba(255,240,200,.45)" stroke-width="1.2"/>
    <polygon points="50,16 56,44 84,50 56,56 50,84 44,56 16,50 44,44" fill="rgba(255,240,200,.16)" stroke="rgba(255,240,200,.55)" stroke-width="1"/>
    <circle cx="50" cy="50" r="19" fill="rgba(10,14,18,.55)" stroke="rgba(255,240,200,.6)" stroke-width="1.2"/>
    <text x="50" y="9.5" text-anchor="middle" font-size="7" font-weight="700" fill="#2b1d08">N</text>
  </svg>`;
}
function dungeonKeyCapNext(){ const cap = dungeonKeyCap(); return DUNGEON_KEY_CAP_STEPS.find(x=> x.cap === cap + 1) || null; }
function dungeonNoKeysText(){ return TX('ui.dungeon-no-keys', {h: Math.max(1, Math.round(dungeonNextTicketMs() / 3600000)), cap: dungeonKeyCap()}); }
function dailyDungeonsOpen(){ try{ return !!(dungeonsAdminView() || unlockedDailyDungeons().length); }catch(e){ return false; } }
function dungeonsTabOpen(){ try{ return dungeonsAdminView() || gdPlayerOpen(); }catch(e){ return false; } }
function pl2ArenaTabsHTML(){
  let open = false; try{ open = gdPlayerOpen(); }catch(e){}
  const pane = sw2ArenaPane(), on = pane === 'coop', b = (k, ico, label, sel)=> `<button type="button" class="tab-btn ${sel ? 'active' : ''}" role="tab" aria-selected="${sel}" data-pl2-arena="${k}"><span class="tab-emoji" aria-hidden="true">${ico}</span> ${escapeHtml(label)}</button>`;
  return `<div class="pl2-arena-tabs" role="tablist">${b('modes', '🏅', TX('ui.sw2-ranked'), pane === 'modes')}${b('casual', '👥', TX('ui.sw2-casual'), pane === 'casual')}</div>`;
}
function dungeonKeyBtnHTML(id){
  if(!dailyDungeonsOpen()) return '';
  const k = dungeonKeyBadge(dungeonTicketsLeft());
  return `<button class="home-nav-btn dungeon-key-btn ${typeof playSubTab !== 'undefined' && playSubTab === 'dungeons' && currentTab === 'play' ? 'is-here' : ''}${k.empty ? ' is-empty' : ''}" id="${id}" type="button" title="${escapeAttr(k.tip)}" aria-label="${escapeAttr(k.tip)}"><span class="tab-emoji">🗝️</span><span class="dk-n" aria-hidden="true">${k.text}</span></button>`;
}
function gdFillerDeck(seed, seat){
  try{
    if(!Ghosts || !Ghosts.generateGhostDeck) return null;
    const all = gdDefs(), defs = {}; Object.keys(all).forEach(id=>{ const d = all[id]; if(d && !d.token && !d.test && !CoopM.unsupportedCard(d) && !CoopM.noSlotCard(d)) defs[id] = d; });
    return Ghosts.generateGhostDeck(defs, 1  , ((seed >>> 0) + 7919 * (seat + 1)) >>> 0);
  }catch(e){ return null; }
}
function gdDeckOk(){ try{ return deckSizeOkOrWarn(); }catch(e){ return true; } }
function gdLocalCodes(){ try{ const o = JSON.parse(localStorage.getItem(GD_LOCAL_CODES_KEY) || '{}'), now = Date.now(); Object.keys(o).forEach(k=>{ if(!(o[k] > now)) delete o[k]; }); return o; }catch(e){ return {}; } }
function gdOnEvent(kind, d){
  const S = GD.s; if(!S) return;
  if(kind === 'roster'){ if(d && d.typeId && CoopM.DUNGEONS[d.typeId]) GD.typeId = d.typeId;   if(GD.phase === 'connecting'){ GD.phase = 'lobby'; clearTimeout(GD.joinTimer); GD.priv = null; gdPrivateClose(); } if(GD.phase === 'lobby') gdRender(); else gdRenderCoopBar(); return; }
  if(kind === 'full'){ showToast(TX('ui.ar3-full'), 'warn'); gdClose(true); return; }
  if((kind === 'floor' && !d.T) || (kind === 'caughtUp' && d.refused)) return gdDefsDiffer();
  if(kind === 'start'){ if(S.defsOk === false) return; GD.startSeed = d.seed >>> 0; gdFillCpuSeats(d);
    gdPayEnergy(GD.startSeed);
    if(GD.kind === 'live' && S.isHost && GD.roomId) try{ sbClient.from('coop_rooms').update({status: 'playing', updated_at: new Date().toISOString()}).eq('id', GD.roomId).then(()=>{}, ()=>{}); }catch(e){}
    return; }
  if(kind === 'floor'){ GD.floorEnd = null; gdStartFloorMatch(d.T); return; }
  if(kind === 'caughtUp'){ try{ gdFillCpuSeats(S.startMsg); }catch(e){} if(GD.kind !== 'solo' && S.startMsg && !d.ended){ GD.startSeed = S.startMsg.seed >>> 0; if(!GD.energyPaid) gdPayEnergy(GD.startSeed); }   if(d.T && !d.T.over){ GD.floorEnd = null; gdStartFloorMatch(d.T); } else if(d.ended){ gdRunEnded(d.ended); gdShow(); } return; }
  if((kind === 'act' || kind === 'round') && GD.kind === 'solo') setTimeout(()=>{ if(matchState && matchState.coop && GD.s === S) saveResumeSnapshot(); }, 0);
  if(kind === 'act' || kind === 'pending' || kind === 'part'){ gdRenderCoopBar(); return; }
  if(kind === 'reject'){ const by = d.by != null && d.by !== S.mySeat() ? gdSeatName(d.by) : null;
    showToast(d.why === 'taken' || d.why === 'cell' ? (by ? TX('ui.coop2-taken', {name: by}) : TX('ui.coop2-taken-anon')) : TX('ui.coop2-refused'), 'warn');
    const m = matchState; if(m && m.coop){ delete m.coop.origins[d.act && d.act.uid]; lastBoardSig = {1: null, 2: null}; fightSafe(renderHand, 'renderHand'); fightSafe(renderBoard, 'renderBoard'); fightSafe(updateControlsDisabled); } gdRenderCoopBar(); return; }
  if(kind === 'desync'){ try{ console.warn('[coop] out of step', d); }catch(e){} window.__bwCoopDesyncs = (window.__bwCoopDesyncs || 0) + 1; return; }
  if(kind === 'floorEnd'){ GD.floorEnd = Object.assign({}, d, {pay: gdPayFloor(d)}); GD.phase = 'floorEnd'; setTimeout(()=>{ if(GD.s && (GD.phase === 'floorEnd' || GD.phase === 'end')){ if(GD.phase === 'floorEnd') gdShow(); gdRewardsShow(); } }, 900); return; }
  if(kind === 'end'){ gdRunEnded(d.how); setTimeout(()=>{ if(GD.s) gdShow(); }, 900); return; }
  if(kind === 'hostChanged'){ if(d.hostId === S.me.peerId && GD.kind === 'live' && GD.roomId && GD.server4p) try{ sbClient.rpc('promote_coop_host', {p_room: GD.roomId}).then(()=>{}, ()=>{}); }catch(e){}
    showToast(d.hostId === S.me.peerId ? TX('ui.ar3-you-host') : TX('ui.ar3-host-now', {name: gdNameOfPeer(d.hostId)}), 'ok'); gdRender(); gdRenderCoopBar(); return; }
  if(kind === 'hostLost'){ gdRenderCoopBar(); return; }
}
function dungeon2Travel(m){
  const bf = document.getElementById('battlefieldEl'); if(!bf || gdType(m.coop.T.typeId).transit !== 'lanterns' || reducedMotion() || fxLevel() === 'none') return;
  bf.querySelectorAll(':scope > .dg2-travel').forEach(e=> e.remove());
  const el = document.createElement('div'); el.className = 'dg2-travel'; el.setAttribute('aria-hidden', 'true');
  const n = Math.ceil((bf.clientHeight + 480) / 120);
  const seams = fxLevel() !== 'low';
  el.innerHTML = Array.from({length: n}, (_, i)=> (seams ? `<i class="dg2-seam" style="top:${i * 120 - 480}px"></i>` : '') + (i % 2 ? '' : ['left', 'right'].map(k=> `<b class="dg2-lamp" style="${k}:6px; top:${i * 120 - 420}px">🏮</b>`).join(''))).join('');
  bf.prepend(el); setTimeout(()=> el.remove(), DUNGEON1_BANNER_MS + 100);
}
function gdHeadHTML(title, sub){
  return `<header class="gd-head"><div class="gd-title"><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</div>
    <button type="button" class="btn small gd-leave ${GD.leaveArm > Date.now() ? 'is-armed' : ''}" data-gd-act="leave">${escapeHtml(GD.leaveArm > Date.now() ? TX('ui.ar3-leave-sure') : TX('ui.ar3-leave'))}</button></header>`;
}
function gdConnectingHTML(){ return gdHeadHTML(`👥 ${escapeHtml(gdThemedName(GD.typeId))}`, escapeHtml(TX('ui.ar3-room-title', {code: GD.code}))) + `<p class="gd-wait">${escapeHtml(TX('ui.ar3-connecting'))}</p>`; }
function dungeon1PayLineHTML(p){ const r = p && p.run; if(!r) return ''; return `<p class="gd-note dg1-pay-line">${escapeHtml(TX('ui.dungeon1-run-pay', {won: r.won, n: r.total, pct: Math.round(r.factor * 1000) / 10}))}</p>`; }
function gdWireOverlay(ov){
  ov.addEventListener('click', e=>{
    const S = GD.s; if(!S) return;
    const t = e.target, act = t.closest('[data-gd-act]');
    if(!act) return;
    const a = act.dataset.gdAct, seat = S.mySeat();
    if(a === 'leave'){ if(GD.leaveArm > Date.now() || GD.phase === 'end'){ gdClose(); } else { GD.leaveArm = Date.now() + 3000; gdRender(); setTimeout(()=>{ if(GD.s) gdRender(); }, 3100); } return; }
    if(a === 'close') return gdClose();
    if(a === 'copy'){ bwCopy(GD.code, TX('ui.ar3-copied')); return; }
    if(a === 'invite') return gdInvite(act.dataset.id, act.dataset.name);
    if(a === 'ready'){ const mine = seat != null && S.room.seats[seat]; if(!(mine && mine.ready) && (!gdDeckOk() || !gdEnergyOk())) return; return S.setReady(!(mine && mine.ready), publicDeck(myDeckCounts), matchLeaderId()); }
    if(a === 'start'){ if(!S.canStart()){ showToast(TX('ui.ar3-need-ready'), 'warn'); return; } if(!gdDeckOk() || !gdEnergyOk()) return; if(S.room.seats[0]){ S.room.seats[0].deck = publicDeck(myDeckCounts); S.room.seats[0].leader = matchLeaderId(); } return S.start(); }
    if(a === 'next') return S.nextFloor();
    if(a === 'switch'){ const t = act.dataset.type; if(!t || t === GD.typeId) return;
      if(!S.isHost || !S.setType(t)){ showToast(TX('ui.ar3-waiting-host'), 'warn'); return; } GD.typeId = t; try{ SoundKit.woodKnock(); }catch(err){} return gdRender(); }
  });
}
function worldDungeonStopsHTML(maps, pts, narrow, progress, firstLocked){
  const admin = typeof adminModeEnabled !== 'undefined' && adminModeEnabled;
  return DAILY_DUNGEONS.filter(dd=> dd.mapId).map(dd=>{
    const map = CONQUEST_MAPS.find(m=> m.id === dd.mapId); if(!map) return '';
    const open = !map.preview && isMapUnlocked(map, progress);
    if(!open && !admin) return '';
    const i = maps.findIndex(m=> m.id === map.parent); if(i < 0) return '';
    const p = pts[i], wx = p.x <= 50 ? Math.min(88, p.x + 48) : Math.max(12, p.x - 48), x = narrow ? (p.x < 50 ? 86 : 14) : wx, y = p.y + (narrow ? -60 : -Math.round(Math.max(0, 48 - Math.abs(wx - p.x)) * 2.5));
    const f = dungeonFloorProgress(map, progress), here = map.id === conquestSelectedMap, go = open || admin;
    const note = open ? ` · floor ${Math.min(f.total, f.done + 1)}/${f.total}` : map.preview ? ' · 🛠️ admin preview' : ' · 🛠️ locked for players';
    return `<svg class="world-branch" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style="top:${Math.min(p.y, y)}px; height:${Math.max(2, Math.abs(p.y - y))}px"><line x1="${p.x}" y1="${p.y <= y ? 0 : 100}" x2="${x}" y2="${p.y <= y ? 100 : 0}"/></svg>
      <div class="world-stop is-side is-dungeon map-theme-${map.id} ${open ? '' : 'is-locked is-admin-mark'} ${here ? 'is-here' : ''}" style="left:${x}%; top:${y}px">
        <button type="button" class="world-diamond" ${go ? `data-world-map="${map.id}"` : 'disabled'} title="${escapeAttr(map.name + ' (' + TX('ui.ui6-dailies') + ')')}" aria-label="${escapeAttr((open ? '' : 'Admin, locked for players: ') + map.name + ' (' + TX('ui.ui6-dailies') + ')')}">${compassDiamondSVG(map.id, !open)}<span class="wd-ico">${map.icon}</span><span class="wd-tag" aria-hidden="true">🗝️</span></button>
        <div class="world-card"><div class="wc-name">${escapeHtml(map.name)}</div><div class="wc-sub">🗝️ ${escapeHtml(TX('ui.ui6-dailies'))}${note}</div></div>
      </div>`;
  }).join('');
}
function cardRewardRankFor(mapId, node, cardId){
  if(node && node.kind === 'tutorial') return null;
  const n = mapNumberOf(mapId); if(n == null) return null;
  if(cardRewardIsChallenge(mapId, node, cardId)) return CHALLENGE_CARD_RANK;
  const d = cardId ? getCardDefs()[cardId] : null;
  let i = RANK_ORDER.indexOf(nodeIsEliteForRank(node) ? 'S'   : (d && rarityAtLeastRare(d.rarity)) ? 'S' : 'B') + Math.floor(n / CARD_RANK_STEP_MAPS);
  if(node && node.cardRank && /^(B|A|S+)$/.test(node.cardRank)) i = Math.max(i, RANK_ORDER.indexOf(node.cardRank));
  return RANK_ORDER[Math.min(i, RANK_ORDER.indexOf(CARD_RANK_CAP))];
}
function deckSwapApply(s){
  const was = [s.out, s.in].map(id=> ({id, n: myDeckCounts[id] | 0, picks: deckCopyPicks(id)}));
  myDeckCounts[s.out]--; if(myDeckCounts[s.out] <= 0) delete myDeckCounts[s.out];
  myDeckCounts[s.in] = (myDeckCounts[s.in] | 0) + 1;
  setDeckCopyPicks(s.out, was[0].picks.slice(0, myDeckCounts[s.out] | 0));
  saveMyDeck(); renderMyDeckPanels();
  return ()=>{ was.forEach(w=>{ if(w.n) myDeckCounts[w.id] = w.n; else delete myDeckCounts[w.id]; setDeckCopyPicks(w.id, w.picks); }); saveMyDeck(); renderMyDeckPanels(); };
}
function markRaidCompleted(def){ const d = raidAutoDone(); if(!def || d[def.id]) return false; d[def.id] = Date.now(); try{ localStorage.setItem(RAID_AUTO_KEY, JSON.stringify(d)); }catch(e){} return true; }
function raidShardsOf(raidId){ return Math.max(0, Number(((myCurrencies && myCurrencies.raidShards) || {})[raidId]) || 0); }
function raidRewardPools(def){
  const defs = getCardDefs(), w = id=> legendaryHeldBack(defs[id]) ? 0 : Math.max(0, +(PACK_RARITY_WEIGHT[defs[id].rarity || 'common'] ?? 4) || 0);
  let faction = []; try{ faction = factionTrackPool(); }catch(e){}
  return {pack: packCardPool(defs, 'basic', false, true  ), faction, raid: raidCardIds(def), rarityOf: id=> (defs[id] || {}).rarity || 'common', weight: w};
}
function grantRaidRewardCards(def, rw){
  const got = RaidM.rollRaidRewardCards(Object.assign({packFloor:'common', factionChance:0, raidCardChance:0}, rw), raidRewardPools(def));
  const out = [];
  got.pack.forEach(id=>{ unlockCardForPlayer(id, 'raidReward'); out.push({id, from:'pack'}); });
  got.faction.forEach(id=>{ unlockCardForPlayer(id, 'raidReward'); out.push({id, from:'faction'}); });
  got.raid.forEach(id=>{ unlockCardForPlayer(id, 'cardDrop'); out.push({id, from:'raid'}); });
  return out;
}
function raidRewardCardHTML(id, from){
  const c = raidRewardCardInfo(id, from); if(!c) return '';
  return `<button type="button" class="rw3-card" data-rw3-card="${escapeAttr(id)}" aria-label="${escapeAttr(c.aria + '. ' + c.tip)}" title="${escapeAttr(c.tip)}">`
    + `<span class="rw3-tile">${cardTileHTML(c.d, {inPlay:true})}</span>`
    + `<span class="rw3-txt"><b class="rw3-name">${escapeHtml(c.name)}</b><span class="rw3-rarity"><i style="background:${escapeAttr(c.color)}" aria-hidden="true"></i>${escapeHtml(c.rarity)}</span><span class="rw3-from">🃏 ${escapeHtml(c.fromLabel)}</span></span></button>`;
}
async function adminRaidDamage(def, frac){
  const now = Date.now(), cycle = RaidM.cycleOf(now), plan = [], fake = [], inst = myRaidInstance(def, cycle);
  let st = currentRaidStateFor(def, now), left = Math.round(st.total * Math.max(0, Math.min(1, frac)));
  for(let guard = 0; left > 0 && guard < 20; guard++){
    const ps = st.parts.find(x=> !x.locked && !x.defeated); if(!ps) break;
    const n = Math.min(left, Math.ceil(ps.remaining)); if(!(n > 0)) break;
    plan.push({part: ps.id, n}); left -= n;
    fake.push({raidId: def.id, part: ps.id, cycle, instance: inst, owner:'admin', contribution: n, at: now});
    st = currentRaidStateFor(def, now, {extra: fake});
  }
  let live = false, dealt = 0;
  for(const step of plan){
    let ok = false;
    if(typeof sbClient !== 'undefined' && sbClient && cloudCardAdmin){
      try{ const { error } = await sbClient.rpc('admin_raid_damage', {p_boss_id: RaidM.partKey(def.id, step.part, inst), p_cycle: cycle, p_amount: step.n}); ok = !error; }catch(e){ ok = false; } }
    if(ok){ live = true; delete liveRaidParts[def.id + ':' + cycle]; }
    else { const l = loadRaidPartAttempts(); l.push({raidId: def.id, part: step.part, cycle, instance: inst, owner:'admin', name:'Admin', contribution: step.n, dealt: 0, overwhelmed: false, at: Date.now(), admin: true}); saveRaidPartAttempts(l); }
    dealt += step.n;
  }
  if(live) try{ await liveRefreshRaidParts(def.id, cycle); }catch(e){}
  return {dealt, live, steps: plan.length};
}
function trenchAllies(def, liveRows, seed){
  const defs = getCardDefs(), mine = [myGhostOwnerId(), cloudUserId].filter(Boolean);
  const out = [], seen = new Set(mine);
  (liveRows||[]).forEach(r=>{
    if(out.length >= 2 || seen.has(r.owner_id) || !r.deck || !Object.keys(r.deck).length) return;
    if(Object.keys(r.deck).some(id=> !defs[id])) return;
    seen.add(r.owner_id);
    out.push({owner: r.owner_id, name: r.display_name || 'Raider', deck: r.deck, level: Ghosts.simpleDeckLevel(defs, r.deck), real: true});
  });
  const defaults = (def.allyDecks||[]).filter(d=> d.deck && Object.keys(d.deck).every(id=> defs[id]));
  let k = 0;
  while(out.length < 2){
    if(defaults.length){ const d = defaults[(seed + k*7) % defaults.length]; k++; if(out.some(o=> o.name===d.name) && k < 20) continue; out.push({owner:'default-'+d.name, name: d.name, deck: d.deck, level: Ghosts.simpleDeckLevel(defs, d.deck), real:false}); }
    else { const deck = Ghosts.generateGhostDeck(defs, 3, (seed+k)>>>0); k++; out.push({owner:'stand-in-'+k, name: (Ghosts.ghostIdentity(seed+k)||{}).name || 'Stand-in', deck, level: Ghosts.simpleDeckLevel(defs, deck), real:false}); }
  }
  return out;
}
function raidBossUnitName(base, name){ return RAID_BOSS_UNIT_NAMES[base] || ('Great ' + String(name || base).replace(/^(The|A) /, '')); }
function raidReplayReserveSpawn(m, pid, p, ev, from){
  const rows = m && m.replayReserve && m.replayReserve[pid], r = +p.row, sl = +p.slot, u = p.uid;
  if(!rows || !rows[r - 1] || !Number.isInteger(sl) || u == null) return null;
  rows[r - 1][sl] = u;
  if(!m.replayCards) m.replayCards = {};
  if(!m.replayCards[u]){
    let live = null; ((m.players[pid] || {}).reserve || []).forEach(rw=> Object.keys(rw).forEach(k=>{ if(rw[k] && String(rw[k].uid) === String(u)) live = rw[k]; }));
    if(!live){ const d = getCardDefs()[(ev && ev.defId)] || {};
      live = {uid: u, defId: ev && ev.defId, slot: sl, atk: d.attack || 0, baseAtk: d.attack || 0, hp: d.health || 1, maxHp: d.health || 1, wait: d.wait || 0, effects: d.effects || {}}; }
    m.replayCards[u] = Object.assign({}, live, {slot: sl, reserveCard: live}); (m._replayResUids = m._replayResUids || []).push(u);
  }
  if(typeof document === 'undefined') return null;
  const rowEl = document.querySelector(`#battlefieldInner .reserve-row[data-respid="${pid}"][data-resrow="${r}"]`); if(!rowEl) return null;
  const range = m._slotRange || 0, cells = rowEl.querySelectorAll(':scope > .board-card'), i = sl + range;
  if(!range || cells.length !== 2 * range + 1 || i < 0 || i >= cells.length) return null;
  const rc = m.replayCards[u], c = Object.assign({}, rc.reserveCard || rc, {hp: rc.hp, maxHp: rc.maxHp, atk: rc.atk, slot: sl});
  const tmp = document.createElement('div'); tmp.innerHTML = boardCardHTML(c, getCardDefs(), {pid, extraClass: 'is-reserve'});
  const el = tmp.firstElementChild; if(!el) return null;
  cells[i].replaceWith(el); try{ knownBoardUids.add(String(u)); }catch(e){} try{ applySkinClasses(el); }catch(e){}
  try{ window.__bwRowSpawns = (window.__bwRowSpawns || 0) + 1; }catch(e){}
  const lvl = (typeof fxLevel === 'function') ? fxLevel() : 'high';
  if(from && hasGsap() && !reducedMotion() && lvl !== 'none' && lvl !== 'low'){ const er = el.getBoundingClientRect();
    if(er.width) gsap.from(el, {x: from.x - (er.left + er.width / 2), y: from.y - (er.top + er.height / 2), scale: .45, opacity: 0, rotation: from.rotate || 0, duration: .38, ease: 'back.out(1.5)', clearProps: 'transform,opacity'}); }
  return el;
}
function recordRaidAttempt(def, partId, cycle, dealt, overwhelmed, rank){
  const part = (def.parts||[]).find(p=> p.id===partId);
  const contribution = RaidM.contributionFor(def, dealt, overwhelmed, part, rank);
  const m = {raidPart: partId, raidCycle: cycle}, inst = myRaidInstance(def, cycle);
  const attempt = {raidId: def.id, part: m.raidPart, cycle: m.raidCycle, instance: inst, owner: myGhostOwnerId(), name: (myProfile && myProfile.name) || 'You', contribution, dealt, overwhelmed, rank: rank || null, at: Date.now()};
  const list = loadRaidPartAttempts(); list.push(attempt); saveRaidPartAttempts(list);
  livePushRaidAttempt({bossId: RaidM.partKey(def.id, m.raidPart, inst), cycle: m.raidCycle, name: attempt.name, avatar: loadAvatar(), deck: Object.assign({}, myDeckCounts), damage: contribution, won: overwhelmed}, ok=>{
    if(!ok) return; const l = loadRaidPartAttempts(); const x = l.find(a=> a.at===attempt.at); if(x){ x.pushed = true; saveRaidPartAttempts(l); }
    const k = def.id+':'+m.raidCycle; if(liveRaidParts[k]) liveRaidParts[k].rows.push(Object.assign({}, attempt, {owner: cloudUserId, live:true}));
  });
  bumpQuestCounter('raidDamage', contribution);
  const minDamage = Number(def.minDamage) || 120, below = dealt < minDamage;
  const g = econPay('raids', 'gold', below ? 8 : Math.round(contribution/RAID_ATTEMPT_PAY.goldPer)), d = econPay('raids', 'dust', below ? 6 : 3 * Math.round(contribution/RAID_ATTEMPT_PAY.dustPer));
  if(g>0) grantCurrency('gold', g); if(d>0) grantCurrency('dust', d);
  const ink = below ? 1 : 1 + Math.min(4, Math.floor(dealt / (minDamage * 2))); for(let i = 0; i < ink; i++) try{ unlockCardForPlayer('abyssal-ink', 'materia'); }catch(e){}
  const after = currentRaidStateFor(def);
  return {contribution, gold:g, dust:d, ink, below, minDamage, remainingAfter: Math.round((after.byId[partId]||{remaining:0}).remaining),
    myTotal: Math.round((after.contributors || {})[myGhostOwnerId()] || 0)};
}
function tutorialRewards2Cfg(){ const cfg = (typeof tutorialCfg!=='undefined' && tutorialCfg) || {}; return Object.assign({}, STARTER_CFG_DEFAULT.rewards2, cfg.rewards2 || {}); }
function pl1FsFlipHTML(d){ return `<div class="pl1-fsf">${detailCardHTML(d, {tile: cardTileHTML(d, {inPlay:true}), focus:false, alias:{spin:'pl1-fsf-in', front:'pl1-fsf-front', back:'pl1-fsf-back'}})}</div>`; }
function wireFactionShowcase(screen){
  if(!screen || screen.dataset.showcaseWired) return;
  screen.dataset.showcaseWired = '1';
  const defs = getCardDefs();
  const layer = document.createElement('div');
  layer.className = 'faction-showcase'; layer.setAttribute('aria-hidden','true');
  layer.innerHTML = Object.entries(FACTION_SHOWCASE).map(([key, f])=>{
    const chars = f.characters.map(id=> defs[id]).filter(d=> d && d.art);
    const cards = pl1FactionStartCards(key).map(id=> defs[id]).filter(Boolean);
    return `<div class="fs-panel fs-${f.dir<0?'left':'right'}" data-fs="${key}">
      <div class="fs-title">${escapeHtml(f.title)}</div><div class="fs-blurb">${escapeHtml(f.blurb)}</div>
      <div class="fs-chars">${chars.map((d,i)=> `<img class="fs-char fs-char-${i}" src="${d.art}" alt="" draggable="false">`).join('')}</div>
      <div class="fs-cards">${cards.map(d=> pl1FsFlipHTML(d)).join('')}</div></div>`;
  }).join('') + `<div class="fs-flash"></div>`;
  screen.appendChild(layer);
  pl1FactionCardCycle(screen, layer);
  const inner = screen.querySelector('.faction-inner'), bg = screen.querySelector('.entrance-bg'), bushes = screen.querySelector('.entrance-bushes');
  let current = null;
  const surge = (key)=>{
    if(window.innerWidth < 700) return;
    if(current===key) return; current = key;
    const f = key ? FACTION_SHOWCASE[key] : null, dir = f ? f.dir : 0;
    layer.querySelectorAll('.fs-panel').forEach(pn=> pn.classList.toggle('on', pn.dataset.fs===key));
    if(!hasGsap()) return;
    gsap.killTweensOf([inner, bg, bushes, screen]);
    layer.querySelectorAll('.fs-panel').forEach(pn=>{ if(pn.dataset.fs!==key){ gsap.killTweensOf(pn); gsap.to(pn, {opacity: 0, x: FACTION_SHOWCASE[pn.dataset.fs].dir*120, duration: .3, ease: 'power2.in'}); } });
    gsap.to(bg, {x: dir*-40, duration: .7, ease: 'expo.out', force3D:true});
    gsap.to(bushes, {x: dir*-110, duration: .8, ease: 'expo.out'});
    gsap.to(inner, {x: dir*24, rotation: dir*0.6, duration: .6, ease: 'expo.out'});
    if(!f) return;
    const panel = layer.querySelector(`[data-fs="${key}"]`);
    gsap.fromTo(panel, {x: dir*160, opacity: 0}, {x: 0, opacity: 1, duration: .55, ease: 'expo.out'});
    gsap.fromTo(panel.querySelectorAll('.fs-char'), {scale: .5, y: 40, opacity: 0}, {scale: 1, y: 0, opacity: 1, duration: .6, stagger: .08, ease: 'back.out(1.8)'});
    gsap.fromTo(panel.querySelectorAll('.fs-cards .pl1-fsf'), {y: 60, opacity: 0, rotation: dir*8}, {y: 0, opacity: 1, rotation: 0, duration: .5, stagger: .07, delay: .15, ease: 'power3.out'});
    gsap.fromTo(layer.querySelector('.fs-flash'), {opacity: .55}, {opacity: 0, duration: .5, ease: 'power2.out'});
    try{ if(SoundKit.siegeTone) SoundKit.siegeTone(); }catch(e){}
  };
  [['factionOtterBtn','otters'],['factionHummingbirdBtn','hummingbirds']].forEach(([id,key])=>{
    const b = document.getElementById(id); if(!b) return;
    b.addEventListener('mouseenter', ()=> surge(key));
    b.addEventListener('focus', ()=> surge(key));
    b.addEventListener('mouseleave', ()=> surge(null));
    b.addEventListener('blur', ()=> surge(null));
  });
}
function showTutorialDeckPicker(){
  const el = document.getElementById('tutorialDeckPickerScreen');
  if(!el){ startTutorialMatch(3, null); return; }
  const pick = loadFactionChoice() || 'both';
  const pool = tutorialCuratedPool(pick);
  const defs = getCardDefs();
  tutorialPickerSelected = new Set(pool.slice(0,6));
  const MIN_PICKS = 4;
  function renderPicker(){
    const startBtn = document.getElementById('tdpStartBtn');
    const countEl = document.getElementById('tdpCount');
    if(countEl) countEl.textContent = `${tutorialPickerSelected.size} selected`;
    if(startBtn) startBtn.disabled = tutorialPickerSelected.size < MIN_PICKS;
    el.querySelectorAll('.tdp-card').forEach(tile=>{
      tile.classList.toggle('selected', tutorialPickerSelected.has(tile.getAttribute('data-cardid')));
    });
  }
  el.querySelector('.tdp-list').innerHTML = pool.map(id=>{
    const d = defs[id] || {};
    return `<button type="button" class="tdp-card" data-cardid="${id}">
      <span class="tdp-ico">${d.icon||'🃏'}</span>
      <span class="tdp-name">${d.name||id}</span>
      <span class="tdp-stats">⚔️${d.attack||0} ❤️${d.health||0}${d.wait?` ⏳${d.wait}`:''}${d.cost?` 🪵${d.cost}`:''}</span>
    </button>`;
  }).join('');
  el.querySelectorAll('.tdp-card').forEach(tile=>{
    tile.addEventListener('click', ()=>{
      const id = tile.getAttribute('data-cardid');
      if(tutorialPickerSelected.has(id)) tutorialPickerSelected.delete(id); else tutorialPickerSelected.add(id);
      renderPicker();
    });
  });
  const startBtn = document.getElementById('tdpStartBtn');
  if(startBtn) startBtn.onclick = ()=>{
    if(tutorialPickerSelected.size < MIN_PICKS) return;
    el.hidden = true;
    startTutorialMatch(3, Array.from(tutorialPickerSelected));
  };
  renderPicker();
  el.hidden = false;
}
async function showNextEggChoice(){
  if(eggChoiceOpen || typeof document === 'undefined') return;
  if(eggChoiceBusy()){ scheduleEggChoice(3000); return; }
  const q = eggChoiceQueue(); let item = null;
  while(q.length && !item){ const x = q.shift(); if(x && (myCardCopies[x.id] || []).some(c=> c && c.uid === x.uid) && isEggChoiceDef(copyBaseDef(x.id))) item = x; }
  saveEggChoiceQueue(q); if(!item) return;
  eggChoiceOpen = true; let k = 'stay';
  try{ k = await eggChoiceDialog(item.id, item.uid); }catch(e){}
  const d = getCardDefs()[item.id] || {};
  if(k === 'hatch'){ const into = hatchEggCopy(item.id, item.uid);
    if(into){ try{ showToast(TX('ui.egg-choice-hatched', {name: d.name || item.id, adult: into.name}), 'ok'); SoundKit.unlockChime && SoundKit.unlockChime(); }catch(e){} try{ if(currentTab === 'codex') renderCodex(); else if(currentTab === 'deck') renderDeckSection(); }catch(e){}   } }
  else { try{ showToast(TX('ui.egg-choice-stayed', {name: d.name || item.id}), 'info'); }catch(e){} }
  eggChoiceOpen = false; if(eggChoiceQueue().length) scheduleEggChoice(600);
}
function minusOne(counts, id){ const c = Object.assign({}, counts); if(c[id]>0){ c[id]-=1; if(!c[id]) delete c[id]; } return c; }
function fightPayNote(m){ const fr = m.fightReward, v = fightPayRead(); if(fr.noted && !v[m.fightSession]) return; v[m.fightSession] = {uid: cloudUserId, pay: fr.local, r: {v: 1, winner: 1, round: m.round, rank: m.conquestRankEarned || null, firstClear: !!m.fightFirstClear}}; fightPayOwn.add(m.fightSession); Object.keys(v).slice(0, -20).forEach(k=> delete v[k]); fightPayPut(v);
  fr.noted = walletNum((fightPayRead()[m.fightSession] || {}).pay) === walletNum(fr.local); }
function roadFightHardness(node){
  const ROAD_HARD_KINDS = ['elite', 'champion', 'miniboss', 'subboss', 'dungeon'];
  const map = node && mapOfNode(node); if(!map) return null; const kind = node.kind || 'skirmish';
  if(/^(boss|finalboss|worldboss)$/.test(kind)) return 1;
  if(map.endless && !map.tower) return kind === 'miniboss' ? 1 : 0.5;
  const list = roadCurveFights(map), j = list.findIndex(n=> n === node || n.key === node.key);
  if(j >= 0 && (list[j].ender || j === list.length - 1) && (list.length > 1 || ROAD_HARD_KINDS.includes(baseKind(kind)))) return 1;
  const line = list.filter(n=> !ROAD_HARD_KINDS.includes(baseKind(n.kind || 'skirmish')) && !/boss/.test(n.kind || '')), p = line.findIndex(n=> n === node || n.key === node.key);
  const pos = p < 0 ? 0 : line.length > 1 ? 0.85 * p / (line.length - 1) : 0.85;
  return ROAD_HARD_KINDS.includes(baseKind(kind)) ? Math.max(0.9, pos) : pos;
}
function deckStatGain(deck, L, defs, legacy){
  const metric = ROAD_LEVEL_CURVE.paceMetric || 'ah', ww = metric === 'sum' ? (s=> 2 * (s.attack || 0) + (s.health || 0)) : (s=> ((s.attack || 0) + 1) * Math.max(1, s.health || 0));
  let w0 = 0, w = 0, n = 0;
  for(const [id, k] of Object.entries(deck || {})){ const b = defs[id]; if(!b || (b.attack == null && b.health == null) || !(k > 0)) continue;
    const p = ww(b); if(!(p > 0)) continue; let a, c, f;
    if(legacy && Math.abs(L - Math.round(L)) < 1e-6){ a = c = ww(legacyStatsAt(b, Math.round(L))); f = 0; }
    else if(legacy){ const steps = [0, 1, 3, 6, 9, 10, 11]; let i = 0; while(i < steps.length - 1 && steps[i + 1] <= L) i++; const lo = steps[i], hi = steps[Math.min(steps.length - 1, i + 1)];
      f = hi > lo ? (L - lo) / (hi - lo) : 0; a = ww(legacyStatsAt(b, lo)); c = f > 0 ? ww(legacyStatsAt(b, hi)) : a; }
    else { const base = cardBaseLevel(b), lo = Math.floor(L); f = L - lo; a = ww(statsAtLevel(b, Math.max(base, lo))); c = f > 0 ? ww(statsAtLevel(b, Math.max(base, lo + 1))) : a; }
    const v = a + f * (c - a);
    if(metric === 'sum'){ w0 += k * p; w += k * v; } else { w += k * (v / p); n += k; } }
  if(metric === 'sum') return w0 > 0 ? w / w0 - 1 : null;
  return n > 0 ? w / n - 1 : null;
}
function expeditionFightSetup(run){
  const foe = run && run.pending && run.pending.k === 'fight' ? expeditionFoeNode(run) : null; if(!foe) return null;
  const {mapId, node} = foe;
  matchDefsOverlay = {};
  let enemyDeck = levelledEnemyDeck(node, node.deck || {}); matchLeaderGrantMap = prepareLeaderGrants(node);
  const setup = {2: {hq: {}}}; applySkirmishSetup(setup, node);
  const mine = expeditionArmyDeck(run, referenceBaseDefs(), matchDefsOverlay); invalidateCardDefs(true);
  const share = (BramblewoodRogue.EX.FOE || {})[run.pending.kind], sc = skirmishCastle(node), k = Number(Array.isArray(share) ? share[run.act - 1] : share) || 1, part = v=> Math.max(1, Math.round(v * k));
  if(k !== 1){ const defs = getCardDefs(), tag = '~fo' + Math.round(k * 100), weak = id=>{ const d = defs[id]; if(!d || (d.attack == null && d.health == null)) return id;
      const o = matchDefsOverlay[id + tag] = Object.assign({}, d, {id: id + tag, derivedFrom: d.derivedFrom || id, locked: false});
      if(d.attack != null) o.attack = Math.round(d.attack * k); if(d.health != null) o.health = part(d.health); return id + tag; };
    enemyDeck = Object.keys(enemyDeck).reduce((o, id)=>{ const w = weak(id); o[w] = (o[w] || 0) + enemyDeck[id]; return o; }, {});
    if(setup[2].reserveLeaders) setup[2].reserveLeaders = setup[2].reserveLeaders.map(weak);
    sc.character = Object.assign({}, sc.character, {health: part(sc.character.health)}); sc.hp = sc.character.health;
    const hq = setup[2].hq; if(hq.shieldLayers) hq.shieldLayers = hq.shieldLayers.map(part); hq.shield = hq.maxShield = (hq.shieldLayers || []).reduce((a, b)=> a + b, 0); sc.shield = hq.shield; sc.total = sc.hp + sc.shield;
    invalidateCardDefs(true); }
  const fm = BramblewoodRogue.fightMods(run);
  if(fm.foeHp > 0){ sc.character = Object.assign({}, sc.character, {health: Math.max(1, Math.round(sc.character.health * (1 - fm.foeHp / 100)))}); sc.hp = sc.character.health; sc.total = sc.hp + (sc.shield || 0); }
  return {mapId, node, kind: run.pending.kind, mine, enemyDeck, setup: setup[2], rules: BramblewoodRogue.fieldRules(fightRules(mapId, node), run), cpu: cpuAiLevelForNode(mapId, node), fm,
    mode: node.battleMode && node.battleMode !== 'gladiator' ? node.battleMode : CONQUEST_DEFAULT_MODE, sc,
    myCastle: Object.assign({}, CHARACTER_DEFS.castle || {id: 'castle', name: 'Bramble'}, {health: run.maxHp, effects: {}}), seed: run.pending.seed >>> 0};
}
function cd1BossTheme(node){
  const map = cd1BossMap(node), G = window.FX && FX.G; if(!map || !G || !G.THEMES || !G.themeOf) return '';
  const B = typeof MAP_BIOME_OF !== 'undefined' ? MAP_BIOME_OF : {}, own = G.themeOf({id: map.id, biome: B[map.id]}), k = own === 'forest' && map.parent ? G.themeOf({id: map.parent, biome: B[map.parent]}) : own, t = G.THEMES[k];
  return t ? `--bt-a:${t.a}; --bt-b:${t.b}; --bt-trim:${t.trim}; --bt-glow:${t.glow}; --bt-ink:${t.ink};` : '';
}
function eng23MapDef(id, defs, lv){
  defs = defs || getCardDefs(); const d = defs[id]; if(!d) return null;
  const raw = (typeof liveCards !== 'undefined' && liveCards[id]) || CARD_DEFS_BASELINE[id]; if(!raw || raw.attack == null) return d;
  const b = cardBaseLevel(raw), hatch = b > 0 && isHatchling(id), L = hatch ? 0 : lv != null ? Math.max(b, lv) : b, st = statsAtLevel(raw, L);
  const out = Object.assign({}, d, {attack: st.attack, health: st.health, level: L, baseLevel: b, effects: (raw.levelSkills || raw.levelBonus || L < 1) ? effectsAtLevel(raw, L, raw.levelSkills ? null : (raw.effects || d.effects)) : (raw.effects || d.effects)});
  delete out.socketGem; delete out.enchant; delete out.prestigeTier; delete out.prestigeClass; delete out.prestigeIcon; delete out.prestigeLabel; return out; }
function rv1ReviewOf(sec, top){
  const M = (MAP_REVIEW && MAP_REVIEW.maps) || {}, k = sec.key === 'cards' ? top : sec.key === 'special' ? top + ':special' : sec.sub;
  const r = M[k]; return r && ((r.chosen || []).length || (r.cut || []).length || (r.maybe || []).length) ? r : null;
}
function ui47YesIds(top, mapId, ok){
  try{ if(!adminModeEnabled) return null; const isSub = ui44IsSub(mapId);
    if(!isSub && (mpIsSub(mapId) || !ui37MapsData().some(m=> m.id === top))) return null;
    const defs = getCardDefs(); return [...new Set(ui47YesList(isSub ? mapId : top).concat(!isSub && mapNumberOf(top) === 0 ? [...mc3TutSet()].filter(id=> mc3Flag(top, id) === 'yes') : []))].filter(id=> defs[id] && ok(id));
  }catch(e){ return null; }
}
function ms1SwapsHTML(mapId, defs){
  try{ if(!adminModeEnabled || mpIsSub(mapId)) return ''; const rows = ms1Rows(mapId).filter(r=> r.concept || defs[r.id]); if(!rows.length) return '';
    return `<div class="ms1-sec" id="ms1Swaps"><h4>${escapeHtml(TX('ui.ms1-title'))} <small>${rows.length}</small></h4><ul class="ms1-list">${rows.map(r=> `<li class="ms1-row is-${r.kind}" data-ms1-sid="${escapeAttr(r.sid)}" data-ms1-map="${escapeAttr(mapId)}"><span class="ms1-tile">${r.concept ? ui38ConceptChipHTML(r.concept) : ui39PlainTileHTML(r.id, defs, '')}</span><span class="ms1-main"><b><i class="ui35-pill">${escapeHtml(MS1_KIND[r.kind]())}${r.kind === 'move' ? ' ' + escapeHtml(TX('ui.ms1-to', {n: r.to})) : ''}</i> ${escapeHtml(r.skill)}</b><small>${escapeHtml(r.why)}</small></span><span class="ui37-yn"><button type="button" class="ui37-yn-b is-yes" data-ms1-act="yes">${escapeHtml(TX('ui.ui37-yes'))}</button><button type="button" class="ui37-yn-b is-no" data-ms1-act="no">${escapeHtml(TX('ui.ui37-no'))}</button></span></li>`).join('')}</ul></div>`;
  }catch(e){ return ''; }
}
function mapui2BarHTML(mapId){
  const r = mapui2Range(mapId), cur = mapui2LvOf(mapId); if(!r) return '';
  return `<div class="mui2-lv" role="group" aria-label="${escapeAttr(TX('ui.mapui2-lv'))}"><b class="mui2-lv-t">${escapeHtml(TX('ui.mapui2-lv'))}</b>${Array.from({length: MAPUI2_TOP + 1}, (_, L)=> `<button type="button" class="mui2-lv-b${L < 1 || L > 10 ? ' is-dim' : ''}${L >= r.lo && L <= r.hi ? ' is-gold' : ''}${L === cur ? ' is-on' : ''}" data-mui2-lv="${L}" aria-pressed="${L === cur}" title="${escapeAttr(TX('ui.mapui2-lv-tip'))}">${L}</button>`).join('')}</div>`;
}
function ui34DefOk(key){ try{ if(ui34StatusId(key)) return !!ui34PseudoDef(key); const p = skillDefOf(key); return !!(p && p.label && !p.retired); }catch(e){ return false; } }
function ui34CounterRows(rows, defs, exclude){
  const by = new Map();
  (rows || []).forEach(r=>{ const list = ui34CountersOf(r.key); if(!list.length) return;
    (r.ids || []).forEach(id=> list.forEach(x=>{ if((exclude && exclude.has(x.skill)) || x.skill === r.key) return;
      let e = by.get(x.skill); if(!e){ e = {key: x.skill, cards: new Set(), sure: new Set(), threats: new Set(), pairs: []}; by.set(x.skill, e); }
      e.cards.add(id); e.threats.add(r.key); if(!x.unc) e.sure.add(id); e.pairs.push({id, threat: r.key, why: x.why, unc: x.unc}); })); });
  const label = k=>{ try{ return (ui34StatusId(k) ? ui34PseudoDef(k) : skillDefOf(k)).label || k; }catch(e){ return k; } };
  return [...by.values()].filter(e=> ui34DefOk(e.key)).sort((a, b)=> (b.cards.size - a.cards.size) || (b.sure.size - a.sure.size) || (b.threats.size - a.threats.size) || String(label(a.key)).localeCompare(String(label(b.key)))).slice(0, UI34_COUNTER_MAX);
}
function ui47YesList(top){ const e = ui37Ent(top), no = e.no || []; return [...new Set(e.yes.concat(ui47AdminOf(top).filter(x=> !no.includes(x))))]; }
function ui47Css(){
  if(document.getElementById('ui47Css')) return;
  const st = document.createElement('style'); st.id = 'ui47Css';
  st.textContent = '.ui47-add{position:relative; display:flex; flex-wrap:wrap; align-items:center; gap:6px 10px; margin:6px 0; max-width:100%;} .ui47-msg{margin:0;}'
    + ' .ui47-panel{flex:1 1 100%; max-width:420px; min-width:0;} .ui47-in{width:100%; box-sizing:border-box; font:inherit; padding:7px 10px; border-radius:10px; border:1px solid rgba(120,90,50,.55); background:var(--surface-2, #fff8e8); color:inherit;}'
    + ' .ui47-list{list-style:none; margin:4px 0 0; padding:0; max-height:240px; overflow-y:auto; border-radius:10px; border:1px solid rgba(120,90,50,.4); background:var(--surface-2, #fff8e8);} .ui47-list:empty{display:none;}'
    + ' .ui47-list li{padding:8px 10px; cursor:pointer; min-height:20px; overflow-wrap:anywhere;} .ui47-list li.on, .ui47-list li:hover{background:rgba(47,127,134,.22);} .ui47-list small{opacity:.75;} .ui47-none{opacity:.7; cursor:default !important;}'
    + ' .ui47-sug{font:800 10px/1 \'Baloo 2\',system-ui,sans-serif; letter-spacing:.04em; background:#e0a526; color:#2a1d00; padding:2px 7px; border-radius:999px; white-space:nowrap;}'
    + ' .ui47-adm{font:800 10px/1 \'Baloo 2\',system-ui,sans-serif; background:#6d4bd8; color:#fff; padding:2px 7px; border-radius:999px; white-space:nowrap;}'
    + ' .ui47-used{font:800 10px/1 \'Baloo 2\',system-ui,sans-serif; background:rgba(120,90,50,.22); padding:2px 6px; border-radius:999px; cursor:help; white-space:nowrap;}'
    + ' .ui47-role{background:#6d4bd8;} .ui47-role.is-challenge{background:#b8860b;}'
    + ' .ui37-tile.ui47-hl{outline:3px solid #e0a526; outline-offset:2px; transition:outline-color .3s;}';
  document.head.appendChild(st);
}
function rw3GeneralIds(defs){ return Object.keys(defs).filter(id=>{ const d = defs[id]; return !d.derivedFrom && rw3IsBaby(d) && copiesOwned(id) < rw3Want(d); }); }
function rw3CtlHTML(key, id, d, free){
  const rew = rw3IsReward(d), mine = rew && rw3MapOf(id) === key, gen = rw3IsBaby(d), A = ' data-ps1-menu="rw3"';
  if(!key && !gen) return '';
  const tog = key ? `<label class="rw3-chk"><input type="checkbox" data-rw3-t${A}${mine ? ' checked' : ''}> 🎁 ${escapeHtml(TX('ui.ui22-role-reward'))}</label>` : '';
  const sel = mine ? `<select data-rw3-node${A} aria-label="${escapeAttr(TX('ui.rw3-fight'))}" title="${escapeAttr(TX('ui.rw3-fight'))}">${rw3Fights(key).map(n=>{ const v = key + ':' + n.key; return `<option value="${escapeAttr(v)}"${v === rw3NodeOf(id) ? ' selected' : ''}>${escapeHtml(skirmishCode(key, n.key))}</option>`; }).join('')}</select>` : '';
  const cap = maxCopiesForRarity(d.rarity || 'common'), nn = (rw3State.n || {})[id];
  const num = rew || gen ? `<label class="rw3-n" title="${escapeAttr(TX('ui.rw3-count-tip', {cap}))}">×<input type="number" min="0" max="9" inputmode="numeric" data-rw3-n${A} value="${nn == null ? 1 : nn}" aria-label="${escapeAttr(TX('ui.rw3-count-tip', {cap}))}"></label>` : '';
  return `<span class="rw3-ctl" data-rw3-id="${escapeAttr(id)}" data-rw3-key="${escapeAttr(key || '')}"${free ? ' data-rw3-fr="1"' : ''}>${tog}${sel}${num}</span>`;
}
function rw3FightIndex(){
  const out = new Map();
  (typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : []).forEach(m=>{ if(m.tower || m.endless || m.reserved) return; const no = mapNumberOf(m.id); if(no == null) return;
    (m.nodes || []).forEach(n=>{ let ids = []; try{ ids = nodeFirstClearCardIds(m.id, n.key); }catch(e){} ids.forEach(id=>{ if(!out.has(id)) out.set(id, []); out.get(id).push({code: skirmishCode(m.id, n.key), no, top: mpTopOf(m.id)}); }); }); });
  out.forEach(l=> l.sort((a, b)=> a.no - b.no));
  return out;
}
function mc3MapSelectHTML(cur){
  const opt = (v, t)=> `<option value="${escapeAttr(v)}"${v === cur ? ' selected' : ''}>${escapeHtml(t)}</option>`, label = m=> (m.icon ? m.icon + ' ' : '') + m.name, seen = new Set();
  const mains = mainConquestMaps().filter(m=> !m.reserved && mapNumberOf(m.id) != null).sort((a, b)=> mapNumberOf(a.id) - mapNumberOf(b.id)).map(m=> opt(m.id, mapNumberOf(m.id) + ' · ' + label(m)) + mpSubsOf(m.id).filter(x=> ui44IsSub(x.id)).map(x=>{ seen.add(x.id); return opt(x.id, '\u00a0\u00a0\u00a0↳ ' + label(x)); }).join('')).join('');
  return `<select class="mc3-map" data-mc3-map aria-label="${escapeAttr(TX('ui.mc3-map'))}">${opt('T', 'T · ' + TX('tutorial.tutorial'))}${mains}${ui44ProsSubs().filter(x=> !seen.has(x.id)).map(x=> opt(x.id, label(x))).join('')}</select>`;
}
function ui38BuildConcepts(){ const o = {}; try{ Object.keys(UI38_PROS.maps || {}).forEach(mid=> (UI38_PROS.maps[mid].concepts || []).forEach(c=>{ if(c && c.id) o[c.id] = Object.assign({mapId: mid, mapNo: mapNumberOf(mid)}, c); })); }catch(e){}
  try{ MAP_SWAPS.maps.forEach(m=> m.add.forEach(x=>{ if(x.concept && !o[x.concept.id]) o[x.concept.id] = Object.assign({}, x.concept); })); }catch(e){}
  try{ const l1 = (typeof CLAUDE_NEW !== 'undefined' && CLAUDE_NEW && CLAUDE_NEW.list1) || {}; Object.keys(l1).forEach(mid=> ((l1[mid] || {}).concepts || []).forEach(c=>{ if(c && c.id && !o[c.id]) o[c.id] = Object.assign({mapId: mid, mapNo: mapNumberOf(mid)}, c); })); }catch(e){}
  return o; }
function ui29StarterPicks(){
  const by = {}; ['otters', 'hummingbirds', 'both'].forEach(p=>{ let ids = []; try{ ids = Object.keys(starterDeckParts(p).all || {}); }catch(e){ ids = ((ui29Plan().packs.starter || {}).byPick || {})[p] || []; } ids.forEach(id=> (by[id] = by[id] || []).push(p)); });
  return by;
}
function ui29PicksOf(key){
  const out = {cut: [], accept: [], reject: [], added: ui29AddedOf(key)};
  Object.keys(ui29Picks).forEach(k=>{ const i = k.indexOf('|'); if(i < 0 || k.slice(0, i) !== key) return; const v = ui29Picks[k]; if(out[v]) out[v].push(k.slice(i + 1)); });
  return out;
}
function sbFormulaText(){ return ensureGroup("admin").then(()=> sbFormulaText.apply(this, arguments)); }
function sbContextLine(d, cfg){ const B = BramblewoodBudget, e = (d && d.effects) || {}, f1 = v=> Math.round(v * 10) / 10;
  const own = Object.keys(e).map(k=>{ const cx = B.contextS && B.contextS(k, e[k], inner=> sbPriceS({effects: inner, attack: d && d.attack}, cfg).S  ); if(!cx) return ''; const sd = SKILL_DEFS.find(x=> x.key === k);
    return TX('ui.budget-context-card', {skill: sd ? sd.label : k, k: cx.mult, inner: f1(cx.inner), s: f1(cx.S)}); }).filter(Boolean);
  return `<small style="color:var(--ink-muted); display:block">${escapeHtml(TX('ui.budget-context', {k: B.CONTEXT_MULT}))}${own.length ? ' ' + escapeHtml(own.join(' · ')) : ''}</small>`; }
function decoSave(st){ try{ localStorage.setItem(DECO_KEY, JSON.stringify(st)); }catch(e){} }
function testKitAllCards(m, pid){ const r = m.players[pid].row; return [...r.left, ...r.center, ...r.right].filter(c=>c.hp>0); }
function testKitSkillListHTML(){
  const q = (testKit.skillSearch||'').trim().toLowerCase();
  const all = testKitSkillDefs();
  const active = all.filter(sd=> testKit.skills[sd.key]!==undefined);
  const rest = all.filter(sd=> testKit.skills[sd.key]===undefined && (!q || sd.label.toLowerCase().includes(q) || sd.key.toLowerCase().includes(q)));
  return active.map(testKitSkillRowHTML).join('') + (active.length && rest.length ? '<div class="tk-skill-sep"></div>' : '') + rest.map(testKitSkillRowHTML).join('')
    + (!rest.length && q ? `<div class="tk-more">No skills match “${escapeHtml(testKit.skillSearch)}”.</div>` : '');
}
function testKitTransportHTML(){
  return `<button type="button" class="btn small ${testKit.running?'':'primary'}" id="tkPlayBtn" aria-pressed="${testKit.running}" title="${testKit.running?'Pause (Space)':'Resume (Space)'}">${testKit.running?'⏸ Pause':'▶ Play'}</button>
    <button type="button" class="btn small" id="tkStepBtn" ${testKit.running?'disabled':''} title="Play exactly one round (→)">⏭ Step</button>
    <button type="button" class="btn small" id="tkResetBtn" title="New field with fresh opponents (R)">↻ Reset</button>
    <div class="tk-speed-row"><span class="tk-speed-label">Speed</span><div class="tk-speed" role="radiogroup" aria-label="Speed">${TESTKIT_SPEEDS.map(s=>`<button type="button" class="tk-speed-btn ${testKit.speed===s?'is-on':''}" role="radio" aria-checked="${testKit.speed===s}" data-tkspeed="${s}">${s}×</button>`).join('')}</div></div>`;
}
function testKitRestoreFocus(keep){
  const panel = document.getElementById('testKitPanel'); if(panel) panel.scrollTop = keep.scroll||0;
  const log = document.getElementById('battleLog'); if(log) log.scrollTop = battleLogPinned ? log.scrollHeight : (keep.logScroll||0);
  if(keep.focus){ const f = document.getElementById(keep.focus.id); if(f){ f.focus({preventScroll:true}); try{ if(keep.focus.start!=null) f.setSelectionRange(keep.focus.start, keep.focus.end); }catch(e){} } }
}
function captureScrolls(root){ const out = {}; if(!root) return out; [root, ...root.querySelectorAll('*')].forEach(el=>{ if(el.scrollTop > 0 || el.scrollLeft > 0) out[el===root ? ':root' : scrollKeyOf(el, root)] = [el.scrollTop, el.scrollLeft]; }); return out; }
function closeTkMenu(){ const m = document.getElementById('tkCtxMenu'); if(m) m.remove(); }
function fxlDefs(sc, bare){
  const out = {};
  Object.keys(FXL_IDS).forEach(role=>{ const d = fxlBaseDef(role), o = sc.defOver[role] || {};
    Object.assign(d, o, {effects: Object.assign({}, d.effects, o.effects || {}), id: FXL_IDS[role]});
    if(role === 'subject' && !bare){ Object.assign(d.effects, sc.subjectFx || {}); if(sc.triggers) d.effects.triggers = JSON.parse(JSON.stringify(sc.triggers)); }
    if(role === 'subject' && bare && sc.subjectFx && sc.triggers) Object.assign(d.effects, sc.subjectFx);
    if(role === 'subject' && sc.helperFx) Object.assign(d.effects, sc.helperFx);
    out[FXL_IDS[role]] = d; });
  return out;
}
function fxlRenderLog(events){
  if(!fxLib || !fxLib.ui) return;
  const box = fxLib.ui.log;
  if(events == null){ box.innerHTML = `<h3>Log</h3><p class="panel-sub">Press ▶ Play to see what the engine sends.</p>`; return; }
  if(!events.length){ box.innerHTML = `<h3>Log</h3><p class="panel-sub">${fxLib.busy ? 'Playing…' : 'The engine reported nothing.'}</p>`; return; }
  const defs = getCardDefs(), nm = id=> id && defs[id] ? defs[id].name : (id || '');
  const hurt = {};
  events.forEach(ev=>{ const n = Number(ev.dmg); if(!(n > 0)) return; const who = ev.type === 'hitHQ' ? (ev.targetSide === 'A' || ev.side === 'B' ? 'Your bramble' : 'Enemy bramble') : nm(ev.targetDefId || ev.defId) || 'a unit'; hurt[who] = (hurt[who]||0) + n; });
  const total = Object.values(hurt).reduce((a, b)=> a + b, 0);
  const rows = events.map(ev=>{
    if(ev.type === 'error') return `<li class="is-err"><b>error</b> ${escapeHtml(ev.text)}</li>`;
    const who = [ev.attDefId ? nm(ev.attDefId) : '', ev.targetDefId ? '→ ' + nm(ev.targetDefId) : (ev.defId && !ev.attDefId ? nm(ev.defId) : '')].filter(Boolean).join(' ');
    const extra = Object.keys(ev).filter(k=> !FXL_LOG_SKIP.has(k) && ev[k] != null && ev[k] !== false && ev[k] !== 0 && ev[k] !== '' && typeof ev[k] !== 'object').map(k=> `${k}=${ev[k]}`).join(' · ');
    let said = ''; try{ const r = logText(ev); said = r && (r.text || (typeof r === 'string' ? r : '')) || ''; }catch(e){}
    return `<li class="${Number(ev.dmg) > 0 ? 'is-hurt' : ''}"><b>${escapeHtml(ev.type)}</b> ${escapeHtml(who)}${extra ? ` <span class="fxl-kv">${escapeHtml(extra)}</span>` : ''}${said && said !== ev.type ? `<div class="fxl-said">${escapeHtml(said)}</div>` : ''}</li>`; }).join('');
  box.innerHTML = `<h3>Log <small>${events.length} event${events.length === 1 ? '' : 's'}</small></h3>
    <div class="fxl-hurt">${total ? `💥 Damage dealt: <b>${total}</b> — ${Object.entries(hurt).map(([k, v])=> `${escapeHtml(k)} −${v}`).join(', ')}` : 'No damage dealt.'}</div>
    <ol class="fxl-events">${rows}</ol>`;
}
function packsetSave(){ try{ localStorage.setItem(PACKSET_KEY, JSON.stringify(packsetState)); }catch(e){} }
function packsetMapNo(mapId){ try{ return mapId ? mapNumberOf(mapId) : null; }catch(e){ return null; } }
function packsetModel(pk){
  const P = PACKSET_PANELS[pk], st = packsetState, defs = getCardDefs(), yes = new Set(st.yes || []), ov = st.map || {}, all = ui37MapsData().sort((a, b)=> a.n - b.n);
  const subs = ui44ProsSubs(), home = new Map(), bonusIds = new Set();
  all.forEach(m=> m.yes.concat(...subs.filter(s=> mpTopOf(s.id) === m.id).map(s=> ui47YesList(s.id))).forEach(id=>{ if(defs[id] && !home.has(id)) home.set(id, m.id); }));
  const sug = packsetSugList().filter(b=> defs[b.id]), sugBy = {}; sug.forEach(b=> { sugBy[b.id] = b; });
  sug.forEach(b=>{ if(yes.has(b.id) && !home.has(b.id)){ home.set(b.id, b.map); bonusIds.add(b.id); } });
  Object.keys(ov).forEach(id=>{ if(home.has(id) && mpMapById(ov[id])) home.set(id, ov[id]); });
  const seen = new Set(), secs = all.filter(m=> m.n >= P.lo && m.n <= P.hi).map(m=>{ const ids = [...home.entries()].filter(([, mm])=> mm === m.id).map(([id])=> id).sort((a, b)=> (bonusIds.has(a) ? 1 : 0) - (bonusIds.has(b) ? 1 : 0));
    return {key: m.id, title: (m.icon ? m.icon + ' ' : '') + m.name, n: m.n, ids}; });
  const seq = []; secs.forEach(s=> s.ids.forEach(id=>{ if(!seen.has(id)){ seen.add(id); seq.push({id, n: s.n}); } }));
  const bonus = sug.map(b=>{ const map = mpMapById(ov[b.id]) ? ov[b.id] : b.map; return Object.assign({}, b, {map, mapNo: packsetMapNo(map)}); }).filter(b=> b.mapNo != null && b.mapNo >= P.lo && b.mapNo <= P.hi);
  return {secs, seq, bonus, bonusIds};
}
function ui17OverviewHTML(d){
  const cell = x=> x === null ? '…' : x === 'sql' ? `<span class="ui17-sql" title="${escapeAttr(TX('ui.ui17-ov-needs-sql-tip'))}">${escapeHtml(TX('ui.ui17-ov-needs-sql'))}</span>` : x === 'err' ? '?' : escapeHtml(String(x));
  const tiles = ui17OverviewTiles(d).map(([k, t, val, sub])=> `<div class="ui17-tile" data-ov="${k}"><b>${cell(val)}</b><span>${escapeHtml(TX(t))}</span>${sub ? `<small>${escapeHtml(sub)}</small>` : ''}</div>`).join('');
  const n = d.net || {req:0, err:0, last:null};
  const health = [
    d.ping == null ? '' : d.ping < 0 ? TX('ui.ui17-ov-ping-fail') : TX('ui.ui17-ov-ping', {ms: d.ping}),
    TX('ui.ui17-ov-errors', {n: n.err, req: n.req}) + (n.last ? ' (' + (n.last.status || 'net') + ' ' + String(n.last.path || '').replace(/^\/rest\/v1\//, '') + ')' : ''),
    d.site == null ? '' : d.site < 0 ? TX('ui.ui17-ov-site-fail') : TX('ui.ui17-ov-site', {ms: d.site}) + (d.edge ? ' · ' + d.edge : ''),
    TX('ui.ui17-ov-build', {v: d.build || 'dev'}) + (d.liveBuild && d.liveBuild !== d.build ? ' · ' + TX('ui.ui17-ov-live-build', {v: d.liveBuild}) : ''),
  ].filter(Boolean);
  const bad = (d.ping != null && d.ping < 0) || n.err > 0;
  return `<div class="ui17-ov-head"><h3>📈 ${escapeHtml(TX('ui.ui17-ov-title'))}</h3><button type="button" class="btn small ghost" data-ov-refresh>↻ ${escapeHtml(TX('ui.adminu1-refresh'))}</button></div>
    <div class="ui17-tiles">${tiles}</div>
    <p class="ui17-health ${bad ? 'is-bad' : 'is-ok'}"><b>${escapeHtml(TX('ui.ui17-ov-health'))}</b> ${health.map(h=> `<span>${escapeHtml(h)}</span>`).join('')}</p>
    <p class="ui17-ov-at">${d.at ? escapeHtml(TX('ui.ui17-ov-updated', {t: new Date(d.at).toLocaleTimeString(), s: UI17_OV_REFRESH_MS / 1000})) : ''}</p>`;
}
function setDeckLook(id, key, delta){
  const all = deckLooksAll(), l = Object.assign({}, deckLooksFor(id)); l[key] = Math.max(0, (l[key]|0) + delta); if(!l[key]) delete l[key];
  if(Object.keys(l).length) all[id] = l; else delete all[id];
}
function cardLookOf(m, uid, defId){
  if(!m || uid == null || !defId || !lookModeOk(m)) return '';
  m.cardLooks = m.cardLooks || {}; const k = String(uid), had = m.cardLooks[k];
  if(had && had.d === defId) return had.l || '';
  const used = {}; Object.values(m.cardLooks).forEach(x=>{ if(x && x.d === defId && x.l) used[x.l] = (used[x.l]||0) + 1; });
  const l = deckLooksFor(defId, m.myDeckCountsAtStart || myDeckCounts); let look = '';
  for(const key of Object.keys(l)){ if((used[key]||0) < l[key]){ look = key; break; } }
  m.cardLooks[k] = {d: defId, l: look}; return look;
}
function carryLooksAfterPlays(m, pid, handBefore, events){
  if(!m || !lookModeOk(m) || pid !== localPid(m) || !Array.isArray(handBefore) || !Array.isArray(events)) return;
  const pl = m.players && m.players[pid]; if(!pl) return;
  const side = m.sideOf ? m.sideOf(pid) : (pid === 1 ? 'A' : 'B');
  const still = new Set((pl.hand || []).map(h=> h.uid)), gone = handBefore.filter(h=> h && !still.has(h.uid));
  events.forEach(ev=>{
    if(!ev || ev.type !== 'play' || ev.leader || ev.side !== side || ev.uid == null) return;
    const looks = m.cardLooks || {};
    let i = gone.findIndex(h=> h.defId === ev.defId && looks[String(h.uid)]); if(i < 0) i = gone.findIndex(h=> h.defId === ev.defId);
    if(i < 0) return;
    const [h] = gone.splice(i, 1); carryCardLook(m, h.uid, ev.uid, ev.defId);
  });
}
function deckCopyPicks(id){ const all = deckLooksAll(), p = all['~picks'] && all['~picks'][id]; const a = myCardCopies[id] || [];
  return Array.isArray(p) ? p.filter(u=> a.some(c=> c && c.uid === u)) : []; }
function deckCopyUidsFor(id, n){
  const a = myCardCopies[id] || [], out = deckCopyPicks(id).slice(0, Math.max(0, n));
  copyOrder(id).forEach(i=>{ if(out.length < n && a[i] && a[i].uid && !out.includes(a[i].uid)) out.push(a[i].uid); });
  return out;
}
function neFanLater(){ if(!neFanState) return; clearTimeout(neFanState.t); neFanState.t = setTimeout(neFanClose, 260); }
function ui35SetDeckView(v){ deckCardView = v === 'compact' ? 'compact' : 'full'; try{ localStorage.setItem(UI35_DECK_VIEW_KEY, deckCardView); }catch(e){} }
function leaderWidgetHTML(m){
  if(!m.leaderDefId) return '';
  if(m.leaderUid!=null) return '';
  const defs = getCardDefs();
  const d = defs[m.leaderDefId];
  if(!d) return '';
  if(m.caged){ const me = m.players[myPidInMatch(m)]; if(me && me.leaderFreed) return '';
    return `<div class="leader-widget is-caged-leader" id="leaderWidget" data-defid="${m.leaderDefId}" title="Your leader is caged on the enemy board, 4 to the right. Break the cage (${m.caged.hp} HP) to free it.">
      ${cardTileHTML(d, {extraClass:'leader-card-face', inPlay:true, size:'compact'  })}<div class="leader-ribbon">⛓️ Caged</div></div>`; }
  const cost = m.engine.costOfCard(m.leaderDefId);
  const ribbon = cost>0 ? `${cost}🪵` : '';
  const afford = (()=>{ try{ return m.engine.canPlay(m.players[myPidInMatch(m)], m.leaderDefId, null); }catch(e){ return true; } })();
  return `<div class="leader-widget summonable ${afford ? '' : 'is-unaffordable'} ${m.tutorialHighlight && m.tutorialHighlight === m.leaderDefId ? 'tut-highlight' : ''}" id="leaderWidget" data-defid="${m.leaderDefId}" draggable="true" tabindex="0" role="button" aria-label="${escapeAttr('👑 ' + d.name)}">
    ${cardTileHTML(d, {extraClass:'leader-card-face', inPlay:true, size:'compact'  })}
    <div class="leader-ribbon">👑${ribbon ? ' ' + ribbon : ''}</div>
  </div>`;
}
function showFacingAll(uids){ clearFacing(); (uids || []).forEach(u=> showFacing(u, {keep:true})); }
function boardDrag(e){
  const m = matchState, d = m && !m.over ? heldCardDef() : null, bf = document.getElementById('battlefieldEl'), row = ownRowEl(m), el = e.target; if(!d || !bf || !row || !el || !el.closest) return null;
  const f = bf.getBoundingClientRect(), on = e.clientX > f.left - 24 && e.clientX < f.right + 24 && e.clientY > f.top && e.clientY < f.bottom && !el.closest('#handStrip, #leaderWidgetWrap, .discardzone, .reserve-row');
  const why = boardDropWhy(m, d, on, e.clientY < f.top + f.height / 2); return {m, d, row, why, send: on && !why && !row.contains(el)};
}
function showPlacementPreview(row, side){
  const m = matchState; if(!m) return;
  if(isSlotMatch(m)) return;
  const draggedTile = document.querySelector('#handStrip .card-tile.dragging, #leaderWidget.dragging');
  if(!draggedTile) return;
  const defs = getCardDefs(), d = defs[draggedTile.getAttribute('data-defid')];
  if(!d) return;
  if(placementPreview && placementPreview.row===row && placementPreview.side===side) return;
  if(placementPreview){ if(placementPreview.ghostEl && placementPreview.ghostEl.parentElement) placementPreview.ghostEl.remove(); placementPreview = null; }
  const me = m.players[viewerHandPid(m)];
  const actualSide = me.row.center.length===0 ? 'center' : side;
  const doFlip = hasGsap() && typeof Flip!=='undefined';
  let flipState = null;
  if(doFlip) flipState = Flip.getState(row.querySelectorAll('.board-card[data-flip-id]'), {props:'opacity'});
  const ghost = document.createElement('div');
  ghost.className = 'board-card ghost-preview';
  ghost.setAttribute('data-flip-id', '__placement_ghost__');
  const [rA, rB] = rarityStops(d.rarity||'common');
  ghost.innerHTML = `<div class="card-tile ${cardFrameClasses(d, {})} ${rarityTierClass(d.rarity)} ${biomeClass(d)}" style="--rarity-a:${rA}; --rarity-b:${rB}">
    ${d.wait>0?`<div class="waitbadge" title="Wait — turns before it can act after being played">${pipsHTML('⏳', d.wait, 'wait')}</div>`:''}
    <div class="ico">${cardIcoHTML(d)}</div><div class="rarity-band"></div>${nmHTML(d.name||'', null, d.wait)  }
    <div class="stats"><span class="atk${atkPlateCls(d)}${(Number(d.attack)||0) <= 0 ? ' is-atk-zero' : ''}"><i class="sg">${atkGlyphOf(d)}</i>${cfNum(d.attack)}</span><span class="hp"><i class="sg">❤</i>${cfNum(d.health)}</span>${armorRowOf(d)}</div>
  </div>`;
  if(actualSide==='center'){
    const centerSlot = row.querySelector('.center-slot-empty');
    if(centerSlot) centerSlot.replaceWith(ghost); else row.appendChild(ghost);
  } else if(actualSide==='left'){
    row.insertBefore(ghost, row.firstChild);
  } else {
    row.appendChild(ghost);
  }
  placementPreview = {row, ghostEl:ghost, side};
  if(doFlip) Flip.from(flipState, {duration:.22, ease:'power2.out'});
}
function spawnEntranceSettleMs(count, mult){
  const dur = entranceCardTweenDur(mult);
  const sharp = sharpBoard();
  const perCardTweenSec = sharp ? Math.max(.14, dur*0.85) + Math.max(.08, dur*0.25) - 0.02 : Math.max(.2, dur*0.85) + Math.max(.12, dur*0.4) - 0.02;
  const staggerTailSec = Math.max(0, (count||1)-1) * (sharp ? 0.03 : 0.05);
  return Math.round((staggerTailSec + perCardTweenSec) * 1000);
}
function initCoinMood(m){
  if(!m || !m.engine) return null;
  const fr = (()=>{ try{ return matchFieldRules(m) || {}; }catch(e){ return {}; } })(), fld = fieldEffectOf(m);
  const tr = (()=>{ try{ return terrainOfMatch(m); }catch(e){ return null; } })();
  if(fld === 'heatwave' || (tr && tr.rules && Number(tr.rules.eruption) > 0) || (typeof volcanoRulesOn === 'function' && volcanoRulesOn(fr))) return 'lava';
  const dk = matchDarkLevel(m); if(dk === 'pitch' || dk === 'absolute' || dk === 'dark') return 'dark';
  const tide = (()=>{ try{ return matchHasTide(m) && m.engine.getTide ? m.engine.getTide() : null; }catch(e){ return null; } })();
  if(tide === 'flow' || tide === 'high') return 'flood'; if(tide === 'ebb') return 'ebb';
  if(fld === 'frozen') return 'frost'; if(fld === 'rain') return 'rain'; if(fld === 'fog' || fr.misty) return 'mist';
  const ph = dayNightOn(m) ? m.engine.getPhase() : null;
  return ph === 'night' ? 'night' : ph === 'twilight' || ph === 'dawn' ? 'dusk' : ph === 'day' ? 'day' : null;
}
function measureBoardLean(inner, containerWidth){
  const r = inner.getBoundingClientRect(); const mid = r.left + r.width/2;
  const cards = [...inner.querySelectorAll('.board-card[data-uid]')].filter(el=> !el.classList.contains('empty-slot') && !el.classList.contains('center-slot-empty') && !el.classList.contains('slot-target'));
  if(cards.length < 1) return null;
  let sum = 0, minX = Infinity, maxX = -Infinity;
  cards.forEach(el=>{ const b = el.getBoundingClientRect(); sum += (b.left + b.width/2) - mid; minX = Math.min(minX, b.left - mid); maxX = Math.max(maxX, b.right - mid); });
  const cw = cards[0].getBoundingClientRect().width, rs = getComputedStyle(cards[0].parentElement || inner), gp = parseFloat(rs.columnGap || rs.gap) || 0;
  return {c: sum/cards.length, minX, maxX, W: containerWidth || r.width, colW: cw + gp};
}
function raidFrameKey(m){ const bf = document.getElementById('battlefieldEl'); let w = ''; try{ const sw = m && mb2SpanWindow(m); if(sw) w = ':w' + sw.lo + ',' + sw.hi; }catch(e){}
  return (window.innerWidth|0) + 'x' + (window.innerHeight|0) + ':' + ((m && m._slotRange)|0) + (bf ? ':' + Math.round(bf.clientWidth/4) + 'x' + Math.round(bf.clientHeight/4) : '') + w; }
function ui2UnitSpan(rowsList){
  let far = -1; (rowsList || []).forEach(rows=>{ if(rows) [...(rows.left||[]), ...(rows.center||[]), ...(rows.right||[])].forEach(c=>{ if(c && Number.isInteger(c.slot)) far = Math.max(far, Math.abs(c.slot)); }); });
  return far < 0 ? 1 : 2*far + 1;
}
function bfFramedCols(n){ if(!(n > 7)) return n; const t = Math.min(1, (n - 7) / 4); return 7 + 2 * t * (2 - t); }
function fitBattlefieldZoom(){
  const inner = document.getElementById('battlefieldInner');
  if(!inner) return;
  fightSafe(rzSync, 'rzSync');
  fightSafe(raidFightMineSync, 'raidFightMineSync');
  const mm = matchState, raid = !!(mm && mm.raidFull);
  if(fitBattlefieldZoom._match !== matchState){ fitBattlefieldZoom._match = matchState; battlefieldLeanX = 0;   clearTimeout(fitBattlefieldZoom._settleT); fitBattlefieldZoom._waitStart = 0; fitBattlefieldZoomNow(true); if(raid) mm._raidFrameKey = raidFrameKey(mm); return; }
  if(raid && mm._raidFrameKey === raidFrameKey(mm)) return;
  clearTimeout(fitBattlefieldZoom._settleT);
  if(!fitBattlefieldZoom._waitStart) fitBattlefieldZoom._waitStart = performance.now();
  const tick = ()=>{
    if(boardAnimationsBusy() && performance.now() - fitBattlefieldZoom._waitStart < 2200){ fitBattlefieldZoom._settleT = setTimeout(tick, 110); return; }
    fitBattlefieldZoom._waitStart = 0;
    fitBattlefieldZoomNow(false);
    if(raid && matchState === mm) mm._raidFrameKey = raidFrameKey(mm);
    fightSafe(rzSync, 'rzSync');
  };
  fitBattlefieldZoom._settleT = setTimeout(tick, 140);
}
function rzOpenZ(g){ const k = rzSaved(); return k == null ? g.zmax : g.lo + k * (g.zmax - g.lo); }
function rzGeom(m){
  const inner = document.getElementById('battlefieldInner'), bf = document.getElementById('battlefieldEl'); if(!inner || !bf) return null;
  const s0 = inner.style.scale, t0 = inner.style.translate; inner.style.scale = ''; inner.style.translate = '';
  try{
    const br = bf.getBoundingClientRect(), F = {l: br.left + bf.clientLeft, t: br.top + bf.clientTop, w: bf.clientWidth, h: bf.clientHeight};
    const cs = getComputedStyle(bf); F.t += parseFloat(cs.paddingTop) || 0; F.h -= (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    const ir = inner.getBoundingClientRect(), O = {x: br.left + bf.clientLeft + inner.offsetLeft + inner.offsetWidth / 2, y: br.top + bf.clientTop + inner.offsetTop};
    const r = id=>{ const e = document.getElementById(id); if(!e) return null; const q = e.getBoundingClientRect(); return q.height ? q : null; };
    const re = r('rowEnemy'), rm = r('rowMine'), e1 = r('resEnemy1'), m1 = r('resMine1');
    let top = ir.top, bot = ir.bottom;
    const has2 = e=> !!(e && e.querySelector && e.querySelector('.board-card')), g1 = document.getElementById('resEnemy1'), g2 = document.getElementById('resMine1');
    if(re && rm){ top = re.top - (has2(g1) ? 0.5 * (e1 ? e1.height : re.height) : 0); bot = rm.bottom + (has2(g2) ? 0.5 * (m1 ? m1.height : rm.height) : 0); }
    { const k = rzBackRow(m), eb = k ? r('resEnemy' + k) : null; if(eb) top = Math.min(top, eb.top); }
    const xs = [...document.querySelectorAll('#battlefieldInner .board-card[data-uid]')].map(c=>{ const q = c.getBoundingClientRect(); return q.width ? q.left + q.width / 2 : null; }).filter(v=> v != null);
    const xc = xs.length ? (Math.min(...xs) + Math.max(...xs)) / 2 : ir.left + ir.width / 2;
    const band = Math.max(40, bot - top), fit = Math.min(RZ_MAXZ, F.h / band), lo = m.raidFull ? RZ_RAID_OUT : rzBackRow(m) ? Math.max(RZ_MINZ, Math.min(1, fit)) : 1;
    return {F, O, L: ir.left, R: ir.right, T: ir.top, B: ir.bottom, top, bot, xc, zmax: Math.max(lo, fit), lo};
  } finally { inner.style.scale = s0; inner.style.translate = t0; }
}
function raidFightMineSync(){
  const m = matchState, bf = document.getElementById('battlefieldEl'); if(!bf) return;
  let c = bf.querySelector(':scope > .raid-fight-mine');
  if(!m || !m.raidFull || m.over || !m.raidDef || !RaidM || !m.players){ if(c) c.remove(); return; }
  const rank = raidFightRank(m), hq = m.players[2].hq, dealt = Math.max(0, (m.raidCastleStart || 0) - Math.max(0, hq.hp));
  const part = (m.raidDef.parts || []).find(p=> p.id === m.raidPart), dmg = RaidM.contributionFor(m.raidDef, dealt, hq.hp <= 0, part, rank);
  if(!c){ c = document.createElement('div'); c.className = 'raid-fight-mine'; c.setAttribute('role', 'status'); bf.appendChild(c); }
  c.innerHTML = `${rank ? `<span class="rank-hex rank-${escapeAttr(rank)}" aria-label="${escapeAttr(TX('results.raid-rank', {rank}))}"><i></i><b>${escapeHtml(rank)}</b></span>` : ''}<span class="rfm-dmg"><b>${Math.round(dmg).toLocaleString(raidLocale())}</b><small>${escapeHtml(TX('ui.raid2-damage'))}</small></span>`;
}
function rc1InRitual(c){ try{ const m = matchState; if(!c || !m || !m.engine || !m.engine.inRitual || !m.players) return false;
  const d = getCardDefs()[c.defId]; if(!(d && d.effects && d.effects.ritual)) return false;
  const live = c.ritualBase ? c : [m.players[1], m.players[2]].flatMap(pl=> pl ? [...pl.row.left, ...pl.row.center, ...pl.row.right] : []).find(x=> x && x.uid === c.uid);
  return !!(live && live.ritualBase && m.engine.inRitual(live, m.players)); }catch(e){ return false; } }
function rc1ChainPipsHTML(c){ const n = c && c.chained ? Math.max(0, c.chains || 0) : 0; if(!n) return '';
  return `<div class="shell-up chain-pips" title="${escapeAttr(TX('ui.rc1-chain-tip', {n}))}">${'<i></i>'.repeat(Math.min(6, n))}</div>`; }
function isFieryDef(d){ return !!(d && (d.dmgType==='heat' || (d.archetypes||[]).includes('Volcanic'))); }
function localPid(m){ return (m && m.mode==='liveRanked') ? (m.liveMySeat||1) : 1; }
function fogSyncLayer(m){
  const inner = document.getElementById('battlefieldInner'); if(!inner) return;
  let layer = inner.querySelector(':scope > .fog-layer');
  const F = m && m._fog;
  if(!F){ if(layer) layer.remove(); inner.classList.remove('has-fog'); return; }
  const row = document.getElementById('rowEnemy'); if(!row) return;
  const range = m._slotRange || 0, cells = row.children;
  if(cells.length !== range * 2 + 1) return;
  inner.classList.add('has-fog');
  if(!layer){ layer = document.createElement('div'); layer.className = 'fog-layer'; layer.setAttribute('aria-hidden', 'true'); row.insertAdjacentElement('afterend', layer); }
  if(!fogVisHooked){ fogVisHooked = true; document.addEventListener('visibilitychange', ()=>{ const l = document.querySelector('.fog-layer'); if(l) l.classList.toggle('is-paused', document.hidden); }); }
  layer.classList.toggle('is-paused', document.hidden);
  layer.style.left = row.offsetLeft + 'px'; layer.style.top = row.offsetTop + 'px'; layer.style.width = row.offsetWidth + 'px'; layer.style.height = row.offsetHeight + 'px';
  const want = new Map();
  for(let i = 0; i < cells.length; i++){ const slot = i - range; if(F.reach.has(slot)) continue;
    const cell = cells[i], uid = cell.getAttribute && cell.getAttribute('data-uid');
    const seenHere = uid != null && !F.fogged.has(Number(uid));
    want.set(slot, {left: cell.offsetLeft, width: cell.offsetWidth, clear: !!seenHere}); }
  const have = new Map([...layer.children].map(b=> [Number(b.dataset.slot), b]));
  have.forEach((b, slot)=>{ if(!want.has(slot)){ b.classList.add('is-clear'); if(!b._rm) b._rm = setTimeout(()=>{ if(b.classList.contains('is-clear')) b.remove(); }, 950); } });
  want.forEach((w, slot)=>{
    let b = have.get(slot);
    if(!b){ b = document.createElement('i'); b.className = 'fog-bank'; b.dataset.slot = String(slot); layer.appendChild(b); }
    else if(b._rm){ clearTimeout(b._rm); b._rm = 0; }
    const pad = Math.round(w.width * 0.28);
    b.style.left = (w.left - pad) + 'px'; b.style.width = (w.width + pad * 2) + 'px';
    b.classList.toggle('is-clear', w.clear);
  });
  row.querySelectorAll('.fog-veil.is-clearing').forEach(v=>{ if(!v._t){ v._t = setTimeout(()=>{ try{ v.remove(); }catch(e){} }, FOG_CLEAR_MS + 80); } });
}
function changelingDisguiseFor(c, defs, ownerPid){
  const m = matchState; if(!m || !c || c.cageOf) return null;
  const d = defs[c.defId]; if(!d || !d.effects || !d.effects.changeling) return null;
  const viewer = viewerHandPid(m); if(!ownerPid || ownerPid === viewer) return null;
  if(m.unmasked && m.unmasked.has(String(c.uid))) return null;
  const mine = m.players && m.players[viewer];
  if(mine && ['left','center','right'].some(l=> (mine.row[l]||[]).some(x=> x.hp>0 && ((defs[x.defId]||{}).effects||{}).keenEye))) return null;
  if(!changelingDisguisePool){
    changelingDisguisePool = Object.values(defs).filter(x=> x && x.rarity==='common' && !x.cardType && !(x.effects && (x.effects.changeling || x.effects.leader)) && !(x.archetypes||[]).some(a=> a==='Structure' || a==='Leader') && x.art && x.id.indexOf('ghost')<0).map(x=> x.id).sort();
  }
  const pool = changelingDisguisePool; if(!pool.length) return null;
  let h = 7; String(c.uid).split('').forEach(ch=> h = (h*31 + ch.charCodeAt(0)) >>> 0);
  return pool[h % pool.length];
}
function fightTreatmentKind(pid){ const m = matchState; if(!m || pid!==2 || m.mode!=='conquest' || !m.conquestNode) return ''; return nodeTreatmentKind((findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node || m.conquestNode); }
function vis4ShieldCount(el, from, to, gone){
  if(!el) return; if(el._vis4t) clearInterval(el._vis4t);
  const steps = Math.max(1, from - to), ms = Math.max(40, Math.min(60, Math.round(350 / steps))); let n = from;
  const fin = ()=>{ ui11ShieldSet(el, to); el.classList.toggle('is-one', to === 1 || (!!gone && from <= 1));   el.classList.remove('vis3-shield-pop'); void el.offsetWidth; el.classList.add('vis3-shield-pop');
    if(gone){ el.classList.add('vis4-shield-zero'); setTimeout(()=>{ el.classList.remove('vis3-shield-pop'); el.classList.add('vis4-shield-out'); setTimeout(()=> ui11ShieldChipGone(el), 470); }, 420); } };
  if(reducedMotion() || steps <= 1){ fin(); return; }
  el._vis4t = setInterval(()=>{ n -= 1; if(n <= to){ clearInterval(el._vis4t); el._vis4t = null; fin(); return; } ui11ShieldSet(el, n); }, ms);
}
function eng15CowerChip(e, on){
  const v = e && e.cower, n = typeof v === 'number' && v > 0 ? Math.round(v) : 0;
  const tip = n ? TX(on ? 'ui.eng15-cower-live' : 'ui.eng15-cower-tip', {n}) : `Cower (${v === 'flee' ? 'Flee' : 'Shell'}): hit last turn, it ${v === 'flee' ? 'backs off' : 'hides'} this turn`;
  const lit = on ? ' style="color:#2a7fc0;background:rgba(90,180,255,.28);border-radius:999px;box-shadow:0 0 0 1.5px rgba(108,200,255,.9),0 0 8px rgba(108,200,255,.6);padding:0 2px"' : '';
  return `<span class="ab-cower${on ? ' cower-live' : ''}" title="${escapeAttr(tip)}"${lit}>${iconHTML('cower', '🫣')}${on && n ? `<small class="cower-n">🛡${n}</small>` : ''}</span>`;
}
function bountyBubbleHTML(c, d, pid){
  const n = bountyN(d.effects);
  if(!n || !matchState || pid==null || pid===viewerHandPid(matchState)) return '';
  return `<div class="bounty-bubble is-short" aria-hidden="true"><b>+${n > 1 ? n : ''}🪵</b></div>`;
}
function clipLightsToBoard(bf){
  bf = bf || document.getElementById('battlefieldEl'); if(!bf) return;
  const pools = bf.querySelectorAll('.board-card .unit-light, .board-card .fxb-pool'); if(!pools.length) return;
  const B = bf.getBoundingClientRect(); if(!B.width) return;
  const rad = parseFloat(getComputedStyle(bf).borderTopLeftRadius) || 0;
  const plan = [...pools].map(p=>{
    const R = p.getBoundingClientRect(), w = p.offsetWidth, h = p.offsetHeight; if(!R.width || !w || !h) return null;
    const sx = R.width / w, sy = R.height / h;
    const t = Math.max(0, (B.top - R.top) / sy), l = Math.max(0, (B.left - R.left) / sx), b = Math.max(0, (R.bottom - B.bottom) / sy), r = Math.max(0, (R.right - B.right) / sx);
    return [p, (t || l || b || r) ? `inset(${t.toFixed(1)}px ${r.toFixed(1)}px ${b.toFixed(1)}px ${l.toFixed(1)}px round ${(rad / sx).toFixed(1)}px)` : ''];
  });
  plan.forEach(x=>{ if(x && x[0].style.clipPath !== x[1]) x[0].style.clipPath = x[1]; });
}
function bountyPeek(){
  clearTimeout(bountyPeekTimer);
  document.body.classList.add('bounty-peek');
  bountyPeekTimer = setTimeout(()=> document.body.classList.remove('bounty-peek'), 3000);
}
function evoHeldHandUid(){
  const m = matchState; if(!m || m.over || m.resolving) return null;
  if(m.selectedUid != null) return m.selectedUid;
  const t = (bwPressedCard && bwPressedCard.isConnected) ? bwPressedCard : document.querySelector('#handStrip .card-tile.dragging');
  const u = t && t.getAttribute('data-handuid'); return u != null && u !== '' ? Number(u) : null;
}
function devilryDropOnto(targetUid, handUid){
  const m = matchState; if(!m || m.over || m.resolving || m.mode==='liveRanked') return false;
  const pid = myPidInMatch(m), pl = m.players[pid], defs = getCardDefs();
  const tgt = [...pl.row.left, ...pl.row.center, ...pl.row.right].find(c=> c.uid===targetUid); if(!tgt) return false;
  const h = pl.hand.find(x=> x.uid===handUid); if(!h) return false;
  const td = defs[tgt.defId] || {}, hd = defs[h.defId] || {}, te = td.effects || {};
  const ev = [];
  let done = false;
  if(hd.cardType==='equipment'){
    if(m.engine.equip(m.players, m.sideOf, pid, targetUid, handUid, m.stats, ev)){
      ev.forEach(x=>{ pushLog(x); try{ renderVfxForEvent(x); }catch(e){} });
      try{ SoundKit.anvil ? SoundKit.anvil() : (SoundKit.coin && SoundKit.coin()); }catch(e){}
      setTimeout(()=>{ const el = boardCardEl(targetUid); if(el){ floatText(el, `⚒️ ${hd.name}`, 'buff'); try{ if(window.SkillFX && SkillFX.shieldUp) SkillFX.shieldUp(el); }catch(e){} } }, 60);
      m.selectedUid = null; renderMatchUI(); return true;
    }
    battleToast(tgt.equipment ? TX('toast.already-carries', {name: td.name, v2: (defs[tgt.equipment]||{}).name || 'equipment'}) : pl.playedThisTurn ? TX('toast.equipping-uses-your-play-for-the') : TX('toast.not-enough-lumber-to-equip', {name: hd.name}), 'warn');
    return true;
  }
  if(hd.darkSummon && te.sacrifice) done = m.engine.sacrificeSummon(m.players, m.sideOf, pid, handUid, targetUid, m.stats, ev);
  else if(te.devour && !tgt.devoured) done = m.engine.devour(m.players, m.sideOf, pid, targetUid, handUid, m.stats, ev);
  if(!done){
    if(te.devour && tgt.devoured) battleToast(TX('toast.has-already-devoured', {name: td.name}), 'warn');
    else if(te.devour && pl.playedThisTurn) battleToast(TX('toast.devouring-uses-your-play-for-the'), 'warn');
    else if(te.sacrifice && hd.darkSummon) battleToast(TX('toast.can-t-summon-over-right-now', {name: hd.name, name2: td.name}), 'warn');
    return te.devour || (te.sacrifice && hd.darkSummon);
  }
  ev.forEach(x=>{ pushLog(x); try{ renderVfxForEvent(x); }catch(e){} });
  if(ev.some(x=> x.type==='devour')){ try{ SoundKit.coin && SoundKit.coin(); }catch(e){} setTimeout(()=>{ const el = boardCardEl(targetUid); if(el){ floatText(el, ev.find(x=> x.type==='devour').attack ? `🫦 +${ev.find(x=> x.type==='devour').attack}/+${ev.find(x=> x.type==='devour').health}` : '🫦', 'gold'); shakeEl(el); } }, 60); }
  renderMatchUI();
  return true;
}
function fix9ArrivalShown(m, pre, events){
  if(!m || !m.players || !Array.isArray(events)) return;
  const dmg = new Map(), dead = new Set(events.filter(ev=> ev && ev.type==='death' && ev.uid != null).map(ev=> String(ev.uid)));
  events.forEach(ev=>{ if(ev && ev.type==='hit' && ev.targetUid != null && (ev.dmg||0) > 0) dmg.set(String(ev.targetUid), (dmg.get(String(ev.targetUid))||0) + ev.dmg); });
  if(!dmg.size) return;
  m._arrivalShown = m._arrivalShown || new Map();
  [1,2].forEach(pid=>{ const pl = m.players[pid]; if(!pl || !pl.row) return;
    ['left','center','right'].forEach(lane=> (pl.row[lane]||[]).forEach(c=>{ if(!c || c.gap || c.uid == null) return; const u = String(c.uid);
      if(dead.has(u) || !dmg.has(u) || !(c.hp > 0)) return; const was = pre && pre.get(u), had = m._arrivalShown.get(u);
      const hp = had ? had.hp + dmg.get(u) : was && was.hp != null ? Math.max(c.hp, was.hp) : c.hp + dmg.get(u);
      m._arrivalShown.set(u, Object.assign({}, c, {hp: Math.min(Math.max(c.maxHp || hp, c.hp), hp)})); })); });
}
function showPrayerOfferPicker(pl, uid, onPick){
  const defs = getCardDefs(), hc = pl.hand.find(h=> h.uid===uid), d = hc && defs[hc.defId]; if(!d) return;
  let ov = document.getElementById('prayerOfferOverlay');
  if(!ov){ ov = document.createElement('div'); ov.id = 'prayerOfferOverlay'; ov.className = 'modal-overlay'; document.body.appendChild(ov); }
  const others = pl.hand.filter(h=> h.uid!==uid);
  ov.innerHTML = `<div class="modal prayer-offer" role="dialog" aria-label="Offer a card">
    <div class="modal-head-row"><h2>🙏 Offer a card</h2><button class="modal-close-btn" data-po-close aria-label="Cancel">✕</button></div>
    <p class="panel-sub">${escapeHtml(TX('ui.prayer-offer-sub', {name: d.name, need: d.prayerReq, have: matchState.engine.prayerOf(pl)}))}</p>
    <div class="pray-grid">${others.map(h=> `<button type="button" class="pray-card" data-po="${h.uid}" title="Exile ${escapeAttr((defs[h.defId]||{}).name||'')}">${cardTileHTML(defs[h.defId], {inPlay:true})}</button>`).join('')}</div>
  </div>`;
  ov.hidden = false;
  const close = ()=>{ ov.hidden = true; ov.innerHTML = ''; };
  ov.querySelector('[data-po-close]').onclick = close;
  ov.onclick = e=>{ if(e.target===ov) close(); };
  ov.querySelectorAll('[data-po]').forEach(b=> b.onclick = ()=>{ const off = Number(b.dataset.po); close(); onPick(off); });
}
function showPitchBadge(defId){
  const z = document.getElementById('dropDiscard'); if(!z || !defId) return;
  if(!pitchAllowedIn(matchState)) return;
  z.classList.add('pitch-ready');
  const {resource, amount} = pitchYieldOf(defId);
  const meta = PITCH_RESOURCE_META[resource] || PITCH_RESOURCE_META.lumber;
  let b = z.querySelector('.pitch-badge');
  if(!b){ b = document.createElement('span'); b.className = 'pitch-badge'; b.setAttribute('aria-hidden','true'); z.appendChild(b); }
  const spent = pitchSpentNow(); b.classList.toggle('is-spent', spent); z.classList.toggle('pitch-spent', spent);
  b.innerHTML = spent ? `<b>+${amount} ${meta.glyph}</b><small>${_t('Already pitched')}</small>` : `<b>+${amount} ${meta.glyph}</b><small>${escapeHtml(RESOURCE_LABEL[resource] || 'Lumber')}</small>`;
}
function dbgOn(){ return typeof cloudCardAdmin !== 'undefined' && cloudCardAdmin === true; }
async function skipTurn(){
  const m = matchState; if(!m) return;
  if(m.resolving){ fightLockNet(m); return; }
  if(m.awaitingPass) return;
  if(m._committing && !m._coachWait && !ui27Away() && performance.now() - ui27BackAt > 3000 && performance.now() - (m._committingAt || 0) > 8000){ dbgJ('net', Object.assign({lock: 'committing'}, dbgLock(m))); m._committing = null; dbgUpload('net'); }
  if(m.coop){ gdClaim({kind:'pass'}); return; }
  recordFightAction(m, {a:'pass'});
  if(m.mode==='liveRanked'){
    if(m.liveRole==='peer'){
      if(activePlayerId(m)!==m.liveMySeat) return;
      sendLiveIntent({type:'skipTurn', fromSeat:m.liveMySeat});
      return;
    }
    if(!m.liveReplaying && activePlayerId(m)!==m.liveMySeat) return;
  }
  const activePid = activePlayerId(m);
  await afterPlayerAction(activePid, {pass: true});
}
function fieldResourcesHTML(m){ return fieldResSideHTML(m, true) + fieldResSideHTML(m, false); }
function crackStage(hp, maxHp){ const f = maxHp>0 ? hp/maxHp : 1; return f<=0.15 ? 3 : f<=0.33 ? 2 : f<=0.66 ? 1 : 0; }
function isLowHp(c){ return !!(c && c.maxHp>0 && c.hp/c.maxHp<=0.25); }
function pl2SetStat(el, html, opts){
  if(!el) return; opts = opts || {};
  const before = pl2StatNum(el), prev = PL2_BOUNCE.get(el);
  if(prev){ try{ prev.kill(); }catch(e){} PL2_BOUNCE.delete(el); }
  const write = ()=>{ el.innerHTML = html; };
  const tmp = document.createElement('span'); tmp.innerHTML = html; const after = pl2StatNum(tmp);
  const bounce = !opts.quiet && before != null && after != null && after !== before && (opts.any || after > before)
    && hasGsap() && !reducedMotion() && (typeof fxAtLeast !== 'function' || fxAtLeast('low')) && el.isConnected;
  if(!bounce){ write(); return; }
  const old = pl2WrapNum(el); if(!old){ write(); return; }
  const g = gsap, tl = g.timeline({onComplete: ()=> PL2_BOUNCE.delete(el)});
  PL2_BOUNCE.set(el, tl);
  tl.to(old, {scale:.78, duration:.08, ease:'power2.in', transformOrigin:'50% 60%'});
  tl.add(()=>{ write(); const nu = pl2WrapNum(el); if(!nu){ tl.kill(); PL2_BOUNCE.delete(el); return; }
    el.classList.remove('pl2-bump'); void el.offsetWidth; el.classList.add('pl2-bump'); setTimeout(()=> el.classList.remove('pl2-bump'), 650);
    g.timeline().set(nu, {scale:.78, transformOrigin:'50% 60%'})
      .to(nu, {scale:1.38, duration:.11, ease:'power2.out'})
      .to(nu, {scale:.9, duration:.11, ease:'sine.inOut'})
      .to(nu, {scale:1.12, duration:.1, ease:'sine.inOut'})
      .to(nu, {scale:.97, duration:.1, ease:'sine.inOut'})
      .to(nu, {scale:1, duration:.12, ease:'sine.out', clearProps:'transform'}); });
}
function pl2InspireBurst(card, opts){
  opts = opts || {};
  const tile = card && (card.querySelector('.card-tile') || card); if(!tile || !tile.isConnected) return null;
  if(typeof fxAtLeast === 'function' && !fxAtLeast('low') && !opts.force) return null;
  const host = document.createElement('div'); host.className = 'pl2-insp'; host.setAttribute('aria-hidden', 'true');
  host.innerHTML = '<i class="pl2-insp-ring"></i><b class="pl2-insp-horn">📯</b><i class="pl2-insp-note">♪</i><i class="pl2-insp-note">♫</i><i class="pl2-insp-note">♪</i>';
  document.body.appendChild(host);
  const place = ()=>{ if(!tile.isConnected) return; const r = tile.getBoundingClientRect(); host.style.transform = `translate(${(r.left + r.width/2).toFixed(1)}px, ${(r.top - Math.min(30, r.height*.2)).toFixed(1)}px)`; };
  place();
  const horn = host.querySelector('.pl2-insp-horn'), ring = host.querySelector('.pl2-insp-ring'), notes = [...host.querySelectorAll('.pl2-insp-note')];
  if(!hasGsap() || reducedMotion()){ host.classList.add('is-still'); setTimeout(()=> host.remove(), 650); return host; }
  const g = gsap, tl = g.timeline({onUpdate: place, onComplete: ()=> host.remove()});
  tl.fromTo(horn, {scale:.3, opacity:0, rotation:-8, y:4}, {scale:1, opacity:1, rotation:0, y:0, duration:.09, ease:'back.out(3)'}, 0);
  tl.to(horn, {keyframes:[{rotation:-17, duration:.06}, {rotation:15, duration:.07}, {rotation:-12, duration:.07}, {rotation:9, duration:.07}, {rotation:-5, duration:.06}, {rotation:0, duration:.05}]}, .09);
  tl.to(horn, {scale:1.95, y:-10, duration:.38, ease:'sine.inOut'}, .09);
  tl.to(horn, {scale:2.25, y:-24, opacity:0, duration:.22, ease:'power1.in'}, .47);
  tl.fromTo(ring, {scale:.25, opacity:.9}, {scale:1.7, opacity:0, duration:.5, ease:'power2.out'}, .06);
  notes.forEach((n, i)=>{ const a = (-150 + i*60) * Math.PI / 180, d = 30 + i*5;
    tl.fromTo(n, {x:0, y:0, opacity:0, scale:.5, rotation:0}, {x:Math.cos(a)*d, y:Math.sin(a)*d - 6, opacity:1, scale:1, rotation:(i - 1)*25, duration:.26, ease:'power2.out'}, .12 + i*.03);
    tl.to(n, {y:'-=12', opacity:0, duration:.26, ease:'power1.in'}, .38 + i*.03); });
  return host;
}
async function resolveRound(opts){
  const m = matchState; const r0 = m ? m.round : 0;
  try{ return await resolveRoundCore(opts); }
  catch(e){ try{ console.error('[fight] resolveRound failed', e); }catch(_){} dbgJ('error', {where: 'resolveRound', msg: String(e && e.message || e).slice(0, 300)}); fightRecoverRound(m, r0); }
}
function fightRecoverRound(m, r0){
    if(!m || matchState !== m) return;
    m._rrGen = (m._rrGen || 0) + 1;
    m.resolving = false; m._upkeep = false; m._coachWait = false; m.replayRows = null; m.ending = false; try{ raidReplayReserveEnd(m); }catch(e){}
    try{ document.documentElement.classList.remove('bw-resolving', 'bw-upkeep', 'bw-coach-wait'); hideUpkeepChip(); syncFightTimeScale(m); }catch(_){}
    if(!m._rrCombatDone) m._rrFails = (m._rrFails||0) + 1;
    if(m.over || !m._rrCombatDone || m.round !== r0) { fightSafe(renderMatchUI, 'renderMatchUI'); return; }
    const dead = [1, 2].filter(p=> m.players[p] && m.players[p].hq && m.players[p].hq.hp <= 0);
    if(dead.length && m.forcedWinner == null && !m.dungeon){
      m.forcedWinner = dead.length === 2 ? 0 : (dead[0] === 1 ? 2 : 1);
      setTimeout(()=>{ if(matchState === m && !m.over) resolveRound({manual:true, run:()=> true}); }, 0);
      return;
    }
    [1, 2].forEach(p=>{ m.players[p].playedThisTurn = false; m.players[p].discardUsedThisTurn = false; });
    if(m.mode==='pc' || m.mode==='liveRanked'){ m.turnDone = {1:false, 2:false}; m.active = m.mode==='liveRanked' ? liveFirstSeat(m.round + 1) : 1; }
    m.round += 1;
    const ev = [];
    fightSafe(()=>{ if(m.engine.roundStart && m.mode!=='tutorial' && m.mode!=='liveRanked') m.engine.roundStart(m.players, m.round, m.sideOf || (id=> id===1?'A':'B'), m.stats, ev); }, 'roundStart');
    fightSafe(()=>{ m.engine.draw(m.players[1], 1, 'A', m.stats, ev); m.engine.draw(m.players[2], 1, 'B', m.stats, ev); }, 'draw');
    if(m._rogueRng) m._rogueRng.round(m.round);
    ev.forEach(x=> fightSafe(()=> pushLog(x)));
    fightSafe(renderMatchUI, 'renderMatchUI');
}
function roundEndClear(){ document.querySelectorAll('.dmg-float').forEach(e=> e.remove()); document.querySelectorAll('.env-card.is-firing, .env-card.is-firing-out').forEach(c=> c.classList.remove('is-firing', 'is-firing-out')); document.querySelectorAll('.env-shine').forEach(e=> e.remove()); }
function matchPhaseMatters(m){ try{ const pm = m && m.engine && m.engine.getPhaseMode ? m.engine.getPhaseMode() : null; if(pm === 'cycle' || pm === 'nightFirst') return true; }catch(e){} return matchHasPhaseCards(m); }
function tideTipLines(k){ return (skillHiddenNow('tide') ? TIDE_TIPS_HIDDEN : TIDE_TIPS)[k] || []; }
function fieldPipOf(row){ if(!row) return ''; if(FIELD_PIP[row.key]) return FIELD_PIP[row.key]; if(row.fkOn) return row.fkOn === 'round' ? '⏱' : row.fkOn === 'spawn' ? '⬆️' : '';   const g = row.bossGimmick && bossGimmickDefOf(row.bossGimmick); return g && g.every ? '⏱' : ''; }
function fieldEffectCardHTML(m){
  const id = fieldEffectOf(m), f = id && m.engine.getField(); if(!f) return '';
  const left = f.rounds != null ? ` · ${f.rounds} ${f.rounds===1 ? 'round' : 'rounds'} left` : '';
  const fr0 = matchFieldRules(m) || {}; if(id === 'fog' && Number(fr0.fogOdds) > 0) f.text = TX('ui.f3-fog-odds', {n: Number(fr0.fogOdds)});
  f.name = fieldGradeName(f.name, weatherGradeOf(id, fr0));
  const def = {id:'__field', name: f.name, icon: f.icon, art: fieldArtOf(FIELD_EFFECT_ART_KEY[id]), rarity:'common', field:{label: f.rounds != null ? `🌐 ${f.rounds} left` : '🌐 Field', title: f.text}};
  return matchFieldTileHTML(def, `field-weather env-card field-${id}`, `tabindex="0" data-fieldhover="1" aria-label="${escapeAttr('Field effect, ' + f.name + ': ' + f.text + left)}"`,
    `<div class="env-ribbon" aria-hidden="true">Environment</div>` + (FIELD_EVERY_ROUND.has(id) ? `<span class="env-pip" aria-label="Acts every round">⏱</span>` : ''));
}
function showSuddenDeathBanner(m, stage){
  stage = stage || 1;
  try{ const bf = document.getElementById('battlefieldEl'); if(bf) bf.classList.add('sudden-death'); }catch(e){}
  const raid = m.mode==='raidOnline' || m.mode==='raidOffline';
  const el = document.createElement('div');
  el.className = 'sudden-death-sign'; el.setAttribute('role','status');
  try{ SoundKit.suddenDeathSting(); Ambience.duck(0.3, 1400); }catch(e){}
  if(raid && stage >= 2) return;
  el.innerHTML = stage >= 2 ? `<div class="sds-title">☠️ Sudden death II</div><div class="sds-sub">Any damage to a bramble now destroys it.</div>`
    : `<div class="sds-title">☠️ Sudden death</div><div class="sds-sub">Any hit now kills a unit, even through Armor.${raid ? '' : ` From round ${SUDDEN_DEATH_CASTLE_ROUND}, any damage to a bramble destroys it.`}</div>`;
  document.body.appendChild(el);
  setTimeout(()=> el.classList.add('out'), 2600); setTimeout(()=> el.remove(), 3200);
}
function enemyIsSpent(m, events){
  const e = m.players[2];
  if(e.deck.length) return false;
  if(e.hand.some(h=> m.engine.canPlay(e, h.defId, h.uid))) return false;
  if(events.some(ev=> (ev.type==='hit' || ev.type==='hitHQ' || ev.type==='thorns') && ev.side==='B' && (ev.dmg||ev.amount||0) > 0)) return false;
  if(['left','center','right'].some(s=> e.row[s].some(c=> c && !c.gap && c.hp>0 && (c.wait||0) > 0))) return false;
  return true;
}
function coachHandEl(pred){
  const m = matchState; if(!m) return null;
  const me = m.players[1]; const defs = getCardDefs();
  const hc = me.hand.find(h=> defs[h.defId] && pred(defs[h.defId], h));
  return hc ? document.querySelector(`[data-handuid="${hc.uid}"]`) : null;
}
function tutLeaderCard(m){ if(!m || m.leaderUid == null) return null; const r = m.players[1].row; return [...r.left, ...r.center, ...r.right].find(c=> c.uid === m.leaderUid && c.hp > 0) || null; }
function passiveTipCandidates(){
  const m = matchState; if(!m) return [];
  const defs = getCardDefs(); const out = [];
  const me = m.players[1];
  out.push({id:'wait', html:'⏳ <b class="kw-jargon">Wait</b>: rounds until this card can attack. It goes down by 1 each round.', text:TX('coach.wait-rounds-until-this-card-can'),
    anchor:()=>{ const b = coachBoardEl(d=> (d.wait||0)>0, 1); const bw = b && b.querySelector('.wait-ring, .waitbadge, [class*="wait"]'); if(bw) return bw; const h = coachHandEl(d=> (d.wait||0)>0); return (h && h.querySelector('.waitbadge')) || b || h; }});
  out.push({id:'castle-passive', html:'🗼 Their bramble has a <b class="kw-jargon">passive</b> of its own. Rest your pointer on it (or press and hold) to read what it does.', text:TX('coach.their-castle-has-a-passive-of'),
    anchor:()=>{ const c = m.players[2] && m.players[2].character; return (c && c.effects && Object.keys(c.effects).length) ? hqTileEl('B') : null; }});
  out.push({id:'leader', text:TX('coach.your-leader-drag-it-onto-the'), anchor:()=> document.querySelector('#leaderWidget.summonable')});
  out.push({id:'handLimit', text:TX('coach.you-can-hold-5-cards-extra'), anchor:()=> me.hand.length>=5 ? document.getElementById('handStrip') : null});
  Registry.skills().filter(sd=> sd.key !== 'leader' && !sd.retired && !skillHiddenNow(sd.key)).forEach(sd=>{
    const desc = (()=>{ const p = PASSIVE_DEFS.find(x=> x.key === sd.key), at = v=>{ try{ return p ? skillText(p, v, {}) : sd.desc(v); }catch(e){ try{ return sd.desc(v); }catch(_){ return ''; } } }; return ui23NoNumbers(at(1), at(2)); })();
    const dayNightLesson = /^(diurnal|nocturnal|crepuscular)/.test(sd.key);
    out.push({id:'skill-'+sd.key, text:`✨ ${sd.label}: ${desc}`, anchor:()=> (dayNightLesson && !phasePillShows(m)) ? null : coachBoardEl(d=> d.effects && sd.get(d.effects)!==undefined)});
  });
  STATUS_TIPS.forEach(t=> out.push({id:t.id, text:t.text, anchor:()=>{
    for(const p of [1,2]){ const r = m.players[p].row; const c = [...r.left,...r.center,...r.right].find(c=> c.hp>0 && t.test(c)); if(c) return boardCardEl(c.uid); }
    return null; }}));
  return out;
}
function triggerLessonChip(m){
  if(m._tlChip && m._tlChip.isConnected && !m._tlChip.classList.contains('is-spent')) return m._tlChip;
  const hand = document.querySelector('#handStrip [data-handuid] .ab-trig:not(.is-spent)'); if(hand) return (m._tlChip = hand);
  for(const p of [2, 1]){ const r = m.players[p].row;
    for(const c of [...r.left, ...r.center, ...r.right]){ if(!(c.hp > 0)) continue; const el = boardCardEl(c.uid), chip = el && el.querySelector('.ab-trig:not(.is-spent)'); if(chip) return (m._tlChip = chip); } }
  return null;
}
function avatarHTML(av, size, extraCls){
  const ch = AVATAR_CHARACTERS.find(c=>c.id===av.character) || AVATAR_CHARACTERS[0];
  const col = (AVATAR_COLORS.find(c=>c.id===av.color) || AVATAR_COLORS[0]).hex;
  const px = size || 56;
  return `<span class="bw-avatar ${extraCls||''}" style="--av:${col}; width:${px}px; height:${px}px; font-size:${Math.round(px*0.56)}px;" aria-hidden="true">${ch.emoji}</span>`;
}
function ui16LookAttrs(av, kinds){
  av = av || {}; const want = kinds || ['bg', 'border', 'font'];
  return want.map(k=> `data-ui16-${k}="${escapeAttr(ui16LookOf(k, av[k]).id)}"`).join(' ');
}
function cos2AfterClear(node, was){
  if(!node || node.adminTest || !was) return;
  const map = CONQUEST_MAPS.find(m=> m.id === node.mapId), n = mapNumberOf(node.mapId); if(!map || n == null) return;
  const f = findConquestNode(node.mapId, node.nodeId), bk = baseKind(((f && f.node) || node).kind || 'skirmish');
  let got = [];
  if(was.first && bk === 'skirmish') got = got.concat(COS.grantEvent({kind: 'skirmish', map: n}));
  if(was.first && !map.sub && (bk === 'boss' || bk === 'finalboss')) got = got.concat(COS.grantEvent({kind: 'bossFirst', map: n}));
  if(!map.sub && !was.mapCleared && conquestMapCleared(node.mapId)){
    got = got.concat(COS.grantEvent({kind: 'mapClear', map: n}));
    const pk = COS.openPack(n); if(pk && pk.fresh){ cos2Pending.push({id: pk.id, kind: 'pack'}); cos2ShowSoon(); }
  }
  cos2Granted(got);
}
function econ4ShelfHTML(){
  const c = COS.load(), have = econ4Laurels(), items = COS.shelf().sort((a, b)=> a.source.price - b.source.price);
  if(!items.length) return '';
  const tiles = items.map(it=>{ const own = COS.isOwned(it.id, c), on = own && COS.worn(cos2SlotFor(it, cos2Ctx()), c) === it.id, price = it.source.price, short = !own && have < price, ask = econ4Pend === it.id;
    const sub = own ? (on ? TX('ui.cos2-worn') : TX('ui.cos2-wear-it')) : short ? TX('ui.econ4-need', {n: price - have}) : ask ? TX('ui.econ4-again') : `${CURRENCY_META.laurels.glyph} ${price}`;
    return `<button type="button" class="cos2-tile${own ? '' : short ? ' is-locked' : ''}${on ? ' is-on' : ''}" data-econ4-id="${escapeAttr(it.id)}" style="--cos-r:${cos2RarColor(it.rarity)}" ${short ? 'aria-disabled="true"' : ''} aria-label="${escapeAttr(`${it.name}, ${rarityLabelOf(it.rarity)}, ${own ? sub : price + ' ' + CURRENCY_META.laurels.label}`)}">
      <span class="cos2-glyph" aria-hidden="true">${cos2GlyphHTML(it)}</span><span class="cos2-nm">${escapeHtml(_t(it.name))}</span><small>${escapeHtml(sub)}</small></button>`; }).join('');
  return `<section class="ar3-panel ar3-shelf" aria-label="${escapeAttr(TX('ui.econ4-shelf'))}"><div class="ar3-today-head"><h3>${CURRENCY_META.laurels.glyph} ${escapeHtml(TX('ui.econ4-shelf'))}</h3><span class="ar3-chip"><span aria-hidden="true">${CURRENCY_META.laurels.glyph}</span> <b>${have}</b></span></div><div class="cos2-grid">${tiles}</div></section>`;
}
function cos2PinnedBadgesHTML(ctx, ep){ const earned = cos2EarnedBadges(ep), html = COS.profile().badges.map(id=> earned.find(d=> d.id === id)).filter(Boolean).slice(0, COS.badgeSlots(ctx))
  .map(d=> `<span class="cos2-badge" title="${escapeAttr(_t(d.title))}" aria-label="${escapeAttr(_t(d.title))}">${escapeHtml(d.icon || '🏅')}</span>`).join('');
  return html ? `<span class="cos2-badges">${html}</span>` : ''; }
function ui27FlashContext(m, kind){
  let ctx = 'day';
  try{
    const dk = typeof matchDarkLevel === 'function' ? matchDarkLevel(m) : null;
    let ph = null; try{ if(m && m.engine && m.engine.getPhase && (typeof dayNightOn !== 'function' || dayNightOn(m))) ph = m.engine.getPhase(); }catch(e){}
    let field = null; try{ const r = matchFieldRulesBase(m); field = r && r.field; }catch(e){}
    if(dk) ctx = dk === 'absolute' ? 'absolute' : dk === 'pitch' ? 'pitch' : 'dark';
    else if(field === 'heatwave') ctx = 'sun';
    else if(field === 'frozen') ctx = 'frost';
    else if(field === 'rain' || field === 'fog') ctx = 'grey';
    else if(field === 'moon' || ph === 'night') ctx = 'night';
    else if(ph === 'dusk' || ph === 'dawn') ctx = 'dusk';
  }catch(e){}
  try{ const de = document.documentElement; de.dataset.ui27Flash = ctx; de.dataset.ui27FlashRes = kind || ''; }catch(e){}
  return ctx;
}
function pushLog(ev){ if(typeof fxLib!=='undefined' && fxLib && fxLib.cap && matchState && matchState.fxLib) fxLib.cap.push(ev);   if(!matchState || ev.type==='triggerFired') return; if(ev && ev._round == null) ev._round = matchState.round || 0;   try{ tallyMatchStat(matchState, ev); }catch(e){}   matchState.log.push(ev); if(matchState.log.length>200) matchState.log.shift(); renderLogLine(ev); }
function rewardWorthDeckPrompt(id, level){
  const d = getCardDefs()[id]; if(!d || isEggRewardCard(d)) return false;
  if(level === undefined){ try{ level = collectionStats().levelSum; }catch(e){ level = 0; } }
  return Math.max(0, RARITY_TIER_BANDS.indexOf(d.rarity || 'common')) >= collectionRarityFloor(level);
}
function rewardCastleCardHTML(x){
  const ch = CHARACTER_DEFS[x.id], spare = x.kind !== 'new';
  const tip = spare ? TX('results.spare-bramble-tip', {name: ch.name}) : x.why === 'ender' ? TX('ui.brunlock2-new', {name: ch.name}) : TX('results.now-in-your-collection', {v1: ch.name});
  return `<div class="rw-card is-unlock rw-castle is-first-seen${spare ? ' is-spare' : ''}" data-castle="${escapeAttr(ch.id)}" data-tip="${escapeAttr(tip)}"${x.why === 'ender' ? ` aria-label="${escapeAttr(tip)}"` : ''}>${cardTileHTML(Object.assign({}, ch, {icon: ch.icon || '🏰'}), {isCastle:true, inPlay:true, size:'full'  })}<span class="rw-lock" aria-hidden="true"><i class="l">🔒</i></span><span class="rw-new${spare ? ' rw-spare' : ''}" aria-hidden="true">${spare ? TX('results.spare') : TX('results.new')}</span></div>`;
}
function lockedCardChipsHTML(m, cls){
  const w = Array.isArray(m.conquestCardsNeedRank) ? m.conquestCardsNeedRank : [];
  return w.filter(x=> x && x.rank).map(x=> `<span class="${cls} rw-locked-card" tabindex="0" data-tip="${escapeAttr(TX('ui.rw-card-waits'))}"><span aria-hidden="true">🔒 🃏</span>${rankEmblemHTML(x.rank, 'rw-mini')}</span>`).join('');
}
function raidersTookHTML(m){
  const r = m.raidersTook || {}, n = r.n || 0, glyph = (CURRENCY_META.gold || {}).glyph || '🍁';
  const coins = n > 0 ? Array.from({length:9}, (_, k)=>{ const a = (k / 9) * Math.PI * 2 + 0.4, d = 46 + (k % 3) * 14; return `<i style="--dx:${(Math.cos(a)*d).toFixed(0)}px; --dy:${(Math.sin(a)*d*0.6 - 10).toFixed(0)}px; --d:${(k*0.04).toFixed(2)}s">${glyph}</i>`; }).join('') : '';
  return `<p class="wl-raiders">${n > 0 ? `🏃 The raiders ran off with <b>${n}</b> ${glyph} Maple Leaves.` : '🏃 The raiders found your purse empty and ran off.'}${coins ? `<span class="wl-raid-coins" aria-hidden="true">${coins}</span>` : ''}</p>`;
}
function chest1Tier(rarity){ const t = RARITY_TIER_BANDS.indexOf(rarity || 'common'); return t >= 11 ? 3 : t >= 7 ? 2 : t >= 4 ? 1 : 0; }
function chest1Stop(){ try{ if(window.FX && FX.V && FX.V.chestStop) FX.V.chestStop(); }catch(e){} }
function chest1ForMatch(m){ if(!(m && m.mode === 'conquest')) return false; if(m.dungeonOutcome && m.dungeonOutcome.won) return true;
  const n = chest1NodeOf(m);
  return !!(n && n.chest && !m.dungeonOutcome && !m.adminTest && chest1ItemsOfMatch(m).length >= 2); }
function sk3LogText(ev, nm){
  if(!ev || ev.type !== 'statusFx') return null; const t = ()=> nm(ev.targetDefId), n = ev.amount;
  switch(ev.kind){
    case 'duplicate': return {cls:'', text:TX('ui.log3-duplicate', {att: nm(ev.attDefId), name: t()})};
    case 'corpsefeed': return {cls:'gold', text:TX('ui.log3-corpsefeed', {name: t(), n})};
    case 'silence': return {cls:'', text:TX('ui.log3-silence', {name: t(), n})};
    case 'stymie': return {cls:'', text:TX('ui.log3-stymie', {name: t(), n})};
    case 'exhaust': return {cls:'', text:TX('ui.log3-exhaust', {name: t(), n})};
    case 'exhaustSpent': return {cls:'', text:TX('ui.log3-exhaust-spent', {name: t()})};
    case 'petrify': return {cls:'', text:TX('ui.log3-petrify', {name: t(), n})};
    case 'vulnerable': return {cls:'', text:TX('ui.log3-vulnerable', {name: t(), n})};
    case 'barrage': return {cls:'', text:TX('ui.log3-barrage', {name: nm(ev.attDefId)})};
    case 'smokeScreen': return {cls:'', text: ev.ink ? TX('ui.echo1-log-ink', {name: t()}) : TX('ui.log3-smoke', {name: t()})};
    case 'magnet': return {cls:'', text:TX('ui.log3-magnet', {name: t()})};
    case 'stench': return {cls:'', text:TX('ui.log3-stench', {name: t(), n: ev.total || n})};
    case 'stenchWash': return {cls:'', text:TX('ui.log3-stench-wash', {name: t(), n})};
    case 'graveCall': return {cls:'gold', text:TX('ui.log3-grave-call', {name: t(), n})};
  }
  return null;
}
function tut12LogMask(r){
  if(!r || typeof r.text !== 'string' || !r.text) return r;
  const names = new Set(); try{ (typeof SKILL_DEFS !== 'undefined' ? SKILL_DEFS : []).concat(typeof PASSIVE_DEFS !== 'undefined' ? PASSIVE_DEFS : []).forEach(sd=>{ if(sd && typeof sd.label === 'string' && sd.label.length > 2 && !TUT12_SHOWN.has(sd.key)) names.add(sd.label); }); }catch(e){}
  if(!names.size) return r;
  const esc = x=> x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), re = new RegExp('(^|[^\\p{L}])(' + [...names].sort((a, b)=> b.length - a.length).map(esc).join('|') + ')(?![\\p{L}])', 'gu');
  const t = r.text.replace(re, '$1?'); return t === r.text ? r : Object.assign({}, r, {text: t}); }
function elTintLog(row){
  if(kwLang() !== 'en') return;
  const reg = keywordRegistry(), names = reg.logNames || (reg.logNames = reg.list.filter(x=> x.key.startsWith('el:')));
  const re = reg.logRe || (reg.logRe = new RegExp(['\\b(?:' + Object.keys(LOG_EL_WORDS).join('|') + ')\\b'].concat(names.map(x=> x.nb ? x.src : `\\b(?:${x.src})\\b`)).join('|'), 'gi'));
  [...row.childNodes].forEach(n=>{ if(n.nodeType !== 3) return; const t = n.textContent, out = []; let at = 0;
    for(const m of t.matchAll(re)){ const el = LOG_EL_WORDS[m[0].toLowerCase()] || (names.find(x=> new RegExp('^(?:' + x.src.replace(/\(\?=.*$/, '') + ')$', 'i').test(m[0])) || {}).el; if(!el) continue;
      const b = document.createElement('b'); b.className = 'kw el el-' + el; b.textContent = m[0]; out.push(t.slice(at, m.index), b); at = m.index + m[0].length; }
    if(out.length) n.replaceWith(...out, t.slice(at)); });
}
function logIsHeadline(ev){ return !!ev && (LOG_PLAY_TYPES.has(ev.type) || (LOG_ATTACK_TYPES.has(ev.type) && !ev.ranged && !ev.source)); }
function fix3PinLogSoon(log){
  fix3LogPinEl = log; if(fix3LogPinRaf) return;
  const run = ()=>{ fix3LogPinRaf = 0; const lg = fix3LogPinEl; fix3LogPinEl = null; if(!lg || !lg.isConnected) return; battleLogSync(lg); pinBattleLog(lg); };
  fix3LogPinRaf = (typeof requestAnimationFrame === 'function' && !(typeof document !== 'undefined' && document.hidden)) ? requestAnimationFrame(run) : setTimeout(run, 0);
}
function battleLogAtBottom(log){ return log.scrollHeight - log.scrollTop - log.clientHeight < BATTLE_LOG_PIN_PX; }
function matchPlayRows(m){ if(!m) return 'any'; if(m.raidFull) return 'own'; return PLAY_ROWS.includes(m.playRows) ? m.playRows : 'any'; }
function statPillPulse(uid, dir, which){
  const el = boardCardEl(uid); if(!el) return;
  const pill = el.querySelector(which === 'hp' ? '.stats .hp' : '.stats .atk'); if(!pill) return;
  const cls = dir === 'up' ? 'stat-pump' : 'stat-drain';
  pill.classList.remove('stat-pump', 'stat-drain'); void pill.offsetWidth; pill.classList.add(cls);
  setTimeout(()=> pill.classList.remove(cls), 900);
}
function noteCastleShot(ev){
  if(castleShotKinds.size > 200) castleShotKinds.clear();
  if(ev && ev.type === 'statusFx' && (ev.kind === 'herbBane' || ev.kind === 'castleBolt') && ev.targetUid != null) castleShotKinds.set(String(ev.targetUid), ev.kind === 'herbBane' ? 'bane' : 'bolt');
}
function raidTideDown(events){ const t = (events || []).find(ev=> ev && ev.type === 'tide'); return !!(t && t.tide === 'ebb'); }
function scorchSweepVfx(ev){
  const m = matchState; if(!m) return;
  const bf = document.getElementById('battlefieldEl'), still = reducedMotion() || !fxAtLeast('low');
  if(ev.field === 'scorchedSweep' || ev.field === 'wildfireSweep'){
    const r = bf ? bf.getBoundingClientRect() : null; const ms = scorchSweepMs(m);
    scorchSweepNow = r && r.width && !still ? {t0: performance.now(), ms, left: r.left, width: r.width} : null;
    if(scorchSweepNow){ try{ const B = window.FX && window.FX.B; if(B && B.wildfire) B.wildfire(bf, {host: bf, duration: ms / 1000}); }catch(e){} }
    try{ SoundKit.fireIgnite ? SoundKit.fireIgnite() : SoundKit.boom && SoundKit.boom(); }catch(e){}
    return;
  }
  const el0 = boardCardEl(ev.uid), r0 = el0 ? el0.getBoundingClientRect() : null, sw = scorchSweepNow;
  const land = ()=>{ const el = boardCardEl(ev.uid), r = el ? el.getBoundingClientRect() : r0; if(!r) return;
    const host = fxHostAt(el || el0, 1900, r);
    try{ dnFloat(host, ev.dmg, {type:'heat', mods: ev.mods, fit:true}); }catch(e){}
    if(el){ try{ const F = window.SkillFX; if(F && F.scorchMark && !still) F.scorchMark(el); }catch(e){} try{ updateCardHpDisplay(ev.uid); }catch(e){} } };
  const gap = Number(ev._fxGap) || 0;
  if(!sw || !r0){ if(gap) setTimeout(land, gap); else land(); return; }
  const at = Math.max(0, Math.min(1, (r0.left + r0.width / 2 - sw.left) / sw.width)) * sw.ms - (performance.now() - sw.t0);
  setTimeout(land, Math.max(gap, Math.round(at)));
}
function battlefieldShake(t){
  if(!(t > 0) || !hasGsap() || reducedMotion()) return false;
  const lv = fxLevel(); if(lv === 'low' || lv === 'none') return false;
  const now = performance.now(); if(now - lastBigShakeAt < 150) return false;
  const bf = document.querySelector('.battlefield') || document.getElementById('battlefieldEl'); if(!bf) return false;
  lastBigShakeAt = now;
  const k = lv === 'med' ? 0.6 : 1;
  const amp = (1 + 9*Math.min(1, t))*k, rot = (0.15 + 0.85*Math.min(1, t))*k, dur = 0.25 + 0.35*Math.min(1, t);
  const n = Math.max(5, Math.round(dur / 0.045)), kf = [];
  for(let i = 0; i < n; i++){ const k = 1 - i/n; kf.push({x:(Math.random()*2 - 1)*amp*k, y:(Math.random()*2 - 1)*amp*0.6*k, rotation:(Math.random()*2 - 1)*rot*k, duration:dur/n}); }
  gsap.killTweensOf(bf, 'x,y,rotation');
  gsap.to(bf, {keyframes:kf.concat([{x:0, y:0, rotation:0, duration:.05}]), clearProps:'transform'});
  return true;
}
function bigBlowShake(ev){
  if(!ev) return;
  if(ev.type==='hit' || ev.type==='hitHQ') return;
  let hp = 0;
  const defs = getCardDefs();
  if(ev.type==='play' && !ev.reserve){ const rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid]; hp = (rc && rc.maxHp) || ((defs[ev.defId]||{}).health) || 0; }
  else if(ev.type==='spawn'){ hp = (defs[ev.defId]||{}).health || 0; }
  else if(ev.type==='hatch'){ hp = ev.hp || ((defs[ev.defId]||{}).health) || 0; }
  if(hp > 20) battlefieldShake(shakeStrengthForArrival(hp));
}
function vis5HzJolt(el, kind){
  const tile = (el.querySelector && el.querySelector('.card-tile')) || el;
  if(!hasGsap() || reducedMotion() || !fxAtLeast('low')){
    try{ tile.classList.add('vis5-hz-flash'); setTimeout(()=> tile.classList.remove('vis5-hz-flash'), 520); }catch(e){} return; }
  const mode = kind === 'trap' && Math.random() < 0.5 ? 'hook' : 'launch'; try{ tile.dataset.ui9Hit = mode; }catch(e){}
  gsap.killTweensOf(tile, 'y,rotation,scale');
  const tl = gsap.timeline({onComplete:()=> gsap.set(tile, {clearProps:'transform'})});
  if(mode === 'hook') tl.to(tile, {y:8, duration:.1, ease:'power3.in'}).to(tile, {y:0, duration:.35, ease:'back.out(2.2)'});
  else { const tilt = (Math.random() < .5 ? -1 : 1) * 6; tl.to(tile, {y:-20, rotation:tilt, duration:.16, ease:'power2.out'}).to(tile, {y:0, rotation:0, duration:.29, ease:'back.out(1.7)'}); }
  if(!fxAtLeast('med')) return;
  try{ const q = el.getBoundingClientRect(); if(!q.width) return; const stars = [0, 1, 2].map(i=>{ const s = document.createElement('i'); s.className = 'vis5-dizzy' + (kind === 'trap' ? '' : ' is-fire'); s.setAttribute('aria-hidden', 'true'); s.textContent = kind === 'trap' ? '💫' : '🔥'; document.body.appendChild(s); return s; });
    const cx = q.left + q.width / 2, cy = q.top + q.height * 0.12, o = {a: 0, k: 0};
    gsap.to(o, {a: Math.PI * 4, k: 1, duration: 1.0, ease:'none', onUpdate:()=>{ stars.forEach((s, i)=>{ const th = o.a + i * 2.094; s.style.left = (cx + Math.cos(th) * q.width * 0.36) + 'px'; s.style.top = (cy + Math.sin(th) * q.height * 0.07) + 'px'; s.style.opacity = String(o.k < .15 ? o.k / .15 : o.k > .75 ? (1 - o.k) / .25 : 1); s.style.zIndex = Math.sin(th) > 0 ? '1105' : '1100'; }); },
      onComplete:()=> stars.forEach(s=> s.remove())});
  }catch(e){}
}
function eq2PlayParasiteOn(uid, cell, dropPoint){
  const m = matchState; if(!m || uid == null || !cell) return false; const host = Number(cell.getAttribute('data-parauid'));
  const tgt = (m.engine.parasiteTargets(m.players, viewerHandPid(m)) || []).find(c=> c.uid === host);
  if(!tgt){ battleToast(TX('toast.eq2-para-no'), 'warn'); return true; }
  playCardByUid(uid, tgt.slot, dropPoint, {parasiteOn: host}); return true;
}
function en7Strike(ev){
  const rc = en7Rc(ev.attUid), mode = ev.mode || (rc && rc.diveMode) || 'fly'; if(rc) rc.diveAloft = null;
  const el = en7SyncEl(ev.attUid, false, mode), t = en7Tile(el); if(!el) return;
  if(mode === 'tide'){ en7Anim(t, [{top:'18px', opacity:.75, transform:'scale(.96)'}, {top:'-10px', opacity:1, transform:'scale(1.06)', offset:.55}, {top:'0px', opacity:1, transform:'none'}], 420);
    try{ SoundKit.splash && SoundKit.splash(); }catch(e){} if(hasGsap() && fxAtLeast('low') && !reducedMotion()){ const c = en2Ctr(el); en2Ring(c.x, c.y + c.h * .3, c.w * 1.1); } }
  else if(mode === 'ground'){ const deg = ENG32_TILTS[eng32Tilt(ev.attUid)]; en7Anim(t, [{top:'4px', transform:'scale(.95) rotate(' + deg + 'deg)'}, {top:'-12px', transform:'scale(1.06)', offset:.45}, {top:'0px', transform:'none'}], 360); }
  else { en7Anim(t, [{top:'-30px', transform:'scale(1.05) rotate(-5deg)'}, {top:'6px', transform:'scale(.98) rotate(3deg)', offset:.6}, {top:'0px', transform:'none'}], 400);
    try{ SoundKit.featherFlutter(); }catch(e){} }
  el.classList.remove('eq2-diving'); void el.offsetWidth; el.classList.add('eq2-diving'); setTimeout(()=> el.classList.remove('eq2-diving'), 700);
  try{ floatText(el, ev.bonus > 0 ? TX('ui.eq2-dive-float', {n: ev.bonus}) : '⤵️ ' + TX('ui.skn-dive'), 'quick'); }catch(e){}
  setTimeout(()=>{ try{ const e2 = boardCardEl(ev.attUid); if(e2) floatText(e2, TX('ui.en7-float-exposed'), 'debuff'); }catch(e){} }, 380);
}
function en7Vfx(ev){
  if(!ev || !matchState) return; const fl = (el, t, cls)=>{ if(el) try{ floatText(el, t, cls); }catch(e){} };
  if(ev.type === 'diveRise'){ const rc = en7Rc(ev.uid); if(rc){ rc.diveAloft = 1; rc.diveMode = ev.mode; }
    const el = en7SyncEl(ev.uid, true, ev.mode), t = en7Tile(el); if(!el) return;
    if(ev.mode === 'tide'){ en7Anim(t, [{top:'0px', opacity:1}, {top:'-6px', opacity:1, offset:.3}, {top:'18px', opacity:.75}], 520);   try{ SoundKit.splash && SoundKit.splash(); }catch(e){}
      if(hasGsap() && fxAtLeast('low') && !reducedMotion()){ const c = en2Ctr(el); en2Ring(c.x, c.y + c.h * .3, c.w); } fl(el, TX('ui.en7-float-under'), 'quick'); }
    else if(ev.mode === 'ground'){ const deg = ENG32_TILTS[eng32Tilt(ev.uid)]; en7Anim(t, [{top:'0px', transform:'none'}, {top:'-6px', transform:'scale(1.02)', offset:.3}, {top:'0px', transform:'scale(.96) rotate(' + deg + 'deg)'}], 460); fl(el, TX('ui.eng32-float-ground'), 'quick'); }
    else { en7Anim(t, [{top:'0px', transform:'none'}, {top:'4px', transform:'scale(.97)', offset:.2}, {top:'-30px', transform:'none'}], 560); try{ featherBurst(el); SoundKit.featherFlutter(); }catch(e){} fl(el, TX('ui.en7-float-aloft'), 'quick'); }
    return; }
  if(ev.type === 'diveLand'){ const rc = en7Rc(ev.uid); if(rc) rc.diveAloft = null; const el = en7SyncEl(ev.uid, false, ev.mode);
    en7Anim(en7Tile(el), ev.mode === 'tide' ? [{top:'18px', opacity:.75}, {top:'0px', opacity:1}] : ev.mode === 'ground' ? [{transform:'scale(.96) rotate(' + ENG32_TILTS[eng32Tilt(ev.uid)] + 'deg)'}, {transform:'none'}] : [{top:'-30px'}, {top:'0px'}], 360); fl(el, TX('ui.en7-float-land'), 'faded'); return; }
  if(ev.type === 'evaded' && (ev.reason === 'aloft' || ev.reason === 'under')){ fl(boardCardEl(ev.targetUid), TX('ui.en7-float-miss'), 'quick'); return; }
  if(ev.type === 'evaded' && ev.reason === 'ritual') return;
  if(ev.type === 'parasiteAttach' && ev.bloom){ const from = boardCardEl(ev.fromUid), to = boardCardEl(ev.targetUid);
    try{ SoundKit.bloomTone && SoundKit.bloomTone(); }catch(e){}
    if(from && to && fxAtLeast('low') && !reducedMotion()) try{ spawnProjectile(from, to, (getCardDefs()[ev.defId] || {}).icon || '🪱'); }catch(e){}
    setTimeout(()=> fl(boardCardEl(ev.targetUid), '🌸 +1/+1', 'buff'), 260); }
}
function w2CellEl(pid, slot){ const bf = document.getElementById('battlefieldEl'); return bf ? bf.querySelector(`[data-w2cell="${pid}:s${slot}"]`) : null; }
function rebuildLogText(ev, nm){
  const pc = matchState && matchState.mode === 'pc', whose = pc ? (ev.side === 'A' ? "Player 1's" : "Player 2's") : (ev.side === 'A' ? 'your' : "the enemy's");
  const who = ev.defId ? nm(ev.defId) : 'A builder', part = ev.n > ev.amount ? ` (${ev.amount} of ${ev.n}: it is back to full)` : '';
  return {cls:'heal', text:`🔨🏰 ${who} rebuilds ${whose} bramble: +${ev.amount} Health${part}.`};
}
function syncCloudFx(m){
  const bf = document.getElementById('battlefieldEl'); if(!bf || !window.SkillFX || !SkillFX.cloudShadows) return;
  const on = !!(m && !m.over && (matchFieldRules(m) || {}).cloudy) && fxLevel() !== 'none';
  SkillFX.cloudShadows(bf, on);
}
function witherSmokeVfx(el){
  if(!el || fxLevel() === 'none') return;
  const r = el.getBoundingClientRect(), n = fxLevel() === 'low' ? 2 : 5;
  for(let i = 0; i < n; i++){ const p = document.createElement('div'); p.className = 'wither-smoke' + (i === 0 ? ' skull' : ''); p.textContent = i === 0 ? '💀' : ''; p.setAttribute('aria-hidden', 'true');
    Object.assign(p.style, {left:(r.left + r.width*(0.25 + Math.random()*0.5)) + 'px', top:(r.top + r.height*0.6) + 'px'}); document.body.appendChild(p);
    if(!hasGsap() || reducedMotion()){ setTimeout(()=> p.remove(), 500); continue; }
    gsap.fromTo(p, {y:0, opacity:.85, scale:.6}, {y:-40 - Math.random()*30, x:(Math.random()*2 - 1)*14, opacity:0, scale:1.4, duration:.9 + Math.random()*.4, delay:i*0.08, ease:'power1.out', onComplete:()=> p.remove()}); }
}
function en2Layer(html, cls){ const e = document.createElement('div'); e.className = 'sfx ' + (cls || 'sfx-boomerang'); e.setAttribute('aria-hidden', 'true'); e.innerHTML = html; document.body.appendChild(e);
  try{ Object.defineProperty(e, 'offsetParent', {value: document.body, configurable: true}); }catch(err){}
  return e; }
function en2BoomCastleThrow(thrower, castle, o){
  o = o || {}; if(!hasGsap() || reducedMotion() || !fxAtLeast('low')){ o.onImpact && o.onImpact(); return; }
  const a = en2Ctr(thrower), b = en2Ctr(castle), dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, out = (o.flight || 520)/1000, v = L / out;
  const D = Math.max(innerWidth, innerHeight) * 1.1, far = {x:b.x + dx/L*D, y:b.y + dy/L*D}, bm = en2Layer('🪃');
  if(o.key != null) EN2_BOOM[String(o.key)] = {ux:dx/L, uy:dy/L};
  gsap.set(bm, {x:a.x, y:a.y, xPercent:-50, yPercent:-50});
  gsap.timeline({onComplete:()=> bm.remove()})
    .to(bm, {x:b.x, y:b.y, duration:out, ease:'none'})
    .to(bm, {rotation:`+=${360*5}`, duration:out + D/v, ease:'none'}, 0)
    .add(()=>{ en2Knock(castle, dy < 0 ? -90 : 90, .8); en2Ring(b.x, b.y, 60); o.onImpact && o.onImpact(); }, out)
    .to(bm, {x:far.x, y:far.y, duration:D/v, ease:'none'}, out);
}
function vis3RampartStep(ev, hitAt, dies){
  const u = boardCardEl(ev.uid), c = hqTileEl(ev.side); if(!u || !c || !hasGsap() || reducedMotion() || !fxAtLeast('low')) return;
  const ur = u.getBoundingClientRect(), cr = c.getBoundingClientRect(), sc = en2Local(u);
  let dx = (cr.left + cr.width/2) - (ur.left + ur.width/2), dy = (cr.top + cr.height/2) - (ur.top + ur.height/2); const L = Math.hypot(dx, dy) || 1;
  const k = Math.min(Math.max(24, ur.width * .45), L / 2.5) / L;
  dx *= k; dy *= k;
  const pos0 = getComputedStyle(u).position, moveMs = Math.min(240, Math.max(140, hitAt * .45));
  setTimeout(()=>{ u.classList.add('vis3-blocking'); u.style.zIndex = '30'; if(pos0 === 'static') u.style.position = 'relative';
    gsap.to(u, {left: (dx/sc) + 'px', top: (dy/sc) + 'px', duration: moveMs/1000, ease:'power2.out'}); }, Math.max(0, hitAt - moveMs));
  setTimeout(()=> vis3BlockPulse(u), hitAt);
  if(!dies) setTimeout(()=>{ gsap.to(u, {left:'0px', top:'0px', duration:.34, ease:'sine.inOut', onComplete:()=>{ u.style.left = ''; u.style.top = ''; if(pos0 === 'static') u.style.position = ''; u.style.zIndex = ''; u.classList.remove('vis3-blocking'); }}); }, hitAt + 540);
}
function en5StateName(k){ const s = EN5_STATE_KEYS[k]; return s ? TX('ui.skn-' + s.tx) : k; }
function fx1206Install(S){ if(S && S.prim && !S.__fx1206){ S.__fx1206 = true; Object.keys(FX1206_CUES).forEach(k=>{ if(typeof S[k] !== 'function') S[k] = (...a)=>{ try{ FX1206_CUES[k](S.prim, ...a); }catch(e){} }; }); } return S; }
function vfx7End(kind, battlefield, tiles){
  if(!vfx7Draws()) return 0; const sp = vfx7Speed(); let n = 0;
  const r = battlefield && battlefield.getBoundingClientRect(); if(r && r.width && (kind === 'victory' || kind === 'defeat')) n += vfx7Burst(kind === 'victory' ? 'win' : 'lose', r, {level:fxLevel(), speed:sp, salt:7});
  (tiles || []).forEach(t=>{ const b = t && t.getBoundingClientRect(); if(b && b.width) n += vfx7Burst('castleDust', b, {level:fxLevel(), speed:sp, salt:9}); });
  return n;
}
function cd1Fells(ev){
  const m = matchState; if(!m || !ev || ev.type !== 'hitHQ' || !m.displayHqHp || !m.players) return false;
  const pid = ev.targetSide === 'A' ? 1 : 2, hq = m.players[pid] && m.players[pid].hq, shown = m.displayHqHp[ev.targetSide];
  if(!hq || hq.hp > 0 || !(shown > 0)) return false;
  const sh = (m.displayHqShield && m.displayHqShield[ev.targetSide]) || 0;
  return shown - Math.max(0, (ev.dmg || 0) - sh) <= 0;
}
function vfxcPackmates(uid, side){
  const m = matchState, pl = m && m.players && m.players[side === 'A' ? 1 : 2]; if(!pl || !pl.row) return [];
  return [].concat(pl.row.left || [], pl.row.center || [], pl.row.right || []).filter(c=>{ const e = c && c.uid !== uid && c.hp > 0 && (vfxcDef(c.defId) || {}).effects; return e && (e.pack || e.packLeader); }).map(c=> boardCardEl(c.uid)).filter(Boolean);
}
function vfxcChain(ev){
  if(!ev || ev.type !== 'chainLightning' || !Array.isArray(ev.uids) || !ev.uids.length) return 0;
  return vfxcTag(boardCardEl(ev.targetUid), 'Chain ×' + (ev.uids.length + 1), '#d9a400', 1100) ? 1 : 0;
}
function vfxdStill(m){ return !!(m && !m.over && !m.resolving && !m.ending && !m.testKit) && vfx7Draws(); }
function vfxfP(cls, x, y, kf, ms, delay, c){
  vfxcLive.a = vfxcLive.a.filter(e=> e.isConnected); if(vfxcLive.a.length >= 28) return null;
  const e = fx1206Node(cls, x, y, kf.map(([o, dx, dy, s, op, r])=> ({offset:o, transform:`translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${Math.round(r)}deg) scale(${s.toFixed(2)})`, opacity:op})), ms, delay, '', 'linear');
  if(c) e.style.setProperty('--c', c); vfxcLive.a.push(e); return e;
}
function vfxfSwarm(ev, a, t){ const f = ev && vfxfFamily(ev.attDefId); return f ? vfxfLook(f, a, t, liveSwarmBonus({uid: ev.attUid}), eighthHitAtMs(ev)) : 0; }
function av1CineOf(ev){
  if(!ev) return null;
  if(ev.type === 'bossGimmick') return AV1_CINE_GIMMICK[ev.gimmick] || null;
  if(ev.type === 'fieldTick') return AV1_CINE_FIELD[ev.field] || null;
  if(ev.type === 'earthquake') return ev.landslide ? null : 'earthquake';
  return {meteor:'meteor', tsunami:'tidalWave', absoluteZero:'blizzard', overwhelmHQ:'stampede'}[ev.type] || null;
}
function wireMatchLogPanel(root){
  const box = (root || document).querySelector('#matchLogPanel'); if(!box) return;
  box.querySelectorAll('[data-ml-tab]').forEach(b=> b.addEventListener('click', ()=>{
    matchLogTab = b.dataset.mlTab;
    box.querySelectorAll('[data-ml-tab]').forEach(t=>{ const on = t.dataset.mlTab === matchLogTab; t.classList.toggle('is-on', on); t.setAttribute('aria-selected', String(on)); });
    box.querySelectorAll('[data-ml-list]').forEach(l=>{ l.hidden = l.dataset.mlList !== matchLogTab; });
  }));
  box.querySelectorAll('[data-ro-view]').forEach(b=> b.addEventListener('click', ()=> openRecentOpponentDeck(+b.dataset.roView)));
}
function effectiveScoreOf(agg, cost){
  const lethalityPct = agg.hitsLanded>0 ? (agg.kills/agg.hitsLanded)*100 : 0;
  const raw = (agg.dmgDone + agg.dmgTaken*0.4) + lethalityPct*1.5 + agg.castleDmgT5*2 + agg.lumberGen*4;
  return raw / Math.max(1, cost);
}
function forgeCopyGroups(id){
  const a = (typeof myCardCopies !== 'undefined' && myCardCopies[id]) || []; if(!a.length) return [];
  try{ copyModelSync(id); }catch(e){}
  const groups = [], byKey = new Map();
  copyOrder(id).forEach(i=>{ const c = a[i]; if(!c) return; const L = copyLevel(id, c);
    const key = [L, c.shiny ? 1 : 0, c.foil ? (c.finish || 'auto') : '', c.skin || '', (()=>{ try{ return socketGemOfCopy(id, c) || ''; }catch(e){ return ''; } })()].join('|');
    let g = byKey.get(key); if(!g){ g = {key, level: L, copy: c, label: forgeCopyTreatment(c), uids: [], pick: c.uid, credit: false}; byKey.set(key, g); groups.push(g); }
    g.uids.push(c.uid); const cr = copyCreditOf(c); if((cr.dust || cr.gold) && !g.credit){ g.credit = true; g.pick = c.uid; } });
  return groups;
}
function forgeFlareUp(){
  const host = document.querySelector('.forge-scene'); if(!host || !fxAtLeast('low') || reducedMotion()) return;
  const b = document.createElement('div'); b.className = 'forge-flareup'; b.setAttribute('aria-hidden','true');
  const x = 8 + Math.random()*84; b.style.left = x + '%';
  b.innerHTML = Array.from({length:5}, (_, k)=> `<i class="ff-tongue" style="--o:${(k-2)*14}px; --h:${70 + Math.random()*90}px; animation-delay:${(k*0.06).toFixed(2)}s"></i>`).join('');
  host.appendChild(b);
  const n = fxAtLeast('high') ? 22 : 12;
  for(let i = 0; i < n; i++){
    const sp = document.createElement('i'); sp.className = 'ff-spark'; b.appendChild(sp);
    const ang = (-90 + (Math.random()*110 - 55)) * Math.PI/180, dist = 90 + Math.random()*170;
    if(sp.animate) sp.animate([{transform:'translate(0,0) scale(1)', opacity:1}, {transform:`translate(${(Math.cos(ang)*dist).toFixed(0)}px, ${(Math.sin(ang)*dist).toFixed(0)}px) scale(.3)`, opacity:0}], {duration: 700 + Math.random()*700, delay: Math.random()*250, easing:'cubic-bezier(.2,.7,.4,1)', fill:'forwards'});
  }
  try{ SoundKit.burnAway ? SoundKit.burnAway() : null; }catch(e){}
  setTimeout(()=> b.remove(), 1700);
}
function ownedCount(id){ return (myCardCopies[id]||[]).length; }
function spendableCopyIdx(id){ const a = myCardCopies[id]||[], b = copyBaseLevelOf(id), mat = (copyBaseDef(id) || {}).cardType === 'materia';
  return a.map((c, i)=> ({i, L: copyLevel(id, c), w: (c && c.shiny ? 4 : 0) + (c && c.foil ? 2 : 0)})).filter(x=> mat || x.L <= b).sort((x, y)=> x.w - y.w || x.L - y.L).map(x=> x.i); }
function cardDropRarity(kind){
  const t = [['heroic', /boss|worldboss/.test(kind) ? 0.01 : 0], ['epic', kind === 'worldboss' || kind === 'raidWin' ? 0.01 : 0], ['superrare', 0.02], ['veryrare', 0.05], ['rare', 0.10], ['uncommon', 0.30]];
  let r = Math.random(); for(const [rar, p] of t){ if(r < p) return rar; r -= p; } return 'common';
}
function skirmishDropPick(node, rar, rng, tier){
  rng = rng || Math.random;
  const defs = getCardDefs(), ladder = RARITY_DEFS.filter(r=> !r.as && r.key !== 'starter').map(r=> r.key), base = id=> String(id).replace(/~(raid|exposed|illusory)$/, '');
  const poolIds = (tier === 4 || tier === 5 ? packCardPool(defs, tier, true, true)   : packCardPool(defs, 'basic', false, true  )).concat(typeof rw3GeneralIds === 'function' ? rw3GeneralIds(defs) : []).filter(id=>{ const d = defs[id]; return d && !d.hero && d.cardType !== 'materia' && !isEquipmentDef(d) && !isEasterEgg(d) && !(d.archetypes||[]).includes('Castle'); }), inPool = new Set(poolIds);
  const deckPack = [...new Set(Object.keys(node.deck || {}).map(base))].filter(id=> inPool.has(id)), at = (ids, r)=> ids.filter(id=> (defs[id].rarity === 'starter' ? 'common' : (defs[id].rarity || 'common')) === r), pick0 = a=> a[Math.floor(rng() * a.length)];
  const pick = a=>{ let f = []; try{ if(typeof REWARD_NEW_FIRST !== 'undefined' && REWARD_NEW_FIRST && typeof copiesOwned === 'function') f = a.filter(id=> !copiesOwned(id)); }catch(e){} return pick0(f.length ? f : a); };
  for(let i = ladder.indexOf(rar); i >= 0; i--){
    const own = at(deckPack, ladder[i]); if(own.length && rng() < SKIRMISH_OWN_SHARE) return pick(own);
    let rest = at(poolIds, ladder[i]).filter(id=> !own.includes(id)); if(!rest.length) rest = own.length ? own : at(poolIds, ladder[i]);
    if(rest.length) return pick(rest);
  }
  return null;
}
function rollCardDrop(node, mapId, opts, rng){
  if(!node) return null;
  rng = rng || Math.random;
  const repeat = !!(opts && opts.firstClear === false);
  const chance = nodeCardDropChance(mapId, node, {repeat}); if(!(chance > 0)) return null;
  const ids = repeat ? skirmishOwnDropIds(node, mapId) : [];
  if(ids.length){
    if(rng() < SKIRMISH_OWN_REPEAT_DROP){ const id = ids[Math.floor(rng() * ids.length)], d = getCardDefs()[id];
      if(d){ if(!dropRankOk(node, mapId, id, opts)) return null; unlockCardForPlayer(id, 'cardDrop'); return id; } }
    return rollSkirmishCardDrop(node, mapId, opts, fightCardDropChance(node.kind || 'skirmish'));
  }
  return rollSkirmishCardDrop(node, mapId, opts, chance);
}
function socketGemFx(k){ const p = gemParts(k); if(p.length > 1) return p.map(socketGemFx).join(' · '); return ENCHANTS[k] ? TX('ui.h1-gem-fx-' + k) : ''; }
function enchantAnvilHTML(id, sel){
  const st = materiaStore(), base = getCardDefs()[id] || sel;
  if(!cardHasSocket(base)) return `<div class="anvil-stage" id="anvilStage"><div class="forge-glow" aria-hidden="true"></div><div class="forge-preview-wrap">${cardTileHTML(sel, {size:'full', extraClass:'forge-preview'})}</div></div>
    <h3 class="forge-name">${escapeHtml(sel.name)}</h3><p class="forge-note">${escapeHtml(TX('ui.h1-no-socket'))}</p>`;
  const copy = copyByUid(id, forgeUid(id)), uid = copy && copy.uid, cur = socketGemOfCopy(id, copy), cap = socketSlotsOf(base), gemsIn = gemParts(cur), full = gemsIn.length >= cap;
  let show = sel; try{ const d = copyDefAt(id, copyLevel(id, copy), cur); if(d) show = Object.assign({}, d, {id}); }catch(e){}
  const apply = socketCost(base, 'apply'), remove = socketCost(base, 'remove'), k = cur && socketKind(cur);
  return `
    <div class="anvil-stage" id="anvilStage">
      <div class="forge-glow" aria-hidden="true"></div>
      <div class="forge-preview-wrap">${cardTileHTML(show, {size:'full', extraClass:'forge-preview'})}</div>
    </div>
    <h3 class="forge-name">${escapeHtml(sel.name)}</h3>
    ${forgeCopyPickerHTML(id)}
    <div class="h1-socket-state ${full ? 'is-full' : 'is-empty'}" data-h1-socket="${full ? 'full' : cur ? 'some' : 'empty'}">
      <span class="h1-socket-big ${cur ? 'mk-' + cur : ''}" aria-hidden="true">${k ? `<span>${k.icon}</span>` : ''}</span>
      <div class="h1-socket-txt">${cur ? `<b>${escapeHtml(TX('ui.h1-socket-filled', {gem: socketGemName(cur)}))}</b><small>${escapeHtml(socketGemFx(cur))}</small>` : `<b>${escapeHtml(TX('ui.h1-socket-empty'))}</b><small>${escapeHtml(TX('ui.h1-socket-pick'))}</small>`}</div>
    </div>
    ${cur ? `<button type="button" class="btn forge-act h1-remove" id="forgeSocketRemoveBtn" ${socketRemoveProblem(id, uid) ? 'aria-disabled="true"' : ''} title="${escapeAttr(TX(SOCKET_REMOVE_RETURNS ? 'ui.h1-remove-tip' : 'ui.h1-remove-tip-lost'))}">⛏️ ${escapeHtml(TX('ui.h1-remove'))}${btnCostHTML(remove)}</button>
      <p class="forge-note">${escapeHtml(cap > 1 ? TX('ui.c3-socket-n-note', {n: gemsIn.length, cap}) : TX('ui.h1-socket-full-note'))}</p>` : ''}
    <div class="ench-grid ${full ? 'is-locked' : ''}">${socketGemChoices().map(m=> `<button type="button" class="ench-opt ${gemsIn.includes(m.id)?'is-on':''}" data-enchant="${m.id}" ${socketApplyProblem(id, uid, m.id) ? 'aria-disabled="true"' : ''}><span class="eo-ico">${m.icon}</span><b>${escapeHtml(socketGemName(m.id))}</b><small>${escapeHtml(socketGemFx(m.id))}</small><span class="eo-have">${escapeHtml(_t('you have {n}', {n:st[m.id]||0}))}</span></button>`).join('')}</div>
    ${full ? '' : `<p class="forge-note h1-cost-line">${escapeHtml(TX('ui.h1-cost-apply'))}${btnCostHTML(apply)}</p>`}
    ${gemFuseHTML()}`;
}
function forgeEnchant(btn){
  if(forgeBusy || !forgeSelectedId) return;
  const id = forgeSelectedId, kind = btn.dataset.enchant, copy = copyByUid(id, forgeUid(id));
  const r = btn.getAttribute('aria-disabled')==='true' ? null : socketApply(id, copy && copy.uid, kind);
  if(!r){ denyShake(btn); return; }
  if(r.uid) forgeCopyPick = {id, uid: r.uid};
  try{ SoundKit.materiaForm(); materiaBurstVfx(socketKind(kind)); }catch(e){}
  renderForge();
  showToast(TX('toast.h1-socket-set', {name: getCardDefs()[id].name, gem: socketGemName(kind), fx: socketGemFx(kind)}), 'ok');
}
async function forgeReinforce(btn){
  if(forgeBusy) return;
  const id = btn && btn.dataset.rfId, ch = CHARACTER_DEFS[id], p = id && reinforcePreview(id);
  if(!ch || !p || !p.ok || !temperCastle(id)){ denyShake(btn); return; }
  forgeBusy = true; btn.disabled = true;
  const L = castleLevelOf(id), after = cardTileHTML(Object.assign({}, castleLeveled(ch, L), {icon: ch.icon || '🏰'}), {isCastle:true, inPlay:true, extraClass:'fg-rf-tile'});
  let centred = false;
  try{ centred = await forgeCentreStage(()=> reinforceStageAnimation(after, TX('ui.nf-copy-level', {n: L})), {el: document.getElementById('rfStage'), burst: {kind: 'levelUp', text: TX('ui.fg-rf-burst', {n: L})}, hold: 800}); }catch(e){}
  forgeBusy = false; renderForge(); try{ refreshDeckHeroBanner(); }catch(e){}
  if(!centred) metaFx('levelUp', '#rfStage .card-tile', {text: TX('ui.fg-rf-burst', {n: L})});
  showToast(TX('toast.fg-reinforced', {name: ch.name, n: L, hp: castleLeveled(ch, L).health}), 'ok');
}
function forgeRaidState(){
  const raids = allRaidDefs().filter(r=> r && r.id && raidCardIds(r).length); if(!raids.length) return null;
  const raid = raids.find(r=> r.id === forgeRaidPick.raid) || raids[0], defs = getCardDefs();
  const order = id=> RARITY_TIER_BANDS.indexOf((defs[id] || {}).rarity || 'common');
  const ids = raidCardIds(raid).sort((a, b)=> order(a) - order(b) || String(defs[a].name).localeCompare(String(defs[b].name)));
  const id = ids.includes(forgeRaidPick.id) ? forgeRaidPick.id : (ids.find(x=> raidCardRevealed(x, defs[x])) || ids[0]);
  return {raids, raid, ids, id};
}
function forgeRaidHTML(){
  const S = forgeRaidState(), defs = getCardDefs();
  if(!S) return `<div class="forge-raid"><p class="panel-sub">${escapeHtml(TX('ui.rc-forge-none'))}</p></div>`;
  const {raids, raid, ids, id} = S, d = defs[id], seen = raidCardRevealed(id, d), cost = raidRecipeOf(raid, id), ready = seen && raidRecipeReady(raid, id);
  const tb = RaidM.RAID_REWARD_TABLE || {}, p = ((raid.rewards || {}).shards != null ? Number(raid.rewards.shards) : (tb.participant || {}).shards) || 0, l = p * ((tb.leading || {}).shardMult || 1);
  const rar = (typeof rarityLabelOf === 'function' ? rarityLabelOf(d.rarity || 'common') : (d.rarity || 'common'));
  const back = `<span class="fr-back bw-back bk-unit" role="img" aria-label="${escapeAttr(TX('ui.rc-forge-unknown'))}"><b aria-hidden="true">?</b></span>`;
  const look = seen ? bestCopyClass(id, d) : '', foil = /is-holo|is-shiny/.test(look);
  const groups = seen ? forgeCopyGroups(id) : [], owned = (myCardCopies[id] || []).length;
  return `<div class="forge-raid fg-raid">
    ${raids.length > 1 ? `<div class="forge-chips fg-raid-raids" role="group" aria-label="${escapeAttr(TX('ui.fg-raid-pick-raid'))}">${raids.map(r=> `<button type="button" class="chip forge-chip ${r.id === raid.id ? 'on' : ''}" data-rc-raidpick="${escapeAttr(r.id)}" aria-pressed="${r.id === raid.id}">${escapeHtml(r.icon || '🐙')} ${escapeHtml(r.name || r.id)}</button>`).join('')}</div>` : ''}
    <div class="fr-head"><h3>${escapeHtml(raid.icon || '🐙')} ${escapeHtml(raid.name || raid.id)}</h3>
      <span class="forge-coin fr-shards" title="${escapeAttr(TX('ui.rc-forge-raid-sub', {name: raid.name || raid.id, p, l}))}">${escapeHtml(TX('ui.rc-shards-count', {icon: raidShardIcon(raid), n: raidShardsOf(raid.id), name: raidShardName(raid)}))}</span></div>
        <div class="fg-rstrip" role="group" aria-label="${escapeAttr(TX('ui.fg-raid-strip'))}">${ids.map(x=>{ const dx = defs[x], sx = raidCardRevealed(x, dx), rx = sx && raidRecipeReady(raid, x), on = x === id;
      return `<button type="button" class="fg-rs ${on ? 'on' : ''} ${sx ? '' : 'is-unseen'} ${rx ? 'is-ready' : ''}" data-rc-pick="${escapeAttr(x)}" aria-pressed="${on}" aria-label="${escapeAttr(sx ? dx.name : TX('ui.rc-forge-unknown'))}">${sx ? cardTileHTML(dx, {inPlay:true}) : back}${rx ? '<span class="forge-ready-badge" aria-hidden="true">🔨</span>' : ''}</button>`; }).join('')}</div>
    <div class="fg-raid-main">
      <div class="fg-rv" id="raidViewer" tabindex="0" role="img" aria-roledescription="${escapeAttr(TX('ui.fg-rv-hint'))}" aria-label="${escapeAttr(seen ? d.name : TX('ui.rc-forge-unknown'))}">
        <div class="fg-rv-spot" aria-hidden="true"></div>
        <div class="fg-rv-float"><div class="fg-rv-card ${foil ? 'is-foil' : ''}">
          <div class="fg-rv-face fg-rv-front">${seen ? cardTileHTML(d, {inPlay:true, extraClass: look}) : back}</div>
          <div class="fg-rv-face fg-rv-back" aria-hidden="true"><span class="bw-back bk-unit"></span></div>
          <span class="fg-rv-glare" aria-hidden="true"></span>
        </div></div>
        <div class="fg-rv-hint"><button type="button" class="btn small ghost" data-rv-turn>↻ ${escapeHtml(TX('ui.fg-rv-turn'))}</button></div>
      </div>
      <div class="fg-raid-side">
        <h3 class="fg-raid-name">${escapeHtml(seen ? d.name : TX('ui.rc-forge-unknown'))} <small class="fr-rar">${escapeHtml(String(rar))}</small></h3>
        ${seen ? '' : `<p class="forge-note fr-unseen-note">${escapeHtml(TX('ui.rc-forge-unseen'))}</p>`}
        <div class="fg-recipe" role="table" aria-label="${escapeAttr(TX('ui.fg-recipe'))}"><div class="fg-rc-head" role="row"><b role="columnheader">${escapeHtml(TX('ui.fg-recipe'))}</b></div>
          ${raidRecipeRows(raid, id).map(r=>{ const ok = r.have >= r.need; return `<div class="fg-rc-row ${ok ? 'is-ok' : 'is-short'}" role="row"><span class="ic" role="cell" aria-hidden="true">${r.html ? r.icon : escapeHtml(r.icon)}</span><span class="nm" role="cell">${escapeHtml(r.name)}</span><b class="need" role="cell">${r.need}</b><small class="have" role="cell">${escapeHtml(TX('ui.fg-recipe-have', {n: r.have}))}</small><i class="mk" role="cell" aria-hidden="true">${ok ? '✓' : '✗'}</i></div>`; }).join('')}</div>
        <button type="button" class="btn ${ready ? 'primary' : ''} forge-act fg-raid-craft" data-rc-craft="${escapeAttr(id)}" data-rc-raid="${escapeAttr(raid.id)}" ${ready ? '' : 'aria-disabled="true"'}>🔨 ${escapeHtml(TX('ui.rc-forge-craft'))}${forgeRaidCostHTML(raid, cost)}</button>
        <div class="fg-owned"><b>${escapeHtml(owned ? TX('ui.rc-forge-owned', {n: owned}) : TX('ui.fg-owned-none'))}</b>${groups.length ? `<div class="fg-owned-list">${groups.map(g=> `<span class="fg-chip">${escapeHtml(TX('ui.nf-copy-level', {n: g.level}))} · ${escapeHtml(g.label)}${g.uids.length > 1 ? ` ×${g.uids.length}` : ''}</span>`).join('')}</div>` : ''}</div>
      </div>
    </div>
  </div>`;
}
function raidCraftAnimation(v, raid){
  return new Promise(resolve=>{
    const card = v && v.querySelector('.fg-rv-card');
    if(!card || reducedMotion() || !card.animate){ resolve(); return; }
    v.classList.add('is-crafting');
    for(let k = 0; k < 8; k++){ const s = document.createElement('i'); s.className = 'fg-rv-shard'; s.textContent = raidShardIcon(raid); v.appendChild(s);
      const a = (k / 8) * Math.PI * 2, R = 170;
      s.animate([{transform:`translate(-50%, -50%) translate(${(Math.cos(a) * R).toFixed(0)}px, ${(Math.sin(a) * R).toFixed(0)}px) scale(1)`, opacity:0}, {opacity:1, offset:.25}, {transform:'translate(-50%, -50%) translate(0, 0) scale(.3)', opacity:0}], {duration: 700, delay: k * 60, easing:'cubic-bezier(.5,0,.7,1)', fill:'forwards'}).onfinish = ()=> s.remove(); }
    setTimeout(()=>{ card.animate([{filter:'brightness(1)'}, {filter:'brightness(2.2)'}, {filter:'brightness(1)'}], {duration: 600, easing:'ease-out'}); try{ SoundKit.clang && SoundKit.clang(); }catch(e){} }, 760);
    setTimeout(()=>{ v.classList.remove('is-crafting'); resolve(); }, 1400);
  });
}
function villageGo(k, el){
  if(matchState && !matchState.over) return; const S = villageState(); try{ SoundKit.woodKnock(); }catch(e){}
  if(S.at[k] !== 1){ (S.lit[k] || VL[k].go)(); return; }
  if(S.won.includes(k)) activateSpot(FEATURE_SPOTS.find(x=> x.key === VL[k].spot)); else{ if(el) denyShake(el); showToast(TX('toast.that-opens-up-later-keep-pushing')); }
}
function adminSetRaidTickets(n){
  if(!adminAllowed()) return null;
  settleRaidPoints();
  const before = Number(myCurrencies.raidPoints) || 0, after = Math.max(0, Math.min(999, Math.round(Number(n) || 0)));
  myCurrencies.raidPoints = after;
  if(after >= RAID_POINTS_MAX || !myCurrencies.raidPointsUpdatedAt) myCurrencies.raidPointsUpdatedAt = new Date().toISOString();
  saveCurrencies();
  try{ logTxn({action:'adminRaidTickets', source:'Admin', before, after}); }catch(e){}
  return after;
}
function itemsHudHTML(m){
  if(!itemsUsableIn(m)) return '';
  const c = loadItems().counts, n = Object.keys(ITEM_DEFS).reduce((t, id)=> t + (c[id]||0), 0);
  const used = kitUsesUsed(m), max = kitUsesMax(m), spent = used >= max;
  if(!n && !used) return '';
  let fade = '';
  if(spent){ const t = m.kitSpentAt ? Date.now() - m.kitSpentAt : Infinity; if(!(t < KIT_FADE_MS)) return ''; fade = ` style="animation-delay:-${Math.max(0, Math.round(t))}ms"`; }
  const title = spent ? TX('ui.kit-spent', {max}) : TX('ui.kit-pill-title', {max});
  return `<button type="button" class="hud-pill hud-pack${used ? ' has-used' : ''}${spent ? ' is-used is-spent' : ''}" id="hudPackBtn"${fade} title="${escapeAttr(title)}" aria-label="${escapeAttr(TX('ui.kit-pill-aria', {n, nth: used, of: max}))}">🎒 <span class="hud-pack-n">${n}</span>${used ? `<span class="hud-pack-used" aria-hidden="true">${used}/${max}</span>` : ''}</button>`;
}
function openPackPopover(btn){
  let pop = document.getElementById('packPop'); if(pop){ pop.remove(); return; }
  const m = matchState; if(!itemsUsableIn(m)) return;
  const c = loadItems().counts, nUsed = kitUsesUsed(m), max = kitUsesMax(m), used = nUsed >= max;
  pop = document.createElement('div'); pop.id = 'packPop'; pop.className = 'pack-pop' + (used ? ' is-used' : ''); pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Field kit');
  const seen = loadInvSeen(), vis = invVisible(Object.keys(ITEM_DEFS).map(id=> ({key:'kit:' + id, id, count:c[id]||0})), seen); if(vis.changed) saveInvSeen(seen);
  pop.innerHTML = `<b class="pack-pop-h">🎒 Field kit <small class="pack-pop-uses${nUsed ? ' has-used' : ''}">${escapeHtml(TX('ui.kit-head-sub', {n: nUsed, max}))}</small></b>${kitGrantsItemNode(m) ? `<p class="pack-pop-boss">${escapeHtml(TX('ui.kit-boss-bonus'))}</p>` : ''}${used ? `<p class="pack-pop-why">${escapeHtml(TX('ui.kit-spent', {max}))}</p>` : ''}${vis.list.map(it=>{ const id = it.id, d = ITEM_DEFS[id], why = used ? 'used' : itemBlockReason(id, matchState), hard = why === 'used' || why === 'none';
    return `<button type="button" class="pack-item ${it.isNew ? 'is-new' : ''} ${why ? 'is-blocked' : ''}" data-item="${id}" ${hard ? 'disabled' : why ? 'aria-disabled="true"' : ''}><span class="pack-ico">${d.icon}</span><span class="pack-txt"><b>${escapeHtml(d.name)}${it.isNew ? ' <span class="inv-new is-inline">New!</span>' : ''}</b><small>${escapeHtml(d.desc)}</small>${why && !hard ? `<small class="pack-why">${escapeHtml(why)}</small>` : ''}</span><span class="pack-n">×${c[id]||0}</span></button>`; }).join('')}`;
  document.body.appendChild(pop);
  const r = btn.getBoundingClientRect(); pop.style.left = Math.max(8, Math.min(innerWidth - pop.offsetWidth - 8, r.left + r.width/2 - pop.offsetWidth/2)) + 'px'; pop.style.top = Math.max(8, r.top - pop.offsetHeight - 8) + 'px';
  pop.addEventListener('click', e=>{ const b = e.target.closest('[data-item]'); if(!b) return;
    if(useItem(b.dataset.item)){ pop.remove(); return; }
    b.classList.remove('is-shake'); void b.offsetWidth; b.classList.add('is-shake'); setTimeout(()=> b.classList.remove('is-shake'), 420); });
  setTimeout(()=> document.addEventListener('pointerdown', function off(e){ if(!pop.contains(e.target) && e.target !== btn && !(btn.contains && btn.contains(e.target))){ pop.remove(); document.removeEventListener('pointerdown', off); } }), 0);
}
function applyWildpathPerks(engine, pl, stats){ applyPerkRanks(wildpathRanks(), engine, pl, stats); }
function wildpathRanks(){ try{ return JSON.parse(localStorage.getItem(WILDPATH_KEY) || '{}') || {}; }catch(e){ return {}; } }
function wildpathAvailable(){ return Math.max(0, wildpathPoints().total - wildpathSpent()); }
function tavernMarkTaken(id){ const st = tavernWeek(); st.taken = (st.taken||[]).concat([id]); try{ localStorage.setItem(TAVERN_WEEK_KEY, JSON.stringify(st)); }catch(e){} }
function deckDraftActive(){ return deckDraftOn; }
function renderDeckSectionInner(){
  const root = document.getElementById('view-deck'); pageBackOverride = null;
  setTimeout(()=> addTentPoles(root), 0);
  if(!deckEditingId && !deckShowList && deckSubTab==='list' && myDecks.some(d=> d.id===activeDeckId)) deckEditingId = activeDeckId;
  if(deckEditingId){
    if(activeDeckId!==deckEditingId){ endDeckDraft(); switchActiveDeck(deckEditingId); }
    deckDraftOn = true;
    document.getElementById('deckSaveBar')?.remove();
    root.innerHTML = `<div class="play-subtabs-row deck-switch-row">
        <div class="deck-switcher" role="tablist" aria-label="Your decks">
          ${myDecks.map(d=> `<button type="button" class="deck-chip ${d.id===deckEditingId?'on':''}" data-switchdeck="${d.id}" role="tab" aria-selected="${d.id===deckEditingId}"${d.id===deckEditingId?' title="Click to rename"':''}>${d.id===mainDeckId?'<span class="dc-star" title="Main deck: the one you play with">★</span>':''}${escapeHtml(d.name)}${deckIsLegal(d)?'':'<span class="dc-warn" title="Not ready to play: needs exactly '+DECK_SIZE+' cards">!</span>'}</button>`).join('')}
          <button type="button" class="deck-chip deck-chip-new" id="deckNewChip" title="New deck" aria-label="New deck">➕</button>
        </div>
        <div class="play-subtabs-actions">
          ${deckEditingId===mainDeckId ? `<span class="deck-main-tag ne-main-tag" title="${escapeAttr(TX('ui.ui4-main-deck-sub'))}"><b>★ ${escapeHtml(TX('ui.ui4-main-deck'))}</b><small>${escapeHtml(TX('ui.ui4-main-deck-sub'))}</small></span>`   : '<button type="button" class="btn small" id="deckMakeMainBtn" title="Play with this deck">★ Make main deck</button>'}
          <button type="button" class="btn small ghost" id="deckListBtn" title="${escapeAttr(TX('ui.deck2-my-decks'))}" aria-label="${escapeAttr(TX('ui.deck2-my-decks'))}">☰</button>
          ${(()=>{ const only = myDecks.length <= 1, tip = TX(only ? 'ui.ui51-deck-delete-only' : 'ui.ui51-deck-delete-tip'); return `<button type="button" class="btn small ghost dm-delete" id="deckDeleteBtn" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}"${only ? ' aria-disabled="true"' : ''}>🗑</button>`; })()  }
        </div>
      </div>
      <div id="deckBuilderBody"></div>`;
    root.querySelectorAll('[data-switchdeck]').forEach(b=> b.addEventListener('click', ()=>{ if(b.dataset.switchdeck === deckEditingId){ startDeckRename(b, b.dataset.switchdeck); return; } deckLeaveGuard(()=>{ endDeckDraft(); deckEditingId = b.dataset.switchdeck; renderDeckSection(); }); }));
    document.getElementById('deckNewChip').addEventListener('click', e=>{ if(deckSlotDenied(e.currentTarget)) return;   deckLeaveGuard(()=>{ endDeckDraft(); const d = createNewDeck(); deckEditingId = d.id; renderDeckSection(); }); });
    const mm = document.getElementById('deckMakeMainBtn');
    if(mm) mm.addEventListener('click', ()=>{ if(deckDirty) commitDeckDraft(); setMainDeck(deckEditingId); SoundKit.codeImport && SoundKit.codeImport(); renderDeckSection(); });
    armDeckDelete(document.getElementById('deckDeleteBtn'), deckEditingId, ()=>{ deckEditingId = null; deckShowList = true; renderDeckSection(); }, ()=>{ discardDeckDraft(); endDeckDraft(); });
    pageBackOverride = ()=> deckLeaveGuard(()=>{ endDeckDraft(); deckEditingId = null; deckShowList = true; deckHeroView = false; renderDeckSection(); });
    document.getElementById('deckListBtn').addEventListener('click', pageBackOverride);
    renderPlayerSubTab(document.getElementById('deckBuilderBody'));
    { const sv = document.getElementById('deckSaveBtn'), dc = document.getElementById('deckDiscardBtn');
      if(sv) sv.addEventListener('click', ()=>{ commitDeckDraft(); showToast(TX('toast.deck-saved'), 'ok'); renderDeckSection(); });
      if(dc) dc.addEventListener('click', ()=>{ discardDeckDraft(); renderDeckSection(); }); }
    return;
  }
  endDeckDraft();
  root.innerHTML = '<div id="deckSubBody"></div>';
  const body = document.getElementById('deckSubBody');
  if(deckSubTab==='sim' && !adminEntryVisible()) deckSubTab = 'list';
  if(deckSubTab==='sim'){ body.innerHTML = '<div id="view-sim"></div>'; renderSim(); return; }
  renderDeckListTab(body);
}
function bwTextDialog({title, body, value, placeholder, okLabel, readonly}){
  return new Promise(resolve=>{
    const ov = document.createElement('div'); ov.className = 'modal-overlay bw-text-dialog';
    ov.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="${escapeAttr(title)}">
      <div class="modal-head-row"><h2>${escapeHtml(title)}</h2><button type="button" class="modal-close-btn" data-x aria-label="Close">✕</button></div>
      ${body ? `<p class="panel-sub">${escapeHtml(body)}</p>` : ''}
      <textarea rows="3" spellcheck="false" ${readonly ? 'readonly' : ''} placeholder="${escapeAttr(placeholder||'')}">${escapeHtml(value||'')}</textarea>
      <p class="btd-msg" aria-live="polite"></p>
      <div class="modal-actions"><button type="button" class="btn ghost" data-x>${readonly ? 'Close' : 'Cancel'}</button>
        <button type="button" class="btn primary" data-ok>${escapeHtml(okLabel || (readonly ? '📋 Copy' : 'OK'))}</button></div></div>`;
    document.body.appendChild(ov);
    const ta = ov.querySelector('textarea'), msg = ov.querySelector('.btd-msg');
    const done = v=>{ ov.remove(); resolve(v); };
    ov.querySelectorAll('[data-x]').forEach(b=> b.onclick = ()=> done(null));
    ov.onclick = e=>{ if(e.target === ov) done(null); };
    ov.onkeydown = e=>{ if(e.key==='Escape'){ e.stopPropagation(); done(null); } else if(e.key==='Enter' && !e.shiftKey && !readonly){ e.preventDefault(); ov.querySelector('[data-ok]').click(); } };
    ov.querySelector('[data-ok]').onclick = ()=>{
      if(readonly){ ta.select(); let ok = false; try{ ok = document.execCommand('copy'); }catch(e){} msg.textContent = ok ? '📋 Copied!' : 'Selected: press Ctrl/⌘ + C to copy.'; if(ok) setTimeout(()=> done(ta.value), 600); return; }
      done(ta.value);
    };
    setTimeout(()=>{ ta.focus(); if(readonly) ta.select(); }, 30);
  });
}
function mysteryPacksLeft(){ try{ if(!wanderingMerchantToday() || !wandererState().found) return 0; if(FEATURE_SPOTS.some(sp=> sp.key==='wanderer') && !featureUnlocked('wanderer')) return 0; return Math.max(0, MYSTERY_PER_VISIT - (wandererState().mystery||0)); }catch(e){ return 0; } }
function noteMysteryBought(n){ const ws = wandererState(); ws.mystery = (ws.mystery||0) + n; saveWandererState(ws); }
function shelfPriceHTML(c){ return [c.gold ? `${mapleLeafIconHTML()}${c.gold}` : '', c.gems ? `🍂${c.gems}` : ''].filter(Boolean).join(' '); }
function nav4DeckGo(sub){ deckSubTab = sub; if(currentTab === 'deck'){ renderDeckSection(); refreshPageBar('deck'); } else switchTab('deck'); }
function nav3Layout(){ try{ const v = localStorage.getItem(NAV3_KEY); return v === 'B' || v === 'C' ? v : 'A'; }catch(e){ return 'A'; } }
function handBox(){
  const strip = document.getElementById('handStrip'), bf = document.getElementById('battlefieldEl'); if(!strip || !bf || !document.body.classList.contains('bw-in-match')) return null;
  const at = el=>{ let x = 0, y = 0; for(let e = el; e; e = e.offsetParent){ x += e.offsetLeft; y += e.offsetTop; } return {l: x - scrollX, t: y - scrollY, r: x - scrollX + el.offsetWidth, b: y - scrollY + el.offsetHeight}; };
  const fanDeg = parseFloat(getComputedStyle(strip).getPropertyValue('--fan-deg')) || 4;
  const s = at(strip), sc = getComputedStyle(strip), pad = parseFloat(sc.paddingLeft) + parseFloat(sc.paddingRight), cs = [...strip.querySelectorAll(':scope > .card-tile')].map(c=>{ const q = at(c), lean = Math.sin((parseFloat(c.style.getPropertyValue('--fan')) || 0) * fanDeg * Math.PI / 180) * (q.b - q.t) / 2, x = -strip.scrollLeft; return {l: Math.max(s.l, q.l + x) + lean, r: Math.min(s.r, q.r + x) + lean, t: q.t, b: q.b}; });
  const own = [...strip.querySelectorAll(':scope > .card-tile')], cardsW = own.length ? own[own.length - 1].offsetLeft + own[own.length - 1].offsetWidth - own[0].offsetLeft : 0;
  const lw = document.getElementById('leaderWidgetWrap'), L = lw && lw.offsetWidth ? at(lw) : null, lead = L && L.t < s.b && L.b > s.t ? L : null, all = cs.concat(lead || []); if(!all.length) return null;
  const B = at(bf); return {l: Math.min(...all.map(q=> q.l)), r: Math.max(...all.map(q=> q.r)), t: Math.min(...all.map(q=> q.t)), h: Math.max(...all.map(q=> q.b - q.t)), lead, pad  , strip: s, bfC: (B.l + B.r) / 2, bfB: B.b, n: cs.length, cardsW};
}
function renderShop(){
  try{ (window.requestIdleCallback || setTimeout)(()=>{ ensureGroup('pack').catch(()=>{}); }); }catch(e){}
  const root = document.getElementById('view-shop'); if(currentTab === 'shop') try{ refreshPageBar('shop'); }catch(e){}
  try{ ensureMarketStreet(); }catch(e){}
  const signedInShop = packsOpen();
  const prem = shopMode === 'premium';
  const merchants = merchantsUnlocked();
  root.innerHTML = `${cartDoodadsHTML()}<div class="panel"><h2 class="sr-only">${merchants.length >= 2 ? '🏮' : '🛒'} ${shopsTitle()}</h2>${nav1ShopTabsHTML()  }
      <details class="uxd-info"><summary aria-label="${escapeAttr(TX('ui.uxd-more'))}"><span>${escapeHtml(TX('ui.uxd-shop-short'))}</span><i aria-hidden="true">ⓘ</i></summary><p class="panel-sub">${merchants.length >= 2 ? `${merchants.map(sp=> sp.icon + ' ' + escapeHtml(sp.name)).join(' and ')} share a counter. ` : ''}${escapeHtml(TX('ui.rw5-shop-sub'))}</p></details><!-- 2026-12-07 (UXD): one short line, the long explainer behind an info toggle --> <!-- 2026-10-23 (package RW5): each pack its own pool; was "Packs of cards from Pack 1 (N cards)" -->
      ${signedInShop ? '' : `<div class="shop-guest-cta"><span>🔒 ${Number(myCurrencies && myCurrencies.gold) > 0 ? escapeHtml(TX('ui.econ4-guest-leaves', {n: Math.floor(Number(myCurrencies.gold)).toLocaleString()})) : "Sign in to open packs — it's free."}</span><button type="button" class="btn" id="shopSignInBtn">Sign in</button></div>`}
      <div class="forge-currency-row" id="shopCurrencyRow">${shopCurrencyRowInnerHTML()}</div>${typeof ui29ShopBarHTML === 'function' ? ui29ShopBarHTML() : ''  }
    </div>
    <div class="shop-pack-grid" id="shopPackGrid"></div>
    ${prem ? '' : wanderingMerchantShopHTML()  }
    <div class="panel shop-reveal-panel" id="shopRevealPanel" hidden>
      <div class="forge-preview-wrap" id="shopRevealMount"></div>
      <p id="shopRevealText"></p>
    </div>
    <!-- Flea Market: originally shipped 2026-09-25 as a deliberately disabled "Coming Soon"
         stub button (per that day's request). Reverted 2026-09-29 — the live game should never
         tell a player a feature isn't live yet, so a real-but-inert stub is no longer the right
         call. Trading still isn't implemented, so the panel is hidden entirely until it is,
         rather than shown as a greyed-out promise. See receiveLockedCard()'s own comment for the
         "arrives locked" data model this would eventually feed into. -->
    `;
  root.classList.toggle('is-premium-shop', prem);
  root.querySelectorAll('[data-nav1shop]').forEach(b=> b.onclick = ()=>{ if(shopMode === b.dataset.nav1shop) return; try{ SoundKit.woodKnock && SoundKit.woodKnock(); }catch(e){} placeSwap('shop', shopMode === 'premium' ? 'premium' : 'shop', ()=>{ shopMode = b.dataset.nav1shop; shopSelected = null; renderShop(); }, {repeat: true}); });
  if(prem){
    const g = document.getElementById('shopPackGrid'), has = shelfRows().length > 0;
    if(!has) g.innerHTML = `<div class="panel"><p class="panel-sub">${escapeHtml(TX('ui.shop1-premium-empty'))}</p></div>`; else renderShopShelves(g, packsOpen());
    const sib2 = document.getElementById('shopSignInBtn'); if(sib2) sib2.onclick = ()=> requireSignIn('to open packs', ()=> renderShop());
    return;
  }
  const grid = document.getElementById('shopPackGrid');
  const signedIn = packsOpen();
  const pool = packCardPool();
  if(!pool.length){ grid.innerHTML = `<div class="panel"><p class="panel-sub">New packs are coming soon.</p></div>`; wireWanderingMerchantShop(root); return; }
  renderShopShelves(grid, signedIn);
  try{ if(typeof ui29WireShop === 'function') ui29WireShop(root); }catch(e){}
  const sib = document.getElementById('shopSignInBtn'); if(sib) sib.onclick = ()=> requireSignIn('to open packs', ()=> renderShop());
  wireWanderingMerchantShop(root);
}
function nurseChipHTML(id){ const v = nurseMasteryOf(id); return `<span class="nurse-chip${v >= 13 ? ' is-high' : ''}" title="${escapeAttr(nurseMasteryTip(id))}" aria-label="${escapeAttr('Nursing mastery ' + v)}">${NURSE_ICON}<b>${v}</b></span>`; }
function nestSlotLayout(n){
  n = n || nestState(); const open = nestSlotsOpen(n), slots = new Array(open).fill(null), rest = [], waiting = [];
  nestPlaced(n).forEach(e=>{ const s = e.slot; if(Number.isInteger(s) && s >= 0 && s < open && !slots[s]) slots[s] = e; else rest.push(e); });
  rest.forEach(e=>{ const i = slots.indexOf(null); if(i >= 0) slots[i] = e; else waiting.push(e); });
  return {slots, waiting, open};
}
function hatchCrackSvg(){
  return `<svg class="he-cracks" viewBox="0 0 100 100" aria-hidden="true"><defs><filter id="heGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6"/></filter></defs>${HATCH_CRACKS.map((ps, i)=> `<g class="he-crack-g c${i + 1}">${ps.map(d=> `<path class="he-light" d="${d}" pathLength="1" filter="url(#heGlow)"/><path class="he-split" d="${d}" pathLength="1"/>`).join('')}</g>`).join('')}</svg>`;
}
function packLevelUpsHTML(){ return ensureGroup("pack").then(()=> packLevelUpsHTML.apply(this, arguments)); }
function schedulePackReveals(){
  if(packRevealTimer) return;
  const tick = ()=>{ packRevealTimer = null; if(!packRevealQueue.length) return;
    if(!packRevealReady()){ packRevealTimer = setTimeout(tick, 300); return; }
    const first = packRevealQueue[0], same = [], rest = [];
    packRevealQueue.splice(0).forEach(b=> (b.pack.id === first.pack.id ? same : rest).push(b));
    packRevealQueue.push(...rest);
    packRevealInFlight = true;
    if(!pl1PackSession) pl1PackSession = []; pl1PackSession.push({pack: first.pack, opened: same.map(b=> b.o)});
    const prior = !rest.length && pl1PackSession.length > 1 ? pl1PackSession.slice(0, -1) : null;
    const open = ()=>{ { const ov = document.getElementById('packOpenOverlay'); if(ov && !ov.hidden){ setTimeout(open, 300); return; } } try{ SoundKit.tapeRip && SoundKit.tapeRip(); }catch(e){}
      try{ openPackAnimation(first.pack, same.map(b=> b.o), {bundle: same.length > 1 ? same.length : 0, oneByOne:true, moreAfter: rest.length, priorOpened: prior, earlier: pl1PackSession.slice(0, -1),
        takeRest: ()=>{ const g = []; packRevealQueue.splice(0).forEach(b=>{ const x = g.find(y=> y.pack.id === b.pack.id); if(x) x.opened.push(b.o); else g.push({pack: b.pack, opened: [b.o]}); }); return g; },
        onClose: ()=>{ packRevealInFlight = false; if(!packRevealQueue.length) pl1PackSession = null; schedulePackReveals(); if(!packRevealQueue.length) setTimeout(()=>{ try{ maybeOfferDeckSwap(); }catch(e){} }, 400); }}); }
      catch(e){ packRevealInFlight = false; console.error('[Bramblewood] pack reveal', e); schedulePackReveals(); } };
    floatRewardPackUp(open); };
  packRevealTimer = setTimeout(tick, 80);
}
function myFactionPackId(){ const f = (typeof loadFactionChoice === 'function') ? loadFactionChoice() : 'otters'; if(f === 'hummingbirds') return 'hummingbird'; if(f === 'both') return (Math.random() < 0.5 ? 'otter' : 'hummingbird'); return 'otter'; }
function factionPackForNode(node){
  if(node && node.packDrop && FACTION_PACKS[node.packDrop]) return node.packDrop;
  const kind = baseKind(node.kind||'skirmish');
  if(kind === 'boss' || kind === 'finalboss' || kind === 'raidboss') return myFactionPackId();
  let people = null; try{ people = node.people || peopleOfDeck(node.deck); }catch(e){}
  const sub = Object.values(FACTION_PACKS).find(fp=> fp.kind==='sub' && fp.people === people);
  return sub ? sub.id : myFactionPackId();
}
function isPlainCard(d){ return !!d && !Object.keys(d.effects || {}).length; }
function factionPoolCopiesOf(d){ return !d ? 0 : maxCopiesForRarity(d.rarity === 'starter' ? 'common' : d.rarity); }
function journeysHTML(){
  if(!journeysOpen()) return '';
  const st = loadJourneys();
  const rows = Object.keys(SUBFACTION_JOURNEYS).map(k=>{ const j = SUBFACTION_JOURNEYS[k], n = st[k]|0, next = j.steps[n];
    const where = next ? (()=>{ const f = findConquestNode(next[0], next[1]); return f ? conquestNodeLabel(next[0], next[1]) : next[0]; })() : '';
    const tail = next ? `<div class="jr-next"><b>Next:</b> ${escapeHtml(next[2])} <span class="jr-where">${escapeHtml(where)}</span></div>` : `<div class="jr-next">${j.ends ? `${(FACTION_PACKS[k]||{}).name ? 'The ' + escapeHtml(FACTION_PACKS[k].name.replace(/ Bundle$/, '')) + ' walk with you now.' : 'Finished.'}` : 'The trail goes on past the Sundered Peak.'}</div>`;
    return `<div class="jr-row ${next ? '' : 'is-done'}"><span class="jr-ico" aria-hidden="true">${j.icon}</span><div class="jr-body"><div class="jr-name">${escapeHtml(j.name)} <span class="jr-count">${n}/${j.steps.length}${j.ends ? '' : '+'}</span></div>${tail}</div></div>`; }).join('');
  return `<section class="qn-board qn-journeys ${journeysAdminOnly() ? 'is-admin-hidden' : ''}"><div class="qn-sign"><b>Journeys</b><span>${journeysAdminOnly() ? '🙈 hidden from players (Admin only)' : 'each step wins you two cards'}</span></div>${rows}</section>`;
}
function mapRewardNodeKey(map){ if(!map || !map.nodes) return null; const e = map.nodes.find(n=> n.ender); if(e) return e.key; const b = map.nodes.slice().reverse().find(n=> ['boss','finalboss'].includes(baseKind(n.kind||''))); return (b || map.nodes[map.nodes.length - 1] || {}).key || null; }
function mapEndPackRefs(mapId, node){
  if(!MAP_END_PACKS || !node) return [];
  const mains = mainConquestMaps(), idx = mains.findIndex(m=> m.id === mapId); if(idx < 0 || mapRewardNodeKey(mains[idx]) !== node.key) return [];
  return [{kind:'end', id: mapEndPackId(idx)}, {kind:'faction', id:'mine'}];
}
function resetGuildSkills(){ guildSkills = {guildId: null, status: 'idle', levels: {}, seeds: 0, at: Date.now()}; }
function setGuildSkillPreview(levels){ try{ if(levels) localStorage.setItem(GUILD_SKILL_PREVIEW_KEY, JSON.stringify(levels)); else localStorage.removeItem(GUILD_SKILL_PREVIEW_KEY); }catch(e){} }
function guildBrowseCreatePanelHTML(){
  return `<div class="panel">
      <h2>🛡️ Create a Guild</h2>
      <p class="panel-sub">You're not in a guild yet. Start your own, or join one below.</p>
      <form id="guildCreateForm" class="cloud-link-form">
        <input id="guildNameInput" placeholder="Guild name (3-24 characters)" minlength="3" maxlength="24" required>
        <input id="guildTagInput" placeholder="Tag (2-5 characters, e.g. OAK)" minlength="2" maxlength="5" required>
        <input id="guildIconInput" placeholder="Icon emoji (optional, default 🛡️)" maxlength="4">
        <button type="submit" class="btn primary">Create Guild</button>
        <div class="panel-sub" id="guildCreateMsg"></div>
      </form>
    </div>
    <div class="panel">
      <h2>🔍 Join a Guild</h2>
      <div id="guildBrowseList">${guildBrowseList===null ? '<div class="empty-hint">Loading guilds…</div>'
        : guildBrowseError ? netErrorHTML(TX('net.guild-list-failed'), 'guildList', ()=>{ guildBrowseList = null; guildBrowseError = false; renderGuild(); })
        : guildBrowseListHTML(guildBrowseList)}</div>
    </div>`;
}
function loadPersonal(){ try{ return JSON.parse(localStorage.getItem(PERSONAL_KEY) || '{}') || {}; }catch(e){ return {}; } }
function profileCollectionCardHTML(){
  const c = collectionScoreInfo();
  return `<button type="button" class="panel pf-achv-card pf-score-card" id="pfScoreBtn" title="${escapeAttr(TX('ui.score-open-codex'))}">
    <span class="pf-achv-ico" aria-hidden="true">📚</span>
    <span class="pf-achv-body"><b>${escapeHtml(TX('ui.score-title'))}: ${c.score} / ${c.max}</b><small>${escapeHtml(TX('ui.score-cards', {n: c.owned, total: c.total}))} · ${escapeHtml(TX('ui.score-brambles', {n: c.brambles, total: c.bramblesTotal}))}</small>
      <span class="pf-tile-bar"><span style="width:${c.pct}%"></span></span></span>
    <span class="pf-go" aria-hidden="true">›</span>
  </button>`;
}
function res4TrailDrawChallenges(week){
  const pool = TRAIL_CHALLENGES.filter(c=> !c.needs || featureUnlockedSafe(c.needs)), r = seededRng(hashStr('trail:' + week)), out = [];
  const left = pool.slice(); while(out.length < TRAIL_CH_PER_WEEK && left.length) out.push(left.splice(Math.floor(r() * left.length), 1)[0].id);
  return out;
}
function res4TrailChallengeProgress(c, q){ q = q || loadQuestState(); return Math.min(c.goal, (q.weekly || {})[c.counter] || 0); }
function res4TrailGrantTier(t, st, month){
  const r = TRAIL_FREE[t - 1] || {}, cur = {};
  ['gold', 'dust', 'kibble', 'metal'].forEach(k=>{ if(r[k]){ grantCurrency(k, r[k]); cur[k] = (cur[k] || 0) + r[k]; } });
  if(r.kit){ const got = featureUnlockedSafe('fieldkit') ? grantKitItems(r.kit) : []; const miss = r.kit - got.length; if(miss > 0){ grantCurrency('gold', miss * TRAIL_KIT_FALLBACK_GOLD); cur.gold = (cur.gold || 0) + miss * TRAIL_KIT_FALLBACK_GOLD; } }
  if(r.capsule){ addEnergyCapsules(r.capsule); setTimeout(()=>{ try{ showToast(TX('toast.you-found-an-energy-capsule-tap', {ENERGY_CAPSULE_AMOUNT}), 'ok'); }catch(e){} }, 1200); }
  if(r.ticket) grantRaidTicketItems(r.ticket);
  if(r.pack) res4TrailGrantPack('tier');
  if(r.faction) res4TrailGrantPack('faction');
  if(r.chest) res4TrailGrantPack('chest');
  if(r.title && st){ const label = TX('ui.res4-title', {month: res4MonthName(month || st.month)}); st.titles = (st.titles || []).filter(x=> x !== label).concat([label]); res4TrailSave(st); }
  return cur;
}
function res4TrailOpen(){ try{ return loadTutorialDone() || adminModeEnabled || devModeEnabled; }catch(e){ return false; } }
function profileAchievementsCardHTML(){
  const ctx = achievementContext();
  const claimed = ACHIEVEMENT_DEFS.filter(d=> myClaimedAchievements.has(d.id)).length;
  const ready = ACHIEVEMENT_DEFS.filter(d=> { const st = achievementStatus(d, ctx); return st.claimable && !st.claimed; }).length;
  return `<button type="button" class="panel pf-achv-card" id="pfAchvBtn">
    <span class="pf-achv-ico">🏆</span>
    <span class="pf-achv-body"><b>Achievements</b><small>${claimed}/${ACHIEVEMENT_DEFS.length} claimed${ready ? ` · <em>${ready} ready to claim</em>` : ''}</small>
      <span class="pf-tile-bar"><span style="width:${Math.round(claimed/ACHIEVEMENT_DEFS.length*100)}%"></span></span></span>
    <span class="pf-go" aria-hidden="true">›</span>
  </button>`;
}
function openCharacterEditor(){
  let ov = document.getElementById('pfCharOverlay');
  if(!ov){ ov = document.createElement('div'); ov.id = 'pfCharOverlay'; ov.className = 'modal-overlay'; document.body.appendChild(ov); }
  ov.innerHTML = `<div class="modal pf-char-modal" role="dialog" aria-label="Your character"><button type="button" class="modal-close-btn" id="pfCharClose" aria-label="Close">✕</button>${avatarCustomizerHTML()}</div>`;
  ov.hidden = false;
  wireAvatarCustomizer();
  const close = ()=>{ ov.hidden = true; ov.innerHTML = ''; document.removeEventListener('keydown', onKey, true); if(currentTab==='profile') renderProfile(); };
  const onKey = e=>{ if(e.key==='Escape'){ e.stopImmediatePropagation(); close(); } };
  document.addEventListener('keydown', onKey, true);
  ov.querySelector('#pfCharClose').onclick = close;
  ov.onclick = e=>{ if(e.target===ov) close(); };
}
function wireTutorialReset(root){
  root.querySelectorAll('[data-tutreset]').forEach(btn=>{ const label = btn.textContent; btn.addEventListener('click', ()=>{
    if(!btn.dataset.armed){ btn.dataset.armed = '1'; btn.textContent = TX('ui.mp-reset-confirm'); setTimeout(()=>{ if(btn.isConnected){ delete btn.dataset.armed; btn.textContent = label; } }, 4000); return; }
    delete btn.dataset.armed; btn.textContent = label; resetTutorials(btn.dataset.tutreset === 'all'); showToast(TX('ui.ui52-reset-done'), 'ok'); }); });
}
async function socialRefresh(){
  if(!Social.ready) return;
  let data, error;
  try{ ({ data, error } = await cloudAnswer('friends', cloudUserId)); }catch(e){ error = e; }
  if(error){ console.warn('friendships', error); Social.listError = true; if(currentTab==='friends') renderFriendsListOnly(); return; }
  Social.listError = false;
  Social.rows = data || [];
  const ids = Social.rows.map(r=> r.requester_id===cloudUserId ? r.addressee_id : r.requester_id);
  await Registry.users.get(ids);
  Social.online = net1OnlineFromSeen(socialBuckets().friends.map(f=> f.other), Date.now());
  refreshFriendsBadge(); socialLive();
  if(currentTab==='friends') renderFriends();
}
function marketRetry(){ const mount = document.getElementById('marketMount'); Market.error = null; Market.mineError = false; Market.listings = null;
  if(mount) renderMarketInto(mount);
  marketLoad().then(()=>{ const m = document.getElementById('marketMount'); if(m) renderMarketInto(m); }); }
function renderFleaMarket(){
  const root = document.getElementById('view-market'); if(!root) return;
  root.innerHTML = `<div class="panel mk-panel"><h2>🧺 Flea Market</h2>
      <p class="panel-sub">Buy cards from other players and sell the ones you don't need.</p>
      <div class="forge-currency-row" id="shopCurrencyRow">${shopCurrencyRowInnerHTML()}</div></div>
    <div id="marketMount"></div>`;
  const mount = document.getElementById('marketMount');
  renderMarketInto(mount);
  marketLoad().then(()=>{ if(currentTab==='market' && document.getElementById('marketMount')===mount) renderMarketInto(mount); });
}
function a11yPageH1(tab){
  const wrap = document.getElementById('mainContent'); if(!wrap) return;
  let h = document.getElementById('pageH1');
  if(!h){ h = document.createElement('h1'); h.id = 'pageH1'; h.className = 'sr-only'; wrap.insertBefore(h, wrap.firstChild);
    const sk = document.getElementById('skipLink'); if(sk) sk.addEventListener('click', e=>{ e.preventDefault(); wrap.focus({preventScroll: true}); }); }
  h.textContent = _t(A11Y_TAB_H1[tab] || (String(tab).charAt(0).toUpperCase() + String(tab).slice(1)));
}
function renderEntranceAuth(){
  const el = document.getElementById('entranceAuthArea');
  if(!el) return;
  if(myProfile && myProfile.name){
    el.innerHTML = `<p class="entrance-welcome-back">${hasPlayedBefore() ? `Welcome back, <b>${escapeHtml(myProfile.name)}</b>` : `Welcome, <b>${escapeHtml(myProfile.name)}</b>!`} 🌰</p>
      <button class="btn primary big splash-enter" id="startBtn">▶ Start</button>
      <p class="ui12-auth-wait" id="ui12AuthWait" role="status" aria-live="polite" hidden></p>
      <p class="entrance-account-line" id="entranceAccountLine" hidden></p>`;
    const btn = document.getElementById('startBtn');
    if(btn) btn.addEventListener('click', ()=>{ if(ui12CloudLoading()) return; triggerEntranceAnimation(); });
  } else {
    const early = el.querySelector('#loginForm[data-early]'); if(early) early.removeAttribute('data-early'); else
    el.innerHTML = `<form id="loginForm" class="entrance-login-form" autocomplete="off" novalidate>
        <label class="entrance-name-label" for="loginNameInput">What should we call you?</label>
        <input id="loginNameInput" type="text" maxlength="24" minlength="${NAME_MIN_LEN}" placeholder="Your warband name" autocomplete="off" aria-describedby="loginNameMsg" autofocus>
        <p class="name-len-msg" id="loginNameMsg" role="alert" aria-live="polite" hidden></p>
        <button type="submit" class="btn primary big splash-enter" id="loginSubmitBtn">🌿 Enter the Grove</button>
      </form>
      <p class="ui12-auth-wait" id="ui12AuthWait" role="status" aria-live="polite" hidden></p>
      <button type="button" class="btn ghost small entrance-signin-btn" id="entranceSignInBtn">🔑 Sign in</button>
      <p class="entrance-account-line" id="entranceAccountLine" hidden></p>
      <p class="entrance-login-note">${ONLINE_RAID_VISIBLE ? 'No account needed to play — Enter the Grove to jump straight in as a guest. Already have an account? Sign in above to sync progress, Online Raid, and Shop packs across devices.' : escapeHtml(TX('ui.entrance-login-note'))}</p>`; 
    const form = document.getElementById('loginForm');
    function handleLoginSubmit(e){
      if(e) e.preventDefault();
      if(ui12CloudLoading()) return;
      try{
        const input = document.getElementById('loginNameInput');
        const raw = (input && input.value || '').trim().slice(0,24);
        if(input && !nameLongEnough(raw)){ showNameLenMsg(input, document.getElementById('loginNameMsg'), true); input.focus(); return; }
        saveMyProfile({name: raw}); markNameChosen();
        renderEntranceAuth(); triggerEntranceAnimation();
      }catch(err){
        console.error('[Bramblewood] loginForm submit failed:', err);
        try{ saveMyProfile({name:'Woodland Warrior'}); }catch(e2){}
        try{ renderEntranceAuth(); }catch(e3){}
      }
    }
    if(form) form.addEventListener('submit', handleLoginSubmit);
    { const ni = document.getElementById('loginNameInput'); if(ni && !ni.value){ const nm = ['Fernwick','Mossy Pip','Acorn Ranger','Thistle','Wren Hollow','Burrow Pip','Clover Scout','Bramble Wren']; ni.value = nm[Math.floor(Math.random() * nm.length)]; ni.addEventListener('focus', ()=> ni.select()); try{ ni.select(); }catch(e){} } }
    { const ni = document.getElementById('loginNameInput'); if(ni) ni.addEventListener('input', ()=> showNameLenMsg(ni, document.getElementById('loginNameMsg'), false)); }
    const submitBtn = document.getElementById('loginSubmitBtn');
    if(submitBtn) submitBtn.addEventListener('click', e=>{
      if(submitBtn._bwHandled) return;
      submitBtn._bwHandled = true;
      setTimeout(()=>{ submitBtn._bwHandled = false; }, 50);
      setTimeout(()=>{ if(document.getElementById('loginForm')) handleLoginSubmit(e); }, 0);
    });
    const signInBtn = document.getElementById('entranceSignInBtn');
    if(signInBtn) signInBtn.addEventListener('click', ()=>{ if(ui12CloudLoading()) return; requireSignIn('to sync your progress', ui12EnterAfterSignIn); });
  }
  if(I18nM){ el.insertAdjacentHTML('beforeend', `<label class="entrance-lang"><span aria-hidden="true">🌐</span><select class="lang-select" aria-label="${escapeAttr(_t('Language'))}"></select></label>`); wireLanguageSelects(); }
  refreshAccountUI();
  ui12RefreshFrontLock();
}
function conquestParallaxMount(layout, map){
  if(!layout) return;
  const t = performance.now() / 1000, d = s=> `animation-delay:-${(t % (2 * s)).toFixed(1)}s`;
  layout.insertAdjacentHTML('afterbegin', `<div class="cq-par${tierNum(mapNumberOf(map.id)) >= 2 ? ' tier-2' : ''}" aria-hidden="true"><i class="cq-par-b" style="${d(55)}"></i><i class="cq-par-c" style="${d(80)}"></i></div>`);
  cqParEl = layout.firstElementChild;
}
function mapHeadFolded(map){
  if(!map || !map.id) return false;
  if(mapHeadLastMap !== map.id){ mapHeadLastMap = map.id; mapHeadOpen = false; if(mapHeadFirstLook !== map.id) mapHeadFirstLook = null; }
  const phone = window.matchMedia && matchMedia('(max-width:560px)').matches;
  if(mapHeadFirstLook === map.id) return phone;
  const seen = mapHeadSeenList(); if(seen.includes(map.id)) return true;
  seen.push(map.id); try{ localStorage.setItem(MAP_HEAD_SEEN_KEY, JSON.stringify(seen)); }catch(e){}
  mapHeadFirstLook = map.id; return phone;
}
function mountCaveLamp(m){
  const bf = document.getElementById('battlefieldEl'); if(!bf) return;
  const want = !!(m && !m.testKit && battleWeatherKind(m) === 3 && fxAtLeast('med'));
  let el = bf.querySelector(':scope > .bf-cave-lamp');
  if(!want){ if(el) el.remove(); return; }
  if(el) return;
  el = document.createElement('div'); el.className = 'bf-cave-lamp'; el.setAttribute('aria-hidden', 'true'); bf.appendChild(el);
  if(caveLampMove) document.removeEventListener('pointermove', caveLampMove);
  let raf = 0, px = 0, py = 0;
  caveLampMove = ev=>{ px = ev.clientX; py = ev.clientY; if(raf) return; raf = requestAnimationFrame(()=>{ raf = 0;
    const lamp = document.querySelector('#battlefieldEl > .bf-cave-lamp'); if(!lamp){ document.removeEventListener('pointermove', caveLampMove); caveLampMove = null; return; }
    const r = lamp.getBoundingClientRect(); if(!r.width) return;
    lamp.style.setProperty('--lx', ((px - r.left)/r.width*100).toFixed(1) + '%'); lamp.style.setProperty('--ly', ((py - r.top)/r.height*100).toFixed(1) + '%'); }); };
  document.addEventListener('pointermove', caveLampMove, {passive:true});
}
function closeLanguagePanel(){
  const btn = document.getElementById('langBtn');
  const panel = document.getElementById('langPanel');
  if(!panel || panel.hidden) return;
  panel.hidden = true;
  if(btn){ btn.classList.remove('is-open'); btn.setAttribute('aria-expanded','false'); }
}
function flagFirstFieldFlash(side){
  const rowEl = document.getElementById(side==='A' ? 'rowMine' : 'rowEnemy');
  if(!rowEl) return;
  rowEl.classList.remove('goes-first-flash'); void rowEl.offsetWidth;
  rowEl.classList.add('goes-first-flash');
  setTimeout(()=> rowEl.classList.remove('goes-first-flash'), 1100);
  const rect = rowEl.getBoundingClientRect();
  if(rect.width<=0 || rect.height<=0) return;
  const LEAVES = ['🍁','🍂','🍃'];
  const layer = (window.autumnWeather && window.autumnWeather.layerFront) || document.body;
  const count = 6 + Math.floor(Math.random()*3);
  for(let i=0;i<count;i++){
    const leaf = document.createElement('span');
    leaf.className = 'field-first-leaf';
    leaf.textContent = LEAVES[Math.floor(Math.random()*LEAVES.length)];
    leaf.style.left = (rect.left + Math.random()*rect.width) + 'px';
    leaf.style.top = (rect.top + rect.height*0.3 + Math.random()*rect.height*0.4) + 'px';
    leaf.style.fontSize = (16 + Math.random()*10) + 'px';
    leaf.style.setProperty('--pop-x', (Math.random()*80-40).toFixed(0)+'px');
    leaf.style.setProperty('--pop-rot', (Math.random()*300-150).toFixed(0)+'deg');
    leaf.style.animationDelay = (Math.random()*0.15) + 's';
    layer.appendChild(leaf);
    setTimeout(()=> leaf.remove(), 1400);
  }
}
function bubbleFollowWrite(f){
  const r = f.r; if(!r) return;
  const l = Math.round(Math.max(4, Math.min(innerWidth - f.bw - 4, r.left + r.width/2 - f.bw/2)))  , t = Math.round(Math.max(4, r.top - f.bh - 6));
  if(l !== f.l){ f.l = l; f.b.style.left = l + 'px'; }
  if(t !== f.t){ f.t = t; f.b.style.top = t + 'px'; }
}
function setVoiceLinesMode(v){ try{ localStorage.setItem(VOICE_LINES_KEY, v); }catch(e){} }
async function rankOpenNow(kind, ref, opponent, wins){
  if(rankEnded.has(ref)) return;
  const put = (how, d)=>{ const s = rankLoad(), o = s.open[kind]; if(o && o.ref === ref) o.how = how; if(d){ s.srv = 1; if(d.state) s[kind] = d.state; if(d.gone) rankGone(kind, s, d.gone); } rankSave(s); };
  await rankFlush(kind);
  { const s = rankLoad(); s.open[kind] = {ref, how: isSignedIn() && !rankMissing ? 'ask' : 'local'}; rankSave(s); }
  if(!rankOnline()) return; if(rankLoad().wait[kind] || rankEnded.has(ref) || wins >= 10) return put(rankLoad().srv ? 'fail' : 'local');
  const d = await rankCall('rank_start', {p_kind: kind, p_ref: ref, p_opponent: /^[0-9a-f-]{36}$/i.test(opponent || '') ? opponent : null, p_wins: Math.max(0, wins | 0)});
  if(!d.err) put('open', d); else if(rankMissing) put('local');
}
function expFxLines(fx){
  const live = expeditionLoad().run; fx = BramblewoodRogue.fxOf(live && !live.over ? live : {loop: BramblewoodRogue.LOOP_V}, fx);
  const out = [], n = k=> Number(fx[k]) || 0, say = (k, v)=> out.push(TX('ui.ex-fx-' + k, {n: v}));
  ['hp', 'heal', 'shells'].forEach(k=>{ if(n(k)) say(k, n(k)); }); if(n('floor')) say('floor', -n('floor'));
  if(n('off')) out.push(TX('ui.exs-off', {n: n('off')}));
  ['lvRand', 'lvAll', 'twin', 'picks', 'price', 'winShells', 'winHeal', 'skip', 'rest', 'options', 'arm', 'sh', 'lumber', 'draw', 'foeHp', 'foeHand'].forEach(k=>{ if(n(k)) say(k, n(k)); });
  if(n('addCard')) out.push(TX('ui.ex-fx-addCard')); if(n('scout')) out.push(TX(live && !live.over && !BramblewoodRogue.isLoop(live) ? 'ui.ex-r-oldmap-d' : 'ui.exs-scout'));
  if(fx.phase) out.push(TX(fx.phase === 'night' ? 'ui.ex-fx-night' : 'ui.ex-fx-day')); ['clear', 'calm', 'tide'].forEach(k=>{ if(fx[k]) out.push(TX('ui.ex-fx-' + k)); });
  [].concat(fx.fk || []).forEach(k=> out.push(TX('ui.fk-' + BramblewoodRogue.fkId(k))));
  const m = fx.army; if(m){ const who = expWhoText(m.f);
    if(m.atk && m.hp) out.push(TX('ui.ex-fx-army-ah', {who, n: m.atk, v: m.hp})); else if(m.atk) out.push(TX('ui.ex-fx-army-a', {who, n: m.atk})); else if(m.hp) out.push(TX('ui.ex-fx-army-h', {who, n: m.hp}));
    Object.keys(m.add || {}).forEach(k=> out.push(TX('ui.ex-fx-army-k', {who, skill: expSkillText(k, m.add[k])}))); }
  return out;
}
function vlPlay(steps, end){ vlSkip(); const timers = [], fin = ()=>{ timers.forEach(clearTimeout); vlPlay.end = null; end(); }, cue = n=>{ try{ if(n && SoundKit[n]) SoundKit[n](); }catch(e){} };
  if(reducedMotion() || !fxAtLeast('low') || document.hidden){ cue(steps[0][2]); end(); return; }
  vlPlay.end = fin; steps.forEach(([ms, f, c])=> timers.push(setTimeout(()=>{ cue(c); if(f) f(); }, ms))); timers.push(setTimeout(fin, steps.at(-1)[0])); }