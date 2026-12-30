
function icoParts(s){ s = String(s || ''); if(!ICO_SEG || s.length < 2) return [s]; const g = [...ICO_SEG.segment(s)].map(x=> x.segment);
  return g.length > 1 && g.every(x=> /\p{Extended_Pictographic}/u.test(x)) ? g : [s]; }
function transformCondName(k, tf){ return TRANSFORM_UNIT_COND_KEYS.includes(k) ? TX('ui.tfc-' + k, {n: Math.max(1, Math.round(Number(tf && tf.rounds) || 2))}) : (BLOOM_COND_NAMES[k] || k); }
function transformGainOfApp(tf){ const g = tf && tf.gain; return (g && typeof g === 'object' && Object.keys(g).length) ? g : ((tf && TRANSFORM_GAIN_APP[tf.name]) || {}); }
function transformWhenText(tf){ const w = transformCondsOf(tf).map(k=> transformCondName(k, tf)); return w.join(tf && tf.mode === 'or' ? ' or ' : ' & ') || '?'; }
function phaseVals(v){ return Array.isArray(v) ? [Number(v[0])||0, Number(v[1])||0] : [v===true ? 1 : (Number(v)||0), 0]; }
function eng23CrepGet(e){ if(!e || e.crepuscularGrant) return undefined;
  const two = v=> Array.isArray(v) ? [Number(v[0])||0, Number(v[1])||0] : (v && typeof v === 'object') ? [Number(v.attack)||0, Number(v.health)||0] : [0, 0];
  if(e.crepuscularDay != null || e.crepuscularNight != null) return two(e.crepuscularDay).concat(two(e.crepuscularNight));
  if(e.crepuscular === true && !e.crepuscularHp) return [1, 0, 0, 1];
  if(e.crepuscular || e.crepuscularHp){ const a = e.crepuscular === true ? 1 : (Number(e.crepuscular)||0), h = Number(e.crepuscularHp)||0; return [a, h, a, h]; }
  return undefined; }
function giHunterText(v, e){ const h = giHunterParts(v, e); return GI_HUNTER_TX[h.vs](h.n); }
function triggerName(t){ const d = TRIGGER_DEFS.find(x=> x.key === (t && t.on)); if(!d) return '';
  if(t.on === 'onCharge') return `${d.label} ${Math.max(1, Math.floor(Number(t.n) || 1))}`;
  if(t.on === 'perTurn' && t.every > 1) return TX('ui.trg-every-n', {n: t.every});
  if(t.on === 'onBramble' && t.whose === 'own') return TX('ui.trg-bramble-own');
  if(t.on === 'onLow' && t.at && Number(t.at) !== 50) return TX('ui.trg-low-at', {n: t.at});
  if(t.on === 'onAfflict' && t.status) return TX('ui.trg-afflict-of', {status: trigStatusName(t.status)});
  return t.filterArchetype ? `${d.label} (${t.filterArchetype} only)` : d.label; }
function whoOfAction(t){ return t.who || ({buff:'self', shield:'self', grantFastForward:'self', exile:'self', harden:'ally', embolden:'ally', grant:'ally'})[t.do] || 'enemy'; }
function sk1Patch(list, key, patch){ const p = list.find(x=> x.key === key); if(p) Object.assign(p, patch); else if(patch && typeof patch.label === 'string') list.push(Object.assign({key}, patch)); else console.warn('sk1Patch: no skill ' + key); }
function thrNApp(k, e){ const v = e && e[k]; return (v === true || v == null || !(Number(v) > 0)) ? THR_APP[k].n : Math.round(Number(v)); }
function thrGrantApp(k, e){ const g = e && e[k + 'Grant']; return g && typeof g === 'object' && Object.keys(g).length ? g : {attack: 2, health: 2}; }
function eqHardyOf(d){ const e = (d && d.equip) || {}, v = e.hardy != null ? e.hardy : e.lives; return v != null && Number(v) > 0 ? Math.max(1, Math.min(9, Math.round(Number(v)))) : 1; }
function eng25TideN(e){ const v = e && e.tide; return (v === true || !v) ? 1 : Math.max(1, Math.floor(Number(v)) || 1); }
function maxCopiesForRarity(rarity){ const k = rarity||'common'; if(RARITY_MAX_COPIES[k] != null) return RARITY_MAX_COPIES[k]; const d = typeof RARITY_DEFS !== 'undefined' && RARITY_DEFS.find(x=> x.key === k); return (d && d.as && RARITY_MAX_COPIES[d.as]) || RARITY_MAX_COPIES.common; }
function archetypesOf(d){
  if(Array.isArray(d.archetypes) && d.archetypes.length) return d.archetypes;
  if(d.archetype) return [d.archetype];
  return ['Misc'];
}
function cardBackClass(d, who){ let p3 = ''; try{ p3 = p3BackCls(who === 'rival' ? p3Rival() : who === 1 || who === 2 ? p3LookOf(who) : COS.myLook()); }catch(e){} return 'bw-back bk-' + (CARD_BACKINGS[d] ? d : cardBackingKind(d)) + p3; }
function cardFrameArch(d, kind){
  if(!d || (kind !== 'unit' && kind !== 'structure') || d.cardType === 'materia' || d.cardType === 'equipment') return null;
  let key = null; try{ key = cardArchetypeKey(d); }catch(e){}
  return key && CARD_ARCH_FRAMES[key] ? key : null;
}
function cardFrameClasses(d, opts){ const kind = cardFrameKind(d, opts), ar = cardFrameArch(d, kind);
  return 'fr-' + kind + (kind === 'unit' && d && d.cardType === 'equipment' ? ' fr-equip' : '') + (ar ? ' ar-' + ar : ''); }
function pounceMode(v){ v = Array.isArray(v) ? (v[0] === 'n' ? v[1] : v[0]) : v; return v === 'attack' || v === 'health' ? v : null; }
function stunRounds(v){ const n = v === true ? 1 : Number(v) || 0; return n > 5 ? 1 : Math.max(1, Math.round(n)); }
function ui27Ungated(k){ return ui27UngatedSkills().has(k) || ui27OwnedWithSkill(k); }
function skillRevealState(){ try{ const s = JSON.parse(localStorage.getItem(SKILL_REVEAL_KEY) || '{}') || {}; return {maxMap: Number.isFinite(Number(s.maxMap)) && s.maxMap != null ? Number(s.maxMap) : -1, keys: Array.isArray(s.keys) ? s.keys.slice() : [], fresh: Array.isArray(s.fresh) ? s.fresh.slice() : []}; }catch(e){ return {maxMap:-1, keys:[], fresh:[]}; } }
function skillMetNow(){ try{ const q = seenCardIds().size + ':' + coachSeen.size + ':' + Object.keys(myCardCopies || {}).length + ':' + Object.keys(liveCards || {}).length, now = Date.now();
  if(skillMetMemo && skillMetMemo.q === q && (skillMetMemo.sync || now - skillMetMemo.at < 400 || (now - skillMetMemo.at < 20000 && document.documentElement.classList.contains('po2-open')))) return skillMetMemo.set;   const set = skillBookSeen(), memo = skillMetMemo = {q, at: now, set, sync: true}; queueMicrotask(()=>{ memo.sync = false; }); return set; }catch(e){ return null; } }
function bt3Unpremiered(d){ const m = typeof matchState !== 'undefined' ? matchState : null;
  if(!d._foe || !m || !m.conquestNode || (typeof adminModeEnabled !== 'undefined' && adminModeEnabled)) return [];
  const n = mapNumberOf(m.conquestNode.mapId); return n == null ? [] : Object.keys(d.effects).filter(k=> skillValOn(d.effects[k]) && premiereMapOf(k) > n); }
function revealAfterMet(ra){ if(!ra) return true; if(typeof adminModeEnabled !== 'undefined' && adminModeEnabled) return true;
  try{
    if(ra.map && !(typeof conquestMapCleared === 'function' && conquestMapCleared(ra.map))) return false;
    if(ra.mapNum != null){ const n = Number(ra.mapNum); if(!(loadConquestProgress().completed||[]).some(id=>{ const mid = String(id).split(':')[0]; const em = typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS.find(x=> x.id === mid) : null; if(em && em.endless && !em.sub) return false;   const k = mapNumberOf(mid); return k != null && k >= n; })) return false; }
  }catch(e){ return false; }
  return true; }
function cardRevealAfter(d){ if(!d) return null; if(d.revealAfter) return d.revealAfter;
  try{ const b = typeof CARD_DEFS_BASELINE !== 'undefined' && CARD_DEFS_BASELINE[d.derivedFrom || d.id]; return (b && b.revealAfter) || null; }catch(e){ return null; } }
function skillOrderRank(k){ k = String(k == null ? '' : k); const b = k.replace(/(Grant|Hp)$/, ''), r = SKILL_ORDER_RANK[k] != null ? SKILL_ORDER_RANK[k] : SKILL_ORDER_RANK[b]; return r != null ? r : 2; }
function currentCardDataHash(){
  if(!IntegrityM) return '';
  const key = JSON.stringify(liveCards) + '|' + Object.keys(liveDeletes).sort().join(',');
  if(_cardHashMemo.key !== key && key === '{}|' && _baselineHash){ _cardHashMemo = {key, hash: _baselineHash}; }
  if(_cardHashMemo.key !== key){ _cardHashMemo = {key, hash: IntegrityM.cardDataHash(effectiveCardDefsForHash())}; }
  return _cardHashMemo.hash;
}
function baselineCardHash(){ if(_baselineHash === null) _baselineHash = IntegrityM ? IntegrityM.cardDataHash(CARD_DEFS_BASELINE) : ''; return _baselineHash; }
function cheat2AdminOn(){ try{ return typeof adminModeEnabled !== 'undefined' && !!adminModeEnabled && typeof adminAllowed === 'function' && !!adminAllowed(); }catch(e){ return false; } }
function cheat2Clock(serverMs){
  const st = cheat2State(), now = Date.now(), out = [];
  if(st.clock && now < st.clock - CHEAT2_BACK_MS) out.push(['clock-back', {min: Math.round((st.clock - now) / 60e3)}]);
  if(serverMs && isFinite(serverMs) && Math.abs(now - serverMs) > CHEAT2_SKEW_MS) out.push(['time-skew', {min: Math.round((now - serverMs) / 60e3)}]);
  st.clock = out.some(x=> x[0] === 'clock-back') ? now : Math.max(st.clock, now); cheat2Put(st);
  out.forEach(([k, d])=> cheat2Flag(k, d));
  if(st.flags.some(f=> f.at > st.sent)) cheat2SoonReport();
  return out.map(x=> x[0]);
}
function bwLoop(fn, ms, gate, idleMs){
  let id = 0, mode = 0, dead = false, last = 0;
  const ok = ()=>{ try{ return !gate || !!gate(); }catch(e){ return true; } };
  const run = ()=>{ try{ fn(); }catch(e){} };
  const set = m=>{ if(m === mode) return; if(id) clearInterval(id); id = 0; if(mode === 2) BW_SLEEP.delete(L); mode = m;
    if(m === 1) id = setInterval(()=>{ if(!ok()) set(2); else run(); }, ms);
    else if(m === 2){ last = Date.now(); BW_SLEEP.add(L); if(!bwSleepId) bwSleepId = setInterval(()=>{ if(!BW_SLEEP.size){ clearInterval(bwSleepId); bwSleepId = 0; return; } const t = Date.now(); Array.from(BW_SLEEP).forEach(x=> x.look(t)); }, 2000); }
    if(!BW_SLEEP.size && bwSleepId){ clearInterval(bwSleepId); bwSleepId = 0; } };
  const L = {wake(wasHidden){ if(dead) return; if(document.hidden) return set(0); const g = ok(); set(g ? 1 : 2); if(g && wasHidden) run(); },
    look(t){ if(mode !== 2 || t - last < (idleMs || 2000) - 50) return; last = t; if(ok()){ set(1); run(); } },
    stop(){ dead = true; set(0); } };
  BW_LOOPS.push(L); L.wake(false); return L;
}
function bwLoopWake(wasHidden){ BW_LOOPS.forEach(L=> L.wake(wasHidden)); }
function cardDataIntact(){ return !BUILD_CARD_HASH || BUILD_CARD_HASH.startsWith('__') || !baselineCardHash() || baselineCardHash() === BUILD_CARD_HASH; }
function ui23SnapCollection(m){ if(!m || m._ui23Seen) return; m._ui23Seen = new Set(seenCardIds()); m._ui23Owned = new Set([...(myUnlockedCardIds || [])].concat(Object.keys(myCardCopies || {}).filter(id=> (myCardCopies[id] || []).length))); }
function isEasterEgg(d){ return !!(d && (d.easterEgg || EASTER_EGG_IDS.includes(d.derivedFrom || d.id) || (d.source && d.source.kind === 'easteregg'))); }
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
function packTierOfMapNumber(n){ if(n == null || !(n >= 0)) return null; const p = PACK_SCHEDULE.find(x=> n >= x.from && n <= x.to); return p ? p.pack : PACK_SCHEDULE[PACK_SCHEDULE.length - 1].pack; }
function packListSkipped(m){ return !m || m.id === 'mtut' || !!m.endless || !!m.tower || !!m.reserved; }
function packIndex(){
  if(packIdxCache) return packIdxCache;
  try{ return packIndexBuild(); }catch(e){ return {first: {}, extra: {}}; }
}
function packIndexBuild(){
  const first = {}, extra = {}, all = typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : [], byId = {}; all.forEach(m=> byId[m.id] = m);
  const tops = new Set(Object.keys(((typeof MAP_POOLS_BASE !== 'undefined' && MAP_POOLS_BASE) || {}).maps || {}).concat(Object.keys((typeof mapPoolEdits !== 'undefined' && mapPoolEdits) || {})));
  const note = (id, loc)=>{ const m = byId[loc]; if(packListSkipped(m)) return; const n = mapUnlockNumberOf(loc); if(n == null) return; if(!first[id] || n < first[id].n) first[id] = {n, loc}; };
  tops.forEach(top=>{ if(packListSkipped(byId[top])) return; const e = mpEntry(top);
    e.cards.forEach(id=> note(id, top)); e.special.forEach(id=> note(id, top)); Object.keys(e.submaps).forEach(s=> e.submaps[s].forEach(id=> note(id, s))); });
  const tiers = new Set([1, 2, 3, 4].concat(Object.keys(PACK_EXTRAS_BASE || {}).map(Number).filter(n=> n >= 1 && n <= 10)));
  try{ if(typeof getShopPacks === 'function') getShopPacks().forEach(p=>{ const n = +p.pool || 1; if(n >= 1 && n <= 10) tiers.add(n); }); }catch(e){}
  [...tiers].sort((a, b)=> a - b).forEach(t=> packExtrasList(t).forEach(id=>{ if(!extra[id]) extra[id] = t; }));
  return (packIdxCache = {first, extra});
}
function rw3IsReward(d){ return !!d && !!rw3State && rw3Keys().length > 0 && !!rw3MapOf(d.derivedFrom || d.id); }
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
function hslToRgb(h, s, l){ s /= 100; l /= 100; const k = n=> (n + h/30) % 12, a = s * Math.min(l, 1 - l), f = n=> l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return [255*f(0), 255*f(8), 255*f(4)]; }
function mapLayoutFileOf(mapId){ return ((MAP_LAYOUTS_BASE || {}).maps || {})[mapId] || null; }
function battleMusicVolume(){ return musicLevel(BATTLE_MUSIC_KEY, 0.6); }
function pl2ResultsPhase(){ try{ const m = typeof matchState !== 'undefined' ? matchState : null, tab = typeof currentTab !== 'undefined' ? currentTab : null;
  const w = document.getElementById('appWrap'); return !!(m && m.over && tab === 'play' && w && w.classList.contains('in-match') && m.mode !== 'sandbox' && !m.testKit); }catch(e){ return false; } }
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
function bwAudioWake(){ try{ if(document.hidden || SoundKit.getMasterVolume() <= 0) return; const c = SoundKit.audioContext();
  if(c && c.state !== 'running' && c.state !== 'closed') c.resume().then(()=> bwLoopWake(false), ()=>{}); }catch(e){} }
function eng27FortOf(side){ const m = matchState; if(!m || (side !== 'A' && side !== 'B')) return null; if(m.eng27Fort && m.eng27Fort[side] !== undefined) return m.eng27Fort[side]; const pl = m.players && m.players[side === 'A' ? 1 : 2]; return (pl && pl.eng27Fort) || null; }
function uiSticky(page){ const o = uiStickyAll()[page]; return o && typeof o === 'object' ? uiStickyNoText(o) : {}; }
function syncTextFilterPage(){
  let k = '';
  try{ k = currentTab + ':' + (currentTab === 'codex' ? codexSubTab : currentTab === 'play' ? playSubTab : ''); }catch(e){ return; }
  if(textFilterPage !== null && k !== textFilterPage) resetTextFilters(document, {silent:true});
  if(k !== textFilterPage){ if(neKeepFiltersOnce) neKeepFiltersOnce = false; else resetPageFilters(); }
  textFilterPage = k;
}
function fxLevelShown(){ try{ if(matchState && matchState.finishing) return 'none'; }catch(e){}   const v = fxLevelSetting(); return (fxStyle() === 'minimal' && FX_ORDER.indexOf(v) > 1) ? 'low' : v; }
function fxStyle(){
  if(fxStyleCache) return fxStyleCache;
  let v = null; try{ v = localStorage.getItem(FX_STYLE_KEY); }catch(e){}
  return (fxStyleCache = FX_STYLES.includes(v) ? v : 'classic');
}
function skillDefOf(key){ return SKILL_DEFS.find(x=> x.key === key) || PASSIVE_DEFS.find(x=> x.key === key) || null; }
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
function equipTimeBadgeHTML(d){ if(!d || d.cardType !== 'equipment') return '';
  const n = equipTimeOf(d), tip = TX('ui.c3-equip-time', {n}) + (d.equip && d.equip.tamperProof ? ' · ' + TX('ui.c3-tamper') : ''), spin = (()=>{ try{ return reducedMotion(); }catch(e){ return true; } })() ? '' : 'animation:c3EqSpin 6s linear infinite;';
  return `<span class="c3-eq-time" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}" role="img" style="position:absolute; z-index:5; top:3px; right:3px; display:flex; align-items:center; gap:1px; padding:1px 4px; border-radius:9px; background:#1d1a14d9; color:#ffe7a8; font:700 clamp(8px, 9cqw, 12px)/1.2 system-ui, sans-serif; box-shadow:0 0 0 1px #c9a24a;"><span style="display:inline-block; ${spin}">⚔️</span>${n}${d.equip && d.equip.tamperProof ? '🔒' : ''}</span>`; }
function ui3TintHTML(d){
  const t = ui3TintKeys(d); if(!t.length) return '';
  return `<i class="ui3-tint" aria-hidden="true" data-tint="${t.map(x=> x[0]).join(' ')}" style="${t.map((x, i)=> `--t${i + 1}:${x[1]}`).join(';')}"></i>`;
}
function nmRefit(){ document.querySelectorAll('.nm[data-est]').forEach(el=>{ const t = document.createElement('div'); t.innerHTML = nmHTML(el.dataset.est); const f = t.firstChild, s = el.querySelector('.nmt');
  if(f.dataset.est !== undefined) return;
  ['--nm-lw', '--nm-w'].forEach(k=> el.style.setProperty(k, f.style.getPropertyValue(k)));
  ['nm-long', 'nm-xlong'].forEach(c=> el.classList.toggle(c, f.classList.contains(c)));
  const sc = f.firstChild.style.getPropertyValue('--nm-s'); if(s){ if(sc) s.style.setProperty('--nm-s', sc); else s.style.removeProperty('--nm-s'); }
  delete el.dataset.est; }); }
function nmPartsEm(parts){ let em = 0; for(const p of (parts || [])){ const m = /data-n="(\d+)"/.exec(p); em += m ? (+m[1] > 4 ? 2.1 : .9 * (+m[1]) + .35) : 1.3 * [...String(p).replace(/<[^>]*>/g, '')].length; } return Math.round((em * 1.04 + .2 * Math.max(0, (parts || []).length - 1)) * 100) / 100; }
function amendCls(now, own){ now = Number(now)||0; own = Number(own)||0; return now > own ? 'amend-up' : now < own ? 'amend-down' : ''; }
function amendNum(now, own){ const c = amendCls(now, own); return c ? `<span class="${c}">${now}</span>` : String(now); }
function shieldRunHTML(now, own, magic){
  if(!(now > 0) && !(own > 0)) return '';
  const c = amendCls(now, own), num = now !== 1;
  const label = magic ? `${TX('ui.skn-magic-armor')} ${now}: ${TX('ui.eng9-magic-armor', {n: now})}` : `${skillDefOf('armor').label} ${now}: ${TX('ui.eng9-armor', {n: now})}`;
  return `<span class="ar-run${magic ? ' ar-magic' : ''}${num ? ' is-num' : ''}" data-n="${now}" title="${escapeAttr(label)}" aria-label="${escapeAttr(label)}" role="img">${shieldSVG(c, num ? false : magic)}${num ? `<b class="ar-n">${now}</b>` : ''}</span>`;
}
function castleArmorNow(side){ const m = matchState, pl = m && m.players && m.players[side === 'A' ? 1 : side === 'B' ? 2 : 0]; if(!pl) return 0; return Math.max(0, (pl.hqArmor||0) - ((pl.eng27Fort||{}).armor||0) + ((eng27FortOf(side)||{}).armor||0)); }
function pitchYieldBadgeHTML(d){
  if(!d || !d.id) return '';
  const {resource, amount} = pitchYieldOf(d.id);
  if(resource==='lumber' && amount===1) return '';
  if(resource!=='lumber' && !(amount>0)) return '';
  return `<div class="pitchbadge" title="Gives a bonus discard reward — open the card for details">🏆</div>`;
}
function triggerIsOff(t, live, d){ return !!(live && (live.wait>0 || live.stunned || live.frozen>0 || live.asleep>0) && !t.whileWaiting && !(d && d.effects && d.effects.primed) && !TRIGGER_ALWAYS_ON.has(t.on)); }
function trigLeadIcon(t){ const on = t && t.on; return on === 'perTurn' ? '🕐' : on === 'onSacrifice' ? '🦷' : on === 'onPitch' ? '🃏' : eng28DeathTrig(t) ? '💀' : on === 'onSpawn' ? '⬆️' : on === 'onPlay' ? '🐾'   : '⚡'; }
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
function skillBookSeen(){
  const defs = getCardDefs(), met = new Set();
  const dg = typeof skillDefaultGets === 'object' ? skillDefaultGets : {}, sp = skillBookSeen._sp && skillBookSeen._sp.n === SKILL_DEFS.length ? skillBookSeen._sp : (skillBookSeen._sp = {n: SKILL_DEFS.length, plain: new Set(SKILL_DEFS.filter(p=> !p.get).map(p=> p.key)), plainU: new Set(SKILL_DEFS.filter(p=> p.get && p.get === dg[p.key]).map(p=> p.key)), getters: SKILL_DEFS.filter(p=> p.get && p.get !== dg[p.key])});
  Object.keys(defs).forEach(id=>{ const d = defs[id]; if(!d || d.test || d.token) return; if(!adminModeEnabled && (isCardHiddenForPlayer(d) || !codexRevealedForPlayer(id, d))) return; { const ra = cardRevealAfter(d); if(!adminModeEnabled && ra && !revealAfterMet(ra)) return; }
    const fx = d.effects || {}; Object.keys(fx).forEach(k=>{ if((fx[k] != null && sp.plain.has(k)) || (fx[k] !== undefined && sp.plainU.has(k))) met.add(k); });
    sp.getters.forEach(p=>{ if(met.has(p.key)) return;   try{ if(p.get(fx) !== undefined) met.add(p.key); }catch(e){} }); });
  try{ coachSeen.forEach(k=>{ if(typeof k === 'string' && k.startsWith('skill-')) met.add(k.slice(6)); }); }catch(e){}
  return met;
}
function nodeFirstPackCardIds(mapId, nodeKey){
  let node = null; try{ node = (findConquestNode(mapId, nodeKey) || {}).node; }catch(e){}
  const v = node && node.firstCard != null ? node.firstCard : SKIRMISH_FIRST_PACK_CARDS[mapId + ':' + nodeKey], defs = getCardDefs();
  return [].concat(v || []).filter(id=> defs[id] && !isUnattainable(defs[id]) && !isEquipmentDef(defs[id]) && !isEasterEgg(defs[id]));
}
function levelStatsEditorHTML(){ return ensureGroup("admin").then(()=> levelStatsEditorHTML.apply(this, arguments)); }
function closeCardEditor(){ return ensureGroup("admin").then(()=> closeCardEditor.apply(this, arguments)); }
function renderEditor(){ return ensureGroup("admin").then(()=> renderEditor.apply(this, arguments)); }
function mountEditorSide(){ return ensureGroup("admin").then(()=> mountEditorSide.apply(this, arguments)); }
function renderEditorInner(){ return ensureGroup("admin").then(()=> renderEditorInner.apply(this, arguments)); }
function eng39KindOf(){ return ensureGroup("admin").then(()=> eng39KindOf.apply(this, arguments)); }
function eng39KindSelectHTML(){ return ensureGroup("admin").then(()=> eng39KindSelectHTML.apply(this, arguments)); }
function conquestNodeBeaten(progress, mapId, key){ const id = conquestNodeId(mapId, key); return !!(progress && progress.clearedAt && progress.clearedAt[id] && (progress.completed||[]).includes(id)); }
function nameLongEnough(name){ return Array.from(String(name || '').trim()).length >= NAME_MIN_LEN; }
function cloudAnonRefusedRecently(){ try{ const t = +localStorage.getItem(CLOUD_ANON_REFUSED_KEY); return t > 0 && Date.now() - t < 864e5 && Date.now() >= t; }catch(e){ return false; } }
function net1Stable(v){ return Array.isArray(v) ? '[' + v.map(net1Stable).join(',') + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).sort().map(k=> JSON.stringify(k) + ':' + net1Stable(v[k])).join(',') + '}' : JSON.stringify(v === undefined ? null : v); }
function net1CardSeed(rows){ const m = net1CardSent(); m.clear(); (rows || []).forEach(r=>{ if(r && r.card_id) m.set(r.card_id, net1CardRowKey(r)); }); }
function sync2BaseHold(rows, whole, uid){
  uid = ((rows || []).find(r=> r && r.profile_id) || {}).profile_id || uid; if(!uid) return;
  const k = SYNC2_BASE_KEY + ':' + uid, b = (!whole && sync2BaseRead(uid)) || {};
  (rows || []).forEach(r=>{ if(!r || !r.card_id || !('copies' in r) || (r.profile_id && r.profile_id !== uid)) return;
    const m = {}; (Array.isArray(r.copies) ? r.copies : []).forEach(e=>{ if(e && typeof e.u === 'string') m[e.u] = e.l | 0; }); b[r.card_id] = m; });
  try{ localStorage.setItem(SYNC2_BASE_KEY + ':synced:' + uid, '1'); localStorage.setItem(k, JSON.stringify(b)); }catch(e){ try{ localStorage.removeItem(k); }catch(e2){} }
}
function cloudPushDecks(now){
  if(!sbClient || !isSignedIn()) return;
  if(!cloudSyncSettled()){ deckSyncDirty = true; return; }
  deckSyncDirty = true; setDeckSyncState('syncing');
  if(deckSyncTimer){ clearTimeout(deckSyncTimer); deckSyncTimer = null; }
  if(now) return deckSyncFlush();
  deckSyncTimer = setTimeout(()=>{ deckSyncTimer = null; deckSyncFlush(); }, DECK_SYNC_DEBOUNCE_MS);
}
function deckSyncPull(reason){
  if(!sbClient || !isSignedIn()){ setDeckSyncState('idle'); return Promise.resolve(false); }
  if(deckSyncPulling) return deckSyncPulling;
  setDeckSyncState('syncing');
  deckSyncPulling = (async ()=>{
    try{
      if(deckSyncInFlight) await deckSyncInFlight;
      deckSyncMerging = true;
      const uid = cloudUserId;
      const { data, error } = await sbClient.from('player_decks').select('*').eq('profile_id', uid);
      if(error || !Array.isArray(data) || uid !== cloudUserId){ setDeckSyncState('offline'); deckSyncRetrySoon(); return false; }
      if(data.length){ const r0 = data[0]; if(!('looks' in r0)) cloudDeckCols.looks = false; if(!('deleted_at' in r0)) cloudDeckCols.deleted_at = false; }
      const before = getActiveDeck(), beforeHash = before ? deckContentHash(before) : '';
      const m = deckSyncMerge(myDecks, data, {tombs: deckSyncRead(deckSyncKey(DECK_SYNC_TOMBS_KEY)), seen: deckSyncRead(deckSyncKey(DECK_SYNC_SEEN_KEY))});
      const tombs = deckSyncRead(deckSyncKey(DECK_SYNC_TOMBS_KEY)); m.dropTombs.forEach(id=> delete tombs[id]); deckSyncWrite(deckSyncKey(DECK_SYNC_TOMBS_KEY), tombs);
      deckSyncWrite(deckSyncKey(DECK_SYNC_SEEN_KEY), m.seen);
      if(m.removed.length){ const kept = (()=>{ try{ const a = JSON.parse(localStorage.getItem(DECK_SYNC_REMOVED_KEY) || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } })();
        deckSyncWrite(DECK_SYNC_REMOVED_KEY, kept.concat(m.removed.map(d=> Object.assign({}, d, {removedAt: Date.now()}))).slice(-20)); }
      const changed = deckStable((myDecks || []).map(d=> [d.id, d.updatedAt])) !== deckStable(m.decks.map(d=> [d.id, d.updatedAt]));
      if(changed){
        myDecks = m.decks; deckSyncSeed(myDecks);
        if(!myDecks.find(d=> d.id === mainDeckId)) setMainDeck(myDecks[0].id);
        if(!myDecks.find(d=> d.id === activeDeckId)){ activeDeckId = mainDeckId || myDecks[0].id; saveActiveDeckId(); }
        saveMyDecks(true);
        const now = getActiveDeck();
        if(deckEditingId && !myDecks.find(d=> d.id === deckEditingId)){ deckEditingId = null; deckDraftOn = false; deckDirty = false; }
        if(now && (!before || now.id !== before.id || (deckContentHash(now) !== beforeHash && !deckDirty))){
          const draft = deckDraftOn; deckDraftOn = false;
          try{ switchActiveDeck(now.id); } finally { deckDraftOn = draft; }
        }
        try{ if(!matchState && typeof currentTab !== 'undefined' && currentTab === 'deck' && !deckDirty) renderDeckSection(); }catch(e){}
      }
      m.removed.forEach(d=>{ try{ showToast(TX('toast.sy-deck-deleted-elsewhere', {name: d.name || 'Deck'}), 'info'); }catch(e){} });
      deckSyncMerging = false;
      if(deckSyncDirty || m.deleteRemote.length || deckSyncPending(myDecks, m.seen).length){ deckSyncDirty = true; await deckSyncFlush(); }
      else setDeckSyncState('synced');
      return true;
    }catch(e){ setDeckSyncState('offline'); deckSyncRetrySoon(); return false; }
    finally{ deckSyncMerging = false; }
  })().finally(()=>{ deckSyncPulling = null; if(deckSyncDirty && isSignedIn() && !deckSyncInFlight) deckSyncFlush(); });
  return deckSyncPulling;
}
function fix3SignupPending(uid){ try{ const v = localStorage.getItem(FIX3_SIGNUP_PENDING_KEY); return !!v && !!uid && v === String(uid); }catch(e){ return false; } }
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
function saveRatingLocal(){ try{ localStorage.setItem('bramblewood_arena_rating', String(myRating)); }catch(e){} soonCheckMilestones(); }
function mapEnergyBase(mapIdx){
  mapIdx = Math.max(0, mapIdx - 1);
  if(mapIdx <= 0) return [1, 2];
  if(mapIdx === 1) return [2, 3];
  if(mapIdx === 2) return [4, 4];
  let i = mapIdx - 3, c = 5, run = 2;
  while(i >= run){ i -= run; c++; run++; }
  return [c, c];
}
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
function loadCardLevels(){
  try{ const raw = localStorage.getItem('bramblewood_arena_levels'); if(raw) return JSON.parse(raw)||{}; }catch(e){}
  return {};
}
function loadUnlockedCardIds(){
  try{ const raw = localStorage.getItem('bramblewood_arena_unlocked'); if(raw){ const arr = JSON.parse(raw); if(Array.isArray(arr)) return new Set(arr); } }catch(e){}
  return new Set();
}
function pitchAllowedIn(m){ return !m || m.mode==='sandbox' || m.adminTest || adminModeEnabled || pitchingUnlocked(); }
function loadLockedReceivedCardIds(){
  try{ const raw = localStorage.getItem('bramblewood_arena_locked_received'); if(raw){ const arr = JSON.parse(raw); if(Array.isArray(arr)) return new Set(arr); } }catch(e){}
  return new Set();
}
function copyBaseDef(id){ return (typeof CARD_DEFS_BASELINE !== 'undefined' && CARD_DEFS_BASELINE[id]) || (typeof liveCards !== 'undefined' && liveCards[id]) || null; }
function copyBaseLevelOf(id){ return cardBaseLevel(copyBaseDef(id)); }
function copyFoilRank(c){ let r = 0; try{ r = c && c.foil ? copyRefineRank(c) : 0; }catch(e){ r = c && c.foil ? 1 : 0; } return r + (c && c.shiny ? 0.5 : 0); }
function copyOrder(id){ const a = myCardCopies[id] || []; return a.map((c, i)=> i).sort((x, y)=> copyLevel(id, a[y]) - copyLevel(id, a[x]) || copyFoilRank(a[y]) - copyFoilRank(a[x]) || x - y); }
function copyModelOn(){ try{ return ensureCopyModel(); }catch(e){ return false; } }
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
function adminAllowed(){ if(LAUNCH_BUILD && !isDevHost()) return false; return isDevHost() || (typeof cloudCardAdmin !== 'undefined' && cloudCardAdmin === true); }
function bwAdminWarm(){ if(adminModeEnabled) setTimeout(()=> ensureGroup('admin').catch(()=>{}), 0); }
function migrateRenamedCardIds(){
  Object.entries(CARD_ID_RENAMED).forEach(([from, to])=>{ try{
    if(myCardCopies[from]){ myCardCopies[to] = (myCardCopies[to] || []).concat(myCardCopies[from]); delete myCardCopies[from]; saveCardCopies(); }
    if(myUnlockedCardIds.has(from)){ myUnlockedCardIds.delete(from); myUnlockedCardIds.add(to); saveUnlockedCardIds(true); }
    if(myCardLevels[from] != null){ myCardLevels[to] = Math.max(myCardLevels[to] || 0, myCardLevels[from]); delete myCardLevels[from]; saveCardLevels(true); }
    if(myDeckCounts && myDeckCounts[from]){ myDeckCounts[to] = (myDeckCounts[to] || 0) + myDeckCounts[from]; delete myDeckCounts[from]; try{ localStorage.setItem('bramblewood_arena_deck', JSON.stringify(myDeckCounts)); }catch(e){} }
  }catch(e){} });
}
function castleLevelOf(id){ return Math.max(0, Math.min(CASTLE_LIMIT_MAX, (myCastleLevels && myCastleLevels[id])|0)); }
function castleLeveled(base, L){ return base ? Object.assign({}, base, {health: (base.health||30) + L, level: L}) : base; }
function saveMyDecks(skipCloudPush){ try{ deckSyncTouch(myDecks); }catch(e){}   try{ localStorage.setItem('bramblewood_arena_decks', JSON.stringify(myDecks)); }catch(e){} if(!skipCloudPush) cloudPushDecks(); }
function getActiveDeck(){ return myDecks.find(d=>d.id===activeDeckId) || myDecks[0]; }
function saveCardEnchants(){ try{ localStorage.setItem('bramblewood_enchants_v1', JSON.stringify(myCardEnchants)); }catch(e){} }
function saveCardSockets(){ try{ localStorage.setItem(SOCKETS_KEY, JSON.stringify(myCardSockets)); }catch(e){} }
function loadMyProfile(){
  try{ const raw = localStorage.getItem('bramblewood_arena_profile'); if(raw) return JSON.parse(raw); }catch(e){}
  return null;
}
function attachTieredHoverReveal(el, tier1Fn, tier2Fn){
  if(!el) return;
  const refresh = ()=>{
    if(!__tieredHoverEl){
      __tieredHoverEl = document.createElement('div');
      __tieredHoverEl.className = 'tiered-hover-tip conquest-tooltip';
      document.body.appendChild(__tieredHoverEl);
    }
    __tieredHoverEl.innerHTML = (__tieredHoverShiftHeld ? tier2Fn : tier1Fn)();
    __tieredHoverEl.hidden = false;
    const r = el.getBoundingClientRect();
    __tieredHoverEl.style.left = (r.left + r.width/2) + 'px';
    __tieredHoverEl.style.top = (r.top - 10) + 'px';
    TipWatch.track(__tieredHoverEl, el, hide);
  };
  const hide = ()=>{ __tieredHoverActiveRefresh = null; if(__tieredHoverEl) __tieredHoverEl.hidden = true; };
  el.addEventListener('mouseenter', ()=>{ __tieredHoverActiveRefresh = refresh; refresh(); });
  el.addEventListener('mouseleave', hide);
}
function nav1PlayPage(){ return ['raid','dungeons'].includes(playSubTab) ? 'dr' : playSubTab === 'arena' ? 'arena' : 'conquest'; }
function expeditionLateDraw(){ try{ if(expeditionOpen() && !matchState){ if(currentTab === 'home') renderHome(); else if(currentTab === 'play') renderPlay(); } }catch(e){} }
function progressScore(snap){
  snap = snap || {}; let s = 0;
  const j = k=>{ try{ return JSON.parse(snap[k] || 'null'); }catch(e){ return null; } };
  const cq = j('bramblewood_conquest_progress_v1'); if(cq && Array.isArray(cq.completed)) s += 10 * new Set(cq.completed).size;
  if(snap['bramblewood_arena_tutorial_done'] === '1') s += 5;
  if(snap['bramblewood_tutorial2_done_v1'] === '1') s += 5;
  const st = parseInt(snap['bramblewood_arena_tutorial_stage'] || '1', 10); if(st > 1 && st < 100) s += st - 1;
  const xp = j('bramblewood_player_xp_v1'); if(xp && typeof xp.xp === 'number' && xp.xp > 0) s += Math.floor(xp.xp / 50);
  return s;
}
function sf1ProgressMarkOf(uid){ try{ const v = JSON.parse(localStorage.getItem(SAVEFAST1_PROGRESS_KEY) || 'null'); return v && uid && v.uid === uid && typeof v.at === 'string' && v.at ? v : null; }catch(e){ return null; } }
function livePushProgress(force){
  if(!liveCanWrite()) return;
  if(!cloudSyncSettled()){ LiveData.progressPushPending = true; return; }
  const snap = progressSnapshot(), h = snapshotHash(snap);
  if(!force && h===LiveData.progressPushedHash) return;
  const uid = cloudUserId, score = progressScore(snap), shrinkOk = progressShrinkOk();
  const cloudScore = LiveData.cloudProgress && LiveData.cloudProgress.uid === uid ? LiveData.cloudProgress.score : 0;
  if(!progressPushAllowed(score, cloudScore, shrinkOk)){
    console.warn('[Bramblewood] progress push refused: this device holds less progress than the cloud (' + score + ' < ' + cloudScore + ')');
    if(Date.now() - ui12ProgressRepullAt > 60000){ ui12ProgressRepullAt = Date.now(); livePullProgress(); }
    return;
  }
  LiveData.progressPushPending = false;
  LiveData.progressPushedHash = h;
  const now = Date.now(); LiveData.progressPushAt = now;
  try{ localStorage.setItem(PROGRESS_LOCAL_AT_KEY, String(now)); }catch(e){}
  const mk = Object.keys(PROGRESS_MERGE_KEYS), forget = ()=>{ if(LiveData.progressPushedHash===h) LiveData.progressPushedHash = null; };
  const at = new Date(now).toISOString(), sf1 = typeof sf1ProgressMark === 'function';
  const landed = (sent, hs)=>{ if(!sf1 || uid !== cloudUserId) return; if(shrinkOk){ sf1ProgressMark(null); return; } sf1ProgressMark(uid, at, score, hs); LiveData.progressCloudBlob = {uid, at, data: sent}; };
  const full = ()=> (mk.length ? sbClient.from('player_progress').select(mk.map((k, i)=> 'm' + i + ':data->>' + k).join(',')).eq('profile_id', uid).maybeSingle() : Promise.resolve({data: null}))
    .then(({data: row, error: rerr})=>{
      if(rerr){ if(liveTableMissing(rerr)) LiveData.available = false; forget(); return; }
      if(row) progressUnionCloud(mk.reduce((o, k, i)=>{ o[k] = row['m' + i]; return o; }, {}));
      const snap2 = progressSnapshot(), h2 = snapshotHash(snap2); if(LiveData.progressPushedHash===h) LiveData.progressPushedHash = h2;
      sbClient.from('player_progress').upsert({profile_id: uid, data: (shrinkOk && score < cloudScore) ? Object.assign({}, snap2, {bw_progress_shrink_ok: '1'}) : snap2, updated_at: at})
        .then(({error})=>{ if(liveTableMissing(error)) LiveData.available = false; else if(error && LiveData.progressPushedHash===h2) LiveData.progressPushedHash = null;
            if(!error && uid === cloudUserId){ LiveData.cloudProgress = {uid, score}; landed(snap2, h2); if(shrinkOk) try{ localStorage.removeItem(PROGRESS_SHRINK_OK_KEY); }catch(e){} } },
          ()=>{ if(LiveData.progressPushedHash===h2) LiveData.progressPushedHash = null; });
    }, forget);
  const mark = sf1 && !shrinkOk ? sf1ProgressMarkOf(uid) : null;
  if(!mark){ full(); return; }
  const cb = LiveData.progressCloudBlob, base = cb && cb.uid === uid && cb.at === mark.at ? cb.data : null;
  const send = useDelta=>{ const d = useDelta ? sf1ProgressDelta(base, snap) : null;
    return (d ? sbClient.rpc('progress_patch_v2', {p_set: d.set, p_unset: d.unset, p_expect: mark.at, p_at: at})
      : sbClient.from('player_progress').update({data: snap, updated_at: at}).eq('profile_id', uid).eq('updated_at', mark.at).select('updated_at'))
      .then(({data: res, error})=>{
        if(error){ if(d && rpcMissing(error)){ sf1PatchMissing = true; return send(false); } if(liveTableMissing(error)) LiveData.available = false; forget(); return; }
        const stamp = d ? (typeof res === 'string' ? res : null) : (Array.isArray(res) && res[0] ? res[0].updated_at : null);
        if(stamp && Date.parse(stamp) === now){ LiveData.cloudProgress = {uid, score}; landed(snap, h); return; }
        sf1ProgressMark(null);
        if(stamp) forget(); else return full();
      }, forget); };
  try{ send(!sf1PatchMissing && !!base); }catch(e){ full(); }
}
function storyClearDock(){ if(loadTutorialDone() && loadTutorial2Done()){ dialogueEpoch++; try{ if(dialogueAdvance) dialogueAdvance(false); }catch(e){} const dl = document.querySelector('#dialogueDock .dlg-lines'); if(dl) dl.replaceChildren(); } }
function stackSync(){ try{
  const $ = id=> document.getElementById(id), dock = $('dialogueDock'), host = $('toastHost'), ban = $('signInBanner'), busy = stackBusy();
  if(host && host.firstElementChild) stackPlace(host);
  if(dock){ dock.classList.toggle('is-under', busy); if(!busy && !dock.classList.contains('is-tip')) stackPlace(dock, dock.querySelector('.dlg-lines')); }
  if(ban) ban.classList.toggle('is-under', busy || !!(dock && dock.querySelector('.dlg-line')) || !stackPlace(ban));
}catch(e){} }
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
function storyScenesMode(){ try{ const v = localStorage.getItem(STORY_SCENES_KEY); return STORY_SCENES_MODES.includes(v) ? v : 'full'; }catch(e){ return 'full'; } }
function storyBossPrefetch(mapId, node){ try{ if(storyBossPending(mapId, node) && window.StoryUI && StoryUI.prefetch){ const id = storyFightScriptId(mapId, node), s = id && dialogueScript(id); if(s) StoryUI.prefetch(storyStageLines(storyStageRun(s))); } }catch(e){} }
function storyBaronBark(m){
  if(!m || !m.conquestNode || m.conquestNode.mapId !== 'mf' || m.conquestNode.nodeId !== '1-5') return;
  const g = bossGimmickDefOf('thistlePrick'), r = matchFieldRules(m) || {}, E = m.engine, side = r.bossSide === 'A' ? 'A' : 'B';
  const due = !m.over && !m.resolving && !!g && r.bossGimmick === 'thistlePrick' && storyBaronDue(m.round || 1, g.every);
  document.querySelectorAll('.s1l-prick').forEach(x=> x.classList.remove('s1l-prick'));
  if(!due || !E || !E.allBoardCards) return;
  const foe = m.players && m.players[side === 'A' ? 2 : 1], mine = foe ? E.allBoardCards(foe).filter(x=> x && !x.gap && x.hp > 0) : [], top = Math.max(0, ...mine.map(x=> x.hp | 0));
  mine.filter(x=> (x.hp | 0) === top).forEach(x=>{ const el = boardCardEl(x.uid); if(el) el.classList.add('s1l-prick'); });
  if(voiceLinesMode() === 'off' || m._s1lBark === m.round) return;
  const boss = m.players && m.players[side === 'A' ? 1 : 2];
  const c = boss && E.allBoardCards(boss).find(x=> x && !x.gap && x.defId === 'thistle-baron' && x.hp > 0), el = (c && boardCardEl(c.uid)) || hqTileEl(side); if(!el) return;
  m._s1lBark = m.round; showSpeechBubble(el, s1lTx('bark'), 's1l-bark', {hold: 2.2});
}
function nthFightKey(mapId, k){ const m = CONQUEST_MAPS.find(x=> x.id===mapId); const f = m ? m.nodes.filter(x=> x.kind!=='tutorial' && x.kind!=='raidboss') : []; return f[k-1] ? f[k-1].key : null; }
function spotAvailable(spot, progress){
  progress = progress || loadConquestProgress();
  const map = CONQUEST_MAPS.find(m=> m.id===spot.map); if(!map || !isMapUnlocked(map, progress)) return false;
  const after = spotAfterKeys(spot);
  return after.every(k=> (progress.completed||[]).includes(conquestNodeId(spot.map, k)));
}
function featureUnlocked(key){ const u = loadUnlocks(); if(key === 'backpack' && !u.pack1012){ migrateBackpack(u); } return !!u.unlocked[key]; }
function migrateBackpack(u){ u.pack1012 = Date.now(); try{ const sp = FEATURE_SPOTS.find(x=> x.key==='backpack'), pr = loadConquestProgress();
  const past = (pr.completed||[]).some(id=> { const mid = String(id).split(':')[0]; const n = mapNumberOf(mid); return n != null && n >= 2; });
  if(loadTutorialDone() && (past || (sp && spotAvailable(sp, pr) && (pr.completed||[]).some(id=> String(id).startsWith(sp.map + ':'))))) u.unlocked.backpack = true; }catch(e){} saveUnlocks(u); }
function tabOpen(tab){ const sp = FEATURE_SPOTS.find(x=> x.tabs.includes(tab)); if(sp && pl2SpotHidden(sp)) return false; return !sp || featureUnlocked(sp.key); }
function decorPos(mapId, key, fallback){
  const o = (mapLayoutOf(mapId)||{})[key];
  return (o && isFinite(o.x) && isFinite(o.y)) ? {x:+o.x, y:+o.y} : fallback;
}
function decorAfter(mapId, key, fallback){
  const o = (mapLayoutOf(mapId)||{})[key];
  return (o && Object.prototype.hasOwnProperty.call(o, 'after')) ? (o.after || null) : ((Array.isArray(fallback) ? fallback.length : fallback) ? fallback : null);
}
function firstFightKey(map){ const n = map && map.nodes.find(x=> x.kind!=='tutorial'); return n ? n.key : null; }
function areaSpriteHTML(name, fallback){
  return name ? `<img class="area-sprite" src="${artUrl('areas/' + name)}" alt="" width="48" height="48" loading="lazy" decoding="async" data-fb="${escapeAttr(fallback || '')}" onerror="this.replaceWith(document.createTextNode(this.dataset.fb))">` : fallback;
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
function mapWellHTML(){
  if(!decorShown('m1', '~well', '0-1')) return '';
  const seen = !!loadDialogueFlags()['seen:well_m1'];
  const p = decorPos('m1', '~well', {x:67, y:79});
  const gated = !decorRevealed('m1', '~well', '0-1'), m1 = CONQUEST_MAPS.find(m=> m.id==='m1');
  return `<button type="button" class="map-well ${seen ? 'is-done' : 'is-new'} ${gated ? 'is-gated' : ''}" id="mapWell" data-lkey="~well" style="left:${p.x}%; top:${p.y}%;" title="${escapeAttr('An old well' + (m1 ? decorGateNote(m1, '~well', '0-1') : ''))}" aria-label="An old well">
    ${waySpriteHTML('well', '🪣')}
    ${seen ? '' : '<span class="map-spot-new">!</span>'}</button>`;
}
function rel2MurgleOpen(){ try{ const mm = CONQUEST_MAPS.find(m=> m.id === 'mm'); return !!(mm && !dungeonHiddenFromPlayer(mm) && isMapUnlocked(mm, loadConquestProgress())); }catch(e){ return false; } }
function isCaveSubMap(map){ return !!(map && (map.cave || CAVE_SUBMAPS.has(map.id))); }
function subMapExitHTML(map, positions){
  if(!map.sub) return '';
  const tut = map.id === 'mtut';
  if(tut && !tutorialPairDone()) return '';
  const parent = CONQUEST_MAPS.find(m=> m.id === ((map.entry && map.entry.host) || map.parent)); if(!parent) return '';
  const idx = tut ? map.nodes.findIndex(n=> n.key === 'tutorial2') : map.nodes.findIndex(n=> n.kind !== 'tutorial'), base = positions[Math.max(0, idx)] || {x:50, y:50};
  const def = tut ? {x: Math.max(6, Math.min(94, base.x + 12)), y: Math.max(10, Math.min(90, base.y - 14))}
    : map.axis === 'x' ? {x: Math.max(1, base.x - 2.6), y: Math.max(10, Math.min(90, base.y + 24))}
    : {x: Math.max(6, Math.min(94, base.x - 12)), y: Math.max(10, Math.min(90, base.y + 16))};
  const p = decorPos(map.id, tut ? '~exit-t2' : '~exit', def), key = map.nodes[Math.max(0, idx)] && map.nodes[Math.max(0, idx)].key;
  const tip = tut ? TX('map.tu2-exit-tip', {n: mapNumberOf(parent.id) ?? 0, name: parent.name}) : 'Way out — back to ' + parent.name;
  return `<svg class="map-spot-links map-exit-link" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line ${key ? `data-a="${escapeAttr(key)}" data-b="~exit"` : ''} x1="${base.x}" y1="${base.y}" x2="${p.x}" y2="${p.y}"/></svg>
    <button type="button" class="map-cave map-subexit ${isCaveSubMap(map) ? 'is-cave' : 'is-open'}" id="mapSubExit" data-lkey="~exit" style="left:${p.x}%; top:${p.y}%;" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">
      ${isCaveSubMap(map) ? `<span class="mse-rays" aria-hidden="true"></span><span class="mc-rock" aria-hidden="true"></span><span class="mc-mouth mse-mouth" aria-hidden="true"></span><span class="mse-lamp" aria-hidden="true"></span>` : `<span class="mse-home" aria-hidden="true">${parent.icon || '🗺️'}</span>`}<span class="msc-name">${tut ? escapeHtml(TX('map.tu2-exit'))   : '↑ Way out'}</span></button>`;
}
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
function mapOfNode(node){ const all = typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : []; const hint = node && NODE_MAP_HINT.get(node); return (hint && all.find(m=> m.id===hint)) || all.find(m=> (m.nodes||[]).includes(node)) || null; }
function nodeMapNumber(node){
  if(node && node.shieldMap != null && node.shieldMap !== '' && Number.isFinite(Number(node.shieldMap))) return Math.max(0, Math.round(Number(node.shieldMap)));
  const m = mapOfNode(node); if(!m) return 0;
  if(m.shieldMap != null && Number.isFinite(Number(m.shieldMap))) return Math.max(0, Math.round(Number(m.shieldMap)));
  if(m.id === 'mtut' && node && typeof TUT_SIDE_GATE !== 'undefined' && TUT_SIDE_GATE[node.key] != null) return TUT_SIDE_GATE[node.key];
  const n = mapNumberOf(m.id); return n == null ? 0 : n;
}
function fightMapNumber(node){
  const no = nodeMapNumber(node), m = mapOfNode(node); if(!m || !m.sub || m.tower) return no;
  const parentNo = mapNumberOf(m.parent); return parentNo == null ? no : Math.max(no, parentNo + sideMapAhead(m));
}
function brambleHp(v){ const n = Number(v); return n > 0 ? Math.max(1, Math.round(n * BRAMBLE_SCALE)) : v; }
function brambleChar(ch){ return ch && Number(ch.health) > 0 ? Object.assign({}, ch, {health: brambleHp(ch.health)}) : ch; }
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
function fightRules(mapId, node){ const r = Object.assign({}, (node && node.rules) || {}); const mid = mapId || mapIdOfNode(node);
  const f3 = mapFieldsOf(mid, node); if(f3){ MAP_FIELDS_BASE.keys.forEach(k=>{ delete r[k]; }); Object.assign(r, f3.rules); }
  if(!r.phase) r.phase = mapDayNight(mid);
  if(mid && node && !f3){ try{ const mf = (CONQUEST_MAPS.find(m=> m.id === mid) || {}).mapField; if(mf) Object.keys(mf).forEach(k=>{ if(r[k] == null) r[k] = mf[k]; }); }catch(e){} }
  if(r.misty == null && MISTY_MAPS.has(mid) && node) r.misty = true;
  if(r.misty) r.phase = 'off';
  if(r.crushingDepths) r.phase = 'off';
  if(r.tideSpout == null && node && TIDESPOUT_NODES[mid] === node.key) r.tideSpout = true;
  if(r.permaTide == null && PERMATIDE_MAPS.has(mid) && node) r.permaTide = true;
  if(r.permaTide == null && RAPIDS_MAPS.has(mid) && node){ r.permaTide = true; if(r.rapids == null) r.rapids = true; }
  if(r.wet == null && mid && wetMap(mid)) r.wet = true;
  if(r.wind == null && WINDY_MAPS[mid]) r.wind = WINDY_MAPS[mid];
  const ENG20_WIND_FROM_MAP = 30, ENG20_WIND = {heavy: 0.25, cross: 0.15};
  if(r.wind && mid && node){ const mn = mapNumberOf(mid); if(mn != null && mn >= ENG20_WIND_FROM_MAP){ if(r.heavyWind == null) r.heavyWind = ENG20_WIND.heavy; if(r.crosswind == null) r.crosswind = ENG20_WIND.cross; } }
  if(r.dark == null && DARK_MAPS.has(mid)) r.dark = DARK_MAPS.get(mid);
  if(r.highTide == null && !r.permaTide && node && /boss|elite|champion/.test(node.kind || '') && (typeof MAP_MUSIC !== 'undefined' && MAP_MUSIC[mid] === 'map_water')) r.highTide = true;
  if(VOLCANO_MAPS.has(mid) && node){ const k = node.kind || '';
    if(r.eruption == null) r.eruption = /boss/.test(k) ? 3 : /elite|champion|dungeon/.test(k) ? 2 : 0;
    if(Number(r.eruption) > 0 && !(r.volcano || r.lavaTideChance != null || r.petrifyChance != null || r.eruptionChance != null) && r.field === 'heatwave' && !(node.rules && Number(node.rules.eruption) > 0)){ delete r.field; delete r.heatLevel; r.scorchedOverScorching = true;
      try{ const mf = (CONQUEST_MAPS.find(m=> m.id === mid) || {}).mapField; if(mf && mf.field) r.field = mf.field; }catch(e){} }
    if(r.bossSurge == null && /^(finalboss|boss|worldboss)$/.test(k)) r.bossSurge = {atk:2, hp:4};
    if(r.enemyOre == null && k === 'worldboss') r.enemyOre = {stone:1, metal:1, metalEvery:2};
    if((r.phase === 'cycle' || r.phase === 'nightFirst') && r.phaseDay == null && r.phaseNight == null && !r.phaseLen){ r.phaseDay = VOLCANO_GLOW.day; r.phaseNight = VOLCANO_GLOW.night; }
    if(r.ashyAfterEruption == null) r.ashyAfterEruption = true; }
  if(r.wildfire && node){ if(!(r.volcano || r.lavaTideChance != null || r.petrifyChance != null || r.eruptionChance != null) &&!(node.rules && Number(node.rules.eruption) > 0)) delete r.eruption; if(r.field === 'heatwave'){ delete r.field; delete r.heatLevel; } }
  if(r.terrain == null && node && mid){ const t = terrainFor(mid, node); if(t) r.terrain = t; }
  if(r.woods == null && mid){ try{ const mp = CONQUEST_MAPS.find(m=> m.id === mid), b = MAP_BIOME_OF[mid] || (mp && mp.parent && MAP_BIOME_OF[mp.parent]); if(b === 'forest') r.woods = true; }catch(e){} }
  if(mid){ try{ const mp = CONQUEST_MAPS.find(m=> m.id === mid), b = MAP_BIOME_OF[mid] || (mp && mp.parent && MAP_BIOME_OF[mp.parent]);
    if(r.hotMap == null && EN6_HOT_BIOMES.has(b)) r.hotMap = true; if(r.coldMap == null && EN6_COLD_BIOMES.has(b)) r.coldMap = true;
    if(r.saltMap == null && EN6_SALT_BIOMES.has(b)) r.saltMap = true; if(r.weatherMap == null && EN6_WEATHER_BIOMES.has(b)) r.weatherMap = true; }catch(e){} }
  if(r.beachMap == null && mid){ try{ const mp = CONQUEST_MAPS.find(m=> m.id === mid), b = MAP_BIOME_OF[mid] || (mp && mp.parent && MAP_BIOME_OF[mp.parent]); if(b === 'beach') r.beachMap = true; }catch(e){} }
  if(r.aiGuardLethal == null && mid && node){ try{ const no = mapNumberOf(mid); if(no != null && no >= 1) r.aiGuardLethal = true; }catch(e){} }
  if(r.windfall == null && mid && node && WINDY_MAPS[mid]){ try{ const no = mapNumberOf(mid); if(no != null && no <= 20) r.windfall = true; }catch(e){} }
  return r; }
function matchDarkLevel(m){ try{ const r = m && m.engine && m.conquestNode ? fightRules(m.conquestNode.mapId, findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId).node) : (m && m.arenaRuleset && m.arenaRuleset.rules) || null; return r && r.dark ? (r.dark === true ? 'dark' : r.dark) : null; }catch(e){ return null; } }
function terrainOfMatch(m){ try{ const r = m && m.engine && m.conquestNode ? fightRules(m.conquestNode.mapId, findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId).node) : (m && m.engine && m.arenaRuleset && m.arenaRuleset.rules) || null;   return r && r.terrain ? {t: r.terrain, rules: r} : (r && Number(r.eruption) > 0 && !volcanoRulesOn(r) ? {t: null, rules: r} : null);   }catch(e){ return null; } }
function fieldKindRows(r, defs){ if(!(r && r.fieldKinds)) return []; let list = []; try{ list = fieldKindEntries(r.fieldKinds); }catch(e){} if(!Array.isArray(list)) return [];
  return list.filter(e=> FIELD_KIND_LOOK[e.id] && fieldKindCanHold(e, r, defs)).map(e=>{ const rule = TX('ui.fk-' + e.id), codex = e.id === 'tunnelers' ? ' ' + TX('ui.fk-tunnelers-codex') : '';
    return {key: 'fk-' + e.id, fk: e.id, fkOn: e.on, icon: FIELD_KIND_LOOK[e.id][0], name: TX('ui.fk-' + e.id + '-name'), text: rule + codex, tip: '', short: rule}; }); }
function boonName(id){ return TX('ui.df3-' + id + '-name'); }
function boonText(id){ return TX('ui.df3-' + id); }
function matchFieldRulesBase(m){ try{ return m && m.mode === 'rogue' && m.rogue && m.rogue.rules ? m.rogue.rules   : m && m.conquestNode ? fightRules(m.conquestNode.mapId, findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId).node) : (m && m.raidFieldRules) || (m && m.arenaRuleset && m.arenaRuleset.rules) || null; }catch(e){ return null; } }
function bwDataInit(name, key){ const f = typeof __BW_DATA !== 'undefined' ? __BW_DATA[name] : null; if(f) BW_DATA_LOADED[name] = true; return Object.assign({}, (key ? f && f[key] : f) || {}); }
function bwAdminTables(){ return {CARD_POWER, MAP_REVIEW, UI38_PROS, CLAUDE_NEW, PACK_PLAN, PACKSET_SUG, MAP_PICKS_BASE, MAP_SWAPS, UI44_SIDE, POOL_CARD_DEFS, BAL24_PRO_MARKS, REF6_LABELS, MAP_INTRO_SUGG, UI35_CODEX, SKILL_CLASSES, CARRY1_PICKS}; }
function artReviewBadgeHTML(d){
  const r = (typeof adminModeEnabled !== 'undefined' && adminModeEnabled) ? artReviewOf(d) : null; if(!r) return '';
  return `<div class="ed-art-badge" title="${escapeAttr(TX('ui.ed-art-rejected-tip', {reason: r.reason || '-'}))}" aria-label="${escapeAttr(TX('ui.ed-art-rejected'))}">🚫</div>`;
}
function edRealNode(node){ if(!node) return node; try{ if(mapOfNode(node)) return node; }catch(e){} try{ return CONQUEST_MAPS.flatMap(m=> m.nodes || []).find(n=> n.key === node.key) || node; }catch(e){ return node; } }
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
function edEnemyShownDef(node, id){ return defAtShownLevel(id, edShownLevel(node, id)); }
function mpEntry(top){ const e = mapPoolEdits[top]; return mpClean(e && e.pool ? e.pool : ((MAP_POOLS_BASE || {}).maps || {})[top]); }
function mapPoolTiers(mapId){
  const sc = mapPoolScope(mapId), out = (sc.sub && !MP_PARENT_POOL_SUBS.has(mapId)) ? [] : [{key: 'cards', ids: sc.ent.cards, label: TX('ui.mp-t-map')}];
  if(sc.sub){ const sm = mpMapById(mapId); out.push({key: 'sub:' + mapId, sub: mapId, ids: sc.ent.submaps[mapId] || [], label: TX('ui.mp-t-submap', {name: sm ? sm.name : mapId})}); }
  out.push({key: 'special', ids: sc.ent.special, label: TX('ui.mp-t-special')});
  return out;
}
function openSkirmishEditor(){ return ensureGroup("admin").then(()=> openSkirmishEditor.apply(this, arguments)); }
function saveXp(x){ try{ localStorage.setItem(XP_KEY, JSON.stringify(x)); }catch(e){} }
function pl2HasMapMoments(mapId){ return pl2LoadMoments().some(x=> x.map === mapId); }
function checkXpMilestones(){
  const x = loadXp(); const have = new Set(x.milestones);
  { const bogus = [...have].filter(id=> /^map:/.test(id) && !conquestMapCleared(id.slice(4)));
    if(bogus.length){ bogus.forEach(id=> have.delete(id)); x.xp = Math.max(0, x.xp - 300*bogus.length); x.milestones = Array.from(have); saveXp(x); refreshLevelBadge(); } }
  const fresh = xpMilestones().filter(m=> !have.has(m.id));
  if(!fresh.length) return;
  fresh.forEach(m=> have.add(m.id));
  x.milestones = Array.from(have); saveXp(x);
  const total = fresh.reduce((t,m)=> t+m.xp, 0);
  awardXp(total, fresh.length===1 ? fresh[0].label : `${fresh.length} milestones`);
  if(!(fresh.length === 1 && fresh[0].id === 'tutorial') && !rel3MomentOn() && !rewardXpBarUp()) showToast(TX('toast.xp', {total, v2: fresh.length===1 ? fresh[0].label : fresh.length + ' milestones'}), 'ok');
}
function ui25AnimateBadge(el, from, to){
  const bar = el && el.querySelector('.pl-bar > span'), num = el && el.querySelector('.pl-num'); if(!bar || !bar.animate) return;
  const pct = L=> Math.round(L.into / L.need * 100) + '%', ms = 650;
  const run = (a, b, dur, then)=>{ const an = bar.animate([{width:a}, {width:b}], {duration:dur, easing:'ease-out', fill:'forwards'}); an.onfinish = ()=>{ bar.style.width = b; try{ an.cancel(); }catch(e){} if(then) then(); }; };
  if(to.level > from.level){ num.textContent = '⭐ Level ' + from.level; bar.style.width = pct(from);
    run(pct(from), '100%', ms * .6, ()=>{ num.textContent = '⭐ Level ' + to.level; bar.style.width = '0%'; run('0%', pct(to), ms * .8); }); }
  else if(to.level === from.level && to.into > from.into){ bar.style.width = pct(from); run(pct(from), pct(to), ms); }
}
function weekKey(d){ d = d || new Date(); const m = new Date(d.getFullYear(), d.getMonth(), d.getDate()); m.setDate(m.getDate() - ((m.getDay()+6)%7)); return 'W'+localDayKey(m); }
function medalTier(counter, value){ const m = STAT_MEDALS.find(x=> x.counter===counter); let t = -1; if(m) m.steps.forEach((s,i)=>{ if(value>=s) t = i; }); return t; }
function tryResumeAbandonedMatch(){
  return false;
}
function undercroftTheme(f){
  const id = UNDERCROFT_THEMES[Math.floor((f - 1) / 3) % UNDERCROFT_THEMES.length], map = CONQUEST_MAPS.find(m=> m.id === id);
  if(!map || !map.nodes.length) return null;
  const elites = map.nodes.filter(n=> n.kind === 'elite'), boss = map.nodes.find(n=> n.kind === 'boss') || elites[elites.length - 1] || null;
  const el = elites[0] || boss || map.nodes[map.nodes.length - 1];
  return {key: map.id, name: map.name, icon: map.icon, deck: el.deck, rules: el.rules || null, bossDeck: boss ? boss.deck : null, bossRules: boss ? (boss.rules || null) : null};
}
function towerNeedsLumber(deck, defs){ let n = 0, sum = 0, big = 0, src = false;
  Object.entries(deck).forEach(([id, k])=>{ const d = defs[id]; if(!d) return; const c = d.cost||0; n += k; sum += k * c; if(c >= 3) big += k; if(isLumberSource(d)) src = true; });
  return !src && n > 0 && (big >= 3 || sum / n >= 2); }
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
function applyNodeEdits(){
  try{ const p1 = nodeEdits.m1 && nodeEdits.m1.patches; if(p1 && (p1.tutorial || p1.tutorial2)){ const t = nodeEdits.mtut = nodeEdits.mtut || {}; t.patches = t.patches || {}; ['tutorial','tutorial2'].forEach(k=>{ if(p1[k] && !t.patches[k]) t.patches[k] = p1[k]; delete p1[k]; }); } }catch(e){}
  CONQUEST_MAPS.forEach((map, mi)=>{
    const bmap = c13IsAdminMap(map) ? C13_ADMIN_BASE.find(x=> x.id === map.id) : CONQUEST_MAPS_BASELINE[mi];
    const base = bmap ? JSON.parse(JSON.stringify(bmap.nodes)) : [];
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
function refreshHiddenSkirmishes(){
  const progress = loadConquestProgress(), st = hiddenState(), fresh = [];
  HIDDEN_SKIRMISHES.forEach(h=>{
    const map = CONQUEST_MAPS.find(m=> m.id === h.map); if(!map) return;
    const i = map.nodes.findIndex(n=> n.key === h.node.key), show = hiddenSkirmishShown(h, progress, st);
    if(!show){ if(i >= 0 && map.nodes[i].secret) map.nodes.splice(i, 1); return; }
    if(!st.found[h.node.key] && !(typeof adminModeEnabled !== 'undefined' && adminModeEnabled) && isMapUnlocked(map, progress)){ st.found[h.node.key] = Date.now(); fresh.push(h); }
    if(i >= 0) return;
    const plain = Object.assign({}, map, {nodes: map.nodes.filter(n=> !n.secret)}), ps = mapNodePositions(plain), ri = plain.nodes.findIndex(n=> n.key === h.near), ref = ps[ri] || {x:50, y:50};
    const pos = {x: Math.max(6, Math.min(94, ref.x + (h.dx||0))), y: Math.max(8, Math.min(92, ref.y + (h.dy||0)))};
    const patch = cleanSecretPatch(((nodeEdits[h.map]||{}).patches||{})[h.node.key]);
    map.nodes.push(Object.assign(JSON.parse(JSON.stringify(h.node)), {hidden:true, secret:true, requires: secretDesignedLinks(h.map, h.node.key), fixedPos: pos, revealHint: h.hint || ''}, patch));
  });
  if(fresh.length) saveHiddenState(st);
  return fresh;
}
function cleanSecretPatch(p){
  if(!p || typeof p !== 'object') return {};
  const c = stripRuntimeNodeFields(JSON.parse(JSON.stringify(p))), legacy = SECRET_RUNTIME_FIELDS.some(k=> k in c);
  SECRET_RUNTIME_FIELDS.forEach(k=>{ delete c[k]; });
  if(legacy && Array.isArray(c.requires) && !c.requires.length) delete c.requires;
  return c;
}
function resolveSecretLinks(map, optional){
  if(!map) return; const here = new Set(map.nodes.map(n=> n.key)), skip = optional || new Set();
  const expand = (keys, seen)=>{ const out = [];
    keys.forEach(k=>{ const gone = (!here.has(k) || skip.has(k)) && secretEntryOf(map.id, k);
      if(!gone){ out.push(k); return; } if(seen.has(k)) return; seen.add(k);
      const n = map.nodes.find(x=> x.key === k), via = n && Array.isArray(n._designRequires) ? n._designRequires : secretCurrentLinks(map.id, k);
      expand(via, seen).forEach(x=> out.push(x)); });
    return [...new Set(out)]; };
  map.nodes.forEach(n=>{ if(!Array.isArray(n.requires) && !Array.isArray(n._designRequires)) return;
    if(!Array.isArray(n._designRequires)) n._designRequires = n.requires.slice();
    n.requires = skip.has(n.key) ? n._designRequires.slice() : expand(n._designRequires, new Set([n.key])); });
}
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
function applyRoadKinds(){
  const mains = CONQUEST_MAPS.filter(m=> !m.sub);
  mains.forEach((m, i)=>{ if(m.endless) return;   const nodes = (m.nodes||[]).filter(n=> n.ender || (n.kind !== 'tutorial' && !/raidboss|worldboss|megaraid|dungeon/.test(n.kind||''))); if(!nodes.length) return;
    const old = nodes.find(n=> n.ender) || nodes.slice().reverse().find(n=> /^(boss|finalboss|subboss)$/.test(n.kind||'')) || nodes[nodes.length - 1];
    (m.nodes||[]).forEach(n=>{ if(n.ender && n !== old) delete n.ender; if(n.preEnder && n !== old) delete n.preEnder; });
    old.ender = true; old.kind = roadEnderKind(i);
    if(i >= 50 && i % 10 === 0){ const before = nodes.filter(n=> n !== old).pop(); if(before){ before.preEnder = true; before.kind = 'boss'; } } });
}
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
function conquestDeckFree(map, node){
  const n = map ? mapNumberOf(map.id) : null, r = node && node.revealDeck;
  return n != null && n <= 5 && !(r && r !== 'win' && rankAtLeast(r, 'A'));
}
function mfxSplitLayers(css){
  const out = []; let depth = 0, cur = '';
  for(const ch of css){ if(ch === '(') depth++; else if(ch === ')') depth--; if(ch === ',' && !depth){ out.push(cur.trim()); cur = ''; } else cur += ch; }
  if(cur.trim()) out.push(cur.trim()); return out;
}
function startMapAdornments(canvas, map){
  if(!canvas || !map || reducedMotion() || !hasGsap()) return;
  const token = mapMoverToken, alive = ()=> token === mapMoverToken && canvas.isConnected;
  const cave = isCaveMap(map), dark = isDarkMap(map);
  if(cave){
    const store = snailPos[map.id] = snailPos[map.id] || Array.from({length: 1 + (Math.random() < 0.6 ? 1 : 0)}, ()=> ({x: 15 + Math.random()*70, y: 20 + Math.random()*60, a: Math.random()*Math.PI*2}));
    store.forEach(sn=>{
      const el = document.createElement('span'); el.className = 'cave-snail'; el.textContent = '🐌'; el.setAttribute('aria-hidden', 'true'); canvas.appendChild(el);
      const SPEED = 0.18;
      let last = performance.now(), trailT = 0;
      const step = now=>{ if(!alive()) return; if(document.hidden || now - last < 200){ requestAnimationFrame(step); return; } const dt = Math.min(0.5, (now - last)/1000); last = now;
        sn.x += Math.cos(sn.a)*SPEED*dt; sn.y += Math.sin(sn.a)*SPEED*dt*1.6;
        if(sn.x < 4 || sn.x > 96 || sn.y < 6 || sn.y > 94){ sn.a = Math.atan2(50 - sn.y, 50 - sn.x) + (Math.random() - 0.5)*1.2; sn.x = Math.max(4, Math.min(96, sn.x)); sn.y = Math.max(6, Math.min(94, sn.y)); }
        el.style.left = sn.x + '%'; el.style.top = sn.y + '%'; el.style.transform = `translate(-50%,-50%) scaleX(${Math.cos(sn.a) < 0 ? 1 : -1})`;
        trailT += dt; if(trailT > 1.4){ trailT = 0; const t = document.createElement('i'); t.className = 'snail-trail'; t.style.left = sn.x + '%'; t.style.top = (sn.y + 0.9) + '%'; canvas.appendChild(t); setTimeout(()=> t.remove(), 26000); }
        requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
    const layout = document.getElementById('conquestLayout'), art = layout ? getComputedStyle(layout).getPropertyValue('--map-art') : '';
    const m = art && art.match(/url\(["']?([^"')]+)["']?\)/);
    if(m) findCrystalPixels(m[1], info=>{
      if(!info || !info.pts.length) return;
      const tick = ()=>{ if(!alive()) return;
        const [ix, iy] = info.pts[Math.floor(Math.random()*info.pts.length)], p = mapArtPointToCanvas(layout, canvas, ix, iy, info.w, info.h);
        if(p.x > 1 && p.x < 99 && p.y > 1 && p.y < 99){ const sp = document.createElement('i'); sp.className = 'crystal-sparkle'; sp.style.left = p.x + '%'; sp.style.top = p.y + '%'; canvas.appendChild(sp); setTimeout(()=> sp.remove(), 1100); }
        setTimeout(tick, 700 + Math.random()*2200); };
      setTimeout(tick, 1200);
    });
  }
  if(dark){
    const glint = ()=>{ if(!alive()) return;
      let x, y, tries = 0; do { x = 8 + Math.random()*84; y = 12 + Math.random()*76; tries++; } while(tries < 12 && Math.hypot((x/100 - caveLamp.x)*1.6, y/100 - caveLamp.y) < 0.32);
      const e = document.createElement('span'); e.className = 'pred-eyes' + (Math.random() < 0.35 ? ' is-red' : ''); e.setAttribute('aria-hidden', 'true'); e.innerHTML = '<i></i><i></i>'; e.style.left = x + '%'; e.style.top = y + '%'; canvas.appendChild(e);
      setTimeout(()=> e.remove(), 3200);
      setTimeout(glint, 7000 + Math.random()*9000); };
    setTimeout(glint, 3500 + Math.random()*4000);
  }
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
function fitFirstClearLabels(){
  document.querySelectorAll('.cnp-rw.is-done').forEach(box=>{
    const lab = box.querySelector('.cnp-rw-label'); if(!lab || !box.offsetWidth) return;
    box.classList.remove('label-tick');
    if(lab.offsetWidth > box.offsetWidth * 0.8) box.classList.add('label-tick');
  });
}
function mapPaidTake(id){
  let p = null; try{ p = JSON.parse(localStorage.getItem(MAP_PAID_KEY) || 'null'); }catch(e){} if(!p || p.map !== id) return [];
  localStorage.removeItem(MAP_PAID_KEY);
  return [['xp', p.xp], ['gold', p.gold], ['gems', p.gems]].filter(x=> x[1] > 0).map(([k, n])=> k === 'xp' ? {html: escapeHtml(TX('results.xp-gain', {n})), text: TX('results.xp-gain', {n})} : {html: `+${n} ${CURRENCY_META[k].glyph}`, text: `+${n} ${_t(CURRENCY_META[k].label)}`});
}
function healMapProgress(){
  try{
    const p = loadConquestProgress(); let changed = false;
    if(Array.isArray(p.completed)){ const fixed = [...new Set(p.completed.map(id=> migrateNodeIdString(String(id))))];
      if(fixed.length !== p.completed.length || fixed.some((id, i)=> id !== p.completed[i])){ p.completed = fixed; changed = true; } }
    ['ranks', 'clearedAt'].forEach(f=>{ const o = p[f]; if(!o || typeof o !== 'object') return;
      Object.keys(o).forEach(k=>{ const nk = migrateNodeIdString(k); if(nk === k) return; changed = true;
        if(o[nk] == null || (f === 'ranks' && rankAtLeast(o[k], o[nk])) || (f === 'clearedAt' && o[k] < o[nk])) o[nk] = o[k]; delete o[k]; }); });
    if(changed) saveConquestProgress(p);
    const done = new Set(p.completed || []), cleared = m=>{ const f = (m.nodes || []).filter(n=> n.kind !== 'tutorial' && !/raidboss|worldboss|megaraid/.test(n.kind || '') && !(n.chance > 0) && !n.secret && !n.ambush); return f.length > 0 && f.every(n=> done.has(m.id + ':' + n.key)); };
    let far = null; for(const m of mainConquestMaps()){ if(m.reserved || m.endless || !isMapUnlocked(m, p)) continue; if(!cleared(m)) return m; far = m; }
    return far;
  }catch(e){ return null; }
}
function rememberLastMap(mapId, nodeKey, pick){ try{ const v = JSON.stringify({map: mapId, node: nodeKey || null}); if(localStorage.getItem(LAST_MAP_KEY) === v) return; localStorage.setItem(LAST_MAP_KEY, v);
  if(pick){ clearTimeout(lastMapPushT); lastMapPushT = setTimeout(()=>{ try{ livePushProgress(false); }catch(e){} }, 2000); } }catch(e){} }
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
function findConquestNode(mapId, nodeKey){
  const map = CONQUEST_MAPS.find(m=>m.id===mapId); if(!map) return null;
  const node = map.nodes.find(n=>n.key===nodeKey);
  if(!node){ const pro = PRO_KEY_RE.test(nodeKey || '') ? findProFight(nodeKey) : null; return pro && pro.map.id === mapId ? pro : null; }
  return {map, node};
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
function proDeepLinkGo(){
  const key = proDeepLinkKey(); if(!key) return false;
  try{ history.replaceState(null, '', location.pathname + location.search); }catch(e){}
  if(!loadTutorialDone()){ showToast(TX('ui.pro-tutorial-first'), 'warn'); return false; }
  return pl2ProPreview(key);
}
function hashStr(s){
  let h = 2166136261;
  for(let i=0;i<s.length;i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h>>>0);
}
function autoMapNodePositions(map){
  const tIdx = map.nodes.findIndex(n=>n.kind==='tutorial');
  if(tIdx<0) return layoutNodePositions(map.nodes, map.id);
  const others = map.nodes.filter(n=>n.kind!=='tutorial');
  const pos = layoutNodePositions(others, map.id).map(p=> ({x: 24 + (p.x/100)*72, y: p.y}));
  const out = []; let k = 0;
  const opening = map.id === 'm1' && !loadTutorial2Done();
  map.nodes.forEach((n,i)=>{ out[i] = n.kind==='tutorial' ? (opening ? {x: n.stage === 2 ? 64 : 36, y:52} : {x:8, y: n.stage === 2 ? 62 : 38}) : pos[k++]; });
  return out;
}
function loadPawnSpots(){ try{ return JSON.parse(localStorage.getItem(MAP_PAWN_KEY) || '{}') || {}; }catch(e){ return {}; } }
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
function dungeonHiddenFromPlayer(map){ return !!(map && map.preview) && !(typeof adminModeEnabled !== 'undefined' && adminModeEnabled); }
function dungeonKeyCap(){ let c = 0; try{ c = parseInt(localStorage.getItem(DUNGEON_KEY_CAP_KEY), 10) || 0; }catch(e){} return Math.max(DUNGEON_TICKETS_CAP, Math.min(DUNGEON_KEY_CAP_MAX, c)); }
function dungeonsAdminView(){ return (typeof adminModeEnabled !== 'undefined' && adminModeEnabled) || (typeof devModeEnabled !== 'undefined' && devModeEnabled); }
function gdRenderCoopBar(){
  const m = matchState, S = GD.s;
  let bar = document.getElementById('coopBar');
  if(!m || !m.coop || !S || m.over){ if(bar) bar.remove(); return; }
  if(!bar){ bar = document.createElement('div'); bar.id = 'coopBar'; bar.className = 'coop-bar'; bar.setAttribute('role', 'status'); bar.setAttribute('aria-live', 'polite'); document.body.appendChild(bar); }
  const T = m.coop.T, room = S.room || {seats: []};
  const chips = room.seats.map((x, i)=>{ const done = CoopM.seatDone(T, i), away = x && !x.cpu && x.connected === false;
    return `<span class="coop-chip ${i === m.coop.seat ? 'is-me' : ''} ${done ? 'is-done' : ''} ${away ? 'is-away' : ''}"><i>${escapeHtml(TX('ui.coop2-seat-short-' + i))}</i>${escapeHtml(gdSeatName(i))}${x && x.cpu ? ' 🤖' : ''}${away ? ' 📴' : done ? ' ✓' : ''}</span>`; }).join('');
  const waitingFor = room.seats.map((x, i)=> i).filter(i=> !CoopM.seatDone(T, i) && room.seats[i] && !room.seats[i].cpu && room.seats[i].connected !== false && i !== m.coop.seat);
  const myDone = gdMyDone(m), pend = Object.values(S.pending).length;
  const line = m.resolving ? '' : pend && !CoopM.seatDone(T, m.coop.seat) ? TX('ui.coop2-pending') : myDone ? (waitingFor.length ? TX('ui.coop2-waiting', {names: waitingFor.map(gdSeatName).join(', ')}) : '') : TX('ui.coop2-your-turn');
  const part = `<span class="coop-chip dg1-part-chip">${escapeHtml(TX('ui.ar3-floor', {n: T.floorIdx + 1, total: gdPartCount(T.typeId)}))} · ${escapeHtml(TX('ui.u3-turn', {n: Math.max(1, T.round - (T.partStart || 1) + 1) + '/' + CoopM.partTurns(T.typeId, T.floorIdx)}))  } · ${escapeHtml(gdFloorName(T.floorIdx, T.typeId))}</span>`;
  bar.innerHTML = `<span class="coop-chips">${part}${chips}</span>${line ? `<small class="coop-line">${escapeHtml(line)}</small>` : ''}`;
}
function towerFloorCleared(node, progress){
  if(!node || !node.tower) return false;
  try{ return (progress || loadConquestProgress()).completed.includes(conquestNodeId('tw', node.key)); }catch(e){ return false; }
}
function fightEnergyCost(mapOrId, node){ if(towerFloorCleared(node) || freeRetry(mapOrId, node)) return 0; return nodeEnergyCost(mapOrId, node) || 1; }
function grantClearedBossLeaders(){
  try{
    const pr = loadConquestProgress(), defs = getCardDefs(), done = new Set(pr.completed || []);
    Object.values(defs).forEach(d=>{ const src = d && d.source; if(!src || src.kind !== 'map' || !(d.archetypes||[]).includes('Leader')) return;
      if(done.has(conquestNodeId(src.id, src.node)) && !myUnlockedCardIds.has(d.id) && !(myCardCopies[d.id]||[]).length){ if(loadDialogueFlags()['leaderGrant:' + d.id]) return; setDialogueFlag('leaderGrant:' + d.id, true);
        unlockCardForPlayer(d.id, 'conquestReward'); if(myUnlockedCardIds.has(d.id) || (myCardCopies[d.id]||[]).length) try{ showToast(TX('toast.joins-you-for-beating-that-map', {name: d.name}), 'ok'); }catch(e){} } });
  }catch(e){}
}
function rarityAtLeastRare(r){
  const d = RARITY_DEFS.find(x=> x.key === r), key = d ? (d.as || d.key) : 'common';
  return RARITY_DEFS.findIndex(x=> x.key === key) >= RARITY_DEFS.findIndex(x=> x.key === 'rare');
}
function mapBossNode(map){
  if(map.endless || map.tower || map.sub || map.id === 'mtut') return null;
  const fb = map.nodes.filter(n=> baseKind(n.kind || '') === 'finalboss'), bs = map.nodes.filter(n=> baseKind(n.kind || '') === 'boss');
  return fb[fb.length - 1] || bs[bs.length - 1] || null;
}
function mapUsesSheet(map, node){ return !!node && !adminModeEnabled && conquestDetailsKey !== node.key && !node.pro && !node.virtual && node.kind !== 'tutorial' && !map.endless && !map.tower && !isDailyDungeonMap(map) && !node.skirm && !c13NodeIsAdminTest(map.id); }
function allRaidDefs(){ const base = RAID_DEFS_BASE.map(d=>{ const e0 = raidDefEdits[d.id]; if(!e0) return d; const e = raidEditScaled(e0, d); const add = RAID_NEW_KEYS.filter(k=> !(k in e) && (k in d)).concat(e.roundsV >= 2 ? [] : Object.keys(RAID_RETIRED_VALUES).filter(k=> e[k] === RAID_RETIRED_VALUES[k] && (k in d) && d[k] !== e[k])); return add.length ? Object.assign({}, e, Object.fromEntries(add.map(k=> [k, d[k]]))) : e; }); Object.keys(raidDefEdits).forEach(id=>{ if(!RAID_DEFS_BASE.some(d=> d.id===id)) base.push(raidEditScaled(raidDefEdits[id], null)); }); return base; }
async function liveRefreshRaidParts(raidId, cycle){
  if(!sbClient || LiveData.available===false) return false;
  const key = raidId+':'+cycle, cur = liveRaidParts[key];
  if(cur && Date.now() - cur.at < 60*1000) return false;
  liveRaidParts[key] = Object.assign({}, cur || {}, {at: Date.now(), rows: cur ? cur.rows : []});
  try{
    const inst = myRaidInstance({id: raidId}, cycle), data = []; let error = null;
    const since = net1RaidSince(cur, inst, Date.now());
    for(let from = 0; from < RAID_LIVE_MAX_ROWS; from += RAID_LIVE_PAGE){
      let q = sbClient.from('raid_week_attempts').select('id, boss_id, owner_id, display_name, damage, fought_at').eq('cycle', cycle);
      q = inst > 1 ? q.like('boss_id', raidId + ':%@' + inst) : q.like('boss_id', raidId + ':%').not('boss_id', 'like', '%@%');
      if(since) q = q.gte('fought_at', since);
      const res = await q.order('fought_at', {ascending:true}).order('id', {ascending:true}).range(from, from + RAID_LIVE_PAGE - 1);
      if(res.error){ error = res.error; break; } (res.data || []).forEach(r=> data.push(r)); if(!res.data || res.data.length < RAID_LIVE_PAGE) break;
    }
    if(error && !data.length){ if(liveTableMissing(error)) LiveData.available = false; if(!cur || !cur.full){ liveRaidParts[key].failed = (Number(liveRaidParts[key].failed) || 0) + 1; return true; } return false; }
    LiveData.available = true;
    const got = (data||[]).map(r=>{ const k = RaidM.parsePartKey(r.boss_id); return {raidId, part: k.part, instance: k.instance, cycle, owner: r.owner_id, name: r.display_name, contribution: r.damage, at: Date.parse(r.fought_at)||0, live:true, sid: r.id}; });
    const rows = since ? net1RaidMerge(cur.rows, got) : got;
    liveRaidParts[key] = {at: Date.now(), rows, inst, full: since ? cur.full : Date.now(), maxAt: rows.reduce((m, r)=> r.sid && r.at > m ? r.at : m, 0)};
    try{ await Promise.all([liveRefreshRaidRestarts(raidId, cycle), liveRaidInstance({id: raidId}, cycle, false)]); }catch(e){}
    if(myRaidInstance({id: raidId}, cycle) !== inst) liveRaidParts[key].at = 0;
    return true;
  }catch(e){ if(!cur || !cur.full){ liveRaidParts[key].failed = (Number(liveRaidParts[key].failed) || 0) + 1; return true; } return false; }
}
function raidInstanceMap(){ try{ return JSON.parse(localStorage.getItem(RAID_INSTANCE_KEY) || '{}') || {}; }catch(e){ return {}; } }
function myRaidInstance(def, cycle){ const n = raidInstanceMap()[def.id + ':' + cycle] | 0; return n > 1 ? n : 1; }
async function checkWorldEvents(){
  try{ if(typeof sbClient === 'undefined' || !sbClient) return;
    let last = 0; try{ last = Number(localStorage.getItem(WORLD_EVENTS_SEEN_KEY)) || 0; }catch(e){}
    let q = sbClient.from('world_events').select('id,kind,title,body,created_at,expires_at').order('id', {ascending:true}).limit(10);
    q = last ? q.gt('id', last) : q.gt('created_at', new Date(Math.floor((Date.now() - 24*3600*1000) / 3600e3) * 3600e3).toISOString());
    const { data, error } = await q; if(error || !data) return;
    let delay = 0;
    data.forEach(ev=>{ last = Math.max(last, ev.id);
      if(ev.expires_at && Date.parse(ev.expires_at) < Date.now()) return;
      const ico = ev.kind === 'gm' ? '📣' : '🌍', txt = `${ico} ${ev.title}${ev.body ? ' ' + ev.body : ''}`;
      setTimeout(()=>{ try{ showToast(txt, 'ok'); }catch(e){} }, delay); delay += 3200; });
    try{ localStorage.setItem(WORLD_EVENTS_SEEN_KEY, String(last)); }catch(e){}
  }catch(e){}
}
function openRaidEditor(){ return ensureGroup("admin").then(()=> openRaidEditor.apply(this, arguments)); }
function raidBossBR(def, f, b){
  const defs = Object.assign({}, getCardDefs(), (b && b.overlay) || {}), cfg = (b && b.cfg) || {}, deck = cfg.deck || (f && f.deck) || {};
  const rows = Math.max(1, (cfg.rows || 3) | 0), n = Object.values(deck).reduce((a, c)=> a + (c|0), 0);
  const perDeck = n ? Object.keys(deck).reduce((t, id)=> t + (deck[id]|0) * raidCardBR(id, defs), 0) * (DECK_SIZE / n) : 0;
  const P2 = b && b.players && b.players[2], start = P2 ? P2.row.left.concat(P2.row.center, P2.row.right, ...(P2.reserve || []).map(r=> Object.values(r))) : [];
  const setUp = start.reduce((t, c)=> t + (deck[String(c.defId).split('~')[0]] ? 1 : 2) * raidCardBR(c.defId, defs), 0);
  const rounds = (f && f.rounds) || cfg.rounds || 20, unit = b && b.bossUnitId && defs[b.bossUnitId], bonus = Math.max(0, (b && b.bossHpBonus) | 0);
  const bossUnitN = unit ? [...RAID_BOSS_UNIT_ROUNDS].filter(r=> r <= rounds).length : 0;
  const bossUnits = unit ? bossUnitN * ratingWeightOf(unit) * ratingLevelFactor(cardBaseLevel(CARD_DEFS_BASELINE[unit.bossUnitOf] || defs[unit.bossUnitOf] || unit)) * (1 + bonus / Math.max(1, unit.health || 1)) : 0;
  const pool = (b && b.commonPool) || [], ro = Object.assign({}, (RaidM && RaidM.REINFORCE) || {max:2, from:2, every:1}, ((def || {}).tuning || {}).reinforce || {});
  let commonN = 0; if(pool.length) for(let r = Math.max(1, ro.from | 0); r <= rounds; r++){ if(ro.every > 1 && (r - ro.from) % Math.round(ro.every) !== 0) continue; commonN += Math.max(0, ro.max | 0); }
  const commons = commonN * (pool.length ? pool.reduce((t, id)=> t + raidCardBR(id, defs), 0) / pool.length : 0);
  const decks = rows * perDeck;
  return {total: Math.max(0, Math.round(decks + setUp + bossUnits + commons)), rows, perDeck: Math.round(perDeck), decks: Math.round(decks), setUp: Math.round(setUp), setUpCards: start.length,
    bossUnits: Math.round(bossUnits), bossUnitN, hpBonus: bonus, commons: Math.round(commons), commonN};
}
function loadFactionChoice(){ try{ return localStorage.getItem('bramblewood_arena_faction') || null; }catch(e){ return null; } }
function saveTutorialStage(n){ try{ localStorage.setItem('bramblewood_arena_tutorial_stage', String(n)); }catch(e){} }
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
function loadTutorialProgress(){ try{ const p = JSON.parse(localStorage.getItem(TUTORIAL_PROGRESS_KEY)||'null'); if(p && typeof p==='object') return p; }catch(e){} return {level: loadTutorialDone() ? 4 : 0}; }
function noteTutorialProgress(patch){
  const p = Object.assign(loadTutorialProgress(), patch, {updatedAt: Date.now()});
  if(loadTutorialDone()) p.level = 4;
  p.label = TUTORIAL_LEVELS[p.level] || '';
  try{ localStorage.setItem(TUTORIAL_PROGRESS_KEY, JSON.stringify(p)); }catch(e){}
  return p;
}
function guidedStepText(st){ return (tutorialCfg.steps && tutorialCfg.steps[st.id]) || st.text; }
function tutorialLevel0Def(id){
  const d = getCardDefs()[id], b = copyBaseDef(id) || d; if(!d || !b || (b.attack == null && b.health == null)) return null;
  const base = cardBaseLevel(b), lvl = Number.isFinite(d.level) ? d.level : base, ls = b.levelSkills || d.levelSkills || {}, fx = Object.assign({}, d.effects || {});
  let later = 0; Object.keys(ls).map(Number).filter(k=> k > 0).forEach(k=> Object.keys(ls[k] || {}).forEach(x=>{ if(x in fx){ delete fx[x]; later++; } }));
  ['hatchling', 'regen'].forEach(x=>{ if(x in fx){ delete fx[x]; later++; } });
  if(lvl <= 0 && !later) return null;
  const st0 = statsAtLevel(b, 0), o = Object.assign({}, d, {id: id + '~tut0', derivedFrom: id, attack: st0.attack, health: st0.health, level: 0, baseLevel: base, effects: fx, locked: false});
  delete o.socketGem; delete o.enchant; if(base > 0) o.hatchling = true; return o; }
function tutorialPlainDeck(deck, st){ const out = {};
  Object.entries(deck || {}).forEach(([id, n])=>{ let o = null; try{ o = tutorialLevel0Def(id); }catch(e){ o = null; }
    if(o){ matchDefsOverlay[o.id] = o; out[o.id] = (out[o.id] || 0) + n; } else out[id] = (out[id] || 0) + n; });
  return out; }
function tutorialHighlightId(st, pick){
  const cfg = tutorialCfg || {}, set = st >= 2 ? cfg.highlight2 : cfg.highlight1;
  if(set) return set;
  if(st >= 2) return 'wandering-traveller';
  const defs = getCardDefs(), mine = Object.keys(tutorialDecksFor(1, pick || 'both').mine).filter(id=> defs[id]);
  return mine.sort((a, b)=> ((defs[b].attack||0)*1.5 + (defs[b].health||0)) - ((defs[a].attack||0)*1.5 + (defs[a].health||0)))[0] || null;
}
function rel3MomentOn(){ return tutorialRewardPopPending || !!document.querySelector('.is-first-deck .tr-moment'); }
function eggChoiceBusy(){ try{ if(typeof matchState !== 'undefined' && matchState && !matchState.over) return true; return !!document.querySelector('.modal-overlay'); }catch(e){ return true; } }
function roadMapOfFight(node){
  if(!node) return null; let map = null; try{ map = mapOfNode(node); }catch(e){} if(!map) return null;
  const k = baseKind(node.kind || 'skirmish'); if(k === 'tutorial' || (k === 'raidboss' && node.kind !== 'worldboss')) return null;
  let no = fightMapNumber(node); if(!Number.isFinite(no)) return null;
  if(node.kind === 'boss' || node.kind === 'finalboss' || node.kind === 'worldboss') no += ROAD_LEVEL_CURVE.bossMaps;
  if(map.endless && !map.tower && node.floor > 1) no += (node.floor - 1) * ENDLESS_FLOOR_CURVE.floorMaps;
  return no;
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
function ms1Act(){ return ensureGroup("admin").then(()=> ms1Act.apply(this, arguments)); }
function ui37Arr(a){ return [...new Set((Array.isArray(a) ? a : []).filter(x=> typeof x === 'string' && x))]; }
function ui14OpenerHold(map, node, isBoss, isElite, lair){
  const key = (map ? map.id : '') + ':' + (node && node.key), now = Date.now(), last = showVersusOpener.last;
  const repeat = !!(last && last.key === key && now - last.t < 5*60*1000); showVersusOpener.last = {key, t: now}; ui14OpenerHold.repeat = repeat;
  return repeat ? 1200 : lair ? 5000 : isBoss ? 4200 : isElite ? 3800 : 3400;
}
function ui27SkillCount(){ return ensureGroup("admin").then(()=> ui27SkillCount.apply(this, arguments)); }
function fxlReset(){ fxlRequest(()=>{ fxlBuildStage(); renderPlay(); }); }
function flattenConquestNodes(){
  const out = [];
  CONQUEST_MAPS.forEach(map=>{
    map.nodes.forEach(node=>{
      if(node.kind==='tutorial') return;
      out.push({mapId:map.id, mapName:map.name, mapIcon:map.icon, nodeKey:node.key, name:node.name, kind:node.kind, icon:node.icon});
    });
  });
  return out;
}
function packsetSetCut(){ return ensureGroup("admin").then(()=> packsetSetCut.apply(this, arguments)); }
function packsetOpen(){ return ensureGroup("admin").then(()=> packsetOpen.apply(this, arguments)); }
function packsetRowsHTML(){ return ensureGroup("admin").then(()=> packsetRowsHTML.apply(this, arguments)); }
function renderAdmin(){ return ensureGroup("admin").then(()=> renderAdmin.apply(this, arguments)); }
async function loadRaidBosses(){
  if(!sbClient) { setTimeout(()=>{ if(sbClient) loadRaidBosses(); }, 1500); return; }
  try{
    const { data, error } = await sbClient.from('raid_bosses').select('*').eq('active', true).order('strength', {ascending:true});
    if(error) throw error;
    cloudRaidBosses = data || []; cloudRaidBossesError = false;
  }catch(e){ cloudRaidBosses = []; cloudRaidBossesError = true; }
  if(document.getElementById('playSubBody') && playSubTab==='raid' && !matchState) renderRaidSubTab(document.getElementById('playSubBody'));
}
function noteMatchReturnSpot(){
  try{ const wrap = document.getElementById('appWrap'); if(matchReturnSpot || (wrap && wrap.classList.contains('in-match'))) return;
    const main = document.querySelector('#view-play .conquest-main'), sub = document.querySelector('#playSubBody');
    matchReturnSpot = {tab: currentTab, sub: playSubTab, map: typeof conquestSelectedMap !== 'undefined' ? conquestSelectedMap : null, y: window.scrollY,
      mainTop: main ? main.scrollTop : null, mainLeft: main ? main.scrollLeft : null, subTop: sub ? sub.scrollTop : null}; }catch(e){}
}
function fightSafe(fn, label){ try{ return fn(); }catch(e){ try{ console.error('[fight] ' + (label || 'step') + ' failed', e); dbgJ('error', {where: label || 'step', msg: String(e && e.message || e).slice(0, 300)}); }catch(_){} return undefined; } }
function castleCharOf(m, pid){
  const pl = m.players[pid];
  const ldId = m.battleMode==='gladiator' && m.gladiatorLeaderDefs && m.gladiatorLeaderDefs[pid];
  const d = ldId && getCardDefs()[ldId];
  if(!d) return pl.character;
  return {...d, id:'gladiator-leader-'+pid, name:`👑 ${d.name} (Leader)`};
}
function ribShieldStackHTML(hq){
  const L = ribLayersOf(hq), f = ribLayerFractions(L, Math.max(0, (hq && hq.shield) || 0)); if(!L.length) return '';
  return `<span class="bf-sh-stack" aria-hidden="true">${L.map((n, k)=>{ const col = ARMOUR_LAYER_COLOURS[Math.min(ARMOUR_LAYER_COLOURS.length - 1, k)];
    return `<span class="bf-sh bf-sh-${k + 1}" data-k="${k}" style="width:${(f[k] * 100).toFixed(2)}%; --sh-a:${col[0]}; --sh-b:${col[1]}; --sh-alpha:${RIB_SH_ALPHA[k % RIB_SH_ALPHA.length]}"></span>`; }).join('')}</span>`;
}
function hpRibbonHTML(m, side, label){
  const pid = side==='A' ? 1 : 2; const hq = m.players[pid].hq;
  const hp = Math.max(0, hq.hp), pct = hq.maxHp>0 ? Math.max(0, Math.min(100, hp/hq.maxHp*100)) : 0;
  return `<div class="bf-hp bf-hp-${side==='A'?'mine':'enemy'} ${pct<=30?'is-low':''}" data-hpribbon="${side}" role="img" aria-label="${escapeAttr((label||'Bramble')+': '+hp+' of '+hq.maxHp+' health' + (hq.shield > 0 ? ' · ' + TX('ui.ui3-rib-shield', {n: hq.shield}) : ''))}">
    <span class="bf-hp-label">🏰 ${escapeHtml(label||'Bramble')}</span>
    <span class="bf-hp-track"><span class="bf-hp-fill" style="width:${pct.toFixed(1)}%"${pl2RibbonFromAttr(m, side, pct)}></span>${ribShieldStackHTML(hq)}</span>
    <span class="bf-hp-num">${hp}<small>/${hq.maxHp}</small></span>${side === 'B' && m.over && m.mode !== 'sandbox' ? finalTurnPillHTML(m) : side === 'B' && m.raidRoundCap && !m.over ? raidClockPillHTML(m) : ''}</div>`;
}
function wireFacingHover(){
  const bf = document.getElementById('battlefieldEl'); if(!bf || bf.dataset.facingWired) return;
  bf.dataset.facingWired = '1';
  bf.addEventListener('pointerover', e=>{
    if(e.pointerType==='touch') return;
    const c = e.target.closest('.board-card[data-uid]'); if(!c) return;
    facingHoverUid = c.dataset.uid; tryFacingHover(c, 0);
  });
  bf.addEventListener('pointermove', e=>{
    if(e.pointerType==='touch') return;
    const c = e.target.closest('.board-card[data-uid]'); if(!c) return;
    const svg = document.getElementById('facingSvg');
    if(facingHoverUid === c.dataset.uid && c.classList.contains('is-facing-src') && svg && svg.childElementCount) return;
    const now = performance.now(); if(facingHoverUid === c.dataset.uid && now - facingMoveAt < 100) return; facingMoveAt = now;
    facingHoverUid = c.dataset.uid; tryFacingHover(c, 0);
  });
  bf.addEventListener('pointerout', e=>{
    const c = e.target.closest('.board-card[data-uid]'); if(!c) return;
    if(e.relatedTarget && c.contains(e.relatedTarget)) return;
    facingHoverUid = null; clearTimeout(facingRetryT);
    clearFacing();
  });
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
function ownRowEl(m){ return m ? document.getElementById(viewerHandPid(m) === 1 ? 'rowMine' : 'rowEnemy') : null; }
function wireDropZones(){
  wireLiveHoverSelfHeal();
  const discardZone = document.getElementById('dropDiscard');
  if(discardZone){
    const discardGraveyardHTML = () => { const m=matchState; return `<span class="dz-ico">💀</span><span>Graveyard</span><span class="dz-sub">${m?m.players[viewerHandPid(m)].graveyard.length:0} cards</span>`; };
    const discardPreviewHTML = () => {
      const draggedEl = document.querySelector('#handStrip .card-tile.dragging');
      const defId = draggedEl ? draggedEl.getAttribute('data-defid') : null;
      return `<span class="dz-ico">🗑</span><span>Discard</span><span class="dz-sub">${defId?pitchYieldPreviewHTML(defId):''}</span>`;
    };
    let discardDragActive = false;
    discardZone.addEventListener('pointermove', e=>{
      const m = matchState; if(!m || m.selectedUid==null) return;
      const hc = m.players[viewerHandPid(m)].hand.find(c=> c.uid===m.selectedUid); if(!hc) return;
      showResourceTipAbove(null, hc.defId, e.clientX, e.clientY); showPitchBadge(hc.defId);
    });
    discardZone.addEventListener('pointerleave', ()=>{ if(!discardDragActive){ hideResourceTip(); const m = matchState; if(!(m && m.selectedUid!=null)) hidePitchBadge(); } });
    discardZone.addEventListener('dragover', e=>{
      e.preventDefault(); discardZone.classList.add('dragover');
      const m = matchState;
      const draggedEl = document.querySelector('#handStrip .card-tile.dragging');
      const draggedDefId = draggedEl ? draggedEl.getAttribute('data-defid') : null;
      if(!discardDragActive && m && m.selectedUid==null){
        discardDragActive = true;
        discardZone.innerHTML = discardPreviewHTML();
        discardZone.title = discardZoneTitle(draggedDefId);
      }
      const tipDefId = draggedDefId ?? (m && m.selectedUid!=null ? (m.players[viewerHandPid(m)].hand.find(c=>c.uid===m.selectedUid)||{}).defId : null);
      if(tipDefId){ showResourceTipAbove(null, tipDefId, e.clientX, e.clientY); showPitchBadge(tipDefId); } else hideResourceTip();
    });
    discardZone.addEventListener('dragleave', e=>{
      if(discardZone.contains(e.relatedTarget)) return;
      discardZone.classList.remove('dragover');
      discardDragActive = false;
      hideResourceTip();
      const m = matchState;
      const stillHeld = document.querySelector('#handStrip .card-tile.dragging');
      if(m && m.selectedUid==null){ discardZone.innerHTML = discardGraveyardHTML(); discardZone.title = discardZoneTitle(null); }
      if(stillHeld) showPitchBadge(stillHeld.getAttribute('data-defid'));
      else if(!(m && m.selectedUid!=null)) hidePitchBadge();
    });
    discardZone.addEventListener('drop', e=>{
      e.preventDefault(); discardZone.classList.remove('dragover');
      discardDragActive = false;
      hideResourceTip(); hidePitchBadge();
      const uid = Number(e.dataTransfer.getData('text/plain'));
      if(uid) discardCardByUid(uid, e.clientX || e.clientY ? {x: e.clientX, y: e.clientY} : null);
    });
    discardZone.addEventListener('click', ()=>{ const m=matchState; if(m && m.selectedUid!=null) discardCardByUid(m.selectedUid); else if(m) toggleGravePeek(viewerHandPid(m), discardZone); });
    discardZone.addEventListener('mouseenter', ()=>{
      const m = matchState; if(!m || m.selectedUid==null) return;
      const hc = m.players[viewerHandPid(m)].hand.find(c=>c.uid===m.selectedUid);
      if(hc) showResourceTipAbove(discardZone, hc.defId);
    });
    discardZone.addEventListener('mouseleave', ()=> hideResourceTip());
  }
  const skipZone = document.getElementById('skipZone');
  if(skipZone) skipZone.addEventListener('click', ()=>{ const m2 = matchState; if(m2 && battle1CanFinish(m2)) battle1Finishing(m2, true); skipTurn(); });
  wireFacingHover();
  try{ mountBattleWeather(matchState); }catch(e){}
  if(!lightningTimer) try{ scheduleLightning(matchState); }catch(e){}
  try{ mountCaveLamp(matchState); }catch(e){}
  try{ maybeDeckShuffle(matchState); }catch(e){}
  if(matchState && !matchState._pixRevealed){ matchState._pixRevealed = true; if(!document.querySelector('.vs-opener, .vs-screen')) try{ pixelReveal(); }catch(e){} }
  try{ syncMatchAmbience(matchState); }catch(e){}
  const logHud = document.getElementById('battleLogHudBtn');
  if(logHud) logHud.addEventListener('click', ()=>{ const t = document.getElementById('battleLogToggle'); if(t) t.click(); });
  const battleLogToggle = document.getElementById('battleLogToggle');
  if(battleLogToggle) battleLogToggle.addEventListener('click', ()=>{
    battleLogOpen = !battleLogOpen;
    try{ localStorage.setItem('bramblewood_battlelog_open', battleLogOpen ? '1' : '0'); }catch(e){}
    const panel = battleLogToggle.closest('.battle-log-panel');
    if(panel) panel.classList.toggle('collapsed', !battleLogOpen);
    if(battleLogOpen) pinBattleLog(null, true);
    const chevron = battleLogToggle.querySelector('.battle-log-chevron');
    if(chevron) chevron.textContent = battleLogOpen ? '▾' : '▸';
  });
  const battleLogClose = document.getElementById('battleLogClose');
  if(battleLogClose) battleLogClose.addEventListener('click', e=>{
    e.stopPropagation(); e.preventDefault();
    if(battleLogOpen && battleLogToggle) battleLogToggle.click();
  });
  if(battleLogClose) battleLogClose.addEventListener('keydown', e=>{ if(e.key==='Enter' || e.key===' ') e.stopPropagation(); });
  const mForRow = matchState;
  if(mForRow){
    const ownRowId = viewerHandPid(mForRow)===1 ? 'rowMine' : 'rowEnemy';
    const ownRow = document.getElementById(ownRowId);
    if(ownRow){
      ownRow.addEventListener('dragover', e=>{
        if(ownRow.classList.contains('row-play-disabled')) return;
        e.preventDefault();
        ownRow.classList.add('row-dragover');
        if(isSlotMatch(mForRow)){ highlightSlotTarget(ownRow, nearestSlotTarget(ownRow, e.clientX)); return; }
        const rect = ownRow.getBoundingClientRect();
        const side = gravitySideAt(ownRow, e.clientX);
        const centerEmpty = ownRowCenterEmpty(mForRow);
        ownRow.classList.toggle('drag-center', centerEmpty);
        ownRow.classList.toggle('drag-side-left', !centerEmpty && side==='left');
        ownRow.classList.toggle('drag-side-right', !centerEmpty && side==='right');
        showPlacementPreview(ownRow, side);
      });
      ownRow.addEventListener('dragleave', e=>{
        if(!ownRow.contains(e.relatedTarget)){
          ownRow.classList.remove('row-dragover', 'drag-side-left', 'drag-side-right', 'drag-center');
          highlightSlotTarget(ownRow, null);
          clearPlacementPreview();
        }
      });
      ownRow.addEventListener('drop', e=>{
        ownRow.classList.remove('row-dragover', 'drag-side-left', 'drag-side-right', 'drag-center');
        clearPlacementPreview({instant:true});
        if(ownRow.classList.contains('row-play-disabled')) return;
        e.preventDefault();
        const payload = e.dataTransfer.getData('text/plain');
        const rect = ownRow.getBoundingClientRect();
        let side = gravitySideAt(ownRow, e.clientX);
        if(isSlotMatch(matchState)){
          const t = nearestSlotTarget(ownRow, e.clientX);
          highlightSlotTarget(ownRow, null);
          if(t) side = Number(t.getAttribute('data-slot'));
        }
        if(payload===LEADER_DRAG_PAYLOAD){ attemptSummonLeader(side); return; }
        const uid = Number(payload);
        if(!uid) return;
        { const onto = e.target && e.target.closest && e.target.closest('.board-card[data-uid]');
          if(evolvePlayOnto(uid, onto ? Number(onto.getAttribute('data-uid')) : null, {x:e.clientX, y:e.clientY})) return;
          if(onto && devilryDropOnto(Number(onto.getAttribute('data-uid')), uid)) return; }
        playCardByUid(uid, side, {x:e.clientX, y:e.clientY});
      });
      ownRow.addEventListener('click', e=>{
        const m = matchState;
        if(!m || m.selectedUid==null) return;
        if(ownRow.classList.contains('row-play-disabled')) return;
        const rect = ownRow.getBoundingClientRect();
        let side = gravitySideAt(ownRow, e.clientX);
        if(isSlotMatch(m)){ const t = e.target.closest('.slot-target') || nearestSlotTarget(ownRow, e.clientX); if(t) side = Number(t.getAttribute('data-slot')); }
        { const onto = e.target && e.target.closest && e.target.closest('.board-card[data-uid]'); if(evolvePlayOnto(m.selectedUid, onto ? Number(onto.getAttribute('data-uid')) : null)) return; }
        playCardByUid(m.selectedUid, side);
      });
    }
  }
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
function syncTurnPlayedDim(m){
  try{ const el = document.querySelector('.bottom-play-row'); if(!el) return;
    const pid = m && m.players ? viewerHandPid(m) : null, me = pid != null && !m.over ? m.players[pid] : null;
    const want = !!(me && ((me.playedThisTurn && !bloom2TinyLeft(m, me))   || m.resolving || m._committing));
    if(el.classList.contains('is-turn-played') !== want){ void el.offsetWidth; el.classList.toggle('is-turn-played', want); } }catch(e){}
}
function keptSpeed(){ if(!speedKeeps()) return 0; try{ return +localStorage.getItem(SPEED_KEEP_KEY) || 0; }catch(e){ return 0; } }
function _rgbOf(s){ let x = /rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:\s*[,/]\s*([\d.]+))?/.exec(s); if(x) return [+x[1], +x[2], +x[3], x[4] != null ? +x[4] : 1];
  x = /color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?/.exec(s); return x ? [x[1]*255, x[2]*255, x[3]*255, x[4] != null ? +x[4] : 1] : null; }
function scheduleBfDividerFit(){ if(_bfDivRaf) return; _bfDivRaf = requestAnimationFrame(()=>{ _bfDivRaf = 0; try{ fitBfDivider(); }catch(e){} }); }
function mb2IsPhone(){ try{ return !!(window.matchMedia && matchMedia('(max-width:560px)').matches); }catch(e){ return false; } }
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
function mb2SetSpanLean(sp, scale){
  const x = -sp.mid * sp.pitch * (scale || 1);
  battlefieldLeanX = Math.abs(x) < 0.5 ? 0 : x; battlefieldTilt = 0;
  battlefieldPanLo = Math.min(0, battlefieldLeanX); battlefieldPanHi = Math.max(0, battlefieldLeanX);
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
function hasSacrificeTrigger(d){ return !!(d && d.effects && Array.isArray(d.effects.triggers) && d.effects.triggers.some(t=> t && t.on === 'onSacrifice')); }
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
function vis4PatchShieldFx(){ try{ if(!(window.FX && FX.A) || FX.A.__vis4) return; FX.A.__vis4 = true;
  const at = ()=> matchState && matchState.resolving ? (()=>{ const am = animMs(); return am.windup + am.impactPad; })() : 0;
  FX.A.shieldFlare = function(el){ const ms = at(); setTimeout(()=> vis4ShieldHit(el), ms); return new Promise(r=> setTimeout(r, ms + 700)); };
  FX.A.shieldShatter = function(el){ const ms = at(); setTimeout(()=> vis4ShieldBreak(el), ms); return new Promise(r=> setTimeout(r, ms + 800)); }; }catch(e){} }
function syncBountyHolding(){
  if(bountySyncQueued) return; bountySyncQueued = true;
  requestAnimationFrame(()=>{ bountySyncQueued = false; document.body.classList.toggle('bw-holding', bountyHoldingNow()); try{ evoSyncTargets(); }catch(e){} try{ holdFrameSync(); }catch(e){} });
}
function evoHandCard(m, uid){ const pl = m && m.players[viewerHandPid(m)]; return pl && uid != null ? (pl.hand.find(x=> x.uid === uid) || null) : null; }
function drawFlipVfx(cards, deck, baseDelay){
  if(!fxAtLeast('med')) return;
  const d = deck.getBoundingClientRect(), rects = cards.map(el=> el.getBoundingClientRect());
  cards.forEach((el, i)=>{
    const r = rects[i]; if(!r.width) return;
    const back = document.createElement('div'); back.className = 'draw-back ' + cardBackClass(el.getAttribute('data-defid') || (el.querySelector('[data-defid]')||{getAttribute:()=>null}).getAttribute('data-defid')); back.setAttribute('aria-hidden','true'); el.appendChild(back);
    const delay = (baseDelay||0) + i*0.09;
    gsap.timeline({delay, onComplete:()=>{ back.remove(); }})
      .fromTo(el, {x:(d.left + d.width/2) - (r.left + r.width/2), y:(d.top + d.height/2) - (r.top + r.height/2), scaleX:1, scale:.8, rotation:-6},
        {x:0, y:0, scale:1, rotation:0, duration:.42, ease:'power2.out'})
      .to(el, {scaleX:0, duration:.11, ease:'power1.in'}, .3)
      .add(()=>{ back.remove(); })
      .to(el, {scaleX:1, duration:.13, ease:'back.out(2)', clearProps:'transform'});
  });
}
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
function syncWindField(m){
  try{ const bf = document.getElementById('battlefieldEl'); if(!bf) return;
    const W = window.SkillFX; if(!W || !W.windField) return;
    if(!m || m.over){ W.windFieldClear(bf); return; }
    const w = m._windNow, rules = matchFieldRules(m) || {}, mode = rules.wind;
    if(bf.dataset.windTurning) return;
    const cross = !!(w && w.windy && (w.kind === 'cross' || w.kind === 'heavyCross'));
    const want = cross ? null : w && w.windy ? ['strong', w.mine ? 'north' : 'south'] : (mode === 'windy' && m._windLastMine != null) ? ['soft', m._windLastMine ? 'north' : 'south'] : null;
    const cur = bf.querySelector(':scope > .sfx-windfield:not(.is-out)'), curDir = cur && (cur.dataset.key || '').split(':')[1];
    const B = window.FX && FX.B;
    if(want && cur && curDir && curDir !== want[1] && B && B.windTurn && fxAtLeast('med') && !reducedMotion()){ B.windTurn(bf, {strength: want[0], dir: want[1]}); return; }
    if(want) W.windField(bf, want[0], want[1]);
    else W.windFieldClear(bf);
  }catch(e){}
}
function editorPitchColsOf(){ return ensureGroup("admin").then(()=> editorPitchColsOf.apply(this, arguments)); }
function eng23ActsOn(m){ return !!(m && m.engine && m.engine.feedBramble && !m.coop && m.mode !== 'liveRanked' && !m.over); }
function autoplayAllowed(m){
  if(m && m.mode === 'raidOffline' && m.raidFull && m.raidDef && !m.testKit) return !!(adminModeEnabled || raidAutoOpen(m.raidDef));
  if(m && m.mode === 'pvp' && !m.testKit) return !!(adminModeEnabled || mapsPassed() >= FIX3_PVP_AUTO_MAP);
  if(m && m.mode === 'coop' && m.coop) return true;
  if(m && m.mode === 'rogue' && m.rogue && m.rogue.v4) return true;
  if(!m || m.mode !== 'conquest' || !m.conquestNode || m.testKit) return false;
  if(adminModeEnabled) return true;
  return nodeBestRankS(m.conquestNode.mapId, m.conquestNode.nodeId) && autoTier('auto');
}
function idleSweepTarget(){ try{ return JSON.parse(localStorage.getItem(IDLE_SWEEP_KEY) || 'null'); }catch(e){ return null; } }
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
function atkGlyphOf(d){ const k = atkElementOf(d); return k ? ATK_ELEM_GLYPH[k] : '⚔'; }
function captureBoardCardRects(){
  const out = new Map();
  document.querySelectorAll('#rowMine .board-card[data-uid], #rowEnemy .board-card[data-uid]').forEach(el=>{
    if(el.matches('.falling, .burning, .bleeding, .is-entering')) return;
    const r = el.getBoundingClientRect(); if(r.width > 4) out.set(String(el.getAttribute('data-uid')), {left:r.left, top:r.top, width:r.width, height:r.height});
  });
  out.at = performance.now();
  return out;
}
function ui14TurnGlow(){
  const bf = document.getElementById('battlefieldEl'), row = document.getElementById('rowMine'); if(!bf || !row || !fxAtLeast('low')) return;
  bf.querySelectorAll(':scope > .ui14-turn-glow').forEach(e=> e.remove());
  const b = bf.getBoundingClientRect(), r = row.getBoundingClientRect(); if(!b.height) return;
  const top = Math.max(0, Math.min(b.height * 0.75, r.top - b.top));
  const g = document.createElement('div'); g.className = 'ui14-turn-glow'; g.setAttribute('aria-hidden', 'true'); g.style.top = Math.round(top) + 'px';
  bf.prepend(g); setTimeout(()=> g.remove(), 1900);
}
function sleep(ms){ return new Promise(r=>setTimeout(r, typeof matchState !== 'undefined' && matchState && matchState.finishing ? 0 : ms)); }
function fieldOverlayHTML(id){
  if(!id || id==='frozen' || !fxAtLeast('low')) return '';
  if(id==='fog') return `<div class="field-fx field-fog" aria-hidden="true"><span></span><span></span><span></span></div>`;
  if(id==='heatwave') return `<div class="field-fx field-heat" aria-hidden="true"><b>${fxAtLeast('high') ? '<i></i><i></i>' : '<i></i>'}</b></div>`;
  if(id==='moon') return `<div class="field-fx field-moon" aria-hidden="true"><span class="fm-moon">🌕</span></div>`;
  return '';
}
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
function matchHasPhaseCards(m){ return matchHasDefWhere(m, '_hasPhase', e=> e.nocturnal || e.nocturnalHp || e.diurnal || e.diurnalHp || e.diurnalGrant || e.nocturnalGrant || e.crepuscular || e.crepuscularHp || e.crepuscularGrant   || e.moonborn || e.fullMoon || e.fullMoonGrant || e.transform || e.lantern || e.illuminate); }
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
function loadAvatar(){ try{ const a = JSON.parse(localStorage.getItem(AVATAR_KEY)||'null'); if(a && a.character) return Object.assign(defaultAvatar(), a); }catch(e){} return defaultAvatar(); }
function cos2SyncAvatar(){
  const av = loadAvatar(), p = COS.avatarPatch(), before = JSON.stringify(av);
  p.nameGrad = COS.profile().nameGrad;
  Object.keys(p).forEach(k=>{ if(p[k] != null) av[k] = p[k]; else if(k === 'character') av.character = defaultAvatar().character; else delete av[k]; });
  if(JSON.stringify(av) !== before) saveAvatar(av);
}
function cos2ShowSoon(tries){
  tries = tries || 0; if(!cos2Pending.length || tries > 300) return; clearTimeout(cos2ShowSoon._t);
  cos2ShowSoon._t = setTimeout(()=>{ let ready = false;
    try{ const po = document.getElementById('packOpenOverlay');
      ready = res3XpScreenReady() && !pl1XpPending && !(po && !po.hidden) && !document.querySelector('.map-veil, .fxg-title-stage, .winloss-overlay, #deckSwapOverlay, .modal-overlay:not([hidden]) .modal, .cos2-reveal, .fxv-chest'  ); }catch(e){}
    if(ready) cos2Reveal(cos2Pending.shift()); else cos2ShowSoon(tries + 1); }, tries ? 400 : 900);
}
function expCosSync(p){ p = p || expProgPeek(); if(!p) return; const owned = COS.load().owned; BramblewoodExProgress.itemsEarned(p).forEach(id=>{ if(!owned[id]) COS.grant(id, 'expedition'); }); }
function p3Rival(m){ m = m || matchState; if(!m) return COS.cleanLook(null);
  return m._p3Rival || (m._p3Rival = COS.cleanLook(m.rivalLook || (m.asyncGhost || m.pvpGhost || {}).avatar)); }
function uxgMapHint(){ if(!loadTutorial2Done() || uxgSeen('map')) return; uxgBump('map'); setTimeout(()=> showToast(TX('ui.uxg-map-hint')), 1800); }
function pinBattleLog(log, force){ log = log || document.getElementById('battleLog'); if(force) battleLogPinned = true; if(log && battleLogPinned){ log.scrollTop = log.scrollHeight; log._setTop = log.scrollTop; } }
function hasGsap(){ return typeof gsap !== 'undefined'; }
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
function enemyHandCountHTML(p){
  if(!p) return ''; const n = (p.hand || []).length;
  return `<span class="enemy-hand-count${n ? '' : ' is-zero'}" id="enemyHandCount" title="Cards in the enemy's hand: ${n}" aria-label="Enemy hand: ${n} card${n===1?'':'s'}">${n} ✋</span>`;
}
function dnText(dmg, type, mods, crit, blocked){ const p = dmgFloatParts(dmg, type, crit, mods, blocked); return p.text.replace(' ', '') + (p.post || ''); }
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
function eqHazardText(d){ const h = d.hazard || {}, k = EQ_HZ_TEXT[h.kind] ? h.kind : 'rubble'; return EQ_HZ_TEXT[k]({rounds: h.rounds || 3, n: h.n || 1}); }
function rainSync(m){
  const bf = document.getElementById('battlefieldEl'); if(!bf || !window.FX || !FX.V || !FX.V.rain) return;
  const covered = !!m && !m.testKit && shadersEnabled();
  const storm = fxAtLeast('med') && !!bf.querySelector(':scope > .fxv-f-storm');
  FX.V.rain(bf, !!m && !m.over && bf.classList.contains('is-raining') && fxAtLeast('low') && !reducedMotion() && !covered && !bf.classList.contains('has-shader') && !storm, m && m.resolving);
}
function fxHook(name, ...args){
  const FX = window.FX; if(!FX || reducedMotion() || fxLevel() === 'none') return;
  let env = null;
  FX_BATCHES.forEach(k=>{ const h = FX[k] && FX[k].hooks && FX[k].hooks[name]; if(typeof h !== 'function') return;
    try{ h(...args, env || (env = fxEnv())); }catch(e){ if(window.__fxDebug) console.warn('FX.' + k + '.hooks.' + name, e); } });
}
function en2GuardStepIn(ev){
  const g = boardCardEl(ev.targetUid), w = boardCardEl(ev.guardedUid); if(!g || !w || !hasGsap() || reducedMotion() || !fxAtLeast('low')) return;
  const rc = matchState && matchState.replayCards && matchState.replayCards[ev.targetUid], dies = !!(rc && (rc.hp - (ev.dmg || 0)) <= 0);
  const am = animMs(), hitAt = am.windup + am.impactPad, sc = en2Local(g), gr = g.getBoundingClientRect(), wr = w.getBoundingClientRect(), at = boardCardEl(ev.attUid), ar = at && at.getBoundingClientRect();
  let dx = wr.left - gr.left, dy = wr.top - gr.top;
  if(ar){ const ty = (ar.top + ar.height/2) - (wr.top + wr.height/2); dy += Math.sign(ty) * Math.min(Math.abs(ty) * .3, wr.height * .32); }
  const pos0 = getComputedStyle(g).position, moveMs = Math.min(300, Math.max(200, hitAt * .6));
  g.classList.add('en2-guarding'); g.style.zIndex = '30'; if(pos0 === 'static') g.style.position = 'relative';
  const tiltRef = ar ? ((ar.left + ar.width/2) - (gr.left + gr.width/2)) : 0, tiltRef2 = ar ? ((ar.left + ar.width/2) - (wr.left + wr.width/2)) : 0;
  const tiltSide = Math.abs(tiltRef) >= 4 ? Math.sign(tiltRef) : Math.abs(tiltRef2) >= 4 ? Math.sign(tiltRef2) : (dx >= 0 ? 1 : -1);
  const tiltUp = !ar || (ar.top + ar.height/2) < (gr.top + gr.height/2), tilt = EN7_GUARD_TILT * tiltSide * (tiltUp ? 1 : -1);
  en2GuardStepIn.lastTilt = tilt; let tiltAnim = null;
  setTimeout(()=>{ try{ tiltAnim = g.animate([{rotate:'0deg'}, {rotate: tilt + 'deg'}], {duration: moveMs, easing:'ease-out', fill:'forwards'}); }catch(e){} }, Math.max(0, hitAt - moveMs - 30));
  const untilt = ()=>{ try{ const back = g.animate([{rotate: tilt + 'deg'}, {rotate:'0deg'}], {duration: 340, easing:'ease-in-out'}); if(tiltAnim) tiltAnim.cancel(); back.onfinish = ()=>{ try{ back.cancel(); }catch(e){} }; }catch(e){ if(tiltAnim) try{ tiltAnim.cancel(); }catch(e2){} } };
  setTimeout(()=>{ gsap.to(g, {left: (dx/sc) + 'px', top: (dy/sc) + 'px', duration:moveMs/1000, ease:'sine.inOut'}); }, Math.max(0, hitAt - moveMs - 30));
  if(ev.type !== 'evaded') setTimeout(()=> vis3BlockPulse(g), hitAt);
  if(dies) setTimeout(()=>{ const t = g.querySelector('.card-tile') || g; try{ t.animate([{translate:'0 0', rotate:'0deg'}, {translate:'-5px 0', rotate:'-4deg'}, {translate:'5px 0', rotate:'4deg'}, {translate:'-3px 0', rotate:'-2deg'}, {translate:'0 0', rotate:'0deg'}], {duration:300, easing:'ease-out', composite:'add'}); }catch(e){} }, hitAt + 20);
  else setTimeout(()=>{ untilt(); gsap.to(g, {left:'0px', top:'0px', duration:.34, ease:'sine.inOut', onComplete:()=>{ g.style.left = ''; g.style.top = ''; if(pos0 === 'static') g.style.position = ''; g.style.zIndex = ''; g.classList.remove('en2-guarding'); }}); }, hitAt + 360);
}
function cd1TilePhase(root){ const t = (root || document).querySelectorAll('.cd1-tile'); t.forEach(el=>{ try{ el.getAnimations({subtree:true}).forEach(a=>{ if(a.startTime !== 0) a.startTime = 0; }); }catch(e){} }); return t.length; }
function av1CineOmenSync(m){
  if(!m || m.resolving) return;
  const host = document.getElementById('battlefieldEl'); if(!host) return;
  const name = av1CineOmenDue(m), cur = host.querySelector(':scope > .cn-omen');
  if(!name){ if(cur) cur.remove(); return; }
  if(cur && cur.dataset.cine === name && !cur.dataset.out) return;
  const key = (m.round || 1) + ':' + name, fresh = m._av1Omen !== key; m._av1Omen = key;
  BramblewoodCinematic.omen(name, host, {held: !fresh, quiet: !fresh, reduced: reducedMotion()});
}
function forgeBaseDef(id){ return (id in liveCards ? liveCards[id] : CARD_DEFS_BASELINE[id]) || getCardDefs()[id]; }
function scaleNodeAt(mapId, key){ return DRAGON_SCALE_NODES.find(n=> n.map===mapId && n.key===key) || null; }
function scaleTrailComplete(){ return scalesFound().length >= DRAGON_SCALE_NODES.length; }
async function forgePromote(btn){
  if(forgeBusy || !forgeSelectedId) return;
  const id = forgeSelectedId, to = forgePromotePick, defs = getCardDefs(), d = defs[id];
  const at = Math.max(1, Number(d && d.promoteAt)||3);
  const uid = forgeUid(id), cL = forgeCopyLevel(id, uid);
  if(!to || !promotionTargets(id).includes(to) || cL < at || myCurrencies.gold < PROMOTE_COST.gold || myCurrencies.dust < PROMOTE_COST.dust){ denyShake(btn); if(to && cL >= at){ if(myCurrencies.dust < PROMOTE_COST.dust) cobbleSay('dust'); else if(myCurrencies.gold < PROMOTE_COST.gold) cobbleSay('gold'); } return; }
  forgeBusy = true; btn.disabled = true;
  const beforeHTML = cardTileHTML(d, {size:'full', extraClass:'forge-preview'});
  myCurrencies.gold -= PROMOTE_COST.gold; myCurrencies.dust -= PROMOTE_COST.dust; saveCurrencies();
  unlockCardForPlayer(to, 'promotion');
  forgeSetCopyLevel(id, uid, 0);
  const swap = counts=>{ if(!counts || !counts[id]) return false; counts[to] = (counts[to]||0) + counts[id]; delete counts[id]; return true; };
  let changed = false;
  try{ (myDecks||[]).forEach(dk=> { if(swap(dk.counts)) changed = true; }); }catch(e){}
  if(swap(myDeckCounts)) changed = true;
  if(changed){ try{ saveMyDecks(); localStorage.setItem('bramblewood_arena_deck', JSON.stringify(myDeckCounts)); }catch(e){} }
  logTxn({action:'promoted', cardId:to, cardName:defs[to].name, icon:defs[to].icon, source:'Promotion from '+d.name, before:id, after:to});
  const afterHTML = cardTileHTML(defs[to], {size:'full', extraClass:'forge-preview'});
  try{ await forgeCentreStage(()=>{
    fxHook('forgeUpgrade', 'promote', document.getElementById('anvilStage'), {from: d.rarity, to: defs[to].rarity});
    return forgeSmithAnimation(beforeHTML, afterHTML, true); }); }catch(e){}
  forgeBusy = false; forgePromotePick = null; forgeSelectedId = to; renderForge();
  showToast(TX('toast.was-promoted-to', {name: escapeHtml(d.name), v2: escapeHtml(defs[to].name), v3: changed ? ' Your decks have the new card.' : ''}), 'ok');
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
function homeGo(tab, sub){
  if(tab === 'play') playSubTab = sub || 'conquest';
  if(tab === 'codex') codexSubTab = sub || 'browse';
  if(tab === 'deck'){ deckSubTab = 'list'; deckHeroView = false; deckOpenBuilderOnce = false; }
  if(tab === 'achievements'){ achvFilter = 'all'; achvTier = ''; achvReward = ''; }
  switchTab(tab);
}
function adminRaidTicketsHTML(where){
  if(!adminAllowed()) return '';
  const n = currentRaidPoints();
  return `<div class="admin-rt ${where === 'hub' ? 'is-hub' : ''}" role="group" aria-label="${escapeAttr(TX('ui.raid-tickets'))}">
    <span class="admin-rt-k">🛠️ ${escapeHtml(TX('ui.raid-tickets'))}: <b data-admin-rt-now>${n}</b></span>
    <button type="button" class="btn small" data-admin-rt="1">+1</button><button type="button" class="btn small" data-admin-rt="5">+5</button>
    <label class="admin-rt-set"><span class="sr-only">${escapeHtml(TX('ui.ar-admin-rt-set'))}</span><input type="number" min="0" max="999" step="1" value="${n}" data-admin-rt-n aria-label="${escapeAttr(TX('ui.ar-admin-rt-set'))}"></label>
    <button type="button" class="btn small primary" data-admin-rt="set">${escapeHtml(TX('ui.ar-admin-rt-set'))}</button></div>`;
}
function itemsUsableIn(m){ return !!m && !m.over && ITEM_PVE_MODES.has(m.mode) && !m.testKit && featureUnlockedSafe('fieldkit'); }
function wireHomeMenuFlourish(root){
  root.querySelectorAll('.home-menu-btn, .home-menu-btn-small').forEach(btn=>{
    const maxTilt = btn.classList.contains('home-menu-btn') ? 10 : 6;
    btn.addEventListener('mousemove', (e)=>{
      const r = btn.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      btn.style.setProperty('--tiltY', (-nx * maxTilt).toFixed(2) + 'deg');
      btn.style.setProperty('--tiltX', (ny * maxTilt).toFixed(2) + 'deg');
    });
    btn.addEventListener('mouseleave', ()=>{
      btn.style.setProperty('--tiltX', '0deg');
      btn.style.setProperty('--tiltY', '0deg');
    });
    btn.addEventListener('click', ()=>{
      btn.classList.remove('btn-dazzle');
      void btn.offsetWidth;
      btn.classList.add('btn-dazzle');
    });
    btn.addEventListener('animationend', (e)=>{ if(e.animationName==='menuBtnClickPop') btn.classList.remove('btn-dazzle'); });
  });
  const chestnut = root.querySelector('.home-menu-mark');
  if(chestnut){
    chestnut.addEventListener('click', ()=>{
      SoundKit.woodKnock();
      chestnut.classList.remove('chestnut-knock');
      void chestnut.offsetWidth;
      chestnut.classList.add('chestnut-knock');
    });
    chestnut.addEventListener('animationend', (e)=>{ if(e.animationName==='knockVibrate') chestnut.classList.remove('chestnut-knock'); });
  }
}
function shopsTitle(){ return merchantsUnlocked().length >= 2 ? 'Shops' : 'The Traveller’s Cart'; }
function adminCurrencyTap(kind){
  if(!adminModeEnabled || !adminAllowed() || !CURRENCY_META[kind]) return null;
  const from = Math.max(0, Math.floor(Number(myCurrencies[kind]) || 0)), to = adminCurrencyTapNext(from);
  myCurrencies[kind] = to; saveCurrencies();
  try{ logTxn({action:'adminCurrencyTap', source:'Admin', currency: kind, before: from, after: to}); }catch(e){}
  return {from, to};
}
function nav4Title(tab){ const f = NAV4_TITLE[nav4Of(tab || currentTab)]; return f ? f() : ''; }
function nav4ShopGo(mode){ return ()=>{ const b = currentTab === 'shop' && document.querySelector('[data-nav1shop="' + mode + '"]'); if(b){ b.click(); return; } shopMode = mode; shopSelected = null; switchTab('shop'); }; }
function ux1207TabFades(){ const bars = [...document.querySelectorAll('#appWrap .pb-shortcuts, #appWrap .codex-sub-tabs, #appWrap .play-subtabs')], on = bars.map(e=> e.scrollWidth - e.clientWidth - e.scrollLeft > 6); bars.forEach((e, i)=>{ if(e.classList.contains('has-more') !== on[i]) e.classList.toggle('has-more', on[i]); }); }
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
function nav3Mount(){
  if(document.getElementById('nav3Tabs')) return;
  const tb = document.querySelector('.topbar'), chip = document.getElementById('accountChip'); if(!tb) return;
  const mk = (tag, id, cls, html)=>{ const e = document.createElement(tag); e.id = id; if(cls) e.className = cls; if(html) e.innerHTML = html; return e; };
  const back = mk('button', 'nav3Back', 'pb-back', '<span aria-hidden="true">‹</span>'); back.type = 'button'; back.setAttribute('aria-label', _t('Back')); tb.insertBefore(back, tb.firstChild);
  back.addEventListener('click', ()=>{ const b = document.querySelector('#pageBackBar .pb-back'); if(b) b.click(); else switchTab('home'); });
  const coins = mk('span', 'nav3Coins', 'energy-pill'); coins.setAttribute('aria-label', 'Maple Leaves'); tb.insertBefore(coins, chip);
  const av = mk('button', 'nav3Avatar', 'account-chip', '<span class="account-chip-ico">👤</span>'); av.type = 'button'; av.setAttribute('aria-haspopup', 'true'); av.setAttribute('aria-label', TX('ui.home-profile')); tb.appendChild(av);
  const trek = mk('button', 'nav3Trek', 'account-chip', '<span aria-hidden="true">🚐</span>'); trek.type = 'button'; trek.dataset.trailBadge = ''; trek.title = TX('ui.uxg-trek-tip'); trek.setAttribute('aria-label', TX('ui.res4-trail-name')); tb.appendChild(trek);
  trek.addEventListener('click', ()=>{ try{ SoundKit.woodKnock(); }catch(_){} if(currentTab === 'trail'){ ui14GoToMap(); return; } exitConquestImmersive(); switchTab('trail'); });
  const ctl = mk('div', 'n5Ctrls'); tb.appendChild(ctl); ['energyPill', 'nav3Coins', 'nav3Trek', 'accountChip', 'userPill', 'dbPill', 'nav3Avatar'].forEach(id=>{ const e = document.getElementById(id); if(e) ctl.appendChild(e); });
  const nav = mk('nav', 'nav3Tabs'); nav.setAttribute('aria-label', 'Main');
  nav.innerHTML = NAV3_TABS.map(t=> `<button type="button" data-n3="${t.k}"${t.cls ? ' class="' + t.cls + '"' : ''}><span class="n3i" aria-hidden="true">${t.ico}</span><span class="n3l"></span></button>`).join('');
  nav.addEventListener('click', e=>{ const b = e.target.closest('[data-n3]'); if(!b) return; const t = NAV3_TABS.find(x=> x.k === b.dataset.n3); try{ SoundKit.woodKnock(); }catch(_){}
    if(nav3Locked(t)){ showToast(TX('toast.that-opens-up-later-keep-pushing')); return; } t.go(); });
  document.body.appendChild(nav);
  const menu = mk('div', 'nav3Menu'); menu.hidden = true; menu.setAttribute('role', 'menu'); document.body.appendChild(menu);
  const items = ()=> [['👤', TX('ui.home-profile'), ()=> switchTab('profile')], ['👗', TX('ui.cos2-wardrobe'), ()=> cos2OpenWardrobe('avatar')], ['⚙️', _t('Settings'), ()=> document.getElementById('settingsBtn').click()], ['⚡', `${_t('Energy')} ${settleEnergy().ui17Inf ? '∞' : currentEnergy() + '/' + energyMax()}`, ()=> openEnergyPanel(av)]].concat(isSignedIn() ? [['🚪', _t('Sign out'), ()=> signOutAndSwitch()]] : []);
  av.addEventListener('click', e=>{ e.stopPropagation(); if(!menu.hidden){ menu.hidden = true; return; } const its = items(); menu.innerHTML = its.map((x, i)=> `<button type="button" role="menuitem" data-i="${i}"><span aria-hidden="true">${x[0]}</span>${escapeHtml(x[1])}</button>`).join(''); menu.hidden = false;
    menu.onclick = ev=>{ const b = ev.target.closest('[data-i]'); if(!b) return; menu.hidden = true; setTimeout(its[+b.dataset.i][2], 0); }; });
  document.addEventListener('click', e=>{ if(!menu.hidden && !menu.contains(e.target)) menu.hidden = true; });
  const fb = mk('div', 'nav3FightBar'); fb.setAttribute('role', 'toolbar');
  fb.innerHTML = `<button type="button" data-real="ffBtn" id="n3fSpeed"></button><button type="button" data-real="battleLogHudBtn" id="n3fLog">📜</button><button type="button" data-real="fsBtn" class="n3-c">⤢</button><button type="button" data-real="settingsBtnHud">⚙️</button><button type="button" data-real="quitMatchBtn" id="n3fQuit">🚪</button><button type="button" id="n3fMore" aria-label="${TX('ui.uiux1a-more')}" aria-haspopup="true">⋯</button><button type="button" data-real="skipZone" id="n3fPass" class="n3-pass"></button>`;
  document.body.appendChild(fb);
  const sheet = mk('div', 'nav3Sheet'); sheet.hidden = true; document.body.appendChild(sheet);
  const closeSheet = ()=>{ sheet.hidden = true; };
  fb.addEventListener('click', e=>{ const b = e.target.closest('button'); if(!b) return;
    if(b.id === 'n3fMore'){ if(!sheet.hidden) return closeSheet(); sheet.innerHTML = ['fsBtn', 'settingsBtnHud'].concat(TRC_EXTRA_IDS.filter(x=> x !== 'fsBtn')).map(id=>{ const r = document.getElementById(id); if(!r) return ''; const ico = NAV3_MORE_ICO[id] || (r.querySelector('.trc-ico') || r).textContent.trim().slice(0, 2) || '•', lbl = r.getAttribute('aria-label') || r.title || '', ar = id === 'quitMatchBtn' && /Save/.test(lbl) ? '💾' : ico;
        return `<button type="button" data-real="${id}" aria-label="${escapeAttr(lbl)}"><span class="n3-ic" aria-hidden="true">${escapeHtml(ar)}</span><span class="n3-lbl">${escapeHtml(lbl)}</span></button>`; }).join(''); sheet.hidden = false; return; }
    if(b.id === 'n3fQuit' && !b.classList.contains('is-armed')){ b.classList.add('is-armed'); b.textContent = '?'; clearTimeout(b._dis); b._dis = setTimeout(()=>{ b.classList.remove('is-armed'); b.textContent = '🚪'; }, 3500); return; }
    const r = document.getElementById(b.dataset.real); if(r) r.click(); setTimeout(nav3FightSync, 60); });
  sheet.addEventListener('click', e=>{ const b = e.target.closest('[data-real]'); if(!b) return; const id = b.dataset.real;
    if(id === 'quitMatchBtn' && !b.classList.contains('is-armed')){ b.classList.add('is-armed'); b.lastChild.textContent = ' ' + TX('ui.nav3-quit-again'); return; }
    closeSheet(); const r = document.getElementById(id); if(r) r.click(); });
  document.addEventListener('pointerdown', e=>{ if(!sheet.hidden && !sheet.contains(e.target) && e.target.id !== 'n3fMore') closeSheet(); }, true);
  const vp = document.getElementById('view-play'); if(vp) new MutationObserver(nav3FightSync).observe(vp, {childList: true});
}
function handPoseAt(x, y){
  if(!document.body.classList.contains('bw-in-match')){ handBoxC = null; return handPose(''); }
  const g = handBoxC || (handBoxC = handBox()); if(!g) return handPose('');
  const dx = parseFloat(document.documentElement.style.getPropertyValue('--hand-dx')) || 0, cur = document.documentElement.dataset.hand;
  const top = g.t + (cur === 'down' ? 4 : cur === 'up' ? -12 : 0);
  handPose(y >= top && x >= g.l + dx - 12 && x <= g.r + dx + 12 ? 'up' : y < g.bfB ? 'down' : '');
}
function nav3FightSync(){ const fb = document.getElementById('nav3FightBar'); if(!fb) return; const ff = document.getElementById('ffBtn'), sk = document.getElementById('skipZone'), set = (id, f)=>{ const e = fb.querySelector('#' + id); if(e) f(e); };
  set('n3fSpeed', e=>{ e.innerHTML = ff ? ff.innerHTML : '⏩'; e.setAttribute('aria-label', ff ? ff.getAttribute('aria-label') || '' : ''); e.setAttribute('aria-disabled', String(!!ff && ff.getAttribute('aria-disabled') === 'true'));   e.hidden = !ff; });
  try{ fightRailSync(); }catch(e){} set('n3fPass', e=>{ e.textContent = sk ? sk.textContent.replace('⏭', '').trim() : ''; e.hidden = !sk; e.classList.toggle('disabled', !!(sk && sk.classList.contains('disabled'))); });
  fb.querySelectorAll('[data-real]').forEach(b=>{ const r = document.getElementById(b.dataset.real); if(b.id !== 'n3fSpeed' && b.id !== 'n3fPass'){ b.hidden = !r; if(r) b.setAttribute('aria-label', r.getAttribute('aria-label') || r.title || ''); } });
  try{ handCentre(); }catch(e){}   }
function nav3Sync(){
  try{ nav3Mount(); }catch(e){ console.error('[nav3]', e); }
  const L = nav3Layout(); document.documentElement.dataset.layout = L;
  const nav = document.getElementById('nav3Tabs'); if(nav) nav.querySelectorAll('[data-n3]').forEach(b=>{ const t = NAV3_TABS.find(x=> x.k === b.dataset.n3), on = !!t.here(), lock = nav3Locked(t);
    b.classList.toggle('is-here', on); b.classList.toggle('is-locked', !!lock); lock ? b.setAttribute('aria-disabled', 'true') : b.removeAttribute('aria-disabled'); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); b.querySelector('.n3l').textContent = t.label(); b.title = t.label(); });
  try{ nav3Coins(); nav3FightSync(); }catch(e){}
  { const t = document.getElementById('nav3Trek'), on = currentTab === 'trail'; if(t){ t.hidden = !(nav4Of(currentTab) === 'map' && res4TrailOpen()); t.classList.toggle('is-here', on); t.toggleAttribute('aria-current', on); } }
  document.body.classList.toggle('n6-named', NAV3_TABS.some(t=> !t.cls && t.here()));
  document.body.classList.toggle('n3-root', currentTab === 'home' || NAV3_TABS.some(t=> t.root && t.here() && currentTab !== 'trail' && !(currentTab === 'play' && playSubTab === 'autobattle')));
  document.querySelectorAll('.pb-shortcuts').forEach(n=>{ n.classList.toggle('n3-empty', L === 'A' && [...n.children].every(b=> ['arenaNavBtnPlay', 'forgeNavBtnPlay'].includes(b.id))); });
}
function nestState(){ try{ const n = JSON.parse(localStorage.getItem(NEST_KEY)||'{}'); return {nurse: n.nurse || null, eggs: Array.isArray(n.eggs) ? n.eggs : [], built: Number.isFinite(n.built) ? n.built : undefined, ground: n.ground}; }catch(e){ return {nurse:null, eggs:[]}; } }
function packCardPool(defs, pool, exact, gated){
  defs = defs || getCardDefs();
  if(pool === 97) return [...new Set([1, 2, 3, 4, 5, 98].flatMap(n=> packCardPool(defs, n, exact, gated)))];
  const ok = pool === 'basic' ? new Set(BASIC_PACK_TIERS) : (pool===1 && !exact) ? new Set(BASIC_PACK_POOLS) : null;
  const early = gated && !pitchingUnlocked() && !adminModeEnabled;
  const reach = !gated || adminModeEnabled ? Infinity : (()=>{ try{ return trackMapReached(); }catch(e){ return 0; } })();
  return Object.keys(defs).filter(id=>{ const d = defs[id]; if(d.derivedFrom || /@(lv|p)\d/.test(id)) return false;   if(d.token || d.test || isUnattainable(d) || isEasterEgg(d)   || hofBlocked(d, defs) || (SPELLS_SHELVED && d.cardType === 'spell') || isEquipmentDef(d)) return false; if(early && (d.cost||0) > 0) return false; if(!packCardReached(d, reach)) return false; const n = packPoolOf(d); return n && (!pool || (ok ? ok.has(n) : n === pool)); });
}
function packCardReached(d, reach){
  if(reach === Infinity) return true;
  const s = cardSourceOf(d); if(!basicPackTierOf(d) && (s.kind !== 'pack' || Number(s.tier) === 11)) return true;
  { const f = cardFirstMapList(d), pt = f ? null : basicPackTierOf(d); if(f ? reach < f.n : pt && reach < (PACK_TIER_FROM_MAP[pt] != null ? PACK_TIER_FROM_MAP[pt] : packMapRange(pt)[0])) return false; }
  return rarityRevealedForPlayer(d.rarity, reach);
}
function packGlint(){ return ensureGroup("pack").then(()=> packGlint.apply(this, arguments)); }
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
function freePacksPayOwed(){ const done = loadConquestProgress().completed || [], f = loadDialogueFlags(), mains = mainConquestMaps();
  const due = [25, 30, 35, 40].filter(n=> mains[n] && !f['boss:pack' + n] && done.includes(conquestNodeId(mains[n].id, mapRewardNodeKey(mains[n]))));
  due.forEach(n=>{ setDialogueFlag('boss:pack' + n, true); holdPackForArmoury({kind:'free', id:MAP_FREE_PACKS[n]}); }); return due.length; }
function nodeFirstClearPacks(mapId, node){
  const out = []; if(!node) return out;
  if(node.firstPack) out.push({kind:'free', id:node.firstPack});
  if(node.firstFactionPack) out.push({kind:'faction', id: FACTION_PACKS[node.firstFactionPack] ? node.firstFactionPack : 'mine'});
  if(!node.firstPack && !node.firstFactionPack){ const rp = SKIRMISH_FIRST_PACKS[mapId + ':' + node.key]; if(rp) out.push(Object.assign({}, rp)); }
  if(!node.firstPack) try{ mapEndPackRefs(mapId, node).forEach(r=> out.push(r)); }catch(e){}
  try{ const idx = mainConquestMaps().findIndex(m=> m.id === mapId), pid = MAP_FREE_PACKS[idx]; if(pid && !node.firstPack && mapRewardNodeKey(mainConquestMaps()[idx]) === node.key) out.push({kind:'free', id:pid}); }catch(e){}
  return out;
}
function armouryOpen(){ try{ if(featureUnlocked('deck')) return true; const sp = FEATURE_SPOTS.find(x=> x.key === 'deck'); return !!(sp && spotAvailable(sp, loadConquestProgress())); }catch(e){ return true; } }
function ui17BuyAgainState(){ return ensureGroup("pack").then(()=> ui17BuyAgainState.apply(this, arguments)); }
function checkBirthdayGift(){
  const p = loadPersonal(); if(!p.birthday) return;
  const now = new Date(), today = `${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
  if(today !== p.birthday || p.giftYear === now.getFullYear()) return;
  p.giftYear = now.getFullYear(); savePersonal(p);
  Object.entries(BIRTHDAY_GIFT).forEach(([k, v])=> grantCurrency(k, v));
  try{ showToast(TX('toast.happy-birthday-the-bramblewood-left-you', {v1: cloudUserLabel ? ', ' + String(cloudUserLabel).split(' ')[0] : '', gold: BIRTHDAY_GIFT.gold, gems: BIRTHDAY_GIFT.gems}), 'ok'); SoundKit.win && SoundKit.win(); }catch(e){}
}
function res3LevelTrackState(){ try{ const v = JSON.parse(localStorage.getItem(RES3_LEVEL_TRACK_KEY) || 'null'); return v && typeof v.granted === 'number' ? v : null; }catch(e){ return null; } }
function res4TrailSave(st){ try{ localStorage.setItem(RES4_TRAIL_KEY, JSON.stringify(st)); }catch(e){} }
function res4TrailRefreshBadges(){
  const n = res4TrailOpen() ? res4TrailClaimable() : 0;
  document.querySelectorAll('[data-trail-badge]').forEach(el=>{ el.querySelectorAll('.home-badge').forEach(b=> b.remove()); if(n > 0){ const s = document.createElement('span'); s.className = 'home-badge'; s.textContent = n; el.appendChild(s); } });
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
function refreshFriendsBadge(){
  const n = socialBuckets().incoming.length + Social.incomingInvites.length;
  document.querySelectorAll('[data-hometab="friends"] .home-badge').forEach(b=> b.remove());
  if(n>0) document.querySelectorAll('[data-hometab="friends"]').forEach(btn=>{ const s = document.createElement('span'); s.className = 'home-badge'; s.textContent = n; btn.appendChild(s); });
}
async function socialLoadInvites(){
  if(!Social.ready) return;
  const since = new Date(Date.now() - 15*60000).toISOString();
  const { data } = await sbClient.from('match_invites').select('*').eq('to_id', cloudUserId).eq('status','pending').gte('created_at', since).order('created_at', {ascending:false});
  Social.incomingInvites = data || [];
  await Registry.users.get(Social.incomingInvites.map(i=>i.from_id));
  refreshFriendsBadge();
  showInviteBanner();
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
function currentTimeOfDay(){ return document.body && document.body.dataset.tod || timeOfDay(); }
function splashArtURL(){
  const v = getComputedStyle(document.documentElement).getPropertyValue('--splash-art').trim();
  const m = v.match(/^url\((['"]?)(.*)\1\)$/); return m ? m[2] : '';
}
function conquestShaderHost(){ return document.getElementById('conquestLayout') || document.getElementById('conquestCanvas'); }
function mapHeadSeenList(){ try{ const a = JSON.parse(localStorage.getItem(MAP_HEAD_SEEN_KEY) || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } }
function mapHeadlineHTML(map){
  const dl = isDailyDungeonMap(map) ? dungeonTicketLineHTML(map) : '';
  if(!mapHeadFolded(map)) return `<div class="conquest-scrim conquest-headline"><h3>${map.icon} ${map.name}</h3><p class="panel-sub">${map.blurb}</p>${dl}</div>`;
  const tip = TX(mapHeadOpen ? 'ui.econ3-head-hide' : 'ui.econ3-head-show');
  return `<div class="conquest-scrim conquest-headline is-chip ${mapHeadOpen ? 'is-open' : ''}"><h3 class="cqh-h"><button type="button" class="cqh-chip" aria-expanded="${mapHeadOpen}" title="${escapeAttr(tip)}" aria-label="${escapeAttr(map.name + ' · ' + tip)}"><span class="cqh-ico" aria-hidden="true">${map.icon}</span><span class="cqh-name">${map.name}</span><span class="cqh-caret" aria-hidden="true">▾</span></button></h3><p class="panel-sub">${map.blurb}</p>${dl}</div>`;
}
function mapIsOutdoors(mapId){ const k = (typeof ShaderM !== 'undefined' && ShaderM) ? ShaderM.MAP_KIND[mapId] : 0; return k !== 3 && k !== 6; }
function mountBattleWeather(m){
  const bf = document.getElementById('battlefieldEl');
  if(!bf || !m || !shadersEnabled() || m.testKit){ if(battleWeather){ battleWeather.destroy(); battleWeather = null; } return; }
  const kind = battleWeatherKind(m);
  const feltMode = bf.classList.contains('has-floor-art') ? 2 : 1;
  if(battleWeather && battleWeather.kindId===kind && battleWeather.feltMode===feltMode && ShaderM.reattach(battleWeather, bf, true)) return;
  const first = !battleWeather, fade = !!battleWeather && battleWeather.kindId !== kind && (kind === 11 || battleWeather.kindId === 11) && fxAtLeast('med') && !reducedMotion();
  if(battleWeather){ const old = battleWeather; battleWeather = null;
    if(fade && ShaderM.reattach(old, bf, true)){ old.cv.style.transition = 'opacity .7s'; old.cv.style.opacity = '0'; setTimeout(()=> old.destroy(), 720); } else old.destroy(); }
  const go = (late)=>{
    battleWeather = ShaderM.mount(bf, {preset:'map', kind, prepend:true, intensity:0.55, className:'bw-shader-battle', felt: bf.classList.contains('has-floor-art') ? 2 : 1, shadows:'.board-card .card-tile'});
    if(battleWeather){ battleWeather.kindId = kind; battleWeather.feltMode = feltMode;
      if(fade || late){ const cv = battleWeather.cv; cv.style.opacity = '0'; requestAnimationFrame(()=> requestAnimationFrame(()=>{ cv.style.transition = 'opacity ' + (fade ? .7 : .3) + 's'; cv.style.opacity = ''; })); } } };
  if(first && !mountBattleWeather._wait){ mountBattleWeather._wait = true;
    requestAnimationFrame(()=> setTimeout(()=>{ mountBattleWeather._wait = false; if(!battleWeather && matchState === m && document.getElementById('battlefieldEl') === bf && shadersEnabled()) go(true); }, 0)); return; }
  if(mountBattleWeather._wait) return;
  go(false);
}
function settingsOutsideTap(e){ const t = e.target; if(!SETTINGS_OPEN.size || (t && t.nodeType === 1 && (!t.isConnected || t.closest('.settings-wrap, [data-real="settingsBtnHud"]')))) return; if(performance.now() - settingsChangedAt < 800) return; closeAnyOpenSettingsPanel(); }
function rankState(kind, s){
  s = s || rankLoad(); const RK = BramblewoodRank; if(s[kind]) return RK.ensureSeason(s[kind], rankMonth());
  const st = RK.newState(kind, rankMonth()); if(kind === 'collection' && myRating !== RANK_MEAN) st.placement.prior = {mu: Math.max(50, Math.min(600, rankFromRating(myRating))), sd: RK.config().placement.returnSd};
  return st;
}
function rankAtLeastName(r){ const i = BramblewoodRank.config().ladder.names.findIndex(n=> n.toLowerCase() === String(r || '').toLowerCase()), st = rankState('collection'); return i >= 0 && Math.max(st.best | 0, rankLv(BramblewoodRank.shown(st))) > i; }