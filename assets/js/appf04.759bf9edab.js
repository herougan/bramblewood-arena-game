
function migrateLayoutPositions(mapId, pos){
  if(!pos || typeof pos !== 'object') return pos;
  const out = {}; Object.keys(pos).forEach(k=>{ let v = pos[k]; if(v && typeof v === 'object' && typeof v.after === 'string'){ const a = migrateNodeKey(mapId, v.after); if(a !== v.after) v = Object.assign({}, v, {after: a}); } out[migrateNodeKey(mapId, k)] = v; });
  return out;
}
function transformCondName(k, tf){ return TRANSFORM_UNIT_COND_KEYS.includes(k) ? TX('ui.tfc-' + k, {n: Math.max(1, Math.round(Number(tf && tf.rounds) || 2))}) : (BLOOM_COND_NAMES[k] || k); }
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
function eng23CrepGet(e){ if(!e || e.crepuscularGrant) return undefined;
  const two = v=> Array.isArray(v) ? [Number(v[0])||0, Number(v[1])||0] : (v && typeof v === 'object') ? [Number(v.attack)||0, Number(v.health)||0] : [0, 0];
  if(e.crepuscularDay != null || e.crepuscularNight != null) return two(e.crepuscularDay).concat(two(e.crepuscularNight));
  if(e.crepuscular === true && !e.crepuscularHp) return [1, 0, 0, 1];
  if(e.crepuscular || e.crepuscularHp){ const a = e.crepuscular === true ? 1 : (Number(e.crepuscular)||0), h = Number(e.crepuscularHp)||0; return [a, h, a, h]; }
  return undefined; }
function triggerName(t){ const d = TRIGGER_DEFS.find(x=> x.key === (t && t.on)); if(!d) return '';
  if(t.on === 'onCharge') return `${d.label} ${Math.max(1, Math.floor(Number(t.n) || 1))}`;
  if(t.on === 'perTurn' && t.every > 1) return TX('ui.trg-every-n', {n: t.every});
  if(t.on === 'onBramble' && t.whose === 'own') return TX('ui.trg-bramble-own');
  if(t.on === 'onLow' && t.at && Number(t.at) !== 50) return TX('ui.trg-low-at', {n: t.at});
  if(t.on === 'onAfflict' && t.status) return TX('ui.trg-afflict-of', {status: trigStatusName(t.status)});
  return t.filterArchetype ? `${d.label} (${t.filterArchetype} only)` : d.label; }
function topLevelTriggerOptions(cur){
  const familyKeys = new Set(TRIGGER_FAMILIES.flatMap(f=>f.subs.map(s=>s.key)));
  const standalone = TRIGGER_DEFS.filter(t=>!familyKeys.has(t.key) && (!t.retired || t.key === cur)).map(t=>({value:t.key, label:t.label, desc:t.desc}));
  const families = TRIGGER_FAMILIES.map(f=>({value:f.familyKey, label:f.label, desc:f.desc}));
  return [...standalone, ...families];
}
function whoOfAction(t){ return t.who || ({buff:'self', shield:'self', grantFastForward:'self', exile:'self', harden:'ally', embolden:'ally', grant:'ally'})[t.do] || 'enemy'; }
function sk1Patch(list, key, patch){ const p = list.find(x=> x.key === key); if(p) Object.assign(p, patch); else if(patch && typeof patch.label === 'string') list.push(Object.assign({key}, patch)); else console.warn('sk1Patch: no skill ' + key); }
function thrGrantApp(k, e){ const g = e && e[k + 'Grant']; return g && typeof g === 'object' && Object.keys(g).length ? g : {attack: 2, health: 2}; }
function eng50GrantChoices(){ try{ if(!bwDataReady('skill-costs')) bwData('skill-costs').then(()=>{}, ()=>{});   return (SKILL_COSTS_TABLE.actions || []).filter(a=> /^grant\.[a-z]/.test(a.id)).map(a=> a.id.slice(6)).filter(k=> PASSIVE_DEFS.some(p=> p.key === k)); }catch(e){ return []; } }
function eqHardyOf(d){ const e = (d && d.equip) || {}, v = e.hardy != null ? e.hardy : e.lives; return v != null && Number(v) > 0 ? Math.max(1, Math.min(9, Math.round(Number(v)))) : 1; }
function eng25TideN(e){ const v = e && e.tide; return (v === true || !v) ? 1 : Math.max(1, Math.floor(Number(v)) || 1); }
function cardTypes(){ const defs = getCardDefs(); if(cardTypesMemo && cardTypesMemo.defs === defs) return cardTypesMemo;
  const names = new Set(Object.keys(ARCHETYPE_ICON)), n = new Map(), X = typeof BramblewoodTaxonomy !== 'undefined' ? BramblewoodTaxonomy : null;
  Object.values(defs).forEach(d=>{ if(!d || d.token || d.test || d.derivedFrom) return; const up = new Set(); (d.archetypes || []).forEach(a=>{ names.add(a); (X ? X.ancestors(a) : [a]).forEach(k=> up.add(k)); }); up.forEach(k=> n.set(k, (n.get(k) || 0) + 1)); });
  return cardTypesMemo = {defs, list: [...names].sort(), n: a=> n.get(X ? X.key(a) : a) || 0}; }
function maxCopiesForRarity(rarity){ const k = rarity||'common'; if(RARITY_MAX_COPIES[k] != null) return RARITY_MAX_COPIES[k]; const d = typeof RARITY_DEFS !== 'undefined' && RARITY_DEFS.find(x=> x.key === k); return (d && d.as && RARITY_MAX_COPIES[d.as]) || RARITY_MAX_COPIES.common; }
function deckRankLabel(rank){ const rd = typeof RARITY_DEFS !== 'undefined' && RARITY_DEFS.find(r=> r.key === rank); return rd ? rd.label : rank; }
function cardFrameClasses(d, opts){ const kind = cardFrameKind(d, opts), ar = cardFrameArch(d, kind);
  return 'fr-' + kind + (kind === 'unit' && d && d.cardType === 'equipment' ? ' fr-equip' : '') + (ar ? ' ar-' + ar : ''); }
function liveAmountValue(mode, liveCard){
  if(!liveCard) return null;
  if(mode==='attack') return liveCard.atk;
  if(mode==='health') return liveCard.hp;
  return null;
}
function sknew2Mine(ev){ try{ const m = matchState; return !!m && ev.side === (viewerHandPid(m) === 2 ? 'B' : 'A'); }catch(e){ return false; } }
function amoreLiveState(c){ const lc = c ? (currentCardByUidSafe(c.uid) || c) : null; return !lc ? 'single' : lc.amoreBroken ? 'broken' : lc.amoreWith != null ? 'love' : 'single'; }
function ui27Ungated(k){ return ui27UngatedSkills().has(k) || ui27OwnedWithSkill(k); }
function bt3Unpremiered(d){ const m = typeof matchState !== 'undefined' ? matchState : null;
  if(!d._foe || !m || !m.conquestNode || (typeof adminModeEnabled !== 'undefined' && adminModeEnabled)) return [];
  const n = mapNumberOf(m.conquestNode.mapId); return n == null ? [] : Object.keys(d.effects).filter(k=> skillValOn(d.effects[k]) && premiereMapOf(k) > n); }
function cardName(id){ const d = getCardDefs()[id]; return d ? `${d.icon} ${d.name}` : id; }
function persistLocalCardOverlay(){
  try{ invalidateCardDefs(); }catch(e){}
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
function cheat2FightStart(deck){
  const d = {}, lv = {}, missing = [], hero = typeof HERO_ID !== 'undefined' ? HERO_ID : 'hero', defs = typeof getCardDefs === 'function' ? getCardDefs() : {};
  Object.keys(deck || {}).forEach(id=>{ const n = deck[id] | 0; if(n <= 0) return; d[id] = n; if(id === hero || /[~@]/.test(id)) return;
    try{ if(typeof deckCopyEntries === 'function') lv[id] = deckCopyEntries(id, n).map(e=> e.gem ? [e.L, e.gem] : e.L); }catch(e){}
    try{ if(typeof ownedCopiesOf === 'function' && defs[id] && ownedCopiesOf(id) === 0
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
function bwLoopWake(wasHidden){ BW_LOOPS.forEach(L=> L.wake(wasHidden)); }
function getDraftableIds(includeHidden){
  const defs = getCardDefs();
  return Object.keys(defs).filter(id=>!defs[id].token && !defs[id].test && !defs[id].hero && defs[id].cardType!=='materia' && !defs[id].derivedFrom && (includeHidden || !isCardHiddenForPlayer(defs[id])) && !hofBlocked(defs[id], defs));
}
function ui23SnapCollection(m){ if(!m || m._ui23Seen) return; m._ui23Seen = new Set(seenCardIds()); m._ui23Owned = new Set([...(myUnlockedCardIds || [])].concat(Object.keys(myCardCopies || {}).filter(id=> (myCardCopies[id] || []).length))); }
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
function basicPackTier0(d){ packsetOff = true; try{ return basicPackTierOf(d); } finally { packsetOff = false; } }
function packTierCardIds(t, defs){ defs = defs || getCardDefs(); return Object.keys(defs).filter(id=> basicPackTierOf(defs[id]) === t); }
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
function speciesIcon(sp){ return PHYLUM_ICON[speciesPhylum(sp)] || '🧬'; }
function dropOverrideRow(id){ delete ovrOnPage[id]; if(id.startsWith('__cfg:')){ applyCloudCfgRow({id, data: null, deleted: true}); return 'cfg'; } cloudOverrideIds.delete(id); delete liveCards[id]; delete liveDeletes[id]; delete liveTombstones[id]; return 'card'; }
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
function battleMusicVolume(){ return musicLevel(BATTLE_MUSIC_KEY, 0.6); }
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
function en4StatusBadges(c, badges){ if(c && c.gpoison > 0) badges.push(`<span class="abadge gpoison" title="${escapeAttr(TX('ui.en4-gp-tip', {n: c.gpoison, d: c.gpoison}))}">💀${c.gpoison}</span>`); }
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
function skillDefOf(key){ return SKILL_DEFS.find(x=> x.key === key) || PASSIVE_DEFS.find(x=> x.key === key) || null; }
function txTypeOptionsHTML(defs, sel){
  const sig = Object.keys(defs || {}).length + '|' + (adminModeEnabled ? 'A' : '-');
  if(!txTypeMemo || txTypeMemo.sig !== sig) txTypeMemo = {sig, g: txTypeGroups(defs)};
  const g = txTypeMemo.g, opt = o=> `<option value="${escapeAttr(o.name)}" ${sel===o.name?'selected':''}>${ARCHETYPE_ICON[o.name] || PHYLUM_ICON[o.name] || (TAXO && TAXO.isHabitat(o.name) ? '🗺️' : '🌰')} ${escapeHtml(o.name)} (${o.n})</option>`;
  return `<option value="">${escapeHtml(TX('ui.tx-all-types'))}</option>`
    + [['habitats', ()=> TX('ui.tx-type-habitats')], ['animals', ()=> TX('ui.tx-type-animals')], ['other', ()=> TX('ui.tx-type-other')]].map(([k, key])=> g[k].length ? `<optgroup label="${escapeAttr(key())}">${g[k].map(opt).join('')}</optgroup>` : '').join('');
}
function cardInSkillAggregate(d, id){
  const a = skillAggregateOf(id); if(!a || !d) return false;
  let m = cardAggMemo && cardAggMemo.get(d); if(m && id in m) return m[id];
  const M = skillAggregateMembers()[id], e = d.effects || {};
  let hit = [...M.skills].some(k=> cardHasSkill(d, k));
  if(!hit) hit = (Array.isArray(e.triggers) ? e.triggers : []).some(t=> t && (M.actions.has(t.do) || (t.do === 'gain' && a.re.test(String(t.resource || '') + ' gain'))));
  if(cardAggMemo){ if(!m){ m = {}; cardAggMemo.set(d, m); } m[id] = hit; }
  return hit;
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
function nmPartsEm(parts){ let em = 0; for(const p of (parts || [])){ const m = /data-n="(\d+)"/.exec(p); em += m ? (+m[1] > 4 ? 2.1 : .9 * (+m[1]) + .35) : 1.3 * [...String(p).replace(/<[^>]*>/g, '')].length; } return Math.round((em * 1.04 + .2 * Math.max(0, (parts || []).length - 1)) * 100) / 100; }
function cfNum(n, c){ c = [c, String(n).length > 2 ? 'd3' : ''].filter(Boolean).join(' '); return c ? `<span class="${c}">${n}</span>` : String(n); }
function amendNum(now, own){ return cfNum(now, amendCls(now, own)); }
function shieldRunHTML(now, own, magic){
  if(!(now > 0) && !(own > 0)) return '';
  const c = amendCls(now, own), num = now !== 1;
  const label = magic ? `${TX('ui.skn-magic-armor')} ${now}: ${TX('ui.eng9-magic-armor', {n: now})}` : `${skillDefOf('armor').label} ${now}: ${TX('ui.eng9-armor', {n: now})}`;
  return `<span class="ar-run${magic ? ' ar-magic' : ''}${num ? ' is-num' : ''}" data-n="${now}" title="${escapeAttr(label)}" aria-label="${escapeAttr(label)}" role="img">${shieldSVG(c, num ? false : magic)}${num ? `<b class="ar-n">${now}</b>` : ''}</span>`;
}
function castleArmorNow(side){ const m = matchState, pl = m && m.players && m.players[side === 'A' ? 1 : side === 'B' ? 2 : 0]; if(!pl) return 0; return Math.max(0, (pl.hqArmor||0) - ((pl.eng27Fort||{}).armor||0) + ((eng27FortOf(side)||{}).armor||0)); }
function cardChipHTML(d, opts){
  opts = opts || {}; d = d || {}; const [rA, rB] = rarityStops(d.rarity || 'common');
  const nm = opts.mystery ? '?' : (d.name || d.id || '');
  const disc = opts.mystery ? '<span class="cc-disc is-back" data-ico="❓" aria-hidden="true"></span>'
    : `<span class="cc-disc" aria-hidden="true"${d.art ? '' : ` data-ico="${escapeAttr(d.icon || '🃏')}"`}>${d.art ? `<img class="cc-art" src="${escapeAttr(d.art)}" alt="" draggable="false" decoding="async" loading="lazy">` : ''}</span>`;
  const st = opts.stat && !opts.mystery && d.health != null ? `<span class="cc-st" aria-hidden="true">⚔${d.attack || 0} ❤${d.health}</span>` : '';
  const n = opts.n > 1 ? `<b class="cc-n" aria-hidden="true">×${opts.n}</b>` : '';
  return `<span class="card-chip ${rarityTierClass(d.rarity)}${opts.mystery ? ' is-mystery' : ''} ${opts.extraClass || ''}" data-size="chip"${opts.noDefid || opts.mystery || !d.id ? '' : ` data-defid="${escapeAttr(d.id)}"`} role="img" aria-label="${escapeAttr(opts.label || (nm + (opts.n > 1 ? ' ×' + opts.n : '')))}" style="--rarity-a:${rA}; --rarity-b:${rB}" ${opts.attrs || ''}>${disc}<span class="cc-nm">${escapeHtml(nm)}</span>${st}${n}</span>`;
}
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
function mcxMaps(){
  const pr = loadConquestProgress(), all = CONQUEST_MAPS.filter(m=> !m.reserved && m.nodes.length && !m.endless), shown = m=> adminModeEnabled || isMapUnlocked(m, pr);
  const subs = {}; all.filter(m=> m.sub && shown(m)).forEach(m=>{ (subs[m.parent] = subs[m.parent] || []).push(m); });
  return {pr, mains: all.filter(m=> !m.sub && shown(m)), subs};
}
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
function nodeOptionsHTML(mapId, selected){
  const map = CONQUEST_MAPS.find(m=>m.id===mapId); if(!map) return '';
  return map.nodes.filter(n=> !n.virtual && n.deck).map(n=>`<option value="${escapeAttr(n.key)}" ${n.key===selected?'selected':''}>${escapeHtml(n.key)} · ${escapeHtml(n.name)}</option>`).join('');
}
function closeCardEditor(){ return ensureGroup("admin").then(()=> closeCardEditor.apply(this, arguments)); }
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
function cloudAnonRefusedRecently(){ try{ const t = +localStorage.getItem(CLOUD_ANON_REFUSED_KEY); return t > 0 && Date.now() - t < 864e5 && Date.now() >= t; }catch(e){ return false; } }
function deckSyncPull(reason){
  if(!sbClient || !isSignedIn()){ setDeckSyncState('idle'); return Promise.resolve(false); }
  if(deckSyncPulling) return deckSyncPulling;
  setDeckSyncState('syncing');
  deckSyncPulling = (async ()=>{
    try{
      if(deckSyncInFlight) await deckSyncInFlight;
      deckSyncMerging = true;
      const uid = cloudUserId;
      const { data, error } = await (reason === 'load' ? cloudAnswer('decks', uid) : CLOUD_ASK.decks(uid));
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
function authGateModalHTML(reason, opts){
  const reminder = !!(opts && opts.reminder);
  return `<div class="modal auth-gate-modal">
    <div class="modal-head-row"><h2>${reminder ? '🌰 Keep your progress safe' : `🔑 Sign in${reason ? ' '+escapeHtml(reason) : ''}`}</h2>
      <button class="modal-close-btn" id="authGateCloseBtn" aria-label="Close">✕</button></div>
    ${authFormHTML('authGate')}
    ${reminder ? '<button type="button" class="btn ghost small auth-gate-later" id="authGateLaterBtn">Maybe later</button>' : ''}
  </div>`;
}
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
function addEnergyCapsules(n){ try{ localStorage.setItem(ENERGY_CAPSULE_KEY, String(Math.max(0, energyCapsules() + n))); }catch(e){} }
function ui2EnergyPulse(pill){ if(!pill) return; pill.classList.remove('ui2-energy-pulse'); void pill.offsetWidth; pill.classList.add('ui2-energy-pulse'); clearTimeout(pill._ui2T); pill._ui2T = setTimeout(()=> pill.classList.remove('ui2-energy-pulse'), 520); }
function loadCardLevels(){
  try{ const raw = localStorage.getItem('bramblewood_arena_levels'); if(raw) return JSON.parse(raw)||{}; }catch(e){}
  return {};
}
function loadUnlockedCardIds(){
  try{ const raw = localStorage.getItem('bramblewood_arena_unlocked'); if(raw){ const arr = JSON.parse(raw); if(Array.isArray(arr)) return new Set(arr); } }catch(e){}
  return new Set();
}
function pitchAllowedIn(m){ return !m || m.mode==='sandbox' || m.adminTest || adminModeEnabled || pitchingUnlocked(); }
function copyBaseDef(id){ return (typeof CARD_DEFS_BASELINE !== 'undefined' && CARD_DEFS_BASELINE[id]) || (typeof liveCards !== 'undefined' && liveCards[id]) || null; }
function copyBaseLevelOf(id){ return cardBaseLevel(copyBaseDef(id)); }
function copyOrder(id){ const a = myCardCopies[id] || []; return a.map((c, i)=> i).sort((x, y)=> copyLevel(id, a[y]) - copyLevel(id, a[x]) || copyFoilRank(a[y]) - copyFoilRank(a[x]) || x - y); }
function adminAllowed(){ if((LAUNCH_BUILD || BW.packed  ) && !isDevHost()) return false; return isDevHost() || (typeof cloudCardAdmin !== 'undefined' && cloudCardAdmin === true); }
function forgeCreditOf(id, uid){ try{ copyModelOn(); }catch(e){} const c = myForgeCredit[id] || {}; return {dust: Math.max(0, c.dust||0), gold: Math.max(0, c.gold||0)}; }
function levelGateMap(toLevel){ return toLevel >= 11 ? 50 : toLevel >= 10 ? 31 : toLevel >= 9 ? 26 : toLevel >= 5 ? 16 : 0; }
function applyCloudForgeTiers(r){ const ed = (r.deleted || !r.data) ? {} : (r.data.edits || {}); try{ localStorage.setItem(FORGE_TIER_EDITS_KEY, JSON.stringify(ed)); }catch(e){} applyForgeTierEdits(ed); }
function mapEnderNodeOf(mapId){ const m = CONQUEST_MAPS.find(x=> x.id===mapId); return m ? (m.nodes.find(n=> n.ender) || m.nodes.find(n=> n.kind==='boss' || n.kind==='finalboss') || null) : null; }
function castleUnlocked(ch){
  if(ch && ch.drop) return ownedDropCastles().has(ch.id);
  if(!ch || !ch.unlockMap) return true;
  try{ const m = CONQUEST_MAPS.find(x=> x.id===ch.unlockMap); const b = mapEnderNodeOf(ch.unlockMap); return !!(b && (loadConquestProgress().completed||[]).includes(conquestNodeId(m.id, b.key))); }catch(e){ return false; }
}
function castleLevelOf(id){ return Math.max(0, Math.min(CASTLE_LIMIT_MAX, (myCastleLevels && myCastleLevels[id])|0)); }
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
function heroLevelOf(h){ const st = heroXpState(h); return {level: st.level, into: Math.floor(st.into), need: st.need}; }
function heroPointsFree(h){ return heroPointsForLevel(heroLevelOf(h).level) - heroPointsSpent(h); }
function reloadCardSockets(){ try{ invalidateCardDefs(); }catch(e){} try{ const o = JSON.parse(localStorage.getItem(SOCKETS_KEY)||'{}'); myCardSockets = o && typeof o === 'object' ? o : {}; }catch(e){ myCardSockets = {}; } }
function copySocketGem(id, uid){ const m = myCardSockets[id]; const k = m && uid ? m[uid] : null; return k && gemValid(k) ? k : null; }
function socketGemByUid(uid){ if(!uid) return null; for(const id in myCardSockets){ const k = myCardSockets[id] && myCardSockets[id][uid]; if(k && gemValid(k)) return k; } return null; }
function enchantCard(id, kind, uid){ return !!socketApply(id, uid || null, kind); }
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
function sf1ProgressMarkOf(uid, any){ let v = null; try{ v = JSON.parse(localStorage.getItem(SAVEFAST1_PROGRESS_KEY) || 'null'); }catch(e){} v = v || sf1Mem;
  return v && uid && v.uid === uid && typeof v.at === 'string' && v.at && (any || (v.k && !(v.x || []).some(n=> PROGRESS_KEYS.includes(n)))) ? v : null; }
function setDialogueSpeed(v){ try{ localStorage.setItem(DIALOGUE_SPEED_KEY, DIALOGUE_SPEEDS[v] ? v : 'medium'); }catch(e){} }
function stackSync(){ try{
  const $ = id=> document.getElementById(id), dock = $('dialogueDock'), host = $('toastHost'), ban = $('signInBanner'), busy = stackBusy();
  if(host && host.firstElementChild) stackPlace(host);
  if(dock){ dock.classList.toggle('is-under', busy); if(!busy && !dock.classList.contains('is-tip')) stackPlace(dock, dock.querySelector('.dlg-lines')); }
  if(ban) ban.classList.toggle('is-under', busy || !!(dock && dock.querySelector('.dlg-line')) || !stackPlace(ban));
}catch(e){} }
function s1lSeen(k){ return !!loadDialogueFlags()['s1l:' + k]; }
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
function decorPos(mapId, key, fallback){
  const o = (mapLayoutOf(mapId)||{})[key];
  return (o && isFinite(o.x) && isFinite(o.y)) ? {x:+o.x, y:+o.y} : fallback;
}
function areaSpriteOf(key){ return AREA_SPRITE_OF[key] || (/^coop-/.test(String(key)) ? 'dungeon' : null); }
function wandererDealPack(){ const on = getShopPacks().filter(packOnSale); return on[on.length - 1] || null; }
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
function roadCurveLine(mapNo){
  const L = ROAD_CURVE_LINE, x = Math.min(1, Math.max(0, ((Number(mapNo) || 0) - L.from) / (L.to - L.from))), lg = v=> Math.log(v / (1 - v));
  const S = roadCurveSeries(mapNo); if(S){ const p = ((Number(mapNo) || 0) - S.from) / Math.max(1, S.to - S.from), on = ab=> Math.round((ab[0] + p * (ab[1] - ab[0])) * 1000) / 1000, b = on(S.boss);
    return {x, series: S, first: on(S.first), last: on(S.last), miniboss: on(S.miniboss), boss: b, bossLo: Math.max(L.floor, b - ROAD_CURVE_TOL), bossHi: b + ROAD_CURVE_TOL}; }
  const at = ab=> x ? Math.round(1000 / (1 + Math.exp(-(lg(ab[0]) + x * (lg(ab[1]) - lg(ab[0])))))) / 1000 : ab[0], boss = at(L.boss);
  return {x, first: at(L.first), last: at(L.last), miniboss: at(L.miniboss), boss, bossLo: x ? Math.max(L.floor, boss - ROAD_CURVE_TOL) : L.bossBand[0], bossHi: x ? boss + ROAD_CURVE_TOL : L.bossBand[1]};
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
function markFieldRow(key){ if(matchState && (matchState.fxLib || matchState.mode === 'rogue'  )) return false;   const st = fieldRowsSeen(); if(st[key] != null) return false; st[key] = fightSerial(); try{ localStorage.setItem(FIELD_ROWS_KEY, JSON.stringify(st)); }catch(e){} return true; }
function matchFieldKindDefs(m){ try{ return m && m.players ? fieldKindDefsOf(m.players[1] && m.players[1].deckCounts, m.players[2] && m.players[2].deckCounts) : null; }catch(e){ return null; } }
function boonTheme(id){ return TX('ui.pl1-boon-theme-' + id); }
function matchFieldRulesBase(m){ try{ return m && m.mode === 'rogue' && m.rogue && m.rogue.rules ? m.rogue.rules   : m && m.conquestNode ? fightRules(m.conquestNode.mapId, findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId).node) : (m && m.raidFieldRules) || (m && m.arenaRuleset && m.arenaRuleset.rules) || null; }catch(e){ return null; } }
function levelMixDeck(deck, level){
  const mx = levelMix(level), out = []; let carry = 0;
  Object.entries(deck || {}).forEach(([id, k])=>{ k = k | 0; if(k <= 0) return;
    if(!mx.frac){ out.push([id, k, mx.lo]); return; }
    const want = k * mx.frac + carry, hiN = Math.max(0, Math.min(k, Math.round(want))); carry = want - hiN;
    if(k - hiN > 0) out.push([id, k - hiN, mx.lo]); if(hiN > 0) out.push([id, hiN, mx.hi]); });
  return out;
}
function skirmishCurveErrText(e){
  if(e && e.unknownCards) return `Couldn't check this fight: its deck names cards the game doesn't know (${e.unknownCards.join(', ')}). A real fight here would fail too.`;
  return `Couldn't check this fight: ${(e && e.message) || e}.`;
}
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
function edEnemyShownDef(node, id){ return defAtShownLevel(id, edShownLevel(node, id)); }
function mpChanged(kind){ if(kind !== 'status') packIndexReset();   mpListeners.forEach(fn=>{ try{ fn(kind); }catch(e){} }); }
function mpEntry(top){ const e = mapPoolEdits[top]; return mpClean(e && e.pool ? e.pool : ((MAP_POOLS_BASE || {}).maps || {})[top]); }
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
function weekKey(d){ d = d || new Date(); const m = new Date(d.getFullYear(), d.getMonth(), d.getDate()); m.setDate(m.getDate() - ((m.getDay()+6)%7)); return 'W'+localDayKey(m); }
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
function abPool(stage){
  liveRefreshGhosts('autobattle');
  const rec = LiveData.ghosts.autobattle.concat(loadAbGhosts()).filter(g=> g.owner!==myGhostOwnerId() && g.owner!==cloudUserId);
  const key = stage + ':' + Math.floor(Date.now()/(7*24*3600*1000)) + ':' + rec.length + ':' + (LiveData.ghostsAt.autobattle||0);
  if(!_abPoolCache[key]) _abPoolCache[key] = AutoB.opponentPool(getCardDefs(), CHARACTER_DEFS, stage, rec, Date.now());
  return _abPoolCache[key];
}
function castleTileHTML(c, extra){ return `<div class="ab-castle-tile ${extra||''}"><div class="ab-castle-ico">${c.icon||'🏰'}</div><div class="ab-castle-name">${escapeHtml(c.name)}</div><div class="ab-castle-hp">🏰 ${c.health} HP</div><div class="ab-castle-fx">${escapeHtml(castleBlurb(c))}</div></div>`; }
function msUntilNextPvpTicket(){ const t = loadPvpTickets(); return t.count >= PVP_TICKETS_PER_DAY ? null : Math.max(0, (t.at||Date.now()) + PVP_TICKET_REGEN_MS - Date.now()); }
function loadPvpStdDecks(){ try{ return JSON.parse(localStorage.getItem(PVP_STD_DECKS_KEY)||'[]') || []; }catch(e){ return []; } }
function clearAsyncMatchState(){ try{ localStorage.removeItem(ASYNC_MATCH_KEY); }catch(e){} }
function tryResumeAbandonedMatch(){
  return false;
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
function persistNodeEdits(){ try{ localStorage.setItem(NODE_EDITS_KEY, JSON.stringify(nodeEdits)); }catch(e){} }
function markHiddenPopped(keys){ if(!keys.length) return; const st = hiddenState(); keys.forEach(k=> st.popped[k] = Date.now()); saveHiddenState(st); }
function saveJumperState(s){ try{ localStorage.setItem(JUMPER_KEY, JSON.stringify(s)); }catch(e){} }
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
function mfxPlay(cue, el, arg, key){
  if(!mfxSoundOk(key || cue)) return false;
  try{ if(SoundKit[cue]) SoundKit.at(el || 0, ()=> SoundKit[cue](arg)); }catch(e){}
  return true;
}
function mfxSplitLayers(css){
  const out = []; let depth = 0, cur = '';
  for(const ch of css){ if(ch === '(') depth++; else if(ch === ')') depth--; if(ch === ',' && !depth){ out.push(cur.trim()); cur = ''; } else cur += ch; }
  if(cur.trim()) out.push(cur.trim()); return out;
}
function mfxPatch(layer, kind, w, h){
  const el = document.createElement('i'); el.className = 'mfx-patch ' + kind; el._w = w; el._h = h; layer.appendChild(el); return el;
}
function fitFirstClearLabels(){
  document.querySelectorAll('.cnp-rw.is-done').forEach(box=>{
    const lab = box.querySelector('.cnp-rw-label'); if(!lab || !box.offsetWidth) return;
    box.classList.remove('label-tick');
    if(lab.offsetWidth > box.offsetWidth * 0.8) box.classList.add('label-tick');
  });
}
function bal24RefLineHTML(key, weak, m){
  m = m || bal24Mark(key); if(!m || m.mapRef == null) return '';
  const r = BAL24_PRO_MARKS.rule || {}, cut = Math.round((weak ? r.wkStrong : r.skEasy) * 100), pct = Math.round(m.mapRef * 100), bad = !!m.flag, gen = String(BAL24_PRO_MARKS.generated || '').slice(0, 10);
  const tip = TX('ui.ui35-ref-tip', {date: gen || '?'});
  return `<span class="bal24-refline" data-flag="${bad ? m.flag : ''}" data-ref-pct="${pct}" title="${escapeAttr(tip)}"><b>${escapeHtml(TX(weak ? 'ui.ui35-ref-wk' : 'ui.ui35-ref-sk', {pct}))}</b> <span class="bal24-band">${escapeHtml(TX(weak ? 'ui.ui35-ref-cut-wk' : 'ui.ui35-ref-cut-sk', {cut}))}${bad && m.flagRef != null ? ' · ' + escapeHtml(TX('ui.ui35-ref-worst', {pct: Math.round(m.flagRef * 100)})) : ''}</span>${gen ? ` <small class="ui35-ref-date">${escapeHtml(gen)}</small>` : ''}</span>`;
}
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
function dungeonNextTicketMs(){ const d = new Date(); d.setHours(24, 0, 0, 0); return d.getTime() - Date.now(); }
function dungeonRunLost(mapId){
  const map = CONQUEST_MAPS.find(m=> m.id === mapId); if(!isDailyDungeonMap(map)) return 0;
  const best = dungeonBestFloor(mapId), s = loadDungeonTickets(); s.best = s.best || {}; s.best[mapId] = best; saveDungeonTickets(s);
  const p = loadConquestProgress(), ids = new Set(map.nodes.map(n=> conquestNodeId(map.id, n.key))), before = p.completed.length;
  p.completed = p.completed.filter(id=> !ids.has(id)); const wiped = before - p.completed.length;
  if(wiped) saveConquestProgress(p); return wiped;
}
function dungeonsAdminView(){ return (typeof adminModeEnabled !== 'undefined' && adminModeEnabled) || (typeof devModeEnabled !== 'undefined' && devModeEnabled); }
function gdNameOf(d){ return d ? (d.nameKey ? TX(d.nameKey) : (d.name || d.id || '?')) : '?'; }
function gdSeatName(i){ const r = GD.s && GD.s.room, x = r && r.seats[i]; if(!x) return TX('ui.ar3-seat-empty'); return x.cpu ? TX('ui.coop2-cpu-name') : (x.name || TX('ui.ar3-you')); }
function gdEnergyOk(){ if(currentEnergy() >= gdCost()) return true; showToast(TX('ui.ar3-no-energy', {n: gdCost()}), 'warn'); return false; }
function gdSaveRun(m){
  const S = GD.s, T = S && S.T; if(!m || !m.coop || GD.kind !== 'solo' || !T || !S.startMsg || S.closed) return;
  if(m.over || m.resultDecided || T.over){ const sn = loadResumeSnapshot(); if(sn && sn.mode === 'coop') clearResumeSnapshot(); return; }
  try{ localStorage.setItem(RESUME_KEY, JSON.stringify({savedAt: Date.now(), matchUid: matchUidOf(m), mode: 'coop', players: {}, round: Math.max(1, T.round - (T.partStart || 1) + 1),
    gd: {typeId: T.typeId, code: GD.code, energyPaid: GD.energyPaid, start: S.startMsg, log: S.log}})); }catch(e){}
}
function gdNameOfPeer(id){ const r = GD.s && GD.s.room; const i = r ? r.seats.findIndex(x=> x && x.peerId === id) : -1; return i >= 0 ? gdSeatName(i) : 'Player'; }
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
function rarityAtLeastRare(r){
  const d = RARITY_DEFS.find(x=> x.key === r), key = d ? (d.as || d.key) : 'common';
  return RARITY_DEFS.findIndex(x=> x.key === key) >= RARITY_DEFS.findIndex(x=> x.key === 'rare');
}
function cardRewardGotMap(){ try{ const o = JSON.parse(localStorage.getItem(CARD_REWARD_GOT_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; }catch(e){ return {}; } }
function rankEmblemHTML(rank, cls){ return rank ? `<span class="rank-hex rank-${escapeAttr(rank)} ${cls || ''}" role="img" aria-label="${escapeAttr(TX('ui.rw-needs-rank', {rank}))}"><i aria-hidden="true"></i><b aria-hidden="true">${escapeHtml(rank)}</b></span>` : ''; }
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
function pl1NoteSwappedOut(id){ try{ const s0 = pl1SwappedOut(); s0.add(id); localStorage.setItem(PL1_SWAPPED_OUT_KEY, JSON.stringify([...s0].slice(-200))); }catch(e){} }
function openMapSheet(map, node, body){
  const key = node.key; let fought = false, details = false;
  const sh = bwSheet({title: map.name || '', body: fightSheetHTML(map, node, {id: 'mapSheetFight'}), actions: [{label: _t('Details'), ghost: true, keepOpen: false, onClick: ()=>{ details = true; }}],
    onClose: ()=>{ if(fought || matchState) return; if(details){ conquestDetailsKey = key; } else if(conquestSelectedNodeKey === key) conquestSelectedNodeKey = null; if(currentTab === 'play') try{ renderConquestSubTab(body); }catch(e){} }});
  const fb = sh.el.querySelector('#mapSheetFight'); if(fb) fb.addEventListener('click', ()=>{ fought = true; sh.close(); startConquestMatch(map.id, key, {stage: true}); });
  storyBossPrefetch(map.id, node);
}
function raidBossIconHTML(b, fallback){ const art = raidBossArt(b); return art ? `<img class="raid-boss-art" src="${escapeAttr(art)}" alt="">` : ((b && b.icon) || fallback || '🐲'); }
function allRaidDefs(){ const base = RAID_DEFS_BASE.map(d=>{ const e0 = raidDefEdits[d.id]; if(!e0) return d; const e = raidEditScaled(e0, d); const add = RAID_NEW_KEYS.filter(k=> !(k in e) && (k in d)).concat(e.roundsV >= 2 ? [] : Object.keys(RAID_RETIRED_VALUES).filter(k=> e[k] === RAID_RETIRED_VALUES[k] && (k in d) && d[k] !== e[k])); return add.length ? Object.assign({}, e, Object.fromEntries(add.map(k=> [k, d[k]]))) : e; }); Object.keys(raidDefEdits).forEach(id=>{ if(!RAID_DEFS_BASE.some(d=> d.id===id)) base.push(raidEditScaled(raidDefEdits[id], null)); }); return base; }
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
function openRaidRewardCard(id){
  if(!id || !getCardDefs()[id]) return;
  try{ openCardDetail(id); }catch(e){ return; }
  const ov = document.getElementById('cardDetailOverlay'); if(!ov || ov.hidden || !document.querySelector('.fxf-rcs')) return;
  ov.classList.add('rw3-over');
  const mo = new MutationObserver(()=>{ if(ov.hidden){ ov.classList.remove('rw3-over'); mo.disconnect(); } }); mo.observe(ov, {attributes:true, attributeFilter:['hidden']});
}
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
function openRaidEditor(){ return ensureGroup("admin").then(()=> openRaidEditor.apply(this, arguments)); }
function trenchAttackText(a){
  return a.pattern==='column' ? `${escapeHtml(a.name||'Column attack')}: ${a.trenchDmg != null ? a.trenchDmg : (a.dmg||0)  } to a whole column every ${a.every} turn${a.every===1?'':'s'} (telegraphed)`
       : a.pattern==='frontRow' ? `${escapeHtml(a.name||'Sweep')}: ${a.dmg} to every card in the front row every ${a.every} turn${a.every===1?'':'s'}` : escapeHtml(a.name||a.id);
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
function raidReplayReserveCard(m, pid, r, sl, like){
  const rows = m.replayReserve && m.replayReserve[pid], o = rows && rows[r - 1];
  if(!o){ const pl = m.players[pid]; return pl && pl.reserve && pl.reserve[r - 1] ? pl.reserve[r - 1][sl] : null; }
  const uid = o[sl]; if(uid == null) return null; const rc = m.replayCards && m.replayCards[uid]; if(!rc) return null;
  return Object.assign({}, rc.reserveCard || rc, (like && like(uid)) || {}, {slot: Number(sl)});
}
function raidColUnits(pl, eng, col){ return eng.allBoardCards(pl).filter(c=> c.hp > 0 && c.slot === col).concat((pl.reserve||[]).map(row=> row[col]).filter(c=> c && c.hp > 0)); }
function raidAtkDmgText(a){ const {lo, hi} = raidAtkRange(a); return hi > lo ? lo + '–' + hi : String(hi); }
function raidLastTurnBanner(m){
  if(!m) return;
  battleNotice(`<span class="ic-ico" aria-hidden="true">🌊</span><span class="ic-txt">${m.coop ? `<b>${escapeHtml(TX('ui.rb2-last-turn'))}</b>` : `<b>Last turn</b><small>The tide turns after turn ${m.raidRoundCap}: the raid ends then, whatever the brambles’ Health.</small>`}</span>`, {key:'raid', kind:'warn', ms:2600});
}
function raidBestRankOf(def, cycle, g){
  let best = null, won = false; const me = myGhostOwnerId();
  raidOwnAttempts(def, cycle).forEach(a=>{ if(a.owner && a.owner !== me) return; const t = Number(a.at) || 0; if(g && (t < g.start || t >= g.end)) return;
    if(a.overwhelmed) won = true; if(a.rank && (!best || RANK_ORDER.indexOf(a.rank) > RANK_ORDER.indexOf(best))) best = a.rank; });
  return best ? {rank: best, won} : null;
}
function saveTutorial2Done(){ try{ localStorage.setItem(TUTORIAL2_KEY, '1'); }catch(e){} }
function sharedBasicIds(){ const defs = getCardDefs(); return Object.keys(defs).filter(id => defs[id].basic && defs[id].basicSet==='shared').sort(); }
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
function saveTutorialCfg(){ try{ localStorage.setItem(TUTORIAL_CFG_KEY, JSON.stringify(tutorialCfg)); }catch(e){} }
function tutorialPlainDeck(deck, st){ const out = {};
  Object.entries(deck || {}).forEach(([id, n])=>{ let o = null; try{ o = tutorialLevel0Def(id); }catch(e){ o = null; }
    if(o){ matchDefsOverlay[o.id] = o; out[o.id] = (out[o.id] || 0) + n; } else out[id] = (out[id] || 0) + n; });
  return out; }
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
function tutorialCopyLevel0(id){
  try{ if(!copyModelOn()) return; const a = myCardCopies[id] || [], c = a[a.length - 1]; if(!c) return;
    tutorialMarkLevel0(id, c); tutorialHatchlingIfAllZero(id); saveCardCopies(); }catch(e){}
}
function isFactionLevel0Def(d){ return !!(d && d.faction && d.id !== 'wandering-traveller' && !d.token && d.cardType !== 'materia' && d.cardType !== 'equipment'); }
function isBabyLevelDef(d){ return !!(d && d.kind === 'baby' && !d.token && !d.test); }
function eggChoiceQueue(){ try{ const q = JSON.parse(localStorage.getItem(EGG_CHOICE_KEY) || '[]'); return Array.isArray(q) ? q : []; }catch(e){ return []; } }
function eggChoiceBusy(){ try{ if(typeof matchState !== 'undefined' && matchState && !matchState.over) return true; return !!document.querySelector('.modal-overlay'); }catch(e){ return true; } }
async function prefetchFightTicket(mode, nodeKey){
  walletFresh();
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
function legacyStatsAt(b, Lstep){ const g = legacyCardGain(b, Lstep), r = v=> v==null ? v : Math.max(v > 0 ? 1 : 0, Math.round(v * (1 + g))); return {attack: r(b.attack), health: r(b.health)}; }
function bosslvl1Bonus(no){ return bosslvl1StepDust(no >= 1 ? 2 + Math.floor((no - 1) / 10) : 2); }
function bosslvl1Boss(node){
  let m = null; try{ m = node && mapOfNode(node); }catch(e){} if(!m || m.sub || m.endless || m.tower || m.reserved) return null; const no = mapNumberOf(m.id); if(no == null) return null;
  const fl = roadCurveFights(m), hard = fl.filter(n=> roadFightHardness(n) === 1), boss = hard.filter(n=> baseKind(n.kind || 'skirmish') !== 'skirmish').pop() || hard.pop(); if(!boss || boss.key !== node.key) return null;
  const sk = fl.filter(n=> n !== boss && baseKind(n.kind || 'skirmish') === 'skirmish'); if(!sk.length) return null;
  const avg = sk.reduce((t, n)=> t + (roadEnemyLevelExact(n) || 0), 0) / sk.length, lead = skirmishLeadersOf(node, m.id);
  return {ids: lead.length ? lead : [nodeShowcaseId(node)].filter(Boolean), level: Math.max(roadEnemyLevelExact(node) || 0, bosslvl1LevelOf(bosslvl1Exp(avg) + bosslvl1Bonus(no))), avg};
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
function rivalTauntFor(map, node){
  if(node.taunt) return node.taunt;
  const bkd = baseKind(node.kind||''); const kind = /boss/.test(bkd) ? (bkd==='raidboss' ? 'raidboss' : 'boss') : (bkd==='elite' ? 'elite' : 'skirmish');
  const people = node.people || peopleOfDeck(node.deck);
  const pb = PEOPLE_TAUNTS[people] || {};
  const bank = (pb[kind==='raidboss' ? 'boss' : kind] && pb[kind==='raidboss' ? 'boss' : kind].length) ? pb[kind==='raidboss' ? 'boss' : kind] : RIVAL_TAUNTS[kind]; let h = 0; const k = (map ? map.id : '') + ':' + node.key;
  for(let i=0;i<k.length;i++) h = (h*31 + k.charCodeAt(i)) >>> 0;
  return bank[h % bank.length];
}
function ui30SuggPillHTML(key, sugg, early){
  if(!sugg || !sugg.has(key)) return ''; const why = sugg.get(key), tip = TX('ui.ui30-sugg-intro-tip') + (why ? ': ' + why : '');
  return ui28SugPillHTML(tip, !!early && !early.has(key));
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
function ms1Done(){ try{ return JSON.parse(localStorage.getItem(MS1_KEY) || '{}') || {}; }catch(e){ return {}; } }
function mapui2LvOf(mapId){ const r = mapui2Range(mapId); return !r ? null : mapui2Lv && mapui2Lv.mapId === mapId ? mapui2Lv.lv : r.hi; }
function mapui2AtLevel(r, defs, lv){
  if(lv == null) return r; const keysOf = typeof ux8CardSkillKeys === 'function' ? ux8CardSkillKeys : ui18CardSkillKeys;
  return Object.assign({}, r, {ids: r.ids.filter(id=>{ const d = defs[id], x = d && keysOf(d).find(q=> q.key === r.key); return !!x && x.lvl <= Math.max(lv, typeof cardBaseLevel === 'function' ? cardBaseLevel(d) : 0); })});
}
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
function mapskSuggestLord(n){ const o = (SKILL_CLASSES && SKILL_CLASSES.suggestLord) || null, out = new Map(); if(!o) return out;
  if(Array.isArray(o)) o.forEach(e=>{ if(e && e.map === n) out.set(e.id, e); }); else (o[n] || []).forEach(e=> out.set(e && e.id || e, e && e.id ? e : {id: e})); return out; }
function rw3FreeSource(id, d, fi){
  const f = (fi.get(id) || [])[0]; if(f) return {code: f.code};
  if(rw3IsBaby(d) && rw3Want(d) > 0) return {general: true};
  const pt = basicPackTierOf(d); if(pt) return {txt: TX('ui.pk1-in-pack', {n: pt})};
  const k = cardSourceOf(d).kind, em = {nest: '🥚', quest: '🗝️', smith: '⚒️', secret: '❔'}[k]; return em ? {txt: em, tip: cardWhereToGetText(d)} : null;
}
function ui37Save(){ try{ localStorage.setItem(UI37_KEY, JSON.stringify(ui37Picks)); }catch(e){} }
function ui37Arr(a){ return [...new Set((Array.isArray(a) ? a : []).filter(x=> typeof x === 'string' && x))]; }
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
function testKitSig(m){ return [1,2].map(pid=> testKitAllCards(m,pid).map(c=>`${c.uid}:${c.hp}:${c.atk}:${c.poison||0}:${c.bleed||0}:${c.decay||0}`).join(',')).join('|'); }
function testKitRefreshStatus(){ const el = document.getElementById('tkStatus'); if(el && testKit) el.innerHTML = testKitStatusHTML(); }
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
function fxlEntryText(entry){
  if(entry.sd){ const pd = PASSIVE_DEFS.find(p=> p.key === entry.key); const v = (()=>{ const e = (fxLib.sc && fxLib.sc.subjectFx) || {}; try{ return entry.sd.get(e); }catch(_){ return undefined; } })();
    try{ return pd ? skillText(pd, v === undefined ? 2 : v, (fxLib.sc && fxLib.sc.subjectFx) || {}) : entry.sd.desc(v === undefined ? 2 : v, undefined, {}); }catch(e){ return ''; } }
  if(entry.field) return entry.field.text();
  if(entry.group === 'on') return 'Fires ' + entry.desc + '.';
  return entry.desc || '';
}
function fxlBaseDefName(role){ const d = (matchDefsOverlay||{})[FXL_IDS[role]]; return d ? d.name : role; }
function packsetRow(){ const s = packsetState; return {kind: 'pack-set', yes: packsetArr(s.yes), no: packsetArr(s.no), map: s.map || {}, tyes: s.tyes || {}, cuts: s.cuts || {}, tiers: s.tiers || {}}; }
function packsetRowsHTML(){ return ensureGroup("admin").then(()=> packsetRowsHTML.apply(this, arguments)); }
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
function arenaThemeFor(day){ return portentRuleset(dailyPortent(day)); }
function todaysArenaRuleset(d){
  const day = arenaDayNumber(d);
  try{ const forced = localStorage.getItem('bramblewood_arena_ruleset'); const f = ARENA_RULESETS.find(r=> r.id===forced); if(f) return Object.assign({battleMode:'open'}, f); }catch(e){}
  return arenaThemeFor(day);
}
function noteMatchFx(ms, m){
  m = m || (typeof matchState !== 'undefined' ? matchState : null); if(!m) return;
  const until = performance.now() + Math.max(0, ms || 0);
  if(!(m._fxBusyUntil > until)) m._fxBusyUntil = until;
}
function fightSafe(fn, label){ try{ return fn(); }catch(e){ try{ console.error('[fight] ' + (label || 'step') + ' failed', e); dbgJ('error', {where: label || 'step', msg: String(e && e.message || e).slice(0, 300)}); }catch(_){} return undefined; } }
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
function clearFacing(){
  document.querySelectorAll('.board-card.is-facing-src, .board-card.is-faced').forEach(e=> e.classList.remove('is-facing-src','is-faced'));
  document.querySelectorAll('.bf-hp.is-faced').forEach(e=> e.classList.remove('is-faced'));
  const svg = document.getElementById('facingSvg'); if(svg) svg.innerHTML = '';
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
    <div class="bottom-play-row${document.querySelector('.bottom-play-row.is-turn-played') ? ' is-turn-played' : ''}" style="${Object.entries(handVars).map(([k, v])=> k + ':' + v).join(';')}">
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
  ui53PlatesOn();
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
function _rgbOf(s){ let x = /rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:\s*[,/]\s*([\d.]+))?/.exec(s); if(x) return [+x[1], +x[2], +x[3], x[4] != null ? +x[4] : 1];
  x = /color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?/.exec(s); return x ? [x[1]*255, x[2]*255, x[3]*255, x[4] != null ? +x[4] : 1] : null; }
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
function rzClamp(g, z, tx, ty){
  z = Math.max(g.lo > 0 ? g.lo : 1, Math.min(g.zmax, z)); const F = g.F, O = g.O;
  const lim = (lo, hi, F0, F1, t, c)=>{ const a = F1 - O[c] - z * (hi - O[c]), b = F0 - O[c] - z * (lo - O[c]); return (hi - lo) * z <= (F1 - F0) ? (a + b) / 2 : Math.max(a, Math.min(b, t)); };
  return {z, tx: lim(g.L, g.R, F.l, F.l + F.w, tx, 'x'), ty: lim(g.T, g.B, F.t, F.t + F.h, ty, 'y')};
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
function mb2SetSpanLean(sp, scale){
  const x = -sp.mid * sp.pitch * (scale || 1);
  battlefieldLeanX = Math.abs(x) < 0.5 ? 0 : x; battlefieldTilt = 0;
  battlefieldPanLo = Math.min(0, battlefieldLeanX); battlefieldPanHi = Math.max(0, battlefieldLeanX);
}
function rt1Live(c){ const m = matchState; if(!c || !m || !m.players) return null; if(c.ritualBase) return c;
  return [m.players[1], m.players[2]].flatMap(pl=> pl ? [...pl.row.left, ...pl.row.center, ...pl.row.right] : []).find(x=> x && x.uid === c.uid) || null; }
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
function vis4ShieldRect(el, cls){ const t = el.querySelector('.card-tile') || el, c = en2Ctr(t), r = en2Layer('', 'vis4-shield-rect ' + (cls || ''));
  gsap.set(r, {x:c.x, y:c.y, xPercent:-50, yPercent:-50, width:c.w, height:c.h, opacity:0, scale:1}); return {r, c}; }
function vis4PatchShieldFx(){ try{ if(!(window.FX && FX.A) || FX.A.__vis4) return; FX.A.__vis4 = true;
  const at = ()=> matchState && matchState.resolving ? (()=>{ const am = animMs(); return am.windup + am.impactPad; })() : 0;
  FX.A.shieldFlare = function(el){ const ms = at(); setTimeout(()=> vis4ShieldHit(el), ms); return new Promise(r=> setTimeout(r, ms + 700)); };
  FX.A.shieldShatter = function(el){ const ms = at(); setTimeout(()=> vis4ShieldBreak(el), ms); return new Promise(r=> setTimeout(r, ms + 800)); }; }catch(e){} }
function isEvoluteCardApp(d){ const e = (d && d.effects) || {}; return !!(e.evolute || e.evoluteAlpha || e.evoluteOmega); }
function leaderMarkHTML(c, d, pid){ if(!boardIsLeader(c)) return '';
  const tip = TX('ui.ui16-vs-leader');
  return `<span class="leader-mark" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">👑</span>`; }
function trSetCrown(uid, on){ const m = matchState, rc = m && m.replayCards && m.replayCards[uid]; if(rc) rc.crowned = !!on;
  const el = boardCardEl(uid); if(!el) return null; el.classList.toggle('is-crowned', !!on);
  const old = el.querySelector(':scope > .crown-badge'); if(!on){ if(old) old.remove(); return el; }
  if(!old){ const d = getCardDefs()[(rc && rc.defId) || el.getAttribute('data-defid')] || {}; el.insertAdjacentHTML('beforeend', trCrownHTML({crowned: true}, d)); }
  return el; }
function setDangerFrom(v){ try{ localStorage.setItem(DANGER_FROM_KEY, v); localStorage.removeItem(DANGER_STATE_KEY); }catch(e){} }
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
function editorPitchColsOf(){ return ensureGroup("admin").then(()=> editorPitchColsOf.apply(this, arguments)); }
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
function liveSwarmBonus(c){ try{ const m = matchState; if(!(m && m.engine && c)) return 0;
  if(m.replayRows && m.replayCards && m.engine.swarmBonusFromAllies){ const u = c.uid, rc0 = m.replayCards[u], defId = c.defId || (rc0 && rc0.defId);
    for(const pid of [1,2]){ const rr = m.replayRows[pid]; if(!rr) continue; const uids = [...(rr.left||[]), ...(rr.center||[]), ...(rr.right||[])];
      if(!uids.some(x=> String(x) === String(u))) continue;
      const allies = uids.filter(x=> String(x) !== String(u)).map(x=>{ const rc = m.replayCards[x] || currentCardByUid(x); return rc && rc.hp > 0 ? {uid:x, defId: rc.defId, cageOf: rc.cageOf} : null; }).filter(a=> a && a.defId);
      return defId ? m.engine.swarmBonusFromAllies({uid:u, defId, hp:1}, allies) : 0; } }
  return m.engine.swarmBonusOf ? m.engine.swarmBonusOf(m.players, c) : 0; }catch(e){ return 0; } }
function atkLabelHTML(eff, base, d){ return `<i class="sg">${atkGlyphOf(d)}</i>${amendNum(eff, base)}`; }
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
function matchHasPhaseCards(m){ return matchHasDefWhere(m, '_hasPhase', e=> e.nocturnal || e.nocturnalHp || e.diurnal || e.diurnalHp || e.diurnalGrant || e.nocturnalGrant || e.crepuscular || e.crepuscularHp || e.crepuscularGrant   || e.moonborn || e.fullMoon || e.fullMoonGrant || e.transform || e.lantern || e.illuminate); }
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
function ui16LookName(kind, id){ return TX('ui.ui16-' + kind + '-' + ui16LookOf(kind, id).id); }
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
function p3Rival(m){ m = m || matchState; if(!m) return COS.cleanLook(null);
  return m._p3Rival || (m._p3Rival = COS.cleanLook(m.rivalLook || (m.asyncGhost || m.pvpGhost || {}).avatar)); }
function p3Landed(el){
  if(!el || !fxAtLeast('low') || reducedMotion()) return;
  const t = el.querySelector('.card-tile.p3-skin'); if(t){ t.classList.remove('p3-pulse'); void t.offsetWidth; t.classList.add('p3-pulse'); setTimeout(()=> t.classList.remove('p3-pulse'), 400); }
  const a = (p3SideLook(el) || {}).arrival; if(a && window.FX && FX.V && FX.V.cardArrival) FX.V.cardArrival(el, p3Slug(a), p3FxOpts()); }
function p3Farewell(el){
  const f = el && fxAtLeast('low') && !reducedMotion() ? (p3SideLook(el) || {}).farewell : null; if(!f || !window.FX || !FX.V || !FX.V.cardFarewell) return -1;
  const c = FX.V.centre(el.querySelector('.card-tile') || el); if(!c.w) return -1;
  const now = performance.now(), at = Math.max(now, p3FarewellAt), wait = Math.round(at - now); p3FarewellAt = at + 500;
  FX.V.later(()=> FX.V.cardFarewell(c, p3Slug(f), p3FxOpts()), wait); return wait; }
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
function unlockedMapIds(){ const p = loadConquestProgress(); return CONQUEST_MAPS.filter(m=> isMapUnlocked(m, p)).map(m=>m.id); }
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
function creativityTip(n){ return TX('ui.creativity-tip', {n}); }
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
function hasGsap(){ return typeof gsap !== 'undefined'; }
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
function uip1RiseSound(el){ try{ const d = getCardDefs()[uip1DefOf(el)]; if(!d || !uip1Riser(d.id)) return; (d.subtype === 'undead' && SoundKit.boneClatter ? SoundKit.boneClatter : SoundKit.bushRustle || SoundKit.skitterPatter)(); }catch(e){} }
function oreClangVfx(el){ fx7Run(el, 1000, (add, r)=>{ const cx = r.width/2, cy = r.height*.5;
  add('ring', `left:${cx - 30}px; top:${cy - 30}px; --c:#8fb0d8;`, [FX7_C(0, 0, .3, .9), FX7_C(0, 0, 1.5, 0)], {still:true, ms:600, peak:.7});
  for(let i = 0; i < 3; i++){ const dx = (i - 1)*r.width*.26;
    add('ore', `left:${cx - 7}px; top:${cy - 7}px;`, [FX7_C(0, 0, .3, 0), Object.assign(FX7_C(dx*.6, -r.height*.22 - (i % 2)*8, 1.1, 1), {offset:.35, easing:'ease-in'}), Object.assign(FX7_C(dx, -r.height*.02, 1, 1), {offset:.7}), FX7_C(dx, 4, .8, 0)], {ms:760, delay:i*70}); } }); }
function fx9Piece(host, cls, css){ const i = document.createElement('i'); i.className = 'fx9 fx9-' + cls; if(css) i.style.cssText = css; host.appendChild(i); return i; }
function enemyHandCountHTML(p){
  if(!p) return ''; const n = (p.hand || []).length;
  return `<span class="enemy-hand-count${n ? '' : ' is-zero'}" id="enemyHandCount" title="Cards in the enemy's hand: ${n}" aria-label="Enemy hand: ${n} card${n===1?'':'s'}">${n} ✋</span>`;
}
function arrowFlightMs(){ const mult = (matchState && matchState.speedMult) || 1; return Math.max(120, Math.round(380 / mult)); }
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
function raidTideStamp(events, m){
  if(!m || !m.raidFull) return events;
  const hits = (events || []).filter(ev=> ev && ev.type === 'fieldTick' && ev.field === 'crushingHit' && ev.uid != null); if(!hits.length) return events;
  const down = raidTideDown(events), bf = document.getElementById('battlefieldEl'), r = bf ? bf.getBoundingClientRect() : null, mult = Math.max(1, m.speedMult || 1);
  hits.forEach(ev=>{ let w = 0; const el = boardCardEl(ev.uid);
    if(el && r && r.height){ const q = el.getBoundingClientRect(), f = Math.max(0, Math.min(.999, ((q.top + q.height / 2) - r.top) / r.height)); w = Math.floor((down ? f : 1 - f) * RAID_TIDE_WAVES); }
    ev._tideWave = w; ev._fxGap = (Number(ev._fxGap) || 0) + Math.round(w * RAID_TIDE_WAVE_MS / mult); });
  return events;
}
function evadeImpactMs(ev){ const A = animMs(), pa = matchState && matchState.pendingArrow; if(ev._cleave) return A.windup; { const q = quickImpactMs(ev); if(q != null) return q; } if(ev.ranged && pa && String(pa.uid) === String(ev.attUid)) return Math.round(A.windup*0.6) + arrowFlightMs(); return A.windup + (ev.ranged ? A.projectile : A.impactPad); }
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
function w2LiveCreatures(pl){ return ['left','center','right'].some(s=> (pl.row[s]||[]).some(c=> c && !c.gap && c.hp > 0 && !c.cageOf && !((getCardDefs()[c.defId]||{}).archetypes||[]).includes('Structure'))); }
function rainSync(m){
  const bf = document.getElementById('battlefieldEl'); if(!bf || !window.FX || !FX.V || !FX.V.rain) return;
  const covered = !!m && !m.testKit && shadersEnabled();
  const storm = fxAtLeast('med') && !!bf.querySelector(':scope > .fxv-f-storm');
  FX.V.rain(bf, !!m && !m.over && bf.classList.contains('is-raining') && fxAtLeast('low') && !reducedMotion() && !covered && !bf.classList.contains('has-shader') && !storm, m && m.resolving);
}
function en2Knock(el, ang, k){ if(!hasGsap() || !el) return; const t = el.querySelector('.card-tile') || el; k = k || 1; const dx = Math.cos(ang*Math.PI/180)*8*k, dy = Math.sin(ang*Math.PI/180)*8*k;
  gsap.timeline().to(t, {x:dx, y:dy, duration:.06, ease:'power2.out'}).to(t, {x:0, y:0, duration:.4, ease:'elastic.out(1, 0.45)', clearProps:'transform'}); }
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
function av1CineUpkeep(events, m){ const ev = (events || []).find(e=> av1CinePlan(m, av1CineOf(e))); return ev ? av1CinePlay(ev, m) : av1CinePlay(null, m); }
function loadRecentOpponents(){ try{ return JSON.parse(localStorage.getItem(RECENT_OPP_KEY)||'[]') || []; }catch(e){ return []; } }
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
function simMyriadActive(){
  const ids = getMyriadIds();
  if(!ids.length) return false;
  return ['A','B'].every(side=> ids.every(id=> simDecks[side][id]===1) && Object.keys(simDecks[side]).length===ids.length);
}
function forgeCopyBreakdown(id){
  const m = new Map(); ((typeof myCardCopies !== 'undefined' && myCardCopies[id]) || []).forEach(c=>{ const t = forgeCopyTreatment(c); m.set(t, (m.get(t) || 0) + 1); });
  return [...m.entries()].sort((x, y)=> y[1] - x[1]).map(([t, n])=> t + ' ×' + n).join(', ');
}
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
function scaleNodeAt(mapId, key){ return DRAGON_SCALE_NODES.find(n=> n.map===mapId && n.key===key) || null; }
function dropShieldBonus(kind){ kind = kind || 'skirmish'; const b = DROP_SHIELD_BONUS[kind] != null ? DROP_SHIELD_BONUS[kind] : DROP_SHIELD_BONUS[baseKind(kind)]; return b || 0; }
function skirmishOwnDropOdds(mapId, node){
  const ids = skirmishOwnDropIds(node, mapId); if(!ids.length) return null;
  const all = nodeCardDropChance(mapId, node, {repeat:true});
  const own = ids.map(id=> ({id, p: SKIRMISH_OWN_REPEAT_DROP / ids.length}));
  return {all, own, pack: Math.max(0, all - own.reduce((t, x)=> t + x.p, 0))};
}
function forgeRefineIdx(id){ const uid = forgeUid(id); return uid ? copyIndexByUid(id, uid) : bestCopyIndex(id); }
function fuseCreditReach(id, L, credit){
  const c = {dust: Math.max(0, (credit && credit.dust) | 0), gold: Math.max(0, (credit && credit.gold) | 0)}; let to = L | 0;
  if(to < 1) return {to, pct: 0};
  while(to < 10){ const raw = levelUpCostRaw(to, id);
    if(c.dust >= raw.dust && c.gold >= raw.gold){ c.dust -= raw.dust; c.gold -= raw.gold; to++; continue; }
    return {to, pct: Math.max(0, Math.min(1, Math.min(raw.dust ? c.dust / raw.dust : 1, raw.gold ? c.gold / raw.gold : 1)))}; }
  return {to, pct: 0};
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
function villageMenuSet(v){ try{ localStorage.setItem(VL_MENU_KEY, v); }catch(e){} if(v === 'village' && nav3Layout() !== 'A') nav3SetLayout('A'); else{ nav3Apply(); if(currentTab === 'home') renderHome(); } }
function homeGo(tab, sub){
  if(tab === 'play') playSubTab = sub || 'conquest';
  if(tab === 'codex') codexSubTab = sub || 'browse';
  if(tab === 'deck'){ deckSubTab = 'list'; deckHeroView = false; deckOpenBuilderOnce = false; }
  if(tab === 'achievements'){ achvFilter = 'all'; achvTier = ''; achvReward = ''; }
  switchTab(tab);
}
function itemsUsableIn(m){ return !!m && !m.over && ITEM_PVE_MODES.has(m.mode) && !m.testKit && featureUnlockedSafe('fieldkit'); }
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
function tavernBeerHTML(){ const b = myCurrencies.beer||0;
  return `<div class="tv-beer" aria-label="Beer: ${b} of ${BEER_CAP}">${Array.from({length: BEER_CAP}, (_, i)=> `<i class="${i < b ? 'on' : ''}" aria-hidden="true">🍺</i>`).join('')} <span>${b}/${BEER_CAP} Beer</span></div>
    <p class="panel-sub" style="text-align:center; margin:0 0 4px;"><small>A Beer every Monday, and one for each of the first two weekly quest tiers you finish.</small></p>`; }
function deckLeaveGuard(then){
  if(!deckDirty){ then(); return true; }
  const d = getActiveDeck();
  bwChoice({title:TX('dialog.save-your-deck'), body:TX('dialog.you-changed-without-saving', {v1: d ? '“' + d.name + '”' : 'this deck'}),
    choices:[{key:'save', label:TX('dialog.save'), primary:true}, {key:'discard', label:TX('dialog.discard-changes')}, {key:'stay', label:TX('dialog.keep-editing'), ghost:true}]})
  .then(k=>{ if(k==='save'){ commitDeckDraft(); then(); } else if(k==='discard'){ discardDeckDraft(); then(); } });
  return false;
}
function addTentPoles(root){ if(root && !root.querySelector(':scope > .tent-pole')) root.insertAdjacentHTML('afterbegin', '<span class="tent-pole left" aria-hidden="true"></span><span class="tent-pole right" aria-hidden="true"></span>'); }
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
function packCommonShare(no){ if(!(no > 0)) return null; return no < PACK_COMMON_SHARE.length ? PACK_COMMON_SHARE[no] : 30; }
function packMerchant(p){ return p ? FEATURE_SPOTS.find(sp=> sp.merchant && sp.pack === p.id) || null : null; }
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
function adminCurrencyTap(kind){
  if(!adminModeEnabled || !adminAllowed() || !CURRENCY_META[kind]) return null;
  const from = Math.max(0, Math.floor(Number(myCurrencies[kind]) || 0)), to = adminCurrencyTapNext(from);
  myCurrencies[kind] = to; saveCurrencies();
  try{ logTxn({action:'adminCurrencyTap', source:'Admin', currency: kind, before: from, after: to}); }catch(e){}
  return {from, to};
}
function shelfPrice(p, qty){ return qty > 1 ? packSetCost(p, qty) : {gold:p.cost.gold||0, gems:p.cost.gems||0, discount:0}; }
function shopCounterIntoView(c){
  try{ requestAnimationFrame(()=>{ const r = c.getBoundingClientRect(), vh = window.innerHeight || document.documentElement.clientHeight;
    if(r.bottom > vh - 8 || r.top < 0) c.scrollIntoView({block: r.height > vh - 16 ? 'start' : 'end', behavior: reducedMotion() ? 'auto' : 'smooth'}); }); }catch(e){}
}
function nav4Title(tab){ const f = NAV4_TITLE[nav4Of(tab || currentTab)]; return f ? f() : ''; }
function nav4ShopGo(mode){ return ()=>{ const b = currentTab === 'shop' && document.querySelector('[data-nav1shop="' + mode + '"]'); if(b){ b.click(); return; } shopMode = mode; shopSelected = null; switchTab('shop'); }; }
function ux1207TabFades(){ const bars = [...document.querySelectorAll('#appWrap .pb-shortcuts, #appWrap .codex-sub-tabs, #appWrap .play-subtabs')], on = bars.map(e=> e.scrollWidth - e.clientWidth - e.scrollLeft > 6); bars.forEach((e, i)=>{ if(e.classList.contains('has-more') !== on[i]) e.classList.toggle('has-more', on[i]); }); }
function handPoseAt(x, y){
  if(!document.body.classList.contains('bw-in-match')){ handBoxC = null; return handPose(''); }
  const g = handBoxC || (handBoxC = handBox()); if(!g) return handPose('');
  const dx = parseFloat(handVars['--hand-dx']) || 0, cur = document.documentElement.dataset.hand;
  const top = g.t + (cur === 'down' ? 4 : cur === 'up' ? -12 : 0);
  handPose(y >= top && x >= g.l + dx - 12 && x <= g.r + dx + 12 ? 'up' : y < g.bfB ? 'down' : '');
}
function nav3FightSync(){ const fb = document.getElementById('nav3FightBar'); if(!fb) return; const ff = document.getElementById('ffBtn'), sk = document.getElementById('skipZone'), set = (id, f)=>{ const e = fb.querySelector('#' + id); if(e) f(e); };
  set('n3fSpeed', e=>{ e.innerHTML = ff ? ff.innerHTML : '⏩'; e.setAttribute('aria-label', ff ? ff.getAttribute('aria-label') || '' : ''); e.setAttribute('aria-disabled', String(!!ff && ff.getAttribute('aria-disabled') === 'true'));   e.hidden = !ff; });
  try{ fightRailSync(); }catch(e){} set('n3fPass', e=>{ e.textContent = sk ? sk.textContent.replace('⏭', '').trim() : ''; e.hidden = !sk; e.classList.toggle('disabled', !!(sk && sk.classList.contains('disabled'))); });
  fb.querySelectorAll('[data-real]').forEach(b=>{ const r = document.getElementById(b.dataset.real); if(b.id !== 'n3fSpeed' && b.id !== 'n3fPass'){ b.hidden = !r; if(r) b.setAttribute('aria-label', r.getAttribute('aria-label') || r.title || ''); } });
  try{ handCentre(); }catch(e){}   }
function pixelSpriteSVG(kind){
  const P = SHOP_FOLK_PIX[kind]; if(!P) return ''; let r = '';
  P.rows.forEach((row, y)=>{ for(let x = 0; x < row.length;){ const ch = row[x]; let n = 1; while(x + n < row.length && row[x + n] === ch) n++;
    if(ch !== '.' && P.pal[ch]) r += `<rect x="${x}" y="${y}" width="${n}" height="1" fill="${P.pal[ch]}"/>`; x += n; } });
  return `<svg viewBox="0 0 16 ${P.rows.length}" width="100%" height="100%" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
}
function nestState(){ try{ const n = JSON.parse(localStorage.getItem(NEST_KEY)||'{}'); return {nurse: n.nurse || null, eggs: Array.isArray(n.eggs) ? n.eggs : [], built: Number.isFinite(n.built) ? n.built : undefined, ground: n.ground}; }catch(e){ return {nurse:null, eggs:[]}; } }
function nestSlotsOpen(n){ return Math.min(NEST_SLOTS, 1 + nestBuiltCount(n)); }
function nurtureCostFor(id){ const n = id ? (nestSpeciesCounts()[nestSpeciesOf(id)] || 0) : 0; return Object.assign({}, NURTURE_COST, {kibble: Math.min(NURTURE_KIBBLE_CAP, NURTURE_COST.kibble + n)}); }
function nestPicHTML(d, fallback){ return d && d.art ? `<img class="nest-pic" src="${escapeAttr(d.art)}" alt="" draggable="false">` : escapeHtml(fallback || ''); }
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
function packCardReached(d, reach){
  if(reach === Infinity) return true;
  const s = cardSourceOf(d); if(!basicPackTierOf(d) && (s.kind !== 'pack' || Number(s.tier) === 11)) return true;
  { const f = cardFirstMapList(d), pt = f ? null : basicPackTierOf(d); if(f ? reach < f.n : pt && reach < (PACK_TIER_FROM_MAP[pt] != null ? PACK_TIER_FROM_MAP[pt] : packMapRange(pt)[0])) return false; }
  return rarityRevealedForPlayer(d.rarity, reach);
}
function factionPackPool(fp, which){
  const defs = getCardDefs();
  if(which === 'general') return packCardPool(defs, 'basic', false, true  ).filter(id=> !(fp.own && packPoolOf(defs[id]) === fp.own));
  if(fp.kind === 'faction') return faction2SideIds(fp.faction);
  const ofPeople = id=>{ try{ const ps = peopleOfCard(defs[id]); return fp.people === 'folk' ? (ps.size === 0 || ps.has('folk')) : ps.has(fp.people); }catch(e){ return false; } };
  return packCardPool(defs, 'basic', false, true).filter(ofPeople);
}
function factionReceived(st){ st = st || loadFactionPool(); return Math.max(0, +st.received || 0); }
function noteFactionReceived(n, st){ const own = !st; st = st || loadFactionPool(); st.received = factionReceived(st) + Math.max(0, n|0); if(own) saveFactionPool(st); return st.received; }
function faction2Choice(){ let ch = null; try{ ch = loadFactionChoice(); }catch(e){} return ch === 'hummingbirds' || ch === 'both' ? ch : 'otters'; }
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
function ui17BuyAgainState(){ return ensureGroup("pack").then(()=> ui17BuyAgainState.apply(this, arguments)); }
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
function res3LevelRewardName(k){ if(k === 'card') return TX('ui.res3-lt-card'); if(k === 'faction') return (FACTION_PACKS[myFactionPackIdSafe()] || {}).name || TX('ui.res3-lt-faction');
  if(k === 'leaves') return TX('ui.res4-lt-leaves', {gold: RES4_LEVEL_LEAVES.gold, dust: RES4_LEVEL_LEAVES.dust});
  const p = getShopPacks().find(x=> x.id === res4LevelPackId(k)); return p ? p.name : k; }
function res4TrailClaimChest(){
  const st = res4TrailState(); if((st.chests || 0) >= res4TrailChestsReached(st.pts)) return false;
  st.chests = (st.chests || 0) + 1; res4TrailSave(st); res4TrailGrantPack('bonus'); try{ res4TrailRefreshBadges(); }catch(e){} return true;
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
function socialLive(){
  if(!Social.ready || !sbClient || !isSignedIn() || !(Social.rows.length || currentTab === 'friends')) return;
  if(!Social.friendSub) try{
    Social.friendSub = sbClient.channel('bw-me-'+cloudUserId)
      .on('postgres_changes', {event:'*', schema:'public', table:'friendships', filter:`addressee_id=eq.${cloudUserId}`}, p=>{ socialRefresh().then(()=>{ if(p.eventType==='INSERT' && p.new && p.new.status==='pending') showToast(TX('toast.new-friend-request-open-friends-to')); }); })
      .on('postgres_changes', {event:'*', schema:'public', table:'friendships', filter:`requester_id=eq.${cloudUserId}`}, p=>{ socialRefresh().then(()=>{ if(p.eventType==='UPDATE' && p.new && p.new.status==='accepted') showToast(TX('toast.friend-request-accepted'), 'ok'); }); })
      .on('postgres_changes', {event:'INSERT', schema:'public', table:'match_invites', filter:`to_id=eq.${cloudUserId}`}, ()=> socialLoadInvites())
      .on('postgres_changes', {event:'UPDATE', schema:'public', table:'match_invites', filter:`to_id=eq.${cloudUserId}`}, ()=> socialLoadInvites())
      .on('postgres_changes', {event:'UPDATE', schema:'public', table:'match_invites', filter:`from_id=eq.${cloudUserId}`}, p=> onMyInviteUpdated(p.new))
      .subscribe();
  }catch(e){}
  if(socialBuckets().friends.length) try{ gdListenInvites(); }catch(e){}
}
function refreshFriendsBadge(){
  const n = socialBuckets().incoming.length + Social.incomingInvites.length;
  document.querySelectorAll('[data-hometab="friends"] .home-badge').forEach(b=> b.remove());
  if(n>0) document.querySelectorAll('[data-hometab="friends"]').forEach(btn=>{ const s = document.createElement('span'); s.className = 'home-badge'; s.textContent = n; btn.appendChild(s); });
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
function renderFriendsListOnly(){ const el = document.getElementById('frLists'); if(el){ el.innerHTML = friendsListHTML(); } }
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
function marketSellIdx(id){ const i = spendableCopyIdx(id)[0]; return (myCardCopies[id] || []).length > 1 && i != null ? i : -1; }
function placeOverlay(cls, html, ms){
  const f = document.createElement('div'); f.className = cls; f.setAttribute('aria-hidden','true'); f.innerHTML = html || '';
  document.body.appendChild(f); setTimeout(()=> f.remove(), ms || 900);
}
function switchTab(tab, covered){
  walletFresh();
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
      if(v){ if(v.classList.contains('view-fade')){ v.classList.remove('view-fade'); void v.offsetWidth; }   v.classList.add('view-fade'); setTimeout(()=> v.classList.remove('view-fade'), 320); }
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
function currentTimeOfDay(){ return document.body && document.body.dataset.tod || timeOfDay(); }
function splashArtURL(){
  const v = getComputedStyle(document.documentElement).getPropertyValue('--splash-art').trim();
  const m = v.match(/^url\((['"]?)(.*)\1\)$/); return m ? m[2] : '';
}
function mapHeadSeenList(){ try{ const a = JSON.parse(localStorage.getItem(MAP_HEAD_SEEN_KEY) || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } }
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
function mapIsOutdoors(mapId){ const k = (typeof ShaderM !== 'undefined' && ShaderM) ? ShaderM.MAP_KIND[mapId] : 0; return k !== 3 && k !== 6; }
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
function closeAnyOpenSettingsPanel(){
  SETTINGS_OPEN.clear(); settingsFlagSync();
  document.querySelectorAll('.settings-panel').forEach(p=>{
    if(p.hidden) return;
    p.hidden = true;
    const btn = document.getElementById(p.id.replace('settingsPanel','settingsBtn'));
    if(btn){ btn.classList.remove('is-open'); btn.setAttribute('aria-expanded','false'); }
  });
}
function settingsOutsideTap(e){ const t = e.target; if(!SETTINGS_OPEN.size || (t && t.nodeType === 1 && (!t.isConnected || t.closest('.settings-wrap, [data-real="settingsBtnHud"]')))) return; if(performance.now() - settingsChangedAt < 800) return; closeAnyOpenSettingsPanel(); }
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
function rankState(kind, s){
  s = s || rankLoad(); const RK = BramblewoodRank; if(s[kind]) return RK.ensureSeason(s[kind], rankMonth());
  const st = RK.newState(kind, rankMonth()); if(kind === 'collection' && myRating !== RANK_MEAN) st.placement.prior = {mu: Math.max(50, Math.min(600, rankFromRating(myRating))), sd: RK.config().placement.returnSd};
  return st;
}
function rankPoolRating(){ return rankToRating(rankSeek('collection')); }
function rankAtLeastName(r){ const i = BramblewoodRank.config().ladder.names.findIndex(n=> n.toLowerCase() === String(r || '').toLowerCase()), st = rankState('collection'); return i >= 0 && Math.max(st.best | 0, rankLv(BramblewoodRank.shown(st))) > i; }
function rankTake(kind, s, d){
  const note = d.status === 'unknown' ? 'offline' : d.draw ? 'draw' : d.refused === 'fast' ? 'fast' : d.refused || d.status === 'lapsed' ? 'lapsed' : null;
  const out = note || !d.state ? {note: note || 'lapsed'} : rankOut(kind, rankState(kind, s), d.state, d);
  if(d.state) s[kind] = d.state; delete rankHomeAt[kind]; return rankLast(kind, s, out);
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