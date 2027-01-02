
function legacyNodeKey(mapId, key){
  if(mapId === 'mm'){ const m = /^6-MM-(\d+)$/.exec(String(key)); return m ? `mm-${m[1]}` : key; }
  const r = LEGACY_NODE_KEYS_REV[mapId]; return (r && Object.prototype.hasOwnProperty.call(r, key)) ? r[key] : key;
}
function migrateLegacyNodeIds(){
  try{
    const keys = []; for(let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if(k && k.startsWith('bramblewood_')) keys.push(k); }
    keys.forEach(k=>{ try{ const raw = localStorage.getItem(k), v = migrateStoredNodeValue(k, raw); if(v !== raw) localStorage.setItem(k, v); }catch(e){} });
  }catch(e){   }
}
function emojiNudgeStyle(fb){
  try{ const n = EMOJI_NUDGE[String(fb).replace(/️/g, '')]; if(!n || typeof EmojiStyle === 'undefined' || !EmojiStyle || EmojiStyle.active() !== 'fluent') return ''; return ` style="--enx:${n[0]}em;--eny:${n[1]}em"`; }catch(e){ return ''; }
}
function giHunterParts(v, e){ const vs = e && e.hunter ? e.hunterVs : (Array.isArray(v) ? v[0] : null), n = e && e.hunter ? numOr(e.hunter, 1) : (Array.isArray(v) ? numOr(v[1], 1) : 1);
  return {vs: GI_HUNTER_VS.includes(vs) ? vs : 'weak', n}; }
function oneOffTagHTML(){ return ensureGroup("admin").then(()=> oneOffTagHTML.apply(this, arguments)); }
function e22ResName(r){ return ({lumber:()=> TX('ui.e22-res-lumber'), stone:()=> TX('ui.e22-res-stone'), metal:()=> TX('ui.e22-res-metal'), uranium:()=> TX('ui.e22-res-uranium'), pearl:()=> TX('ui.e22-res-pearl'), gold:()=> TX('ui.e22-res-gold'), grace:()=> TX('ui.e22-res-grace'), berry:()=> TX('ui.e22-res-berry')}[r] || (()=> TX('ui.e22-res-lumber')))(); }
function enMigrateCard(c){
  const e = c && c.effects; if(!e || !(e.spellshield != null || (e.transform && typeof e.transform === 'object' && e.transform.name === 'enraged'))) return c;
  const ne = Object.assign({}, e);
  if(ne.spellshield != null){ if(ne.spellshield && ne.spellward == null) ne.spellward = ne.spellshield; delete ne.spellshield; }
  if(ne.transform && ne.transform.name === 'enraged'){ const g = ne.transform.gain; delete ne.transform; ne.rage = true; if(g && typeof g === 'object' && Object.keys(g).length) ne.rageGrant = g; }
  return Object.assign({}, c, {effects: ne});
}
function rarityDef(key){ return RARITY_DEFS.find(r=>r.key===key) || RARITY_DEFS[1]; }
function rarityComposeOf(rank, flag){ const k = typeof BramblewoodBudget !== 'undefined' && BramblewoodBudget.rarityCompose ? BramblewoodBudget.rarityCompose(rank, flag) : rank;
  if(!RARITY_DEFS.some(r=> r.key === k)){ const rd = RARITY_DEFS.find(r=> r.key === rank) || RARITY_DEFS[1]; RARITY_DEFS.push({key:k, label:`${RARITY_FLAG_LABEL[flag] || flag}-${rd.label}`, color:rd.color, special:true, as:rd.key, derived:true}); }
  return k; }
function deckLeaderIds(){ try{ const l = matchLeaderId(); return l ? [l] : []; }catch(e){ return []; } }
function deckRankOkOrWarn(counts, leaders){ const t = deckRankProblemText(counts, leaders); if(!t) return true; showToast(t, 'warn'); try{ SoundKit.deny && SoundKit.deny(); }catch(e){} return false; }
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
function sk3SpellText(sp){
  if(sp.do === 'graveCall') return TX('ui.spell3-grave-call', {cap: sp.cap || 10});
  if(sp.do === 'smokeScreen') return TX('ui.spell3-smoke-screen', {n: sp.amount || 2});
  if(sp.do === 'magnet') return TX('ui.spell3-magnet', {n: sp.amount || 2});
  return null; }
function engsk1208CarrionText(v, e){ const a = e && e.carrionDo && typeof e.carrionDo === 'object' && e.carrionDo.do ? e.carrionDo : null;
  return a ? TX('ui.sk-carrion-do', {action: (triggerDetailText(Object.assign({}, a, {on:'onAnyDeath'})) || a.do).replace(/\.$/, '')}) : TX('ui.sk-carrion', {n: numOr(v, 1)}); }
function skillText(p, v, e){ const f = SKILL_TEXT[p.key], n = p.numberKey ? (e||{})[p.numberKey] : undefined; try{ return f ? f(v, n, e) : p.desc(v, n, e); }catch(_){ return p.desc(v, n, e); } }
function undiscoveredSkillsOf(d){ const e = d && d.effects; if(!e || (typeof adminModeEnabled !== 'undefined' && adminModeEnabled)) return []; const met = skillMetNow(); if(!met) return [];
  return Object.keys(e).filter(k=>{ if(!skillValOn(e[k]) || met.has(k) || UI18_NOT_SKILL.has(k)) return false; return plainSkillDefKeys().has(k); }); }
function plainSkillDefKeys(){ const n = SKILL_DEFS.length + PASSIVE_DEFS.length; if(plainDefMemo && plainDefMemo.n === n) return plainDefMemo.set;
  const set = new Set(); SKILL_DEFS.concat(PASSIVE_DEFS).forEach(p=>{ if(p && p.key && p.label && !p.retired && !p.get) set.add(p.key); }); plainDefMemo = {n, set}; return set; }
function cheat2State(){ const ls = cheat2Ls(); let st = null; try{ st = JSON.parse((ls && ls.getItem(CHEAT2_KEY)) || 'null'); }catch(e){}
  st = st && typeof st === 'object' ? st : {}; if(!st.seal || typeof st.seal !== 'object') st.seal = {}; if(!Array.isArray(st.flags)) st.flags = [];
  st.sent = +st.sent || 0; st.clock = +st.clock || 0; return st; }
function cheat2Seal(key, text){ const st = cheat2State(), h = cheat2Hash(text), a = Array.isArray(st.seal[key]) ? st.seal[key] : [];
  st.seal[key] = [h].concat(a.filter(x=> x !== h)).slice(0, 6); cheat2Put(st); }
function cheat2WalletIssues(w){ const out = []; if(!w || typeof w !== 'object') return out;
  Object.keys(CHEAT2_SANE).forEach(k=>{ if(w[k] == null) return; const v = Number(w[k]); if(!isFinite(v) || v < 0 || v > CHEAT2_SANE[k]) out.push(k); }); return out; }
function cheat2GainIssues(prev, next, granted){ const out = []; if(!prev || !next) return out;
  Object.keys(CHEAT2_GAIN_CAP).forEach(k=>{ const up = (Number(next[k]) || 0) - (Number(prev[k]) || 0) - ((granted || {})[k] || 0); if(up > CHEAT2_GAIN_CAP[k]) out.push({k, up: Math.round(up)}); });
  return out; }
function cheat2OnWalletSave(w, text, trusted){
  cheat2SealCheck();
  if(!trusted && !cheat2AdminOn()){
    const jump = cheat2GainIssues(cheat2Mem.last, w, cheat2Mem.granted); if(jump.length) cheat2Flag('currency-jump', {jump});
    const bad = cheat2WalletIssues(w); if(bad.length) cheat2Flag('wallet-impossible', {kinds: bad, w: cheat2WalletOf(w)});
  }
  cheat2Rebase(w);
  if(text != null) cheat2Seal(CHEAT2_SEALED[0], text);
}
function cheat2OnCopiesSave(copies, text){
  cheat2SealCheck();
  const big = Object.keys(copies || {}).filter(id=> Array.isArray(copies[id]) && copies[id].length > CHEAT2_COPIES_MAX);
  if(big.length && !cheat2AdminOn()) cheat2Flag('copies-impossible', {ids: big.slice(0, 10)});
  if(text != null) cheat2Seal(CHEAT2_SEALED[1], text);
}
function buildCardDefs(){
  Object.keys(liveCards).forEach(id=>{ const lc = liveCards[id], b = CARD_DEFS_BASELINE[id]; if(lc && b && !lc.art && b.art) lc.art = b.art; });
  Object.keys(liveCards).forEach(id=>{ const lc = liveCards[id], b = CARD_DEFS_BASELINE[id]; if(lc && b && lc.levelBonus == null && b.levelBonus) lc.levelBonus = JSON.parse(JSON.stringify(b.levelBonus)); });
  Object.keys(liveCards).forEach(id=>{ const lc = liveCards[id], b = CARD_DEFS_BASELINE[id]; if(lc && b && lc.creatorNote == null && b.creatorNote) lc.creatorNote = b.creatorNote; });
  Object.keys(liveCards).forEach(id=>{ const m = migrateWorthyToBounty(liveCards[id]); if(m !== liveCards[id]) liveCards[id] = m; });
  Object.keys(liveCards).forEach(id=>{ const m = sk1MigrateSiege(liveCards[id]); if(m !== liveCards[id]) liveCards[id] = m; });
  Object.keys(liveCards).forEach(id=>{ const m = enMigrateCard(liveCards[id]); if(m !== liveCards[id]) liveCards[id] = m; });
  Object.keys(liveCards).forEach(id=>{ const m = eng17MigrateHatchling(liveCards[id], CARD_DEFS_BASELINE[id]); if(m !== liveCards[id]) liveCards[id] = m; });
  Object.keys(liveCards).forEach(id=>{ const m = eng23MigrateDelivery(liveCards[id]); if(m !== liveCards[id]) liveCards[id] = m; });
  Object.keys(liveCards).forEach(id=>{ const m = eng35ExpandDef(liveCards[id]); if(m !== liveCards[id]) liveCards[id] = m; });
  Object.keys(liveCards).forEach(id=>{ const m = skaud1RetireDef(liveCards[id]); if(m !== liveCards[id]) liveCards[id] = m; });
  const out = Object.assign({}, CARD_DEFS_BASELINE, liveCards);
  try{ if(typeof myHero!=='undefined' && myHero){ const hd = heroDef(); if(hd) out[HERO_ID] = skaud1RetireDef(hd); } }catch(e){}
  Object.keys(liveDeletes).forEach(id=>{ delete out[id]; });
  if(typeof testKitDefsOverlay!=='undefined' && testKitDefsOverlay) Object.assign(out, testKitDefsOverlay);
  if(myUnlockedCardIds && myUnlockedCardIds.size){
    myUnlockedCardIds.forEach(id=>{ if(out[id] && out[id].locked) out[id] = Object.assign({}, out[id], {locked:false}); });
  }
  Object.keys(out).forEach(id=>{
    const base = out[id]; if(!base || id===HERO_ID) return;
    const b = cardBaseLevel(base), hatch = b > 0 && isHatchling(id), lvl = hatch ? 0 : Math.max(b, Math.min(LIMIT_BREAK_LEVEL, myCardLevels[id]||0));
    if(hatch){ const st = statsAtLevel(base, 0); out[id] = Object.assign({}, base, {attack: st.attack, health: st.health, level: 0, baseLevel: b, hatchling: true}); out[id].effects = effectsAtLevel(base, 0); return; }
    if(lvl === b){ if(base.baseLevel !== b) out[id] = Object.assign({}, base, {baseLevel:b, level:b}); if(lvl < 1 || base.levelSkills) out[id] = Object.assign({}, out[id] || base, {effects: effectsAtLevel(base, lvl)}); return; }
    if(base.attack==null && base.health==null) return;
    const st = statsAtLevel(base, lvl);
    out[id] = Object.assign({}, base, {attack: st.attack, health: st.health, level: lvl, baseLevel: b});
    if(base.levelSkills || base.levelBonus) out[id].effects = effectsAtLevel(base, lvl);
  });
  if(typeof myCardSockets !== 'undefined' && myCardSockets) Object.keys(myCardSockets).forEach(id=>{
    const base = out[id]; if(!base || id===HERO_ID) return;
    let kind = null; try{ kind = socketGemOfBest(id); }catch(e){ kind = null; }
    if(!kind || !gemValid(kind) || !cardHasSocket(base)) return;
    out[id] = Object.assign({}, base, socketGemStats(base, kind));
  });
  Object.keys(myCardPrestige).forEach(id=>{
    const tierIdx = myCardPrestige[id];
    if(!tierIdx || !out[id]) return;
    const tier = PRESTIGE_TIERS[tierIdx-1];
    if(!tier) return;
    out[id] = Object.assign({}, out[id], {prestigeTier: tierIdx, prestigeClass: tier.cssClass, prestigeIcon: tier.icon, prestigeLabel: tier.label});
  });
  Object.keys(out).forEach(id=>{
    const d = out[id];
    if(d.hidden && !d.locked && !(myUnlockedCardIds && myUnlockedCardIds.has(id))) out[id] = Object.assign({}, d, {locked:true});
  });
  Object.keys(out).forEach(id=>{
    const d = out[id];
    if(!(d.hallOfFame && d.hallOfFame.variant==='classic')) return;
    const base = out[d.hallOfFame.baseId];
    if(!base) return;
    const mech = {};
    HOF_MECH_FIELDS.forEach(k=>{ if(base[k]!==undefined) mech[k] = base[k]; else if(d[k]!==undefined) mech[k] = undefined; });
    out[id] = Object.assign({}, d, mech);
  });
  return out;
}
function isCardHiddenForPlayer(d){
  if(d && d.cardType === 'spell' && SPELLS_SHELVED) return true;
  if(!d || d.hidden === false || d.isCastle || d.cardType === 'materia') return false;
  if((myCardCopies && (myCardCopies[d.id]||[]).length)) return false;
  if(myDiscoveredCardIds.has(d.id)) return false;
  if(myUnlockedCardIds && myUnlockedCardIds.has(d.id)) return false;
  return true;
}
function packIndexReset(){ packIdxCache = null; }
function packMapRange(t){ const p = PACK_SCHEDULE.find(x=> x.pack === t); return p ? [p.from, p.to] : [0, -1]; }
function packExtrasList(t){
  try{ if(typeof getShopPacks === 'function'){ const p = getShopPacks().find(x=> (+x.pool || 1) === t && Array.isArray(x.extras)); if(p) return p.extras.filter(x=> typeof x === 'string' && x); } }catch(e){}
  const l = (PACK_EXTRAS_BASE || {})[String(t)]; return Array.isArray(l) ? l.filter(x=> typeof x === 'string' && x) : [];
}
function rw3List(k){ return [...new Set([].concat((rw3State.r || {})[k] || [], (rw3State.f || {})[k] || []))]; }
function rw3Want(d){ const n = (rw3State.n || {})[d.id]; return Math.max(0, Math.min(n == null ? 1 : Math.round(Number(n)) || 0, maxCopiesForRarity(d.rarity || 'common'))); }
function mapNumberOf(mapId){
  if(mapId === 'mtut12') mapId = 'mtut';
  const all = typeof CONQUEST_MAPS!=='undefined' ? CONQUEST_MAPS : [], m = all.find(x=> x.id===mapId); if(!m) return null;
  const main = mainConquestMaps(); const i = main.indexOf(m.sub ? all.find(x=> x.id===m.parent) : m);
  return i < 0 ? null : i;
}
function mapBandStyle(n){ n = Math.max(0, n|0); const t = n <= 20 ? n/20 : Math.min(1, (n - 21)/19); const mix = Math.round(30 + 58*t);
  return `--band:${mapBandColour(n)}; --band-mix:${mix}%;${t > 0.72 ? ' --band-fg:#fbf3e4;' : ''}`; }
function isHofVariant(d){ return !!(d && d.hallOfFame && (d.hallOfFame.variant==='classic' || d.hallOfFame.variant==='antique')); }
async function logTxn(entry){
  entry.at = nowIso();
  entry.source = entry.source || 'Codex';
  if(!dbHandle){ localTxns.unshift(entry); if(localTxns.length>300) localTxns.pop(); persistLocalTxns(); return; }
  try{ await dbHandle.collection('txns').add(entry); }catch(e){   }
}
async function net1OvrSnaps(rows){
  const ids = rows.filter(r=> r && r.deleted && typeof r.id === 'string' && !r.id.startsWith('__cfg:')).map(r=> r.id);
  if(!ids.length) return rows;
  const { data, error } = await sbClient.from('card_overrides').select('id, deleted_snapshot').in('id', ids);
  if(error || !Array.isArray(data)) throw error || new Error('no snapshots');
  const m = {}; data.forEach(s=>{ if(s && s.id) m[s.id] = s.deleted_snapshot; });
  return rows.map(r=> ids.includes(r.id) ? Object.assign({}, r, {deleted_snapshot: m[r.id] == null ? null : m[r.id]}) : r);
}
function applyOverridesCopy(){
  try{ const c = JSON.parse(localStorage.getItem(NET1_OVR_CACHE_KEY) || 'null'); if(!c || c.build !== NET1_OVR_FMT || !c.rows) return; const rows = Object.values(c.rows);
    rows.forEach(r=>{ try{ applyOverrideRow(r); }catch(e){} }); ovrSince(rows); }catch(e){}
}
function applyCloudNodeEdits(mapId, r){
  const localAt = (nodeEdits[mapId] && nodeEdits[mapId]._localAt) || 0, cloudAt = Date.parse(r.updated_at || '') || 0;
  if(localAt && localAt > cloudAt){ setTimeout(()=>{ if(cloudCardAdmin) publishNodeEdits(mapId); }, 4000); return; }
  if(r.deleted || !r.data || !r.data.edits) delete nodeEdits[mapId]; else nodeEdits[mapId] = migrateNodeEditSet(mapId, r.data.edits);
  persistNodeEdits();
  try{ applyNodeEdits(); if(document.getElementById('conquestCanvas') && !conquestLayoutEdit) renderPlay(); }catch(e){}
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
function bwBand(){ return bwSoundFile().then(()=> Sound3.hold()); }
function ambienceFlavorForMatch(m){ const id = m && m.conquestNode && m.conquestNode.mapId; return id && MATCH_AMBIENCE_FLAVOR.has(id) ? id : null; }
function ambienceFx(mapId, o){
  o = o || {}; const k = (typeof BramblewoodShaders!=='undefined' && BramblewoodShaders.MAP_KIND) ? BramblewoodShaders.MAP_KIND[mapId] : null;
  return {bed: BED_OF[MAP_BIOME_OF[mapId]] || null, rain: !!o.rain, storm: !!o.sandstorm, glass: !!o.glass, sand: !o.rain && (AMB_SAND_BIOMES.has(MAP_BIOME_OF[mapId]) || !!o.sandstorm),
    rumble: AMB_RUMBLE_KINDS.has(k) || mapId === 'm22', fog: !!o.fog || MISTY_MAPS.has(mapId)};
}
function ambienceFxForMatch(m){
  const fr = (m && matchFieldRules(m)) || {}, fe = (m && fieldEffectOf(m)) || null; let rain = false;
  try{ rain = (typeof loadAtmosphere==='function' && loadAtmosphere()==='rain') || matchIsRainy(m) || fe === 'rain' || fe === 'thunderstorm'; }catch(e){}
  const fx = ambienceFx(m && m.conquestNode && m.conquestNode.mapId, {rain, sandstorm: !!fr.sandstorm || !!fr.glassStorm || fe === 'sandstorm', glass: !!fr.glassStorm, fog: !!(fr.misty || fr.fog) || fe === 'fog'});
  fx.wind = ['frozen', 'freezing', 'icefall'].includes(fe); fx.embers = ['heatwave', 'wildfire', 'scorched', 'immolation'].includes(fe); fx.insects = fe === 'swampFever'; fx.surf = !!(fr.highTide || fr.permaTide || fr.tide);
  return fx;
}
function syncMatchAmbience(m){
  const fx = ambienceFxForMatch(m);
  Ambience.play(ambienceKindForMatch(m), ambienceFlavorForMatch(m), fx);
  if(m && m.round !== m._ambRound){ m._ambRound = m.round; if(fx.rumble) Ambience.roundStart(m.round || 1); }
}
function uiStickyAll(){ try{ const o = JSON.parse(localStorage.getItem(UI_FILTERS_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; }catch(e){ return {}; } }
function fxLevel(){ return ui27Away() ? 'none' : fxLevelShown(); }
function fxExplicit(){ try{ return FX_ORDER.includes(localStorage.getItem(FX_KEY)); }catch(e){ return false; } }
function fxAtLeast(l){ return FX_ORDER.indexOf(fxLevel()) >= FX_ORDER.indexOf(l); }
function mapCovered(){ const n = performance.now(); if(n - mapCoverAt > 250){ mapCoverAt = n; try{ mapCoverV = !!document.querySelector('.modal-overlay:not([hidden]), .ds2-overlay, #packOpenOverlay:not([hidden]), .rr-stage, .way-scene, .pz-screen'); }catch(e){ mapCoverV = false; } } return mapCoverV; }
function installFxStylePicks(){
  const FX = window.FX; if(!FX) return;
  const ids = new Set(); Object.values(FX_STYLE_PICKS).forEach(t=> Object.keys(t).forEach(k=> ids.add(k)));
  ids.forEach(id=>{
    const [b, name] = id.split('.'), M = FX[b]; if(!M || typeof M[name] !== 'function' || M[name].fxStyled) return;
    const base = M[name];
    const styled = function(){ const v = (FX_STYLE_PICKS[fxStyle()] || {})[id], f = v && M[name + '_' + v]; return (typeof f === 'function' ? f : base).apply(this, arguments); };
    Object.assign(styled, base); styled.fxStyled = true; styled.classic = base; M[name] = styled;
    Object.keys(M).forEach(k=>{ const t = M[k]; if(t && typeof t === 'object' && !Array.isArray(t)) Object.keys(t).forEach(j=>{ if(t[j] === base) t[j] = styled; }); });
  });
}
function artWarmAffordsAll(){
  try{ const c = navigator.connection; if(!c) return !(window.matchMedia && matchMedia('(pointer: coarse)').matches); return !(c.saveData || c.type === 'cellular' || /(^|-)(2g|3g)$/.test(c.effectiveType || '')); }catch(e){ return true; }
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
function artPosOf(d){ const v = d && d.artPosY; if(v === undefined || v === null || v === '') return null; const n = Math.round(Number(v)); return Number.isFinite(n) && n !== 50 ? Math.max(0, Math.min(100, n)) : null; }
function cardIcoHTML(d, lazy){
  if(d && d.art){
    if(lazy) return `<img class="card-art-img" src="${d.art}"${artPosStyle(d)} alt="${escapeAttr(d.name||'')}" draggable="false" decoding="async" loading="lazy" onerror="bwArtFail(this)"><span class="ico-emoji-fallback" style="display:none">${escapeAttr((d && d.icon) || '❔')}</span>`;
    const icon = escapeAttr((d && d.icon) || '❔');
    return `<img class="card-art-img" src="${d.art}"${artPosStyle(d)} alt="${escapeAttr(d.name||'')}" draggable="false" decoding="sync" loading="eager" onerror="bwArtFail(this)"><span class="ico-emoji-fallback" style="display:none">${icon}</span>`;
  }
  if(d && Array.isArray(d.archetypes) && d.archetypes.includes('Shadow')) return `<span class="ico-shadow">${d.icon || '❔'}</span>`;
  return (d && d.icon) || '❔';
}
function biomeClass(d){
  const tags = archetypesOf(d);
  if(tags.includes('River')) return 'biome-river';
  if(tags.some(t=>FOREST_BIOME_TAGS.includes(t))) return 'biome-forest';
  if(tags.some(t=>STEEL_BIOME_TAGS.includes(t))) return 'biome-steel';
  if(tags.some(t=>FROST_BIOME_TAGS.includes(t))) return 'biome-frost';
  if(tags.includes('Volcanic')) return 'biome-volcanic';
  if(tags.includes('Desert')) return 'biome-desert';
  return '';
}
function art19Css(){
  if(document.getElementById('art19Css')) return;
  const bf = [...ART19_BF].flatMap(id=> [`.battlefield.bf19-${id}{--bf-art:url(${artUrl('battlefields/' + id)})}`].concat(Array.from({length: ART19_BF_ALT[id] || 0}, (_, k)=> `.battlefield.bf19-${id}-${k + 2}{--bf-art:url(${artUrl('battlefields/' + id + '-' + (k + 2))})}`)));
  const gr = [...ART19_BF].filter(id=> ART_V['grounds/' + id] || TENT_FLOOR.has(id)).map(id=> `.battlefield.bfg-${id}{--bf-ground:url(${TENT_FLOOR.has(id) ? artUrl('tentative/floor-' + id) : artUrl('grounds/' + id)})}`);
  const fr = [...new Set(Object.values(ART19_FRAME))].map(f=> `.battlefield.bff-${f}{--bf-frame:url(${artUrl('boardframes/' + f)})}`);
  const s = document.createElement('style'); s.id = 'art19Css'; s.textContent = bf.concat(fr, gr).join('\n'); document.head.appendChild(s);
}
function archMarkHTML(d, waitShown, live){
  if(!d || d.isCastle || d.field || d.cardType==='materia') return '';
  const key = cardArchetypeKey(d); if(!key) return '';
  if(cardFrameArch(d, cardBackingKind(d))) return '';
  let [t, icon] = CARD_ARCHETYPE_MARK[key];
  const ww = !waitShown ? 0 : live ? 24 : (Math.min(3, Math.max(1, d.wait|0)) * 11 + 14);
  return `<div class="archmark ${waitShown ? 'with-wait' : ''}" style="--ww:${ww}px" title="${escapeAttr(t + ' archetype')}" aria-hidden="true">${icon}</div>`;
}
function ownDefOf(d){ return d && d.derivedFrom && (d.granted || String(d.id).includes('~dv')) ? getCardDefs()[d.derivedFrom] || d : d; }
function armorRowHTML(now, own, magic, ownMagic){ const h = shieldRunHTML(now, own, false) + shieldRunHTML(magic, ownMagic, true); return h ? `<span class="armor-row">${h}</span>` : ''; }
function armorRowOf(d, live){
  const e = (maskHiddenSkills(d).effects) || {}, o = (ownDefOf(d).effects) || {};
  if(d._foe && ['armor', 'magicArmor'].some(k=> (d.effects||{})[k] && !e[k])) return '';
  const own = armorN(o.armor), ownM = armorN(o.magicArmor);
  return armorRowHTML(live ? live.armor : armorN(e.armor), e.armor === undefined && !live ? 0 : own, live ? live.magic : armorN(e.magicArmor), e.magicArmor === undefined && !live ? 0 : ownM);
}
function eng28FightDark(){ try{ const m = matchState; if(!m) return false; if(matchDarkLevel(m)) return true;
  return [1, 2].some(pid=> m.players && m.players[pid] && ['left', 'center', 'right'].some(sd=> (m.players[pid].row[sd] || []).some(c=> c && c.hp > 0 && ((getCardDefs()[c.defId] || {}).effects || {}).castDarkness))); }catch(e){ return false; } }
function eng28PipTip(k, v, e, num){ const p = skillDefOf(k); if(!p || !p.label) return ''; try{ return p.label + (num !== '' ? ' ' + num : '') + ': ' + skillText(p, v, e); }catch(_){ return p.label; } }
function cxSideClose(now){
  if(!cxSide) return; const {el, key} = cxSide; cxSide = null;
  document.documentElement.classList.remove('cx-side-open');
  el.classList.remove('sd-ov'); el.inert = true;
  if(now === true || cxSideStill()) el.remove(); else setTimeout(()=> el.remove(), 270);
  cxSideMark();
  if(now !== true) cxSideRelayout(key);
}
function skillRowHTML(){ return ensureGroup("admin").then(()=> skillRowHTML.apply(this, arguments)); }
function cloudPendingChanged(){ try{ ui12RefreshFrontLock(); }catch(e){} }
function refreshAccountUI(){
  const signedIn = isSignedIn();
  if(signedIn) hideSignInBanner();
  const chip = document.getElementById('accountChip');
  if(chip){
    chip.hidden = false;
    chip.classList.toggle('signed-in', signedIn);
    const txt = document.getElementById('accountChipText');
    if(txt){ if(signedIn) txt.textContent = cloudUserLabel || 'Signed in'; else txt.innerHTML = '<span class="acc-long">Guest · </span>Sign in'; }
    chip.setAttribute('aria-label', signedIn ? (cloudUserLabel || 'Signed in') : 'Sign in');
    chip.title = signedIn ? `Signed in${cloudUserEmail ? ' as '+cloudUserEmail : ''}. Click to open Profile.` : 'Guest: progress is saved on this device only. Click to sign in.';
  }
  const line = document.getElementById('entranceAccountLine');
  if(line){
    line.hidden = !signedIn;
    line.innerHTML = signedIn ? `${cloudUserAvatar ? `<img src="${escapeAttr(cloudUserAvatar)}" alt="" referrerpolicy="no-referrer">` : '✅'} <span>Signed in as ${escapeHtml(cloudUserLabel || cloudUserEmail || 'your account')}</span>` : '';
  }
  const entranceBtn = document.getElementById('entranceSignInBtn');
  if(entranceBtn) entranceBtn.hidden = signedIn;
  const nameInput = document.getElementById('loginNameInput');
  if(signedIn && nameInput && !nameInput.value && cloudUserLabel && cloudUserLabel!==cloudUserEmail){
    nameInput.value = cloudUserLabel.split(' ')[0].slice(0,24);
  }
}
function showToast(message, kind, o){
  const host = document.getElementById('toastHost'), up = host && host.firstElementChild, q = {message, kind, at: Date.now(), road: !matchState, scene: !!document.querySelector('.way-scene')  , reply: /^(click|change|input|keydown)$/.test((window.event || {}).type), tab: o && o.tab, still: o && o.still};
  if(up && !up._out && up._q.message === message){ up._at = Date.now(); toastTurn(); return; }
  if(toastQ.some(x=> x.message === message)) return; if(up && toastUrgent(kind) && !toastUrgent(up._q.kind)) toastCut(up);
  if(toastUrgent(kind)) toastQ.unshift(q); else toastQ.push(q); toastTurn();
  while(toastQ.length > 3) toastQ.splice(Math.max(0, toastQ.findIndex(x=> !toastUrgent(x.kind))), 1);
}
function toastShow(q){
  const message = q.message, kind = q.kind;
  let host = document.getElementById('toastHost');
  if(!host){ host = document.createElement('div'); host.id = 'toastHost'; host.className = 'toast-host'; document.body.appendChild(host); }
  host.classList.toggle('at-top', !!document.querySelector('.winloss-overlay'));
  const t = document.createElement('div');
  t.className = 'toast' + (kind ? ' toast-'+kind : ''); t._q = q; t._at = Date.now();
  t.setAttribute('role', 'status');
  t.textContent = message;
  host.appendChild(t);
  try{ fxHook('toast', t, message, kind); }catch(e){}
  requestAnimationFrame(()=> t.classList.add('show')); stackSync(); toastTurn();
}
async function cloudLook(gap){
  const uid = cloudUserId; if(!sbClient || !isSignedIn() || !cloudSyncSettled() || document.hidden || cloudLooking || Math.abs(Date.now() - cloudLookAt) < (gap || 0)) return;
  cloudLooking = true; cloudLookAt = Date.now();
  try{
    const { data: d, error } = cloudJoined ? await cloudMe(uid, CLOUD_LOOK) : {error: {code: 'off'}}; if(uid !== cloudUserId) return;
    if(cloudCannot(error)){ cloudJoined = false; await Promise.all([sbClient.from('profiles').update({last_seen_at: new Date().toISOString()}).eq('id', uid), deckSyncPull('wake'), walletRead()]); return; }
    if(error || !d) return;
    const w = cloudOne(d.wallet), rec = walletRec(uid); if(w && rec && walletAt(w.updated_at) === walletAt(rec.at) && walletSame(rec.b, w)) walletSeenAt = Date.now();
     else if(w && rec && !cloudCurPushInFlight) walletRead();
    const seen = deckSyncRead(deckSyncKey(DECK_SYNC_SEEN_KEY)), there = (d.decks || []).filter(x=> !x.deleted_at);
    if(there.length !== Object.keys(seen).length || there.some(x=> Number(seen[x.id]) !== Date.parse(x.updated_at)) || (d.decks || []).some(x=> x.deleted_at && (myDecks || []).some(m=> m.id === x.id))) deckSyncPull('wake');
    else if(deckSyncDirty || deckSyncPending(myDecks, seen).length || Object.keys(deckSyncRead(deckSyncKey(DECK_SYNC_TOMBS_KEY))).length) deckSyncFlush();
    const sig = l=> l.map(x=> x.id + x.status).sort().join(), rows = (d.asked || []).concat(d.got || []);
    if(Social.ready && sig(rows) !== sig(Social.rows)){ const asks = (d.got || []).some(x=> x.status === 'pending' && !Social.rows.some(y=> y.id === x.id)); await socialRefresh(); if(asks) showToast(TX('toast.new-friend-request-open-friends-to')); }
    if(cloudGood(d.invites).some(x=> !Social.incomingInvites.some(y=> y.id === x.id))) socialLoadInvites();
  }catch(e){}finally{ cloudLooking = false; }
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
async function cloudSignOut(){
  try{ await Promise.race([Promise.all([cloudPushCurrencies(), cloudPushCardLevels(), cloudPushDecks(true)]), new Promise(res=> setTimeout(res, 3000))]); }catch(e){}
  if(sbClient){ try{ await sbClient.auth.signOut({scope:'local'}); }catch(e){} }
  try{ Object.keys(localStorage).filter(k=> /^sb-.*-auth-token/.test(k)).forEach(k=> localStorage.removeItem(k)); }catch(e){}
  resetCloudIdentity();
  refreshAuthGateUI();
}
function walletPut(v){ walletMem = v; try{ if(v) localStorage.setItem(WALLET_KEY, JSON.stringify(v)); else localStorage.removeItem(WALLET_KEY); }catch(e){ try{ localStorage.removeItem(WALLET_KEY); }catch(e2){} } }
function walletMine(cur, uid, load){
  const rec = walletRec(uid); if(!rec || rec.no) return false;
  if(load){ let t = null; try{ t = localStorage.getItem(WALLET_TEXT_KEY); }catch(e){} if(!t || rec.t !== t) return false; }
  const at = walletAt(cur.updated_at), k = at && [{at: rec.at, w: rec.b}].concat(rec.s).find(x=> walletAt(x.at) === at);
  return !!k && walletSame(k.w, cur);
}
function walletLeft(g, was, is){ const o = {}; Object.keys(g || {}).forEach(k=>{ o[k] = Math.max(0, (Number(g[k]) || 0) - Math.max(0, (Number(is[k]) || 0) - (Number(was[k]) || 0))); }); return o; }
function walletKnow(cur, uid){ const rec = walletRec(uid); walletSeenAt = Date.now(); walletPut({uid, at: cur.updated_at, b: walletRow(cur), s: rec && walletAt(rec.at) === walletAt(cur.updated_at) ? rec.s : [], g: rec ? walletLeft(rec.g, rec.b, cur) : null, t: rec ? rec.t : null}); }
function cloudShardsColumnMissing(error){ return !!error && (/raid_shards/i.test(error.message || '') || error.code === 'PGRST204' || error.code === '42703'); }
async function sync2BeforePush(ids){
  const uid = cloudUserId, got = []; if(typeof copiesOtherTab === 'function' && copiesOtherTab()) return false;
  let held = null; try{ held = localStorage.getItem(SYNC2_BASE_KEY + ':' + uid); }catch(e){ return false; }
  { const want = new Set(ids), { data, error } = ids.length > 100 ? await cloudCardRows(uid, 'card_id, level, copies')
      : await sbClient.from('player_card_unlocks').select('card_id, level, copies').eq('profile_id', uid).in('card_id', ids);
    if(error || !Array.isArray(data) || uid !== cloudUserId) return false;
    got.push(...data.filter(r=> r && want.has(r.card_id))); }
  try{ if(localStorage.getItem(SYNC2_BASE_KEY + ':' + uid) !== held) return false; }catch(e){ return false; }
  try{ if(!copyModelOn()) return false; if(cloudApplyCopyLevels(got, sync2BaseRead(uid))) saveCardLevels(true); }catch(e){ return false; }
  const sent = net1CardSent(); got.forEach(r=>{ if(r && r.card_id) sent.set(r.card_id, net1CardRowKey(r)); }); sync2BaseHold(got, false, uid);
  return true;
}
function deckSyncRead(key){ try{ const v = JSON.parse(localStorage.getItem(key) || 'null'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }catch(e){ return {}; } }
function deckStable(v){ if(Array.isArray(v)) return '[' + v.map(deckStable).join(',') + ']'; if(v && typeof v === 'object') return '{' + Object.keys(v).sort().map(k=> JSON.stringify(k) + ':' + deckStable(v[k])).join(',') + '}'; return JSON.stringify(v === undefined ? null : v); }
function cloudPushRating(){
  if(!sbClient || !isSignedIn() || !cloudSyncSettled()) return;
  return sbClient.from('profiles').update({ rating: myRating }).eq('id', cloudUserId).then(()=>{}, ()=>{});
}
async function cloudSignInWithGoogle(){
  if(!sbClient) await cloudLib();
  if(!sbClient) throw new Error('Cloud sync is not available right now.');
  fix3RememberAuthReturn();
  const { error } = await sbClient.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.href.split('#')[0] } });
  if(error) throw error;
}
function refreshAuthGateUI(){
  refreshAccountUI();
  if(currentTab==='profile') renderProfile();
  if(currentTab==='shop') renderShop();
  if(currentTab==='play' && playSubTab==='raid' && !matchState && document.getElementById('playSubBody')) renderRaidSubTab(document.getElementById('playSubBody'));
}
function tutorialFullyDone(){
  if(!loadTutorialDone()) return false;
  if(typeof matchState!=='undefined' && matchState && matchState.mode==='tutorial') return false;
  for(const id of ['factionScreen','tutorialDeckPickerScreen','splashScreen']){
    const el = document.getElementById(id);
    if(el && !el.hidden) return false;
  }
  return true;
}
function raidShardsClean(v){ const out = {}; if(v && typeof v === 'object' && !Array.isArray(v)) Object.keys(v).forEach(k=>{ const n = Math.floor(Number(v[k])); if(k && n > 0 && isFinite(n)) out[String(k).slice(0, 64)] = n; }); return out; }
function placeStamina(where){ const P = STAMINA_PLACES[where]; return P ? staminaSteps(P.key, P.costs.length) : 0; }
function msUntilNextEnergyTick(){
  const s = settleEnergy();
  if(s.current >= energyMax()) return null;
  return Math.max(0, ENERGY_REGEN_MS - (Date.now() - s.lastRegenAt));
}
function refreshEnergyButtons(){ const e = currentEnergy(); document.querySelectorAll('button[data-energy-cost]').forEach(b=>{ const short = e < (+b.dataset.energyCost||0); b.disabled = !!b.dataset.edLocked;   b.classList.toggle('is-energy-short', short); if(short || b.dataset.noKeys) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled'); }); }
function currentRaidPoints(){ return settleRaidPoints(); }
function statsBeyondLevel(d, L){
  const cap = cardMaxLevel(d) === 10 ? 11 : cardMaxLevel(d); L = L|0;
  if(L <= cap) return statsAtLevel(d, L);
  let from = cap, st = statsAtLevel(d, cap);
  for(let l = L; l > cap; l--){ const ov = d.levelStats && (d.levelStats[l] || d.levelStats[String(l)]); if(ov){ from = l; st = {attack: ov.attack != null ? ov.attack : st.attack, health: ov.health != null ? ov.health : st.health}; break; } }
  st = Object.assign({}, st);
  for(let l = from + 1; l <= L; l++){ const atk = st.attack != null && (st.health == null || hashStr(`${d.id}:lv${l}`) % 2 === 0); if(atk) st.attack += 1; else if(st.health != null) st.health += 1; }
  return st;
}
function getCardLevel(defId){ if(isHatchling(defId)) return 0; const d = (typeof CARD_DEFS_BASELINE!=='undefined' && CARD_DEFS_BASELINE[defId]) || (typeof liveCards!=='undefined' && liveCards[defId]) || null; return Math.max(cardBaseLevel(d), Math.min(LIMIT_BREAK_LEVEL, myCardLevels[defId]||0)); }
function saveUnlockedCardIds(skipCloudPush){ try{ invalidateCardDefs(); }catch(e){} try{ localStorage.setItem('bramblewood_arena_unlocked', JSON.stringify(Array.from(myUnlockedCardIds))); }catch(e){} if(!skipCloudPush) cloudPushCardLevels(); }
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
function pl1LeaderLessonWaitSave(id){ try{ if(id) localStorage.setItem(PL1_LEADER_LESSON_KEY, id); else localStorage.removeItem(PL1_LEADER_LESSON_KEY); }catch(e){} }
function saveCardCopies(){ try{ invalidateCardDefs(); }catch(e){} let t = null; try{ if(copiesOtherTab()) localStorage.removeItem(SYNC2_BASE_KEY + ':' + cloudUserId); }catch(e){}
  try{ const s = JSON.stringify(myCardCopies); localStorage.setItem('bramblewood_arena_card_copies', s); t = s; copiesSavedText = s; localStorage.setItem(CARD_DUPS_LIFETIME_KEY, JSON.stringify(myCardDupsLifetime)); }catch(e){}
  try{ if(typeof cheat2OnCopiesSave === 'function') cheat2OnCopiesSave(myCardCopies, t); }catch(e){}
  soonCheckMilestones(); }
function setAdminMode(on){
  if(on && !adminAllowed()){ try{ showToast('Admin tools need an admin account.', 'warn'); }catch(e){} adminModeEnabled = false; syncTestRules(); try{ c13SyncAdminSubMaps(); }catch(e){} return; }
  const was = adminModeEnabled; adminModeEnabled = !!on;
  try{ localStorage.setItem(ADMIN_MODE_KEY, adminModeEnabled?'1':'0'); }catch(e){}
  syncTestRules();
  try{ c13SyncAdminSubMaps(); }catch(e){}
  bwAdminWarm();
  if(was !== adminModeEnabled){ try{ document.body.classList.toggle('is-admin', adminModeEnabled); }catch(e){}
    try{ const cd = document.getElementById('cdCloseXBtn'); if(cd) cd.click(); }catch(e){}
    try{ if(!adminModeEnabled) codexShowUnseen = false; }catch(e){}
    try{ if(!matchState && typeof switchTab === 'function' && currentTab) switchTab(currentTab); }catch(e){} }
}
function testRulesStored(){ try{ return JSON.parse(localStorage.getItem('bramblewood_test_rules_v1') || '{}') || {}; }catch(e){ return {}; } }
function testRulesPanelHTML(){ return ensureGroup("admin").then(()=> testRulesPanelHTML.apply(this, arguments)); }
function loadForgeTierEdits(){ try{ return JSON.parse(localStorage.getItem(FORGE_TIER_EDITS_KEY) || '{}') || {}; }catch(e){ return {}; } }
function saveMyLeader(){ if(deckDraftActive()) return markDeckDirty(); try{ if(myLeaderId) localStorage.setItem('bramblewood_arena_leader', myLeaderId); else localStorage.removeItem('bramblewood_arena_leader'); }catch(e){} if(typeof syncActiveDeckFromGlobals==='function') syncActiveDeckFromGlobals(); }
function addCastleDuplicate(id, n){ const d = loadJSONKey(CASTLE_DUPS_KEY); d[id] = ((d[id])|0) + (n||1); try{ localStorage.setItem(CASTLE_DUPS_KEY, JSON.stringify(d)); }catch(e){} }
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
function restoreMainDeck(){ if(mainDeckId && activeDeckId !== mainDeckId && myDecks.find(d=> d.id===mainDeckId)) switchActiveDeck(mainDeckId); }
function syncActiveDeckFromGlobals(){
  if(deckGlobalsLoading) return;
  const d = getActiveDeck();
  if(!d) return;
  d.counts = Object.assign({}, myDeckCounts);
  try{ d.looks = JSON.parse(JSON.stringify(deckLooksAll())); }catch(e){}
  d.characterId = myCharacterId;
  d.leaderId = myLeaderId;
  saveMyDecks();
}
function saveMateria(){ try{ localStorage.setItem('bramblewood_materia_v1', JSON.stringify(myMateria)); }catch(e){} }
function socketExtraOf(d){ const v = d && d.effects && d.effects.socket; return v === true ? 1 : Math.max(0, Math.round(Number(v) || 0)); }
function copyRefineRank(c){
  if(!c || !c.foil) return 0;
  const i = REFINE_LADDER.findIndex(r=> r.key === (c.finish || 'auto'));
  return i < 0 ? 1 : i;
}
function ratingWeightOf(d){ if(!d) return 0; const r = d.rarity || 'common', as = (RARITY_DEFS.find(x=> x.key===r) || {}).as; return RATING_WEIGHT[r] || RATING_WEIGHT[as] || 1; }
function ratingLevelFactor(L, cap){ L = Math.max(0, Math.min(cap || 11, Number(L)||0)); return L <= 0 ? 0.7 : 1 + (L - 1) * 0.31; }
function saveMyProfile(p){ try{ localStorage.setItem('bramblewood_arena_profile', JSON.stringify(p)); }catch(e){} myProfile = p; }
function attachDelayedTooltip(el, text, delayMs){
  if(!el) return;
  delayMs = delayMs==null ? 1000 : delayMs;
  let timer = null;
  const show = ()=>{
    timer = null;
    if(!el.isConnected) return;
    if(!__delayedTooltipEl){
      __delayedTooltipEl = document.createElement('div');
      __delayedTooltipEl.className = 'tab-hover-tip';
      document.body.appendChild(__delayedTooltipEl);
    }
    __delayedTooltipEl.textContent = text;
    __delayedTooltipEl.hidden = false;
    const r = el.getBoundingClientRect();
    __delayedTooltipEl.style.left = (r.left + r.width/2) + 'px';
    __delayedTooltipEl.style.top = (r.bottom + 8) + 'px';
    TipWatch.track(__delayedTooltipEl, el, hide);
  };
  const hide = ()=>{ if(timer){ clearTimeout(timer); timer=null; } if(__delayedTooltipEl) __delayedTooltipEl.hidden = true; };
  el.addEventListener('mouseenter', ()=>{ timer = setTimeout(show, delayMs); });
  el.addEventListener('mouseleave', hide);
  el.addEventListener('mousedown', hide);
}
function nav1PlayTabs(){ const pg = nav1PlayPage();
  if(pg === 'dr') return [tabOpen('raid') && 'raid', dungeonsTabOpen() && 'dungeons'].filter(Boolean);
  if(pg === 'arena') return [];
  const more = [tabOpen('arena') && 'practice', expeditionOpen() && 'expedition'  , (adminModeEnabled || featureUnlocked('testlab')) && 'sandbox'].filter(Boolean);
  return more.length ? ['conquest', ...more] : []; }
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
function startLiveRankedMatch(cfg){
  if(!cfg.watch){ const bad = liveDeckErrors(cfg.oppDeck, cfg.oppLeader); if(bad.length) return liveRefuse(cfg, bad); }
  cfg = Object.assign({}, cfg, {myDeck: liveKnownDeck(publicDeck(cfg.myDeck))  , oppDeck: liveKnownDeck(publicDeck(cfg.oppDeck)), netSeat: cfg.mySeat, mySeat: cfg.role === 'peer' ? 1 : cfg.mySeat});
  const engine = makeSimEngine(getCardDefs(), nextMatchRng(), {recordEvents:true, battleMode: cfg.battleMode || Registry.defaultBattleMode()});
  const sideOf = id=> id===1?'A':'B';
  const p1Deck = cfg.mySeat===1 ? cfg.myDeck : cfg.oppDeck;
  const p2Deck = cfg.mySeat===1 ? cfg.oppDeck : cfg.myDeck;
  const p1Character = brambleChar(CHARACTER_DEFS[cfg.mySeat===1 ? cfg.myCharacter : cfg.oppCharacter] || CHARACTER_DEFS['castle']);
  const p2Character = brambleChar(CHARACTER_DEFS[cfg.mySeat===1 ? cfg.oppCharacter : cfg.myCharacter] || CHARACTER_DEFS['castle']);
  const players = { 1: engine.newPlayer(1, p1Deck, p1Character), 2: engine.newPlayer(2, p2Deck, p2Character) };
  const deckTotals = {1: players[1].deck.length, 2: players[2].deck.length};
  const stats = {};
  if(cfg.role==='host'){
    engine.draw(players[1], 3, 'A', stats, []);
    engine.draw(players[2], 3, 'B', stats, []);
    duelTwistBoard(cfg.twist, engine, players, sideOf, stats);
  }
  storyBeforeFight();
  matchState = {
    engine, players, sideOf, stats, over:false, winner:0, selectedUid:null, log:[], round:1, resolving:false,
    mode:'liveRanked', active: cfg.netSeat === cfg.mySeat ? liveFirstSeat(1) : 3 - liveFirstSeat(1), turnDone:{1:false,2:false}, awaitingPass:false, deckTotals, speedMult:1,
    leaderDefId:null, leaderUid:null,
    liveMatchId: cfg.matchId, liveRole: cfg.role, liveMySeat: cfg.mySeat, liveNetSeat: cfg.netSeat, liveOpponentId: cfg.oppId,
    liveOpponentRating: cfg.oppRating, liveOpponentName: cfg.oppName, liveReplaying: false,
    liveFriendly: !!cfg.friendly, duel: cfg.duel || null  , twist: cfg.twist || '', watch: cfg.watch || null  , battleMode: cfg.battleMode || Registry.defaultBattleMode(), standard: !!cfg.standard,
  };
  liveReportCancel();
  lastBoardSig = {1:null, 2:null};
  knownBoardUids = new Set();
  liveMatchSub = cfg.watch ? null : liveMatchChannel(cfg.matchId);
  if(!cfg.friendly) liveDisputeWatch(matchState);
  renderPlay();
  if(cfg.role==='host') broadcastLiveState();
}
function liveStateOf(m, noLog){ return {
    players: m.players, stats: m.stats, log: noLog ? [] : m.log, round: m.round,
    active: m.active, turnDone: m.turnDone, over: m.over, winner: m.winner, deckTotals: m.deckTotals,
    coinPid: m.engine.coinHolder ? (m.resolving && m._coinRound) || m.engine.coinHolder() : null,
    eyes: m.duel ? standsN() : 0,
  }; }
function livePeerDone(m){
  const r = m && m._peerRound; if(!r || matchState !== m) return; clearTimeout(r.t);
  if(!r.state && (r.asked | 0) < 6){ r.held = true; if(r.asked) m.watch ? m.watch.ask() : p3SendLook(liveMatchSub, false); r.asked = (r.asked | 0) + 1; r.t = setTimeout(()=> livePeerDone(m), 3000); return; }
  m._peerRound = null; m._rrGen = (m._rrGen || 0) + 1; m.replayRows = null; m._replayEvents = null; m.ending = false; m._cl = null; m.resolving = false; document.documentElement.classList.remove('bw-resolving'); syncFightTimeScale(m);
  if(r.state) liveTakeState(m, r.state); else renderPlay(); }
function pzCall(fn, ...a){ return ensureGroup('puzzle').then(()=> window[fn] && window[fn](...a)).catch(e=> console.error('[puzzle]', e)); }
function snapshotHash(d){ return String(hashStr(JSON.stringify(d))); }
function sf1Device(){ let d = null; try{ d = localStorage.getItem(SF1_DEVICE_KEY); }catch(e){} if(!d){ d = sf1DeviceMem = sf1DeviceMem || Math.random().toString(36).slice(2, 8); try{ localStorage.setItem(SF1_DEVICE_KEY, d); }catch(e){} } return d; }
function sf1ProgressMark(v){ const was = v && v.k && sf1ProgressMarkOf(v.uid, true); if(was && was.k) Object.keys(was.k).forEach(n=>{ if(!(n in v.k) && !PROGRESS_KEYS.includes(n)) v.k[n] = was.k[n]; }); sf1Mem = v; try{ if(v) localStorage.setItem(SAVEFAST1_PROGRESS_KEY, JSON.stringify(v)); else localStorage.removeItem(SAVEFAST1_PROGRESS_KEY); }catch(e){ try{ localStorage.removeItem(SAVEFAST1_PROGRESS_KEY); }catch(e2){} } }
function sf1Merge(row, last, k, ours){
  const here = progressSnapshot(), gems = ['bramblewood_card_sockets_v1', 'bramblewood_materia_v1'], pr = v=> typeof v === 'string' ? sf1Print(v) : '', stuck = {}, gone = ours && !!last && !last.k; let got = false;
  PROGRESS_KEYS.forEach(n=>{ if(PROGRESS_MERGE_KEYS[n] || n === gems[1]) return;
    const u = n === gems[0] ? gems : [n], H = u.map(x=> pr(here[x])).join(), R = u.map(x=> pr(row[x])).join(), K = k && u.every(x=> x in k) ? u.map(x=> k[x]).join() : null, none = u.map(()=> '').join();
    const quests = n === 'bramblewood_quests_v1' && H && R && H !== R;
    if(quests && last && (K === null || (H !== K && R !== K))){ try{ const q = questsJoin(here[n], row[n]); if(q !== here[n]){ localStorage.setItem(n, q); got = true; } }catch(e){} return; }
    if(H === R || (quests && !last ? false : K !== null ? H !== K && (R === K || ours) : H === none ? gone : ours || R === none)) return;
    u.forEach(x=>{ try{ if(typeof row[x] === 'string') localStorage.setItem(x, row[x]); else localStorage.removeItem(x); got = true; expeditionSaveChanged(x); }catch(e){ stuck[x] = pr(here[x]); } }); });
  return {stuck, got};
}
function progressShrinkOk(){ try{ return localStorage.getItem(PROGRESS_SHRINK_OK_KEY) === '1'; }catch(e){ return false; } }
function netRedraw(){
  if(matchState || storyWindowUp()) return;
  const a = document.activeElement; if(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
  const y = window.scrollY, body = document.getElementById('playSubBody');
  if(currentTab === 'home') renderHome();
  else if(currentTab === 'play'){ if(playSubTab === 'conquest' && body && body.querySelector('.conquest-main')) renderConquestSubTab(body); else renderPlay(); }
  else return;
  window.scrollTo(0, y);
}
function stackFree(el, b, free){
  const ctl = [...document.querySelectorAll('button, a[href], input, select, [role="button"], .card-tile, .al-page'  )].filter(c=> !c.closest('.dialogue-dock, .toast-host, .signin-banner, [inert]'   + (free || ''))).map(c=> [c, c.getBoundingClientRect()]).filter(([c, r])=>{ if(!(r.width && r.height && r.right > b.left && r.left < b.right && r.bottom > 0 && r.top < innerHeight)) return false;
    const h = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2); return !h || c.contains(h) || h.contains(c) || !!h.closest('.dialogue-dock, .toast-host, .signin-banner'); }).map(x=> x[1]);
  for(let y = b.top, i = 0; y >= 0; i++){ const hit = ctl.filter(r=> r.top < y + b.height && r.bottom > y); if(!hit.length) return y; y = i ? Math.min(...hit.map(r=> r.top)) - b.height - 4 : innerHeight - b.height - 4; }
  return null;
}
function setDialogueFlag(k, v){ const f = loadDialogueFlags(); f[k] = v; try{ localStorage.setItem(DIALOGUE_FLAGS_KEY, JSON.stringify(f)); }catch(e){} }
function saveDialogueEdits(){ try{ localStorage.setItem(DIALOGUE_EDITS_KEY, JSON.stringify(dialogueEdits)); }catch(e){} }
function storyGuideArrive(map, o){
  try{ if(!map || !loadTutorialDone() || s1lRun) return; const n = map.sub ? null : mapNumberOf(map.id);
    { const f0 = loadDialogueFlags(); if(f0['tw:pending'] && !f0['seen:training_wheels_off'] && (loadConquestProgress().completed || []).some(x=> x.startsWith('m1:'))) setDialogueFlag('seen:training_wheels_off', true);
      else if(f0['tw:pending'] && !f0['seen:training_wheels_off'] && !dialoguesPending.has('training_wheels_off')){
        s1lWhenFree(map).then(ok=>{ if(ok) playDialogue('training_wheels_off', {stage:true, once:true}); }); return; } }
    if(n === 0 && !(o && o.now) && !loadDialogueFlags()['seen:outskirts_reveal']) return;
    if(!(o && o.now) && storyTwoArrive(map)) return;
    const fl = loadDialogueFlags(), rows = S1L.filter(r=> s1lAt(r, map) && !fl['s1l:' + r[0]] && (r[2] === 'arr' || (r[2] === 'clr' && s1lEnderDone(map) && !storyTwoHere(map.id))));
    return rows.length ? s1lPlay(map, rows, o) : null; }catch(e){ return null; }
}
function mapIdAt(n){ const m = mainConquestMaps()[n]; return m ? m.id : '~map' + n; }
function migrateSchedule20261012(u){
  try{
    if(u.unlocked.deck){ u.unlocked.codex = true; u.unlocked.forge = true; }
    if(u.unlocked.arena) u.unlocked.gauntlet = true;
    const pr = loadConquestProgress();
    ['questboard','shop3','wanderer','testlab'].forEach(k=>{ const sp = FEATURE_SPOTS.find(x=> x.key===k); if(sp && spotAvailable(sp, pr) && loadTutorialDone()) u.unlocked[k] = true; });
  }catch(e){}
  u.sched1012 = Date.now(); saveUnlocks(u);
  return u;
}
function saveUnlocks(u){ try{ localStorage.setItem(UNLOCKS_KEY, JSON.stringify(u)); }catch(e){} }
function spotAfter(spot){ const a = spotAfterRaw(spot); return Array.isArray(a) ? (a[a.length - 1] || null) : a; }
function spotAfterRaw(spot){ try{ return decorAfter(spot.map, '~spot:' + spot.key, spot.after); }catch(e){ return spot.after; } }
function migrateFeatureUnlocks(){
  const u = {unlocked:{}, migrated: Date.now(), sched1012: Date.now()};
  if(loadTutorialDone()){ const pr = loadConquestProgress(); FEATURE_SPOTS.forEach(sp=>{ if(spotAvailable(sp, pr)) u.unlocked[sp.key] = true; }); }
  saveUnlocks(u);
  return u;
}
function unlockFeature(key){ const u = loadUnlocks() || {unlocked:{}}; u.unlocked[key] = true; saveUnlocks(u); try{ nav3Sync(); }catch(e){} }
function decorGateNote(map, key, fallback){
  if(!decorEditing()) return '';
  const a0 = decorAfter(map.id, key, fallback), a = Array.isArray(a0) ? a0[a0.length - 1] : a0, n = a && map.nodes.find(x=> x.key === a);
  return n ? ` · appears after ${skirmishCode(map.id, a) || a} ${n.name}` : ' · always there';
}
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
function subMapEntrancesHTML(map, progress){
  return CONQUEST_MAPS.filter(m=> m.sub && ((m.entry && m.entry.host) || m.parent)===map.id && m.entry && !(typeof dungeonHiddenFromPlayer === 'function' && dungeonHiddenFromPlayer(m))  ).map(sm=>{
    const open = isMapUnlocked(sm, progress), after = sm.entry.after && map.nodes.find(n=> n.key===sm.entry.after);
    const fightable = sm.nodes.filter(n=> n.kind!=='tutorial'), done = fightable.filter(n=> progress.completed.includes(conquestNodeId(sm.id, n.key))).length;
    const seen = !!loadDialogueFlags()['submap_seen:'+sm.id];
    const gateMap = !open && sm.entry.afterMapCleared && !conquestMapCleared(sm.entry.afterMapCleared) ? CONQUEST_MAPS.find(m=> m.id===sm.entry.afterMapCleared) : null;
    const gateName = gateMap ? gateMap.name + (!gateMap.sub && mapNumberOf(gateMap.id) != null ? ` (Map ${mapNumberOf(gateMap.id)})` : '') : '';
    const tip = open ? `${sm.name} — ${done}/${fightable.length} cleared` : gateMap ? `${sm.entry.label || 'A cave'} — Clear ${gateName} to open` : `${sm.entry.label || 'A cave'} — clear ${after ? after.name : 'more of this map'} to find a way in`;
    const below = sm.entry.belowSub ? CONQUEST_MAPS.find(m=> m.id === sm.entry.belowSub && m.entry) : null;
    const anchor = below ? decorPos(map.id, '~sub:'+below.id, {x: below.entry.x, y: below.entry.y}) : null;
    const p = decorPos(map.id, '~sub:'+sm.id, anchor ? {x: anchor.x, y: Math.min(96, anchor.y + (sm.entry.dy || 12))} : {x: sm.entry.x, y: sm.entry.y});
    const adminTag = sm.adminOnly ? `<span class="c13-admin-tag" aria-hidden="true" title="${escapeAttr(TX('ui.c13-admin-tag'))}">🛠️</span>` : '';
    const art = typeof areaSpriteHTML === 'function', spr = !art ? null : typeof DAILY_DUNGEONS !== 'undefined' && DAILY_DUNGEONS.some(d=> d.mapId === sm.id) ? 'daily' : SUBMAP_CAVES.has(sm.id) ? 'gate' : null;
    if(!SUBMAP_CAVES.has(sm.id)){
      return `<button type="button" class="map-cave map-subcave map-subemblem${spr ? ' has-area-sprite' : ''} ${open ? '' : 'is-locked'}${open && !seen ? ' rel2-pulse' : ''} ${done && done===fightable.length ? 'is-done' : ''}${flairLairMap(sm) ? ' is-lair-final' : ''}" ${open ? `data-submap="${sm.id}"` : ''} ${open || conquestLayoutEdit ? '' : 'disabled'} data-lkey="~sub:${sm.id}" style="left:${p.x}%; top:${p.y}%;" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">
      <span class="mse-ico" aria-hidden="true">${spr ? areaSpriteHTML(spr, sm.icon) : SUBMAP_EMBLEM_SVG[sm.id] || sm.icon}</span>${adminTag}${flairLairMap(sm) ? flairLairEntranceHTML()   : ''}${open ? '' : '<span class="mse-lock" aria-hidden="true">🔒</span>'}${open && !seen ? '<span class="map-spot-new">!</span>' : ''}${open ? `<span class="msc-name">${escapeHtml(sm.name)}</span>` : ''}</button>`;
    }
    return `<button type="button" class="map-cave map-subcave ${open ? '' : 'is-locked'}${open && !seen ? ' rel2-pulse' : ''} ${done && done===fightable.length ? 'is-done' : ''}${spr ? ' has-area-sprite' : ''}" ${open ? `data-submap="${sm.id}"` : ''} ${open || conquestLayoutEdit ? '' : 'disabled'} data-lkey="~sub:${sm.id}" style="left:${p.x}%; top:${p.y}%;" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">
      ${spr ? `<span class="mse-ico" aria-hidden="true">${areaSpriteHTML(spr, sm.icon)}</span>` : '<span class="mc-rock" aria-hidden="true"></span><span class="mc-mouth" aria-hidden="true"></span>'}${open ? '' : '<span class="mse-lock" aria-hidden="true">🔒</span>'}${open && !seen ? '<span class="map-spot-new">!</span>' : ''}${open ? `<span class="msc-name">${escapeHtml(sm.name)}</span>` : ''}</button>`;
  }).join('');
}
function addSkirmishToMap(){ return ensureGroup("admin").then(()=> addSkirmishToMap.apply(this, arguments)); }
function nodeShowcaseId(node){
  const defs = getCardDefs(), deck = (node && node.deck) || {};
  if(node && node.showcase && deck[node.showcase] && defs[node.showcase]) return node.showcase;
  if(node && node.tutShowcase && defs[node.tutShowcase]) return node.tutShowcase;
  if(node && node.mapShowcase && defs[node.mapShowcase]) return node.mapShowcase;
  const ids = Object.keys(deck).filter(id=> defs[id]);
  ids.sort((a,b)=> (RARITY_TIER_BANDS.indexOf(defs[b].rarity||'common') - RARITY_TIER_BANDS.indexOf(defs[a].rarity||'common')) || (((defs[b].attack||0) + (defs[b].health||0)*0.5) - ((defs[a].attack||0) + (defs[a].health||0)*0.5)));
  return ids[0] || null;
}
function skirmishCastle(node){
  const cid = nodeCastleId(node), lvl = cid ? nodeCastleLevel(node) : 0;
  const base = (cid && castleLeveled(CHARACTER_DEFS[cid], lvl)) || CHARACTER_DEFS.castle || {health:30};
  const baseHp = Number(base.health) || 30;
  let hp = Number(node.hqHp) > 0 ? Math.min(baseHp, Math.round(Number(node.hqHp))) : baseHp;
  const early = baseBrambleHp(node); if(early != null) hp = Math.min(hp, early);
  const ov = shieldOverrideOf(node), rule = brambleHp(ruleShieldOf(node)); hp = brambleHp(hp);
  { const bo = Math.round(Number(node.brambleHealth)); if(bo > 0) hp = Math.min(999, bo); }
  const layers = (ov ? ov.map(brambleHp) : null) || (rule > 0 ? [rule] : []), shield = layers.reduce((a, b)=> a + b, 0);
  const character = cid ? Object.assign({}, base, {health:hp, level:lvl}, (typeof cpuBramblePassive === 'function' && cpuBramblePassive(node, cid)) ? {effects:{}, cpuPassive:true} : {})   : {id:'conquest-enemy', name:node.name, health:hp, effects:{}};
  return {character, hp, shield, total: hp + shield, layers, rule, overridden: !!ov};
}
function earlyBrambleHp(own, enemyTotal){ return Math.max(Number(own) || 0, (Number(enemyTotal) || 0) + EARLY_BRAMBLE_LEAD); }
function mapFieldsOf(mid, node){ const m = mid && node && MAP_FIELDS_BASE.maps[mid]; return (m && m.fights[node.key]) || null; }
function volcanoRulesOn(r){ return !!(r && (VOLCANO_LEVELS[r.volcano] || r.lavaTideChance != null || r.petrifyChance != null || r.eruptionChance != null)); }
function fieldAsActive(key){ try{ const r = key && matchState && matchFieldRules(matchState), id = r && r[key + 'As']; return (id && FIELD_AS[id]) || null; }catch(e){ return null; } }
function matchFieldRules(m){ const r = matchFieldRulesBase(m);
  let cast = false; try{ cast = !!(m && !m.over && m.engine && m.engine.darkCastNow && m.engine.darkCastNow(m.players)); }catch(e){}
  return cast && !(r && r.dark) ? Object.assign({}, r || {}, {dark:'dark', darkCast:true}) : r; }
function simulateSkirmishVsDeck(){ return ensureGroup("admin").then(()=> simulateSkirmishVsDeck.apply(this, arguments)); }
function bwWordsApply(){ const W = window.__BW_WORDS; Object.keys(W).forEach(k=> Object.keys(W[k]).forEach(id=>{ const d = CARD_DEFS_BASELINE[id]; if(d && d[k] == null) d[k] = W[k][id]; })); invalidateCardDefs(); }
function bwGate(names, fn, when){ return function(){
  if(names.every(bwDataReady) || (when && !when.apply(this, arguments))) return fn.apply(this, arguments);
  const self = this, a = arguments; return Promise.all(names.map(bwData)).catch(()=>{}).then(()=> fn.apply(self, a)); }; }
function skirmishCurveHTML(){ return ensureGroup("admin").then(()=> skirmishCurveHTML.apply(this, arguments)); }
function edShownLevel(node, id){
  const b = CARD_DEFS_BASELINE[id] || (typeof liveCards !== 'undefined' && liveCards[id]) || getCardDefs()[id], base = b ? cardBaseLevel(b) : 0;
  const rn = edRealNode(node);
  let early = null; try{ early = nodeEnemyLevelOverride(rn) == null ? earlyEnemyLevel(rn) : null; }catch(e){}
  const fit = L=> early != null ? Math.max(0, L) : Math.max(base, L);
  const set = node && node.cardLevels && node.cardLevels[id]; if(set != null && set !== '' && isFinite(Number(set))) return fit(Math.round(Number(set)));
  let road = 0; try{ road = roadEnemyLevelExact(rn) || 0; }catch(e){}
  if(!road && early == null) return base;
  return fit(Math.round(road));
}
function openMapCardsEditor(){ return ensureGroup("admin").then(()=> openMapCardsEditor.apply(this, arguments)); }
function levelFromXp(xp){ let level = 1, rest = xp; while(rest >= xpToNext(level)){ rest -= xpToNext(level); level++; } return {level, into: rest, need: xpToNext(level)}; }
function xpBarSpec(from, to){
  from = Math.max(0, from || 0); to = Math.max(from, to || 0);
  const a = levelFromXp(from), b = levelFromXp(to), segs = [], labels = {}, ups = {};
  let start = a.into / a.need;
  for(let L = a.level; L < b.level && segs.length < 30; L++){ segs.push({level:L, from:start, to:1, up:L + 1}); start = 0; }
  segs.push({level:b.level, from:start, to:b.into / b.need});
  segs.forEach(sg=>{ labels[sg.level] = TX('results.xp-level', {n: sg.level}); if(sg.up){ labels[sg.up] = TX('results.xp-level', {n: sg.up}); ups[sg.up] = TX('results.xp-level-up', {n: sg.up}); } });
  return {from, to, segs, labels, ups, gainText: to > from ? TX('results.xp-gain', {n: Math.round(to - from)}) : '', aria: TX('results.xp-aria', {n: b.level, into: Math.round(b.into), need: b.need})};
}
function resultsShowXpBar(m){ return !!(m && m.over && m.winner === 1 && m.xpBefore != null && m.mode !== 'pc' && m.mode !== 'tutorial' && m.mode !== 'sandbox' && !m.fxLib && xpBarReady()); }
function res3XpScreenReady(){
  if(typeof matchState !== 'undefined' && matchState) return false;
  if(typeof currentTab === 'undefined' || !currentTab || document.visibilityState === 'hidden') return false;
  if(currentTab === 'play' && playSubTab === 'conquest'){ const cv = document.getElementById('conquestCanvas'); return !!(cv && cv.offsetParent); }
  return true;
}
function pl2MapViewed(){ try{ if(pl1XpPending) pl1XpOnMapSoon(); }catch(e){} }
function dopaAchvCheck(){
  if(!loadTutorialDone() || document.body.classList.contains('bw-in-match')) return;
  let seen; try{ seen = new Set(JSON.parse(localStorage.getItem(ACHV_ANNOUNCED_KEY) || '[]')); }catch(e){ seen = new Set(); }
  const ctx = achievementContext(), fresh = ACHIEVEMENT_DEFS.filter(d=> !seen.has(d.id) && achievementStatus(d, ctx).claimable);
  if(!fresh.length) return;
  fresh.forEach(d=> seen.add(d.id)); try{ localStorage.setItem(ACHV_ANNOUNCED_KEY, JSON.stringify([...seen])); }catch(e){}
  const level = dopaFxLevel(), head = TX('ui.dopa1-achv'), list = fresh.map(d=> ({icon: d.icon, title: d.title || d.id, tier: d.tier}));
  if(level === 'none'){ showToast('🏆 ' + head + ': ' + list.map(a=> a.title).join(', '), 'ok'); return; }
  dopaQueue('achv', ()=> FX.V.achvPop(list, {level, labels: {head}, onOpen: ()=> homeGo('achievements')}));
}
function grantKitItems(n){
  if(!n || !featureUnlockedSafe('fieldkit')) return [];
  const o = loadItems(), ids = Object.keys(ITEM_DEFS), got = [];
  for(let i = 0; i < n; i++){ const id = ids[Math.floor(Math.random()*ids.length)]; if((o.counts[id]||0) >= ITEM_CAP) continue; o.counts[id] = (o.counts[id]||0) + 1; got.push(id); }
  saveItems(o);
  if(got.length) dopaItemGot(got, 1200);
  return got;
}
function profileMedalsHTML(){ return `<div class="panel pf-medals"><h3>🏅 Medals</h3><div class="qn-medals pf-medal-case">${medalsGridHTML()}</div></div>`; }
function localDayKey(d){ d = d || new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function resumeAsyncMatch(){
  const snap = loadAsyncMatchState();
  if(!snap){ showToast(TX('dialog.no-saved-async-arena-match-found'), 'warn'); renderPlay(); return; }
  const engine = makeSimEngine(getCardDefs(), nextMatchRng(), {recordEvents:true, battleMode:'open'});
  const sideOf = id=> id===1?'A':'B';
  storyBeforeFight();
  matchState = {engine, players:snap.players, sideOf, stats:snap.stats||{}, over:false, winner:0, selectedUid:snap.selectedUid||null,
    log:snap.log||[], round:snap.round||1, resolving:false, mode:'async', active:1, turnDone:{1:false,2:false}, awaitingPass:false,
    deckTotals: snap.deckTotals || {1:snap.players[1].deck.length, 2:snap.players[2].deck.length}, speedMult: snap.speedMult||1,
    leaderDefId: snap.leaderDefId||null, leaderUid: snap.leaderUid||null,
    asyncGhost: snap.asyncGhost||null, asyncStage: snap.asyncStage, opponentName: snap.opponentName};
  renderPlay();
}
function saveResumeSnapshot(){
  const m = matchState;
  if(!m || !RESUMABLE_MODES.has(m.mode) || m.resolving) return;
  if(m.mode === 'coop') return gdSaveRun(m);
  if(m.over || m.resultDecided){ clearResumeSnapshot(); return; }
  matchUidOf(m);
  try{ const snap = {savedAt: Date.now(), log: (m.log||[]).slice(-60), coin: m.engine && m.engine.coinHolder ? m.engine.coinHolder() : undefined  , tiles: m.engine && m.engine.getFloors ? m.engine.getFloors() : undefined  }; RESUME_FIELDS.forEach(k=>{ if(m[k]!==undefined) snap[k] = m[k]; });
    const ov = (typeof matchDefsOverlay !== 'undefined' && matchDefsOverlay) || {}, js = JSON.stringify(snap); snap.defsOverlay = {};
    Object.keys(ov).forEach(k=>{ if(js.includes('"' + k + '"')) snap.defsOverlay[k] = /^data:/.test(ov[k].art || '') ? Object.assign({}, ov[k], {art: null}) : ov[k]; });
    if(m.finishing) snap.speedMult = m._finishSpeed;
    localStorage.setItem(RESUME_KEY, JSON.stringify(snap)); }catch(e){}
}
function clearResumeSnapshot(){ try{ localStorage.removeItem(RESUME_KEY); }catch(e){} }
function isLumberSource(d){ const e = (d && d.effects) || {}; if(e.onSpawnGold || e.onReadyGold || e.bounty || e.stockpile) return true;
  if((e.delivery || e.deliveryEvery) && (!e.deliveryRes || /^lumber/i.test(String(e.deliveryRes)))) return true;
  return (e.triggers || []).some(t=> t && (t.do === 'gainGold' || t.do === 'gainLumber' || (t.do === 'gain' && (!t.resource || t.resource === 'lumber')))); }
function towerFloorDeck(f, defs){
  if(!defs && typeof CARD_DEFS_BASELINE === 'undefined') return {deck:{}, levels:{}, br:0, target: towerTargetBR(f)};
  defs = defs || CARD_DEFS_BASELINE;
  const target = towerTargetBR(f), p = (f - 1) / (TOWER_FLOORS - 1), boss = f % 10 === 0, lvGoal = 11 + 9 * p;
  const used = new Set(), deck = {}, pick = tier=>{ const pool = (TOWER_POOLS[tier] || []).filter(id=> defs[id] && !used.has(id)); if(!pool.length) return null;
    const id = pool[Math.floor(seededUnit(`tower:${f}${TOWER_RESEED[f] || ''}:${tier}:${used.size}`) * pool.length)]; used.add(id); return id; };
  const wantAvg = target / ratingLevelFactor(lvGoal, TOWER_LEVEL_CAP) / DECK_SIZE;
  let count = 0, wsum = 0;
  if(boss){ const id = pick('legendary'); if(id){ deck[id] = 1; count += 1; wsum += ratingWeightOf(defs[id]); } }
  const tiers = ['rare', 'veryrare', 'superrare', 'epic', 'heroic', 'unique'];
  while(count < 12){
    const k = Math.min(2, 12 - count);
    let best = null, bestErr = Infinity; tiers.forEach(t=>{ if(!(TOWER_POOLS[t] || []).some(id=> defs[id] && !used.has(id))) return; const w = RATING_WEIGHT[t], err = Math.abs((wsum + k*w) / (count + k) - wantAvg); if(err < bestErr){ bestErr = err; best = t; } });
    const id = best && pick(best); if(!id) break; deck[id] = k; count += k; wsum += k * ratingWeightOf(defs[id]);
  }
  if(towerNeedsLumber(deck, defs)){
    const ids = Object.keys(deck).filter(id=> !TOWER_POOLS.legendary.includes(id)).sort((a, b)=> ratingWeightOf(defs[a]) - ratingWeightOf(defs[b]) || ((defs[a].attack||0) + (defs[a].health||0)) - ((defs[b].attack||0) + (defs[b].health||0)) || a.localeCompare(b));
    const out = ids[0], w = out ? ratingWeightOf(defs[out]) : 0;
    const gen = TOWER_LUMBER_POOL.filter(id=> defs[id] && !deck[id]).sort((a, b)=> Math.abs(ratingWeightOf(defs[a]) - w) - Math.abs(ratingWeightOf(defs[b]) - w))[0];
    if(out && gen){ deck[gen] = 1; if(--deck[out] <= 0) delete deck[out]; used.add(gen); }
  }
  const at11 = ()=> towerDeckBR(deck, Object.fromEntries(Object.keys(deck).map(id=> [id, 11])), defs);
  for(let guard = 0; guard < 12 && at11() > target; guard++){
    const ids = Object.keys(deck).filter(id=> !TOWER_POOLS.legendary.includes(id)).sort((a, b)=> ratingWeightOf(defs[b]) - ratingWeightOf(defs[a])), hi = ids[0], lo = ids[ids.length - 1];
    if(hi === lo || ratingWeightOf(defs[hi]) === ratingWeightOf(defs[lo])) break;
    if(--deck[hi] <= 0) delete deck[hi]; deck[lo] += 1;
  }
  const levels = {}; Object.keys(deck).forEach(id=> levels[id] = Math.max(cardBaseLevel(defs[id]), Math.round(lvGoal)));
  for(let guard = 0; guard < 200; guard++){
    const cur = towerDeckBR(deck, levels, defs), diff = target - cur; if(diff === 0) break;
    let best = null, bestAbs = Math.abs(diff);
    Object.keys(deck).forEach(id=>{ [-1, 1].forEach(s=>{ const L = levels[id] + s; if(L < 11 || L > TOWER_LEVEL_CAP) return; levels[id] = L; const a = Math.abs(target - towerDeckBR(deck, levels, defs)); levels[id] -= s; if(a < bestAbs){ bestAbs = a; best = [id, s]; } }); });
    if(!best) break; levels[best[0]] += best[1];
  }
  return {deck, levels, br: towerDeckBR(deck, levels, defs), target};
}
function c13NodeIsAdminTest(mapId){ return C13_ADMIN_SUBMAPS.some(m=> m.id === mapId); }
function secretDesignedLinks(mapId, key){
  const s = secretEntryOf(mapId, key); if(!s) return [];
  if(s.type === 'jumper') return [s.e.after];
  return (Array.isArray(s.e.requires) ? s.e.requires : (s.e.near ? [s.e.near] : [])).slice();
}
function bossWordOf(node, mapId){
  if(!node || !(node.ender || node.kind === 'worldboss')) return '';
  const m = CONQUEST_MAPS.find(x=> mapId ? x.id === mapId : x.nodes && x.nodes.includes(node)) || (node.mapId && CONQUEST_MAPS.find(x=> x.id === node.mapId));
  const n = m && !m.endless && (!m.sub || node.kind === 'worldboss') ? mapNumberOf(m.id) : 0;
  return !n ? '' : n % 100 === 0 ? 'World Boss' : n % 20 === 0 ? 'Big boss' : n % 5 === 0 ? 'Boss' : 'Mini-boss';
}
function mapsk3PayOwed(){ const p = loadConquestProgress(), o = p.mapsk3Owed; if(!o || !o.length) return 0;
  if(o.includes('pack3')) holdPackForArmoury({kind:'free', id: MAP_FREE_PACKS[3] || 'bronze'});
  if(o.includes('egg') && !loadDialogueFlags()['egg:first']){ setDialogueFlag('egg:first', true); grantEgg('water', 'mq'); }
  delete p.mapsk3Owed; saveConquestProgress(p); return o.length; }
function saveConquestProgress(p){ try{ localStorage.setItem(CONQUEST_PROGRESS_KEY, JSON.stringify(p)); }catch(e){} soonCheckMilestones(); }
function distToSeg(px,py, ax,ay, bx,by){ const dx=bx-ax, dy=by-ay; const L=dx*dx+dy*dy||1; let t=((px-ax)*dx+(py-ay)*dy)/L; t=Math.max(0,Math.min(1,t)); const x=ax+t*dx, y=ay+t*dy; return Math.hypot(px-x, py-y); }
function emojiFacing(emoji, movingLeft){ const right = EMOJI_FACES_RIGHT.has(String(emoji||'').trim()); return (movingLeft === right) ? -1 : 1; }
function isDarkMap(map){ return isCaveMap(map) || map.id === 'm8'; }
function res3GotMark(){ return '<i class="res3-got" aria-hidden="true">✓</i>'; }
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
function refDefaultSet(){ const ids = refSetIds(); return ids.find(id=> (REF_DECK_SETS[id] || {}).perMap) || 'map'; }
function proFightsAdminHTML(){ return ensureGroup("admin").then(()=> proFightsAdminHTML.apply(this, arguments)); }
function ambushRoadSpot(map, positions){
  try{
    const ai = map.nodes.findIndex(n=> n.ambush); if(ai < 0) return null;
    const ti = map.nodes.findIndex(n=> !n.ambush && skirmishCode(map.id, n.key) === AMBUSH_AT); if(ti < 0) return null;
    const j = (map.nodes[ti].requires || []).map(k=> map.nodes.findIndex(n=> n.key === k)).find(x=> x >= 0 && !map.nodes[x].ambush); if(j === undefined) return null;
    const A = positions[j], B = positions[ti], g = mapRoadGeom(map, positions, j, ti); if(!A || !B) return null;
    return {index: ai, x: g.blocked ? 0.25*A.x + 0.5*g.cx + 0.25*B.x : g.cx, y: g.blocked ? 0.25*A.y + 0.5*g.cy + 0.25*B.y : g.cy};
  }catch(e){ return null; }
}
function mapTrailDepths(map){
  const idx = {}; map.nodes.forEach((n,i)=>{ idx[n.key] = i; }); const memo = {};
  const dep = i=>{ if(memo[i] != null) return memo[i]; memo[i] = 0; const n = map.nodes[i], rq = (Array.isArray(n.requires) ? n.requires : (i > 0 ? [map.nodes[i-1].key] : [])).map(k=> idx[k]).filter(j=> j != null && j !== i && !map.nodes[j].secret);
    return memo[i] = rq.length ? 1 + Math.max(...rq.map(dep)) : 0; };
  return map.nodes.map((n,i)=> (n.secret || n.jumper || n.ambush || n.kind === 'tutorial' || n.chance > 0) ? -1 : dep(i));
}
function mapTrailPositions(map, raw){
  const dp = mapTrailDepths(map), bi = map.nodes.indexOf(mapBossNode(map)), out = raw.slice();
  const ids = dp.map((d, i)=> d >= 0 && i !== bi ? i : -1).filter(i=> i >= 0), at = {}; ids.forEach((i, k)=>{ at[i] = k; }); if(bi >= 0) at[bi] = -1;
  const links = []; map.nodes.forEach((nd, i)=>{ (Array.isArray(nd.requires) ? nd.requires : i > 0 ? [map.nodes[i-1].key] : []).forEach(k=>{ const j = map.nodes.findIndex(x=> x.key === k); if(at[i] != null && at[j] != null) links.push([at[j], at[i]]); }); });
  trailBox = mapTrailBox(bi >= 0);
  const key = [map.id, trailBox, bi, links].join('|');
  if(!TRAIL_CACHE.has(key)) TRAIL_CACHE.set(key, trailPath(ids, links, dp, trailBox, hashStr('road:' + map.id)));
  TRAIL_CACHE.get(key).forEach((p, k)=>{ out[ids[k]] = Object.assign({}, raw[ids[k]], p); });
  if(bi >= 0) out[bi] = Object.assign({}, raw[bi], {x: 50, y: 0});
  const taken = out.filter((p, i)=> dp[i] >= 0 && i !== bi), far = p=> Math.min(100, ...taken.map(q=> Math.hypot(p.x - q.x, (p.y - q.y) * .8)));
  map.nodes.forEach((n, i)=>{ if(dp[i] >= 0 || n.ambush || n.kind === 'tutorial') return;
    let at = out[i]; if(far(at) < 18) [12, 32, 52, 72, 88].forEach(y=> [11, 24, 37, 50, 63, 76, 89].forEach(x=>{ if(far({x, y}) > far(at)) at = {x, y}; }));
    out[i] = Object.assign({}, raw[i], {x: at.x, y: at.y}); taken.push(out[i]); });
  return ambushOnRoad(map, out);
}
function stopTag(map, node){ return adminModeEnabled ? skirmishCode(map.id, node.key) : node.name || ''; }
function mapNodePositions(map){
  const pos = ambushOnRoad(map, mapNodePositionsRaw(map));
  if(map.endless || (typeof conquestLayoutEdit !== 'undefined' && conquestLayoutEdit)) return pos;
  return pos.map(p=> p && isFinite(p.x) && isFinite(p.y) ? Object.assign({}, p, {x: Math.min(96, Math.max(4, p.x)), y: Math.min(95, Math.max(5, p.y))}) : p);
}
function mapPawnDropIn(pawn){
  const body = pawn.querySelector('.mp-body'), shadow = pawn.querySelector('.mp-shadow');
  gsap.timeline()
    .fromTo(body, {scale:0, y:-34, opacity:0}, {scale:1.25, y:-30, opacity:1, duration:.22, ease:'back.out(3)'})
    .to(body, {scale:1, duration:.08})
    .to(body, {y:0, duration:.32, ease:'power2.in'})
    .to(body, {scaleY:.78, scaleX:1.18, duration:.07, ease:'power1.out'})
    .to(body, {scaleY:1, scaleX:1, duration:.18, ease:'back.out(3)'});
  if(shadow) gsap.fromTo(shadow, {scale:.2, opacity:0}, {scale:1, opacity:1, duration:.6, ease:'power2.in'});
  try{ setTimeout(()=>{ try{ SoundKit.pawnStep && SoundKit.pawnStep(); }catch(e){} }, 600); }catch(e){}
}
async function refreshPremiumFlag(){
  try{ cloudPremium = false; if(typeof sbClient === 'undefined' || !sbClient || !cloudUserId) return; const { data, error } = await (typeof cloudOwnProfile === 'function' ? cloudOwnProfile() : sbClient.from('profiles').select('*').eq('id', cloudUserId).maybeSingle()); if(!error) cloudPremium = premiumFromProfile(data); }catch(e){}
}
function refreshTopbarDungeonKey(tab){
  const b = document.getElementById('dungeonKeyBtnTop'); if(!b) return;
  const show = dailyDungeonsOpen() || tabOpen('raid'); b.hidden = !show; if(!show) return;
  if(!lateReady()){ clearTimeout(refreshTopbarDungeonKey.t); refreshTopbarDungeonKey.t = setTimeout(refreshTopbarDungeonKey, 800); return; }
  const k = dungeonKeyBadge(dungeonTicketsLeft());
  b.title = k.tip; b.setAttribute('aria-label', k.tip); b.classList.toggle('is-empty', k.empty); const c = b.querySelector('.dk-n'); if(c) c.textContent = k.text;
}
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
function nodeIsEliteForRank(node){ const k = baseKind((node && node.kind) || 'skirmish'); return k === 'elite' || k === 'boss' || k === 'raidboss' || k === 'finalboss'; }
function cardRewardIsChallenge(mapId, node, cardId){
  const d = cardId ? getCardDefs()[cardId] : null, s = d && d.source;
  return !!(s && s.kind === 'map' && s.challenge === true && node && s.id === mapId && s.node === node.key);
}
function swapCostBracket(d){ const c = (+(d && d.cost) || 0) + 2 * (+(d && d.stoneCost) || 0) + 3 * (+(d && d.metalCost) || 0); return c <= 0 ? 0 : c <= 2 ? 1 : c <= 4 ? 2 : 3; }
function dominatedDeckCard(id){
  const defs = getCardDefs(), d = defs[id]; if(!swapEligibleDef(d)) return null;
  const ids = Object.keys(myDeckCounts || {}).filter(k=> myDeckCounts[k] > 0 && k !== id && swapEligibleDef(defs[k]) && swapOutAllowed(k, id) && (swapMuchBetterOn() || strictlyDominates(d, defs[k])) && swapClearlyBetter(d, defs[k]));
  const pw = x=> (x.attack||0) + (x.health||0);
  return ids.sort((a, b)=> pw(defs[a]) - pw(defs[b]) || (defs[b].cost||0) - (defs[a].cost||0) || a.localeCompare(b))[0] || null;
}
function pl1SwapNeverOffer(k, defs){ const d = (defs || getCardDefs())[k]; if(!d) return true;
  return pl1SwappedOut().has(k) || starterDeckCardIds().has(k) || d.rarity === 'starter' || d.rarity === 'basic' || !!d.basic || !!d.tutorial || (d.attack||0) + (d.health||0) <= 3; }
function maybeOfferDeckSwap(){
  if(pendingDeckSwap && pendingDeckSwap.length && !(typeof matchState !== 'undefined' && matchState) && (mapTitleHold() || document.querySelector('.way-scene, .pz-screen, .cos2-reveal, .fxv-chest'  )  )){ setTimeout(maybeOfferDeckSwap, 400); return; }
  if(!pendingDeckSwap || !pendingDeckSwap.length || (typeof matchState !== 'undefined' && matchState) || document.getElementById('deckSwapOverlay') || document.querySelector('.starter-step') || tutorialRewardPopPending) return;
  if(packRevealBusy()) return;
  const defs = getCardDefs(); let item = pendingDeckSwap.shift(); if(typeof item === 'string') item = {id:item};
  if(item.multi){ if(!openMultiDeckSwap(item)) setTimeout(maybeOfferDeckSwap, 50); return; }
  const id = item.id, d = defs[id]; if(!d){ maybeOfferDeckSwap(); return; }
  if((myDeckCounts[id]||0) > 0 && (myDeckCounts[id]||0) >= Math.min(maxCopiesForRarity(d.rarity), copiesOwned(id))){ setTimeout(maybeOfferDeckSwap, 50); return; }
  const sOpts = swapOptsFor(item);
  const out = item.forced ? weakestDeckCard(id, sOpts) : dominatedDeckCard(id); if(!out){ setTimeout(maybeOfferDeckSwap, 50); return; }
  const od = defs[out];
  if(!item.forced){
    if(swapOffersShown() >= SWAP_OFFERS_MAX || !swapTutorialDone() || (d.cost||0) > 0 && !pitchingUnlocked()){ setTimeout(maybeOfferDeckSwap, 50); return; }
    noteSwapOfferShown();
  }
  const pw = k=> (defs[k].attack||0) + (defs[k].health||0);
  const pitchOk = k=> !((defs[k].cost||0) > 0 && !pitchingUnlocked());
  const deckIds = Object.keys(myDeckCounts).filter(k=> myDeckCounts[k] > 0 && defs[k] && swapEligibleDef(defs[k]));
  const inList = [id].concat(item.forced ? [] : Object.keys(myCardCopies || {}).filter(k=> k !== id && copiesOwned(k) > 0 && !(myDeckCounts[k] > 0) && defs[k] && swapEligibleDef(defs[k]) && pitchOk(k) && !pl1SwapNeverOffer(k, defs) && deckIds.some(o=> swapOutAllowed(o, k) && swapClearlyBetter(defs[k], defs[o])))
    .sort((a, b)=> pw(b) - pw(a) || (defs[a].cost||0) - (defs[b].cost||0) || a.localeCompare(b)).slice(0, 2));
  const outListFor = inId=>{ const o2 = inId === id ? sOpts : null, rec = inId === id ? out : (dominatedDeckCard(inId) || weakestDeckCard(inId, o2));
    const rest = deckIds.filter(k=> k !== inId && k !== rec && swapOutAllowed(k, inId) && swapClearlyBetter(defs[inId], defs[k], o2))
    return (rec ? [rec] : []).concat(rest).slice(0, 3); };
  let inSel = id, outList = outListFor(id), outSel = out;
  const whyFor = (dIn, dOut)=> item.teach && dIn.id === id ? (item.teach === 'lumber' ? TX('ui.swap-teach-lumber') : (TEACH_SAY[item.teach] || '')) : '';
  const colHTML = (side, list, sel)=>{ const many = list.length > 1;
    return `<div class="ds2-col is-${side}" data-col="${side}"><div class="ds2-col-h">${side === 'out' ? 'Your deck' : 'Not in your deck'}</div>
      <div class="ds2-pick">${many ? `<button type="button" class="ds2-nav" data-nav="${side}" data-dir="-1" aria-label="${side === 'out' ? 'Previous deck card' : 'Previous card'}">‹</button>` : ''}<div class="ds2-${side === 'out' ? 'old' : 'new'}">${cardTileHTML(defs[sel], {inPlay:true})}</div>${many ? `<button type="button" class="ds2-nav" data-nav="${side}" data-dir="1" aria-label="${side === 'out' ? 'Next deck card' : 'Next card'}">›</button>` : ''}</div>
      ${many ? `<div class="ds2-thumbs">${list.map((k, i)=> `<button type="button" class="ds2-thumb ${k === sel ? 'is-on' : ''}" data-pick="${side}" data-id="${escapeAttr(k)}" aria-label="${escapeAttr(defs[k].name)}" aria-pressed="${k === sel}"${k === sel ? ' aria-disabled="true"' : ''}>${cardTileHTML(defs[k], {inPlay:true})}</button>`).join('')}</div>` : ''}</div>`; };
  const sayHTML = ()=> `<b>${item.teach && inSel === id ? 'New card!' : inSel === id ? TX('ui.rw4-swap-good') : 'Your pick!'}</b> ${escapeHtml(TX('ui.fx4-swap-q', {out: defs[outSel].name, in: defs[inSel].name}))}${whyFor(defs[inSel], defs[outSel]) ? `<br><span>${escapeHtml(whyFor(defs[inSel], defs[outSel]))}</span>` : ''}`;
  const ov = document.createElement('div'); ov.id = 'deckSwapOverlay'; ov.className = 'ds2-overlay';
  ov.innerHTML = `<div class="ds2" role="dialog" aria-modal="true" aria-label="Swap a card">
    <div class="ds2-stage">${colHTML('out', outList, outSel)}<span class="ds2-arrows" aria-hidden="true">⇄</span>${colHTML('in', inList, inSel)}</div>
    <p class="ds2-say">${sayHTML()}</p>
    <div class="ds2-actions">${item.forced ? '<button type="button" class="btn ghost small" id="dsCancel">Cancel</button>' : '<button type="button" class="btn ghost small" id="dsKeep" aria-label="Keep my deck">Keep<span class="ds2-lbl-x"> my deck</span></button>'}<button type="button" class="btn primary big" id="dsSwap">🔁 Swap</button></div></div>`;
  document.body.appendChild(ov);
  const redrawCol = side=>{ const col = ov.querySelector(`[data-col="${side}"]`); if(!col) return; col.outerHTML = side === 'out' ? colHTML('out', outList, outSel) : colHTML('in', inList, inSel); const say = ov.querySelector('.ds2-say'); if(say) say.innerHTML = sayHTML();
    const nc = ov.querySelector(`[data-col="${side}"] .ds2-${side === 'out' ? 'old' : 'new'}`); if(nc && hasGsap() && !reducedMotion()) gsap.fromTo(nc, {scale:.9, opacity:.4}, {scale:1, opacity:1, duration:.25, ease:'back.out(2)'}); };
  const choose = (side, k)=>{ if(ov.classList.contains('is-done')) return; if(k === (side === 'out' ? outSel : inSel)) return ds2Here(ov, side);
    if(side === 'out'){ if(!outList.includes(k) || k === outSel) return; outSel = k; redrawCol('out'); }
    else { if(!inList.includes(k) || k === inSel) return; inSel = k; outList = outListFor(inSel); if(!outList.includes(outSel)) outSel = outList[0]; redrawCol('in'); redrawCol('out'); }
    try{ SoundKit.quick && SoundKit.quick(); }catch(e){} };
  ov.addEventListener('click', e=>{ const nv = e.target.closest('[data-nav]'); if(nv){ const side = nv.dataset.nav, list = side === 'out' ? outList : inList, cur = side === 'out' ? outSel : inSel; choose(side, list[(list.indexOf(cur) + (+nv.dataset.dir) + list.length) % list.length]); return; }
    const pk = e.target.closest('[data-pick]'); if(pk) choose(pk.dataset.pick, pk.dataset.id); });
  const close = ()=>{ ov.classList.add('is-out'); if(item.forced) setDialogueFlag(SWAP_TUTORIAL_FLAG, true); setTimeout(()=>{ ov.remove(); setTimeout(maybeOfferDeckSwap, 300); }, reducedMotion() ? 60 : 240); };
  const keep = ov.querySelector('#dsKeep'); if(keep) keep.onclick = ()=>{ pendingDeckSwap = pendingDeckSwap.filter(x=> x.forced || x.multi);   try{ localStorage.setItem(SWAP_DECLINES_KEY, String((+localStorage.getItem(SWAP_DECLINES_KEY) || 0) + 1)); }catch(e){} close(); };
  const cancel = ov.querySelector('#dsCancel'); if(cancel) cancel.onclick = ()=>{ cancel.disabled = true; close(); };
  ov.addEventListener('keydown', e=>{ if(e.key === 'Escape'){ e.stopPropagation(); (keep || cancel) && (keep || cancel).click(); } });
  const sw = ov.querySelector('#dsSwap'); setTimeout(()=>{ try{ sw.focus(); }catch(e){} }, 60);
  sw.onclick = ()=>{ sw.disabled = true; if(keep) keep.disabled = true; if(cancel) cancel.disabled = true; ov.classList.add('is-done');
    const tIn = inSel, tOut = outSel, dIn = defs[tIn], dOut = defs[tOut];
    myDeckCounts[tOut] -= 1; if(myDeckCounts[tOut] <= 0) delete myDeckCounts[tOut]; myDeckCounts[tIn] = (myDeckCounts[tIn]||0) + 1; saveMyDeck(); pl1NoteSwappedOut(tOut);
    try{ SoundKit.draw && SoundKit.draw(); }catch(e){}
    ov.querySelector('.ds2-stage').classList.add('is-swapped');
    ds2CrossSwap(ov);
    { const say = ov.querySelector('.ds2-say'); if(say) say.innerHTML = '<b class="ds2-nice">Nice!</b>'; }
    const rm = reducedMotion();
    setTimeout(()=> ov.classList.add('is-happy'), rm ? 0 : 420);
    setTimeout(()=>{ try{ showToast(TX('toast.is-in-your-deck-in-place', {name: dIn.name, name2: dOut.name}), 'ok'); }catch(e){} close(); }, rm ? 200 : 1000); };
}
function mapBossHTML(map, progress, visibleFlags){
  const bn = mapBossNode(map); if(!bn) return '';
  const idx = map.nodes.indexOf(bn), ready = !!visibleFlags[idx], won = progress.completed.includes(conquestNodeId(map.id, bn.key));
  const lead = (()=>{ try{ return leadersShownFor(bn, map.id)[0] || null; }catch(e){ return null; } })(), d = lead && getCardDefs()[lead];
  const face = d && d.art ? cardIcoHTML(d, true) : `<span class="mb-emoji">${bn.icon || '👑'}</span>`;
  const name = escapeHtml(bn.name || ''), word = bossWordOf(bn, map.id) || 'Boss';
  return `<section class="map-boss ${ready ? 'is-ready' : 'is-locked'}${won ? ' is-won' : ''}" id="mapBoss" data-boss="${escapeAttr(bn.key)}"${ready ? ` role="button" tabindex="0" aria-label="${escapeAttr(TX('ui.uiux1d-ready', {name: bn.name || ''}))}"` : ` role="img" aria-label="${escapeAttr(TX('ui.uiux1d-locked'))}"`}>
    ${ready ? `<p class="mb-kicker">${escapeHtml(won ? _t(word) : TX('ui.ml1-unlocked', {word: _t(word)}))}</p><b class="mb-name">${name}</b>` : ''}
    <div class="mb-face">${face}<span class="mb-eyes" aria-hidden="true"><i></i><i></i></span><span class="mb-mist" aria-hidden="true"><b class="ml"></b><b class="mr"></b></span></div>
    ${ready ? '' : `<p class="mb-sub">${escapeHtml(TX('ui.uiux1d-locked'))}</p>`}</section>`;
}
function mapDockMount(map, body, mainEl, trailOn, fogShown, visibleFlags){
  const lay = mainEl.parentElement; if(!lay) return; lay.querySelectorAll(':scope > .map-dock').forEach(d=> d.remove());
  if(!trailOn || matchState) return;
  const cv = document.getElementById('conquestCanvas'), nx = mapNextNode(map, visibleFlags, fogShown) || (adminModeEnabled && fogShown[0] && fogShown[0].n), stop = cv && cv.querySelector(nx ? `.map-node[data-lkey="${CSS.escape(nx.key)}"]` : '.map-gate:not(.is-shut, .is-opening)'); if(stop) stop.classList.add('is-next');
  const node = mapDockNode(map, visibleFlags, fogShown); if(!node){ mainEl.style.setProperty('--dock-h', '0px'); return; }
  const key = node.key; lay.insertAdjacentHTML('beforeend', `<div class="map-dock" id="mapDock">${fightSheetHTML(map, node, {id: 'mapDockFight', one: true, kicker: dockKicker(map, node)})}<button type="button" class="btn ghost map-dock-details" id="mapDockDetails">${escapeHtml(_t('Details'))}</button></div>`);
  const fb = lay.querySelector('#mapDockFight'); if(fb) fb.addEventListener('click', ()=> startConquestMatch(map.id, key, {stage: true}));
  const db = lay.querySelector('#mapDockDetails'); if(db) db.addEventListener('click', ()=>{ conquestDetailsKey = key; conquestSelectedNodeKey = key; renderConquestSubTab(body); });
  storyBossPrefetch(map.id, node);
  mainEl.style.setProperty('--dock-h', lay.querySelector('#mapDock').offsetHeight + 'px');
  nav3Coins();
}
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
async function raidStruckSince(){
  try{ if(typeof sbClient === 'undefined' || !sbClient || LiveData.available === false) return null;
    const cycle = RaidM.cycleOf(Date.now()); let seen = null; try{ seen = JSON.parse(localStorage.getItem(RAID_STRUCK_KEY) || 'null'); }catch(e){} if(!seen || seen.cycle !== cycle) seen = null;
    let q = sbClient.from('raid_week_attempts').select('fought_at').eq('cycle', cycle); if(seen) q = q.gt('fought_at', seen.at);
    const { data, error } = await q.order('fought_at', {ascending: false}).limit(1); return error || !data || !data[0] ? null : {cycle, at: data[0].fought_at};
  }catch(e){ return null; }
}
function raidOwnAttempts(def, cycle){ const me = myGhostOwnerId(); return loadRaidPartAttempts().filter(a=> a.raidId === def.id && a.cycle === cycle).map(a=> a.owner === 'local-player' && me !== a.owner ? Object.assign({}, a, {owner: me}) : a); }
function raidCardIds(def){ const defs = getCardDefs(); return Object.keys(defs).filter(id=>{ const s = (defs[id] || {}).source; return s && s.kind === 'raid' && s.id === def.id && !isEasterEgg(defs[id]); }); }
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
function raidBossRowPlays(m, events){
  if(!m || !m.raidFull || m.over || !m.raidBossRowDecks || !m.engine || !m.engine.legalReserveSlots) return [];
  const E = m.engine, P2 = m.players[2], defs = getCardDefs(), out = [];
  const cap = Math.max(0, Math.round(raidTune(m.raidDef, 'rowCap')));
  RAID_BOSS_PLAY_ROWS.forEach(row=>{ const deck = m.raidBossRowDecks[row]; if(!deck || !deck.length || !P2.reserve || !P2.reserve[row - 1]) return;
    if(Object.values(P2.reserve[row - 1]).filter(c=> c && c.hp > 0).length >= cap) return;
    const id = deck[0]; if(!defs[id]){ deck.shift(); return; }
    const legal = E.legalReserveSlots(P2, row).slice().sort((a, b)=> Math.abs(a) - Math.abs(b) || a - b), sl = legal.length ? legal[0] : null; if(sl == null) return;
    const card = E.fillReserve(P2, row, sl, id); if(!card) return;
    deck.shift(); card.bossPlay = true;
    try{ if(m.stats && E.ensureStat) E.ensureStat(m.stats, 'B', id).played++; }catch(e){}
    out.push({row, slot: sl, defId: id, uid: card.uid, card});
    if(events) events.push({type:'raidBossPlay', side:'B', defId:id, uid:card.uid, row, slot:sl}); });
  return out;
}
function loadTutorial2Done(){ try{ return localStorage.getItem(TUTORIAL2_KEY) === '1'; }catch(e){ return false; } }
function pl1FactionStartCards(key){
  const defs = getCardDefs(), pool = pl1FactionPool(key), f = FACTION_SHOWCASE[key] || {cards:[]};
  const commons = pool.filter(id=> (defs[id].rarity||'common') === 'common').sort();
  const starters = pool.filter(id=> defs[id].rarity === 'starter').sort();
  const out = commons.slice(0, 3);
  [...starters, ...f.cards].forEach(id=>{ if(out.length < 3 && defs[id] && !out.includes(id)) out.push(id); });
  return out;
}
function tutorialHatchlingIfAllZero(id){
  const d = copyBaseDef(id); if(!d || cardBaseLevel(d) <= 0 || topCopyLevel(id) > 0 || (myCardLevels[id] | 0) > cardBaseLevel(d)) return;
  if(myCardLevels[id] === cardBaseLevel(d)){ delete myCardLevels[id]; try{ saveCardLevels(); }catch(e){} }
  if(!hatchlingIds().has(id)){ hatchlingIds().add(id); saveHatchlings(); }
}
function eggChoiceForNewCopy(id){ try{ const a = myCardCopies[id] || [], c = a[a.length - 1]; if(c && c.uid) queueEggChoice(id, c.uid); }catch(e){} }
function fightPayRead(){ try{ const v = JSON.parse(localStorage.getItem(FIGHT_PAY_KEY) || 'null'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }catch(e){ return {}; } }
function bossPrep(node){ const sp = bossSplashOf(node); if(sp) bossSplashLoad(sp); bossArt(node); setTimeout(()=>{ try{ if(fxAtLeast('low') && !reducedMotion()) FX.V.bossPrep(bossDropOpts(node, node.kind === 'miniboss' ? 'mini' : '')); }catch(e){} }, 400); }
function bossSplashFetch(mapId){ const m = CONQUEST_MAPS.find(x=> x.id === mapId), n = m && m.nodes.find(x=> BOSS_SPLASH[conquestNodeId(m.id, x.key)]); if(n && fxLevelSetting() !== 'none') bossSplashLoad(bossSplashOf(n, m.id)); }
function bossSplashPlay(node, sp, o){ o = o || {}; if(!sp || !sp.ready || !fxAtLeast('low')) return null; let met = {}; try{ met = JSON.parse(localStorage.getItem(BOSS_SPLASH_KEY)) || {}; }catch(e){} const long = o.long || !met[sp.id]; if(!o.long){ met[sp.id] = 1; try{ localStorage.setItem(BOSS_SPLASH_KEY, JSON.stringify(met)); }catch(e){} }
  const cue = {come: 'bossRumble', name: 'bb1Name', crack: 'earthquakeTone', fire: 'earthquakeTone', sand: 'bb1Sand', tear: 'tapeRip'};
  return BossSplash.play(Object.assign({art: sp.im, map: sp.mapIm, look: sp.look, name: node.name, kicker: o.kicker || bossKicker(node), long, still: reducedMotion(), plain: !fxAtLeast('med'), rate: fxAtLeast('high') ? Math.min(1.5, devicePixelRatio || 1) : .75, sound: c=>{ const k = SoundKit[cue[c]]; if(k) k.call(SoundKit); }}, o)); }
function flairLairMap(map){ return !!(map && map.finalBoss === true); }
function flairLairNode(map, node){ return flairLairMap(map) && !!(node && node.finalBoss === true); }
function showVersusOpener(map, node, myChar, enemyChar){
  const host = document.getElementById('view-play'); if(!host || !node) return;
  host.querySelectorAll('.vs-opener').forEach(e=> e.remove());
  const isBoss = /boss/.test(baseKind(node.kind||'')) || node.kind==='dungeon', isElite = baseKind(node.kind)==='elite';
  const kindLabel = _t(bossWordOf(node, map && map.id) || (isBoss ? 'Boss' : isElite ? 'Elite' : 'Skirmish'));
  const deck = myDecks.find(d=> d.id===activeDeckId);
  const tauntLine = rivalTauntFor(map, node);
  const rivalPeople = node.people || peopleOfDeck(node.deck) || 'folk';
  const lair = flairLairNode(map, node);
  const el = document.createElement('div');
  el.className = 'vs-opener' + (isBoss ? ' is-boss' : isElite ? ' is-elite' : '') + (lair ? ' is-lair' : '');
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', `You versus ${node.name}`);
  const bgArt = (()=>{ try{ const bf = document.getElementById('battlefieldEl'); const u = bf && (/url\("?([^")]+)"?\)/.exec(getComputedStyle(bf).backgroundImage) || [])[1]; return u || ''; }catch(e){ return ''; } })();
  const bgStyle = bgArt ? ` style="--ui14-vs-art:url('${escapeAttr(bgArt)}')"` : '';
  const hold = ui14OpenerHold(map, node, isBoss, isElite, lair);
  const myAv = loadAvatar();
  const ui16Stage = ui16VsArtStageHTML(map, node, enemyChar);
  el.innerHTML = `
    <div class="vs-side vs-me ui14-vs-card"${bgStyle} ${ui16LookAttrs(myAv, ['border', 'font'])}>
      <div class="ui14-vs-kicker">${escapeHtml(TX('ui.ui14-vs-you-kicker'))}</div>
      <div class="vs-portrait ui14-vs-round">${avatarHTML(myAv, 84)}</div>
      <div class="vs-name ui16-name">${ui16NameHTML(myAv, myProfile ? myProfile.name : 'You')}</div>
      <div class="ui14-vs-map">🏰 ${escapeHtml(_t(myChar && myChar.name || 'Bramble'))}${deck ? ' · ' + escapeHtml(_t(deck.name)) : ''}</div>
      ${(()=>{ try{ return `<div class="vs-lvl is-mine" title="Your battle rating"><small>${escapeHtml(TX('ui.deck2-rating'))}</small><b>⚔ ${ui23MyBR()}</b></div>`; }catch(e){ return ''; } })()}
    </div>
    <div class="vs-mid"><span class="vs-mark">VS</span></div>
    <div class="vs-side vs-them ui14-vs-card ui16-vs-them${ui16Stage ? ' has-art' : ''}"${bgStyle}>
      ${map ? `<div class="ui14-vs-map ui16-vs-map">${escapeHtml(map.icon || '')} ${escapeHtml(map.name || '')}</div>` : ''}
      <div class="ui14-vs-kicker vs-kind${isBoss ? ' vis3-kind-boss' : isElite ? ' vis3-kind-elite' : ''}">${map ? escapeHtml(skirmishCode(map.id, node.key)) + ' · ' : ''}${kindLabel}</div>
      ${ui16Stage || `<div class="vs-portrait vs-rival-ico ui14-vs-round" aria-hidden="true">${escapeHtml(node.icon || (enemyChar && enemyChar.icon) || '⚔️')}${isBoss && !/raid|final|world|mega/.test(node.kind || '') ? '<span class="vis3-skull-frame"></span>' : isElite ? '<span class="vis3-elite-frame"></span>' : ''}</div>`}
      <div class="vs-name">${escapeHtml(node.name)}</div>
      ${(()=>{ try{ const ev = enemyDeckLevel(node), mine = ui23MyBR(); return `<div class="vs-lvl ${deckLevelGapClass(ev, mine)}" title="Enemy battle rating"><small>${escapeHtml(TX('ui.deck2-rating'))}</small><b>⚔ ${ev}</b></div>`; }catch(e){ return ''; } })()}
      ${''  }
      <div class="vs-taunt">“${escapeHtml(_t(tauntLine))}”</div>
      <i class="ui14-vs-timer" aria-hidden="true"><i style="animation-duration:${hold}ms"></i></i>
    </div>
    ${lair ? flairLairBannerHTML() : ''}<div class="vs-skip">Tap to skip</div>`;
  host.appendChild(el);
  const repeat = ui14OpenerHold.repeat;
  let gone = false;
  const close = ()=>{ if(gone) return; gone = true; el.classList.add('is-leaving'); setTimeout(()=> el.remove(), 380); if(isBoss || node.kind === 'miniboss') setTimeout(()=> bossWhenFree(node, lair, matchState), 390)  ; else if(isElite) setTimeout(()=>{ try{ fxHook('eliteEntrance', node); }catch(e){} }, 360); };
  if(isBoss || node.kind === 'miniboss') bossPrep(node);
  el.addEventListener('click', close);
  setTimeout(close, hold);
  try{ if(isBoss){ if(SoundKit.bossSting) SoundKit.bossSting(); else if(SoundKit.castleCollapse) SoundKit.castleCollapse(); } else if(SoundKit.pitchChime) SoundKit.pitchChime(); }catch(e){}
  if(!repeat) setTimeout(()=>{ if(!gone) try{ SoundKit.babble(rivalPeople, tauntLine); }catch(e){} }, isBoss ? 700 : 380);
  if(isBoss && hasGsap()){ const bf = document.getElementById('battlefieldEl'); if(bf) gsap.fromTo(bf, {x:-6}, {x:0, duration:.5, ease:'elastic.out(1,0.3)', delay:.35}); }
}
function sbFragileUse(){ return ensureGroup("admin").then(()=> sbFragileUse.apply(this, arguments)); }
function sbAttackOf(){ return ensureGroup("admin").then(()=> sbAttackOf.apply(this, arguments)); }
function ceBudgetHTML(){ return ensureGroup("admin").then(()=> ceBudgetHTML.apply(this, arguments)); }
function ui27PartTerm(){ return ensureGroup("admin").then(()=> ui27PartTerm.apply(this, arguments)); }
function poolCardForEditor(){ return ensureGroup("admin").then(()=> poolCardForEditor.apply(this, arguments)); }
function rarityLabelOf(k){ const r = RARITY_DEFS.find(x=> x.key===k); return r ? r.label : k; }
function deckCopyProblemText(p){ const d = getCardDefs()[p.id] || {}; return p.n > p.cap ? TX('toast.pg-deck-over-copy-limit', {name: d.name || p.id, n: p.n, cap: p.cap, rarity: _t(rarityDef(d.rarity || 'common').label)}) : TX('toast.pg-deck-over-owned', {name: d.name || p.id, n: p.n, owned: p.owned}); }
function legacyDeckLooks(counts){
  const o = {};
  Object.keys(counts || {}).forEach(id=>{ const n = counts[id] | 0; if(n <= 0) return; const l = {};
    const sh = Math.min(n, shinyCopiesOwned(id)); if(sh) l.shiny = sh;
    let sk = null; try{ sk = window.UnitFX && UnitFX.equippedSkin(id); }catch(e){} if(sk && n - sh > 0) l['skin:' + sk] = 1;
    if(Object.keys(l).length) o[id] = l; });
  return o;
}
function lookModeOk(m){ return !!m && !m.fxLib && !['tutorial', 'sandbox', 'replay'].includes(m.mode); }
function wireLeaderDragDelegation(){
  if(leaderDragDelegationWired) return;
  leaderDragDelegationWired = true;
  document.addEventListener('dragstart', e=>{
    const el = e.target && e.target.closest && e.target.closest('#leaderWidget.summonable');
    if(!el) return;
    e.dataTransfer.setData('text/plain', LEADER_DRAG_PAYLOAD);
    el.classList.add('dragging');
  });
  document.addEventListener('dragend', e=>{
    const el = e.target && e.target.closest && e.target.closest('#leaderWidget');
    if(el) el.classList.remove('dragging');
    setTimeout(()=>{ document.querySelectorAll('.row-dragover, .drag-side-left, .drag-side-right, .drag-center').forEach(r=> r.classList.remove('row-dragover','drag-side-left','drag-side-right','drag-center'));
      try{ if(typeof clearPlacementPreview==='function' && !(matchState && matchState.resolving)) clearPlacementPreview({instant:true}); }catch(err){} }, 0);
  });
}
function wireHudChrome(){
  wireSettingsButton('Hud');
  const d = document.getElementById('acceptDrawHudBtn'); if(d) d.onclick = acceptDrawOffer;
}
function castleFallenNow(side, hp){ try{ const m = matchState; return !!(m && !(hp > 0) && m.mode !== 'sandbox' && (m.over || (m._castleGone && m._castleGone[side]))); }catch(e){ return false; } }
function fitTopRowControls(){
  try{
    const row = document.querySelector('#view-play .top-row-controls'); if(!row) return;
    const play = row.closest('.top-play-row') || row.parentNode, stack = row.closest('.top-right-stack') || row;
    trcMenuClose();
    TRC_EXTRA_IDS.forEach(id=>{ const b = document.getElementById(id); if(b) b.classList.add('trc-x'); });
    if(!document.getElementById('trcMoreBtn')){
      const more = document.createElement('button'); more.type = 'button'; more.className = 'btn small trc-more-btn'; more.id = 'trcMoreBtn'; more.textContent = '⋯';
      const t = TX('ui.vis5-more-controls'); more.title = t; more.setAttribute('aria-label', t); more.setAttribute('aria-haspopup', 'menu'); more.setAttribute('aria-expanded', 'false');
      more.addEventListener('click', trcMenuOpen);
      const sw = row.querySelector('.settings-wrap'); if(sw && sw.nextSibling) row.insertBefore(more, sw.nextSibling); else row.appendChild(more); }
    row.classList.remove('is-compact', 'is-menu'); play.classList.remove('trc-wrap');
    if(document.documentElement.dataset.layout !== 'B') return;
    const vw = fitTopRowControls._vw || (fitTopRowControls._vw = document.documentElement.clientWidth || window.innerWidth);
    const sig = vw + '|' + row.children.length + '|' + play.children.length + '|' + play.textContent + '|' + row.className + '|' + (document.fonts && document.fonts.status), memo = fitTopRowControls._memo;
    if(memo && memo.sig === sig && document.fonts && document.fonts.status === 'loaded'){ memo.cls.forEach(c=> c[0] === 'r' ? row.classList.add(c[1]) : play.classList.add(c[1])); return; }
    const done = ()=>{ fitTopRowControls._memo = {sig, cls: [...row.classList].filter(c=> c === 'is-compact' || c === 'is-menu').map(c=> ['r', c]).concat(play.classList.contains('trc-wrap') ? [['p', 'trc-wrap']] : [])}; };
    const fits = ()=>{
      const keep = stack.style.flex, kids = [...play.children]; kids.forEach(k=>{ k.dataset.trcFlex = k.style.flex; k.style.flex = 'none'; });
      const pr = play.getBoundingClientRect(), sr = stack.getBoundingClientRect(); let prevRight = -Infinity;
      for(let el = stack.previousElementSibling; el; el = el.previousElementSibling){ const r = el.getBoundingClientRect(); if(!r.width) continue; if(r.top < sr.bottom - 2 && r.bottom > sr.top + 2) prevRight = Math.max(prevRight, r.right); break; }
      const ok = sr.right <= Math.min(vw, pr.right) + 1 && sr.left >= prevRight + 4 && row.scrollWidth <= row.clientWidth + 1;
      kids.forEach(k=>{ k.style.flex = k.dataset.trcFlex || ''; delete k.dataset.trcFlex; }); stack.style.flex = keep; return ok; };
    if(fits()) return done();
    row.classList.add('is-compact'); if(fits()) return done();
    if(document.getElementById('appWrap') && document.getElementById('appWrap').classList.contains('mb2-raid')) return done();
    row.classList.add('is-menu'); if(!fits()) play.classList.add('trc-wrap');
    done();
  }catch(e){}
}
function maybeAutoSkip(){
  const m = matchState;
  if(!m || m.over || m.resolving || m.awaitingPass){ clearAutoSkipTimer(); return; }
  if(m.mode==='liveRanked' && (m.active!==m.liveMySeat || m.watch  )){ clearAutoSkipTimer(); return; }
  const me = m.players[viewerHandPid(m)];
  if(me.playedThisTurn || hasAnyMeaningfulAction(m, me)){ clearAutoSkipTimer(); return; }
  if(m.autoSkipTimer) return;
  m.autoSkipTimer = setTimeout(()=>{
    const cur = matchState;
    if(cur) cur.autoSkipTimer = null;
    if(!cur || cur.over || cur.resolving || cur.awaitingPass) return;
    if(cur.mode==='liveRanked' && cur.active!==cur.liveMySeat) return;
    const curMe = cur.players[viewerHandPid(cur)];
    if(curMe.playedThisTurn || hasAnyMeaningfulAction(cur, curMe)) return;
    skipTurn();
  }, m.finishing ? 0 : 500);
}
function fightClock(m){ return m && m.finishing ? 20 : 1; }
function initiativeSideOf(m){ if(!m) return null; return firstPidOf(m) === 1 ? 'A' : 'B'; }
function syncInitiativeCoin(){
  const m = matchState, bf = document.getElementById('battlefieldEl');
  if(!bf){ return; }
  let c = bf.querySelector(':scope > .init-coin');
  if(!m || m.over || m.mode==='sandbox'){ if(c) c.remove(); return; }
  const side = initiativeSideOf(m), mine = side === (viewerHandPid(m)===2 ? 'B' : 'A');
  if(!c){ c = document.createElement('div'); c.className = 'init-coin'; c.setAttribute('role', 'img'); bf.appendChild(c); }
  const was = c.dataset.side; c.dataset.side = mine ? 'mine' : 'theirs';
  try{ const mood = initCoinMood(m); if(mood) c.dataset.mood = mood; else delete c.dataset.mood; }catch(e){}
  c.title = mine ? 'Initiative: you strike first when two units face off evenly this round' : 'Initiative: the enemy strikes first when two units face off evenly this round';
  c.setAttribute('aria-label', mine ? 'Initiative: yours' : 'Initiative: the enemy\'s');
  if(was && was !== c.dataset.side && c.animate && !reducedMotion()){
    const dist = bf.getBoundingClientRect().height * 0.5, turns = dist / (Math.PI * (c.offsetWidth || 20)), deg = Math.round(turns * 360) * (mine ? 1 : -1);
    c.animate([{transform:'translateY(-50%) rotate(0deg)'}, {transform:`translateY(-50%) rotate(${deg}deg)`}], {duration:900, easing:'cubic-bezier(.65,0,.35,1)'});
    try{ fxHook('initCoin', c, side); }catch(e){}
  }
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
    return {uid, slot:rc.slot, gladiatorLeader:!!rc.gladiatorLeader, isLeader:!!rc.isLeader  , defId:rc.defId, hp:rc.hp, maxHp:rc.maxHp, atk: rc.atk!=null ? rc.atk : (d.attack||0), rallyBonus:rc.rallyBonus||0, worshipBonus:rc.worshipBonus||0, phaseAtk:rc.phaseAtk||0, ...pl1AuraSnap(rc)  , shellUntil:rc.shellUntil, shellArmor:rc.shellArmor||0, armorLoss:rc.armorLoss||0, tempered:rc.tempered||0, magicArmorLoss:rc.magicArmorLoss||0, readyDone:!!rc.readyDone, devoured:!!rc.devoured, carnageSeen:rc.carnageSeen||0  , bloomDeath:!!rc.bloomDeath  , momentumKills:rc.momentumKills||0  , tempHp:rc.tempHp||0, shield:rc.shield||0, thornsBonus:rc.thornsBonus||0, inspired:rc.inspired||0, dauntN:rc.dauntN||0  ,   poison:rc.poison||0, bleed:rc.bleed||0, scar:rc.scar||0, stunned:!!rc.stunned, wait:rc.wait||0, chained:!!rc.chained, chains:rc.chains||0  , frozen:rc.frozen||0, permafrost:rc.permafrost||0  , asleep:rc.asleep||0, paralyzed:rc.paralyzed||0, blind:rc.blind||0, smoke:rc.smoke||0, tipsy:rc.tipsy||0, confused:rc.confused||0, shocked:rc.shocked||0, corrode:rc.corrode||0, exposed:rc.exposed||0, exploit:rc.exploit||0, sk1Atk:rc.sk1Atk||0, vulnerable:rc.vulnerable||0, feeble:rc.feeble||0  , ffCounters:rc.ffCounters||0  , inspTokens:rc.inspTokens||0, pounceSpent:!!rc.pounceSpent, helmetGone:!!rc.helmetGone      , _hasteQuick:!!rc._hasteQuick  , creativity:rc.creativity||0, prayerTokens:rc.prayerTokens||0, staggered:rc.staggered||0, bound:rc.bound||0, webbed:rc.webbed||0, pinDown:rc.pinDown||0  , lassoed:rc.lassoed||0, cowering:!!rc.cowering  , brittle:rc.brittle||0  , hardened:rc.hardened||0, emboldened:rc.emboldened||0  , ...sk3Snap(rc)  , toxin:rc.toxin||0, gpoison:rc.gpoison||0  , en5On:rc.en5On||''  , ctxOn:rc.ctxOn||''  , hibernating:!!rc.hibernating  , invisible:rc.invisible||0, invincible:rc.invincible||0, daunts: rc.daunts ? rc.daunts.slice() : [], inBloom:!!rc.inBloom, bloomed:!!rc.bloomed, bloomCopy:!!rc.bloomCopy  , packChain:rc.packChain||0, packChainBonus:rc.packChainBonus||0, revivedOnce:!!rc.revivedOnce, rememberSpent:!!rc.rememberSpent, water:rc.water||0, burn:rc.burn||0  , ...eq2Snap(rc)  };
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
function fitBfDivider(){
  const bf = document.getElementById('battlefieldEl'), inner = document.getElementById('battlefieldInner'); if(!bf || !inner) return;
  const dv = inner.querySelector(':scope > .battlefield-divider'); if(!dv) return;
  const T = battlefieldLeanX + battlefieldPanX, S = Math.max(0.2, battlefieldScale || 1), W = inner.offsetWidth, L0 = inner.offsetLeft, BW = bf.clientWidth, pad = 10 + Math.ceil(Math.abs(battlefieldTilt || 0) * 5);
  const xAt = sx=> W/2 + (sx - L0 - W/2 - T)/S;
  const sxL = Math.max(pad, L0 + 10), sxR = Math.min(BW - pad, L0 + W - 10);
  const ml = Math.ceil(xAt(sxL)), mr = Math.ceil(W - xAt(sxR));
  dv.style.marginLeft = ml + 'px'; dv.style.marginRight = mr + 'px';
}
function wireBattlefieldPan(){
  if(battlefieldPanWired) return;
  battlefieldPanWired = true;
  const THRESH = 8;
  let tracking = false, dragging = false, startX = 0, startPanX = 0;
  const getBattlefield = ()=> document.querySelector('.battlefield');
  const shouldIgnore = (target)=> !!(target.closest && target.closest('[draggable="true"], button, .discardzone, .skipzone, a, input, select, textarea'));
  function tryStart(target, clientX){
    const battlefield = getBattlefield();
    if(!battlefield || !battlefield.classList.contains('pannable')) return false;
    if(!battlefield.contains(target) || shouldIgnore(target)) return false;
    tracking = true; dragging = false; startX = clientX; startPanX = battlefieldPanX;
    return true;
  }
  function moveTo(clientX){
    if(!dragging){
      if(Math.abs(clientX-startX) < THRESH) return;
      dragging = true;
      cancelBattlefieldRecenter();
      const battlefield = getBattlefield();
      if(battlefield) battlefield.classList.add('panning');
      const inner = document.getElementById('battlefieldInner');
      if(inner) inner.style.transition = 'none';
    }
    battlefieldPanX = startPanX + (clientX-startX);
    applyBattlefieldTransform();
  }
  function finish(){
    if(!tracking) return;
    tracking = false;
    if(dragging){
      dragging = false;
      const battlefield = getBattlefield();
      if(battlefield) battlefield.classList.remove('panning');
      const inner = document.getElementById('battlefieldInner');
      if(inner) inner.style.transition = '';
      recenterBattlefieldPan();
    }
  }
  document.addEventListener('mousedown', e=>{ if(e.button===0) tryStart(e.target, e.clientX); });
  document.addEventListener('mousemove', e=>{ if(tracking) moveTo(e.clientX); });
  document.addEventListener('mouseup', ()=> finish());
  document.addEventListener('touchstart', e=>{
    if(!e.touches || !e.touches[0]) return;
    tryStart(e.target, e.touches[0].clientX);
  }, {passive:true});
  document.addEventListener('touchmove', e=>{
    if(!tracking || !e.touches || !e.touches[0]) return;
    moveTo(e.touches[0].clientX);
  }, {passive:true});
  document.addEventListener('touchend', ()=> finish());
  document.addEventListener('touchcancel', ()=> finish());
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
function mb2OccupiedSlots(m){
  let lo = Infinity, hi = -Infinity;
  const see = s=>{ s = +s; if(Number.isFinite(s)){ if(s < lo) lo = s; if(s > hi) hi = s; } };
  [1, 2].forEach(pid=>{ const pl = m && m.players && m.players[pid]; if(!pl) return;
    ['left', 'center', 'right'].forEach(k=> ((pl.row && pl.row[k]) || []).forEach(c=>{ if(c && Number.isInteger(c.slot)) see(c.slot); }));
    (pl.reserve || []).forEach(row=>{ if(row) Object.keys(row).forEach(sl=>{ if(row[sl]) see(sl); }); }); });
  return lo <= hi ? [lo, hi] : null;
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
function deckHasEcclesia(m, pl){
  if(!pl) return false; if(pl._hasEcclesia !== undefined) return pl._hasEcclesia;
  const defs = getCardDefs(), isE = x=>{ const d = defs[x && (x.defId || x)]; return !!(d && (d.prayerReq > 0 || (d.effects && d.effects.prayer) || d.mechanicLine==='grace' || (d.archetypes||[]).includes('Ecclesia'))); };
  const any = (pl.deck||[]).some(isE) || (pl.hand||[]).some(isE) || (pl.graveyard||[]).some(isE) || (pl.exile||[]).some(isE) || ['left','center','right'].some(l=> (pl.row[l]||[]).some(isE));
  pl._hasEcclesia = any; return any;
}
function deckHasDevilry(m, pl){
  if(!pl) return false; if(pl._hasDevilry !== undefined) return pl._hasDevilry;
  const defs = getCardDefs(), isD = x=>{ const d = defs[x && (x.defId || x)]; return !!(d && (isDevilryDef(d) || d.mechanicLine==='devilry' || d.devilryCost)); };
  const any = (pl.deck||[]).some(isD) || (pl.hand||[]).some(isD) || (pl.graveyard||[]).some(isD) || (pl.exile||[]).some(isD) || ['left','center','right'].some(l=> (pl.row[l]||[]).some(isD));
  pl._hasDevilry = any; return any;
}
function isDevilryDef(d){ return !!(d && (d.darkSummon || (Array.isArray(d.archetypes) && (d.archetypes.includes('Imp') || d.archetypes.includes('Devil'))))); }
function vis4ShieldBreak(el){
  if(!el || !hasGsap() || reducedMotion() || !fxAtLeast('low')) return;
  const {r, c} = vis4ShieldRect(el, 'is-break');
  const tl = gsap.timeline({onComplete:()=> r.remove()}); tl.to(r, {opacity:1, scale:1.03, duration:.07}).to(r, {opacity:0, duration:.1, delay:.12});
  tl.add(()=>{ const N = 6; for(let i = 0; i < N; i++){ const col = i % 3, row = Math.floor(i / 3), pw = c.w / 3, ph = c.h / 2, px = c.x - c.w/2 + pw * (col + .5), py = c.y - c.h/2 + ph * (row + .5);
      const p = en2Layer('', 'vis4-shield-pane'); gsap.set(p, {x:px, y:py, xPercent:-50, yPercent:-50, width:pw - 3, height:ph - 3, opacity:.95, rotation:0});
      const ang = Math.atan2(py - c.y, px - c.x), dist = Math.max(c.w, c.h) * (.22 + Math.random() * .12);
      gsap.to(p, {x: px + Math.cos(ang) * dist, y: py + Math.sin(ang) * dist + c.h * .12, rotation: (Math.random() * 2 - 1) * 28, opacity:0, scale:.8, duration:.55, ease:'power2.out', onComplete:()=> p.remove()}); }
    try{ const t = el.querySelector('.card-tile') || el; t.animate([{filter:'brightness(1.5)'}, {filter:'brightness(1)'}], {duration:220}); }catch(e){} }, .12);
}
function bountyHoldingNow(){
  const m = matchState; if(!m || m.over || m.resolving) return false;
  return m.selectedUid!=null || !!(bwPressedCard && bwPressedCard.isConnected) || !!document.querySelector('#handStrip .card-tile.dragging, #leaderWidget.dragging, .hand-drag-ghost');
}
function syncLeaderAfford(){ try{ const m = matchState, el = document.getElementById('leaderWidget'); if(!m || !el || !el.classList.contains('summonable')) return; el.classList.toggle('is-unaffordable', !m.engine.canPlay(m.players[myPidInMatch(m)], m.leaderDefId, null)); }catch(e){} }
function applyHandPreviewStats(m, me, strip){
  try{
    if(!m || !m.engine || !m.engine.previewPlayStats || m.over || !strip) return;
    const pid = viewerHandPid(m), defs = getCardDefs();
    strip.querySelectorAll('[data-handuid]').forEach(el=>{
      const uid = Number(el.getAttribute('data-handuid')), hc = me.hand.find(h=> h.uid === uid); if(!hc) return;
      const d = defs[hc.defId]; if(!d) return;
      const pa = Math.max(0, (d.attack|0) - (hc.consterned|0)), ph = Math.max(1, (d.health|0) - (hc.consterned|0));
      const pv = m.engine.previewPlayStats(m.players, pid, uid); if(!pv) return;
      const setNum = (sel, val, printed, kind)=>{ const sp = el.querySelector('.stats ' + sel); if(!sp || val === printed) return;
        const ic = sp.querySelector('i.sg'), icHTML = ic ? ic.outerHTML : '';
        sp.innerHTML = `${icHTML}<span class="sim-stat ${amendCls(val, kind === 'atk' ? d.attack : d.health)}">${val}</span>`;
        sp.title = TX(kind === 'atk' ? 'ui.ui4-sim-atk' : 'ui.ui4-sim-hp', {n: val, printed}); el.classList.add('has-sim'); };
      setNum('.atk', pv.atk, pa, 'atk'); setNum('.hp', pv.hp, ph, 'hp');
    });
  }catch(e){}
}
function aiActNow(){
  const m = matchState; if(!m) return;
  const events = [];
  const prePos = boardPosSnapshot(m);
  try{ if(m.engine.setAiLevel) m.engine.setAiLevel(cpuAiLevelOfMatch(m)); }catch(e){}
  if(!(()=>{ try{ return tutorialScriptedCpuPlay(m, events); }catch(e){ return false; } })()) m.engine.aiTakeTurn(m.players, m.sideOf, 2, m.stats, events);
  try{ events.filter(ev=> ev.type==='play' && ev.side==='B').forEach(ev=> maybeDangerWarn(ev.defId)); }catch(e){}
  dbgJ('cpu', events.filter(ev=> ev.side==='B' && (ev.type==='play' || ev.type==='pitch' || ev.type==='discard')).map(ev=> [ev.type, ev.defId, ev.uid]));
  const firstPlay = events.findIndex(ev=> ev.type==='play');
  const now = firstPlay < 0 ? events : events.slice(0, firstPlay + 1), later = firstPlay < 0 ? [] : events.slice(firstPlay + 1);
  const ARRIVAL_NOW = new Set(['play', 'lumber', 'pitch', 'draw', 'discard', 'converge']);
  const deferred = later.filter(ev=> !ARRIVAL_NOW.has(ev.type));
  try{ const re = document.getElementById('rowEnemy'); if(re){ const r = re.getBoundingClientRect();
    events.filter(ev=> ev.type==='play' && ev.side==='B' && ev.uid!=null).forEach(ev=> pendingEntranceOrigins.set(String(ev.uid), {x: r.left + r.width/2, y: Math.max(-60, r.top - 150), rotate: 0, kind: uip1Riser(ev.defId) ? 'rise' : 'hand'  , enemyHand:true})); } }catch(e){}
  fightSafe(()=> ui14NoteArrivalSpawns(events), 'ui14NoteArrivalSpawns');
  now.concat(later.filter(ev=> ARRIVAL_NOW.has(ev.type))).forEach(ev=> fightSafe(()=>{ pushLog(ev); renderVfxForEvent(ev); }, 'ai event ' + ev.type));
  m.aiArrivalEvents = deferred;
  fightSafe(()=> holdArrivalDead(m, prePos, deferred, events)  , 'holdArrivalDead');
  if(m.raidFull) fightSafe(()=>{ const plays = raidBossRowPlays(m, null); plays.forEach((pl, i)=>{ pushLog({type:'raidBossPlay', side:'B', defId:pl.defId, uid:pl.uid, row:pl.row, slot:pl.slot}); reserveSlotPut(m, 2, pl.row, pl.slot); bossRowPlayFx(pl.uid, i); }); }, 'raidBossRowPlays');
  try{ const p2 = m.players[2], acted = events.some(ev=> ev.side==='B' && (ev.type==='play' || ev.type==='pitch' || ev.type==='discard'));
    const empty = ['left','center','right'].every(l=> !(p2.row[l]||[]).some(c=> c && !c.gap && c.hp > 0));
    if(!acted && empty && m.mode!=='pc' && m.mode!=='liveRanked') setTimeout(()=>{ if(matchState===m && !m.over) emptyFieldDustPuff(document.getElementById('rowEnemy')); }, 450); }catch(e){}
}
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
function fightLockNet(m){
  const now = performance.now();
  if(!m || !m.resolving || m.over || m.resultDecided || m.liveReplaying || m.mode==='liveRanked' || m.mode==='pc' || m.fxLib || m.testKit || now - (m._rrBeat || now) < (m._upkeep ? 20000 : 8000) || ui27Away() || now - ui27BackAt < 3000) return false;
  const anim = fightAnimating(); if(document.querySelector(BLOCKING_UI_SEL) || (anim && now - m._rrBeat < (m._upkeep ? 30000 : 20000))) return false;
  dbgJ('net', Object.assign({lock: m._upkeep ? 'upkeep' : 'resolving', animating: anim}, dbgLock(m)));
  try{ console.warn('[fight] a round held the input with nothing moving; finishing it'); }catch(e){}
  m._committing = null; fightRecoverRound(m, m._rrRound0); dbgUpload('net'); return true;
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
function fieldResSideHTML(m, mine){
  if(!m || !m.players) return '';
  const mePid = viewerHandPid(m), pid = mine ? mePid : (mePid === 1 ? 2 : 1);
  const hold = m._resHold && m._resHold[pid], p0 = m.players[pid];
  const p = hold ? Object.assign({}, p0, Object.fromEntries(Object.keys(hold).map(k=> [k, Math.max(0, (p0[k]||0) - hold[k])]))) : p0;
  const pills = sideResourcePillsHTML(m, p, mine);
  try{ fxHook('fieldRes', m, pid, p0, mine); }catch(e){}
  return mine ? `<div class="field-res mine" id="fieldResMine">${pills}</div>` : `<div class="field-res enemy" id="fieldResEnemy">${pills}</div>`;
}
function closeGravePeek(){ document.querySelectorAll('.grave-peek').forEach(e=> e.remove()); }
function castleShieldSync(side, shOverride){
  const m = matchState; if(!m) return;
  try{ ribbonShieldSync(side, shOverride); }catch(e){}
  const hq = m.players[side==='A' ? 1 : 2].hq, el = hqTileEl(side); if(!el || !hq) return;
  const tile = el.classList.contains('card-tile') ? el : el.querySelector('.card-tile'); if(!tile) return;
  if(shOverride==null && m.resolving && m.displayHqShield && m.displayHqShield[side] != null) shOverride = m.displayHqShield[side];
  const sh = Math.max(0, shOverride!=null ? shOverride : (hq.shield||0));
  let badge = tile.querySelector(':scope > .castle-shield');
  if(!(hq.maxShield > 0)){ if(badge) badge.remove(); return; }
  if(!badge){ badge = document.createElement('div'); badge.className = 'castle-shield'; tile.appendChild(badge); }
  const lay = armourLayerNow(hq.shieldLayers, sh), col = ARMOUR_LAYER_COLOURS[Math.min(ARMOUR_LAYER_COLOURS.length - 1, lay.k)];
  badge.textContent = '🔷' + sh + ((hq.shieldLayers||[]).length > 1 && sh > 0 ? ` ·L${lay.k + 1}` : ''); badge.classList.toggle('is-broken', sh <= 0);
  badge.style.setProperty('--sh-a', col[0]); badge.style.setProperty('--sh-b', col[1]);
  badge.title = sh > 0 ? `Skirmish Armour: ${sh} — soaks hits before the bramble's Health` : 'Skirmish Armour broken';
}
function isMagicDef(d){ return !!(d && ((d.effects && d.effects.magic) || d.dmgType === 'magic')); }
function atkPlateCls(d){ const k = atkElementOf(d); return k ? ' atk-el atk-' + (k === 'heat' ? 'fire' : k) : ''; }
function deathVfx(uid){
  try{ window.snapGuardWake && window.snapGuardWake(); }catch(e){}
  const el = boardCardEl(uid);
  if(!el) return;
  try{ if(el.querySelector('.guard-plates')){ if(window.UnitFX && UnitFX.guardBreak && fxAtLeast('low') && !el.classList.contains('guard-down')  ){ UnitFX.guardBreak(el, {speed:(matchState && matchState.speedMult) || 1}); SoundKit.clang(); } else el.querySelector('.guard-plates').classList.add('is-broken'); } }catch(e){}
  try{ p3Farewell(el); }catch(e){}
  { const fxd = {uid, style:deathStyleFor(uid), handled:false}; fxHook('deathLook', el, fxd); if(fxd.handled) return; }
  { const how = {burn:'burn', poison:'poison'}[deathStyleFor(uid)];
    if(how && !(flippingEls.has(String(uid))) && vrLook('deathBy', el, {how})){ if(hasGsap()) gsap.killTweensOf(el, 'opacity,scale,y'); try{ how === 'burn' ? SoundKit.burnAway() : SoundKit.bleedOut('poison'); if(how === 'poison') SoundKit.bubble(); }catch(e){} return; } }
  const skull = document.createElement('div');
  skull.className = 'death-skull';
  skull.textContent = '💀';
  el.appendChild(skull);
  const {death} = animMs();
  const isFlipping = flippingEls.has(String(uid));
  const style = deathStyleFor(uid);
  const rcD = matchState && matchState.replayCards && matchState.replayCards[uid];
  const isToken = !!(rcD && (getCardDefs()[rcD.defId]||{}).token);
  const iceShards = !isToken && style==='cold' && !!(window.ProcFX && ProcFX.shatter && fxAtLeast('med') && !reducedMotion()) && (()=>{ try{ ProcFX.shatter(el.querySelector('.card-tile') || el, {seed:String(uid), power:.75, gravity:1.2}); return true; }catch(e){ return false; } })();
  const pixDeath = isToken || (style==='fall' && !iceShards && typeof fxStyle === 'function' && fxStyle()==='pixel');
  const burnt = iceShards ? true : pixDeath && style!=='burn' ? pixelShatterVfx(el, Math.round(death*1.1)) : style==='burn' ? burnAwayVfx(el, Math.round(death*1.25)) : style==='fall' ? fallDeathVfx(el, Math.round(death*1.3)) : bleedOutVfx(el, Math.round(death*1.4), style);
  try{ if(pixDeath && style!=='burn' && (isToken || burnt)) SoundKit.pixelShatter(); else if(style==='burn') SoundKit.burnAway(); else if(style==='fall'){ if(!burnt) SoundKit.knockOut(); } else SoundKit.bleedOut(style); }catch(e){}
  if(burnt && (style==='fall' || pixDeath || iceShards) && style!=='burn') skull.style.display = 'none';
  const bleedFall = burnt && !isToken && !iceShards && style==='bleed' && hasGsap();
  if(bleedFall){ skull.style.display = 'none'; setTimeout(()=>{ if(el.isConnected) fallDeathVfx(el, Math.round(death*0.7)); }, Math.round(death*0.9)); }
  try{ if(style==='burn') battleLightAt(el, 'heat', false); }catch(e){}
  try{ if(style==='cold' && window.SkillFX && SkillFX.elementDeath){ SkillFX.elementDeath(el, style, {particlesOnly:true}); SoundKit.iceShatter(); } }catch(e){}
  if(hasGsap() && !isFlipping){
    gsap.killTweensOf(el, 'opacity,scale,y');
    if(burnt && (style==='fall' || isToken || bleedFall) && style!=='burn'){   }
    else if(burnt && style==='burn') gsap.to(el, {scale:.94, y:4, duration:death*1.25/1000, ease:'power1.in'});
    else if(burnt) gsap.to(el, {opacity:0, scale:.92, y:12, duration:death*0.55/1000, delay:death*0.85/1000, ease:'power1.in'});
    else gsap.to(el, {opacity:0, scale:.8, y:10, duration:death/1000, ease:'power1.in'});
    gsap.delayedCall(death/1000, ()=> skull.remove());
  } else if(hasGsap() && isFlipping){
    gsap.delayedCall(death/1000, ()=> skull.remove());
  } else {
    el.classList.add('dying');
    setTimeout(()=> skull.remove(), 650);
  }
}
function deckPileStyle(n){
  const k = Math.min(6, Math.ceil((n||0) / 4)); if(!k) return '';
  const edges = Array.from({length:k}, (_, i)=> `${i+1}px ${i+1}px 0 ${i % 2 ? 'rgba(60,40,20,.85)' : 'rgba(236,214,170,.95)'}`);
  return `box-shadow:${edges.join(', ')}, ${k}px ${k+3}px 0 rgba(0,0,0,.22); top:${-k}px; left:${-k}px; margin-top:0;`;
}
function syncSkyFx(m, phase){
  const bf = document.getElementById('battlefieldEl'); if(!bf) return;
  const misty = !!(m && !m.over && (matchFieldRules(m) || {}).misty);
  const ph = phase || (m && m.engine && m.engine.getPhase && m.engine.getPhase());
  const tone = misty ? 'misty' : (m && !m.over && ph && dayNightOn(m) && matchPhaseMatters(m)) ? skyToneOf(m, ph) : null;
  let sky = bf.querySelector(':scope > .sky-fx:not(.sky-out):not(.sky-creep)');
  if(!tone){ bf.querySelectorAll(':scope > .sky-fx').forEach(x=> x.remove()); skyToneLast = null; skyShadeLast = null; skyStepEase = null; skyPhaseEase = null; return; }
  const shade = skyShadeOf(m, ph, tone);
  if(!sky){ sky = document.createElement('div'); sky.setAttribute('aria-hidden', 'true'); bf.insertBefore(sky, bf.firstChild);
    { const pe = skyPhaseEase, gone = pe ? performance.now() - pe.t0 : 1e9;
      if(pe && gone < SKY_PHASE_MS && pe.to === skyClassFor(tone, shade) && !reducedMotion()){ skyPhaseLayers(bf, sky, pe, gone); skyToneLast = tone; skyShadeLast = shade; return; } }
    const se = skyStepEase, left = se ? SKY_STEP_MS - (performance.now() - se.t0) : 0;
    if(se && left > 0 && se.to === skyClassFor(tone, shade)){ sky.className = se.from; void sky.offsetWidth; skyStepApply(sky, se.to, SKY_STEP_MS - left); skyToneLast = tone; skyShadeLast = shade; return; }
    if(skyToneLast && (skyToneLast !== tone || skyShadeLast !== shade)){ sky.className = skyClassFor(skyToneLast, skyShadeLast); void sky.offsetWidth; } }
  { const cur = (sky.className.match(/tone-(\w+)/) || [])[1], curShade = (sky.className.match(/nstep-(\d)/) || [])[1] || '';
    if(skyPhaseEase && performance.now() - skyPhaseEase.t0 < SKY_PHASE_MS && skyPhaseEase.to === skyClassFor(tone, shade) && sky.className.indexOf(skyPhaseEase.to) === 0){ skyToneLast = tone; skyShadeLast = shade; return; }
    if(cur && !sky.classList.contains('sky-sweep') && skyStepFamily(cur) && skyStepFamily(cur) === skyStepFamily(tone) && (cur !== tone || curShade !== shade) && !reducedMotion()){
      const from = skyClassFor(cur, curShade), to = skyClassFor(tone, shade);
      skyStepEase = {from, to, t0: performance.now()}; skyStepApply(sky, to, 0); skyToneLast = tone; skyShadeLast = shade; return; }
    if(cur === tone && curShade === shade && !sky.classList.contains('sky-sweep')){ skyToneLast = tone; skyShadeLast = shade; return; } }
  const curTone = (sky.className.match(/tone-(\w+)/) || [])[1], curShade = (sky.className.match(/nstep-(\d)/) || [])[1] || '';
  if(curTone && curTone !== tone && tone !== 'misty' && curTone !== 'misty' && !reducedMotion() && sky.isConnected){
    skyStepEase = null; skyPhaseEase = {from: skyClassFor(curTone, curShade), to: skyClassFor(tone, shade), t0: performance.now()};
    skyPhaseLayers(bf, sky, skyPhaseEase, 0); skyToneLast = tone; skyShadeLast = shade; return;
  }
  sky.className = skyClassFor(tone, shade); skyToneLast = tone; skyShadeLast = shade;
  if(tone === 'misty') sky.style.animationDelay = (-((performance.now() / 1000) % 90)).toFixed(2) + 's';
}
function flyerWindPips(e, lw){
  const out = [];
  if(e.flying){
    if(lw && lw.k === 'cross') out.push(`<span class="ab-windpair wind-live wind-cross${lw.heavy ? ' is-heavy' : ''}" title="${escapeAttr(TX(lw.heavy ? 'ui.eng20-wind-heavy-cross' : 'ui.eng20-wind-cross'))}"><span class="ab-wing">${iconHTML('flying', '🪽')}</span><b class="wind-x2 wind-cross-hp">+0/${lw.hp}</b></span>`);
    else if(lw && lw.k === 'tail') out.push(`<span class="ab-windpair wind-live wind-tail${lw.heavy ? ' is-heavy' : ''}" title="${escapeAttr(TX('ui.wind-tail-wing') + ' ' + TX('ui.wind-tail-quick') + (lw.heavy ? ' ' + TX('ui.eng20-float-heavy-tail') : ''))}"><span class="ab-wing">${iconHTML('flying', '🪽')}</span><span class="ab-quick ab-wind-quick">${iconHTML('quick', '👢')}</span>${lw.heavy ? '<b class="wind-x2 wind-ff">+⏩</b>' : ''}</span>`);
    else out.push(`<span class="ab-wing">${iconHTML('flying', '🪽')}</span>`);
  }
  if(e.quick && !(e.flying && lw && lw.k === 'tail')) out.push(`<span class="ab-quick">${iconHTML('quick', '👢')}</span>`);
  return out;
}
function tideRiseTilt(){ return Math.round((Math.random()*2 - 1)*TIDE_RISE_TILT_MAX*10)/10; }
function tideSceneSet(m, k){
  if(!m || !TIDE_SCENE_Y[k]) return; const cur = m._tideScene; if(cur && cur.k === k) return;
  m._tideScene = {k, from: cur ? cur.k : 'none', at: cur ? Date.now() : 0, tilt: tideRiseTilt()};
}
function guidedStepsFor(m){ const st = Math.min(2, (m && m.tutorialStage) || 1); return GUIDED_STEPS.filter(g=> (g.stage||1) === st); }
function maybeShowCoachTip(){
  const m = matchState;
  if(m && m.fxLib) return;
  if(m && (m.mode === 'liveRanked' || m.liveReplaying)) return;
  try{ tutorialAllyRemarks(m); }catch(e){}
  try{ if(m && !m.resolving && m.mode !== 'tutorial') lumberDrawNudges(m); }catch(e){}
  try{ if(m && !m.over && !m.resolving && !coachOpen && !coachSeen.has('castle-shield') && COACH_MODES.has(m.mode) && m.mode !== 'tutorial' && (m.players[2].hq.shield||0) > 0 && !(m.conquestNode && m.conquestNode.mapId === 'm1' && (()=>{ const f = CONQUEST_MAPS.find(x=> x.id==='m1').nodes.filter(n=> n.kind !== 'tutorial'); return m.conquestNode.nodeId !== (f[f.length-1]||{}).key; })())){ const el = hqTileEl('B');
    if(el){ showCoachTip({id:'castle-shield', html:'🔷 This bramble has a <b class="kw-jargon">Shield</b>: the blue number. Hits break the Shield first, then its Health.', text:TX('coach.this-castle-has-a-shield-hits'), anchor:()=> hqTileEl('B')}, el); return; } } }catch(e){}
  try{ if(m && !m.over && !m.resolving && !coachOpen && m.conquestNode){ const fn = findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId), nd = fn && fn.node;
    if(nd && nd.lesson === 'rank'){
      if(!coachSeen.has('rank-pay')){ const el = hqTileEl('B'); if(el){ showCoachTip({id:'rank-pay', text:TX('coach.tougher-fights-pay-more-elites-and'), anchor:()=> hqTileEl('B')}, el); return; } }
      const me = m.players[1].hq; if(!coachSeen.has('rank-hp') && me.hp < me.maxHp){ const el = hqTileEl('A'); if(el){ showCoachTip({id:'rank-hp', text:TX('coach.the-less-health-your-castle-loses'), anchor:()=> hqTileEl('A')}, el); return; } }
    } } }catch(e){}
  if(!m || m.over || !COACH_MODES.has(m.mode) || m.resolving || coachOpen) return;
  const g = guidedStepActive(m);
  if(g){ const el = g.anchor(); if(el){ showCoachTip(g, el); return; } if(g.action) return; }
  matchNumberOf(m);
  const pl = pitchLessonTip(m);
  if(pl){ const el = pl.anchor(); if(el){ showCoachTip(pl, el); return; } }
  const tl = triggerLessonTip(m);
  if(tl){ const el = tl.anchor(); if(el){ showCoachTip(tl, el); return; } }
  const pg = peekGateTip(m);
  if(pg){ lastPeekUid = null; const el = pg.anchor(); if(el){ showCoachTip(pg, el); return; } }
  if(m.mode==='tutorial' && guidedStepsFor(m).some(st=> !coachSeen.has(st.id) && !st.optional)) return;
  if(m.mode==='tutorial' && m._tipRound === m.round) return;
  const cands = passiveTipCandidates(); if(coachPendingId){ const i = cands.findIndex(t=> t.id === coachPendingId); if(i > 0) cands.unshift(cands.splice(i, 1)[0]); }
  for(const tip of cands){
    if(coachSeen.has(tip.id)) continue;
    const el = tip.anchor(); if(!el) continue;
    m._tipRound = m.round; showCoachTip(tip, el); return;
  }
}
function showCoachTip(tip, anchorEl){
  if(matchState && (matchState.mode === 'liveRanked' || matchState.liveReplaying)) return;
  if(matchState && matchState.over && !matchState.winModalDismissed && tip && !/^(leader|rank)/.test(tip.id||'')) return;
  hideCoachTip(); if(tip && tip.id === coachPendingId) coachPendingId = null; document.querySelectorAll('.leader-arrive-ribbon').forEach(e=> e.remove());
  const b = document.createElement('div');
  b.className = 'coach-tip'+(tip.block?' is-blocking':''); b.setAttribute('role', tip.block ? 'dialog' : 'status');
  const btnLabel = tip.action || tip.fadeMs ? '' : (tip.block || tip.next ? 'Next ▶' : 'Got it');
  b.innerHTML = `<div class="coach-text">${keywordizeHTML(tip.html && !(window.BramblewoodI18n && BramblewoodI18n.current() !== 'en')   && !(GUIDED_STEPS.includes(tip) && tutorialCfg.steps && tutorialCfg.steps[tip.id]) ? tip.html : escapeHtml(GUIDED_STEPS.includes(tip) ? guidedStepText(tip) : tip.text))}</div>${btnLabel?`<button type="button" class="btn small primary coach-ok">${btnLabel}</button>`:''}`;
  if(tip.block){
    coachShield = document.createElement('div'); coachShield.className = 'coach-shield' + (tip.noDim ? ' is-clear' : '');
    coachShield.addEventListener('click', ()=>{ b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge'); });
    document.body.appendChild(coachShield);
  }
  document.body.appendChild(b); stackLater();
  if(tip.id === 'pl-need'){ const z = document.getElementById('dropDiscard'); if(z && !z.querySelector('.pitch-nudge')){ const t = document.createElement('span'); t.className = 'pitch-nudge'; t.setAttribute('aria-hidden', 'true'); t.textContent = TX('ui.onboard3-pitch'); z.appendChild(t); } }
  let spot = null, pointer = null;
  if((GUIDED_STEPS.includes(tip) || tip.gate) && !tip.fadeMs){
    spot = document.createElement('div'); spot.className = 'coach-spotlight'; spot.setAttribute('aria-hidden', 'true');
    pointer = document.createElement('div'); pointer.className = 'coach-pointer' + (tip.action ? ' is-action' : '') + (tip.ring ? ' is-ring' : ''); pointer.setAttribute('aria-hidden', 'true');
    pointer.innerHTML = tip.ring ? '<span class="cp-target"></span>' : '<span class="cp-ring"></span><span class="cp-hand">👆</span>';
    if(tip.ring) spot.classList.add('is-round');
    if(tip.noDim) spot = null;
    if(spot) document.body.appendChild(spot); document.body.appendChild(pointer);
    b.classList.add('has-spot');
  }
  const place = ()=>{
    if(tip.action && tip.done && matchState && tip.done(matchState)){ markCoachSeen(tip.id); hideCoachTip(); setTimeout(maybeShowCoachTip, 500); return; }
    if(!anchorEl.isConnected){
      const fresh = (tip.anchor && tip.anchor());
      if(fresh){ anchorEl.classList.remove('coach-anchor'); anchorEl = fresh; anchorEl.classList.add('coach-anchor'); }
      else { b.classList.add('anchor-lost'); return; }
    }
    b.classList.remove('anchor-lost');
    if(tip.action && tip.done && matchState && tip.done(matchState)){ markCoachSeen(tip.id); hideCoachTip(); setTimeout(maybeShowCoachTip, 500); return; }
    b.classList.remove('uxe-dock');
    const r = anchorEl.getBoundingClientRect(), bw = b.offsetWidth, bh = b.offsetHeight, W = window.innerWidth, H = window.innerHeight;
    let x = Math.max(8, Math.min(W - bw - 8, r.left + r.width/2 - bw/2));
    let y = r.top - bh - 14, below = false;
    if(y < 8){ y = r.bottom + 14; below = true; }
    if(y + bh > H - 8){ y = Math.max(8, H - bh - 8); }
    if(r.height > H * 0.45 && (below || y + bh > r.bottom)){ y = Math.max(8, Math.min(H - bh - 8, r.top + 18)); below = true; }
    const keep = !matchState ? [] : [...document.querySelectorAll('.leader-widget, [data-hq], .board-card[data-uid]'  )].filter(el=> el !== anchorEl && !el.contains(anchorEl) && !anchorEl.contains(el)).map(el=> el.getBoundingClientRect()).filter(k=> k.width);
    const hits = (cx, cy)=> keep.some(k=> cx < k.right + 4 && cx + bw > k.left - 4 && cy < k.bottom + 4 && cy + bh > k.top - 4);
    if(hits(x, y)){
      const ys = [y, below ? r.top - bh - 14 : r.bottom + 14].filter(v=> v >= 8 && v + bh <= H - 8);
      const xs = [x].concat(...keep.map(k=> [k.right + 8, k.left - bw - 8])).filter(v=> v >= 8 && v + bw <= W - 8);
      outer: for(const cy of ys) for(const cx of xs) if(!hits(cx, cy)){ x = cx; below = cy > r.top; y = cy; break outer; }
    }
    if(!tip.block && W <= 640 && matchState){ const hud = document.querySelector('#view-play .top-row-controls'), hr = hud && hud.getBoundingClientRect();
      if(hr && hr.height > 0 && y < hr.bottom + 4 && y + bh > hr.top - 4){ y = Math.min(H - bh - 8, hr.bottom + 8); below = true; } }
    if(!tip.block && W <= 640 && matchState){ const bf = document.getElementById('battlefieldEl'), hs = document.getElementById('handStrip'), ps = fightPassEl();
      const br = bf && bf.getBoundingClientRect(), hr = hs && hs.getBoundingClientRect(), pr = ps && ps.getBoundingClientRect(), gd = document.getElementById('dropDiscard'), grr = gd && gd.getBoundingClientRect();
      if(br && hr && hr.height > 0 && ((y < br.bottom && y + bh > br.top) || y + bh > hr.top + 2  )){
        b.style.setProperty('--dock-w', Math.max(200, Math.min(pr && pr.width > 0 && pr.left > W/2 ? pr.left - 6 : W - 8, grr && grr.width > 0 && grr.left > W/3 ? grr.left - 6 : W - 8) - 8)+'px');   b.classList.add('uxe-dock');
        const dh = b.offsetHeight, dy = hr.top - dh - 6;
        if(dy >= br.bottom - 4 && !(r.bottom > dy && r.top < dy + dh)){ x = 8; y = dy; below = false; b.style.setProperty('--arrow-x', '-99px'); }
        else b.classList.remove('uxe-dock'); } }
    if(tip.id === 'g-combat' && W <= 640 && matchState){ const bf = document.getElementById('battlefieldEl'), br = bf && bf.getBoundingClientRect(); if(br && br.height > 0){ b.classList.add('uxf-low'); y = br.bottom - b.offsetHeight - 6; below = false; } }
    b.style.left = x+'px'; b.style.top = y+'px';
    if(tip.also){ try{ const ex = tip.also(); if(ex && ex !== anchorEl) ex.classList.add('coach-anchor', 'coach-also'); }catch(e){} }
    b.classList.toggle('below', below);
    if(spot){ const pad = 8; spot.style.left = (r.left - pad)+'px'; spot.style.top = (r.top - pad)+'px'; spot.style.width = (r.width + pad*2)+'px'; spot.style.height = (r.height + pad*2)+'px'; }
    if(pointer && tip.ring){ const d = Math.max(r.width, r.height) + 10; pointer.style.left = (r.left + r.width/2)+'px'; pointer.style.top = (r.top + r.height/2)+'px'; pointer.style.setProperty('--d', d+'px'); }
    else if(pointer){ const px = r.left + r.width/2, py = below ? r.top + Math.min(r.height*0.35, 40) : r.top + r.height*0.6; pointer.style.left = px+'px'; pointer.style.top = Math.max(8, Math.min(H - 8, py))+'px'; }
    if(tip.id === 'g-play') syncCoachPhantom(pointer, {prefer: coachHighlightTile});
    if(tip.id === 'pl-do') syncCoachPhantom(pointer, {to:'dropDiscard', always:true, pick:()=>{ const el = matchState && pitchLessonSpare(matchState); return el && el !== true ? el : null; }});
    if(tip.id === 'g-combat') tutCombatLines();
    if(tip.id === 'pl-after' && pointer){ let zero = false; try{ const me = matchState && pitchLessonMine(matchState); zero = !!me && !((me.lumber||0) > 0); }catch(e){} pointer.hidden = zero; b.classList.toggle('no-arrow', zero); }
    b.style.setProperty('--arrow-x', Math.max(14, Math.min(bw-14, r.left + r.width/2 - x))+'px');
  };
  place();
  anchorEl.classList.add('coach-anchor'); if(tip.block) anchorEl.classList.add('coach-locked');
  const tick = setInterval(()=>{ if(!document.hidden) place(); }, 250);
  coachOpen = {tip, el:b, get anchorEl(){ return anchorEl; }, tick, spot, pointer};
  if(tip.fadeMs){ b.classList.add('is-timed'); markCoachSeen(tip.id);
    coachOpen.fadeT = setTimeout(()=>{ if(!coachOpen || coachOpen.tip !== tip) return; b.classList.add('is-fading');
      setTimeout(()=>{ if(coachOpen && coachOpen.tip === tip){ hideCoachTip(); setTimeout(maybeShowCoachTip, 60); } }, 400); }, Math.max(0, tip.fadeMs - 400)); }
  if(tip.action && (GUIDED_STEPS.includes(tip) || tip.gate)) tutorialLock = {allow: tip.allow || ['.coach-tip', '#handStrip', '#rowMine', '#battlefieldEl'], tip: b, gate: !!tip.gate};
  if(tip.gate) setTimeout(()=>{ if(coachOpen && coachOpen.tip === tip && !b.querySelector('.coach-ok')){ const s = document.createElement('button'); s.type = 'button'; s.className = 'btn small coach-ok coach-skip'; s.textContent = 'Okay'; s.onclick = ()=>{ markCoachSeen(tip.id); hideCoachTip(); }; b.appendChild(s); } }, 12000);
  const ok = b.querySelector('.coach-ok');
  if(ok) ok.onclick = ()=>{ markCoachSeen(tip.id); hideCoachTip(); setTimeout(maybeShowCoachTip, 350); };
  if(tip.skip){
    const sk = document.createElement('button'); sk.type = 'button'; sk.className = 'btn small ghost coach-skip-lesson'; sk.textContent = 'Skip';
    sk.onclick = ()=>{ skipTriggerLesson(); hideCoachTip(); setTimeout(maybeShowCoachTip, 350); };
    if(ok){ const row = document.createElement('div'); row.className = 'coach-btns'; ok.replaceWith(row); row.appendChild(sk); row.appendChild(ok); } else b.appendChild(sk);
  }
}
function dropCoachPhantom(){ if(coachPhantom){ try{ removeDragGhost(coachPhantom); }catch(e){ coachPhantom.remove(); } coachPhantom = null; } }
function cos2MapFights(n, kinds){
  const id = mapIdAt(n), p = loadConquestProgress();
  return CONQUEST_MAPS.filter(m=> m.id === id || m.parent === id).reduce((t, m)=> t + m.nodes.filter(x=> x.kind !== 'tutorial' && (!kinds || kinds.includes(baseKind(x.kind || 'skirmish'))) && p.completed.includes(conquestNodeId(m.id, x.key))).length, 0);
}
function expProgPeek(){ if(typeof BramblewoodExProgress === 'undefined') return null; let raw = null; try{ raw = localStorage.getItem(BramblewoodExProgress.KEY); }catch(e){} return BramblewoodExProgress.parse(raw); }
function hint1Note(m){
  const c = m.conquestNode, id = conquestNodeId(c.mapId, c.nodeId), s = hint1Load(); let h = null;
  if(m.winner === 1) delete s.losses[id];
  else if(m.winner === 2){
    const n = s.losses[id] = (s.losses[id] | 0) + 1, f = findConquestNode(c.mapId, c.nodeId);
    if(n >= 2 && f && !f.node.tower && !m.dungeon && !m.dungeonOutcome && !isDailyDungeonMap(f.map) && !m.puzzle && !m.coop && nodeMapNumber(f.node) >= 21 && !s.seen.includes(id) && !(Date.now() - s.no < 864e5) && eng24DefeatAdviceOk() && !deckDraftActive()){
      const defs = getCardDefs(), mine = new Set(getDraftableIds());
      h = hint1Rule(defs, myDeckCounts, myLeaderId, ownedCopiesOf, x=> deckCopyLimit(x, defs), x=> skirmishCardScore(defs[x]), {ok: x=> mine.has(x) && !deckRankBlockFor(myDeckCounts, x, defs, [myLeaderId])});
      if(h){ s.seen.push(id); h.was = JSON.stringify(myDeckCounts); h.have = ownedCopiesOf(h.card); }
    }
  }
  hint1Save(s); return h;
}
function res3BabyCardDef(type){
  const bi = babyRewardInfo(type), egg = getCardDefs()[res3EggCardId(bi.type) || ''] || {};
  return Object.assign({}, egg, {id: 'res3-baby-' + bi.type, name: TX('results.res3-baby-name', {type: bi.name}), icon: bi.icon, art: (getCardDefs()[NEST_BABY_ART[bi.type]] || {}).art || null  , artUrl: null, image: null, effects: {}, rarity: 'rare'});
}
function loot1Roll(m, events, rnd){
  if(!loot1Eligible(m) || !Array.isArray(events)) return; rnd = rnd || Math.random; const L = m.loot1 || (m.loot1 = {drops: [], gold: 0, shards: 0, paid: false});
  events.forEach(ev=>{ if(L.paid || L.drops.length >= LOOT1.max || !ev || ev.type !== 'death' || ev.side !== 'B' || ev.revives || ev.uid == null || rnd() >= LOOT1.chance) return;
    const d = {uid: String(ev.uid), gold: rnd() < .5 ? 1 : 2, shard: rnd() < LOOT1.shard}; L.drops.push(d); L.gold += d.gold; if(d.shard) L.shards++; });
}
function loot1Spawn(m, uid, cardEl, mark){
  const L = m && m.loot1, d = L && !L.paid && L.drops.find(x=> x.uid === String(uid) && !x.shown); if(!d || fxLevel() === 'none') return;
  let h = LOOT1_EL.get(d);
  if(!h){ if(!cardEl) return; const cam = cardEl.closest && cardEl.closest('#battlefieldInner'), r = cardEl.getBoundingClientRect(); if(!cam || !r.width) return;
    const k = L.drops.indexOf(d), sz = 30; h = document.createElement('div'); h.className = 'loot1-drop'; h.setAttribute('aria-hidden', 'true');
    h.innerHTML = `<i class="loot1-ico">${CURRENCY_META.gold.glyph}</i>${d.shard ? `<i class="loot1-ico loot1-shard">${chest4Face('materia', LOOT1.shardId)}</i>` : ''}`;
    if(!fx9CamHost(cam, h, {left: r.left + r.width/2 + (k % 3 - 1)*10 - sz/2, top: r.top + r.height*.55 + (k % 2)*6 - sz/2, width: sz, height: sz})) return;
    LOOT1_EL.set(d, h); }
  if(mark){ h.style.visibility = 'hidden'; return; }
  d.shown = true; h.style.visibility = '';
  if(d.shard) try{ const sh = h.querySelector('.loot1-shard'); matLootMoment(sh, LOOT1.shardId, L.drops.filter(x=> x.shard && x.shown).length); if(sh) sh.remove(); }catch(e){}
  if(!reducedMotion()) try{ h.firstElementChild.animate([{translate: '0px 0px', scale: '.3', opacity: 0}, {translate: '0px -26px', scale: '1.15', opacity: 1, offset: .45}, {translate: '0px 0px', scale: '1', opacity: 1, offset: .75},
    {translate: '0px -6px', scale: '1', opacity: 1, offset: .87}, {translate: '0px 0px', scale: '1', opacity: 1}], {duration: 560, easing: 'ease-out', fill: 'backwards'}); }catch(e){}
  try{ SoundKit.at(cardEl && cardEl.isConnected ? cardEl : h, ()=>{ if(SoundKit.lootPop) SoundKit.lootPop(2); }); }catch(e){}
}
function sharpBoard(){ return !!(typeof matchState!=='undefined' && matchState && isSlotMatch(matchState)); }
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
function ironWillVfx(el){ fx7Run(el, 1100, (add, r)=>{ add('rim', '--c:#b4c2d8;', [{opacity:0, transform:'scale(1.06)'}, {opacity:1, transform:'scale(1)', offset:.35}, {opacity:.5, offset:.75}, {opacity:0}], {still:true, ms:950, peak:.85});
  add('sheen', `left:${-r.width*.3}px; width:${r.width*.28}px;`, [{transform:'translateX(0) skewX(-18deg)', opacity:0}, {opacity:.9, offset:.25}, {transform:`translateX(${r.width*1.2}px) skewX(-18deg)`, opacity:0}], {ms:650, delay:80, ease:'ease-in-out'}); }); }
function fx9ZzzSync(tile, on){
  if(!tile) return; const z = tile.querySelector(':scope > .fx9-zzz:not(.is-waking)');
  if(on){ if(!z) tile.insertAdjacentHTML('beforeend', FX9_ZZZ_HTML); return; }
  if(z){ z.classList.add('is-waking'); setTimeout(()=> z.remove(), 500); }
}
function fx9ShellBreakVfx(el){
  const card = el && el.closest ? (el.closest('.board-card') || el) : null; if(!card || !card.isConnected || !card.animate || !fxAtLeast('low')) return Promise.resolve();
  const calm = reducedMotion() || !fxAtLeast('med'), W = card.offsetWidth || 80, H = card.offsetHeight || 100, h = fx9CardHost(card, 1150, 'fx9-shellbox'); if(!h) return Promise.resolve();
  try{ SoundKit.shellCrackTone(); }catch(e){}
  if(calm){ fx9Piece(h, 'plate', `background-image:${FX9_SHELL.art};`).animate([{opacity:0}, {opacity:.95, offset:.25}, {opacity:.95, offset:.5}, {opacity:0}], {duration:900, fill:'forwards'}); return new Promise(res=> setTimeout(res, 900)); }
  FX9_SHELL.pieces.forEach((p, i)=>{ const q = fx9Piece(h, 'plate', `background-image:${FX9_SHELL.art}; clip-path:${p.clip}; transform-origin:${p.cx.toFixed(1)}% ${p.cy.toFixed(1)}%;`);
    const ux = (p.cx - 50)/50, uy = (p.cy - 50)/50, dx = ux*W*.45 + (i % 2 ? 4 : -4), dy = uy*H*.2 + H*(.5 + (i % 3)*.12), rot = (ux >= 0 ? 1 : -1)*(25 + (i*17) % 45), j = i % 2 ? 1.5 : -1.5;
    q.animate([{opacity:0, transform:'translate(0,0) scale(1.1)'}, {opacity:1, transform:'translate(0,0) scale(1)', offset:.14, easing:'ease-in'}, {transform:'translate(0,0)', offset:.3}, {transform:`translate(${j}px,0)`, offset:.34}, {transform:`translate(${-j}px,0)`, offset:.38}, {opacity:1, transform:'translate(0,0) rotate(0deg)', offset:.44, easing:'cubic-bezier(.5,0,.9,.6)'}, {opacity:0, transform:`translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${rot}deg)`}],
      {duration:1000 + (i % 3)*50, fill:'forwards'}); });
  fx9Piece(h, 'plate', `background-image:${FX9_SHELL.crack};`).animate([{opacity:0}, {opacity:0, offset:.28}, {opacity:1, offset:.32}, {opacity:1, offset:.42}, {opacity:0, offset:.5}, {opacity:0}], {duration:1000, fill:'forwards'});
  return new Promise(res=> setTimeout(res, 1100));
}
function fx9StampedeVfx(from, castle){
  if(!fxAtLeast('low')) return Promise.resolve();
  const side = castle && castle.getAttribute ? castle.getAttribute('data-hq') : null, bf = (from && from.closest && from.closest('.battlefield')) || document.getElementById('battlefieldEl');
  const bar = bf && side ? bf.querySelector(`.bf-hp[data-hpribbon="${side}"]`) : null; if(!bar || !(bf.offsetWidth > 0)) return Promise.resolve();
  const B = bf.getBoundingClientRect(), e = B.width / bf.offsetWidth || 1, R = (bar.querySelector('.bf-hp-track') || bar).getBoundingClientRect(); if(!(R.width > 0)) return Promise.resolve();
  const fc = from && from.isConnected ? (from.closest('.board-card') || from).getBoundingClientRect() : null, up = R.top + R.height/2 < B.top + B.height/2;
  const x = (Math.max(R.left + 8, Math.min(R.right - 8, fc && fc.width > 0 ? fc.left + fc.width/2 : R.left + R.width/2)) - B.left)/e, y1 = (R.top + R.height/2 - B.top)/e;
  const y0 = fc && fc.width > 0 ? (fc.top + fc.height/2 - B.top)/e : y1 + (up ? 1 : -1)*B.height*.45/e, h = document.createElement('div'); h.className = 'fx9-run'; h.setAttribute('aria-hidden', 'true'); bf.appendChild(h); setTimeout(()=> h.remove(), 1300);
  const puff = (dx, dy, delay, s0, s1, ms)=> fx9Piece(h, 'dust', `left:${x.toFixed(0)}px; top:${y1.toFixed(0)}px;`).animate([{opacity:0, transform:`translate(-50%, -50%) scale(${s0})`}, {opacity:.85, transform:`translate(calc(-50% + ${(dx*.5).toFixed(0)}px), calc(-50% + ${(dy*.5).toFixed(0)}px)) scale(${(s0 + s1)/2})`, offset:.3}, {opacity:0, transform:`translate(calc(-50% + ${dx.toFixed(0)}px), calc(-50% + ${dy.toFixed(0)}px)) scale(${s1})`}], {duration:ms || 650, delay, easing:'ease-out', fill:'forwards'});
  if(reducedMotion() || !fxAtLeast('med')){ fx9Piece(h, 'dust', `left:${x.toFixed(0)}px; top:${y1.toFixed(0)}px; transform:translate(-50%, -50%) scale(1.6);`).animate([{opacity:0}, {opacity:.8, offset:.3}, {opacity:0}], {duration:700, fill:'forwards'}); return new Promise(res=> setTimeout(res, 700)); }
  const dy = y1 - y0, sg = up ? -1 : 1, rot = up ? 0 : 180;
  for(let i = 0; i < 8; i++){ const k = (i + .5)/8, hy = y0 + dy*k;
    fx9Piece(h, 'hoof', `left:${(x + (i % 2 ? 7 : -7)).toFixed(0)}px; top:${hy.toFixed(0)}px; transform:translate(-50%, -50%) rotate(${rot}deg);`).animate([{opacity:0}, {opacity:.8, offset:.1}, {opacity:.8, offset:.55}, {opacity:0}], {duration:650, delay:i*45, fill:'forwards'}); }
  for(let i = 0; i < 4; i++) fx9Piece(h, 'dust', `left:${(x + (i - 1.5)*9).toFixed(0)}px; top:${y0.toFixed(0)}px;`).animate([{opacity:0, transform:'translate(-50%, -50%) scale(.6)'}, {opacity:.85, offset:.15}, {opacity:.75, transform:`translate(-50%, calc(-50% + ${(dy*.92).toFixed(0)}px)) scale(1.5)`, offset:.85}, {opacity:0, transform:`translate(-50%, calc(-50% + ${dy.toFixed(0)}px)) scale(1.8)`}], {duration:460, delay:i*35, easing:'ease-in', fill:'forwards'});
  for(let i = 0; i < 7; i++){ const sd = i % 2 ? 1 : -1; puff(sd*(14 + (i >> 1)*16), sg*-(4 + (i % 3)*5), 420 + i*12, .5, 1.9, 700); }
  fx9Piece(h, 'ring', `left:${x.toFixed(0)}px; top:${y1.toFixed(0)}px;`).animate([{opacity:.9, transform:'translate(-50%, -50%) scale(.3, .12)'}, {opacity:0, transform:'translate(-50%, -50%) scale(1.6, .55)'}], {duration:480, delay:420, easing:'ease-out', fill:'forwards'});
  setTimeout(()=>{ if(bar.isConnected) bar.animate([{translate:'0 0'}, {translate:`0 ${-sg*5}px`}, {translate:`0 ${sg*3}px`}, {translate:'0 0'}], {duration:360, easing:'ease-out'}); }, 430);
  return new Promise(res=> setTimeout(res, 1100));
}
function itemDropVfx(uid, glyph){
  const el = boardCardEl(uid);
  if(!el) return;
  SoundKit.itemDrop();
  const d = document.createElement('div');
  d.className = 'item-drop';
  d.textContent = glyph || '🪙';
  const dx = Math.random()*70-35, rot = Math.random()*50-25;
  el.appendChild(d);
  if(hasGsap()){
    gsap.set(d, {position:'absolute', left:'50%', top:6, xPercent:-50, x:0, y:0, rotate:0, opacity:1});
    gsap.timeline({onComplete:()=> d.remove()})
      .to(d, {y:34, x:dx*0.5, rotate:rot*0.6, duration:.22, ease:'power1.out'})
      .to(d, {y:64, x:dx, rotate:rot, duration:.4, ease:'bounce.out'})
      .to(d, {opacity:0, duration:.18, ease:'power1.in'}, '>-0.02');
  } else {
    d.style.setProperty('--dx', dx.toFixed(1)+'px');
    d.style.setProperty('--rot', rot.toFixed(1)+'deg');
    setTimeout(()=> d.remove(), 900);
  }
}
function tintPulse(el, cls){
  if(!el) return;
  el.classList.remove(cls); void el.offsetWidth;
  el.classList.add(cls);
  setTimeout(()=> el.classList.remove(cls), 460);
}
function w2HazardMark(h){
  if(!h) return '';
  const out = [];
  if(h.hiddenBy != null && tiles1Hidden(h.hiddenBy)) return '';
  if(h.trap > 0) out.push(vis3TrapRingHTML() + `<span class="w2-hazard-mark trap" title="${escapeAttr(EQ_FLOOR_TIP.trap({n: h.trap, once: true}))}">🪤 ${h.trap}</span>`);
  if(h.scorch > 0) out.push(`<span class="w2-hazard-mark scorch" title="${escapeAttr(EQ_FLOOR_TIP.scorch({n: h.scorch, once: true}))}">🔥 ${h.scorch}</span>`);
  return out.join('');
}
function zoneFilm(el, kind, m, at){ const z = ZONE_LOOK[kind]; return z ? vrLook('zoneFilm', el || (at && document.body), {kind, m, c:z.c, good:z.good, at}) : 0; }
function field2Vfx(ev){
  if(!ev || !matchState) return; const m = matchState, F = window.SkillFX, bf = document.getElementById('battlefieldEl');
  const fx = lvl=> !reducedMotion() && fxAtLeast(lvl || 'low');
  const fl = (el, txt, cls)=>{ if(el) try{ floatText(el, txt, cls); }catch(e){} };
  const snd = k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} };
  const rcOf = u=> m.replayCards && u != null ? m.replayCards[u] : null;
  const at = el=>{ const r = el.getBoundingClientRect(); return {x:r.left + r.width/2, y:r.top + r.height/2}; };
  if(ev.type === 'fieldTick'){
    const h = FIELD2_HIT[ev.field];
    if(h){ const el = boardCardEl(ev.uid), rc = rcOf(ev.uid); if(rc && ev.dmg > 0) rc.hp = Math.max(0, (rc.hp||0) - ev.dmg); try{ updateCardHpDisplay(ev.uid); }catch(e){}
      if(!el) return; if(ev.atheist){ fl(el, '✴️ Atheist', 'quick'); return; }
      try{ dnFloat(el, ev.dmg, {type: ev.dmgType || (ev.field === 'lavaSpoutHit' ? 'heat' : null), mods: ev.mods}); }catch(e){} try{ shakeEl(el); }catch(e){}
      if(!F || !fx()) return; const c = at(el);
      if(ev.field === 'hailHit' && F.burst) F.burst(c.x, c.y - 20, 270, 'ice', 6);
      else if(ev.field === 'glassHit' && F.burst) F.burst(c.x, c.y, Math.random()*360, 'zap', 5);
      else if(ev.field === 'landslideHit' && F.burst) F.burst(c.x, c.y - 24, 270, 'wood', 7);
      else if(ev.field === 'crushingHit' && F.ring) F.ring(c.x, c.y, 'sfx-water', 110, 520);
      else if(ev.field === 'lavaSpoutHit'){ try{ eruptionGeyserVfx(el); }catch(e){} }
      else if(ev.field === 'leylinesHit' && F.ring) F.ring(c.x, c.y, 'sfx-violet', 90, 480);
      return; }
    switch(ev.field){
      case 'landslide': snd('boom'); if(fx()){ const cards = (ev.uids || []).map(u=> boardCardEl(u)).filter(Boolean);
        if(cards.length && window.FX && FX.A && FX.A.landslide) try{ FX.A.landslide(cards, {host:bf}); }catch(e){} } break;
      case 'crushingDepths': snd('splash'); if(bf && fx()){ bf.classList.remove('crush-press'); void bf.offsetWidth; bf.classList.add('crush-press'); setTimeout(()=> bf.classList.remove('crush-press'), 900); } break;
      case 'hail': snd('freezeChime'); if(fx()) boardSweepVfx('hail', 'A'); break;
      case 'glassStorm': snd('swipeTone'); if(fx()) boardSweepVfx('glass', Math.random() < .5 ? 'A' : 'B'); break;
      case 'leylines': snd('curse'); if(fx()) boardSweepVfx('leylines', 'A'); break;
      case 'lavaSpout': snd('boom'); break;
      case 'consternation': if(ev.side === 'A'){ const hs = document.getElementById('handStrip'); fl(hs, `😰 −${ev.amount}/−${ev.amount}`, 'debuff'); try{ renderHand(); }catch(e){} } break;
      case 'sulphurFumes': snd('swipeTone'); if(fx()) boardSweepVfx('glass', 'B'); break;
      case 'ashRain': snd('boom'); if(fx()) boardSweepVfx('hail', 'A'); break;
      case 'ashy': snd('boom'); if(bf && fx()){ bf.classList.remove('erupt-rumble'); void bf.offsetWidth; bf.classList.add('erupt-rumble'); setTimeout(()=> bf.classList.remove('erupt-rumble'), 700); } break;
      case 'arrowSlits': if(!ev.none) snd('swipeTone'); break;
      case 'awash': if(!ev.none){ const el = boardCardEl(ev.uid); fl(el, '〰️ ' + TX('ui.fxaud2-float-currents-n', {n: ev.n}), 'quick'); } break;
      case 'volleyHit': case 'volleyCastle': { raidStrikeVfx(ev); break; }
      case 'mirage': if(ev.illusionUid != null) setTimeout(()=>{ const el = boardCardEl(ev.illusionUid); if(!el) return; el.classList.add('mirage-shimmer'); fl(el, '🪞 Illusion', 'quick'); setTimeout(()=> el.classList.remove('mirage-shimmer'), 1200); }, 420); break;
    }
    return;
  }
  if(ev.type === 'statusFx' && ev.kind === 'frightened'){ const el = boardCardEl(ev.targetUid), rc = rcOf(ev.targetUid); if(rc) rc.frightRound = (m.engine && m.engine.turnNo) ? m.engine.turnNo() : rc.frightRound;
    fl(el, (fieldAsActive('haunted') || {icon:'👻'}).icon + ' Frightened', 'debuff');   if(el && F && F.fearShiver && fx()) F.fearShiver(el); try{ updateCardStatusDisplay(ev.targetUid); }catch(e){} return; }
  if(ev.type === 'slipFizzle'){ fl(boardCardEl(ev.uid), '⛸️ Slipped', 'quick'); return; }
  if(ev.type === 'statusFx' && ev.kind === 'choking'){ fl(boardCardEl(ev.targetUid), `💨 −${ev.amount}`, 'debuff'); return; }
  if(ev.type === 'evaded' && ev.reason === 'ashy'){ fl(boardCardEl(ev.attUid), '🌫️ Lost in ash', 'quick'); return; }
  if(ev.type === 'evaded' && ev.reason === 'slippery'){ fl(boardCardEl(ev.attUid), '⛸️ Slip!', 'quick'); return; }
  if(ev.type === 'hit' && (ev.laneBonus > 0 || ev.tallGrass)){ const el = boardCardEl(ev.targetUid); const fr = matchFieldRules(m) || {};
    const t = ev.tallGrass ? '🌾 ×2' : ''; const ln = ev.laneBonus > 0 ? `${ev.lane === 'bishop' ? '♝' : ev.lane === 'rook' ? '♜' : (fr.bishopPath ? '♝' : '♜')} +${ev.laneBonus}` : '';
    setTimeout(()=> fl(el, [ln, t].filter(Boolean).join(' '), 'quick'), 160); return; }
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
function devilPayVfx(ev){
  if(ev && matchState && ['amore', 'amoreBroken', 'lumberBurn', 'fireHit'].includes(ev.type)) return skills2Vfx(ev);
  if(!ev || !matchState || (ev.type !== 'penance' && ev.type !== 'bloodTithe' && ev.type !== 'ambush' && ev.type !== 'injury')) return;
  const snd = k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} };
  if(ev.type === 'injury'){ w2Later(520, ()=>{ const el = boardCardEl(ev.uid); if(!el) return; snd('thud'); try{ dnFloat(el, ev.dmg, {}); updateCardHpDisplay(ev.uid); }catch(e){} }); return; }
  if(ev.type === 'ambush') return;
  w2Later(ev.type === 'bloodTithe' && !ev.castle ? 520 : 480, ()=>{
    const el = (ev.type === 'bloodTithe' && !ev.castle) ? boardCardEl(ev.targetUid) : hqTileEl(ev.side);
    if(!el) return; snd('curse'); devilPulse(el);
    try{ dnFloat(el, ev.dmg, {mods: ev.mods}); }catch(e){}
    if(ev.type === 'bloodTithe' && !ev.castle) try{ updateCardHpDisplay(ev.targetUid); }catch(e){}
    else try{ updateHqHpDisplay(ev.side); }catch(e){}
  });
}
function en3PatchGuardPull(){ try{ if(!(window.FX && FX.A && FX.A.guardPull) || FX.A.__en3) return; FX.A.__en3 = true;
  FX.A.guardPull = function(att, guard){ if(!guard || !hasGsap() || reducedMotion()) return Promise.resolve();
    const b = en2Ctr(guard), a = att ? en2Ctr(att) : {x:b.x, y:b.y - 140}, fy = b.y + (a.y < b.y ? -1 : 1) * b.h * .42, sh = en2Layer('🛡️', 'en3-guard-shield');
    gsap.set(sh, {x:b.x - b.w*.9, y:fy, xPercent:-50, yPercent:-50, opacity:0, rotation:-30});
    gsap.timeline({onComplete:()=> sh.remove()}).to(sh, {x:b.x, opacity:1, rotation:0, duration:.22, ease:'back.out(1.8)'}).add(()=> en2Ring(b.x, fy, 64)).to(sh, {opacity:0, y:'+=6', duration:.3, delay:.35});
    return new Promise(r=> setTimeout(r, 900)); }; }catch(e){} }
function av1CineOmenDue(m){
  if(!av1CineFight(m) || m.over || fxLevel() === 'none' || (m.speedMult || 1) > 2) return null;
  const played = m._av1Played || new Set(), r = matchFieldRules(m) || {}, round = m.round || 1, E = m.engine;
  const ge = AV1_CINE_GIMMICK[r.bossGimmick], gd = ge && bossGimmickDefOf(r.bossGimmick);
  if(gd && gd.every && (round + 1) % gd.every === 0 && !played.has(ge)){
    const boss = m.players[r.bossSide === 'A' ? 1 : 2];
    const hurt = r.bossGimmick !== 'lodgeMend' || (E && E.allBoardCards && E.allBoardCards(boss).some(c=> c && !c.gap && c.hp > 0 && c.hp < c.maxHp));
    if(hurt) return ge; }
  if(round === 1) for(const [k, e] of AV1_CINE_ROUND1) if(r[k] && !played.has(e)) return e;
  if(!played.has('meteor') && E && E.allBoardCards && E.effectsOf && [1, 2].some(p=> m.players[p] && E.allBoardCards(m.players[p]).some(c=> c && !c.gap && c.hp > 0 && (c.wait|0) === 1 && !(c.stunned > 0 || c.frozen > 0 || c.asleep > 0) && (E.effectsOf(c) || {}).meteor))) return 'meteor';
  return null;
}
function overlayDelegateChanges(){
  document.getElementById('editorOverlay').addEventListener('change', e=>{
    const i = e.target.getAttribute('data-i');
    if(i===null) return;
    const idx = Number(i);
    if(!editingCard || !((editingCard.effects || {}).triggers || [])[idx]) return;
    const key = e.target.getAttribute('data-t');
    const t = editingCard.effects.triggers[idx];
    if(key==='on') t.on = e.target.value;
    if(['times', 'every', 'at'].includes(key)){ if(Number(e.target.value) > 0) t[key] = Number(e.target.value); else delete t[key]; }
    if(/^(musterWho|fitn?-)/.test(key || '')){ const row = e.target.closest('.trigger-row'), now = row && readTriggerRow(row); if(now){ ['who', 'fit'].forEach(k=>{ if(now[k]) t[k] = now[k]; else delete t[k]; }); renderEditor(); } return; }
    if(['whose', 'status'].includes(key)){ if(e.target.value) t[key] = e.target.value; else delete t[key]; }
    if(key==='amount') t.amount = e.target.value===''?undefined:Number(e.target.value);
    if(key==='amtMode') t.amount = e.target.value==='custom' ? undefined : e.target.value;
    if(key==='amount2') t.amount2 = e.target.value===''?undefined:Number(e.target.value);
    if(key==='nameMatch') t.nameMatch = e.target.value;
    if(key==='matchMode') t.matchMode = e.target.value;
    if(key==='count') t.count = Number(e.target.value)||1;
    if(key==='dmgType') t.dmgType = e.target.value;
    if(key==='target') t.target = e.target.value;
    if(key==='defId') t.defId = e.target.value;
    if(key==='grantSkill'){ if(t.skill) delete t[t.skill]; const k = e.target.value, pd = PASSIVE_DEFS.find(p=> p.key === k); if(k){ t.skill = k; t[k] = pd && pd.kind === 'boolean' ? true : 1; } else delete t.skill; renderEditor(); return; }
    if(key==='grantN' && t.skill) t[t.skill] = Math.max(1, Number(e.target.value) || 1);
    if(key==='bramble'){ if(e.target.checked) t.bramble = true; else delete t.bramble; }
    if(key==='withPoison' || key==='withBleed'){ if(e.target.checked) t[key] = true; else delete t[key]; }
  });
}
function renderSimPools(){
  ['A','B'].forEach(side=>{
    const defs = getCardDefs();
    document.getElementById('deckList'+side).innerHTML = Object.entries(simDecks[side]).filter(([id,n])=>n>0 && defs[id]).map(([id,n])=>
      `<span class="dchip" data-side="${side}" data-defid="${id}">${defs[id].icon} ${defs[id].name} ×${n}</span>`).join('') || '<span class="empty-hint">Empty</span>';
    document.getElementById('count'+side).textContent = `${deckTotal(simDecks[side])} cards`;
    const filterEl = document.getElementById('poolFilter'+side);
    const q = (filterEl?filterEl.value:simFilter[side]||'').toLowerCase();
    const ids = getDraftableIds().filter(id=> !q || defs[id].name.toLowerCase().includes(q)).sort((a,b)=>defs[a].cost-defs[b].cost||defs[a].name.localeCompare(defs[b].name));
    document.getElementById('pool'+side).innerHTML = ids.map(id=>cardTileHTML(defs[id])).join('');
    document.querySelectorAll(`#deckList${side} .dchip`).forEach(el=> el.addEventListener('click', (e)=>{ const id=el.getAttribute('data-defid'); deckCardClick(e, id, simDecks[side], `#pool${side}`, `#deckList${side}`, ()=>{ renderSimPools(); }); }));
    document.querySelectorAll(`#pool${side} .card-tile`).forEach(el=> el.addEventListener('click', (e)=>{ const id=el.getAttribute('data-defid'); deckCardClick(e, id, simDecks[side], `#pool${side}`, `#deckList${side}`, ()=>{ renderSimPools(); }); }));
    if(filterEl) filterEl.addEventListener('input', ()=>{ simFilter[side]=filterEl.value; renderSimPools(); });
  });
  updateSimDeckSummary();
}
function matInfo(key){
  const gem = String(key || '').split('+')[0].replace(/2$/, ''), look = MAT_LOOK[key] || MAT_LOOK[gem]; if(!look) return null;
  if(!look[1]){ const k = socketKind(key); return {name: socketGemName(key), use: socketGemFx(key), face: k ? k.icon : '💎', fam: look[0], greater: gem !== String(key)}; }
  const d = getCardDefs()[key] || {}, ico = escapeHtml(d.icon || '💠');
  return {name: _t(d.name || key), use: look[1](), fam: look[0], face: d.art ? `<img src="${escapeAttr(d.art)}" alt="" draggable="false" decoding="async" data-ico="${escapeAttr(d.icon || '💠')}" onerror="this.replaceWith(this.dataset.ico)">` : ico};
}
async function forgeFuse(btn, all){
  if(forgeBusy || !forgeSelectedId) return;
  const id = forgeSelectedId, d = getCardDefs()[id], p = fusePreview(id, all ? null : 1);
  if(!d || !p || !p.n){ denyShake(btn); return; }
  forgeBusy = true; btn.disabled = true;
  await sync2ReadBeforeSpend([id]);
  const p2 = fusePreview(id, all ? null : 1); if(!p2 || !p2.n){ forgeBusy = false; btn.disabled = false; renderForge(); return; }
  const v = fuseCopies(id, p2.n);
  let centred = false;
  if(v){ try{ centred = await forgeCentreStage(()=> fuseStageAnimation(v.n), {burst: {kind: 'levelUp', text: TX('ui.fg-fuse-burst', {dust: v.dust})}, hold: 700}); }catch(e){} }
  forgeBusy = false; renderForge();
  if(!v){ return; }
  if(!centred) metaFx('levelUp', '#forgeDetail .card-tile', {text: TX('ui.fg-fuse-burst', {dust: v.dust})});
  showToast(TX('toast.fg-fused', {n: v.n, plural_ies: v.n === 1 ? 'y' : 'ies', name: d.name, dust: v.dust}), 'ok');
}
async function forgePrestige(btn){
  if(forgeBusy || !forgeSelectedId) return;
  const id = forgeSelectedId;
  if(!canAffordPrestige(id)){ denyShake(btn); return; }
  forgeBusy = true; btn.disabled = true;
  const beforeHTML = cardTileHTML(getCardDefs()[id], {size:'full', extraClass:'forge-preview'});
  if(!prestigeUpCard(id)){ forgeBusy = false; denyShake(btn); return; }
  try{ SoundKit.prestigeTone && SoundKit.prestigeTone(); }catch(e){}
  const afterHTML = cardTileHTML(getCardDefs()[id], {size:'full', extraClass:'forge-preview'});
  try{ await forgeCentreStage(()=>{
    fxHook('forgeUpgrade', 'prestige', document.getElementById('anvilStage'), {tier: (PRESTIGE_TIERS[getCardPrestige(id) - 1] || {}).key});
    return forgeSmithAnimation(beforeHTML, afterHTML, true); }); }catch(e){}
  forgeBusy = false; renderForge();
}
function villageNight(){ return currentTimeOfDay() === 'night' || loadAtmosphere() === 'moonlit'; }
function whenLate(f){ if(lateReady()) f(); else setTimeout(()=> whenLate(f), 500); }
function vlT(k, o){ const s = TX('ui.vl-' + k, o); try{ return BramblewoodI18n.translate(s) || s; }catch(e){ return s; } }
function villageRoad(){ const nf = homeNextFight(); if(nf){ conquestSelectedMap = nf.map.id; conquestSelectedNodeKey = null; } homeGo('play'); }
function homeSceneHTML(){
  return `<div class="home-scene" aria-hidden="true">
    <div class="hs-layer hs-back" data-depth="0.015"></div>
    ${HOME_OTTER_ART ? `<img class="hs-layer hs-otter" data-depth="0.05" src="${HOME_OTTER_ART}" alt="">` : ''}
    ${HOME_BIRD_ART ? `<img class="hs-layer hs-bird" data-depth="0.08" src="${HOME_BIRD_ART}" alt="">` : ''}
    <div class="hs-shade"></div><div class="hs-spot"></div>
  </div>`;
}
function featureUnlockedSafe(k){ try{ return featureUnlocked(k); }catch(e){ return false; } }
function addRenameTickets(n){ const v = Math.max(0, Math.min(RENAME_TICKET_CAP, renameTickets() + n)); try{ localStorage.setItem(RENAME_TICKET_KEY, String(v)); }catch(e){} return v; }
function noteGuildOwner(isOwner){ try{ if(isOwner) localStorage.setItem(GUILD_OWNER_KEY, '1'); else localStorage.removeItem(GUILD_OWNER_KEY); }catch(e){} }
function grantRaidTicketItems(n, rank){
  if(!(n > 0)) return 0; addRaidTicketItems(n);
  setTimeout(()=>{ try{ showToast(rank ? TX('toast.raid-ticket-granted', {raidRank: rank}) : TX('toast.raid-ticket-found'), 'ok'); }catch(e){} }, 1400);
  return n;
}
function renderDeckSection(){ renderDeckSectionInner();
  try{ const root = document.getElementById('view-deck'); if(root && !deckEditingId && featureUnlockedSafe('tavern')){
    root.insertAdjacentHTML('beforeend', `<button type="button" class="camp-tavern-door" id="campTavernBtn">🍺 The Tavern <span aria-hidden="true">›</span></button>`);
    const b = root.querySelector('#campTavernBtn'); if(b) b.onclick = ()=> openTavern(); } }catch(e){} }
function holoClass(d){
  const i = RARITY_TIER_BANDS.indexOf((d && d.rarity) || 'common');
  return 'is-holo ' + (i >= 11 ? 'holo-cosmos holo-starlight' : (i >= 4 && i <= 6) ? 'holo-pearl' : 'holo-rainbow');
}
function bonusCopyChance(rarity){
  let i = BONUS_COPY_LADDER.indexOf(BONUS_COPY_ALIAS[rarity] || rarity || 'common'); if(i < 0) i = BONUS_COPY_LADDER.indexOf('legendary');
  return i <= 4 ? (5 - i) / 100 : 0.01 * Math.pow(0.5, i - 4);
}
function clanCardIds(id){ const defs = getCardDefs(), at = k=> RARITY_TIER_BANDS.indexOf(defs[k].rarity || 'common'); return Object.keys(defs).filter(k=>{ const d = defs[k]; if(d.derivedFrom || /@(lv|p)\d/.test(k) || d.token || d.test) return false; const s = cardSourceOf(d); return s.kind === 'clan' && s.id === id; }).sort((a, b)=> at(a) - at(b) || (a < b ? -1 : 1)); }
function clanRoomOf(k){ return Math.max(0, maxCopiesForRarity((getCardDefs()[k] || {}).rarity || 'common') - copiesOwned(k)); }
function clanShares(ids){ const defs = getCardDefs(), by = {}; ids.forEach(k=>{ const r = packRarityClass(defs[k].rarity); (by[r] = by[r] || []).push(k); }); const tot = Object.keys(by).reduce((t, r)=> t + (CLAN_SHARE[r] || 1), 0); return Object.keys(by).map(r=> ({r, ids: by[r], p: (CLAN_SHARE[r] || 1) / tot})); }
function clanOpen(id){
  if(!CLAN_TOKENS[id] || clanTokensOf(id) < CLAN_COST) return null;
  const pulls = clanRoll(id); if(!pulls.length) return null;
  myCurrencies.raidShards = Object.assign({}, myCurrencies.raidShards, {['clan-' + id]: clanTokensOf(id) - CLAN_COST}); saveCurrencies();
  const pack = clanPack(id), foils = rollPackFoils(pack, pulls.length);
  const results = pulls.map((k, i)=>{ const isNew = !copiesOwned(k), seenNew = !seenCardIds().has(k), finish = foils[i]; unlockCardForPlayer(k, 'clanBooster', finish ? {foil: true, finish} : null); return {id: k, isNew, seenNew, shiny: lastGrantWasShiny, foil: !!finish, finish: finish || null}; });
  try{ queueMultiDeckSwap(pulls, 'clanBooster'); }catch(e){} try{ bumpQuestCounter('packsOpened', 1); }catch(e){}
  const o = {results, leveledId: null, glow: rollPackGlow(results, getCardDefs()), jackpot: false, bonus: false}; queuePackReveal(pack, o); return {pack, o};
}
function copiesOwned(id){ return ((myCardCopies && myCardCopies[id]) || []).length; }
function baseTrackPool(){ return packCardPool(getCardDefs(), 'basic', true, true); }
function loadFactionPool(){
  let st; try{ st = JSON.parse(localStorage.getItem(FACTION_POOL_KEY) || 'null'); }catch(e){ st = null; }
  st = st && typeof st === 'object' ? st : {left:{}, collected:0, growth:[], seen:{}}; st.left = st.left || {}; st.growth = st.growth || []; st.seen = st.seen || {};
  const defs = getCardDefs();
  if(st.v !== 3){ Object.keys(st.left).forEach(id=>{ if(defs[id]) st.left[id] = Math.max(0, Math.min(st.left[id] | 0, factionPoolCopiesOf(defs[id]) - copiesOwned(id))); }); st.v = 3; }
  const mine = new Set(factionCardsOfMine());
  factionPoolCardIds().forEach(id=>{ if(st.seen[id] || !defs[id]) return; st.seen[id] = 1;
    let own = 0; try{ own = copiesOwned(id); }catch(e){} st.left[id] = Math.max(0, factionPoolCopiesOf(defs[id]) - own);
    if(mine.has(id)) st.growth.push(id); });
  if(typeof st.received !== 'number'){ try{ st.received = Object.keys(st.seen).reduce((t, id)=> t + copiesOwned(id), 0); }catch(e){ st.received = 0; } }
  return st;
}
function pl1HeldPackCount(){ try{ return (JSON.parse(localStorage.getItem(HELD_PACKS_KEY) || '[]') || []).length; }catch(e){ return 0; } }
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
async function leaveGuild(){
  if(!sbClient || !cloudUserId) return {error: 'Not signed in.'};
  try{
    const { error } = await sbClient.from('guild_members').delete().eq('profile_id', cloudUserId);
    return error ? {error: netErrText(error)} : {ok:true};
  }catch(e){ return {error: netErrText(e)}; }
}
function guildSkillsPanelHTML(guild, members){
  if(!GuildM) return '';
  const mine = members.find(m=> m.profile_id === cloudUserId);
  const can = GuildM.canUpgrade(guild, mine, cloudUserId);
  const st = guildSkills.guildId === guild.id ? guildSkills : {status: 'loading', levels: {}, seeds: 0};
  const live = st.status === 'live', pv = guildSkillPreview();
  const note = st.status === 'missing' ? `<p class="gsk-note">${escapeHtml(TX('ui.gskill-preview-note'))}</p>`
    : st.status === 'error' ? netErrorHTML(TX('net.gskill-load-failed'), 'guildSkills', ()=>{ loadGuildSkills(guild.id).then(()=>{ if(currentTab === 'guild') renderGuild(); }); })
    : st.status === 'loading' ? `<div class="empty-hint">${escapeHtml(TX('ui.gskill-loading'))}</div>` : '';
  const rows = GuildM.SKILLS.filter(s=> !s.soon || GUILD_SKILLS_SHOW_SOON).map(s=>{
    const t = guildSkillText(s);
    if(s.soon) return `<li class="gsk is-soon" aria-disabled="true"><span class="gsk-ico" aria-hidden="true">${s.icon}</span><div class="gsk-body"><b>${escapeHtml(t.name)}</b><span>${escapeHtml(t.desc)}</span></div><span class="gsk-tag">🔒 ${escapeHtml(TX('ui.gskill-coming-soon'))}</span></li>`;
    const lv = live ? (st.levels[s.id] || 0) : 0, cost = GuildM.nextCost(s.id, lv);
    const now = lv ? TX('ui.gskill-rooted-walls-now', {pct: GuildM.effectAt(s.id, lv)}) : '';
    const act = !live ? '' : cost == null ? `<span class="gsk-tag">${escapeHtml(TX('ui.gskill-maxed'))}</span>`
      : can ? `<button type="button" class="btn small primary" data-gskill-up="${escapeAttr(s.id)}" data-gskill-from="${lv}"${st.seeds < cost ? ' aria-disabled="true"' : ''}>${escapeHtml(TX('ui.gskill-upgrade', {cost}))}</button>`
      : `<span class="gsk-tag">${escapeHtml(TX('ui.gskill-next-cost', {cost}))}</span>`;
    const pvl = pv ? (pv[s.id] || 0) : null;
    const admin = adminModeEnabled ? `<span class="gsk-admin" role="group" aria-label="${escapeAttr(TX('ui.gskill-admin-preview'))}"><button type="button" class="btn small" data-gskill-prev="${escapeAttr(s.id)}" data-d="-1" aria-label="−1">−</button><small>${escapeHtml(TX('ui.gskill-admin-level', {n: pvl == null ? '–' : pvl}))}</small><button type="button" class="btn small" data-gskill-prev="${escapeAttr(s.id)}" data-d="1" aria-label="+1">+</button></span>` : '';
    return `<li class="gsk"><span class="gsk-ico" aria-hidden="true">${s.icon}</span><div class="gsk-body"><b>${escapeHtml(t.name)} <small>${escapeHtml(TX('ui.gskill-level', {n: lv, max: s.maxLevel}))}</small></b><span>${escapeHtml(t.desc)}</span>${now ? `<span class="gsk-now">${escapeHtml(now)}</span>` : ''}</div><div class="gsk-act">${act}${admin}</div></li>`;
  }).join('');
  return `<div class="panel guild-skills">
      <h2>🌱 ${escapeHtml(TX('ui.gskill-title'))}${live ? ` <span class="panel-sub-inline gsk-seeds">${escapeHtml(TX('ui.gskill-seeds', {n: st.seeds.toLocaleString()}))}</span>` : ''}</h2>
      <p class="panel-sub">${escapeHtml(TX('ui.gskill-sub', {per: GuildM.SEEDS_PER_DAMAGE.toLocaleString(), cap: GuildM.SEED_WEEK_CAP}))}${live && !can ? ' ' + escapeHtml(TX('ui.gskill-owner-only')) : ''}</p>
      ${note}
      <ul class="gsk-list">${rows}</ul>
      ${adminModeEnabled ? `<p class="gsk-note gsk-admin-note">🛠️ ${escapeHtml(TX('ui.gskill-admin-preview'))}${pv ? ` <button type="button" class="btn small" id="gskPrevClear">${escapeHtml(TX('ui.gskill-admin-clear'))}</button>` : ''}</p>` : ''}
    </div>`;
}
function wireGuildSkills(root){
  if(!GuildM || !myGuild) return;
  root.querySelectorAll('[data-gskill-up]').forEach(b=> b.addEventListener('click', async ()=>{
    const id = b.getAttribute('data-gskill-up'), from = +b.getAttribute('data-gskill-from') || 0, cost = GuildM.nextCost(id, from);
    if(b.getAttribute('aria-disabled') === 'true'){ showToast(TX('net.gskill-no-seeds', {cost: cost || 0, n: guildSkills.seeds}), 'error'); denyShake(b); return; }
    if(b.disabled) return; b.disabled = true;
    const g = myGuild, res = await upgradeGuildSkill(g.id, id, from);
    if(res.error){ b.disabled = false; showToast(res.error, 'error'); if(res.stale || res.notOn){ await loadGuildSkills(g.id); if(currentTab === 'guild') renderGuild(); } return; }
    if(guildSkills.guildId === g.id){ guildSkills.levels = Object.assign({}, guildSkills.levels, {[id]: res.level}); guildSkills.seeds = res.seeds; guildSkills.at = Date.now(); }
    showToast(TX('toast.gskill-upgraded', {name: guildSkillText(GuildM.byId(id)).name, n: res.level}), 'ok');
    if(currentTab === 'guild') renderGuild();
  }));
  root.querySelectorAll('[data-gskill-prev]').forEach(b=> b.addEventListener('click', ()=>{
    if(!adminModeEnabled) return;
    const id = b.getAttribute('data-gskill-prev'), s = GuildM.byId(id); if(!s) return;
    const pv = Object.assign({}, guildSkillPreview() || {}); pv[id] = Math.max(0, Math.min(s.maxLevel, (pv[id] || 0) + (+b.getAttribute('data-d') || 0)));
    setGuildSkillPreview(pv); renderGuild();
  }));
  const clr = root.querySelector('#gskPrevClear'); if(clr) clr.addEventListener('click', ()=>{ setGuildSkillPreview(null); renderGuild(); });
}
function openRivalsView(){
  bwSheet({title: TX('ui.pf-others'), body: playerPreviewHTML(), onOpen: ov=>{ const b = ov.querySelector('#ppEditDeckBtn'); if(b) b.onclick = ()=>{ bwSheetClose(); deckOpenBuilderOnce = true; deckShowList = false; deckEditingId = null; switchTab('deck'); }; }});
}
function collScore(ids, s){
  let gems = 0; try{ Object.values(myCardSockets || {}).forEach(o=> Object.values(o || {}).forEach(k=> String(k).split('+').forEach(g=>{ if(g) gems += /2$/.test(g) ? 7 : 5; }))); }catch(e){}
  let keeps = 0; try{ keeps = BramblewoodPuzzle.parse(localStorage.getItem(BramblewoodPuzzle.KEY)).kept.length; }catch(e){}
  return ids.reduce((t, id)=> t + cardPoints(id), 0) + gems + s.on.length * 2 + keeps * 5;
}
function res3GrantLevelReward(k, L, quiet){
  if(k === 'leaves'){ Object.entries(RES4_LEVEL_LEAVES).forEach(([c, v])=> grantCurrency(c, v)); if(!quiet) try{ showToast('⭐ ' + TX('ui.res4-lt-leaves-toast', {n: L, gold: RES4_LEVEL_LEAVES.gold, dust: RES4_LEVEL_LEAVES.dust}), 'ok'); }catch(e){} return; }
  if(!armouryOpen()){ holdPackForArmoury({kind:'res3level', id:k, level:L}); return; }
  if(k === 'faction'){ grantFactionPack(myFactionPackId(), 1); return; }
  const base = getShopPacks().find(p=> p.id === res4LevelPackId(k)); if(!base) return;
  const pack = Object.assign({}, base, {cards: k === 'card' ? 1 : 3, metal:0, kroon:0, endReward:true, name: TX('ui.res3-lt-pack-name', {n: L, name: k === 'card' ? TX('ui.res3-lt-card') : base.name})});
  const o = purchasePackOnce(pack, true, {newFirst: true, gated: true}); if(!o) return;
  saveCurrencies(); if(o.leveledId) saveCardLevels(); try{ bumpQuestCounter('packsOpened', 1); }catch(e){}
  if(k === 'card'){ if(!quiet || document.querySelector('.winloss-overlay')) ui23LevelCardShown(o.results || [], L); return (o.results || []).map(r=> r && r.id).filter(Boolean); }
  queuePackReveal(pack, o);
}
function res4TrailFresh(month, old){ return {v:1, month, pts:0, claimed:[], chests:0, day:'', dayTiers:[], winDay:'', week:'', weekTiers:[], ch:[], chPaid:[], decks:[], log:[], seen:0, titles:(old && old.titles) || []}; }
function res4TrailRead(){ try{ const v = JSON.parse(localStorage.getItem(RES4_TRAIL_KEY) || 'null'); return v && v.v === 1 ? v : null; }catch(e){ return null; } }
function res4TrailChestsReached(pts){ const over = (pts || 0) - TRAIL_TIERS * TRAIL_TIER_COST; return over > 0 ? Math.min(TRAIL_CHEST_MAX, Math.floor(over / TRAIL_CHEST_EVERY)) : 0; }
function res4TrailClaimable(st){ st = st || res4TrailState(); const reached = res4TrailTier(st.pts); let n = 0; for(let t = 1; t <= reached; t++) if(!st.claimed.includes(t)) n++; return n + Math.max(0, res4TrailChestsReached(st.pts) - (st.chests || 0)); }
function adminProfileToolsHTML(){
  if(!adminModeEnabled) return '';
  const top = Math.max(0, mainConquestMaps().length - 1);
  return `<div class="panel pf-admin"><h3>🚨 Admin: resets</h3><p class="panel-sub">Your card and map edits, NPC speeches and settings are kept.</p>
    <div class="pf-admin-row"><button type="button" class="btn small danger" id="pfResetAll">Reset all</button><span>Start this device over as a new player.</span></div>
    <div class="pf-admin-row"><button type="button" class="btn small" id="pfResetCodex">Reset Codex</button><span>Forget every card seen (owned cards stay).</span></div>
    <div class="pf-admin-row"><button type="button" class="btn small danger" id="pfResetForge">${escapeHtml(TX('ui.fg-reset-forge'))}</button><span>${escapeHtml(TX('ui.fg-reset-forge-help'))}</span></div>
    <div class="pf-admin-row"><button type="button" class="btn small" id="pfResetMap">Reset to Map</button><input type="number" id="pfResetMapN" min="0" max="${top}" value="${Math.min(top, playerMapReach())}" aria-label="Map number"><span>Maps before it cleared, their features open.</span></div>
    <div class="pf-admin-row"><button type="button" class="btn small danger" id="pfFullReset">🧨 ${escapeHtml(TX('ui.ui17-fr-btn'))}</button><span>${escapeHtml(TX('ui.ui17-fr-help'))}</span></div>
    <p class="pf-admin-confirm" id="pfAdminConfirm" hidden></p></div>`;
}
function socialBuckets(){
  const me = cloudUserId, out = {friends:[], incoming:[], outgoing:[], blocked:[]};
  Social.rows.forEach(r=>{
    const otherId = r.requester_id===me ? r.addressee_id : r.requester_id;
    const p = Registry.users._cache.get(otherId) || {id:otherId, display_name:'Player'};
    const item = {row:r, other:p};
    if(r.status==='accepted') out.friends.push(item);
    else if(r.status==='blocked' && r.requester_id===me) out.blocked.push(item);
    else if(r.status==='pending') (r.addressee_id===me ? out.incoming : out.outgoing).push(item);
  });
  out.friends.sort((a,b)=> (Social.online.has(b.other.id)-Social.online.has(a.other.id)) || String(a.other.display_name).localeCompare(String(b.other.display_name)));
  return out;
}
function showInviteBanner(){
  const inv = Social.incomingInvites[0];
  if(!inv || (matchState && !matchState.over)){ hideInviteBanner(); return; }
  let el = document.getElementById('inviteBanner');
  if(!el){ el = document.createElement('div'); el.id = 'inviteBanner'; el.className = 'invite-banner'; el.setAttribute('role','alert'); document.body.appendChild(el); try{ fxHook('banner', el); }catch(e){} }
  const from = (Registry.users._cache.get(inv.from_id)||{}).display_name || 'A friend';
  const mode = Registry.battleMode((inv.settings||{}).battleMode) || Registry.battleMode(Registry.defaultBattleMode());
  el.innerHTML = `<span class="ib-text">⚔️ <b>${escapeHtml(from)}</b> invites you to a friendly match · ${mode?mode.icon+' '+escapeHtml(mode.label):''}${(inv.settings||{}).format==='standard'?' · 🃏 Standard':''}</span>
    <span class="ib-actions"><button type="button" class="btn small primary" id="ibAccept">Accept</button><button type="button" class="btn small" id="ibDecline">Decline</button></span>`;
  el.hidden = false;
  document.getElementById('ibDecline').onclick = async ()=>{
    let err = null;
    try{ ({ error: err } = await sbClient.rpc('respond_match_invite', {p_id: inv.id, p_accept: false, p_deck: {}, p_character: null, p_leader: null})); }catch(e){ err = e; }
    if(err){ showToast(TX('toast.couldn-t-decline-the-invite', {err: netErrText(err)}), 'error'); if(!err.code) return; }
    Social.incomingInvites.shift(); showInviteBanner(); refreshFriendsBadge(); };
  document.getElementById('ibAccept').onclick = async ()=>{
    const invStd = (inv.settings||{}).format==='standard', accDeck = invStd ? loadStandardDeck() : myDeckCounts;
    if(deckTotal(accDeck)!==DECK_SIZE){ showToast(TX('toast.your-deck-needs-exactly-cards-to', {v1: invStd?'Standard ':'', DECK_SIZE}), 'error'); if(invStd) openStandardDeckBuilder(); return; }
    if(!deckRankOkOrWarn(accDeck, deckLeaderIds()) || !liveCopyOkOrWarn(accDeck)){ if(invStd) openStandardDeckBuilder(); return; }
    const b = document.getElementById('ibAccept'); b.disabled = true;
    try{
      const { data: row, error } = await sbClient.rpc('respond_match_invite', {p_id: inv.id, p_accept: true, p_deck: publicDeck(accDeck), p_character: myCharacterId, p_leader: matchLeaderId() || null});
      if(error) throw error;
      Social.incomingInvites = []; hideInviteBanner(); refreshFriendsBadge();
      switchTab('play'); await enterLiveMatch(row);
    }catch(err){ b.disabled = false; showToast(socialErrText(err), 'error'); Social.incomingInvites.shift(); showInviteBanner(); }
  };
}
function hasPlayedBefore(){
  try{ return loadTutorialDone() || loadTutorialStage()>1 || !!localStorage.getItem('bramblewood_arena_stats') || !!localStorage.getItem(CONQUEST_PROGRESS_KEY); }catch(e){ return false; }
}
function triggerEntranceAnimation(instant){
  if(entranceStarted) return; entranceStarted = true;
  const splashEl = document.getElementById('splashScreen');
  if(instant===true && splashEl){ splashEl.hidden = true; }
  const splash = instant===true ? null : splashEl;
  try{ sessionStorage.setItem('bramblewood_seen_splash', '1'); }catch(e){}
  let watchdogFired = false;
  const watchdog = setTimeout(()=>{
    if(splash && !splash.hidden){
      watchdogFired = true;
      console.error('[Bramblewood] entrance watchdog: splash was still visible 4s after Enter the Grove was clicked — forcing it away.');
      splash.hidden = true; splash.classList.remove('leaving');
      try{ if(typeof currentTab==='undefined' || !currentTab) switchTab('home'); }catch(e2){ console.error('[Bramblewood] watchdog fallback switchTab(home) also failed:', e2); }
    }
  }, 4000);
  function clearWatchdog(){ clearTimeout(watchdog); }
  try{
    try{ healTutorial2Flag(); }catch(eHeal){}
    const needsFactionPick =!loadTutorialDone() && !loadFactionChoice() && !loadResumeSnapshot();
    const needsTutorialResume = !loadTutorialDone() && !!loadFactionChoice() && !loadResumeSnapshot();
    function enterTutorialFlow(){ try{ if(matchState) return; if(needsFactionPick && !loadFactionChoice()) showFactionScreen(); else if(needsTutorialResume) beginTutorialStage(loadTutorialStage()); }catch(eTut){ console.error('[Bramblewood] enterTutorialFlow failed, falling back to Home:', eTut); try{ switchTab('home'); }catch(eHome){} } }
    if((needsFactionPick || needsTutorialResume) && ui12CloudLoading()){
      const inner = enterTutorialFlow;
      enterTutorialFlow = ()=> ui12WhenCloudSettles(()=>{ try{ healTutorial2Flag(); }catch(e){} if(loadTutorialDone() || matchState) { try{ if(!matchState) switchTab('home'); }catch(e){} return; }
        const fp = !loadFactionChoice() && !loadResumeSnapshot(), tr = !!loadFactionChoice() && !loadResumeSnapshot();
        try{ if(fp) showFactionScreen(); else if(tr) beginTutorialStage(loadTutorialStage()); }catch(e){ inner(); } });
    }
    if(!splash){ if(needsFactionPick || needsTutorialResume) hideFirst(()=> enterTutorialFlow()); else if(!tryResumeAbandonedMatch()){ switchTab('home'); maybeRemindSignIn(); } clearWatchdog(); return; }
    switchTab('home');
    splash.classList.add('leaving');
    setTimeout(()=>{
      try{
        splash.hidden = true; splash.classList.remove('leaving');
        hideFirst(()=> enterTutorialFlow());
        if(!needsFactionPick && !needsTutorialResume && !tryResumeAbandonedMatch()) maybeRemindSignIn();
      }catch(eInner){
        console.error('[Bramblewood] entrance animation callback failed:', eInner);
        splash.hidden = true; splash.classList.remove('leaving');
      }finally{
        clearWatchdog();
      }
    }, 2100);
  }catch(eOuter){
    console.error('[Bramblewood] triggerEntranceAnimation failed, forcing entry anyway:', eOuter);
    if(splash){ splash.hidden = true; splash.classList.remove('leaving'); }
    clearWatchdog();
    try{ switchTab('home'); }catch(eRetry){ console.error('[Bramblewood] fallback switchTab(home) also failed:', eRetry); }
  }
}
function loadAtmosphere(){ try{ return localStorage.getItem(ATMO_KEY) || 'live'; }catch(e){ return 'live'; } }
function mountMapShader(host, mapId){
  if(!host || !shadersEnabled()) return null;
  const kind = ShaderM.MAP_KIND[mapId]; if(kind == null) return null;
  const rain = (typeof loadAtmosphere==='function' && loadAtmosphere()==='rain') || (worldRaining() && mapIsOutdoors(mapId));
  try{ fxHook('mapRain', host, rain, mapId); }catch(e){}
  const key = mapId + ':' + (rain ? 11 : kind);
  if(conquestMapLayer && conquestMapLayer.key===key && ShaderM.reattach && ShaderM.reattach(conquestMapLayer.layer, host, true)){
    host.querySelectorAll(':scope > canvas.bw-shader-map').forEach(c=>{ if(c !== conquestMapLayer.layer.cv) c.remove(); });
    return conquestMapLayer.layer;
  }
  host.querySelectorAll(':scope > canvas.bw-shader-map').forEach(c=> c.remove());
  const layer = ShaderM.mount(host, {preset:'map', kind: rain ? 11 : kind, prepend: true, className: 'bw-shader-map'});
  conquestMapLayer = layer ? {key, layer} : null;
  return layer;
}
function caveScreenOff(){ document.body.classList.remove('cave-screen'); const o = document.getElementById('caveScreenDark'); if(o) o.remove(); }
function mapBlotsOut(map){ try{ return !!map && (isCaveMap(map) || subMapIsDark(map)); }catch(e){ return false; } }
function mountCaveDark(canvas, map){
  if(!canvas || !map || !mapBlotsOut(map)){ caveScreenOff(); return null; }
  const lit = caveMapCleared(map); if(caveLamp.r === 150 || caveLamp.r === 195) caveLamp.r = lit ? 195 : 150;
  canvas.querySelectorAll(':scope > .cave-dark').forEach(e=> e.remove());
  const el = document.createElement('div'); el.className = 'cave-dark'; el.setAttribute('aria-hidden', 'true'); canvas.appendChild(el);
  try{ mountCaveFires(canvas, map); }catch(e){}
  let scr = document.getElementById('caveScreenDark');
  const host = document.getElementById('conquestLayout') || document.body;
  if(!scr){ scr = document.createElement('div'); scr.id = 'caveScreenDark'; scr.className = 'cave-screen-dark'; scr.setAttribute('aria-hidden', 'true'); }
  el.style.opacity = scr.style.opacity = lit ? '0.78' : '';
  el.classList.toggle('is-cleared', lit); scr.classList.toggle('is-cleared', lit);
  if(scr.parentNode !== host || host.firstChild !== scr) host.insertBefore(scr, host.firstChild);
  document.body.classList.add('cave-screen');
  const apply = ()=>{ el.style.setProperty('--lx', (caveLamp.x*100) + '%'); el.style.setProperty('--ly', (caveLamp.y*100) + '%'); el.style.setProperty('--lr', caveLamp.r + 'px');
    const r = canvas.getBoundingClientRect(), o = document.getElementById('caveScreenDark');
    const pools = CAVE_MASK_OK ? caveLightPools(canvas, reducedMotion() ? 0 : performance.now()) : null;
    if(pools) setCaveMask(el, caveMaskImage(caveLamp, pools, (x, y)=> `${x.toFixed(2)}% ${y.toFixed(2)}%`));
    if(o){ if(!syncCaveScreen()) return; o.style.setProperty('--lx', (r.left + caveLamp.x*r.width) + 'px'); o.style.setProperty('--ly', (r.top + caveLamp.y*r.height) + 'px'); o.style.setProperty('--lr', caveLamp.r + 'px');
      if(pools){ const base = caveMaskImage(caveLamp, pools, (x, y)=> `${(r.left + x/100*r.width).toFixed(1)}px ${(r.top + y/100*r.height).toFixed(1)}px`), scrollBox = canvas.closest('.conquest-main'), hole = caveScreenHole(r, scrollBox && scrollBox.getBoundingClientRect());
        setCaveMask(o, hole ? base + ', ' + hole.img.join(', ') : base, hole ? Array(pools.length + 1).fill('intersect').concat(hole.comp).join(', ') : null); } } };
  apply();
  if(window.__bwCaveScroll) document.removeEventListener('scroll', window.__bwCaveScroll, true);
  let scrollRaf = 0;
  window.__bwCaveScroll = ()=>{ if(!el.isConnected){ document.removeEventListener('scroll', window.__bwCaveScroll, true); return; } if(!scrollRaf) scrollRaf = requestAnimationFrame(()=>{ scrollRaf = 0; apply(); }); };
  document.addEventListener('scroll', window.__bwCaveScroll, {capture:true, passive:true});
  clearInterval(window.__bwCaveTick); window.__bwCaveTick = setInterval(()=>{ if(!el.isConnected){ clearInterval(window.__bwCaveTick); return; } if(!document.hidden) apply(); }, 120);
  const move = e=>{ const r = canvas.getBoundingClientRect(); if(!r.width) return; caveLamp.x = Math.max(0, Math.min(1, (e.clientX - r.left)/r.width)); caveLamp.y = Math.max(0, Math.min(1, (e.clientY - r.top)/r.height)); apply(); };
  canvas.addEventListener('pointermove', move, {passive:true}); canvas.addEventListener('pointerdown', move, {passive:true});
  if(window.__bwCaveDocMove) document.removeEventListener('pointermove', window.__bwCaveDocMove);
  window.__bwCaveDocMove = e=>{ if(!canvas.isConnected){ document.removeEventListener('pointermove', window.__bwCaveDocMove); return; } if(canvas.contains(e.target)) return; move(e); };
  document.addEventListener('pointermove', window.__bwCaveDocMove, {passive:true});
  el._apply = apply;
  return el;
}
function worldRaining(at){ const h = Math.floor((at || Date.now())/3600000); let x = Math.imul(h ^ 0x9e3779b9, 0x85ebca6b) >>> 0; x = (x ^ (x >>> 13)) >>> 0; x = Math.imul(x, 0xc2b2ae35) >>> 0; x = (x ^ (x >>> 16)) >>> 0; return (x % 100) < 10; }
function castleEmotePic(e, skin){ const it = skin && CASTLE_EMOTE_SKIN[skin] === e[0] ? COS.item('emote:' + skin) : null; return it ? cos2GlyphHTML(it) : e[1]; }
function castleEmoteSend(id){
  const m = matchState, now = Date.now(); if(!castleEmoteMode(m) || !castleEmoteOf(id) || now - (castleEmoteBtnHTML.at || 0) < CASTLE_EMOTE_GAP_MS) return false;
  castleEmoteBtnHTML.at = now; const side = castleEmoteSide(m), who = castleMyCast(), worn = castleEmoteSkin(), skin = CASTLE_EMOTE_SKIN[worn] === id ? worn : '', msg = {e: id, who, skin};
  castleEmoteShow(side, msg); castleEmotePaint(side); setTimeout(()=>{ if(matchState === m) castleEmotePaint(side); }, CASTLE_EMOTE_GAP_MS + 20);
  if(m.mode === 'liveRanked'){ if(liveMatchSub) try{ liveMatchSub.send({type:'broadcast', event:'emote', payload: msg}); }catch(e){} return true; }
  if(m.coop && GD.net) try{ GD.net.send(Object.assign({t:'emote', from: GD.s && GD.s.me.peerId}, msg)); }catch(e){}
  castleFoeAnswer(m, id); return true;
}
function castleFoeAnswer(m, id){ const n = m._m1Asked = (m._m1Asked || 0) + 1; if(n > 1 && Math.random() > .55) return false; return castleFoeSay(m, CASTLE_TEMPERS[castleTemper(m)][id], 1100 + Math.random() * 900); }
function duelDropOld(){ if(!duelOld) return; if(standsN()) try{ duelOld.net.send({t:'gone', from: duelOld.D.me}); }catch(e){} STANDS.clear(); try{ duelOld.net.close(); }catch(e){} duelOld = null; }
async function duelKeys(){ const k = await crypto.subtle.generateKey({name: 'ECDH', namedCurve: 'P-256'}, false, ['deriveKey']); return {own: k.privateKey, pub: duelB64(await crypto.subtle.exportKey('raw', k.publicKey))}; }
function duelStop(){ const D = DUEL; if(!D) return; clearInterval(D.timer); if(STAND && STAND.net === D.net){ clearInterval(STAND.timer); STAND = null; } if(D.net){ if(D.host && D.state === 'wait') try{ D.net.send({t:'gone', from: D.me}); }catch(e){} try{ D.net.close(); }catch(e){} } DUEL = null; document.querySelectorAll('.m1-duel').forEach(x=> x.remove()); }
function duelOpen(o){
  o = o || {}; if(!CoopM) return; if(matchState && !matchState.over){ showToast(TX('ui.multi1-in-fight'), 'warn'); return; } duelStop();
  DUEL = {host: !o.code, code: o.code || duelMyCode(), from: o.from || '', twist: duelTwistOf(o.twist), last: o.last || null, again: !!o.last  , net: null, state: o.code && !o.go ? 'ask' : 'wait', t0: Date.now(), me: 'd' + Math.random().toString(36).slice(2, 12)  , peer: null, timer: null};
  if(DUEL.state === 'wait') duelListen(); duelRender(); }
function duelStart(D, id, me, foe, lent){
  D.state = 'go'; D.foe = String(foe.name || '').slice(0, 24) || TX('ui.multi1-guest'); D.lent = lent; D.who = Object.prototype.hasOwnProperty.call(CASTLE_CAST, foe.who) ? foe.who : 'courier'; duelRender(); try{ SoundKit.unlockChime ? SoundKit.unlockChime() : SoundKit.buffUp(); }catch(e){}
  setTimeout(()=>{ if(DUEL !== D) return; clearInterval(D.timer); const net = D.net; if(!D.host) try{ net.close(); }catch(e){}
    DUEL = null; document.querySelectorAll('.m1-duel').forEach(x=> x.remove());
    if(matchState) endMatch({keepResume: true}); const sp = document.getElementById('splashScreen'); if(sp && !sp.hidden){ sp.hidden = true; duelStart.splash = true; }
    try{ document.querySelectorAll('#factionScreen, .faction-screen').forEach(x=>{ x.hidden = true; }); }catch(e){}
    if(D.host){ STANDS.clear(); duelOld = {net, D}; net.onMessage(msg=>{ if(DUEL !== D && duelOld && duelOld.net === net) standsHost(D, net, msg); }); }
    standardMatchActive = true; _stdDefsCache = null; duelStart.on = true;
    startLiveRankedMatch({standard: true, friendly: true, battleMode: Registry.defaultBattleMode(), matchId: id, role: D.host ? 'host' : 'peer', mySeat: D.host ? 1 : 2, oppId: null, oppRating: 1500, oppName: D.foe,
      myDeck: me.deck, myCharacter: me.character, oppDeck: foe.deck || {}, oppCharacter: foe.character, oppLeader: foe.leader || null, twist: D.twist, duel: {code: D.code, host: D.host, from: D.foe, who: D.who, last: D.host ? {name: D.foe, me: {deck: me.deck, leader: me.leader || null}, foe: {deck: foe.deck, leader: foe.leader || null}} : null}}); if(!matchState) return; duelWatch(matchState); switchTab('play');
    if(lent) showToast(TX('ui.multi1-lent'), 'ok');
  }, 1100);
}
function duelAgain(d, twist){ duelOpen(d.host ? {twist, last: d.last, from: d.from} : {code: d.code, from: d.from, go: true}); }
function duelTwistOf(k){ return Object.prototype.hasOwnProperty.call(DUEL_TWISTS, k) ? k : ''; }
function duelNextOf(m){ return m._next || (m._next = {mine: null, foe: null, gone: false, done: false, at: 0}); }
function duelNextIn(p){
  const m = matchState, N = m && m.duel && p && duelNextOf(m); if(!N || N.done) { if(N && N.mine && p && !p.seen && Date.now() - N.at > 900) duelNextSend(m); return; }
  if(p.k === 'bye'){ if(!N.gone){ N.gone = true; duelNextPaint(m); } return; } if(p.k !== 'again' && !duelTwistOf(p.k)) return;
  if(!N.foe || (p.k === 'again' && N.foe.k !== 'again')){ N.gone = false; N.foe = {k: p.k, n: Number.isInteger(p.n) ? Math.abs(p.n) % 1e6 : 0}; duelNextPaint(m); }
  if(N.mine && !p.seen && Date.now() - N.at > 900) duelNextSend(m); duelNextTry(m); }
function duelNextHTML(m){
  const N = duelNextOf(m), name = m.liveOpponentName, again = !!N.foe && N.foe.k === 'again', say = N.gone ? 'gone' : again ? 'ready' : N.mine ? 'wait' : N.foe ? 'picked' : '', bee = gdNameOf(getCardDefs()[DUEL_BEE]), mine = castleMyCast(), same = mine === m.duel.who, other = mine === 'hedgehog' ? 'frog' : 'hedgehog';
  return `<div class="m2-next${again ? ' is-ready' : ''}">${N.gone ? '' : fiveHTML({key: m, me: same && !m.duel.host ? other : mine, who: same && m.duel.host ? other : m.duel.who, name, send: o=> liveMatchSub && liveMatchSub.send({type:'broadcast', event:'five', payload: o})})}
    ${N.gone || again ? '' : `<p class="m2-next-h">${escapeHtml(TX('ui.multi2-next'))}</p><div class="m2-twists">${Object.keys(DUEL_TWISTS).map(k=> `<button type="button" class="m2-twist${N.mine ? N.mine.k === k ? ' is-mine' : ' is-off' : ''}" data-m2="${k}" aria-pressed="${!!N.mine && N.mine.k === k}"${N.mine ? ' disabled' : ''}><i aria-hidden="true">${DUEL_TWISTS[k]}</i><b>${escapeHtml(TX('ui.multi2-' + k))}</b><small>${escapeHtml(TX('ui.multi2-' + k + '-d', {card: bee}))}</small></button>`).join('')}</div>`}
    <p class="m2-next-say" role="status">${say ? escapeHtml(TX('ui.multi2-' + say, {name})) : ''}</p></div>`; }
function fiveClap(){
  const F = FIVE, now = Date.now(); if(now - F.clap < 400) return; F.clap = now; F.n = now - (F.last || 0) < 6000 ? F.n + 1 : 1; F.last = now; const big = Math.min(3, F.n), still = reducedMotion() || !fxAtLeast('low');
  fiveEls().forEach(e=>{ e.querySelectorAll('.m2-f').forEach(f=> f.classList.remove('is-up', 'is-hang')); e.classList.remove('is-clap'); void e.offsetWidth; e.classList.add('is-clap'); e.classList.toggle('is-still', still); e.style.setProperty('--big', (1 + big * .12).toFixed(2));
    const b = document.createElement('span'); b.className = 'm2-burst'; b.setAttribute('aria-hidden', 'true'); b.innerHTML = Array.from({length: 8 + big * 2}, (_, i, n = 8 + big * 2)=> `<i style="--a:${Math.round(i * 360 / n)}deg;--d:${(i % 2 ? 46 : 66) + big * 8}px">${['⭐', '✨', '🍂'][i % 3]}</i>`).join(''); e.appendChild(b); setTimeout(()=>{ b.remove(); if(FIVE === F && F.clap === now) e.classList.remove('is-clap'); }, 950); });
  try{ SoundKit.highFive(F.n - 1); }catch(e){} try{ navigator.vibrate && navigator.vibrate(22); }catch(e){} }
function standsAsk(){ const D = DUEL; if(!D || !D.net) return; clearInterval(D.timer); D.state = 'watch'; duelRender(); STAND = {net: D.net, me: D.me, code: D.code, timer: 0}; const sayHere = ask=>{ if(STAND && STAND.net === D.net) try{ D.net.send({t:'watch', from: D.me, ask: !!ask}); }catch(e){} }; STAND.ask = ()=> sayHere(true); sayHere(true); STAND.timer = setInterval(()=> sayHere(!(matchState && matchState.watch && !matchState.over))  , STANDS_BEAT_MS); }
function standsTake(){ const S = STAND, name = S && S.open, code = S && S.code; if(!name) return; endMatch(); duelOpen({code, from: name, go: true}); }
function standsLeave(){ const S = STAND; if(!S || matchState) return; STAND = null; clearInterval(S.timer); try{ S.net.close(); }catch(e){} }
function hideCall(f, ...a){ return ensureGroup('hide').then(()=> window[f](...a)).catch(e=>{ console.error('[hide]', e); hideLinkDone(); showToast(TX('net.something-went-wrong'), 'warn'); }); }
function voiceLinesMode(){ let v = null; try{ v = localStorage.getItem(VOICE_LINES_KEY); }catch(e){} return (v === 'on' || v === 'leaders' || v === 'off') ? v : 'leaders'; }
function rankMerge(a, b){
  const A = rankParse(a), B = rankParse(b), n = st=> !st ? -1 : (st.games | 0) + (st.pts != null ? 9 : st.placement.games.length);
  if(A.srv !== B.srv) return JSON.stringify(A.srv ? A : B);
  RANK_KINDS.forEach(k=>{ const x = A[k], y = B[k]; if(y && (!x || y.season > x.season || y.season === x.season && n(y) > n(x))){ A[k] = y; if(B.last[k]) A.last[k] = B.last[k]; } });
  return JSON.stringify(A);
}
function renderVillage(){ return ensureGroup("village").then(()=> renderVillage.apply(this, arguments)); }