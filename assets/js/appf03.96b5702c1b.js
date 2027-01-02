
function i18nHtmlText(seg){
  try{
    const I = window.BramblewoodI18n; if(!seg || !I || !I.translate || I.current() === 'en' || !/\p{L}{2}/u.test(seg)) return seg;
    const raw = seg.replace(/&(amp|lt|gt|quot|#39|#x27|nbsp);/g, (m, e)=> ({amp:'&', lt:'<', gt:'>', quot:'"', '#39':"'", '#x27':"'", nbsp:'\u00a0'})[e]);
    const t = I.translate(raw);
    return t == null ? seg : t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }catch(e){ return seg; }
}
function bloom2Value(v){ const b = parseBloomCopyText(v) || {}, w = (Array.isArray(b.when) ? b.when : [b.when]).filter(Boolean).map(x=> String(x).toLowerCase().replace(/\s+/g, ''));
  return {when: w, mode: b.mode === 'or' ? 'or' : 'and', lumber: Math.max(0, Math.round(Number(b.lumber) || 0))}; }
function grantToText(g){ g = g || {}; const st = (g.attack || g.health) ? [`+${Number(g.attack)||0}/+${Number(g.health)||0}`] : []; return st.concat(Object.entries(g).filter(([k])=> k !== 'attack' && k !== 'health').map(([k, v])=> v === true ? k : `${k} ${v}`)).join(', '); }
function e22ResOf(e){ const r = e && typeof e.deliveryRes === 'string' ? e.deliveryRes.toLowerCase().replace(/s$/, '') : 'lumber'; return E22_RES.includes(r) ? r : 'lumber'; }
function zoneParts(k, v, e){ const own = e && e[k] ? e : null; return {n: numOr(own ? own[k] : Array.isArray(v) ? v[1] : v, zoneN0(ZONE_SK[k][0])), life: (own ? own[k + 'Life'] : Array.isArray(v) ? v[0] : 0) || 3}; }
function kinglyOfApp(e){ const g = e && e.kinglyGrant; return g && typeof g === 'object' && Object.keys(g).length ? g : KINGLY_DEFAULT_APP; }
function liegeOfApp(e){ const g = e && e.liegeGrant; return g && typeof g === 'object' && Object.keys(g).length ? g : LIEGE_DEFAULT_APP; }
function dmgWord(t){ return t && t !== 'physical' ? (DMG_LABEL[t] || t).toLowerCase() + ' ' : ''; }
function rarityComposeOf(rank, flag){ const k = typeof BramblewoodBudget !== 'undefined' && BramblewoodBudget.rarityCompose ? BramblewoodBudget.rarityCompose(rank, flag) : rank;
  if(!RARITY_DEFS.some(r=> r.key === k)){ const rd = RARITY_DEFS.find(r=> r.key === rank) || RARITY_DEFS[1]; RARITY_DEFS.push({key:k, label:`${RARITY_FLAG_LABEL[flag] || flag}-${rd.label}`, color:rd.color, special:true, as:rd.key, derived:true}); }
  return k; }
function rarityStops(key){ const r = rarityDef(key); return r.gradient || [r.color, r.color]; }
function keywordRegistry(){
  if(_kwReg && _kwReg.lang === kwLang()) return _kwReg;
  const list = [];
  STATUS_KEYWORDS.forEach(kw=> list.push({key:'st:' + kw.k, src: kw.re.source.replace(/^\\b\(|\)\\b$/g, ''), c: kw.c, cs: kw.cs, gloss: {name: kw.name, c: kw.c, text: kw.text}}));
  KEYWORD_RESOURCES.forEach(r=> list.push({key:'res:' + r.name, src: r.re, c: r.c, cs: r.cs, el: r.el}));
  Object.keys(SKILL_ELEMENT).forEach(k=>{ const p = (typeof SKILL_DEFS !== 'undefined' ? SKILL_DEFS : []).find(x=> x.key === k); if(!p || !p.label) return;
    [...new Set([p.label, i18nHtmlText(p.label)])].forEach(l=>{ const nb = /[^\x00-\x7f]/.test(l), one = !/\s/.test(l);
      list.push({key:'el:' + k, el: SKILL_ELEMENT[k], cs: true, nb, src: l.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s') + (one ? '(?=\\s+(?:\\d|N\\b|—))' : '(?:s)?')}); }); });
  KEYWORD_TERMS.forEach(t=> list.push({key:'term:' + t.name, src: t.re, cs: t.cs, gloss: t.text ? {name: t.name, text: t.text} : null}));
  const taken = new Set(list.map(x=> x.key.split(':')[1].toLowerCase()).concat(STATUS_KEYWORDS.map(k=> k.name.toLowerCase())));
  (typeof SKILL_DEFS !== 'undefined' ? SKILL_DEFS : typeof PASSIVE_DEFS !== 'undefined' ? PASSIVE_DEFS : []).forEach(p=>{ const l = String(p.label || '').trim(); if(p.reserved || l.length < 4 || taken.has(l.toLowerCase()) || (SKILL_ELEMENT[p.key] && /\s/.test(l))) return;     taken.add(l.toLowerCase());
    list.push({key:'skill:' + p.key, src: l.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s').replace(/&/g, '(?:&|&amp;)').replace(/'/g, "(?:'|&#39;|&#x27;|’)") + '(?:s)?', cs: true}); });
  list.sort((x, y)=> y.src.length - x.src.length);
  const re = new RegExp(list.map((x, i)=> `(?<k${i}>${x.nb ? x.src : `\\b(?:${x.src})\\b`})`).join('|'), 'gi');
  return (_kwReg = {list, re, lang: kwLang()});
}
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
function swarmSkillText(v, n){ return Array.isArray(v) && v.length && String(v[0]).startsWith('skill:') ? TX('ui.swarm-skill', {n: n || 1, skill: v.map(t=>{ const k = String(t).replace(/^skill:/, ''), d = skillDefOf(k); return (d && d.label) || k;   }).join(' / ')}) : ''; }
function engsk1208CarrionText(v, e){ const a = e && e.carrionDo && typeof e.carrionDo === 'object' && e.carrionDo.do ? e.carrionDo : null;
  return a ? TX('ui.sk-carrion-do', {action: (triggerDetailText(Object.assign({}, a, {on:'onAnyDeath'})) || a.do).replace(/\.$/, '')}) : TX('ui.sk-carrion', {n: numOr(v, 1)}); }
function eng23SeenWithMet(r){ if(!r || !Array.isArray(r.seenWith) || !r.seenWith.length) return false;
  try{ const defs = getCardDefs0(); for(const id of seenCardIds()){ const e = defs[id] && defs[id].effects; if(e && r.seenWith.some(k=> skillValOn(e[k]))) return true; } }catch(e){} return false; }
function plainSkillDefKeys(){ const n = SKILL_DEFS.length + PASSIVE_DEFS.length; if(plainDefMemo && plainDefMemo.n === n) return plainDefMemo.set;
  const set = new Set(); SKILL_DEFS.concat(PASSIVE_DEFS).forEach(p=>{ if(p && p.key && p.label && !p.retired && !p.get) set.add(p.key); }); plainDefMemo = {n, set}; return set; }
function effectiveCardDefsForHash(){
  const out = Object.assign({}, CARD_DEFS_BASELINE, liveCards);
  try{ if(typeof matchState!=='undefined' && matchState && matchState.engine && matchState.engine.derivedDefs) Object.assign(out, matchState.engine.derivedDefs); }catch(e){}
  Object.keys(liveDeletes).forEach(id=>{ delete out[id]; });
  return out;
}
function cheat2Ls(){ try{ return typeof localStorage !== 'undefined' ? localStorage : null; }catch(e){ return null; } }
function cheat2WalletIssues(w){ const out = []; if(!w || typeof w !== 'object') return out;
  Object.keys(CHEAT2_SANE).forEach(k=>{ if(w[k] == null) return; const v = Number(w[k]); if(!isFinite(v) || v < 0 || v > CHEAT2_SANE[k]) out.push(k); }); return out; }
function cheat2OnWalletSave(w, text, trusted){
  cheat2SealCheck();
  if(!trusted && !cheat2AdminOn()){
    const jump = cheat2GainIssues(cheat2Mem.last, w, cheat2Mem.granted); if(jump.length) cheat2Flag('currency-jump', {jump});
    const bad = cheat2WalletIssues(w); if(bad.length) cheat2Flag('wallet-impossible', {kinds: bad, w: cheat2WalletOf(w)});
  }
  cheat2Rebase(w);
  if(text != null) cheat2Seal(CHEAT2_SEALED[0], text);
}
function getCardDefs0(){
  if(standardMatchActive) return buildStandardDefs();
  const base = baseCardDefs(), sig = matchDefsOverlay ? Object.keys(matchDefsOverlay).join(',') : '';
  if(_cardDefsCache && _cardDefsBase === base && sig === _cardDefsSig) return _cardDefsCache;
  const res = Object.assign({}, base, matchDefsOverlay);
  _cardDefsBase = base;
  _cardDefsCache = res; _cardDefsSig = sig;
  if(!_cardDefsTick){ _cardDefsTick = true; let ms = performance.now() < 20000 ? 1000 : 0;   try{ if(matchState && (matchState.resolving || !matchState.over)) ms = 1000; }catch(e){} try{ if(!ms && currentTab === 'codex') ms = 1500; }catch(e){} try{ if(!ms && document.documentElement.classList.contains('po2-open')) ms = 1500; }catch(e){}         setTimeout(_cardDefsExpire, ms); }
  return res;
}
function isCardHiddenForPlayer(d){
  if(d && d.cardType === 'spell' && SPELLS_SHELVED) return true;
  if(!d || d.hidden === false || d.isCastle || d.cardType === 'materia') return false;
  if((myCardCopies && (myCardCopies[d.id]||[]).length)) return false;
  if(myDiscoveredCardIds.has(d.id)) return false;
  if(myUnlockedCardIds && myUnlockedCardIds.has(d.id)) return false;
  return true;
}
function cardSourceOf(d){
  if(d && d.source && d.source.kind) return d.source;
  if(TUTORIAL_REWARD_IDS.includes(d.id)) return {kind:'base', auto:true, tutorialReward:true};
  const rawLocked = !!((liveCards[d.id] || CARD_DEFS_BASELINE[d.id] || d).locked);
  if(d.rarity==='starter' || d.basic || d.id==='wandering-traveller' || !rawLocked) return {kind:'base', auto:true};
  return {kind:'unsorted', auto:true};
}
function packIndexReset(){ packIdxCache = null; }
function packMapRange(t){ const p = PACK_SCHEDULE.find(x=> x.pack === t); return p ? [p.from, p.to] : [0, -1]; }
function cardFirstMapList(d){ if(!d) return null; const id = d.derivedFrom || d.id; return packIndex().first[id] || null; }
function isHofVariant(d){ return !!(d && d.hallOfFame && (d.hallOfFame.variant==='classic' || d.hallOfFame.variant==='antique')); }
function dropCataphractOnReady(id, d){
  if(id !== 'cataphract-destrier' || !d || !d.effects || typeof d.effects !== 'object') return d;
  const e = d.effects, trs = Array.isArray(e.triggers) ? e.triggers : null;
  const legacyTrig = t=> t && t.on === 'onReady' && (t.do === 'damage' || t.do === 'missile') && Number(t.amount) === 6;
  if(!e.onReadyDamage && !(trs && trs.some(legacyTrig))) return d;
  const fx = Object.assign({}, e); delete fx.onReadyDamage; if(trs) fx.triggers = trs.filter(t=> !legacyTrig(t));
  return Object.assign({}, d, {effects: fx});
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
function menuMusicVolume(){ return musicLevel(CALM_MUSIC_KEY, 0.6); }
function ambienceFx(mapId, o){
  o = o || {}; const k = (typeof BramblewoodShaders!=='undefined' && BramblewoodShaders.MAP_KIND) ? BramblewoodShaders.MAP_KIND[mapId] : null;
  return {bed: BED_OF[MAP_BIOME_OF[mapId]] || null, rain: !!o.rain, storm: !!o.sandstorm, glass: !!o.glass, sand: !o.rain && (AMB_SAND_BIOMES.has(MAP_BIOME_OF[mapId]) || !!o.sandstorm),
    rumble: AMB_RUMBLE_KINDS.has(k) || mapId === 'm22', fog: !!o.fog || MISTY_MAPS.has(mapId)};
}
function fxLevel(){ return ui27Away() ? 'none' : fxLevelShown(); }
function fxExplicit(){ try{ return FX_ORDER.includes(localStorage.getItem(FX_KEY)); }catch(e){ return false; } }
function bwDrawSoon(fn){ if(drawSoonQ){ drawSoonQ.add(fn); return; } drawSoonQ = new Set([fn]);
  setTimeout(()=> requestAnimationFrame(t=>{ const q = drawSoonQ; drawSoonQ = null; q.forEach(f=>{ try{ f(t); }catch(e){} }); }), mapCanvasGap() - 14); }
function nearMapIds(){ const main = mainConquestMaps(), last = loadLastMap(), i = main.findIndex(m=> last && m.id === last.map); return [...new Set([last && last.map, (main[Math.max(0, i)] || {}).id, (main[i + 1] || {}).id].filter(Boolean))]; }
function warmCardArt(){
  const defs = getCardDefs(), mine = [], rest = [], add = (list, id)=>{ const d = defs[id]; if(d && d.art && !/^data:/.test(d.art) && !warmedArt.has(d.art) && !mine.includes(d.art) && !list.includes(d.art)) list.push(d.art); };
  try{ Object.keys(myDeckCounts || {}).forEach(id=>{ if(myDeckCounts[id]) add(mine, id); }); nearMapIds().forEach(m=> mpEntry(m).cards.forEach(id=> add(rest, id))); }catch(e){ return; }
  const idle = (window.requestIdleCallback || (f=> setTimeout(()=> f(null), 60)));
  const run = (urls, low)=>{
    let i = 0;
    const step = deadline=>{
      if(document.hidden){ setTimeout(()=> step(null), 5000); return; }
      if(typeof matchState !== 'undefined' && matchState && !matchState.over){ setTimeout(()=> step(null), 3000); return; }
      if(performance.now() - warmLastInput < 2000){ setTimeout(()=> step(null), 700); return; }
      let n = 0;
      while(i < urls.length && warmInflight < 6 && n < (low ? 3 : 4) && (!deadline || deadline.timeRemaining() > 4)){
        const u = urls[i++]; warmedArt.add(u); n++;
        const img = new Image(); img.decoding = 'async'; if(low) img.fetchPriority = 'low'; img.src = u;
        if(img.decode){ warmInflight++; img.decode().catch(()=>{}).then(()=>{ warmInflight--; }); }
      }
      if(i < urls.length) (warmInflight >= 6 || low ? (f=> setTimeout(()=> idle(f), low ? 160 : 120)) : idle)(step);
    };
    (window.requestIdleCallback || (f=> setTimeout(()=> f(null), 800)))(step);
  };
  run(mine, false);
  if(rest.length) setTimeout(()=>{ if(artWarmAffordsAll()) run(rest, true); }, 8000);
}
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
function nmFitScale(name){ const w = nmWidthEm(name); return w <= NM_ROOM_EM ? 1 : Math.max(NM_MIN_SCALE, Math.round(NM_ROOM_EM / w * 100) / 100); }
function eng28DeathTrig(t){ return !!(t && typeof t.on === 'string' && /^onDeath/.test(t.on)); }
function triggerBadges(d, live){
  const trs = (d && d.effects && Array.isArray(d.effects.triggers)) ? d.effects.triggers : [];
  const m = typeof matchState !== 'undefined' ? matchState : null;
  return trs.map((t, k)=>{
    if(live && m && live.uid != null && triggerSpent(t, live, trs)){
      const key = live.uid + ':' + k; m._spentTrig = m._spentTrig || {};
      const at = m._spentTrig[key] || (m._spentTrig[key] = Date.now()), age = Date.now() - at;
      if(age >= SPENT_TRIG_MS) return '';
      const tip = trigLeadIcon(t) + ' ' + (()=>{ try{ return triggerPreviewText(t); }catch(e){ return ''; } })() + ' (used up)';
      return `<span class="ab-trig is-spent" style="animation-delay:-${age}ms" title="${escapeAttr(tip)}"><i class="ab-bolt">${trigLeadIcon(t)}</i><i class="ab-arrow">→</i>${triggerActionEmoji(t)}</span>`;
    }
    const off = triggerIsOff(t, live, d);
    const tip = trigLeadIcon(t) + ' ' + (()=>{ try{ return triggerPreviewText(t); }catch(e){ return ''; } })() + (off ? ' (off for now: it is Waiting, Stunned, Frozen or Asleep)' : '');
    const clock = t.on === 'perTurn', lead = trigLeadIcon(t);
    return `<span class="ab-trig${off ? ' is-off' : ''}${clock ? ' is-clock' : ''}" data-hook="${escapeAttr(t.on || '')}" title="${escapeAttr(tip)}"><i class="ab-bolt">${lead}</i><i class="ab-arrow">→</i>${triggerActionEmoji(t)}</span>`;
  });
}
function eng28DarkPipOff(bopts){ try{ return !!(bopts && (bopts.live || bopts.hand) && matchState && !matchState.over) && !eng28FightDark(); }catch(e){ return false; } }
function escapeHtml(s){ return (s==null || s===false ? '' : String(s)).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function cxSideClose(now){
  if(!cxSide) return; const {el, key} = cxSide; cxSide = null;
  document.documentElement.classList.remove('cx-side-open');
  el.classList.remove('sd-ov'); el.inert = true;
  if(now === true || cxSideStill()) el.remove(); else setTimeout(()=> el.remove(), 270);
  cxSideMark();
  if(now !== true) cxSideRelayout(key);
}
function ui14NoteArrivalSpawns(events){
  const per = {};
  (events || []).forEach(ev=>{
    if(musterFromHand(ev)) return;
    if(!ev || ev.type !== 'spawn' || ev.cause !== 'triggerSpawn' || ev.nearUid == null) return;
    (ev.uids || []).forEach(u=>{ if(u == null) return; const key = String(u), cur = pendingEntranceOrigins.get(key);
      if(ev.kind === 'brood'){ const k = per[ev.nearUid] = (per[ev.nearUid] == null ? 0 : per[ev.nearUid] + 1); pendingEntranceOrigins.set(key, {kind: 'brood', lazyFrom: ev.nearUid, rotate: 0, n: k}); }
      else if(!cur || (ev.kind === 'bulwark' && cur.kind !== 'rise')) pendingEntranceOrigins.set(key, {kind: ev.kind === 'bulwark' ? 'rise' : 'spawn'  , lazyFrom: ev.nearUid, rotate: Math.random()*16 - 8}); });
  });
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
function ux8TriggerLevels(){ return ensureGroup("admin").then(()=> ux8TriggerLevels.apply(this, arguments)); }
function activePlayerId(m){ return (m && (m.mode==='pc' || m.mode==='liveRanked')) ? (m.active||1) : 1; }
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
function cloudPendingNow(){ if(cloudAuthBusy > 0 && Date.now() - cloudAuthBusyAt > 30000) cloudAuthBusy = 0; return cloudAuthBusy > 0 || !!cloudIdentityJob; }
function ui12WhenCloudSettles(fn){ if(!ui12CloudLoading()){ fn(); return; } const t0 = Date.now(); const iv = setInterval(()=>{ if(!ui12CloudLoading() || Date.now() - t0 > 30000){ clearInterval(iv); try{ fn(); }catch(e){ console.error(e); } } }, 150); }
function setCloudPill(ok, label){ refreshAccountUI(); }
function showToast(message, kind, o){
  const host = document.getElementById('toastHost'), up = host && host.firstElementChild, q = {message, kind, at: Date.now(), road: !matchState, scene: !!document.querySelector('.way-scene')  , reply: /^(click|change|input|keydown)$/.test((window.event || {}).type), tab: o && o.tab, still: o && o.still};
  if(up && !up._out && up._q.message === message){ up._at = Date.now(); toastTurn(); return; }
  if(toastQ.some(x=> x.message === message)) return; if(up && toastUrgent(kind) && !toastUrgent(up._q.kind)) toastCut(up);
  if(toastUrgent(kind)) toastQ.unshift(q); else toastQ.push(q); toastTurn();
  while(toastQ.length > 3) toastQ.splice(Math.max(0, toastQ.findIndex(x=> !toastUrgent(x.kind))), 1);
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
function showNameLenMsg(input, msgEl, onSubmit){
  if(!input || !msgEl) return;
  const v = String(input.value || '').trim(), ok = nameLongEnough(v);
  if(ok || (!onSubmit && msgEl.hidden)){ msgEl.hidden = true; input.removeAttribute('aria-invalid'); input.classList.remove('name-too-short'); return; }
  msgEl.textContent = v ? `Names need at least ${NAME_MIN_LEN} characters (${Array.from(v).length} so far).` : `Pick a name of at least ${NAME_MIN_LEN} characters.`;
  msgEl.hidden = false; input.setAttribute('aria-invalid', 'true'); input.classList.add('name-too-short');
  if(onSubmit && !(input._bwShookAt && Date.now() - input._bwShookAt < 200)){ input._bwShookAt = Date.now(); input.classList.remove('name-shake'); void input.offsetWidth; input.classList.add('name-shake'); try{ SoundKit.deny && SoundKit.deny(); }catch(e){} }
}
async function initCloudSync(){
  let oauthReturning = false, oauthError = null;
  try{
    const both = (location.hash||'').replace(/^#/,'&') + '&' + (location.search||'').replace(/^\?/,'');
    oauthReturning = /(^|&)(access_token|code)=/.test(both);
    const m = both.match(/(?:^|&)error_description=([^&]*)/) || both.match(/(?:^|&)error=([^&]*)/);
    if(m) oauthError = decodeURIComponent(m[1].replace(/\+/g,' '));
  }catch(e){}
  const lib = cloudLib(); if(lib) await lib;
  try{
    if(!BW.server || typeof supabase === 'undefined' || !supabase.createClient){ setCloudPill(false, 'cloud SDK failed to load'); return; }
    sbClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {global: {fetch: (...a)=> ui17CountingFetch(...a)}});
    const overridesLoaded = loadCloudCardOverrides();
    let initSettled = false;
    sbClient.auth.onAuthStateChange((event, session)=>{
      if(!initSettled) return;
      if(event==='SIGNED_IN' && session && session.user && !session.user.is_anonymous && session.user.id!==cloudUserId){
        applySessionIdentity(session.user).then(()=>{ cloudReady = true; setCloudPill(true, 'Cloud sync active'); refreshAuthGateUI(); refreshCloudCardAdmin(); socialInit(); fix3AfterSignIn(); });
      } else if(event==='SIGNED_OUT'){
        resetCloudIdentity(); refreshAuthGateUI();
      }
    });
    const { data: sessionData } = await sbClient.auth.getSession();
    let session = sessionData && sessionData.session;
    if(!session){
      const skipAnon = cloudAnonRefusedRecently();
      const { data, error } = skipAnon ? {data: null, error: {message: 'anonymous sign-in refused recently'}} : await sbClient.auth.signInAnonymously();
      if(!skipAnon && error && (error.status === 422 || error.code === 'anonymous_provider_disabled')){ try{ localStorage.setItem(CLOUD_ANON_REFUSED_KEY, String(Date.now())); }catch(e){} }
      if(error || !data || !data.user){
        cloudAnonUnavailable = true;
        cloudReady = true;
        setCloudPill(true, 'Playing as guest — progress saved on this device');
      } else {
        await applySessionIdentity(data.user);
        cloudReady = true;
      }
    } else {
      await applySessionIdentity(session.user);
      cloudReady = true;
    }
    initSettled = true;
    await overridesLoaded;
    refreshCloudCardAdmin();
    socialInit();
    setCloudPill(true, isSignedIn() ? 'Cloud sync active' : 'Playing as guest — sign in to sync');
    refreshAuthGateUI();
  } catch(e){
    setCloudPill(false, 'cloud sync unavailable');
  } finally {
    if(oauthReturning || oauthError){
      try{ history.replaceState(null, '', location.pathname); }catch(e){}
      if(isSignedIn()){ showToast(TX('toast.signed-in-as-your-progress-now', {v1: cloudUserLabel || cloudUserEmail || 'your Google account'}), 'ok'); fix3AfterSignIn(); }
      else showToast(TX('toast.google-sign-in-didn-t-complete', {v1: oauthError ? ': '+oauthError : ''}), 'error');
    }
    ui12CloudInitDone = true;
    if(ui12OauthReturning) cloudAuthBusyAdd(-1); else cloudPendingChanged();
    if(ui12OauthReturning && isSignedIn()) try{ ui12EnterAfterSignIn(); }catch(e){}
  }
}
async function walletSettle(cur, uid, load){
  if(!walletMine(cur, uid, load) && walletRec(uid)){ const { data, error } = await walletAsk(uid); if(error || !data || uid !== cloudUserId) return null; cur = data; }
  if(walletMine(cur, uid, load)){ walletKnow(cur, uid); return true; }
  walletTake(cur, uid); return false;
}
function walletGranted(kind, n){ const v = walletAny(); if(v && kind in WALLET_CAP){ v.g = v.g || {}; v.g[kind] = (Number(v.g[kind]) || 0) + n; walletPut(v); } }
async function walletWrite(row){
  const uid = row.profile_id, T = ()=> sbClient.from('player_currencies'); let asked = false;
  try{ if(navigator.onLine === false) return {error: {message: 'offline'}}; }catch(e){}
  for(let n = 0; n < 60; n++){
    let rec = walletRec(uid);
    if(rec && rec.s.length && !asked){ asked = true;
      const q = await walletAsk(uid); if(q.error || uid !== cloudUserId) return q; if(!q.data){ walletPut(null); continue; }
      const stays = await walletSettle(q.data, uid); if(stays !== true) return {error: stays === null ? {message: 'no answer'} : null}; rec = walletRec(uid); }
    const want = Object.assign({}, row), at = new Date().toISOString().replace('Z', String(100 + Math.floor(Math.random() * 900)).slice(0, 2) + (1 + Math.floor(Math.random() * 9)) + 'Z'); delete want.profile_id;
    const w = rec ? walletStep(want, rec) : want;
    if(rec && !rec.s.length && walletSame(w, rec.b)) return {error: null};
    if(rec) walletPut(Object.assign({}, rec, {s: rec.s.concat({at, w: walletRow(w)}).slice(-60)}));
    const out = Object.assign({profile_id: uid}, w, {updated_at: at}), seed = !rec && typeof fix3SignupPending === 'function' && fix3SignupPending(uid);
    const r = await (rec ? T().update(out).eq('profile_id', uid).eq('updated_at', rec.at) : T().upsert(out, seed ? {} : {ignoreDuplicates: true})).select('updated_at');
    if(uid !== cloudUserId) return {error: null};
    const now = walletRec(uid) || rec;
    if(r && r.error){
      if(r.error.code && rec) walletPut(Object.assign({}, now, {s: rec.s}, /^(22|23|P0)/.test(r.error.code) ? {no: 1} : {})); return r; }
    if(r && r.data && r.data.length){ walletSeenAt = Date.now(); walletPut({uid, at, b: Object.assign({}, rec ? rec.b : {}, walletRow(w)), s: [], g: now && rec ? walletLeft(now.g, rec.b, w) : null, t: now ? now.t : walletTab}); if(w === want) return {error: null}; continue; }
    const q = await walletAsk(uid); if(q.error || uid !== cloudUserId) return q;
    if(!q.data){ walletPut(null); continue; }
    if(!await walletSettle(q.data, uid)) return {error: null};
  }
  return {error: null};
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
function fix3AuthSpot(){ const from = (typeof currentTab !== 'undefined' && currentTab !== 'profile') ? currentTab : (fix3AuthReturn && fix3AuthReturn.tab) || null;
  return from ? {tab: from, sub: typeof playSubTab !== 'undefined' ? playSubTab : null, map: typeof conquestSelectedMap !== 'undefined' ? conquestSelectedMap : null} : null; }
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
function refreshAuthGateUI(){
  refreshAccountUI();
  if(currentTab==='profile') renderProfile();
  if(currentTab==='shop') renderShop();
  if(currentTab==='play' && playSubTab==='raid' && !matchState && document.getElementById('playSubBody')) renderRaidSubTab(document.getElementById('playSubBody'));
}
function saveCurrencies(skipCloudPush){ let t = null; try{ const s = JSON.stringify(myCurrencies); localStorage.setItem('bramblewood_arena_currencies', s); t = s; }catch(e){}
  try{ if(typeof cheat2OnWalletSave === 'function') cheat2OnWalletSave(myCurrencies, t, !!skipCloudPush); }catch(e){}
  walletSaved(t);
  if(!skipCloudPush) cloudPushCurrencies(); }
function ui17InfiniteEnergy(){ try{ return ui17InfEnergyStored() && adminModeEnabled === true && adminAllowed(); }catch(e){ return false; } }
function storeRaidTicketBox(b){
  const changed = b.n !== myCurrencies.raidPoints || (b.n < RAID_POINTS_MAX && new Date(b.at).toISOString() !== myCurrencies.raidPointsUpdatedAt);
  myCurrencies.raidPoints = b.n; myCurrencies.raidPointsUpdatedAt = new Date(b.at).toISOString();
  try{ localStorage.setItem(RAID_TICKET_CYCLE_KEY, String(b.cycle)); }catch(e){}
  if(changed) saveCurrencies();
}
function statsBeyondLevel(d, L){
  const cap = cardMaxLevel(d) === 10 ? 11 : cardMaxLevel(d); L = L|0;
  if(L <= cap) return statsAtLevel(d, L);
  let from = cap, st = statsAtLevel(d, cap);
  for(let l = L; l > cap; l--){ const ov = d.levelStats && (d.levelStats[l] || d.levelStats[String(l)]); if(ov){ from = l; st = {attack: ov.attack != null ? ov.attack : st.attack, health: ov.health != null ? ov.health : st.health}; break; } }
  st = Object.assign({}, st);
  for(let l = from + 1; l <= L; l++){ const atk = st.attack != null && (st.health == null || hashStr(`${d.id}:lv${l}`) % 2 === 0); if(atk) st.attack += 1; else if(st.health != null) st.health += 1; }
  return st;
}
function saveUnlockedCardIds(skipCloudPush){ try{ invalidateCardDefs(); }catch(e){} try{ localStorage.setItem('bramblewood_arena_unlocked', JSON.stringify(Array.from(myUnlockedCardIds))); }catch(e){} if(!skipCloudPush) cloudPushCardLevels(); }
function unlockCardForPlayer(id, source, copyOpts){
  if(!id || !CARD_DEFS_BASELINE[id] && !liveCards[id]) return false;
  if(isEasterEgg(liveCards[id] || CARD_DEFS_BASELINE[id]) && !EASTER_EGG_GRANT_SOURCES.has(source)) return false;
  { const pd = liveCards[id] || CARD_DEFS_BASELINE[id]; if(pd && (pd.cost||0) > 0 && !UNATTAINABLE_ADMIN_SOURCES.has(source) && !isTutorialCopySource(source) && !pitchingUnlocked()){
      const held = loadPitchHeld(); held.push({id, source}); try{ localStorage.setItem(PITCH_HELD_KEY, JSON.stringify(held)); }catch(e){} return false; } }
  { const ud = liveCards[id] || CARD_DEFS_BASELINE[id]; if(isUnattainable(ud) && !UNATTAINABLE_ADMIN_SOURCES.has(source) && !(source === 'mysteryEgg' && isEasterEgg(ud))) return false; }
  grantCardCopy(id, copyOpts);
  if(isTutorialCopySource(source)) tutorialCopyLevel0(id);
  else factionCopyLevel0(id);
  if(!isTutorialCopySource(source)){ babyCopyLevel0(id); eggChoiceForNewCopy(id); }
  noteSighted([id]);
  noteGainedForSwap(id, source);
  if(myUnlockedCardIds.has(id)) return false;
  myUnlockedCardIds.add(id);
  saveUnlockedCardIds();
  const d = getCardDefs()[id] || {};
  logTxn({action:'unlocked', cardId:id, cardName:d.name, icon:d.icon, source: CARD_UNLOCK_SOURCES[source]||source||'Unknown', before:null, after:null});
  try{ if(canLeadDef(d) && source !== 'admin' && !loadDialogueFlags()['lesson:leaders']){ setDialogueFlag('lesson:leaders', true); pendingLeaderLesson = id; setTimeout(maybeLeaderLesson, 1500); } }catch(e){}
  return true;
}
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
function saveCardCopies(){ try{ invalidateCardDefs(); }catch(e){} let t = null; try{ if(copiesOtherTab()) localStorage.removeItem(SYNC2_BASE_KEY + ':' + cloudUserId); }catch(e){}
  try{ const s = JSON.stringify(myCardCopies); localStorage.setItem('bramblewood_arena_card_copies', s); t = s; copiesSavedText = s; localStorage.setItem(CARD_DUPS_LIFETIME_KEY, JSON.stringify(myCardDupsLifetime)); }catch(e){}
  try{ if(typeof cheat2OnCopiesSave === 'function') cheat2OnCopiesSave(myCardCopies, t); }catch(e){}
  soonCheckMilestones(); }
function ensureCopyModel(){
  if(copyModelReady) return true;
  let v = 0; try{ v = +localStorage.getItem(COPY_MODEL_KEY) || 0; }catch(e){}
  if(v >= COPY_MODEL_VERSION){ copyModelReady = true; copyModelSyncAll(); return true; }
  const credit = myForgeCredit, decks = [].concat(myDecks || [], [{counts: myDeckCounts}]);
  const need = {}; decks.forEach(d=> Object.entries((d && d.counts) || {}).forEach(([id, n])=>{ need[id] = Math.max(need[id] || 0, n | 0); }));
  let note = 0;
  const ids = new Set(Object.keys(myCardCopies || {}).concat(Object.keys(need).filter(id=> isBaseSourceCard(id) && ((myCardCopies[id] || []).length || getCardLevel(id) > copyBaseLevelOf(id)))));
  ids.forEach(id=>{
    if(id === HERO_ID) return;
    const a = myCardCopies[id] = (myCardCopies[id] || []).map(c=> (c && typeof c === 'object') ? c : {foil:false});
    const b = copyBaseLevelOf(id);
    if(isBaseSourceCard(id)) while(a.length < (need[id] || 0)) a.push({foil:false, m:1});
    if(!a.length) return;
    let dust = 0, gold = 0; a.forEach(c=>{ const cr = copyCreditOf(c); dust += cr.dust; gold += cr.gold; delete c.cr; });
    if(dust || gold){ const o = credit[id] || {}; credit[id] = {dust: (o.dust | 0) + dust, gold: (o.gold | 0) + gold}; }
    if(v === 1){ a.forEach(c=>{ if(!c.uid) c.uid = newCopyUid(); if(!Number.isFinite(c.level)) c.level = b; }); return; }
    let L = getCardLevel(id);
    if(v === 2){ const lv = a.filter(c=> Number.isFinite(c.level)).map(c=> copyLevel(id, c)); if(lv.length) L = Math.max(Math.max(...lv), Number(myCardLevels[id]) || 0); }
    L = Math.max(0, Math.min(LIMIT_BREAK_LEVEL, L));
    a.forEach(c=>{ if(!c.uid) c.uid = newCopyUid(); c.level = L; delete c.free; if(L < b) c.hatch = 1; else if(L > 0) delete c.hatch; });
    const best = a[bestCopyIdx(id)]; a.forEach(c=>{ if(c !== best && c.level > b) c.free = c.level; });
    if(a.length > 1 && L > b) note++;
    if(L > 0 && (myCardLevels[id] | 0) < L) myCardLevels[id] = L;
  });
  copyModelReady = true;
  copyModelSyncAll(); saveCardCopies(); try{ saveForgeCredit(); }catch(e){} try{ saveCardLevels(true); }catch(e){}
  try{ localStorage.setItem(COPY_MODEL_KEY, String(COPY_MODEL_VERSION)); }catch(e){}
  if(note){ try{ if(!localStorage.getItem(COPY_MODEL_NOTE_KEY)){ localStorage.setItem(COPY_MODEL_NOTE_KEY, '1'); setTimeout(()=>{ try{ showToast(TX('toast.rw3-copy-levels'), 'ok'); }catch(e){} }, 5000); } }catch(e){} }
  return true;
}
function grandfatherBaseCopies(){
  try{ if(localStorage.getItem(PG_BASE_COPIES_KEY)) return; }catch(e){ return; }
  try{ if(typeof loadTutorialDone === 'function' && loadTutorialDone()){
      const need = {}; [].concat(myDecks || [], [{counts: myDeckCounts}]).forEach(d=> Object.entries((d && d.counts) || {}).forEach(([id, n])=>{ need[id] = Math.max(need[id] || 0, n | 0); }));
      Object.keys(need).forEach(id=>{ if(id !== HERO_ID && isBaseSourceCard(id) && (myCardCopies[id] || []).length < need[id]) materializeCopies(id, need[id]); }); }
    localStorage.setItem(PG_BASE_COPIES_KEY, '1'); }catch(e){}
}
function testRulesPanelHTML(){ return ensureGroup("admin").then(()=> testRulesPanelHTML.apply(this, arguments)); }
function saveMyDeck(){ if(deckDraftActive()) return markDeckDirty(); try{ localStorage.setItem('bramblewood_arena_deck', JSON.stringify(myDeckCounts)); }catch(e){} try{ saveDeckLooks(); }catch(e){}   if(typeof syncActiveDeckFromGlobals==='function') syncActiveDeckFromGlobals(); }
function loadMyDecks(){
  try{
    const raw = localStorage.getItem('bramblewood_arena_decks');
    if(raw){
      const parsed = JSON.parse(raw);
      if(Array.isArray(parsed) && parsed.length) return parsed;
    }
  }catch(e){}
  return null;
}
function loadActiveDeckId(){ try{ return localStorage.getItem('bramblewood_arena_active_deck') || null; }catch(e){ return null; } }
function deckAttachDeviceLeaderOnce(){
  let done = false; try{ done = localStorage.getItem(DECK_LEADER_ATTACH_KEY) === '1'; }catch(e){}
  if(done) return false;
  const d = getActiveDeck(); let changed = false;
  if(d){
    if(myLeaderId && (d.leaderId || null) !== myLeaderId){ d.leaderId = myLeaderId; changed = true; }
    if(myCharacterId && (d.characterId || null) !== myCharacterId){ d.characterId = myCharacterId; changed = true; }
  }
  try{ localStorage.setItem(DECK_LEADER_ATTACH_KEY, '1'); }catch(e){}
  if(changed){ try{ saveMyDecks(); }catch(e){} }
  return changed;
}
function setMainDeck(id){ if(!myDecks.find(d=> d.id===id)) return; mainDeckId = id; try{ localStorage.setItem('bramblewood_arena_main_deck', id); }catch(e){} }
function heroSkillValue(L){ return 1 + Math.floor(L/25); }
function socketRankOf(d){ const r = (d && d.rarity) || 'common'; let rank = r; try{ rank = rarityPartsOf(r).rank || r; }catch(e){} return rank; }
function socketExtraOf(d){ const v = d && d.effects && d.effects.socket; return v === true ? 1 : Math.max(0, Math.round(Number(v) || 0)); }
function socketGemOfCopy(id, c){ return c && c.uid ? copySocketGem(id, c.uid) : null; }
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
    if(playSubTab==='arena'){ liveRefreshGhosts('pvp'); renderArenaSubTab(body); placePlayFullHud(); return; }
    if(playSubTab==='practice'){ renderPracticeSubTab(body); placePlayFullHud(); return; }
    if(playSubTab==='raid'){ renderRaidSubTab(body); placePlayFullHud(); return; }
    if(playSubTab==='autobattle'){ liveRefreshGhosts('autobattle'); renderAutobattleSubTab(body); return; }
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
function liveRefuse(cfg, errs){
  console.warn('[RANKDECK1] live match ' + cfg.matchId + ' refused, the opponent deck is not legal: ' + errs.join('; '));
  standardMatchActive = false; _stdDefsCache = null;
  if(cfg.duel){ showToast(TX('toast.rankdeck1-refused'), 'error'); renderPlay(); return; }
  const requeue = !cfg.friendly && Date.now() - (liveRefuse.requeuedAt || 0) > 120000; if(requeue) liveRefuse.requeuedAt = Date.now();
  if(sbClient){ sbClient.rpc('abandon_live_match', {p_match_id: cfg.matchId}).then(r=>{ if(requeue && r && !r.error) findLiveRankedMatch(); }, ()=>{});
    const ch = sbClient.channel('live-match-'+cfg.matchId, {config:{broadcast:{self:false}}}), bye = ()=>{ try{ ch.send({type:'broadcast', event:'abandon', payload:{}}); }catch(e){} };
    ch.on('broadcast', {event:'look'}, bye);
    ch.subscribe(st=>{ if(st === 'SUBSCRIBED') bye(); }); setTimeout(()=>{ try{ sbClient.removeChannel(ch); }catch(e){} }, 60000); }
  showToast(TX('toast.rankdeck1-refused'), 'error'); renderArenaSubTabIfOpen();
}
function liveTableMissing(error){ return !!error && (/does not exist|schema cache|relation/i.test(error.message||'') || error.code==='42P01' || error.code==='PGRST205'); }
function progressPullDecision(o){
  if(!o.hasRow) return 'push';
  if(o.shrinkOk) return 'push';
  if(o.cloudScore > o.localScore) return 'pull';
  if(o.localScore > o.cloudScore) return 'push';
  return o.cloudAt > o.localAt ? 'pull' : 'push';
}
function sf1Saves(d){ try{ const o = JSON.parse((d && d[SF1_SAVES]) || '{}'); return o && typeof o === 'object' ? o : {}; }catch(e){ return {}; } }
function progressReload(){
  try{ myHero = loadHero(); }catch(e){}
  try{ myDiscoveredCardIds = new Set(JSON.parse(localStorage.getItem(DISCOVERED_KEY)||'[]')); }catch(e){}
  mySeenCardIds = null;
  try{ reloadCardSockets(); myMateria = JSON.parse(localStorage.getItem('bramblewood_materia_v1')||'null'); invalidateCardDefs(); }catch(e){}
  try{ codexReloadSticky(); }catch(e){}
  try{ cos2Boot(); }catch(e){}
}
async function livePullProgress(){
  if(!sbClient || !cloudUserId) return false;
  if(LiveData.available===false) return true;
  const uid = cloudUserId;
  try{
    const { data, error, mark } = await cloudAnswer('progress', uid);
    LiveData.progressRow = null;
    if(error){ if(liveTableMissing(error)){ LiveData.available = false; return true; } return false; }
    if(uid !== cloudUserId) return false;
    if(mark && !data){
      const last = sf1ProgressMarkOf(uid); if(sf1Open(last).some(q=> q.at === mark.at)) sf1ProgressMark(mark);
      LiveData.available = true; LiveData.cloudProgress = {uid, score: mark.score};
      const h = snapshotHash(progressSnapshot());
      if(mark.h && h === mark.h) LiveData.progressPushedHash = h;
      else if(cloudSyncSettled()) livePushProgress(true); else LiveData.progressPushPending = true;
      return true;
    }
    LiveData.available = true;
    const localAt = Number(localStorage.getItem(PROGRESS_LOCAL_AT_KEY)||0);
    const hasRow = !!(data && data.data), cloudScore = hasRow ? progressScore(data.data) : 0, localScore = progressScore(progressSnapshot());
    LiveData.cloudProgress = {uid, score: cloudScore};
    const decision = progressPullDecision({hasRow, cloudAt: hasRow ? Date.parse(data.updated_at) || 0 : 0, localAt, cloudScore, localScore, shrinkOk: progressShrinkOk()});
    if(decision === 'pull'){
      const there = sf1Now(data.data); progressUnionCloud(there); const last = sf1ProgressMarkOf(uid, true), {stuck} = sf1Merge(there, last, sf1Known(sf1Last(last, data.data), cloudScore, localScore), false); progressReload();
      const snap = progressSnapshot(), k = Object.assign(sf1Prints(data.data), stuck), d = sf1ProgressDelta(k, snap);
      LiveData.progressPushedHash = Object.keys(d.set).length || d.unset.length ? null : snapshotHash(snap);
      sf1ProgressMark({uid, at: data.updated_at, score: cloudScore, h: LiveData.progressPushedHash || '', k, x: sf1Foreign(data.data), w: sf1Saves(data.data)});
      try{ localStorage.setItem(PROGRESS_LOCAL_AT_KEY, String(Date.parse(data.updated_at))); }catch(e){}
      if(typeof performance !== 'undefined' && performance.now() < 30000) mapResumeTried = false;
      try{ netRedraw(); }catch(e){}
    } else { if(hasRow) LiveData.progressRow = {uid, data: data.data, updated_at: data.updated_at};
      if(cloudSyncSettled()) livePushProgress(true); else LiveData.progressPushPending = true; }
    return true;
  }catch(e){ return false; }
} function stackLater(){ if(stackQueued) return; stackQueued = setTimeout(()=>{ stackQueued = 0; stackSync(); }, 60); }
function setDialogueFlag(k, v){ const f = loadDialogueFlags(); f[k] = v; try{ localStorage.setItem(DIALOGUE_FLAGS_KEY, JSON.stringify(f)); }catch(e){} }
function saveDialogueEdits(){ try{ localStorage.setItem(DIALOGUE_EDITS_KEY, JSON.stringify(dialogueEdits)); }catch(e){} }
function storyWindowUp(){ try{ return [...document.querySelectorAll('.map-veil, .fxg-title-stage, .winloss-overlay, #deckSwapOverlay, .modal-overlay, .ds2-overlay, #packOpenOverlay, .rr-stage, [role="dialog"]:not(.sty-stage)')].some(e=> !e.hidden && !e.closest('[hidden]') && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'); }catch(e){ return false; } }
function decorShown(mapId, key, fallback){ return decorEditing() || decorRevealed(mapId, key, fallback); }
function mapSpotsHTML(map, positions, progress){
  const links = [];
  if(map.id==='m1' && !loadTutorial2Done() && !adminModeEnabled) return '';
  const mapOpen = isMapUnlocked(map, progress);
  const fanN = {}, fanned = (sp, idx, base, def)=>{ if(sp.pos) return def; const k = (fanN[idx] = (fanN[idx] || 0) + 1) - 1; if(!k) return def;
    const dir = base.x > 50 ? -1 : 1; return {x: Math.max(4, Math.min(96, def.x + dir*11*k)), y: def.y}; };
  const unknown = mapOpen ? FEATURE_SPOTS.filter(sp=> sp.map===map.id && !pl2SpotHidden(sp) && !ui6SpotOffMap(sp) && !spotAvailable(sp, progress)).map(sp=>{
    const after = spotAfter(sp), idx = after ? map.nodes.findIndex(n=> n.key===after) : map.nodes.findIndex(n=> n.kind!=='tutorial');
    const base = positions[Math.max(0, idx)] || {x:50, y:50};
    const def = fanned(sp, idx + ':' + !!after, base, sp.pos || {x: Math.max(4, Math.min(96, base.x + (after ? 5 : -6))), y: Math.max(8, Math.min(92, base.y + (after ? -27 : 14)))});
    const {x, y} = decorPos(map.id, '~spot:'+sp.key, def);
    const tip = decorEditing() ? sp.name + decorGateNote(map, '~spot:'+sp.key, sp.after) : '?';
    return `<button type="button" class="map-spot is-unknown" data-lkey="~spot:${sp.key}" style="left:${x}%; top:${y}%;" title="${escapeAttr(tip)}" aria-label="Something not found yet" aria-disabled="true"><span class="map-spot-ico" aria-hidden="true">?</span></button>`;
  }).join('') : '';
  const html = unknown + FEATURE_SPOTS.filter(sp=> sp.map===map.id && !pl2SpotHidden(sp) && !ui6SpotOffMap(sp) && spotAvailable(sp, progress) && !(sp.vanish && featureUnlocked(sp.key))).map(sp=>{
    const spAfter = spotAfter(sp);
    const idx = spAfter ? map.nodes.findIndex(n=> n.key===spAfter) : map.nodes.findIndex(n=> n.kind!=='tutorial');
    const base = positions[Math.max(0, idx)] || {x:50, y:50};
    const def = fanned(sp, idx + ':' + !!spAfter, base, sp.pos || {x: Math.max(4, Math.min(96, base.x + (spAfter ? 5 : -6))), y: Math.max(8, Math.min(92, base.y + (spAfter ? -27 : 14)))});
    const {x, y} = decorPos(map.id, '~spot:'+sp.key, def);
    if(spAfter) links.push(`<line data-a="${escapeAttr(spAfter)}" data-b="~spot:${sp.key}" x1="${base.x}" y1="${base.y}" x2="${x}" y2="${y}"/>`);
    const open = featureUnlocked(sp.key), waits = !!(sp.needs && !featureUnlocked(sp.needs));
    const spr = areaSpriteOf(sp.key);
    return `<button type="button" class="map-spot ${waits ? 'is-waiting' : open?'is-open':'is-new'}${spr ? ' has-area-sprite' : ''}${sp.mapHidden ? ' ui6-map-hidden'   : ''}" ${waits ? `data-needs="${escapeAttr(sp.needs)}" aria-disabled="true" ` : ''}data-spot="${sp.key}" data-lkey="~spot:${sp.key}" style="left:${x}%; top:${y}%; --shk:-${((sp.key||"").length*0.7)%5}s;" title="${escapeAttr(sp.name + (waits ? ' — ' + TX('ui.map-locked-for-now') : open ? '' : ' — something new!'))}" aria-label="${escapeAttr(sp.name)}">
      <span class="map-spot-ico">${wayArtUrl(sp.key) ? waySpriteHTML(sp.key, sp.icon) : areaSpriteHTML(spr, sp.icon)}</span>${waits ? '<span class="map-spot-lock" aria-hidden="true">🔒</span>' : open ? '' : '<span class="map-spot-new">!</span>'}<span class="map-spot-name">${escapeHtml(sp.name)}</span></button>`;
  }).join('');
  return (links.length ? `<svg class="map-spot-links" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${links.join('')}</svg>` : '') + html;
}
function rel2TellMurgle(){
  if(matchState || !rel2MurgleOpen() || loadDialogueFlags()['rel2_murgle_told']) return;
  setDialogueFlag('rel2_murgle_told', true); showToast(TX('ui.rel2-murgle-open', {n: dungeonTicketsLeft(), m: mapNumberOf('m8')  }), 'ok');
}
function rel2FirstMapHint(){
  try{ if(matchState || conquestSelectedMap !== 'm1' || !loadTutorial2Done() || loadDialogueFlags()['rel2_map0_hint']) return;
    const still = ()=> !['0-1', '0-2'].every(k=> loadConquestProgress().completed.includes(conquestNodeId('m1', k))); if(!still()) return;
    setDialogueFlag('rel2_map0_hint', true); setTimeout(()=> showToast(TX('ui.rel2-map0-hint'), 'ok', {tab: 'play', still}), 900);
  }catch(e){}
}
function ruleShieldOf(node){ return Math.max(0, Math.round(shieldMapOf(node) * shieldRuleMult(node && node.kind))); }
function earlyBrambleHp(own, enemyTotal){ return Math.max(Number(own) || 0, (Number(enemyTotal) || 0) + EARLY_BRAMBLE_LEAD); }
function simulateSkirmishVsMyDeck(){ return ensureGroup("admin").then(()=> simulateSkirmishVsMyDeck.apply(this, arguments)); }
function refMultiLabel(i, n, name){
  const nm = refDeckName(name); if(nm) return typeof TX === 'function' ? TX('ui.bal13-ref-deck', {i, n, name: nm}) : 'Reference ' + i + ' of ' + n + ': ' + nm;
  return typeof TX === 'function' ? TX('ui.ref5-deck', {i, n}) : 'Reference ' + i + ' of ' + n; }
function artReviewOf(d){ const r = d && d.artReview; return r && r.status === 'rejected' && (!r.art || r.art === artSig(d.art)) ? r : null; }
function edOpenCardEditor(){ return ensureGroup("admin").then(()=> edOpenCardEditor.apply(this, arguments)); }
function nodeEnemyLevelOverride(node){
  const v = node && node.enemyLevel; if(v === '' || v == null || !isFinite(Number(v))) return null;
  return Math.max(0, Math.min((node && node.levelCap) || 20, Math.round(Number(v) * 100) / 100));
}
function openDeckBuilderPopup(){ return ensureGroup("admin").then(()=> openDeckBuilderPopup.apply(this, arguments)); }
function mapPoolIds(mapId){ return [...new Set(mapPoolTiers(mapId).flatMap(t=> t.ids))]; }
function dopa2LevelGot(from, to, got){
  if(!dopa2On('levelGift') || dopaQ.length >= 6) return false;
  const defs = getCardDefs(), gifts = [], by = {};
  got.forEach(g=> (by[g.k] = by[g.k] || []).push(g));
  Object.entries(by).forEach(([k, l])=>{
    if(k === 'leaves'){ gifts.push({icon: '🍁', name: TX('ui.res4-lt-leaves', {gold: RES4_LEVEL_LEAVES.gold*l.length, dust: RES4_LEVEL_LEAVES.dust*l.length})}); return; }
    const ids = k === 'card' ? [].concat(...l.map(g=> g.ids || [])).filter(id=> defs[id]) : [];
    if(ids.length){ ids.forEach(id=> gifts.push({icon: defs[id].icon || '🃏', name: defs[id].name})); return; }
    gifts.push({icon: res3LevelRewardIcon(k), name: res3LevelRewardName(k) + (l.length > 1 ? ' ×' + l.length : '')}); });
  const opens = [];
  for(let n = from; n <= to; n++) UI16_LOOK_KINDS.forEach(kind=> UI16_LOOKS[kind].forEach(o=>{ if(o.level === n) opens.push({icon: DOPA2_LOOK_ICON[kind] || '🎨', name: TX('ui.dopa2-look', {name: ui16LookName(kind, o.id)})}); }));
  if(!gifts.length && !opens.length) return false;
  const level = dopaFxLevel(), star = performance.now() - dopaXpHookAt < 100 && fxAtLeast('med') ? 1 : 0;
  return dopaQueue('level', ()=> FX.V.levelGift({level, n: to, gifts, opens, labels: {head: TX('ui.res3-lt-level', {n: to})}, onOpen: opens.length ? ()=>{ if(!document.body.classList.contains('bw-in-match')) openCharacterEditor(); } : null}), {star});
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
function saveResumeSnapshot(){
  const m = matchState;
  if(!m || !RESUMABLE_MODES.has(m.mode) || m.resolving) return;
  if(m.mode === 'coop') return gdSaveRun(m);
  if(m.over || m.resultDecided){ clearResumeSnapshot(); return; }
  matchUidOf(m);
  try{ const snap = {savedAt: Date.now(), log: (m.log||[]).slice(-60), coin: m.engine && m.engine.coinHolder ? m.engine.coinHolder() : undefined  , tiles: m.engine && m.engine.getFloors ? m.engine.getFloors() : undefined  , fieldNow: m.engine && m.engine.fieldState ? m.engine.fieldState() : undefined  }; RESUME_FIELDS.forEach(k=>{ if(m[k]!==undefined) snap[k] = m[k]; });
    const ov = (typeof matchDefsOverlay !== 'undefined' && matchDefsOverlay) || {}, js = JSON.stringify(snap); snap.defsOverlay = {};
    Object.keys(ov).forEach(k=>{ if(js.includes('"' + k + '"')) snap.defsOverlay[k] = /^data:/.test(ov[k].art || '') ? Object.assign({}, ov[k], {art: null}) : ov[k]; });
    if(m.finishing) snap.speedMult = m._finishSpeed;
    localStorage.setItem(RESUME_KEY, JSON.stringify(snap)); }catch(e){}
}
function renderArenaSubTabInner(body, title){
  const resumable = !!loadAsyncMatchState();
  const rs = todaysArenaRuleset();
  const msDay = 86400000 - ((Date.now() - new Date().getTimezoneOffset()*60000) % 86400000), hrsLeft = Math.max(1, Math.round(msDay / 3600000));
  let tomorrow = null; try{ tomorrow = dailyPortent(arenaDayNumber() + 1); }catch(e){}
  const std = standardFormatOn();
  const head = rs.portent && rs.portent.holiday ? rs.portent.holidayIcon + ' ' + rs.portent.holiday : rs.portent && rs.portent.strange ? '✷ ' + TX('ui.ar-strange-day') : TX('ui.ar-today');
  const pane = sw2ArenaPane(), coop = pane === 'coop';
  const asking = liveQueueing && Date.now() - (pollLiveQueue.startedAt || 0) >= LIVE_QUEUE_ASK_MS;
  clearTimeout(renderArenaSubTabInner.ask); if(liveQueueing && !asking) renderArenaSubTabInner.ask = setTimeout(()=>{ if(liveQueueing) renderArenaSubTabIfOpen(); }, Math.max(50, LIVE_QUEUE_ASK_MS - (Date.now() - (pollLiveQueue.startedAt || 0)) + 50));
  const friendTile = sbClient || (BW.server && !BW.packed) ? arenaModeTile('duelOpenBtn', '🤝', escapeHtml(TX('ui.multi1-friend')), TX('ui.multi1-fine')) : '';
  const live = liveQueueing ? `<div class="ar3-modes m1-queue"><div class="ar3-mode live-queue-status" id="liveQueueStatus"><span class="ar3-mode-ico" aria-hidden="true">🔎</span><span class="ar3-mode-lbl">${asking ? escapeHtml(TX('ui.multi1-nobody')) : 'Searching…'}</span><span class="ar3-mode-line">${asking ? escapeHtml(TX('ui.multi1-still')) : 'Matching by rating'}</span>${asking ? `<span class="m1-queue-acts"><button type="button" class="btn primary" id="liveQueueNowBtn">⚔️ ${escapeHtml(TX(pvpTicketsLeft() ? 'ui.multi1-team' : 'ui.multi1-cpu'))}</button><button type="button" class="btn" id="duelOpenBtn">🤝 ${escapeHtml(TX('ui.multi1-friend'))}</button></span>` : ''}<button type="button" class="btn small ghost" id="cancelLiveQueueBtn">Cancel</button></div></div>`
    : `<div class="ar3-modes">${arenaModeTile('startLiveRankedBtn', '⚡', 'Ranked Live', 'Real players, real time · classic rules')}${friendTile}</div>`;
  const tent = coop ? '' : `<section class="ar3-panel ar3-tent" aria-label="${escapeAttr(title)}">
        <div class="ar3-chips">
          <span class="ar3-chip" title="${escapeAttr(CURRENCY_META.laurels.label + ': the Arena’s own reward')}"><span aria-hidden="true">${CURRENCY_META.laurels.glyph}</span> <b>${Number((myCurrencies && myCurrencies.laurels) || 0)}</b></span>
          <span class="ar3-chip ar3-deckchip">${deckSizeBadgeHTML(myDeckCounts)}</span>
          <button type="button" class="ar3-chip ar3-chip-btn" id="arenaAchvBtn" title="Achievements" aria-label="Achievements">🏆</button>
        </div>
        ${resumable ? `<button type="button" class="btn primary ar3-continue" id="continueAsyncBtn"><span aria-hidden="true">▶️</span> Continue <small>Your saved match</small></button>` : ''}
        ${pane === 'casual' ? arenaFormatToggleHTML(std) + `<div class="ar3-modes">${friendTile}${arenaModeTile('startVsPcBtn', '👥', 'Pass &amp; Play', 'Two players, one device')}${arenaModeTile('startCagedPcBtn', '⛓️', 'Caged Fight', 'Both leaders are caged on the enemy board, 4 slots to the right. Break the cage to free yours.')}</div>`
          : arenaPvpPairHTML() + (loadDialogueFlags()['rel2_pvp_seen'] ? '' : `<p class="ar3-pvp-note">${escapeHtml(TX('ui.rel2-pvp-note'))}</p>`)   + live}
      </section>`;
  body.innerHTML = `
    <div class="ar3-scene map-theme-marena uwr-arena" data-sign="${escapeAttr('🏟️ ' + (window.i18 ? i18(title) : title))}">
      <i class="ar2-bunting" aria-hidden="true"></i>
      <div class="ar3-motes" aria-hidden="true">${Array.from({length:10}, (_, k)=> `<i style="left:${(k*41)%92 + 4}%; animation-delay:${-((k*1.7)%8).toFixed(1)}s; animation-duration:${8 + (k*0.7)%5}s"></i>`).join('')}</div>
      <h2 class="sr-only">🏟️ ${escapeHtml(title)}</h2>
      ${pl2ArenaTabsHTML()  }${tent}
      <section class="ar3-panel ar3-today" aria-label="${escapeAttr(head)}">
        <div class="ar3-today-head"><h3>${escapeHtml(head)}</h3>
          <span class="ar3-today-when" title="${escapeAttr(TX('ui.ar-rules-tip'))}">⏳ ${escapeHtml(TX('ui.ar-new-in', {h: hrsLeft}))}${tomorrow ? ` <span class="ar3-next" title="${escapeAttr('Tomorrow: ' + tomorrow.effects.map(f=> f.name).join(', '))}">→ ${tomorrow.effects.map(f=> f.icon).join('')}</span>` : ''}</span></div>
        <div class="ar3-fields">${arenaFieldShowcaseHTML(rs)}</div>
      </section>
      ${coop ? '' : econ4ShelfHTML()  }
    </div>`;
  { const f = body.querySelector('.ar3-pvp-foot'), c = body.querySelector('.ar3-chips'); if(f && c){ c.append(...f.children); f.remove(); } }
  arenaWireModes(body, ()=> renderArenaSubTab(body));
  body.querySelector('[data-uwr-go]')?.addEventListener('click', ()=> switchTab('ranking'));
  body.querySelectorAll('[data-pl2-arena]').forEach(b=> b.addEventListener('click', ()=>{ pl2ArenaPane = b.dataset.pl2Arena; renderArenaSubTab(body); }));
  wireArenaFieldShowcase(body);
  econ4WireShelf(body, ()=> renderArenaSubTab(body));
}
function isLumberSource(d){ const e = (d && d.effects) || {}; if(e.onSpawnGold || e.onReadyGold || e.bounty || e.stockpile) return true;
  if((e.delivery || e.deliveryEvery) && (!e.deliveryRes || /^lumber/i.test(String(e.deliveryRes)))) return true;
  return (e.triggers || []).some(t=> t && (t.do === 'gainGold' || t.do === 'gainLumber' || (t.do === 'gain' && (!t.resource || t.resource === 'lumber')))); }
function towerTargetBR(f){ return TOWER_BR_START + TOWER_BR_STEP * (f - 1); }
function towerDeckBR(deck, levels, defs){
  defs = defs || CARD_DEFS_BASELINE; const n = Object.values(deck).reduce((a, b)=> a + b, 0) || 1;
  let t = 0; Object.entries(deck).forEach(([id, k])=>{ const d = defs[id]; if(d) t += k * ratingWeightOf(d) * ratingLevelFactor(levels[id], TOWER_LEVEL_CAP); });
  return Math.round(t * DECK_SIZE / n);
}
function secretDesignedLinks(mapId, key){
  const s = secretEntryOf(mapId, key); if(!s) return [];
  if(s.type === 'jumper') return [s.e.after];
  return (Array.isArray(s.e.requires) ? s.e.requires : (s.e.near ? [s.e.near] : [])).slice();
}
function jumperState(){ try{ const s = JSON.parse(localStorage.getItem(JUMPER_KEY) || '{}') || {}; s.arrived = s.arrived || {}; return s; }catch(e){ return {arrived:{}}; } }
function rankAtLeast(have, need){
  if(!need) return true;
  if(!have) return false;
  return RANK_ORDER.indexOf(have) >= RANK_ORDER.indexOf(need);
}
function mapDecorHTML(mapId){
  const items = MAP_DECOR[mapId];
  if(!items || !items.length) return '';
  return items.map(d=>{
    const style = `left:${d.x}%; top:${d.y}%;`;
    if(d.type==='pond'){
      return `<div class="map-decor map-decor-pond" style="${style} width:${d.w}%; height:${d.h}%;"></div>`;
    }
    return `<span class="map-decor map-decor-emoji" style="${style} font-size:${d.size||14}px; ${d.rot?`transform:translate(-50%,-50%) rotate(${d.rot}deg);`:''}">${d.emoji}</span>`;
  }).join('');
}
function mapGateNext(map){ const mains = mainConquestMaps(), i = mains.indexOf(map); return i < 0 || map.endless || conquestLayoutEdit ? null : mains.slice(i + 1).find(m=> !m.reserved && !m.preview) || null; }
function mapGateHTML(next, pos, open, fresh){
  const n = mapNumberOf(next.id), label = TX('ui.pg-map-n', {n}) + ' · ' + next.name, why = open ? label : mapLockReason(next);
  return `<button type="button" class="map-node map-gate${open ? '' : ' is-shut'}${fresh ? ' is-opening' : ''}" id="mapGate" data-gate="${next.id}" style="left:${pos.x}%; top:${pos.y}%;" title="${escapeAttr(why)}" aria-label="${escapeAttr(open ? label : label + '. ' + why)}"${open ? '' : ' aria-disabled="true"'}>
    <span class="map-node-ico">${next.icon}</span><b class="map-gate-n" aria-hidden="true">${n}</b>${open && !fresh ? '' : '<svg class="mg-lock" viewBox="0 0 32 40" aria-hidden="true"><path class="mgl-shackle" d="M9 20v-8a7 7 0 0 1 14 0v8"/><rect class="mgl-body" x="4" y="18" width="24" height="19" rx="5"/><path class="mgl-key" d="M16 23a3 3 0 0 1 1.6 5.5V33h-3.2v-4.5A3 3 0 0 1 16 23z"/></svg>'}<span class="map-node-tag" aria-hidden="true">${escapeHtml(next.name)}</span></button>`;
}
function mapGateWire(map, body, progress){
  const el = document.getElementById('mapGate'); if(!el) return; const id = el.dataset.gate;
  el.addEventListener('click', ()=>{
    if(el.classList.contains('is-shut')){ denyShake(el); showToast(el.title, 'warn'); return; }
    if(document.querySelector('.rw-pack-fly')) return;
    document.querySelectorAll('.fxe-banner, .res3-rank-fly').forEach(e=> e.remove());
    storyClearDock();
    setDialogueFlag('gate:' + id, true); let seen = []; try{ seen = JSON.parse(localStorage.getItem('bramblewood_maps_opened') || '[]'); }catch(e){}
    if(seen.includes(id)){ conquestPanTo(id, body, progress); return; }
    mapTravel = {from: map.id, to: id}; conquestSelectedMap = id; conquestSelectedNodeKey = null; renderConquestSubTab(body); });
}
function mapStageClass(id){ const art = MAP_ART_ALIAS[id]; return `conquest-layout map-theme-${id}${art ? ' map-theme-' + art : ''}${MAP_ART_IDS.has(art || id) ? ' has-map-art' : ''}`; }
function proFightsAdminHTML(){ return ensureGroup("admin").then(()=> proFightsAdminHTML.apply(this, arguments)); }
function stopTag(map, node){ return adminModeEnabled ? skirmishCode(map.id, node.key) : node.name || ''; }
function dungeonDayIndex(t){ const d = new Date(t || Date.now()); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); }
function dungeonWeekIndex(t){ return Math.floor((dungeonDayIndex(t) + 3) / 7); }
function gdPlayerOpen(id){ try{ if(!CoopM) return false; if(!id) return gdOpenTypes().length > 0; const d = CoopM.DUNGEONS[id]; if(!d) return false;
  if(dungeonsAdminView()) return true; if(d.preview || !tutorialFullyDone()) return false; return mapsPassed() >= (id === 'hollow' ? GD_OPEN_AFTER_MAP : d.mapNumber == null ? Infinity : d.mapNumber); }catch(e){ return false; } }
function freeRetry(mapOrId, node){ const id = conquestNodeId(mapOrId && mapOrId.id || mapOrId, node.key); return freeRetryLost().includes(id) && mapsPassed() < 1 && !loadConquestProgress().completed.includes(id); }
function cqMapPillMount(mainEl, label, map){
  const lay = mainEl && mainEl.parentElement; if(!lay) return; lay.querySelectorAll(':scope > .cq-pill-row').forEach(r=> r.remove());
  if(map && cqNoteFolded !== map.id) cqNoteFolded = null;
  const note = map && map.blurb && cqNoteFolded !== map.id ? map.blurb : '', n0 = map ? mapNumberOf(map.id) : null;
  const head0 = map ? `${n0 == null ? '' : `<b class="cq-n">${n0}</b> `}${escapeHtml(map.icon || '')} ${escapeHtml(map.name)}` : escapeHtml(label);
  lay.insertAdjacentHTML('beforeend', `<div class="cq-pill-row"><button type="button" class="cq-pill" id="cqMapPill" aria-haspopup="menu" aria-expanded="false" aria-label="${escapeAttr(TX('ui.uiux1d2-pick', {name: map ? `${n0 == null ? '' : n0 + ' '}${map.name}` : label}))}"><span>${head0}</span> <i aria-hidden="true">▾</i></button>${note ? `<button type="button" class="cq-note" id="cqMapNote" title="${escapeAttr(note)}">${escapeHtml(note)}</button>` : ''}</div>`);
  mainEl.classList.toggle('has-note', !!map); mainEl.classList.add('has-bar');
  const b = lay.querySelector('#cqMapPill'), row = b.parentElement;
  mainEl.querySelectorAll(':scope > .conquest-world-btn, :scope > .conquest-fs-btn, :scope > .conquest-admin-btn, :scope > .conquest-home-btn').forEach(x=> row.appendChild(x));
  cqBarPlace(mainEl, row); requestAnimationFrame(()=> cqBarPlace(mainEl, row)); setTimeout(()=> cqBarPlace(mainEl, row), 500)  ; b.onclick = ()=> cqMapMenu(b);
  const n = row.querySelector('#cqMapNote'); if(n) n.onclick = ()=>{ cqNoteFolded = map.id; n.style.maxHeight = n.offsetHeight + 'px'; void n.offsetHeight; n.classList.add('is-gone'); setTimeout(()=>{ n.remove(); cqBarPlace(mainEl, row); }, reducedMotion() ? 0 : 350); };
}
function starterDeckCardIds(){
  const cfg = (typeof tutorialCfg !== 'undefined' && tutorialCfg) || STARTER_CFG_DEFAULT, out = new Set();
  ['starterShared', 'starterOtters', 'starterHummingbirds', 'starterBoth', 'starterFiller'].forEach(k=> Object.keys(cfg[k] || STARTER_CFG_DEFAULT[k] || {}).forEach(id=> out.add(id)));
  return out;
}
function queueMultiDeckSwap(ids, source){
  try{
    ids = (ids || []).filter(Boolean); if(ids.length < 2 || SWAP_SKIP_SOURCES.has(source) || adminModeEnabled) return;
    pendingDeckSwap = (pendingDeckSwap || []).filter(x=> typeof x === 'object' && (x.forced || x.multi) || !ids.includes(typeof x === 'string' ? x : x.id));
    const had = pendingDeckSwap.find(x=> x.multi); if(had){ had.multi.push(...ids); return; }
    pendingDeckSwap.push({multi: ids.slice(), id: ids[0], source});
  }catch(e){}
}
function pl1SwapNeverOffer(k, defs){ const d = (defs || getCardDefs())[k]; if(!d) return true;
  return pl1SwappedOut().has(k) || starterDeckCardIds().has(k) || d.rarity === 'starter' || d.rarity === 'basic' || !!d.basic || !!d.tutorial || (d.attack||0) + (d.health||0) <= 3; }
function dockKicker(map, node){ const stops = map.nodes.filter(n=> n.kind !== 'tutorial' && !(n.chance > 0) && !n.secret && !n.ambush), i = stops.indexOf(node); return i < 0 ? '' : TX('ui.uiux1d2-fightn', {n: i + 1, m: stops.length}); }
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
function net1WorldCheck(){
  if(typeof document !== 'undefined' && document.hidden && Date.now() - net1WorldCheckAt < 9*60*1000) return;
  net1WorldCheckAt = Date.now(); checkWorldEvents();
  raidStruckSince().then(async s=>{ if(s && await checkRaidFalls()) try{ localStorage.setItem(RAID_STRUCK_KEY, JSON.stringify(s)); }catch(e){} }).catch(()=>{});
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
function saveFactionChoice(pick){ try{ localStorage.setItem('bramblewood_arena_faction', pick); }catch(e){} }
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
function rel3PaintMoment(){
  const el = document.querySelector('.is-first-deck .tr-moment'); if(!el || !rel3Moment.xp) return;
  el.innerHTML = `<span class="trm is-xp">✨ ${escapeHtml(TX('ui.rel3-xp', {n: rel3Moment.xp}))}</span>` + (rel3Moment.lvl ? `<span class="trm is-lvl">⭐ ${escapeHtml(TX('ui.rel3-level', {n: rel3Moment.lvl}))}</span>` : '') + `<small class="trm-note">${escapeHtml(TX('ui.uxf-xp-note'))}</small>`;
  if(rel3Moment.lvl) el.dataset.up = '1';
  try{ document.dispatchEvent(new CustomEvent('bw-moment', {detail: {kind: 'tutorial-xp', xp: rel3Moment.xp, level: rel3Moment.lvl, up: !!rel3Moment.lvl}})); }catch(e){}
}
function isTutorialCopySource(source){ return source === 'tutorialReward' || source === 'tutorialBonus' || source === 'starterDeck'; }
function eggChoiceForNewCopy(id){ try{ const a = myCardCopies[id] || [], c = a[a.length - 1]; if(c && c.uid) queueEggChoice(id, c.uid); }catch(e){} }
function eng35Expand(e){ const L = eng35Lib(); return L && e ? L.expand(e) : e; }
function rw3NodeIds(mapId, nodeKey){ if(!rw3Keys().length) return []; const defs = getCardDefs(), at = mapId + ':' + nodeKey; return rw3AllIds().filter(id=> defs[id] && !isEasterEgg(defs[id]) && rw3NodeOf(id) === at); }
function sbShieldH(){ return ensureGroup("admin").then(()=> sbShieldH.apply(this, arguments)); }
function ui27PartTerm(){ return ensureGroup("admin").then(()=> ui27PartTerm.apply(this, arguments)); }
function ceSkillWarnHTML(){ return ensureGroup("admin").then(()=> ceSkillWarnHTML.apply(this, arguments)); }
function cePowerHTML(){ return ensureGroup("admin").then(()=> cePowerHTML.apply(this, arguments)); }
function ceBudgetRefresh(){ return ensureGroup("admin").then(()=> ceBudgetRefresh.apply(this, arguments)); }
function startSandboxMatch(){
  const engine = makeSimEngine(getCardDefs(), nextMatchRng(), {recordEvents:true});
  const sideOf = id=> id===1?'A':'B';
  const players = {
    1: engine.newPlayer(1, {}, null),
    2: engine.newPlayer(2, {}, null),
  };
  const deckTotals = {1:0, 2:0};
  const stats = {};
  sandboxTarget = {pid:1, side:'left'};
  sandboxSearch = '';
  storyBeforeFight();
  matchState = {engine, players, sideOf, stats, over:false, winner:0, selectedUid:null, log:[], round:1, resolving:false,
    mode:'sandbox', active:1, turnDone:{1:false,2:false}, awaitingPass:false, deckTotals, speedMult:1,
    leaderDefId:null, leaderUid:null};
  lastBoardSig = {1:null, 2:null};
  knownBoardUids = new Set();
  renderPlay();
}
function testKitCaptureForRerender(m){
  if(!m || !m.testKit) return {};
  const panel = document.getElementById('testKitPanel');
  const a = document.activeElement;
  const focus = (a && panel && panel.contains(a) && a.id) ? {id:a.id, start:a.selectionStart, end:a.selectionEnd} : null;
  return {panel, focus, scroll: panel ? panel.scrollTop : 0, logScroll: (document.getElementById('battleLog')||{}).scrollTop||0};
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
function packsetArr(a){ return [...new Set((Array.isArray(a) ? a : []).filter(x=> typeof x === 'string' && x))]; }
function deckCopyProblemText(p){ const d = getCardDefs()[p.id] || {}; return p.n > p.cap ? TX('toast.pg-deck-over-copy-limit', {name: d.name || p.id, n: p.n, cap: p.cap, rarity: _t(rarityDef(d.rarity || 'common').label)}) : TX('toast.pg-deck-over-owned', {name: d.name || p.id, n: p.n, owned: p.owned}); }
function deckLooksAll(){
  if(myDeckLooks) return myDeckLooks;
  let o = null; try{ o = JSON.parse(localStorage.getItem(DECK_LOOKS_KEY) || 'null'); }catch(e){}
  if(!o || typeof o !== 'object'){ o = legacyDeckLooks(myDeckCounts); try{ localStorage.setItem(DECK_LOOKS_KEY, JSON.stringify(o)); }catch(e){} }
  myDeckLooks = o; return o;
}
function saveDeckLooks(){ try{ localStorage.setItem(DECK_LOOKS_KEY, JSON.stringify(deckLooksAll())); }catch(e){} }
function terrainObj(biome, tier){
  const b = TERRAIN_BIOMES[biome]; tier = Math.max(0, Math.min(3, tier|0)); if(!b || !tier) return null;
  const st = TERRAIN_TIER_STATS[tier];
  return {biome, tier, name: b.name, icon: b.icon, types: b.types.slice(), atk: st.atk, hp: st.hp, grant: tier >= 2 && b.grant ? Object.assign({}, b.grant) : null, sig: tier >= 2 ? b.sig : null};
}
function matchCastleTileHTML(charDef, hp, maxHp, hqSide, sideLabel){
  const def = charDef || {id:'none-castle', name:'Bramble', icon:'🏰', rarity:'common', health:maxHp};
  const visualDef = {...def, icon: def.icon || '🏰', health: maxHp};
  return cardTileHTML(visualDef, {
    isCastle: true, size: 'compact',
    liveHp: hp,
    ownHealth: def.health != null ? def.health : maxHp, armorRow: armorRowHTML(castleArmorNow(hqSide), 0, 0, 0),
    sideLabel: sideLabel,
    extraClass: 'match-castle-tile' + (matchState && matchState.twist === 'tiny' ? ' m2-tiny' : '')   + (def.id === 'raid-castles' || def.raidMerged ? ' raid-castles' : '')
      + (castleFallenNow(hqSide, hp) ? ' castle-fallen' : ''),
    extraAttrs: `data-hq="${hqSide}"`,
  }).replace(/<\/div>\s*$/, `${eng27FortPipsHTML(hqSide)}${coin1TokenHTML(hqSide)}${castleEmoteBtnHTML(hqSide)}</div>`);
}
function ui14PostBattleEditBtns(m){
  if(!m || !m.over || !m.winModalDismissed || !adminModeEnabled) return;
  const defs = getCardDefs();
  document.querySelectorAll('#battlefieldEl .board-card[data-uid]').forEach(bc=>{
    if(bc.querySelector(':scope > .ui14-edit')) return;
    const c = currentCardByUid(Number(bc.getAttribute('data-uid'))), id = c && c.defId; if(!id || !defs[id]) return;
    bc.insertAdjacentHTML('beforeend', `<button type="button" class="ui14-edit" data-ui14-edit="${escapeAttr(id)}" title="${escapeAttr(TX('ui.ed-edit-card-tip'))}" aria-label="${escapeAttr(TX('ui.ed-edit-card'))}">✏️</button>`);
  });
}
function clearAutoSkipTimer(){
  const m = matchState;
  if(m && m.autoSkipTimer){ clearTimeout(m.autoSkipTimer); m.autoSkipTimer = null; }
}
function speedSteps(){
  let p = {admin: !!adminModeEnabled};
  try{
    const done = (loadConquestProgress().completed || []).filter(id=> !/:tutorial2?$/.test(id));
    const mains = mainConquestMaps();
    const kindOf = id=>{ const [mapId, key] = id.split(':'); const f = findConquestNode(mapId, key); return f && f.node && f.node.kind; };
    p.skirmWon = n=> !!mains[n] && done.some(id=> id.split(':')[0] === mains[n].id && kindOf(id) === 'skirmish');
    p.cleared = n=> !!(mains[n] && conquestMapCleared(mains[n].id));
  }catch(e){}
  return speedStepsFor(p);
}
function fightPaletteFromCss(bf){
  const cs = getComputedStyle(bf);
  const cols = (String(cs.backgroundImage).match(/rgba?\([^)]*\)|color\(srgb[^)]*\)/g) || []).concat([cs.backgroundColor]).map(_rgbOf)
    .filter(c=> c && c[3] > .5 && c[0] + c[1] + c[2] > 24);
  return cols.length ? [cols[0], cols[cols.length - 1]] : null;
}
function renderBoard(opts){
  try{ setTimeout(syncInitiativeCoin, 0); }catch(e){}
  try{ window.snapGuardWake && window.snapGuardWake(); }catch(e){}
  opts = opts || {};
  const m = matchState; if(!m) return;
  placementPreview = null;
  const defs = getCardDefs();
  const rowEnemy0 = document.getElementById('rowEnemy'), rowMine0 = document.getElementById('rowMine');
  if(inFlightFlipTimelines.length){
    if(window.__DEBUG_RENDER__) inFlightFlipTimelines.forEach(tl=>console.log('[DIAG kill]', 't=',performance.now().toFixed(1), 'id=',tl._dbgId));
    inFlightFlipTimelines.forEach(tl=> tl.kill());
    inFlightFlipTimelines.length = 0;
  }
  if(flippingEls.size){
    const stillFlying = [...flippingEls.values()];
    gsap.killTweensOf(stillFlying);
    gsap.set(stillFlying, {clearProps:'transform,position,left,top,width,height'});
    flippingEls.clear();
  }
  function replayCardLike(uid){
    const rc = m.replayCards && m.replayCards[uid];
    if(!rc) return null;
    const d = defs[rc.defId] || {};
    return {uid, slot:rc.slot, gladiatorLeader:!!rc.gladiatorLeader, isLeader:!!rc.isLeader  , signId:rc.signId, signAtk:rc.signAtk||0  , defId:rc.defId, hp:rc.hp, maxHp:rc.maxHp, atk: rc.atk!=null ? rc.atk : (d.attack||0), rallyBonus:rc.rallyBonus||0, worshipBonus:rc.worshipBonus||0, phaseAtk:rc.phaseAtk||0, ...pl1AuraSnap(rc)  , shellUntil:rc.shellUntil, shellArmor:rc.shellArmor||0, armorLoss:rc.armorLoss||0, tempered:rc.tempered||0, magicArmorLoss:rc.magicArmorLoss||0, readyDone:!!rc.readyDone, devoured:!!rc.devoured, carnageSeen:rc.carnageSeen||0  , bloomDeath:!!rc.bloomDeath  , momentumKills:rc.momentumKills||0  , tempHp:rc.tempHp||0, shield:rc.shield||0, thornsBonus:rc.thornsBonus||0, inspired:rc.inspired||0, dauntN:rc.dauntN||0  ,   poison:rc.poison||0, bleed:rc.bleed||0, scar:rc.scar||0, stunned:!!rc.stunned, wait:rc.wait||0, chained:!!rc.chained, chains:rc.chains||0  , frozen:rc.frozen||0, permafrost:rc.permafrost||0  , asleep:rc.asleep||0, paralyzed:rc.paralyzed||0, blind:rc.blind||0, smoke:rc.smoke||0, tipsy:rc.tipsy||0, confused:rc.confused||0, shocked:rc.shocked||0, corrode:rc.corrode||0, exposed:rc.exposed||0, exploit:rc.exploit||0, sk1Atk:rc.sk1Atk||0, vulnerable:rc.vulnerable||0, feeble:rc.feeble||0  , ffCounters:rc.ffCounters||0  , inspTokens:rc.inspTokens||0, pounceSpent:!!rc.pounceSpent, helmetGone:!!rc.helmetGone      , _hasteQuick:!!rc._hasteQuick  , creativity:rc.creativity||0, prayerTokens:rc.prayerTokens||0, staggered:rc.staggered||0, bound:rc.bound||0, webbed:rc.webbed||0, pinDown:rc.pinDown||0  , lassoed:rc.lassoed||0, cowering:!!rc.cowering  , brittle:rc.brittle||0  , hardened:rc.hardened||0, emboldened:rc.emboldened||0  , ...sk3Snap(rc)  , toxin:rc.toxin||0, gpoison:rc.gpoison||0  , en5On:rc.en5On||''  , ctxOn:rc.ctxOn||''  , hibernating:!!rc.hibernating  , invisible:rc.invisible||0, invincible:rc.invincible||0, daunts: rc.daunts ? rc.daunts.slice() : [], inBloom:!!rc.inBloom, bloomed:!!rc.bloomed, bloomCopy:!!rc.bloomCopy  , packChain:rc.packChain||0, packChainBonus:rc.packChainBonus||0, revivedOnce:!!rc.revivedOnce, rememberSpent:!!rc.rememberSpent, water:rc.water||0, burn:rc.burn||0  , ...eq2Snap(rc)  };
  }
  function rowsFor(pl){
    const rr = m.replayRows && m.replayRows[pl.id];
    if(!rr) return arrivalHoldRows(m, pl, slotViewEarly);
    const map = uids => uids.map(replayCardLike).filter(Boolean);
    return {left: map(rr.left), center: map(rr.center), right: map(rr.right)};
  }
  const slotViewEarly = isSlotMatch(m);
  const p1Rows = rowsFor(m.players[1]), p2Rows = rowsFor(m.players[2]);
  ui23SnapCollection(matchState);
  noteSighted([...p1Rows.left, ...p1Rows.center, ...p1Rows.right, ...p2Rows.left, ...p2Rows.center, ...p2Rows.right].map(c=>c.defId));
  if(!m._j3) setTimeout(()=>{ try{ journeyBoard(m); }catch(e){} }, 900);
  const maxLeft = Math.max(p1Rows.left.length, p2Rows.left.length);
  const maxRight = Math.max(p1Rows.right.length, p2Rows.right.length);
  const dancingSide = (m.over && m.winner===1) ? 1 : (m.over && m.winner===2) ? 2 : null;
  const scatteringSide = !m.over ? null : (m.winner===1 ? 2 : m.winner===2 ? 1 : 'both');
  const scatterPseudoRand = seed=>{ const x = Math.sin(seed*999.7+1)*10000; return x - Math.floor(x); };
  const slotView = isSlotMatch(m);
  let slotRange = 0, legalForViewer = new Set(), viewerPid = viewerHandPid(m);
  if(slotView){
    const showTargets = !m.over && !m.resolving && !m.awaitingPass && !(m.coop && gdMyDone(m));
    if(showTargets && m.coop) CoopM.rowLegalSlots(m.coop.T, 0, m.coop.seat).forEach(sl=> legalForViewer.add(sl));
    else if(showTargets && m.engine.legalSlots) m.engine.legalSlots(m.players[viewerPid], m.selectedUid != null ? ((m.players[viewerPid].hand || []).find(h=> h.uid === m.selectedUid) || {}).defId : undefined).forEach(sl=> legalForViewer.add(sl));
    [p1Rows, p2Rows].forEach(rows=> [...rows.left, ...rows.center, ...rows.right].forEach(c=>{ if(Number.isInteger(c.slot)) slotRange = Math.max(slotRange, Math.abs(c.slot)); }));
    if(m.engine.legalSlots) [1,2].forEach(pid=>{ try{ m.engine.legalSlots(m.players[pid]).forEach(sl=> slotRange = Math.max(slotRange, Math.abs(sl))); }catch(e){} });
    legalForViewer.forEach(sl=> slotRange = Math.max(slotRange, Math.abs(sl)));
    [1,2].forEach(pid=>{ const rs = m.players[pid] && m.players[pid].reserve; if(rs) rs.forEach(row=> Object.keys(row).forEach(sl=> slotRange = Math.max(slotRange, Math.abs(+sl)))); });
    slotRange = Math.max(1, slotRange, m._slotRange || 0, (m.raidFull || m.coop) ? 3 : 0);
    m._slotRange = slotRange;
  }
  try{ fogCompute(m, p1Rows, p2Rows, defs, slotView); }catch(e){ m._fog = null; }
  const armedUid = slotView && m.engine.swingTargets ? m.selectedUid : null, armedDef = armedUid != null ? ((m.players[viewerPid].hand || []).find(h=> h.uid === armedUid) || {}).defId : null;
  const fogged = t=> !!(m._fog && t.uid != null && m._fog.fogged.has(t.uid));
  let landFaces = new Map();
  if(armedDef){ let key = null; try{ key = JSON.stringify([armedUid, armedDef, viewerPid, [...legalForViewer], m.engine.turnNo(), m.engine.getField(), m._fog ? m._fog.key : '', [1, 2].map(p=> [m.players[p].row, m.players[p].reserve || null])]); }catch(e){}
    if(key && m._landCache && m._landCache.key === key) landFaces = m._landCache.faces;
    else { legalForViewer.forEach(sl=>{ let r = null; try{ r = m.engine.swingTargets(m.players, viewerPid, sl, armedDef); }catch(e){} if(!r) return;
        const nm = t=> t.kind === 'hq' ? '\u{1F3F0}' : t.kind === 'miss' ? TX('ui.engprev-miss') : fogged(t) ? '?' : ((defs[t.defId] || {}).name || '?');
        const names = r.targets.map(nm), xn = (r.extras || []).map(nm), dg = r.targets.concat(r.extras || []).filter(t=> t.dodge && !fogged(t));
        const all = names.concat(xn).join(' + '), plus = xn.length ? ' + ' + xn.join(' + ') : '';
        landFaces.set(sl, {text: (r.random ? '?' : all || '—') + (dg.some(t=> t.dodge.sure) ? ' \u{1F6AB}' : '') + (dg.some(t=> !t.dodge.sure) ? ' \u{1F4A8}' : ''),
          picks: r.random && names.length <= 2 ? names.join(' / ') : '',
          title: [r.random ? TX('ui.engprev-random', {list: names.join(', ')}) + plus : all].concat(dg.map(t=> TX(t.dodge.sure ? 'ui.engprev-sure-miss' : 'ui.engprev-dodge', {name: nm(t)}))).join(' · ')}); });
      m._landCache = key ? {key, faces: landFaces} : null; } }
  function slotRowHTML(pl, rows, dance, scatter, nextDanceStyle){
    const bySlot = new Map(), hugeTail = new Set();
    [...rows.left, ...rows.center, ...rows.right].forEach(c=>{ if(!Number.isInteger(c.slot)) return; bySlot.set(c.slot, c); if(c.hugeDir && c.hp > 0) hugeTail.add(c.slot + c.hugeDir); });
    const faceOf = sl=>{ const fr = pl.id === 1 ? p2Rows : p1Rows, fc = [...fr.left, ...fr.center, ...fr.right].find(x=> x.slot === sl && !x.gap && x.hp > 0 && !x.cageOf); return fc ? ((defs[fc.defId] || {}).name || '') : '\u{1F3F0}'; };
    let html = '';
    const curseMap = (()=>{ try{ return m.engine.getCurses ? m.engine.getCurses() : {}; }catch(e){ return {}; } })();
    const g30 = eng30GroundOf(m);
    const hazardMap = vis5HazardMap(m);
    for(let sl=-slotRange; sl<=slotRange; sl++){
      const c = bySlot.get(sl), cur = (curseMap[pl.id + ':s' + sl] || 0) + (c && !c.gap ? (g30.cursed[pl.id] || 0) : 0);
      const ex30 = c && !c.gap ? (g30.exalted[pl.id] || 0) : 0, x30 = c && !c.gap && g30.cancelled && eng30Carrier(c, defs);
      const mark = (cur ? `<span class="curse-mark" title="Cursed ground: ${cur} damage a round to whoever stands here">🜏 ${cur}</span>` : '')
        + (ex30 ? `<span class="exalt-mark" title="${escapeAttr(TX('ui.eng30-exalted-mark', {n: ex30}))}">✨ ${ex30}</span>` : '') + (x30 ? `<span class="eng30-cancel-mark" title="${escapeAttr(TX('ui.eng30-cancel-mark'))}">⊘</span>` : '') + w2HazardMark(hazardMap[pl.id + ':s' + sl]) + eqSlotMarks(pl.id, sl, c);
      const cd1 = mark.includes('cd1-tile') ? ' has-cd1' : '';
      if(!c && hugeTail.has(sl)){ html += `<div class="board-card empty-slot huge-tail${cd1}" data-w2cell="${pl.id}:s${sl}" aria-hidden="true">${mark}</div>`; continue; }
      if(c){ let h = boardCardHTML(c, defs, {dance, scatter, danceStyle:nextDanceStyle(), pid:pl.id, extraClass: (c.gladiatorLeader ? 'is-gladiator-leader' : '') + (cur ? ' is-cursed' : '') + (c.hugeDir && c.hp > 0 ? (c.hugeDir > 0 ? ' is-huge-r' : ' is-huge-l') : '') + cd1});
        if(mark){ const k = h.lastIndexOf('</div>'); if(k >= 0) h = h.slice(0, k) + mark + h.slice(k); }
        html += h; continue; }
      if(sl===0 && bySlot.size===0){
        const tgt = pl.id===viewerPid && legalForViewer.has(0);
        html += `<div class="board-card center-slot-empty${tgt ? ' slot-target is-centre-target' : ''}${cur ? ' is-cursed' : ''}${cd1}" data-w2cell="${pl.id}:s0"${tgt ? ` data-slot="0" role="button" tabindex="0" aria-label="${escapeAttr(_t('Play here'))}" title="Play here${cur ? ` (cursed: ${cur} a round)` : ''}"` : ' aria-hidden="true"'}><div class="center-slot-inner">✦</div>${mark}</div>`;
        continue;
      }
      if(pl.id===viewerPid && legalForViewer.has(sl)) html += `<div class="board-card slot-target${cur ? ' is-cursed' : ''}${cd1}" data-w2cell="${pl.id}:s${sl}" data-slot="${sl}" role="button" tabindex="0" aria-label="${((lf)=> escapeAttr(_t('Play here') + '. ⚔ ' + (lf ? lf.text : faceOf(sl))))(landFaces.get(sl))}" title="Play here${cur ? ` (cursed: ${cur} a round)` : ''}"><span class="slot-target-plus">＋</span>${(lf=> `<span class="slot-faces" aria-hidden="true"${lf ? ` title="${escapeAttr(lf.title)}"` : ''}>⚔ ${escapeHtml(lf ? lf.text : faceOf(sl))}${lf && lf.picks ? `<br><small>${escapeHtml(lf.picks)}</small>` : ''}</span>`)(landFaces.get(sl))  }${mark}</div>`;
      else { const hz = hazardMap[pl.id + ':s' + sl]; html += `<div class="board-card empty-slot${cur ? ' is-cursed' : ''}${hz ? ' w2-hazard' + (hz.scorch > 0 ? ' w2-scorch' : '') : ''}${cd1}" data-w2cell="${pl.id}:s${sl}"${mark ? '' : ' aria-hidden="true"'}>${mark}</div>`; }
    }
    return html;
  }
  function rowHTML(pl, rows){
    const dance = pl.id===dancingSide;
    const scatter = scatteringSide==='both' || pl.id===scatteringSide;
    let i = 0;
    const nextDanceStyle = ()=>{
      if(dance) return ` style="--dance-delay:${(i++ *0.045).toFixed(3)}s"`;
      if(scatter){
        const seed = i++;
        const side = seed % 2 ? 1 : -1;
        const dx = side * (2 + scatterPseudoRand(seed*3+1)*6);
        const dy = 10 + scatterPseudoRand(seed*3+2)*8;
        const rot = side * (5 + scatterPseudoRand(seed*3+3)*7);
        return ` style="--scatter-delay:${(seed*0.06).toFixed(2)}s; --scatter-dx:${dx.toFixed(1)}px; --scatter-dy:${dy.toFixed(1)}px; --scatter-rot:${rot.toFixed(1)}deg;"`;
      }
      return '';
    };
    if(slotView) return slotRowHTML(pl, rows, dance, scatter, nextDanceStyle);
    const left = [...rows.left].reverse().map(c=>boardCardHTML(c,defs,{dance,scatter,danceStyle:nextDanceStyle(),pid:pl.id}));
    const right = rows.right.map(c=>boardCardHTML(c,defs,{dance,scatter,danceStyle:nextDanceStyle(),pid:pl.id}));
    const centerCard = rows.center[0];
    const totalCards = rows.left.length + rows.center.length + rows.right.length;
    const center = centerCard ? boardCardHTML(centerCard, defs, {dance,scatter,danceStyle:nextDanceStyle(),pid:pl.id})
      : (totalCards===0
          ? `<div class="board-card center-slot-empty" aria-hidden="true"><div class="center-slot-inner">✦</div></div>`
          : `<div class="board-card empty-slot" aria-hidden="true"></div>`);
    return `${left.join('')}${center}${right.join('')}`;
  }
  function cardSigPiece(c){
    return `${m.unmasked && m.unmasked.has(String(c.uid)) ? 'u' : ''}${c.uid}:${c.defId}:${c.hp}:${c.maxHp}:${c.atk}:${pl1AuraAtk(c)}:${c.poison||0}:${c.bleed||0}:${c.scar||0}:${c.exposed||0}:${c.exploit||0}:${c.vulnerable||0}:${c.feeble||0}:${c.ffCounters||0}:${c.sk1Atk||0}:${c.creativity||0}:${c.prayerTokens||0}:${c.inspTokens||0}:${c.pounceSpent?1:0}:${c.helmetGone?1:0}${c.rememberSpent?1:0}${c.enduranceUsed?1:0}${c.inkUsed?1:0  }:${c.stunned?1:0}:${c.wait||0}:${c.chained?1:0}:${c.frozen||0}:${c.asleep||0}:${c.paralyzed||0}:${c.rallyBonus||0}:${c.evoStack ? c.evoStack.length : 0}:${c.en5On != null ? c.en5On : (c._en5On || '')}:${c.ctxOn != null ? c.ctxOn : (c._ctxOn || '')}:${c._hasteQuick ? 1 : 0}${c.diveAloft != null ? 'd' : ''}`;
  }
  function rowSignature(rows, dance){
    const curseSig = (()=>{ try{ return JSON.stringify(m.engine.getCurses ? m.engine.getCurses() : {}) + JSON.stringify(vis5HazardMap(m)) + JSON.stringify(eng30GroundOf(m))  ; }catch(e){ return ''; } })();
    const slotSig = slotView ? `K${curseSig}S${slotRange}{${[...legalForViewer].join(',')}}(${[...rows.left, ...rows.center, ...rows.right].map(c=>c.uid+'@'+c.slot).join(',')})` : '';
    return slotSig + `L${maxLeft}[${rows.left.map(cardSigPiece).join('|')}]C[${rows.center.map(cardSigPiece).join('|')}]R${maxRight}[${rows.right.map(cardSigPiece).join('|')}]`;
  }
  const faceSig = slotView ? [...legalForViewer].map(sl=> [...p1Rows.left, ...p1Rows.center, ...p1Rows.right, ...p2Rows.left, ...p2Rows.center, ...p2Rows.right].filter(x=> x.slot === sl && x.hp > 0).map(x=> x.uid).join('.')).join(',') : '';
  const landSig = pid=> pid === viewerPid && landFaces.size ? JSON.stringify([...landFaces]) : '';
  const sig2 = rowSignature(p2Rows, dancingSide===2) + cp1Sig(m, p2Rows, 2) + (m._fog ? m._fog.key : '') + faceSig + landSig(2);
  const coopResSig = m.coop ? (()=>{ try{ const pl = m.players[1], show = !m.over && !m.resolving && !m.awaitingPass && !gdMyDone(m);
    return 'R' + (pl.reserve || []).map((rw, i)=> Object.keys(rw).map(k=> rw[k] ? k + '=' + cardSigPiece(rw[k]) : '').join(',') + '/' + (show ? CoopM.rowLegalSlots(m.coop.T, i + 1, m.coop.seat).join(',') : '')).join(';') + 'P' + Object.keys((GD.s && GD.s.pending) || {}).join(','); }catch(e){ return ''; } })() : '';
  const sig1 = rowSignature(p1Rows, dancingSide===1) + cp1Sig(m, p1Rows, 1) + coopResSig + faceSig + landSig(1);
  const touchedUidsThisRender = new Set([
    ...attackingUids, ...enteringUids, ...shovedUids,
    ...(opts.collapseLandingUids||[]), ...(opts.attackSpawnLandingUids||[]),
  ].map(String));
  function sideHasTouchedUid(rows){
    if(!touchedUidsThisRender.size) return false;
    for(const c of [...rows.left, ...rows.center, ...rows.right]) if(touchedUidsThisRender.has(String(c.uid))) return true;
    return false;
  }
  const needEnemy = !rowEnemy0 || rowEnemy0.children.length===0 || lastBoardSig[2]!==sig2 || sideHasTouchedUid(p2Rows);
  const needMine = !rowMine0 || rowMine0.children.length===0 || lastBoardSig[1]!==sig1 || sideHasTouchedUid(p1Rows);
  lastBoardSig[2] = sig2; lastBoardSig[1] = sig1;
  if(!needEnemy && !needMine){
    fitBattlefieldZoom();
    try{ fogSyncLayer(m); }catch(e){}
    return { hadNewEntrants:false };
  }
  const rowIds = [];
  if(needEnemy) rowIds.push('rowEnemy');
  if(needMine) rowIds.push('rowMine');
  const FLIP_SEL = rowIds.map(id=>`#${id} .board-card[data-flip-id]`).join(', ');
  if(window.__DEBUG_RENDER__) console.log('[renderBoard]', 't=',performance.now().toFixed(1), 'rowIds=', JSON.stringify(rowIds), 'p1L=', p1Rows.left.map(c=>c.uid), 'p1C=', p1Rows.center.map(c=>c.uid), 'p1R=', p1Rows.right.map(c=>c.uid), 'p2L=', p2Rows.left.map(c=>c.uid), 'p2C=', p2Rows.center.map(c=>c.uid), 'p2R=', p2Rows.right.map(c=>c.uid), 'maxLeft=', maxLeft, 'maxRight=', maxRight);
  const gsapFlip = hasGsap() && typeof Flip !== 'undefined' && !m.over && !m.ending && !!document.querySelector(FLIP_SEL);
  let flipState = null, prevRects = null, flipTargetCount = 0;
  let skipFlip = false, flipNoMove = false, flipSlotFast = false;
  if(slotView && rowIds.every(id=> id === 'rowEnemy' || id === 'rowMine')){
    flipSlotFast = true;
    const cells = new Map();
    [[p1Rows, 1], [p2Rows, 2]].forEach(([rows, pid])=> [...rows.left, ...rows.center, ...rows.right].forEach(c=> cells.set(String(c.uid), pid + ':' + c.slot)));
    const prevCells = m._flipCells, span = ui2UnitSpan([p1Rows, p2Rows]);
    if(prevCells && m._flipRange === slotRange && m._flipSpan === span){ flipNoMove = true; for(const [u, cell] of cells){ if(prevCells.has(u) && prevCells.get(u) !== cell){ flipNoMove = false; break; } } }
    m._flipCells = cells; m._flipRange = slotRange; m._flipSpan = span;
  } else { m._flipCells = null; m._flipRange = null; }
  const prevUidSet = new Set();
  rowIds.forEach(id=>{
    const row = document.getElementById(id);
    if(!row) return;
    row.querySelectorAll('.board-card[data-uid]').forEach(el=> prevUidSet.add(el.getAttribute('data-uid')));
  });
  if(gsapFlip){
    const attackingEls = [...document.querySelectorAll(FLIP_SEL)].filter(el => attackingUids.has(el.getAttribute('data-uid')));
    if(attackingEls.length){
      gsap.killTweensOf(attackingEls);
      gsap.set(attackingEls, {clearProps:'transform'});
      attackingEls.forEach(el=> attackingUids.delete(el.getAttribute('data-uid')));
    }
    const enteringEls = [...document.querySelectorAll(FLIP_SEL)].filter(el => enteringUids.has(el.getAttribute('data-uid')));
    if(enteringEls.length){
      const spawnUidsForKilledEntrants = (opts.attackSpawnLandingUids||[]).map(String);
      enteringEls.forEach(el=>{
        const uid = el.getAttribute('data-uid');
        const tl = enteringTimelines.get(uid);
        if(tl){
          tl.kill();
          enteringTimelines.delete(uid);
          const isSpawn = spawnUidsForKilledEntrants.includes(String(uid));
          if(!handFlightsLive.has(String(uid)) && !tl._byFlight) setTimeout(()=>{ if(isSpawn) playBeeSpawnLanding(uid); else playLandingImpact(uid); }, 0);
        }
      });
      gsap.killTweensOf(enteringEls);
      if(window.__DEBUG_RENDER__) enteringEls.forEach(el=>console.log('[force-reset entering, pre-capture]', el.getAttribute('data-uid'), 'pos=',el.style.position,'left=',el.style.left));
    }
    const shovedEls = [...document.querySelectorAll(FLIP_SEL)].filter(el => shovedUids.has(el.getAttribute('data-uid')));
    if(shovedEls.length){
      gsap.killTweensOf(shovedEls, 'x');
      gsap.set(shovedEls, {clearProps:'x'});
      shovedEls.forEach(el=> shovedUids.delete(el.getAttribute('data-uid')));
    }
    if(flipSlotFast){
      skipFlip = true;
      if(!flipNoMove || enteringEls.length){ prevRects = new Map(); document.querySelectorAll(FLIP_SEL).forEach(el=> prevRects.set(el.getAttribute('data-uid'), el.getBoundingClientRect())); }
    } else flipState = Flip.getState(FLIP_SEL, {props:'opacity,rotation'});
    repaintBoardRects = null;
    if(enteringEls.length){
      gsap.set(enteringEls, {clearProps:'transform,position,left,top,width,height', opacity:1});
      enteringEls.forEach(el=> enteringUids.delete(el.getAttribute('data-uid')));
    }
  } else {
    prevRects = new Map();
    [rowEnemy0, rowMine0].forEach(row=>{
      if(!row) return;
      row.querySelectorAll('.board-card[data-uid]').forEach(el=>{
        prevRects.set(el.getAttribute('data-uid'), el.getBoundingClientRect());
      });
    });
  }
  const rowEnemy = document.getElementById('rowEnemy'), rowMine = document.getElementById('rowMine');
  const emojiRows = h=>{ try{ return EmojiStyle.htmlBlock(h); }catch(e){ return h; } };
  if(needEnemy || needMine){ try{ const seen = [];
    [needEnemy ? rowEnemy : null, needMine ? rowMine : null].forEach(r=>{ if(r) r.querySelectorAll('.board-card[data-uid]').forEach(el=>{ const u = el.getAttribute('data-uid'); if(!knownBoardUids.has(u)) seen.push([u, el]); }); });
    seen.forEach(([u, el])=>{ const cs = getComputedStyle(el); if(parseFloat(cs.opacity) >= .9 && cs.visibility !== 'hidden' && cs.display !== 'none') knownBoardUids.add(u); });
    if(slotView && (m.ending || m.over)) seen.forEach(([u])=> knownBoardUids.add(u)); }catch(e){} }
  const pl2End = !!(slotView && (m.ending || m.over));
  const pl2Snap = pl2StatSnap([needEnemy ? rowEnemy : null, needMine ? rowMine : null]);
  if(needEnemy && rowEnemy){ const h = emojiRows(rowHTML(m.players[2], p2Rows)); if(!(pl2End && pl2ReconcileRow(rowEnemy, h))) rowEnemy.innerHTML = h; }
  if(needMine && rowMine){ const h = emojiRows(rowHTML(m.players[1], p1Rows)); if(!(pl2End && pl2ReconcileRow(rowMine, h))) rowMine.innerHTML = h; }
  if(slotView) ui2SetRowSpan(m, [p1Rows, p2Rows], [rowEnemy, rowMine]);
  if(needEnemy || needMine){ if(needEnemy) pl2SeatHpBars(rowEnemy); if(needMine) pl2SeatHpBars(rowMine); }
  if(needEnemy) vis3CentrePips(rowEnemy); if(needMine) vis3CentrePips(rowMine);
  if(!m.over && !m.ending) pl2BounceAfterRedraw(pl2Snap, [needEnemy ? rowEnemy : null, needMine ? rowMine : null]);
  if(needEnemy || needMine){ try{ cd1TilePhase(document.getElementById('battlefieldEl')); }catch(e){} }
  if(needEnemy || needMine) fxHook('boardRowsBuilt', document.getElementById('battlefieldEl'));
  if(reserveRowsOf(m)){
    const showTargets = !m.over && !m.resolving && !m.awaitingPass && !(m.coop && gdMyDone(m));
    document.querySelectorAll('#battlefieldInner .reserve-row').forEach(el=>{
      const pid = +el.dataset.respid, r = +el.dataset.resrow, pl = m.players[pid]; if(!pl || !pl.reserve) return;
      if(m.replayReserve && el.querySelectorAll(':scope > .board-card').length === 2 * slotRange + 1) return;
      const legal = new Set(showTargets && pid === viewerPid && !m.raidFull && m.engine.legalReserveSlots && matchPlayRows(m) === 'any' ? (m.coop ? CoopM.rowLegalSlots(m.coop.T, r, m.coop.seat)   : m.engine.legalReserveSlots(pl, r)) : []);
      let html = `<span class="reserve-label">${m.coop && pid === 1 ? escapeHtml(gdRowLabel(m, r)) : r === 1 ? 'Middle' : 'Back'}</span>`;
      for(let sl = -slotRange; sl <= slotRange; sl++){
        const c = m.replayReserve ? raidReplayReserveCard(m, pid, r, sl, replayCardLike) : pl.reserve[r-1][sl];
        if(c) html += boardCardHTML(c, defs, {pid, extraClass:'is-reserve'});
        else if(legal.has(sl)) html += `<div class="board-card slot-target reserve-target" data-slot="${sl}" data-reserve="${r}" role="button" tabindex="0" aria-label="${escapeAttr(_t('Play here'))}" title="Play here, ${r === 1 ? 'in the middle row' : 'in the back row'}: it steps up when the unit in front falls"><span class="slot-plus" aria-hidden="true">+</span></div>`;
        else html += '<div class="board-card empty-slot" aria-hidden="true"></div>';
      }
      el.innerHTML = html; pl2SeatHpBars(el);
      if(m.coop) el.classList.toggle('is-empty', pid === 2 && !Object.keys(pl.reserve[r-1] || {}).some(k=> pl.reserve[r-1][k]));
    });
    if(m.coop && slotView){ try{ const resRows = (m.players[1].reserve || []).map(rw=> ({left: [], center: Object.keys(rw).map(k=> rw[k]).filter(Boolean), right: []}));
      ui2SetRowSpan(m, [p1Rows, p2Rows, ...resRows], [rowEnemy, rowMine, ...document.querySelectorAll('#battlefieldInner .reserve-row.coop-rows')]); }catch(e){} }
  }
  handFlightsLive.forEach(u=>{ const c = boardCardEl(u); if(c) c.style.visibility = 'hidden'; });
  if(m.coop) try{ gdDecorateBoard(m); }catch(e){}
  if(m.raidFull){ const tg = raidTelegraph(m), resRows = [...document.querySelectorAll('#battlefieldInner .reserve-row.mine')];
    document.querySelectorAll('#rowMine > .board-card, #battlefieldInner .reserve-row.mine > .board-card').forEach(x=> x.classList.remove('raid-tele'));
    tg.cols.forEach(col=>{ const i = col + slotRange; const f = document.querySelectorAll('#rowMine > .board-card')[i]; if(f) f.classList.add('raid-tele');
      resRows.forEach(r=>{ const c = r.querySelectorAll(':scope > .board-card')[i]; if(c) c.classList.add('raid-tele'); }); });
    tg.rows.forEach(row=>{ const cells = row === 0 ? document.querySelectorAll('#rowMine > .board-card') : ((resRows.find(r=> +r.dataset.resrow === row) || {querySelectorAll:()=> []}).querySelectorAll(':scope > .board-card'));
      cells.forEach(c=> c.classList.add('raid-tele')); }); }
  const mult = (matchState && matchState.speedMult) || 1;
  const dur = entranceCardTweenDur(mult);
  const newBoardEls = [...document.querySelectorAll(FLIP_SEL)].filter(el => !knownBoardUids.has(el.getAttribute('data-uid')));
  newBoardEls.forEach(el=> knownBoardUids.add(el.getAttribute('data-uid')));
  let newElRects = null, entranceTotalDur = 0;
  if(gsapFlip && !skipFlip){
    if(newBoardEls.length){
      newElRects = newBoardEls.map(el=>({el, left:el.offsetLeft, top:el.offsetTop, width:el.offsetWidth, height:el.offsetHeight}));
      if(window.__DEBUG_RENDER__) newElRects.forEach(r=>console.log('[measure]', r.el.getAttribute('data-uid'), 'left=',r.left,'top=',r.top));
      entranceTotalDur = sharpBoard() ? (newElRects.length-1)*0.03 + Math.max(.14, dur*0.85) + Math.max(.08, dur*0.25)
        : (newElRects.length-1)*0.05 + Math.max(.2, dur*0.85) + Math.max(.12, dur*0.4);
    }
  }
  const sharedDuration = entranceTotalDur>dur ? entranceTotalDur : dur;
  function pinNewElRects(){
    if(!newElRects) return;
    newElRects.forEach(({el,left,top,width,height})=>{
      el.style.position = 'absolute';
      el.style.left = left+'px';
      el.style.top = top+'px';
      el.style.width = width+'px';
      el.style.height = height+'px';
    });
  }
  function releaseNewElRects(waited){
    if(!newElRects) return;
    try{ window.snapGuardWake && window.snapGuardWake(); }catch(e){}
    const mine = new Set(newElRects.map(({el})=> el));
    const rowsHere = new Set(newElRects.map(({el})=> el.parentNode).filter(Boolean));
    const others = [...rowsHere].flatMap(row=> [...row.children].filter(c=> !mine.has(c) && c.style.position==='absolute'));
    const stillMoving = others.some(c=> c.classList.contains('is-entering') || gsap.isTweening(c));
    if(stillMoving && (waited||0) < 72){ requestAnimationFrame(()=> releaseNewElRects((waited||0) + 1)); return; }
    others.filter(c=> !gsap.isTweening(c)).forEach(c=> newElRects.push({el:c}));
    if(window.__DEBUG_RENDER__) newElRects.forEach(({el})=>console.log('[settle revert]', 't=',performance.now().toFixed(1), el.getAttribute('data-uid')));
    const before = newElRects.map(({el})=> el.getBoundingClientRect());
    newElRects.forEach(({el})=> gsap.set(el, {clearProps: gsap.isTweening(el) ? 'position,left,top,width,height' : 'position,left,top,width,height,transform'}));
    newElRects.forEach(({el}, i)=> glideFromRect(el, before[i]));
    newElRects = null;
  }
  if(window.__DEBUG_RENDER__) console.log('[enteringUids before force-reset]', JSON.stringify([...enteringUids]), 'attackingUids=', JSON.stringify([...attackingUids]));
  if(gsapFlip && skipFlip){
    if(prevRects && prevRects.size && !reducedMotion()) glideBoardCardsBatch(rowIds, prevRects);
  } else if(gsapFlip){
    const flipTargets = [...document.querySelectorAll(FLIP_SEL)].filter(el => prevUidSet.has(el.getAttribute('data-uid')));
    flipTargetCount = flipTargets.length;
    const flipTargetUids = flipTargets.map(el=>el.getAttribute('data-uid'));
    flipTargets.forEach(el=> flippingEls.set(el.getAttribute('data-uid'), el));
    if(window.__DEBUG_RENDER__) flipTargets.forEach(el=>{ const r = el.getBoundingClientRect(); console.log('[DIAG live-rect at Flip.from call]', el.getAttribute('data-uid'), 'x=',r.x.toFixed(1),'y=',r.y.toFixed(1)); });
    if(window.__DEBUG_RENDER__) console.log('[Flip.from start]', 't=',performance.now().toFixed(1), 'dur=',dur.toFixed(3), 'targets=', flipTargetUids);
    window.__flipDbgCounter = (window.__flipDbgCounter||0) + 1;
    const __dbgId = window.__flipDbgCounter;
    const flipTimeline = Flip.from(flipState, {
      targets: flipTargets,
      duration: sharedDuration,
      ease: sharpBoard() ? 'power3.out' : 'back.out(1.6)',
      absolute: true,
      nested: true,
      onLeave: elements => gsap.to(elements, {opacity:0, scale:.7, duration:Math.max(.12, dur*0.5), ease:'power1.in'}),
      onComplete: ()=>{
        if(window.__DEBUG_RENDER__) console.log('[Flip.from onComplete]', 't=',performance.now().toFixed(1), 'id=',__dbgId, 'targets=', flipTargetUids);
        releaseNewElRects();
        const idx = inFlightFlipTimelines.indexOf(flipTimeline);
        if(idx!==-1) inFlightFlipTimelines.splice(idx, 1);
        flipTargets.forEach(el=>{ const uid = el.getAttribute('data-uid'); if(flippingEls.get(uid)===el) flippingEls.delete(uid); });
        flipTargets.forEach(el=>{ if(el.isConnected && !gsap.isTweening(el)) gsap.set(el, {clearProps:'transform'}); });
        (opts.collapseLandingUids||[]).forEach(uid=>{
          const el = boardCardEl(uid);
          if(!el) return;
          el.classList.add('collapse-landed');
          const dust = document.createElement('div');
          dust.className = 'fx-burst collapse-dust';
          dust.textContent = '💨';
          el.appendChild(dust);
          setTimeout(()=>{ dust.remove(); el.classList.remove('collapse-landed'); }, 620);
        });
      },
    });
    flipTimeline._dbgId = __dbgId;
    if(window.__DEBUG_RENDER__) console.log('[DIAG created]', 't=',performance.now().toFixed(1), 'id=',__dbgId);
    inFlightFlipTimelines.push(flipTimeline);
    pinNewElRects();
  } else if(hasGsap()){
    const fresh = repaintBoardRects && performance.now() - (repaintBoardRects.at || 0) < 600;
    const fromRects = new Map(fresh ? repaintBoardRects : []); if(prevRects) prevRects.forEach((r, u)=> fromRects.set(String(u), r));
    repaintBoardRects = null;
    if(fromRects.size && !reducedMotion()) [rowEnemy, rowMine].forEach(row=>{ if(!row) return;
      row.querySelectorAll('.board-card[data-uid]').forEach(el=>{ const from = fromRects.get(String(el.getAttribute('data-uid'))); if(from) glideBoardCardFrom(el, from); }); });
  } else {
    [rowEnemy, rowMine].forEach(row=>{
      if(!row) return;
      row.querySelectorAll('.board-card[data-uid]').forEach(el=>{
        const prev = prevRects.get(el.getAttribute('data-uid'));
        if(!prev) return;
        const next = el.getBoundingClientRect();
        const dx = prev.left - next.left, dy = prev.top - next.top;
        if(Math.abs(dx)<1 && Math.abs(dy)<1) return;
        el.style.transition = 'none';
        el.style.transform = `translate(${dx}px,${dy}px)`;
        void el.offsetWidth;
        el.classList.add('board-slide');
        el.style.transform = '';
        el.addEventListener('transitionend', function te(){ el.classList.remove('board-slide'); el.style.transition=''; el.removeEventListener('transitionend', te); }, {once:true});
      });
    });
  }
  if(hasGsap()){
    const newEls = newBoardEls;
    if(newEls.length){
      const spawnUids = (opts.attackSpawnLandingUids||[]).map(String);
      const defs = getCardDefs();
      let earthquakeFired = false;
      newEls.forEach(el=>{
        if(earthquakeFired) return;
        const def = defs[el.getAttribute('data-defid')];
        const alreadyReady = !el.querySelector('.waitbadge');
        if(def && alreadyReady && ((def.health||0)>20 || (def.attack||0)>10)){
          earthquakeFired = true;
          playEarthquake();
        }
      });
      newEls.forEach((el, i)=>{
        const uid = el.getAttribute('data-uid');
        enteringUids.add(uid);
        el.classList.add('is-entering');
        let fromVars = {opacity:0, scale:.4, y:-52, rotate:-10};
        let isHandPlay = false, handFlight = null;
        let spawnPeakVars = null, broodHop = null;
        let origin = pendingEntranceOrigins.get(String(uid));
        if(origin && origin.lazyFrom != null){ const o2 = resolveLazyOrigin(origin); if(!o2) pendingEntranceOrigins.delete(String(uid)); origin = o2; }
        if(origin && origin.kind === 'brood'){ const fr = el.getBoundingClientRect(); broodHop = {a: {x: origin.x, y: origin.y}, b: {x: fr.left + fr.width/2, y: fr.top + fr.height/2}, n: origin.n || 0};
          fromVars = {opacity:0, scale:.3, x:0, y:0, rotate:0}; pendingEntranceOrigins.delete(String(uid)); origin = null; }
        let riseUp = false;
        if(origin && origin.kind === 'rise'){ riseUp = true; pendingEntranceOrigins.delete(String(uid)); origin = null; }
        if(origin){
          const fr = el.getBoundingClientRect();
          const bsc = el.offsetWidth > 0 && fr.width > 0 ? fr.width / el.offsetWidth : 1;
          const dx = (origin.x - (fr.left + fr.width/2)) / bsc;
          const dy = (origin.y - (fr.top + fr.height/2)) / bsc;
          if(origin.kind==='hand' && !origin.enemyHand) handFlight = origin;
          if(origin.kind==='hand'){
            isHandPlay = true;
            fromVars = {opacity:1, scale: origin.w && fr.width ? Math.max(.4, Math.min(1.2, origin.w / fr.width)) : .58, x:dx, y: (origin.rotate!=null || origin.fromTile) ? dy : Math.min(dy, -46), rotate: origin.rotate!=null ? origin.rotate : (Math.random()*22-11)};
            if(origin.enemyHand) fromVars.opacity = 0;
          } else {
            fromVars = {opacity:0, scale:.16, x:dx, y:dy, rotate:origin.rotate!=null?origin.rotate:-4};
            const jumpRotate = origin.rotate!=null ? origin.rotate : -4;
            spawnPeakVars = {opacity:1, scale:.85, x:dx*0.42, y:Math.min(dy, 0)*0.42 - 34, rotate:jumpRotate*0.35};
          }
          pendingEntranceOrigins.delete(String(uid));
        }
        const sharp = sharpBoard();
        const goTo = isHandPlay && playGoTo();
        const flightOk = !goTo && !!(handFlight && handFlightProxy(el, uid, handFlight));
        const entranceTl = gsap.timeline({
          delay: (isHandPlay && !(origin && origin.enemyHand)) ? 0 : i*(sharp ? 0.03 : 0.05),
          onComplete: ()=>{
            enteringUids.delete(uid);
            el.classList.remove('is-entering');
            if(enteringTimelines.get(uid)===entranceTl) enteringTimelines.delete(uid);
            if(spawnUids.includes(String(uid))) playBeeSpawnLanding(uid);
            else if(!flightOk && !goTo){ playLandingImpact(uid); if(isHandPlay) playHandSummonGlow(uid); }
            if(!flightOk) settleRestPose(el);
          },
        });
        entranceTl._byFlight = flightOk;
        if(riseUp){
          const calm = reducedMotion() || !fxAtLeast('low');
          if(calm) entranceTl.fromTo(el, {opacity:0, x:0, y:0, rotate:0, scale:1}, {opacity:1, duration:.2, ease:'none'});
          else{ const D = Math.max(.3, dur*0.8);
            entranceTl.set(el, {opacity:1, scale:1, rotate:0, x:0}, 0).call(()=> riseUpFx(el), null, 0)
              .fromTo(el, {y:34, clipPath:'inset(100% -45% -12% -45%)'}, {y:0, clipPath:'inset(-14% -45% -12% -45%)', duration:D, ease:'power2.out', clearProps:'clipPath'}, 0)
              .to(el, {scale:1.04, duration:.07, ease:'power1.out'}).to(el, {scale:1, duration:.16, ease:'back.out(3)'}); }
        } else if(flightOk){
          entranceTl.set(el, {opacity:1, x:0, y:0, rotate:0, scale:1}, 0).to({}, {duration: handFlightSec(!!handFlight.leader) + .25});
        } else if(goTo){
          entranceTl.to({}, {duration: .05});
        } else if(broodHop){
          const calm = reducedMotion() || !fxAtLeast('low');
          const landMs = calm ? 0 : ui14BroodEggHop(broodHop.a, broodHop.b, broodHop.n * 90);
          entranceTl.set(el, calm ? {opacity:0, scale:1, x:0, y:0, rotate:0} : fromVars, 0)
            .to(el, {opacity:1, scale:1.12, duration:.16, ease:'power2.out'}, landMs / 1000)
            .to(el, {scale:1, duration:.22, ease:'back.out(3)'});
          el.dataset.ui14Brood = '1';
        } else if(spawnPeakVars){
          const totalDur = Math.max(.2, dur*0.85);
          entranceTl
            .fromTo(el, fromVars, Object.assign({}, spawnPeakVars, {duration: totalDur*0.42, ease:'power2.out'}))
            .to(el, {opacity:1, scale:sharp ? 1.03 : 1.08, x:0, y:0, rotate:0, duration: totalDur*0.58, ease: sharp ? 'power3.in' : 'power1.in'})
            .to(el, {scale:1, duration:Math.max(.08, dur*(sharp ? 0.25 : 0.4)), ease: sharp ? 'power3.out' : 'back.out(3)'}, '>-0.02');
        } else if(isHandPlay){
          const handDur = Math.max(0.12, dur*0.62) * ((typeof fxLevel === 'function' && fxLevel() === 'low') ? 0.6 : 1);
          const enemyFade = !!(origin && origin.enemyHand);
          entranceTl
            .fromTo(el, fromVars, Object.assign({scale:sharp ? 1.04 : 1.08, x:0, y:0, rotate:0, duration:Math.max(.12, handDur*0.82), ease: sharp ? 'power4.in' : 'power2.in'}, enemyFade ? {} : {opacity:1}))
            .to(el, {scale:1, duration:Math.max(.07, handDur*(sharp ? 0.3 : 0.5)), ease: sharp ? 'power3.out' : 'back.out(4)'}, '>-0.02');
          if(enemyFade) entranceTl.to(el, {opacity:1, duration:Math.max(.08, handDur*0.4), ease:'power1.out'}, 0);
        } else {
          entranceTl
            .fromTo(el, fromVars, {opacity:1, scale:sharp ? 1.03 : 1.08, x:0, y:0, rotate:0, duration:Math.max(.14, dur*0.85), ease: sharp ? 'power3.in' : 'power2.in'})
            .to(el, {scale:1, duration:Math.max(.08, dur*(sharp ? 0.25 : 0.4)), ease: sharp ? 'power3.out' : 'back.out(3)'}, '>-0.02');
        }
        enteringTimelines.set(uid, entranceTl);
        entranceBorn.set(uid, {tl: entranceTl, at: performance.now(), el});
        if(origin){
          if(reducedMotion()) entranceTl.clear().fromTo(el, {opacity:0, x:0, y:0, rotate:0, scale:1}, {opacity:1, duration:.15, ease:'none'});
          { entranceTl.pause(); const b0 = entranceBorn.get(uid); if(b0) b0.at = performance.now() + 1500;
            armOnFrames(()=>{ if(enteringTimelines.get(uid) !== entranceTl) return; try{ entranceTl.play(0); }catch(e){} const b = entranceBorn.get(uid); if(b && b.tl === entranceTl) b.at = performance.now(); }); }
        }
      });
      if(!gsapFlip || skipFlip){
        gsap.delayedCall(dur, releaseNewElRects);
      }
    }
  } else {
    const defsForEq = getCardDefs();
    let earthquakeFiredFallback = false;
    [rowEnemy, rowMine].forEach(row=>{
      if(!row) return;
      row.querySelectorAll('.board-card[data-uid]').forEach(el=>{
        if(!newBoardEls.includes(el)) return;
        const def = defsForEq[el.getAttribute('data-defid')];
        const alreadyReady = !el.querySelector('.waitbadge');
        if(def && alreadyReady && !earthquakeFiredFallback && ((def.health||0)>20 || (def.attack||0)>10)){
          earthquakeFiredFallback = true;
          playEarthquake();
        }
      });
    });
  }
  const hadNewEntrants = newBoardEls.length>0;
  fitBattlefieldZoom();
  try{ fxHook('boardRendered', matchState); }catch(e){}
  try{ if(window.FX && FX.V && FX.V.hasteSync && fxLevel() !== 'none') FX.V.hasteSync(fxEnv()); }catch(e){}
  try{ ui14EyeFade(); setTimeout(ui14EyeFade, 120); setTimeout(ui14EyeFade, 900); }catch(e){}
  try{ syncTideScene(matchState); }catch(e){}
  try{ syncUnitLightPools(); }catch(e){}
  try{ evoSyncTargets(); }catch(e){}
  try{ fogSyncLayer(m); }catch(e){}
  return { hadNewEntrants };
}
function ui2SetRowSpan(m, rowsList, rowEls){
  const n = ui2UnitSpan(rowsList); if(m) m._ui2Span = n;
  (rowEls || []).forEach(el=>{ if(!el) return; const all = el.children.length, f = bfCapped(m) ? bfFramedCols(all) : all, cap = f < all, on = all > n; if(on || cap) el.style.setProperty('--row-n', String(cap ? Math.min(n, bfFramedCols(n + 2)) : n));   else el.style.removeProperty('--row-n'); el.classList.toggle('ui2-span', on); el.classList.toggle('zoom-cap', cap); });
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
function bountyHoldingNow(){
  const m = matchState; if(!m || m.over || m.resolving) return false;
  return m.selectedUid!=null || !!(bwPressedCard && bwPressedCard.isConnected) || !!document.querySelector('#handStrip .card-tile.dragging, #leaderWidget.dragging, .hand-drag-ghost');
}
function eng19HandHeld(m, uid){ return !!(m && m.resolving && m._eng19HandHold && m._eng19HandHold.has(uid)); }
function pitchYieldOf(defId){
  const d = getCardDefs()[defId];
  if(d && d.pitchYield && PITCH_RESOURCE_META[d.pitchYield.resource]){
    return {resource:d.pitchYield.resource, amount:Math.max(0, Number(d.pitchYield.amount)||0)};
  }
  return {resource:'lumber', amount:1};
}
function eng23BrambleActsHTML(m){
  try{ if(!eng23ActsOn(m)) return ''; const pid = viewerHandPid(m), pl = m.players[pid]; if(!pl || !(pl.feed || pl.aimedBolt > 0)) return '';
    const mine = activePlayerId(m) === pid && !m.resolving, out = [];
    if(pl.feed){ const can = mine && m.engine.eng23CanFeed(pl);
      out.push(`<button type="button" class="btn small eng23-act eng23-feed" data-eng23-feed="1"${can ? '' : ' disabled'} title="${escapeAttr(TX('ui.eng23-feed-tip', {n: pl.feed.repair, a: pl.feed.attack, left: pl.feed.left}))}">🍖 ${escapeHtml(TX('ui.eng23-feed-name'))} <small>${pl.feed.left}/${pl.feed.feeds}</small></button>`); }
    if(pl.aimedBolt > 0){ const can = mine && m.engine.eng23CanAim(pl);
      out.push(`<button type="button" class="btn small eng23-act eng23-bolt" data-eng23-bolt="1"${can ? '' : ' disabled'} title="${escapeAttr(TX('ui.eng23-bolt-tip', {n: pl.aimedBolt}))}">🎯 ${escapeHtml(TX('ui.eng23-bolt-name'))} <small>${pl.aimedBoltUsed ? '0/1' : '1/1'}</small></button>`); }
    return out.length ? `<span class="eng23-acts" style="display:inline-flex;gap:4px;margin-left:6px;align-items:center">${out.join('')}</span>` : '';
  }catch(e){ return ''; } }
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
function isMagicDef(d){ return !!(d && ((d.effects && d.effects.magic) || d.dmgType === 'magic')); }
function pl2StatSnap(rows){
  const out = new Map();
  try{ rows.forEach(row=>{ if(!row) return; row.querySelectorAll('.board-card[data-uid]').forEach(el=>{ const a = el.querySelector('.stats .atk'), h = el.querySelector('.stats .hp');
    out.set(el.getAttribute('data-uid'), {atk: pl2StatNum(a), hp: pl2StatNum(h)}); }); }); }catch(e){}
  return out;
}
function deckShuffleVfx(decks, o){
  o = o || {}; let played = false;
  decks.forEach((deck, n)=>{
    if(!deck || !hasGsap()) return;
    const N = o.quiet ? 4 : 6, cards = Array.from({length:N}, (_, i)=>{ const h = document.createElement('div'); h.className = 'shuffle-half'; h.setAttribute('aria-hidden','true'); h.style.zIndex = String(2 + i); deck.appendChild(h); return h; });
    const w = deck.getBoundingClientRect().width || 80, out = o.quiet ? Math.min(22, w * 0.3) : Math.min(34, w * 0.42), fan = o.quiet ? 2 : 4;
    const side = i=> (i % 2 === 0 ? -1 : 1);
    const tl = gsap.timeline({delay:n*0.12, onComplete:()=> cards.forEach(h=> h.remove())});
    tl.to(cards, {x:(i)=> side(i) * (out + Math.floor(i/2) * 2), y:(i)=> -Math.floor(i/2) * 2, rotation:(i)=> side(i) * (fan + Math.floor(i/2)), duration:.26, ease:'power2.out'});
    tl.to(cards, {x:0, y:0, rotation:0, duration:.16, ease:'power2.in', stagger:{each:.07, from:'end'}}, '+=.05');
    tl.to(deck, {y:-2, duration:.07, yoyo:true, repeat:1, ease:'power1.out', clearProps:'y'});
    if(!played){ played = true; try{ SoundKit.riffle(); if(!o.quiet) setTimeout(()=>{ try{ SoundKit.riffle(); }catch(e){} }, 300); }catch(e){} }
  });
}
function ui14SyncFumes(m){
  const bf = document.getElementById('battlefieldEl'); if(!bf) return;
  let g = bf.querySelector(':scope > .ui14-fumes');
  if(!m || !ui14FumesOn(m) || !fxAtLeast('low')){ if(g) g.remove(); return; }
  if(!g){ g = document.createElement('div'); g.className = 'ui14-fumes'; g.setAttribute('aria-hidden', 'true'); g.innerHTML = '<i></i><i></i><i></i>'; bf.prepend(g);
    if(m._ui14FumesIn && !m.resolving){ g.classList.add('no-tr', 'is-in'); requestAnimationFrame(()=> g.classList.remove('no-tr')); return; } }
  const want = !m.resolving;
  if(want && !g.classList.contains('is-in')){ void g.offsetWidth; requestAnimationFrame(()=> g.classList.add('is-in')); }
  else if(!want) g.classList.remove('is-in');
  m._ui14FumesIn = want;
}
function fieldEffectOf(m){
  if(!m || m.mode==='tutorial' || !m.engine || !m.engine.getField) return null;
  if(!m._fieldInit){
    m._fieldInit = true;
    const mapId = m.conquestNode && m.conquestNode.mapId;
    const kind = mapId && typeof ShaderM !== 'undefined' && ShaderM.MAP_KIND ? ShaderM.MAP_KIND[mapId] : null;
    let off = false; try{ const nd = m.conquestNode && findConquestNode(mapId, m.conquestNode.nodeId).node; off = !!(nd && nd.rules && nd.rules.field === 'none'); }catch(e){}
    if(kind === 5 && !off && !m.engine.getField()) m.engine.setField('frozen', null, 'map');
  }
  const f = m.engine.getField(); if(f && SIGN_FIELDS[f.id]) m._vr2Field = f.id;   return f ? f.id : null;
}
function tidePillHTML(m){
  const t = m && m.engine && m.engine.getTide && m.mode !== 'tutorial' && m.mode !== 'liveRanked' && m.engine.getTide();
  if(!t || !matchHasTide(m)) return '';
  const high = t==='high', flow = t==='flow', name = high ? _t('High Tide') : flow ? _t('Flood') : _t('Ebb');
  const te = tideEvadeLive(m);
  return bfPillHTML('tide-' + t + (te ? ' tide-evade' : ''), high ? '<span class="sym-stack">🌊<i>🌊</i></span>' : flow ? '🌊' : '', name, high ? '' : name, pillTipHTML(name, te ? [TIDE_PILL_TIP, TIDE_EVADE_TIP] : [TIDE_PILL_TIP]), 'Tide: ' + (high ? 'High Tide' : flow ? 'Flood' : 'Ebb') + (te ? '. ' + TIDE_EVADE_TIP : ''), 'bf:tide', 'tide');
}
function matchFieldCondRows(m, fr){
  let rows = fieldConditionRows(fr || {}, fr && fr.fieldKinds ? matchFieldKindDefs(m) : null);
  if(m && m.arenaRuleset && !m.conquestNode && !m.raidFieldRules) rows = rows.concat(arenaExtraRows(m.arenaRuleset));
  if(matchFieldUnrevealed(m)) rows = rows.filter(r=> r.key !== 'misty');
  rows = rows.filter(r=> !SIGN_FIELDS[r.key]);
  rows.forEach(r=>{ if(r.key === 'misty' && mistHidesMoon(m)){ r.text = MISTY_TEXT + ' ' + MISTY_MOON_TEXT; r.short = MISTY_SHORT + ', no moon'; } });
  rows.forEach(r=>{ if(r.selfish) boonRowWithCount(r, boonCountOfMatch(m)); });
  return rows;
}
function tideRiseTilt(){ return Math.round((Math.random()*2 - 1)*TIDE_RISE_TILT_MAX*10)/10; }
function guidedStepsFor(m){ const st = Math.min(2, (m && m.tutorialStage) || 1); return GUIDED_STEPS.filter(g=> (g.stage||1) === st); }
function cos2MapFights(n, kinds){
  const id = mapIdAt(n), p = loadConquestProgress();
  return CONQUEST_MAPS.filter(m=> m.id === id || m.parent === id).reduce((t, m)=> t + m.nodes.filter(x=> x.kind !== 'tutorial' && (!kinds || kinds.includes(baseKind(x.kind || 'skirmish'))) && p.completed.includes(conquestNodeId(m.id, x.key))).length, 0);
}
function expProgPeek(){ if(typeof BramblewoodExProgress === 'undefined') return null; let raw = null; try{ raw = localStorage.getItem(BramblewoodExProgress.KEY); }catch(e){} return BramblewoodExProgress.parse(raw); }
function isEggRewardCard(d){ return !!(d && d.hatchInto && (/^egg-/.test(d.id || '') || (d.source && d.source.egg))); }
function res3MapBannerHTML(mapId, opened){
  const map = CONQUEST_MAPS.find(x=> x.id === mapId); if(!map) return '';
  const n = (map.nodes || []).filter(x=> x.kind !== 'tutorial' && x.kind !== 'raidboss' && !x.hidden).length, num = (()=>{ try{ return mapNumberOf(mapId); }catch(e){ return null; } })();
  return `<div class="res3-map-banner map-theme-${escapeAttr(mapId)}${MAP_ART_IDS.has(mapId) ? ' has-art' : ''}" tabindex="0" data-tip="${escapeAttr(TX('results.new-conquest-region', {blurb: map.blurb || ''}))}"><span class="res3-mb-kicker">${escapeHtml(TX('results.res3-new-map'))}${num != null ? ` · ${escapeHtml(TX('results.res3-map-n', {n: num}))}` : ''}</span><b class="res3-mb-name">${map.icon ? `<span aria-hidden="true">${map.icon}</span> ` : ''}${escapeHtml(map.name)}</b><span class="res3-mb-fights">${escapeHtml(TX('results.res3-map-fights', {n: Math.max(n, opened || 0)}))}</span></div>`;
}
function allyPlayFx(uid, opts){
  opts = opts || {}; if(uid == null || typeof document === 'undefined') return;
  try{ window.__bwAllyPlays = (window.__bwAllyPlays || 0) + 1; window.__bwAllyPlayLast = {uid, mode: opts.mode || 'raid', row: opts.row || 0, name: opts.name || '', at: Date.now()}; }catch(e){}
  const lvl = (typeof fxLevel === 'function') ? fxLevel() : 'high'; if(lvl === 'none') return;
  const t0 = Date.now();
  const go = ()=>{
    const el = boardCardEl(uid);
    if(!el){ if(Date.now() - t0 < 3000) return requestAnimationFrame(go); return; }
    if(reducedMotion() || lvl === 'low' || !hasGsap()){
      const t = el.querySelector('.card-tile') || el; t.style.transition = 'opacity .22s ease-out'; t.style.opacity = '0';
      requestAnimationFrame(()=> requestAnimationFrame(()=>{ t.style.opacity = ''; setTimeout(()=>{ t.style.transition = ''; }, 260); })); return; }
    let from = opts.from;
    if(!from){ const row = el.closest('.reserve-row') || el.closest('.board-row'), lab = row && row.querySelector('.reserve-label'), rr = (lab || row || el).getBoundingClientRect(), er = el.getBoundingClientRect();
      from = {x: (lab ? rr.left + rr.width / 2 : rr.left) - er.width * 0.25, y: (row ? row.getBoundingClientRect().bottom : er.bottom) + er.height * 0.55}; }
    const tile = el.querySelector('.card-tile'), w = tile ? tile.getBoundingClientRect().width * 0.6 : 0;
    el.style.visibility = 'hidden';
    handFlightsLive.add(String(uid));
    try{ allyHandFan(from, w || 40); }catch(e){}
    setTimeout(()=>{ handFlightsLive.delete(String(uid)); const c = boardCardEl(uid) || el;
      if(!handFlightProxy(c, uid, {x: from.x, y: from.y - 18, kind:'hand', w: w || null, rotate: -8, fadeIn: 0.45, ally: true, flip: true, trail: true, dust: true})) c.style.visibility = ''; }, ALLY_PLAY_RISE_MS);
  };
  requestAnimationFrame(go);
}
function denyShake(el){
  if(!el) return;
  el.classList.remove('deny-shake'); void el.offsetWidth;
  el.classList.add('deny-shake');
  setTimeout(()=> el.classList.remove('deny-shake'), 420);
  SoundKit.deny();
}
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
function ui53PlatesOn(){ if(!UI53_Q) UI53_Q = setTimeout(()=>{ UI53_Q = 0; const row = document.getElementById('battlefieldInner'); if(!row || row === UI53_ROW) return; UI53_ROW = row;
  if(!UI53_MO) UI53_MO = new MutationObserver(l=>{ for(const r of l) ui53Plate(r.target); }); UI53_MO.disconnect(); UI53_MO.observe(row, {subtree: true, attributes: true, attributeFilter: ['style']}); row.querySelectorAll('.has-guard .card-tile').forEach(ui53Plate); }, 0); }
function fx9ZzzSync(tile, on){
  if(!tile) return; const z = tile.querySelector(':scope > .fx9-zzz:not(.is-waking)');
  if(on){ if(!z) tile.insertAdjacentHTML('beforeend', FX9_ZZZ_HTML); return; }
  if(z){ z.classList.add('is-waking'); setTimeout(()=> z.remove(), 500); }
}
function reducedMotion(){ return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
function dnFloat(el, dmg, o){
  if(!el) return; o = o || {};
  const p = dmgFloatParts(dmg, o.type, !!o.crit, o.mods, !!o.blocked, o.glyph);
  const cls = ((o.cls != null && !(p.cls === 'blocked' || /\bcrit\b/.test(p.cls)) ? o.cls : p.cls) + (o.addCls ? ' ' + o.addCls : '')).trim();
  const onCard = !!(el.closest && el.closest('.board-card, .card-tile, .fx-float-host'));
  floatText(el, p.text, cls, {post: p.post, postKey: p.mod, fit: o.fit != null ? !!o.fit : onCard, noIcon: true, critEl: p.critEl, heavy: !cls && (dmg||0) >= 8, slam: o.slam});
  if(!o.silent) dnMarkSound(el, dnMarkSoundKey(o.mods, !!o.blocked, dmg));
}
function signLeaderFx(el, ev){ if(!el) return; Object.keys(SIGN_FIELDS).forEach(k=> el.classList.toggle('sg-' + k, !!ev.on && k === ev.field)); el.classList.toggle('is-signed', !!ev.on);
  if(reducedMotion() || !fxAtLeast('low')) return; try{ if(window.FX && FX.V && FX.V.signLeader) FX.V.signLeader(el, {field: ev.field, on: ev.on, level: fxAtLeast('med') ? 'high' : 'low'}); }catch(e){} }
function triggerFiredVfx(ev){
  if(window.FX && FX.V && FX.V.owns && FX.V.owns(ev)) return;
  try{ if(!(SoundKit.hookFallback && SoundKit.hookFallback(ev.hook))) SoundKit.trigger && SoundKit.trigger(); }catch(e){}
  const el = boardCardEl(ev.uid); if(!el || !el.isConnected) return;
  const all = [...el.querySelectorAll('.ab-trig')]; if(!all.length) return;
  const mine = all.filter(b=> b.dataset.hook === ev.hook), list = mine.length ? mine : all;
  list.forEach(b=>{ b.classList.remove('is-firing'); void b.offsetWidth; b.classList.add('is-firing'); setTimeout(()=> b.classList.remove('is-firing'), 900); });
}
function fix3WrapSproutPop(){ try{ const C = window.FX && FX.C; if(!C || !C.sproutPop || C._fix3Sprout) return !!(C && C._fix3Sprout); const o = C.sproutPop;
  C.sproutPop = function(el, opts){ const p = el && el.isConnected ? fix3StandIn(el) : null; return o.call(this, p || el, opts); }; C._fix3Sprout = true; return true; }catch(e){ return false; } }
function eqSlotMarks(pid, sl, c){
  const m = matchState; if(!m || !m.engine || !m.engine.floorAt) return '';
  const defs = getCardDefs(), pl = m.players[pid]; let out = '';
  const f = m.engine.floorAt(pid, sl);
  if(f && !(f.once && (f.kind === 'trap' || f.kind === 'scorch')) && !(f.hidden && tiles1Hidden(f.by))) out += zoneGroundHTML(f.kind) + zoneTileHTML(f) + cd1TileHTML(f.kind);
  const lone = m.engine.loneEquipAt ? m.engine.loneEquipAt(pl, sl) : null;
  if(lone){ const d = defs[lone.defId] || {}, mx = eq2DurMax(lone.defId), du = lone.dur != null ? lone.dur : mx; out += `<span class="eq-lone" title="${escapeAttr(TX('ui.eq-lone-tip', {name: d.name || lone.defId}) + ' ' + TX('ui.eq2-dur', {n: du, max: mx}))}">${d.icon || '⚒️'}${eq2PipsHTML(du, mx)}</span>`; }
  if(c) out += eq2MarksHTML(pid, c);
  out += `<span class="eq-hz-drop" data-hzcell="${pid}:${sl}" aria-hidden="true"></span>`;
  return out;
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
    case 'spawn': if(ev.kind === 'lupus'){ const u = ev.placements && ev.placements[0] && ev.placements[0].uid; w2Later(120, ()=>{ const el = boardCardEl(u); SoundKit.at(el, ()=>{ if(!barkCall(getCardDefs()['lone-grey-wolf'])) snd('moonHowl'); }); if(el && fx()) F.lupusTurn(el); }); }
      if(ev.kind === 'crystal'){ const u = ev.placements && ev.placements[0] && ev.placements[0].uid; w2Later(380, ()=>{ const el = boardCardEl(u); if(el && fx()) F.crystalForm(el); }); }
      if(ev.kind === 'relic'){ const u = ev.placements && ev.placements[0] && ev.placements[0].uid; w2Later(380, ()=>{ const el = boardCardEl(u); if(el) fl(el, '🏺', 'quick'); }); } break;
    case 'evaded': if(ev.reason === 'invisible'){ const el = boardCardEl(ev.targetUid); fl(el, '🫥 Unseen', 'quick'); } break;
    case 'statusEnd': if(['invisible', 'invincible', 'bound', 'asleep'].includes(ev.status)){ const rc = rcOf(ev.uid); if(rc){ rc[ev.status] = 0; } refresh(ev.uid);
        if(ev.status === 'invisible' && ev.attacked){ const el = boardCardEl(ev.uid); if(el && fx()) F.unveil(el); } } break;
    case 'hit': { const rc = rcOf(ev.targetUid); if(rc && rc.invincible > 0 && !(ev.dmg > 0)){ const el = boardCardEl(ev.targetUid); fl(el, '🌟 Invincible', 'quick'); if(el && fx()) F.invincibleBlock(el); } break; }
  }
}
function en3PatchGuardPull(){ try{ if(!(window.FX && FX.A && FX.A.guardPull) || FX.A.__en3) return; FX.A.__en3 = true;
  FX.A.guardPull = function(att, guard){ if(!guard || !hasGsap() || reducedMotion()) return Promise.resolve();
    const b = en2Ctr(guard), a = att ? en2Ctr(att) : {x:b.x, y:b.y - 140}, fy = b.y + (a.y < b.y ? -1 : 1) * b.h * .42, sh = en2Layer('🛡️', 'en3-guard-shield');
    gsap.set(sh, {x:b.x - b.w*.9, y:fy, xPercent:-50, yPercent:-50, opacity:0, rotation:-30});
    gsap.timeline({onComplete:()=> sh.remove()}).to(sh, {x:b.x, opacity:1, rotation:0, duration:.22, ease:'back.out(1.8)'}).add(()=> en2Ring(b.x, fy, 64)).to(sh, {opacity:0, y:'+=6', duration:.3, delay:.35});
    return new Promise(r=> setTimeout(r, 900)); }; }catch(e){} }
function vfx7Speed(){ return Math.max(1, (matchState && matchState.speedMult) || 1); }
function res3ForgeLockedTabHTML(k){ const m = FORGE_MODES[k] || {}; return `<button type="button" role="tab" class="chip forge-mode res3-forge-locked" aria-disabled="true" aria-selected="false" aria-label="${escapeAttr(TX('ui.res3-forge-locked'))}" title="${escapeAttr(TX('ui.res3-forge-locked'))}">${m.icon || ''} <b aria-hidden="true">?</b> <span aria-hidden="true">🔒</span></button>`; }
function homeNextFight(){
  try{
    const p = loadConquestProgress();
    if(loadTutorialDone() && !loadTutorial2Done() && !p.completed.some(id=> !/^mtut:/.test(id))){ const t = findConquestNode('mtut', 'tutorial2'); if(t) return {map: CONQUEST_MAPS.find(m=> m.id === 'mtut'), node: t.node, stops: [t.node], done: 0}; }
    for(const map of mainConquestMaps()){ if(!isMapUnlocked(map, p)) continue;
      const vis = map.nodes.map((n, k)=> ({n, k})).filter(x=> x.n.kind !== 'tutorial' && isNodeVisible(map, x.n, x.k, p));
      const at = vis.findIndex(x=> !p.completed.includes(conquestNodeId(map.id, x.n.key)));
      if(at >= 0){ const all = map.nodes.filter(n=> n.kind !== 'tutorial'), from = all.indexOf(vis[at].n);
        return {map, node: vis[at].n, stops: all.slice(from, from + 4).map(n=> vis.some(x=> x.n === n) ? n : {hidden: true}), done: at}; } }
  }catch(e){}
  return null;
}
function villageNight(){ return currentTimeOfDay() === 'night' || loadAtmosphere() === 'moonlit'; }
function villageLevel(){
  const av = document.getElementById('nav3Avatar'); if(!av || !villageOn()) return; const L = playerLevelInfo(), was = villageLevel.was; villageLevel.was = L;
  if(!av.querySelector('.vl-ring')) av.insertAdjacentHTML('beforeend', '<svg class="vl-ring" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="20"/><circle cx="22" cy="22" r="20" pathLength="100"/></svg><b class="vl-lvl" aria-hidden="true"></b>');
  const ring = av.querySelector('.vl-ring').lastChild, tag = av.querySelector('.vl-lvl'), at = x=> Math.max(0, Math.min(100, Math.round(100 * x.into / x.need))), dash = p=> p + ' 100', put = ()=>{ ring.style.strokeDasharray = dash(at(L)); tag.textContent = L.level; };
  av.title = `${TX('ui.home-profile')} · ${_t('Level {n}', {n: L.level})} · ${L.into}/${L.need} XP`; if(!av.querySelector('.vl-lan')) av.setAttribute('aria-label', av.title);
  if(!was || !(L.level > was.level || (L.level === was.level && L.into > was.into)) || reducedMotion() || !fxAtLeast('low') || !ring.animate){ put(); return; }
  const run = (a, b, then)=>{ ring.style.strokeDasharray = dash(b); const an = ring.animate([{strokeDasharray: dash(a)}, {strokeDasharray: dash(b)}], {duration: 650, delay: 250, fill: 'backwards', easing: 'ease-out'}); if(then) an.onfinish = then; };
  if(L.level > was.level){ tag.textContent = was.level; run(at(was), 100, ()=>{ if(villageLevel.was !== L) return; put(); run(0, at(L)); tag.animate([{transform: 'translateX(-50%) scale(1.5)'}, {transform: 'translateX(-50%)'}], {duration: 300}); }); } else{ tag.textContent = L.level; run(at(was), at(L)); }
}
function homeSceneHTML(){
  return `<div class="home-scene" aria-hidden="true">
    <div class="hs-layer hs-back" data-depth="0.015"></div>
    ${HOME_OTTER_ART ? `<img class="hs-layer hs-otter" data-depth="0.05" src="${HOME_OTTER_ART}" alt="">` : ''}
    ${HOME_BIRD_ART ? `<img class="hs-layer hs-bird" data-depth="0.08" src="${HOME_BIRD_ART}" alt="">` : ''}
    <div class="hs-shade"></div><div class="hs-spot"></div>
  </div>`;
}
function loadItems(){
  let o = null; try{ o = JSON.parse(localStorage.getItem(ITEMS_KEY)||'null'); }catch(e){}
  if(!o || typeof o !== 'object') o = {counts:{}, day:null};
  o.counts = o.counts || {};
  if(featureUnlockedSafe('fieldkit') && o.day == null){ Object.entries(ITEM_REFILL).forEach(([id, n])=>{ o.counts[id] = Math.min(ITEM_CAP, (o.counts[id]||0) + 2*n); }); o.day = 'starter'; saveItems(o); }
  return o;
}
function addRenameTickets(n){ const v = Math.max(0, Math.min(RENAME_TICKET_CAP, renameTickets() + n)); try{ localStorage.setItem(RENAME_TICKET_KEY, String(v)); }catch(e){} return v; }
function raidTicketItems(){ try{ return Math.max(0, Math.floor(Number(localStorage.getItem(RAID_TICKET_ITEM_KEY)) || 0)); }catch(e){ return 0; } }
function grantRaidTicketItems(n, rank){
  if(!(n > 0)) return 0; addRaidTicketItems(n);
  setTimeout(()=>{ try{ showToast(rank ? TX('toast.raid-ticket-granted', {raidRank: rank}) : TX('toast.raid-ticket-found'), 'ok'); }catch(e){} }, 1400);
  return n;
}
function loadInvSeen(){ try{ const o = JSON.parse(localStorage.getItem(INV_SEEN_KEY) || '{}'); return (o && typeof o === 'object') ? o : {}; }catch(e){ return {}; } }
function backBtnHTML(id, label){ return `<button type="button" class="pb-back" id="${id}" title="${escapeAttr(label)}" aria-label="${escapeAttr(label)}">${PB_BACK_SVG}</button>`; }
function nav4Of(tab){
  if(tab === 'play') return ['arena', 'practice', 'autobattle', 'sandbox'].includes(playSubTab) ? 'arena' : ['raid', 'dungeons'].includes(playSubTab) ? 'dungeons' : playSubTab === 'expedition' ? 'expedition'   : 'map';
  if(tab === 'codex') return codexSubTab === 'forge' ? 'camp' : 'codex';
  if(tab === 'trail') return 'map';
  if(['deck', 'nest', 'stomp', 'inventory', 'paths', 'promotion'].includes(tab)) return 'camp';
  if(['shop', 'market'].includes(tab)) return 'shops';
  if(['profile', 'achievements', 'friends', 'ranking', 'guild'].includes(tab)) return 'profile';
  return tab;
}
function handCentre(again){
  const root = document.documentElement, g = handBox(); handBoxC = null; if(!g) return;
  const same = el=>{ if(!el || !el.getClientRects().length) return null; const q = el.getBoundingClientRect(); return q.top < g.strip.b && q.bottom > g.strip.t ? q : null; };
  const pass = same(document.getElementById('n3fPass')), limit = pass && pass.left > g.bfC ? pass.left - 6 : root.clientWidth - 4;
  let left = 4; document.querySelectorAll('.bottom-play-row > :is(.match-castle-tile, #deckWidgetBottom, .graveyard-pile)').forEach(el=>{ const q = same(el); if(q && q.right < g.bfC) left = Math.max(left, q.right + 6); });
  const own = document.querySelectorAll('#handStrip > .card-tile'), need = own.length ? own.length * (own[0].offsetWidth + 6) + (g.r - g.l - g.cardsW) : 0,
    room = Math.max(2 * Math.min(g.bfC - left, limit - g.bfC), Math.min(limit - left, need)) - (g.r - g.l - g.cardsW) - 2, rv = Math.floor(Math.max(120, innerWidth < 900 ? Math.min(room, g.strip.r - g.strip.l - g.pad) : room)) + 'px';
  if(handVarSet('--hand-room', rv) && !again) return handCentre(true);
  const dx = Math.round(Math.max(left - g.l, Math.min(limit - g.r, g.bfC - (g.l + g.r) / 2))) + 'px';
  handVarSet('--hand-dx', dx);
}
function nav2Sync(){ requestAnimationFrame(()=>{ document.querySelectorAll(NAV2_SUBNAVS).forEach(syncSubtabsFade);
  const t = document.getElementById('pbTitle'), v = document.getElementById('view-' + currentTab); nav3Sync(); if(!t) return;
  t.textContent = nav4Title(currentTab); }); }
function grantEggCardFor(kind){ const id = 'egg-' + (EGG_KINDS[kind] ? kind : 'woodland'); try{ if(!getCardDefs()[id] || myUnlockedCardIds.has(id)) return false; unlockCardForPlayer(id, 'nest'); try{ showToast(TX('toast.new-card-it-cracks-open-on', {v1: getCardDefs()[id].name, v2: eggKindLabel(getCardDefs()[id])}), 'ok'); }catch(e){} return true; }catch(e){ return false; } }
function holoClass(d){
  const i = RARITY_TIER_BANDS.indexOf((d && d.rarity) || 'common');
  return 'is-holo ' + (i >= 11 ? 'holo-cosmos holo-starlight' : (i >= 4 && i <= 6) ? 'holo-pearl' : 'holo-rainbow');
}
function packRarityShares(pack, defs){
  const no = packNumberOf(pack), cs = packCommonShare(no); if(cs == null) return null;
  defs = defs || getCardDefs();
  const have = {}; packCardPool(defs, pack.pool||1).forEach(id=> have[packRarityClass(defs[id].rarity)] = true);
  const rw = pack.rarityWeights || {}, off = k=> rw[k] !== undefined && rw[k] !== '' && +rw[k] === 0;
  const upper = Object.keys(PACK_UPPER_SHARE).filter(k=> have[k] && !off(k) && !(no <= 3 && roadRarityStep(k) >= roadRarityStep('legendary')));
  const out = {}, upTot = upper.reduce((t, k)=> t + PACK_UPPER_SHARE[k], 0);
  const common = have.common && !off('common') ? (upTot > 0 ? cs : 100) : 0;
  if(common) out.common = common;
  upper.forEach(k=> out[k] = (100 - common) * PACK_UPPER_SHARE[k] / upTot);
  return Object.keys(out).length ? out : null;
}
function loadFactionPacks(){ const out = {}; try{ const o = JSON.parse(localStorage.getItem(FACTION_PACKS_KEY) || '{}'); Object.keys(FACTION_PACKS).forEach(k=> out[k] = Math.max(0, (o[k]|0))); }catch(e){ Object.keys(FACTION_PACKS).forEach(k=> out[k] = 0); } return out; }
function openStashedPacks(){
  const names = [], defs = getCardDefs(); let n = 0;
  const fpInv = loadFactionPacks();
  if(!stashedPacks()) return 0;
  Object.keys(fpInv).forEach(id=>{ let k = fpInv[id]|0; while(k > 0){ const c = creditFactionPack(id); if(!c) break; k--; n++; c.o.results.forEach(r=> names.push(r.id)); } fpInv[id] = k; });
  saveFactionPacks(fpInv);
  const frInv = loadFreePacks();
  Object.keys(frInv).forEach(id=>{ let k = frInv[id]|0; while(k > 0){ const c = creditFreePack(id); if(!c) break; k--; n++; c.o.results.forEach(r=> names.push(r.id)); } frInv[id] = Math.max(0, k); });
  saveFreePacks(frInv);
  if(n){ const list = [...new Set(names)].map(id=> (defs[id]||{}).name).filter(Boolean), shown = list.slice(0, 6).join(', ') + (list.length > 6 ? ` and ${list.length - 6} more` : '');
    showToast(TX('toast.pack-you-had-waiting-opened', {n, s: n===1?'':'s', plural_were: n===1?'was':'were', shown}), 'ok'); }
  return n;
}
function grantTrackCards(why, extraPool){
  const out = [];
  [extraPool || factionTrackPool(), baseTrackPool()].forEach(pool=>{ const id = trackPick(pool); if(!id) return; const before = copiesOwned(id); unlockCardForPlayer(id, why || 'progressTrack'); if(copiesOwned(id) > before) out.push(id); });
  return out;
}
function grantFactionRewardCards(n){ const out = []; for(let i = 0; i < (n|0); i++){ const id = factionReward(); if(id) out.push(id); } return out; }
function faction2OwnDraw(st, rnd, taken){ return faction2Draw(st, [].concat(...faction2OwnSides().map(faction2SideIds)), rnd, null, null, taken); }
function loadFreePacks(){ try{ const o = JSON.parse(localStorage.getItem(FREE_PACKS_KEY)||'{}'); return (o && typeof o === 'object') ? o : {}; }catch(e){ return {}; } }
function creditFreePack(id){
  const pack = getShopPacks().find(p=> p.id === id); if(!pack || !packCardPool().length) return null;
  const o = purchasePackOnce(pack, true); if(!o) return null;
  saveCurrencies(); if(o.leveledId) saveCardLevels();
  try{ bumpQuestCounter('packsOpened', 1); }catch(e){}
  return {pack, o};
}
function holdPackForArmoury(ref){ try{ const a = JSON.parse(localStorage.getItem(HELD_PACKS_KEY) || '[]'); a.push(ref); localStorage.setItem(HELD_PACKS_KEY, JSON.stringify(a)); }catch(e){} }
function grantEndPack(id){ const pack = endPackOf(id); if(!pack) return null;
  const o = purchasePackOnce(pack, true, {newFirst: REWARD_NEW_FIRST, gated: true}); if(!o) return null;
  saveCurrencies(); if(o.leveledId) saveCardLevels(); try{ bumpQuestCounter('packsOpened', 1); }catch(e){}
  queuePackReveal(pack, o); return o; }
function netErrorHTML(what, retryName, retryFn){
  if(!netErrorHTML.retry){
    netErrorHTML.retry = {};
    document.addEventListener('click', e=>{
      const b = e.target && e.target.closest ? e.target.closest('[data-net-retry]') : null; if(!b) return;
      const fn = netErrorHTML.retry[b.getAttribute('data-net-retry')]; if(!fn) return;
      b.disabled = true; b.textContent = TX('net.retrying');
      try{ fn(); }catch(err){ console.warn('retry', err); }
    });
  }
  if(retryName && retryFn) netErrorHTML.retry[retryName] = retryFn;
  return `<div class="empty-hint net-error" role="alert"><div>⚠️ ${escapeHtml(what)}</div>${retryName ? `<button type="button" class="btn small" data-net-retry="${escapeAttr(retryName)}" style="margin-top:8px">${escapeHtml(TX('net.retry'))}</button>` : ''}</div>`;
}
function collScore(ids, s){
  let gems = 0; try{ Object.values(myCardSockets || {}).forEach(o=> Object.values(o || {}).forEach(k=> String(k).split('+').forEach(g=>{ if(g) gems += /2$/.test(g) ? 7 : 5; }))); }catch(e){}
  let keeps = 0; try{ keeps = BramblewoodPuzzle.parse(localStorage.getItem(BramblewoodPuzzle.KEY)).kept.length; }catch(e){}
  return ids.reduce((t, id)=> t + cardPoints(id), 0) + gems + s.on.length * 2 + keeps * 5;
}
function res3CheckLevelTrack(){
  try{
    const L = playerLevelInfo().level; let st = res3LevelTrackState();
    if(!st){ st = {granted: L}; res3SaveLevelTrack(st); return; }
    if(L <= st.granted) return;
    const from = st.granted + 1; st.granted = L; res3SaveLevelTrack(st);
    let quiet = false; try{ quiet = dopa2On('levelGift') && dopaQ.length < 6; }catch(e){}
    const got = []; for(let n = from; n <= L; n++) res3LevelRewardsAt(n).forEach(k=>{ let ids; try{ ids = res3GrantLevelReward(k, n, quiet); }catch(e){} got.push({k, n, ids}); });
    try{ if(quiet) dopa2LevelGot(from, L, got); }catch(e){}
  }catch(e){}
}
function res4TrailPayChallenges(st, q){
  q = q || loadQuestState();
  (st.ch || []).forEach(id=>{ const c = TRAIL_CHALLENGES.find(x=> x.id === id); if(!c || st.chPaid.includes(id) || res4TrailChallengeProgress(c, q) < c.goal) return;
    st.chPaid.push(id); res4TrailEarn(st, TRAIL_CH_POINTS, 'ui.res4-why-ch', {name: res4TrailChallengeLabel(c)}); });
}
function res4TrailClaimable(st){ st = st || res4TrailState(); const reached = res4TrailTier(st.pts); let n = 0; for(let t = 1; t <= reached; t++) if(!st.claimed.includes(t)) n++; return n + Math.max(0, res4TrailChestsReached(st.pts) - (st.chests || 0)); }
function applyPendingMapReset(){
  let job = null; try{ job = JSON.parse(localStorage.getItem(PENDING_MAP_RESET_KEY) || 'null'); localStorage.removeItem(PENDING_MAP_RESET_KEY); }catch(e){}
  if(!job) return;
  try{
    saveTutorialDone(); saveTutorial2Done(); if(job.fac) localStorage.setItem('bramblewood_arena_faction', job.fac);
    try{ localStorage.setItem(NAME_CHOSEN_KEY, '1'); }catch(e){}
    if(job.n >= 2){ try{ localStorage.setItem(PITCH_OPEN_KEY, '1'); }catch(e){} }
    const maps = mainConquestMaps().filter((m, i)=> i < job.n), p = loadConquestProgress();
    CONQUEST_MAPS.forEach(m=> m.nodes.filter(nd=> nd.kind === 'tutorial').forEach(nd=>{ const id = conquestNodeId(m.id, nd.key); if(!p.completed.includes(id)) p.completed.push(id); }));
    let cards = 0;
    maps.forEach(m=> m.nodes.filter(nd=> nd.kind !== 'tutorial').forEach(nd=>{ const id = conquestNodeId(m.id, nd.key); if(!p.completed.includes(id)) p.completed.push(id); p.ranks[id] = 'S';
      nodeFirstClearCardIds(m.id, nd.key).forEach(cid=>{ try{ if(unlockCardForPlayer(cid, 'reward') !== false) cards++; }catch(e){} }); markCardRewardsClaimed(id); }));
    saveConquestProgress(p);
    const revealed = maps.map(m=> m.id); try{ localStorage.setItem(MAP_REVEALED_KEY, JSON.stringify(revealed)); }catch(e){}
    FEATURE_SPOTS.forEach(sp=>{ if(sp.mapNumber != null && sp.mapNumber < job.n) unlockFeature(sp.key); });
    const target = mainConquestMaps()[job.n]; if(target){ conquestSelectedMap = target.id; playSubTab = 'conquest'; }
    setTimeout(()=>{ try{ switchTab('play'); showToast(TX('toast.set-to-the-start-of-map', {n: job.n, length: maps.length, s: maps.length===1?'':'s', cards, s2: cards===1?'':'s'}), 'ok'); }catch(e){} }, 300);
  }catch(e){ console.error('[Bramblewood] reset to map failed', e); }
}
function net1OnlineFromSeen(profiles, now){
  const cut = now - UI17_ONLINE_MIN * 60000, out = new Set();
  (profiles || []).forEach(p=>{ const t = p && p.last_seen_at ? Date.parse(p.last_seen_at) : 0; if(t && t >= cut) out.add(p.id); });
  return out;
}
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
function mountSceneShader(host, opts){
  if(!host || !shadersEnabled() || host.querySelector(':scope > .bw-shader')) return null;
  const img = splashArtURL(); if(!img || img.indexOf('__SPLASH') >= 0) return null;
  return ShaderM.mount(host, Object.assign({preset:'scene', image: img, prepend: true, depth: null}, opts||{}));
}
function matchIsRainy(m){
  if(!m) return false;
  if(m.testKit) return !!m.rainy;
  const mapId = m.conquestNode && m.conquestNode.mapId;
  try{ const f = m.engine && m.engine.getField && m.engine.getField(); if(f && (f.id || f) === 'rain') return true; }catch(e){}
  if(!mapId) return false;
  const round = m.round || 1;
  if(m._rainRound !== round){
    if(m.rainSeed == null) m.rainSeed = currentMatchSeed != null ? currentMatchSeed : hashStr('rain:' + mapId + ':' + (m.conquestNode.key || ''));
    m._rainRound = round; m.rainy = rainAtRound(m.rainSeed, mapId, currentSeason(), round);
  }
  return !!m.rainy;
}
function voiceLinesMode(){ let v = null; try{ v = localStorage.getItem(VOICE_LINES_KEY); }catch(e){} return (v === 'on' || v === 'leaders' || v === 'off') ? v : 'leaders'; }
async function rankFlush(kind){
  if(!rankOnline()) return; const s0 = rankLoad(), o = s0.open[kind];
  if(!s0.wait[kind] && o && o.out != null && !rankStarts[o.ref]){ s0.wait[kind] = {ref: o.ref, outcome: o.out}; delete s0.open[kind]; rankSave(s0); }
  const w = s0.wait[kind]; if(!w) return; const d = await rankCall('rank_report', {p_kind: kind, p_ref: w.ref, p_outcome: w.outcome}); if(d.err) return;
  const s = rankLoad(); if(rankWaitDone(kind, s, w.ref)){ rankTake(kind, s, d); rankSave(s); }
}
function renderVillage(){ return ensureGroup("village").then(()=> renderVillage.apply(this, arguments)); }