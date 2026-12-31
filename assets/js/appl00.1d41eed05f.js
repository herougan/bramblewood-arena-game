
function deckRankBlockFor(counts, id, defs, leaders){ try{ return BramblewoodBudget.deckRankBlock(counts, id, defs, leaders); }catch(e){ return null; } }
function deckLeaderIds(){ try{ const l = matchLeaderId(); return l ? [l] : []; }catch(e){ return []; } }
function deckRankProblemText(counts, leaders){ let over = []; try{ over = BramblewoodBudget.deckRankOver(counts, getCardDefs(), leaders); }catch(e){}
  if(!over.length) return ''; const o = over[0]; return TX('toast.dr-deck-over-cap', {rank: _t(deckRankLabel(o.rank)), n: o.n, cap: o.cap, out: o.n - o.cap}); }
function deckRankOkOrWarn(counts, leaders){ const t = deckRankProblemText(counts, leaders); if(!t) return true; showToast(t, 'warn'); try{ SoundKit.deny && SoundKit.deny(); }catch(e){} return false; }
function kwGlossOf(key){
  if(_kwG.has(key)) return _kwG.get(key);
  const kw = keywordRegistry().list.find(x=> x.key === key); let g = null;
  if(kw && kw.gloss) g = {name: kw.gloss.name, c: kw.gloss.c || kw.c, text: kw.gloss.text};
  else if(kw && key.indexOf('res:') === 0 && KW_RES_TIP[key.slice(4)]) g = {name: key.slice(4), c: kw.c, text: TX(KW_RES_TIP[key.slice(4)])};
  _kwG.set(key, g); return g;
}
function standardFormatOn(){ try{ return localStorage.getItem(STANDARD_FORMAT_KEY)==='1'; }catch(e){ return false; } }
function getDraftableIds(includeHidden){
  const defs = getCardDefs();
  return Object.keys(defs).filter(id=>!defs[id].token && !defs[id].test && !defs[id].hero && defs[id].cardType!=='materia' && !defs[id].derivedFrom && (includeHidden || !isCardHiddenForPlayer(defs[id])) && !hofBlocked(defs[id], defs));
}
function isHofVariant(d){ return !!(d && d.hallOfFame && (d.hallOfFame.variant==='classic' || d.hallOfFame.variant==='antique')); }
function hofBlocked(d, defs){
  if(!isHofVariant(d)) return false;
  if(d.hallOfFame.draft) return true;
  if(d.hallOfFame.variant==='antique') return !antiqueCheck(d, defs || getCardDefs()).ok;
  return false;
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
function cp1Prog(players, pid, c, k){ try{ const eng = matchState && matchState.engine; return eng && eng.pipProgress && players ? (eng.pipProgress(players, pid, c).find(x=> x.key === k) || null) : null; }catch(err){ return null; } }
function cp1HandPip(k, d, html){ try{ if(!CP1_COUNT.has(k) || !d || !matchState || matchState.over) return html; const r = cp1Prog(matchState.players, viewerHandPid(matchState), {defId: d.id, uid: -1}, k); if(!r) return html; const o = cp1Out(k, r);
  return `<span class="p2-pip p2-cnt ${o.on ? 'p2-on' : 'p2-off'}${o.inl ? ' p2-col' : ''}" data-p2="${k}" title="${escapeAttr(o.tip)}" aria-label="${escapeAttr(o.tip)}">${html.replace(/ (title|aria-label)="[^"]*"/g, '')}${o.inl ? `<b class="p2-n">${o.inl}</b>` : ''}</span>`; }catch(err){ return html; } }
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
function isUnlimitedCard(id){ return false; }
function bestCopyIdx(id){ const o = copyOrder(id); return o.length ? o[0] : -1; }
function deckCopyLevels(id, n){
  copyModelOn(); copyModelSync(id); const a = myCardCopies[id] || [], o = copyOrder(id), out = [];
  let picks = []; try{ picks = typeof deckCopyPicks === 'function' ? deckCopyPicks(id) : []; }catch(e){ picks = []; }
  if(picks.length){ const uids = deckCopyUidsFor(id, n); uids.forEach(u=>{ const c = a.find(x=> x && x.uid === u); out.push(c ? copyLevel(id, c) : copyBaseLevelOf(id)); });
    while(out.length < n) out.push(copyBaseLevelOf(id)); return out.sort((x, y)=> y - x); }
  for(let k = 0; k < n; k++) out.push(k < o.length ? copyLevel(id, a[o[k]]) : copyBaseLevelOf(id));
  return out;
}
function deckCopyEntries(id, n){
  copyModelOn(); copyModelSync(id); const a = myCardCopies[id] || [], o = copyOrder(id), out = [], gemOf = c=>{ try{ return socketGemOfCopy(id, c); }catch(e){ return null; } };
  let picks = []; try{ picks = typeof deckCopyPicks === 'function' ? deckCopyPicks(id) : []; }catch(e){ picks = []; }
  if(picks.length){ deckCopyUidsFor(id, n).forEach(u=>{ const c = a.find(x=> x && x.uid === u); out.push(c ? {L: copyLevel(id, c), gem: gemOf(c)} : {L: copyBaseLevelOf(id), gem: null}); }); }
  else for(let k = 0; k < n && k < o.length; k++) out.push({L: copyLevel(id, a[o[k]]), gem: gemOf(a[o[k]])});
  while(out.length < n) out.push({L: copyBaseLevelOf(id), gem: null});
  return out.map((x, i)=> [x, i]).sort((x, y)=> y[0].L - x[0].L || x[1] - y[1]).map(x=> x[0]);
}
function ownedDeckForMatch(counts, engineDefs){
  if(!counts || (typeof standardMatchActive !== 'undefined' && standardMatchActive)) return counts;
  if(!copyModelOn()) return counts;
  Object.keys(matchDefsOverlay || {}).forEach(k=>{ if(k.includes('~cp')) delete matchDefsOverlay[k]; });
  const out = {}; let any = false;
  Object.keys(counts).forEach(id=>{ const n = counts[id] | 0;
    if(n <= 0 || id === HERO_ID || /[~@]/.test(String(id))){ out[id] = (out[id] || 0) + (counts[id] || 0); return; }
    if(isUnlimitedCard(id)) materializeCopies(id, n);
    if(!(myCardCopies[id] || []).length){ out[id] = (out[id] || 0) + n; return; }
    const lv = deckCopyEntries(id, n), top = lv[0].L, bc = myCardCopies[id][bestCopyIdx(id)], best = (myCardCopies[id] || []).length ? copyLevel(id, bc) : top;
    let bestGem = null; try{ bestGem = socketGemOfCopy(id, bc); }catch(e){}
    lv.forEach(({L, gem})=>{ const d = L === top && top === best && gem === bestGem ? null : copyDefAt(id, L, gem);
      if(!d){ out[id] = (out[id] || 0) + 1; return; }
      matchDefsOverlay[d.id] = d; if(engineDefs) engineDefs[d.id] = d; out[d.id] = (out[d.id] || 0) + 1; any = true; }); });
  try{ invalidateCardDefs(); }catch(e){}
  return out;
}
function copyFinishClass(d, copy){
  const p3 = p3WornFinish(d, copy); if(p3) return p3;
  if(!copy || !copy.foil) return '';
  return copy.finish && copy.finish !== 'auto' ? 'is-holo holo-' + copy.finish + (copy.finish === 'cosmos' ? ' holo-starlight' : '') : holoClass(d);
}
function canLeadDef(d){
  if(!d || d.token || d.test || d.hero || !(!d.cardType || d.cardType === 'unit')) return false;
  if(d.effects && (d.effects.leader || d.effects.dictator)) return true;
  return RARITY_TIER_BANDS.indexOf(d.rarity || 'common') >= RARITY_TIER_BANDS.indexOf('heroic');
}
function matchLeaderId(){ const defs = getCardDefs(); return myLeaderId && canLeadDef(defs[myLeaderId]) ? myLeaderId : null; }
function randomAiDeck(){
  const defs = getCardDefs();
  const pool = getDraftableIds(true).filter(id=>!defs[id].locked);
  if(pool.length===0) return {'otter-centurion':3,'bee-knight':5,'bee-drone':3,'dolphin-knight':3,'caustic-scorpion':3,'ent':1,'yeti':1,'scraper-of-skies':1}  ;
  const shuffled = [...pool].sort(()=>Math.random()-0.5);
  const distinctCount = Math.max(1, Math.min(pool.length, 5 + Math.floor(Math.random()*5)));
  const chosen = shuffled.slice(0, distinctCount);
  const counts = {}; chosen.forEach(id=> counts[id]=0);
  const perCardCap = Math.max(4, Math.ceil(DECK_SIZE/chosen.length));
  let total = 0, guard = 0;
  while(total < DECK_SIZE && guard++ < 2000){
    const id = chosen[Math.floor(Math.random()*chosen.length)];
    if(counts[id] >= perCardCap) continue;
    if(counts[id] >= maxCopiesForRarity(defs[id].rarity) || deckRankBlockFor(counts, id, defs, [])) continue;
    counts[id]++; total++;
  }
  for(let i = 0; total < DECK_SIZE && i < shuffled.length * 4; i++){ const id = shuffled[i % shuffled.length];
    if((counts[id]||0) >= Math.min(perCardCap, maxCopiesForRarity(defs[id].rarity)) || deckRankBlockFor(counts, id, defs, [])) continue; counts[id] = (counts[id]||0) + 1; total++; }
  Object.keys(counts).forEach(id=>{ if(!counts[id]) delete counts[id]; });
  return counts;
}
function copySocketGem(id, uid){ const m = myCardSockets[id]; const k = m && uid ? m[uid] : null; return k && gemValid(k) ? k : null; }
function socketGemOfCopy(id, c){ return c && c.uid ? copySocketGem(id, c.uid) : null; }
function deckLevelFrom(counts, levelOf, leaders, cap){
  const defs = getCardDefs();
  const one = id=>{ const k = String(id).split('~')[0], d = defs[k]; if(!d) return 0; return ratingWeightOf(d) * ratingLevelFactor(levelOf(k), cap); };
  let t = 0;
  Object.keys(counts||{}).forEach(id=>{ t += (counts[id]||0) * one(id); });
  (leaders||[]).filter(Boolean).forEach(id=>{ t += 2 * one(id); });
  return Math.max(0, Math.round(t));
}
function ui23MyBR(){ const m = matchState;
  if(m && m.refDeck && m.players && m.players[1]){ const p1 = m.players[1], counts = {}; (p1.deck || []).concat(p1.hand || []).forEach(c=>{ const id = typeof c === 'string' ? c : c && c.defId; if(id) counts[id] = (counts[id] || 0) + 1; });
    return deckLevelFrom(counts, ()=> m.refDeck.level || 0, [m.leaderDefId]); }
  return mainDeckLevel(myDeckCounts, myLeaderId); }
function mainDeckLevel(counts, leaderId){
  if(copyModelOn()){ const defs = getCardDefs(); let t = 0;
    Object.keys(counts||{}).forEach(id=>{ const n = counts[id]|0, d = defs[String(id).split('~')[0]]; if(n <= 0 || !d) return; const w = ratingWeightOf(d);
      const ls = (myCardCopies[id]||[]).length ? deckCopyLevels(id, n) : null; for(let k = 0; k < n; k++) t += w * ratingLevelFactor(ls ? ls[k] : getCardLevel(id)); });
    if(leaderId && defs[leaderId]) t += 2 * ratingWeightOf(defs[leaderId]) * ratingLevelFactor(getCardLevel(leaderId));
    return Math.max(0, Math.round(t)); }
  return deckLevelFrom(counts, id=> getCardLevel(id), leaderId ? [leaderId] : []);
}
function maybeTerrainIntro(m){
  if(!m || m._terrainIntro) return; const tr = terrainOfMatch(m); if(!tr) return; m._terrainIntro = true;
  if(!(tr.t ? terrainSummary(tr.t, tr.rules) : Number(tr.rules.eruption) > 0)) return;
  setTimeout(()=>{ const bf = document.getElementById('battlefieldEl'); if(!bf || matchState !== m) return;
    const t = tr.t, er = Number(tr.rules.eruption) || 0;
    const b = document.createElement('div'); b.className = 'terrain-banner biome-' + (t ? t.biome : 'ash'); b.setAttribute('role', 'status');
    b.innerHTML = `<b>${escapeHtml(t ? `${t.icon} ${t.name}` : '🔥 ' + SCORCHED_NAME)}</b><span>${keywordizeHTML(escapeHtml(t ? terrainSummary(t, tr.rules) : scorchedGroundText(er)))}</span>`;
    bf.appendChild(b); try{ fxHook('terrainBanner', b); }catch(e){}
    setTimeout(()=>{ const c = document.getElementById('fieldCondCard'); if(!c || reducedMotion()){ b.classList.add('is-out'); return; }
      const cr = c.getBoundingClientRect(), br = b.getBoundingClientRect(); const dx = (cr.left + cr.width/2) - (br.left + br.width/2), dy = (cr.top + cr.height/2) - (br.top + br.height/2);
      b.style.transition = 'transform .65s cubic-bezier(.5,0,.75,0), opacity .65s ease-in'; b.style.animation = 'none';
      b.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.12)`; b.style.opacity = '0';
      setTimeout(()=>{ const c2 = document.getElementById('fieldCondCard'); if(c2){ c2.classList.remove('is-landing'); void c2.offsetWidth; c2.classList.add('is-landing'); setTimeout(()=> c2.classList.remove('is-landing'), 700); } }, 600); }, 5200);
    setTimeout(()=> b.remove(), 6000); }, 900);
}
function fightSerial(){ try{ return Number(localStorage.getItem(FIGHT_SERIAL_KEY)) || 0; }catch(e){ return 0; } }
function bumpFightSerial(){ try{ localStorage.setItem(FIGHT_SERIAL_KEY, String(fightSerial() + 1)); }catch(e){} }
function fieldRowsSeen(){ try{ return JSON.parse(localStorage.getItem(FIELD_ROWS_KEY) || '{}') || {}; }catch(e){ return {}; } }
function fieldRowHidden(key){ return fieldRowState(key) === 'unknown' && !(typeof adminModeEnabled !== 'undefined' && adminModeEnabled); }
function fieldRowGated(key){ try{ const f = FIELD2[key]; return !!(f && f.revealAfter && !revealAfterMet(f.revealAfter)); }catch(e){ return false; } }
function fieldRowState(key){ if(key === 'boon' || /^fk-/.test(key)){ const v = fieldRowsSeen()[key]; return v === fightSerial() && matchState && !matchState.over ? 'new' : 'known'; }   if(fieldRowGated(key)) return 'unknown'; const v = fieldRowsSeen()[key]; return v == null ? 'unknown' : (v === fightSerial() && matchState && !matchState.over ? 'new' : 'known'); }
function scorchedGroundText(){ return TX('ui.fx-scorched'); }
function fieldRowGateTip(row){ try{ return row && fieldRowGated(row.key) ? revealGateTip(FIELD2[row.key].revealAfter) : ''; }catch(e){ return ''; } }
function fieldRowQTip(row){ return fieldRowGateTip(row) || (row && row.qTip) || 'Shows what it does once it first happens'; }
function resolvedMatchIds(){ try{ const a = JSON.parse(localStorage.getItem(RESOLVED_MATCH_KEY) || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } }
function matchAlreadyResolved(uid){ return !!uid && resolvedMatchIds().includes(uid); }
function pl1XpOnMap(m){ return !!m && !ARENA_FIGHT_MODES.has(m.mode); }
function pl1NoteXpForMap(m){
  try{ if(!m || !pl1XpOnMap(m) || m.winner !== 1 || m.xpBefore == null || m.rewardDuplicate || !resultsShowXpBar(Object.assign({}, m, {over:true}))) return;
    const now = loadXp().xp; if(!(now > m.xpBefore) && !pl1XpPending) return;
    pl1XpPending = {from: pl1XpPending ? Math.min(pl1XpPending.from, m.xpBefore) : m.xpBefore, at: Date.now()}; pl2SaveXpPending();
    pl1XpOnMapSoon(); }catch(e){}
}
function deckLevelGapClass(enemy, mine){
  enemy = Math.max(0, +enemy||0); mine = Math.max(0, +mine||0);
  if(mine > 0 && enemy > 0){
    if(mine >= enemy*3) return 'lv-ltpink';
    if(mine >= enemy*2.5) return 'lv-pink';
    if(mine >= enemy*2) return 'lv-ltgreen';
  }
  const base = Math.max(mine, 0.0001);
  if(enemy > base*1.75) return 'lv-darkred';
  if(enemy > base*1.25) return 'lv-red';
  if(enemy > base*1.10) return 'lv-orange';
  return 'lv-green';
}
function sandboxResultsHTML(){
  const defs = getCardDefs();
  const q = sandboxSearch.trim().toLowerCase();
  let ids = Object.keys(defs);
  if(q) ids = ids.filter(id=> defs[id].name.toLowerCase().includes(q) || id.toLowerCase().includes(q));
  ids.sort((a,b)=> defs[a].name.localeCompare(defs[b].name));
  const shown = ids.slice(0, 60);
  if(!shown.length) return `<div class="empty-hint">No cards match "${escapeHtml(sandboxSearch)}".</div>`;
  const tiles = shown.map(id=>{
    const d = defs[id];
    const flags = [d.locked?'🔒':'', d.token?'🔁':'', d.test?'🧪':''].filter(Boolean).join('');
    return `<div class="sbx-pick" role="button" tabindex="0" data-sbxdef="${escapeAttr(d.id)}" title="Spawn ${escapeAttr(d.name)} for ${sandboxTarget.pid===1?'Mine':'Enemy'} (${sandboxTarget.side})">${cardTileHTML(d, {inPlay:true})}${flags ? `<span class="sbx-flags" aria-hidden="true">${flags}</span>` : ''}</div>`;
  }).join('');
  const moreNote = ids.length>shown.length ? `<div class="empty-hint sbx-more">…and ${ids.length-shown.length} more — narrow your search.</div>` : '';
  return tiles + moreNote;
}
function renderSandboxResults(){
  const el = document.getElementById('sbxResults'); if(!el) return;
  el.innerHTML = sandboxResultsHTML();
  el.querySelectorAll('.sbx-pick').forEach(row=>{
    row.addEventListener('click', ()=> sandboxSpawn(row.getAttribute('data-sbxdef')));
    row.addEventListener('keydown', e=>{ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); sandboxSpawn(row.getAttribute('data-sbxdef')); } });
  });
}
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
function skinsOwnedFor(id){ try{ return window.UnitFX ? UnitFX.skinsFor(id).filter(k=> k.owned) : []; }catch(e){ return []; } }
function shinyCopiesOwned(id){ return (myCardCopies[id]||[]).filter(c=> c && c.shiny).length; }
function deckLooksAll(){
  if(myDeckLooks) return myDeckLooks;
  let o = null; try{ o = JSON.parse(localStorage.getItem(DECK_LOOKS_KEY) || 'null'); }catch(e){}
  if(!o || typeof o !== 'object'){ o = legacyDeckLooks(myDeckCounts); try{ localStorage.setItem(DECK_LOOKS_KEY, JSON.stringify(o)); }catch(e){} }
  myDeckLooks = o; return o;
}
function legacyDeckLooks(counts){
  const o = {};
  Object.keys(counts || {}).forEach(id=>{ const n = counts[id] | 0; if(n <= 0) return; const l = {};
    const sh = Math.min(n, shinyCopiesOwned(id)); if(sh) l.shiny = sh;
    let sk = null; try{ sk = window.UnitFX && UnitFX.equippedSkin(id); }catch(e){} if(sk && n - sh > 0) l['skin:' + sk] = 1;
    if(Object.keys(l).length) o[id] = l; });
  return o;
}
function lookStock(id){
  const total = ownedCopiesOf(id), shiny = Math.min(shinyCopiesOwned(id), total === Infinity ? 99 : total), skins = {};
  skinsOwnedFor(id).forEach(k=> skins[k.id] = 1);
  return {total, shiny, skins, plain: total === Infinity ? Infinity : Math.max(0, total - shiny)};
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
function deckCopyPicks(id){ const all = deckLooksAll(), p = all['~picks'] && all['~picks'][id]; const a = myCardCopies[id] || [];
  return Array.isArray(p) ? p.filter(u=> a.some(c=> c && c.uid === u)) : []; }
function groundEffect(biome, tier){ void biome; void tier; return null; }
function dailyPortent(day){
  const dt = new Date(day * 86400000), mmdd = String(dt.getUTCMonth() + 1).padStart(2, '0') + '-' + String(dt.getUTCDate()).padStart(2, '0');
  const hol = PORTENT_HOLIDAYS[mmdd];
  if(hol) return {day, holiday: hol.name, holidayIcon: hol.icon, strange: false, effects: hol.fx.map(fieldEffectById).filter(Boolean)};
  const r = seededRng(hashStr('portent:' + day));
  const strange = r() < 1/7, maxWeird = strange ? 4 : 3;
  const x = r(); let slots = x < 0.2 ? 1 : x < 0.8 ? 2 : 3;
  const pool = FIELD_EFFECTS.filter(f=> !f.editorOnly && f.weird <= maxWeird)
    .concat(PORTENT_GROUNDS.map(b=> groundEffect(b, r() < 0.6 ? 1 : 2))).filter(Boolean);
  const picks = [], groups = new Set();
  const take = f=>{ picks.push(f); groups.add(f.group); slots -= f.cost; };
  if(strange){ const w4 = pool.filter(f=> f.weird === 4); take(w4[Math.floor(r() * w4.length)]); slots = Math.max(slots, 1); }
  for(let tries = 0; slots > 0 && tries < 40; tries++){
    const f = pool[Math.floor(r() * pool.length)];
    if(!f || groups.has(f.group) || f.cost > slots || (!strange && f.weird === 4)) continue;
    take(f);
  }
  if(!picks.length) take(fieldEffectById('daynight'));
  return {day, holiday: null, strange, effects: picks};
}
function portentRuleset(p){
  const rules = {}; let battleMode = 'open';
  p.effects.forEach(f=>{ if(f.rules) Object.assign(rules, f.rules); if(f.terrain) rules.terrain = f.terrain; if(f.battleMode) battleMode = f.battleMode; });
  const name = (p.holiday ? p.holiday + ': ' : p.strange ? 'Strange day: ' : '') + p.effects.map(f=> f.name).join(' · ');
  return {id:'daily-' + p.day, icon: p.effects.map(f=> f.icon).join(''), name, text: p.effects.map(f=> f.text.replace(/\.?$/, '.')).join(' ') + ' Whoever plays second starts with +1 Shield on its bramble.',
    rules, secondDraw:1, battleMode, portent: p};
}
function arenaThemeFor(day){ return portentRuleset(dailyPortent(day)); }
function arenaDayNumber(d){ return Math.floor(((d || new Date()).getTime() - new Date().getTimezoneOffset()*60000) / 86400000); }
function todaysArenaRuleset(d){
  const day = arenaDayNumber(d);
  try{ const forced = localStorage.getItem('bramblewood_arena_ruleset'); const f = ARENA_RULESETS.find(r=> r.id===forced); if(f) return Object.assign({battleMode:'open'}, f); }catch(e){}
  return arenaThemeFor(day);
}
function arenaExtraRows(rs){
  const r = (rs && rs.rules) || {}, out = [], add = (key, icon, name, text, short)=> out.push({key, icon, name, text, tip:'', short});
  if(Number(r.lumberEvery) > 0){ const n = Number(r.lumberEvery); add('lumberEvery', n === 2 ? '🪓' : '🪵', n === 2 ? 'Lumber Rush' : n === 3 ? 'Timber Fair' : 'Timber Drop', `Both sides gain 1 Lumber every ${n} rounds (the first on round ${n + 1}), on top of what cards give.`, `+1 Lumber every ${n} rounds`); }
  if(r.phase === 'day') add('midsummer', '☀️', 'Midsummer', 'Day all match: Diurnal units have their bonus all fight, and night never falls.', 'Always day');
  if(r.phase === 'nightFirst') add('dusk', '🌆', 'Dusk Start', `The match starts at night; day comes after round ${Number(r.phaseLen) || 3}, then they alternate.`, 'Starts at night');
  if((r.phase === 'cycle' || r.phase === 'nightFirst') && Number(r.phaseLen) === 1) add('restless', '🌀', 'Restless Sky', 'Day and night flip every round.', 'Day and night flip each round');
  if(Number(r.firstBlood) > 0) add('firstBlood', '🩸', 'First Blood', `The first Speed 2 unit to attack each round, on either side, hits +${r.firstBlood}.`, `First Speed 2 hit +${r.firstBlood}`);
  if(Number(r.actions) > 1) add('actions', '⚡', 'Double Time', `Each side plays ${r.actions} cards a turn.`, `${r.actions} cards a turn`);
  if(rs && rs.battleMode === 'gravity') add('collapse', '🧱', 'Collapse', 'When a card falls, the cards beside it slide toward the centre.', 'Cards slide to the centre');
  return out;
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
function syncFightTimeScale(m){ try{ if(hasGsap()){ gsap.globalTimeline.timeScale(m && m.finishing ? 20 : 1); gsap.ticker.lagSmoothing(m && m.resolving ? 0 : 500, 33); } }catch(e){} }
function fightPaletteFromArt(url){
  return new Promise(res=>{
    const img = new Image(); img.decoding = 'async';
    img.onload = ()=>{ try{ const c = document.createElement('canvas'); c.width = c.height = 8; const g = c.getContext('2d', {willReadFrequently:true}); g.drawImage(img, 0, 0, 8, 8);
      const d = g.getImageData(0, 0, 8, 8).data, avg = (y0, y1)=>{ const s = [0, 0, 0]; let n = 0; for(let y = y0; y < y1; y++) for(let x = 0; x < 8; x++){ const i = (y*8 + x)*4; s[0] += d[i]; s[1] += d[i+1]; s[2] += d[i+2]; n++; } return s.map(v=> v/n).concat(1); };
      res([avg(0, 4), avg(4, 8)]); }catch(e){ res(null); } };
    img.onerror = ()=> res(null); img.src = url; });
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
function needsPrayerOffer(m, pl, hc){
  const E = m && m.engine; if(!E || !E.prayerOf || !pl || !hc) return false;
  return !E.canPlay(pl, hc.defId, hc.uid) && E.isEcclesiaDef(hc.defId) && E.prayerOfferReady(pl) && pl.hand.length > 1 && E.canPlay(pl, hc.defId, hc.uid, 0, 1);
}
function discardZoneTitle(defId){
  if(defId){
    const {resource, amount} = pitchYieldOf(defId);
    return `Discard this card for +${amount} ${RESOURCE_LABEL[resource]||resource}`;
  }
  const generic = pitchYieldOf(null);
  return `Drag a card here to discard it for +${generic.amount} ${RESOURCE_LABEL[generic.resource]||generic.resource}. Discarded cards pile up here as your Graveyard.` + (pitchAllowedIn(matchState) ? ' ' + TX('ui.ui2-pitch-shift') : '');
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
function skyShadeOf(m, ph, tone){
  if(tone !== 'night') return '';
  try{ const pm = m.engine.getPhaseMode ? m.engine.getPhaseMode() : 'cycle'; if(pm !== 'cycle' && pm !== 'nightFirst') return '';
    const PL = m.engine.getPhaseLen ? m.engine.getPhaseLen() : 3; if(PL < 2) return '';
    const zs = m.engine.getZeitStart ? m.engine.getZeitStart() : null, rr0 = zs != null ? Math.max(0, (m.round||1) - zs) : Math.max(1, m.round||1) - 1, rip = (rr0 % PL) + 1;
    return rip === 1 ? '1' : rip === PL ? '3' : '2'; }catch(e){ return ''; }
}
function skyClassFor(tone, shade){ return 'sky-fx tone-' + tone + (shade ? ' nstep-' + shade : ''); }
function bfPillHTML(cls, ico, name, small, tipHTML, aria, newKey, newAlias){
  return `<button type="button" class="phase-pill bf-pill ${cls}" aria-expanded="false" aria-label="${escapeAttr(aria || name)}"><span aria-hidden="true">${ico}</span>${small ? `<small>${escapeHtml(small)}</small>` : ''}${newKey ? res3FieldNewHTML(newKey, newAlias)   : ''}<span class="tp-tip" role="tooltip">${tipHTML}</span></button>`;
}
function pillTipHTML(head, lines){ return `<b class="pt-h">${escapeHtml(head)}</b>${(lines||[]).filter(Boolean).map(t=> `<span class="pt-l">${keywordizeHTML(escapeHtml(t))}</span>`).join('')}`; }
function matchFieldTileHTML(def, cls, attrs, badges){
  const html = cardTileHTML(def, {inPlay:true, size:'compact'  , extraClass:'match-field-tile ' + cls, extraAttrs: attrs});
  return badges ? html.replace(/<\/div>\s*$/, badges + '</div>') : html;
}
function fieldEnvBiome(key){ if(FIELD2_BIOME[key]) return FIELD2_BIOME[key]; if(/^fk-/.test(key)) return (FIELD_KIND_LOOK[key.slice(3)] || [0, 'forest'])[1];   return key === 'dark' ? 'cave' : (key === 'gale' || key === 'wind') ? 'alpine' : /tide|Spout/i.test(key) ? 'water' : /frost/.test(key) ? 'tundra' : (key === 'night' || key === 'twilight' || key === 'misty') ? 'cave' : 'ash'; }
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
function fieldArtOf(key){ const a = key && FIELD_ART[key]; return a && a.art && !/^art\//.test(a.art) ? a.art : ''; }
function fieldPipOf(row){ if(!row) return ''; if(FIELD_PIP[row.key]) return FIELD_PIP[row.key]; if(row.fkOn) return row.fkOn === 'round' ? '⏱' : row.fkOn === 'spawn' ? '⬆️' : '';   const g = row.bossGimmick && bossGimmickDefOf(row.bossGimmick); return g && g.every ? '⏱' : ''; }
function avatarHTML(av, size, extraCls){
  const ch = AVATAR_CHARACTERS.find(c=>c.id===av.character) || AVATAR_CHARACTERS[0];
  const col = (AVATAR_COLORS.find(c=>c.id===av.color) || AVATAR_COLORS[0]).hex;
  const px = size || 56;
  return `<span class="bw-avatar ${extraCls||''}" style="--av:${col}; width:${px}px; height:${px}px; font-size:${Math.round(px*0.56)}px;" aria-hidden="true">${ch.emoji}</span>`;
}
function avatarTitleLabel(av){ return (AVATAR_TITLES.find(t=>t.id===av.title) || AVATAR_TITLES[0]).label; }
function ui16LookOf(kind, id){ const L = UI16_LOOKS[kind] || []; return L.find(x=> x.id === id) || L[0]; }
function ui16LookAttrs(av, kinds){
  av = av || {}; const want = kinds || ['bg', 'border', 'font'];
  return want.map(k=> `data-ui16-${k}="${escapeAttr(ui16LookOf(k, av[k]).id)}"`).join(' ');
}
function ui16NameHTML(av, name){
  av = av || {}; const p = ui16LookOf('prefix', av.prefix), s = ui16LookOf('suffix', av.suffix);
  return `${p.id !== 'none' ? `<span class="ui16-pre">${escapeHtml(TX('ui.ui16-prefix-' + p.id))}</span> ` : ''}<span class="ui16-nm">${cos2NameFxHTML(av, name || '')  }</span>${s.id !== 'none' ? ` <span class="ui16-suf">${escapeHtml(TX('ui.ui16-suffix-' + s.id))}</span>` : ''}`;
}
function cos2NameFxHTML(av, name){
  const it = av && typeof av.nameFx === 'string' ? COS.item('name-effect:' + av.nameFx) : null, fx = it && it.fx;
  if(!fx) return escapeHtml(name);
  let c = fx.colors || [];
  if(fx.kind === 'gradient' && Array.isArray(av.nameGrad)){ const g = av.nameGrad.filter(x=> typeof x === 'string' && /^#[0-9a-f]{6}$/i.test(x)).slice(0, 3); if(g.length > 1) c = g; }
  const cc = c.length === 2 ? [c[0], c[1], c[0]] : c;
  const vars = cc.length === 1 ? `color:${cc[0]}` : cc.map((x, i)=> `--tfx-g${i + 1}:${x}`).join(';');
  return vars ? `<span class="cos2-nfx" style="${vars}">${textFxHTML(name, fx.kind)}</span>` : textFxHTML(name, fx.kind);
}
function p3WornFinish(d, copy){
  const f = COS.myLook().finish, id = d && d.id, own = id ? (myCardCopies[id] || []) : []; if(!f || (copy && !own.includes(copy))) return '';
  return (copy ? copy.foil || copyLevel(id, copy) >= 5 : own.some(c=> c && c.foil) || topCopyLevel(id) >= 5) ? 'is-holo holo-' + f.finish : ''; }
function p3TileFinish(id){ const d = getCardDefs()[id], own = myCardCopies[id] || []; if(!d) return '';
  const m = copyFinishClass(d, own.find(c=> c && c.foil && c.finish) || own.find(c=> c && c.foil)).match(/\bholo-([a-z]+)/); return m ? m[1] : ''; }
function p3TileCls(id, where, pid, m){
  const mineL = COS.myLook(), L = where === 'board' ? p3LookOf(pid, m) : mineL, sk = L.skins[id], f = L === mineL && where !== 'detail' ? p3TileFinish(id) : '';
  if(where === 'board') return (sk || f ? ' p3-rim' : '') + (sk ? ' p3-skin p3s-' + sk.fx : '') + (f ? ' p3f-' + f : '');
  const move = !!sk && where === 'detail' && sk.tier !== 'S1' && fxAtLeast('med') && !reducedMotion();
  return (sk ? ' p3s p3s-' + sk.fx + (move ? ' p3s-move' : '') : '') + (f ? ' p3-sheen holo-' + f : ''); }
function deckNameFromCounts(counts, rnd){
  const defs = getCardDefs(); const ids = Object.keys(counts||{}).filter(id=> defs[id]).sort((a,b)=> (counts[b]-counts[a]) || ((defs[b].attack||0)+(defs[b].health||0)) - ((defs[a].attack||0)+(defs[a].health||0)));
  const head = ids[0] ? defs[ids[0]].name.split(' ').slice(-1)[0] : 'Grove';
  return `${head} ${VS_DECK_STYLES[Math.floor((rnd||Math.random)()*VS_DECK_STYLES.length)]}`;
}
function randomOpponentAvatar(rnd){
  const r = rnd || Math.random; const chars = AVATAR_CHARACTERS.slice(0,3);
  return {character: chars[Math.floor(r()*chars.length)].id, color: AVATAR_COLORS[Math.floor(r()*AVATAR_COLORS.length)].id, title: AVATAR_TITLES[Math.floor(r()*3)].id};
}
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
function ui53Plate(t){ if(!t.classList.contains('card-tile')) return; const b = t.closest('.board-card.has-guard'); if(!b) return;
  for(const gp of b.children) if(gp.classList.contains('guard-plates')){ const v = t.style.transform || ''; if(gp.style.transform !== v) gp.style.transform = v; return; } }
function battleNoticeClear(){ clearTimeout(BN.t); BN.q = []; BN.cur = null; document.querySelectorAll('.bn-host').forEach(e=> e.remove()); }
function fightPassEl(){ const b = document.getElementById('n3fPass'); return (b && !b.hidden && document.documentElement.dataset.layout !== 'B') ? b : document.getElementById('skipZone'); }
__bwLateIn.appl00=1;
