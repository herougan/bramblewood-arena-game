
function i18nHtmlText(seg){
  try{
    const I = window.BramblewoodI18n; if(!seg || !I || !I.translate || I.current() === 'en' || !/\p{L}{2}/u.test(seg)) return seg;
    const raw = seg.replace(/&(amp|lt|gt|quot|#39|#x27|nbsp);/g, (m, e)=> ({amp:'&', lt:'<', gt:'>', quot:'"', '#39':"'", '#x27':"'", nbsp:'\u00a0'})[e]);
    const t = I.translate(raw);
    return t == null ? seg : t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }catch(e){ return seg; }
}
function grantToText(g){ g = g || {}; const st = (g.attack || g.health) ? [`+${Number(g.attack)||0}/+${Number(g.health)||0}`] : []; return st.concat(Object.entries(g).filter(([k])=> k !== 'attack' && k !== 'health').map(([k, v])=> v === true ? k : `${k} ${v}`)).join(', '); }
function giHunterParts(v, e){ const vs = e && e.hunter ? e.hunterVs : (Array.isArray(v) ? v[0] : null), n = e && e.hunter ? numOr(e.hunter, 1) : (Array.isArray(v) ? numOr(v[1], 1) : 1);
  return {vs: GI_HUNTER_VS.includes(vs) ? vs : 'weak', n}; }
function e22ResOf(e){ const r = e && typeof e.deliveryRes === 'string' ? e.deliveryRes.toLowerCase().replace(/s$/, '') : 'lumber'; return E22_RES.includes(r) ? r : 'lumber'; }
function eng50GrantText(t){ const k = t && t.skill; if(!k) return ''; const p = PASSIVE_DEFS.find(x=> x.key === k), v = t[k];
  return ((p && p.label) || k) + (typeof v === 'number' && v > 0 && !(p && p.kind === 'boolean') ? ' ' + v : ''); }
function proLateSideLevel(mapId){
  const m = CONQUEST_MAPS.find(x=> x.id === mapId); if(!m || !m.sub) return null; const own = mapNumberOf(mapId), open = mapUnlockNumberOf(mapId); if(!(open > own)) return null;
  const main = mainConquestMaps().find(x=> mapNumberOf(x.id) === open); if(!main) return null; const fights = roadCurveFights(main); if(!fights.length) return null;
  let t = 0; fights.forEach(n=>{ try{ t += roadEnemyLevelExact(n) || 0; }catch(e){} }); return Math.round(t / fights.length * 100) / 100; }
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
function swarmSkillText(v, n){ return Array.isArray(v) && v.length && String(v[0]).startsWith('skill:') ? TX('ui.swarm-skill', {n: n || 1, skill: v.map(swarmWhat).join(' / ')}) : ''; }
function syncLateSkillDefs(){ PASSIVE_DEFS.forEach(p=>{ if(p && p.key && !SKILL_DEFS.some(s=> s.key === p.key)) SKILL_DEFS.push(passiveToSkillDef(p)); }); }
function engsk1208CarrionText(v, e){ const a = e && e.carrionDo && typeof e.carrionDo === 'object' && e.carrionDo.do ? e.carrionDo : null;
  return a ? TX('ui.sk-carrion-do', {action: (triggerDetailText(Object.assign({}, a, {on:'onAnyDeath'})) || a.do).replace(/\.$/, '')}) : TX('ui.sk-carrion', {n: numOr(v, 1)}); }
function sknew1TokText(k, v, e){ const n = e && e[k] ? numOr(e[k], 1) : (Array.isArray(v) ? numOr(v[1], 1) : numOr(v, 1)); return TX('ui.sknew1-tok-' + k, {who: sknew1WhoText(k, sknew1Who(k, e, v)), n}); }
function eng23SeenWithMet(r){ if(!r || !Array.isArray(r.seenWith) || !r.seenWith.length) return false;
  try{ const defs = getCardDefs0(); for(const id of seenCardIds()){ const e = defs[id] && defs[id].effects; if(e && r.seenWith.some(k=> skillValOn(e[k]))) return true; } }catch(e){} return false; }
function undiscoveredSkillsOf(d){ const e = d && d.effects; if(!e || (typeof adminModeEnabled !== 'undefined' && adminModeEnabled)) return []; const met = skillMetNow(); if(!met) return [];
  return Object.keys(e).filter(k=>{ if(!skillValOn(e[k]) || met.has(k) || UI18_NOT_SKILL.has(k)) return false; return plainSkillDefKeys().has(k); }); }
function plainSkillDefKeys(){ const n = SKILL_DEFS.length + PASSIVE_DEFS.length; if(plainDefMemo && plainDefMemo.n === n) return plainDefMemo.set;
  const set = new Set(); SKILL_DEFS.concat(PASSIVE_DEFS).forEach(p=>{ if(p && p.key && p.label && !p.retired && !p.get) set.add(p.key); }); plainDefMemo = {n, set}; return set; }
function maskHiddenSkills(d){
  try{ if((matchState && matchState.mode === 'rogue') || document.body.classList.contains('play-ex')) return d; }catch(e){}
  if(d && d.effects && revealTut12()){ const e = d.effects, kept = {}; let n = 0;
    Object.keys(e).forEach(k=>{ if(!skillValOn(e[k])) return; if(TUT12_SHOWN.has(k)) kept[k] = e[k]; else n++; });
    return n ? Object.assign({}, d, {effects: kept, _hiddenSkills: n, _revealGated: true}) : d; }
  { const ra = cardRevealAfter(d); if(ra && !revealAfterMet(ra)){ const n = Object.keys(d.effects||{}).filter(k=> skillValOn(d.effects[k])).length;
    if(n) return Object.assign({}, d, {effects: {}, _hiddenSkills: n, _revealGated: true}); } }
  const hid = hiddenSkillsOf(d); if(!hid.length) return d;
  const e = Object.assign({}, d.effects); hid.forEach(k=>{ delete e[k]; (SKILL_REVEAL_PARTS[k]||[]).forEach(x=> delete e[x]); });
  return Object.assign({}, d, {effects: e, _hiddenSkills: hid.length}); }
function effectiveCardDefsForHash(){
  const out = Object.assign({}, CARD_DEFS_BASELINE, liveCards);
  try{ if(typeof matchState!=='undefined' && matchState && matchState.engine && matchState.engine.derivedDefs) Object.assign(out, matchState.engine.derivedDefs); }catch(e){}
  Object.keys(liveDeletes).forEach(id=>{ delete out[id]; });
  return out;
}
function cheat2Ls(){ try{ return typeof localStorage !== 'undefined' ? localStorage : null; }catch(e){ return null; } }
function cheat2State(){ const ls = cheat2Ls(); let st = null; try{ st = JSON.parse((ls && ls.getItem(CHEAT2_KEY)) || 'null'); }catch(e){}
  st = st && typeof st === 'object' ? st : {}; if(!st.seal || typeof st.seal !== 'object') st.seal = {}; if(!Array.isArray(st.flags)) st.flags = [];
  st.sent = +st.sent || 0; st.clock = +st.clock || 0; return st; }
function cheat2Put(st){ const ls = cheat2Ls(); try{ if(ls) ls.setItem(CHEAT2_KEY, JSON.stringify(st)); }catch(e){} }
function cheat2Seal(key, text){ const st = cheat2State(), h = cheat2Hash(text), a = Array.isArray(st.seal[key]) ? st.seal[key] : [];
  st.seal[key] = [h].concat(a.filter(x=> x !== h)).slice(0, 6); cheat2Put(st); }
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
function cheat2OnCopiesSave(copies, text){
  cheat2SealCheck();
  const big = Object.keys(copies || {}).filter(id=> Array.isArray(copies[id]) && copies[id].length > CHEAT2_COPIES_MAX);
  if(big.length && !cheat2AdminOn()) cheat2Flag('copies-impossible', {ids: big.slice(0, 10)});
  if(text != null) cheat2Seal(CHEAT2_SEALED[1], text);
}
async function checkGameVersion(force){
  if(typeof location === 'undefined' || !/^https?:/.test(location.protocol) || BUILD_ID.startsWith('__')) return null;
  if(_baselineHash === null && IntegrityM && IntegrityM.cardDataHashAsync){ try{ const h = await IntegrityM.cardDataHashAsync(CARD_DEFS_BASELINE); if(_baselineHash === null) _baselineHash = h; }catch(e){} }
  if(!cardDataIntact()){
    versionBanner('bad', 'This copy of the game’s card data is damaged. Reload to get a clean copy.', 'Reload', ()=> location.reload());
    try{ if(typeof cheat2Flag === 'function') cheat2Flag('card-hash', {where: 'page'}); }catch(e){}
    return 'corrupt-local';
  }
  try{
    const last = Number(sessionStorage.getItem(VERSION_SEEN_KEY)) || 0;
    if(!force && last && Date.now() - last < VERSION_CHECK_MS) return 'skipped';
    sessionStorage.setItem(VERSION_SEEN_KEY, String(Date.now()));
  }catch(e){}
  let v = null;
  try{ const r = await fetch('version.json?t=' + Date.now(), {cache:'no-store'});
    try{ if(typeof cheat2Clock === 'function') cheat2Clock(Date.parse((r.headers && r.headers.get('date')) || '')); }catch(e){}
    if(r.ok) v = await r.json(); }catch(e){ return null; }
  if(!v || !v.build) return null;
  if(v.build !== BUILD_ID){
    if(ui27UpdateSettled(v.build)) return 'stale-stamp';
    versionBanner('update', 'A new version of Bramblewood is out.', 'Update', ()=> ui27GoUpdate(v.build));
    return 'outdated';
  }
  if(v.cardHash && v.cardHash !== baselineCardHash()){
    versionBanner('bad', 'The card data for this version doesn’t check out. Reload, and tell us if this keeps happening.', 'Reload', ()=> location.reload());
    try{ if(typeof cheat2Flag === 'function') cheat2Flag('card-hash', {where: 'version.json'}); }catch(e){}
    return 'corrupt';
  }
  return 'ok';
}
function getCardDefs0(){
  if(standardMatchActive) return buildStandardDefs();
  const sig = _cardDefsSignature();
  if(_cardDefsCache && sig === _cardDefsSig) return _cardDefsCache;
  const res = buildCardDefs();
  _cardDefsCache = res; _cardDefsSig = sig;
  if(!_cardDefsTick){ _cardDefsTick = true; let ms = 0; try{ if(matchState && (matchState.resolving || !matchState.over)) ms = 1000; }catch(e){} try{ if(!ms && currentTab === 'codex') ms = 1500; }catch(e){} try{ if(!ms && document.documentElement.classList.contains('po2-open')) ms = 1500; }catch(e){}         setTimeout(_cardDefsExpire, ms); }
  return res;
}
function _cardDefsExpire(){
  let live = false; try{ live = !!(matchState && !matchState.over); }catch(e){}
  if(live && _cardDefsCache){ setTimeout(_cardDefsExpire, 1000); return; }
  _cardDefsCache = null; _cardDefsTick = false;
}
function isCardHiddenForPlayer(d){
  if(d && d.cardType === 'spell' && SPELLS_SHELVED) return true;
  if(!d || d.hidden === false || d.isCastle || d.cardType === 'materia') return false;
  if((myCardCopies && (myCardCopies[d.id]||[]).length)) return false;
  if(myDiscoveredCardIds.has(d.id)) return false;
  if(myUnlockedCardIds && myUnlockedCardIds.has(d.id)) return false;
  return true;
}
function noteSighted(defIds){
  if(!defIds || (matchState && (matchState.fxLib || matchState.mode === 'rogue'))) return;
  const defs = getCardDefs();
  defIds = defIds.map(id=> (defs[id] && defs[id].derivedFrom) || id);
  let changed = false;
  const fresh = [];
  { const seen = seenCardIds(); let added = false; for(const id of defIds){ if(id && defs[id] && !seen.has(id)){ seen.add(id); added = true; fresh.push(id); } }
    if(added){ try{ localStorage.setItem(SEEN_KEY, JSON.stringify([...seen])); }catch(e){} } }
  if(fresh.length && matchState && !matchState.over){ const until = Date.now() + 4500; matchState.newSeenUntil = matchState.newSeenUntil || {}; fresh.forEach(id=>{ matchState.newSeenUntil[id] = until; }); setTimeout(()=>{ document.querySelectorAll('.board-card .seen-new').forEach(e=>{ const id = e.closest('.board-card') && e.closest('.board-card').dataset.defid; if(!matchState || !matchState.newSeenUntil || !(matchState.newSeenUntil[id] > Date.now())) e.remove(); }); }, 4600); }
  for(const id of defIds){
    const d = defs[id];
    if(!d || myDiscoveredCardIds.has(id) || !isCardHiddenForPlayer(d)) continue;
    myDiscoveredCardIds.add(id); changed = true;
    if(d.hidden === true) discoverQueue.push(id);
    try{ if(matchState && !matchState.over){ (matchState.discoveredThisMatch = matchState.discoveredThisMatch || []).push(id); } }catch(e){}
  }
  if(changed){ saveDiscovered(); pumpDiscoverQueue(); }
}
function pumpDiscoverQueue(){
  if(discoverShowing || !discoverQueue.length) return;
  if(matchState && matchState.over){ const seen = new Set(matchState.discoveredThisMatch||[]); for(let i = discoverQueue.length - 1; i >= 0; i--) if(seen.has(discoverQueue[i])) discoverQueue.splice(i, 1); if(!discoverQueue.length) return; }
  const id = discoverQueue.shift();
  const d = getCardDefs()[id]; if(!d){ pumpDiscoverQueue(); return; }
  discoverShowing = true;
  const el = document.createElement('div');
  el.className = 'discover-pop';
  el.setAttribute('role', 'status');
  el.innerHTML = `<div class="discover-burst"></div><div class="discover-card">${cardTileHTML(d, {inPlay:true, size:'full'  })}</div><div class="discover-text"><span class="discover-title">✨ Discovered!</span><span class="discover-name">${escapeHtml(d.name)}</span></div>`;
  document.body.appendChild(el);
  try{ SoundKit.quick && SoundKit.quick(); }catch(e){}
  requestAnimationFrame(()=> el.classList.add('show'));
  setTimeout(()=>{ el.classList.remove('show'); el.classList.add('leave'); }, 2600);
  setTimeout(()=>{ el.remove(); discoverShowing = false; pumpDiscoverQueue(); }, 3100);
}
function cardSourceOf(d){
  if(d && d.source && d.source.kind) return d.source;
  if(TUTORIAL_REWARD_IDS.includes(d.id)) return {kind:'base', auto:true, tutorialReward:true};
  const rawLocked = !!((liveCards[d.id] || CARD_DEFS_BASELINE[d.id] || d).locked);
  if(d.rarity==='starter' || d.basic || d.id==='wandering-traveller' || !rawLocked) return {kind:'base', auto:true};
  return {kind:'unsorted', auto:true};
}
function packExtrasList(t){
  try{ if(typeof getShopPacks === 'function'){ const p = getShopPacks().find(x=> (+x.pool || 1) === t && Array.isArray(x.extras)); if(p) return p.extras.filter(x=> typeof x === 'string' && x); } }catch(e){}
  const l = (PACK_EXTRAS_BASE || {})[String(t)]; return Array.isArray(l) ? l.filter(x=> typeof x === 'string' && x) : [];
}
function cardFirstMapList(d){ if(!d) return null; const id = d.derivedFrom || d.id; return packIndex().first[id] || null; }
function rw3Keys(){ return [...new Set(Object.keys(rw3State.r || {}).concat(Object.keys(rw3State.f || {})))]; }
function rw3IsBaby(d){ if(!d || d.kind !== 'baby' || d.token || isEasterEgg(d) || rw3IsReward(d)) return false; const k = cardSourceOf(d).kind; return k === 'pack' || k === 'base' || k === 'unsorted'; }
function mapBandStyle(n){ n = Math.max(0, n|0); const t = n <= 20 ? n/20 : Math.min(1, (n - 21)/19); const mix = Math.round(30 + 58*t);
  return `--band:${mapBandColour(n)}; --band-mix:${mix}%;${t > 0.72 ? ' --band-fg:#fbf3e4;' : ''}`; }
function isHofVariant(d){ return !!(d && d.hallOfFame && (d.hallOfFame.variant==='classic' || d.hallOfFame.variant==='antique')); }
function menuMusicVolume(){ return musicLevel(CALM_MUSIC_KEY, 0.6); }
function ambienceKindForMatch(m){
  const mapId = (m && m.conquestNode && m.conquestNode.mapId) || 'm1';
  const k = (typeof BramblewoodShaders!=='undefined' && BramblewoodShaders.MAP_KIND) ? BramblewoodShaders.MAP_KIND[mapId] : 0;
  return k == null ? 0 : k;
}
function ambienceFx(mapId, o){
  o = o || {}; const k = (typeof BramblewoodShaders!=='undefined' && BramblewoodShaders.MAP_KIND) ? BramblewoodShaders.MAP_KIND[mapId] : null;
  return {rain: !!o.rain, storm: !!o.sandstorm, glass: !!o.glass, sand: !o.rain && (AMB_SAND_BIOMES.has(MAP_BIOME_OF[mapId]) || !!o.sandstorm),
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
function mapCanvasGap(){ const n = performance.now(); if(n - mapGapAt > 250){ mapGapAt = n; try{ mapGapW = innerWidth; }catch(e){} } try{ return (mapGapW < 768 || FX_ORDER.indexOf(fxLevelShown()) < 3) ? 48 : 32; }catch(e){ return 32; } }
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
function costBadgeParts(d){
  const parts = [];
  if(d.cost>0 && !(d.effects||{}).gorge) parts.push(pipsHTML('🪵', d.cost, 'lumber'));
  if(d.graceCost>0) parts.push(`🕊️${d.graceCost}`);
  if(d.prayerReq>0) parts.push(`🙏${d.prayerReq}`);
  if(d.devilryCost>0) parts.push(`★${d.devilryCost}`);
  if(d.stoneCost>0) parts.push(pipsHTML('🪨', d.stoneCost, 'stone'));
  if(d.metalCost>0) parts.push(pipsHTML('🔩', d.metalCost, 'metal'));
  if(d.uraniumCost>0) parts.push(pipsHTML('☢️', d.uraniumCost, 'uranium'));
  return parts;
}
function art19Css(){
  if(document.getElementById('art19Css')) return;
  const bf = [...ART19_BF].flatMap(id=> [`.battlefield.bf19-${id}{--bf-art:url(${artUrl('battlefields/' + id)})}`].concat(Array.from({length: ART19_BF_ALT[id] || 0}, (_, k)=> `.battlefield.bf19-${id}-${k + 2}{--bf-art:url(${artUrl('battlefields/' + id + '-' + (k + 2))})}`)));
  const gr = [...ART19_BF].filter(id=> ART_V['grounds/' + id] || TENT_FLOOR.has(id)).map(id=> `.battlefield.bfg-${id}{--bf-ground:url(${TENT_FLOOR.has(id) ? artUrl('tentative/floor-' + id) : artUrl('grounds/' + id)})}`);
  const fr = [...new Set(Object.values(ART19_FRAME))].map(f=> `.battlefield.bff-${f}{--bf-frame:url(${artUrl('boardframes/' + f)})}`);
  const s = document.createElement('style'); s.id = 'art19Css'; s.textContent = bf.concat(fr, gr).join('\n'); document.head.appendChild(s);
}
function battlefieldMapClass(m){
  const override = loadBattlefieldBgOverride();
  if(override && override!=='auto'){
    if(override==='calm') return 'map-calm';
    const oc = MAP_BATTLEFIELD_CLASS[override] || '';
    return oc && MAP_ART_IDS.has(override) ? oc + ' has-floor-art' + art19Cls(override, m) : oc;
  }
  let mapId = m && m.conquestNode && m.conquestNode.mapId;
  if(!mapId && m && m.mode !== 'tutorial'){ const own = (m.raidDef || m.raidBoss) ? raidGroundOf(m) : ARENA_FIGHT_MODES.has(m.mode) && !m.testKit && !m.fxLib ? 'marena' : null;
    if(own && MAP_BATTLEFIELD_CLASS[own]) return MAP_BATTLEFIELD_CLASS[own] + (MAP_ART_IDS.has(own) ? ' has-floor-art' + art19Cls(own, m)   : ''); }
  if(!mapId && m && m.mode !== 'tutorial'){ if(!m.bfMapId){ const ids = Object.keys(MAP_BATTLEFIELD_CLASS).filter(id=> MAP_ART_IDS.has(id) && id !== 'marena' && id !== 'mabyss'); m.bfMapId = ids.length ? ids[Math.floor(Math.random()*ids.length)] : null; } mapId = m.bfMapId; }
  const cls = (mapId && MAP_BATTLEFIELD_CLASS[mapId]) || '';
  if(!cls && m && m.mode === 'tutorial') return 'bf-tutorial';
  return cls && MAP_ART_IDS.has((typeof MAP_ART_ALIAS !== 'undefined' && MAP_ART_ALIAS[mapId]) || mapId) ? cls + ' has-floor-art' + art19Cls(mapId, m) : cls;
}
function equipTimeOf(d){ const e = (d && d.equip) || {}; return Math.max(0, Math.round(e.turns == null ? 1 : Number(e.turns) || 0)); }
function e10HardyBadgeHTML(d){ const n = eqHardyOf(d); if(!d || d.cardType !== 'equipment' || n < 2) return ''; const tip = TX('ui.e10-hardy', {n});
  return `<span class="e10-hardy" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}" role="img" style="position:absolute; z-index:5; bottom:28%; right:3px; padding:0 4px; border-radius:8px; background:#3a2a07e0; color:#ffd56a; box-shadow:0 0 0 1px #d9a53a; font:700 clamp(8px, 9cqw, 12px)/1.3 system-ui;">💍${n}</span>`; }
function nmFitScale(name){ const w = nmWidthEm(name); return w <= NM_ROOM_EM ? 1 : Math.max(NM_MIN_SCALE, Math.round(NM_ROOM_EM / w * 100) / 100); }
function nmWaitEm(w){ w = w | 0; return w <= 0 ? 0 : w > 4 ? 2.1 : Math.round((.9 * w + .35) * 100) / 100; }
function ownDefOf(d){ return d && d.derivedFrom && (d.granted || String(d.id).includes('~dv')) ? getCardDefs()[d.derivedFrom] || d : d; }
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
function eng28PipTip(k, v, e, num){ const p = skillDefOf(k); if(!p || !p.label) return ''; try{ return p.label + (num !== '' ? ' ' + num : '') + ': ' + skillText(p, v, e); }catch(_){ return p.label; } }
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
function detailCardHTML(d, o){
  o = o || {}; const a = o.alias || {}, tag = o.tag || 'div', inner = tag === 'div' ? 'div' : 'span';
  const tile = o.tile != null ? o.tile : cardTileHTML(d, Object.assign({editable:false}, o.tileOpts || {}, {extraClass: ['dc-tile', o.extraClass || ''].join(' ').trim()}));
  const backCls = o.backHTML != null ? 'dc-back-face' : (o.back != null ? o.back : (d ? cardBackClass(d) : 'bw-back'));
  const label = o.label != null ? o.label : (d && d.name ? TX('ui.csc-card-aria', {name: d.name}) : '');
  const still = detailStill();
  return `<${tag} class="dc${o.cls ? ' ' + o.cls : ''}${still ? ' is-still' : ''}" data-dc data-face="${o.face === 'back' ? 'back' : 'front'}">`
    + `<${inner} class="dc-stage${a.stage ? ' ' + a.stage : ''}"${o.focus === false ? '' : ` tabindex="0" role="button" aria-label="${escapeAttr(label)}"`}>`
    + (o.shadow ? `<${inner} class="dc-shadow${a.shadow ? ' ' + a.shadow : ''}" aria-hidden="true"></${inner}>` : '')
    + `<${inner} class="dc-spin${a.spin ? ' ' + a.spin : ''}">`
    + `<${inner} class="dc-face dc-front${a.face ? ' ' + a.face : ''}${a.front ? ' ' + a.front : ''}">${tile}<${inner} class="dc-glare" aria-hidden="true"></${inner}></${inner}>`
    + `<${inner} class="dc-face dc-back ${backCls}${a.face ? ' ' + a.face : ''}${a.back ? ' ' + a.back : ''}" aria-hidden="true">${o.backHTML != null ? o.backHTML : `<${inner} class="dc-crest">🌰</${inner}>`}</${inner}>`
    + `</${inner}></${inner}></${tag}>`;
}
function isUnattainable(d){
  if(!d || d.token || d.test || d.hero || d.cardType === 'materia') return false;
  try{ const src = cardSourceOf(d); return !(cardObtainableFrom(d) || src.kind === 'event'); }catch(e){ return false; }
}
function applyLevelStatsEditor(){ return ensureGroup("admin").then(()=> applyLevelStatsEditor.apply(this, arguments)); }
function inferMechanicLine(c){
  if(c.mechanicLine) return c.mechanicLine;
  if(c.graceCost || c.prayerReq) return 'grace';
  if(c.exileCost) return 'exile';
  if(c.devilryCost) return 'devilry';
  return 'none';
}
function ux8TriggerLevels(){ return ensureGroup("admin").then(()=> ux8TriggerLevels.apply(this, arguments)); }
function skillRowHTML(){ return ensureGroup("admin").then(()=> skillRowHTML.apply(this, arguments)); }
function activePlayerId(m){ return (m && (m.mode==='pc' || m.mode==='liveRanked')) ? (m.active||1) : 1; }
function viewerHandPid(m){ return (m && m.mode==='liveRanked') ? (m.liveMySeat||1) : activePlayerId(m); }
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
function cloudPendingChanged(){ try{ ui12RefreshFrontLock(); }catch(e){} }
function ui12CloudLoading(){ return cloudPendingNow() || (ui12ExpectCloud && !ui12CloudInitDone && Date.now() - ui12LoadT0 < 30000); }
function setCloudPill(ok, label){ refreshAccountUI(); }
function showToast(message, kind, held){
  if(!/error|warn/.test(kind || '') && (held || 0) < 8 && document.querySelector('.coach-tip')){ setTimeout(()=> showToast(message, kind, (held || 0) + 1), 1200); return; }
  let host = document.getElementById('toastHost');
  if(!host){ host = document.createElement('div'); host.id = 'toastHost'; host.className = 'toast-host'; document.body.appendChild(host); }
  host.classList.toggle('at-top', !!document.querySelector('.winloss-overlay'));
  const t = document.createElement('div');
  t.className = 'toast' + (kind ? ' toast-'+kind : '');
  t.setAttribute('role', 'status');
  t.textContent = message;
  const cap = innerWidth <= 560 ? 1 : 4, urgent = el=> /toast-(error|warn)/.test(el.className), isUrgent = kind === 'error' || kind === 'warn';
  if(!isUrgent && host.children.length >= cap && cap === 1 && urgent(host.firstElementChild)){ setTimeout(()=> showToast(message, kind), 1200); return; }
  while(host.children.length >= cap){ const v = [...host.children].find(c=> !urgent(c)) || host.firstElementChild; v.remove(); }
  host.appendChild(t);
  try{ fxHook('toast', t, message, kind); }catch(e){}
  requestAnimationFrame(()=> t.classList.add('show')); stackSync();
  setTimeout(()=>{ t.classList.remove('show'); setTimeout(()=>{ t.remove(); stackSync(); }, 400); }, 4500);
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
async function initCloudSync(){
  let oauthReturning = false, oauthError = null;
  try{
    const both = (location.hash||'').replace(/^#/,'&') + '&' + (location.search||'').replace(/^\?/,'');
    oauthReturning = /(^|&)(access_token|code)=/.test(both);
    const m = both.match(/(?:^|&)error_description=([^&]*)/) || both.match(/(?:^|&)error=([^&]*)/);
    if(m) oauthError = decodeURIComponent(m[1].replace(/\+/g,' '));
  }catch(e){}
  try{
    if(typeof supabase === 'undefined' || !supabase.createClient){ setCloudPill(false, 'cloud SDK failed to load'); return; }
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
function net1CardSent(){ if(!net1CardSentMap || net1CardSentUid !== cloudUserId){ net1CardSentMap = new Map(); net1CardSentUid = cloudUserId; } return net1CardSentMap; }
function net1Serial(key, job){
  const s = NET1_SERIAL[key] || (NET1_SERIAL[key] = {flight: null, queued: null});
  if(s.queued) return s.queued;
  const p = (s.flight || Promise.resolve()).then(()=>{ s.queued = null; return job(); });
  s.queued = p;
  const tail = p.then(()=>{}, ()=>{}).then(()=>{ if(s.flight === tail) s.flight = null; });
  s.flight = tail;
  return p;
}
async function sync2BeforePush(ids){
  const uid = cloudUserId, got = []; if(typeof copiesOtherTab === 'function' && copiesOtherTab()) return false;
  let held = null; try{ held = localStorage.getItem(SYNC2_BASE_KEY + ':' + uid); }catch(e){ return false; }
  let all = false;
  if(ids.length > 100){
    const want = new Set(ids), { data, error } = await sbClient.from('player_card_unlocks').select('card_id, level, copies').eq('profile_id', uid);
    if(error || !Array.isArray(data) || uid !== cloudUserId) return false;
    if(data.length < 1000){ got.push(...data.filter(r=> r && want.has(r.card_id))); all = true; } }
  for(let i = 0; !all && i < ids.length; i += 100){
    const { data, error } = await sbClient.from('player_card_unlocks').select('card_id, level, copies').eq('profile_id', uid).in('card_id', ids.slice(i, i + 100));
    if(error || !Array.isArray(data) || uid !== cloudUserId) return false;
    got.push(...data); }
  try{ if(localStorage.getItem(SYNC2_BASE_KEY + ':' + uid) !== held) return false; }catch(e){ return false; }
  try{ if(!copyModelOn()) return false; if(cloudApplyCopyLevels(got, sync2BaseRead(uid))) saveCardLevels(true); }catch(e){ return false; }
  const sent = net1CardSent(); got.forEach(r=>{ if(r && r.card_id) sent.set(r.card_id, net1CardRowKey(r)); }); sync2BaseHold(got, false, uid);
  return true;
}
function deckSyncRead(key){ try{ const v = JSON.parse(localStorage.getItem(key) || 'null'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }catch(e){ return {}; } }
function deckStable(v){ if(Array.isArray(v)) return '[' + v.map(deckStable).join(',') + ']'; if(v && typeof v === 'object') return '{' + Object.keys(v).sort().map(k=> JSON.stringify(k) + ':' + deckStable(v[k])).join(',') + '}'; return JSON.stringify(v === undefined ? null : v); }
function deckToRow(d, uid, cols){
  const row = {id: d.id, profile_id: uid, name: String(d.name || 'Deck').slice(0, 40), character_id: d.characterId || null, leader_id: d.leaderId || null,
    counts: d.counts || {}, updated_at: new Date(Number(d.updatedAt) || Date.now()).toISOString()};
  if(cols && cols.looks === false && d.looks && Object.keys(d.looks).length) row.counts = Object.assign({}, row.counts, {[DECK_META_KEY]: {looks: d.looks}});
  if(cols && cols.looks !== false) row.looks = d.looks || null;
  if(cols && cols.deleted_at !== false) row.deleted_at = null;
  return row;
}
function deckSyncFlush(){
  if(deckSyncTimer){ clearTimeout(deckSyncTimer); deckSyncTimer = null; }
  if(!sbClient || !isSignedIn()){ setDeckSyncState('idle'); return Promise.resolve(); }
  if(!cloudSyncSettled() && !deckSyncPulling){ deckSyncDirty = true; return Promise.resolve(); }
  if(deckSyncInFlight){ deckSyncDirty = true; return deckSyncInFlight; }
  if(deckSyncMerging){ deckSyncDirty = true; return Promise.resolve(); }
  deckSyncDirty = false; setDeckSyncState('syncing');
  const uid = cloudUserId;
  deckSyncInFlight = (async ()=>{
    let ok = true;
    try{
      const seen = deckSyncRead(deckSyncKey(DECK_SYNC_SEEN_KEY)), tombs = deckSyncRead(deckSyncKey(DECK_SYNC_TOMBS_KEY));
      let send = deckSyncPending(myDecks, seen);
      if(send.length){
        const { data: have, error: haveErr } = await sbClient.from('player_decks').select('id, updated_at').eq('profile_id', uid);
        if(haveErr){ ok = false; send = []; }
        else { const at = {}; (have || []).forEach(r=>{ at[r.id] = Date.parse(r.updated_at) || 0; });
          const n0 = send.length; send = send.filter(d=> !(at[d.id] > (Number(d.updatedAt) || 0))); if(send.length < n0) deckSyncNeedPull = true; }
      }
      for(let tries = 0; send.length && tries < 3; tries++){
        const rows = send.map(d=> deckToRow(d, uid, cloudDeckCols));
        const { error } = await sbClient.from('player_decks').upsert(rows);
        const col = deckSyncColMissing(error);
        if(error && col && cloudDeckCols[col] !== false){ cloudDeckCols[col] = false; continue; }
        if(error){ ok = false; if(!deckSyncNetError(error)) console.warn('[Bramblewood] deck sync refused:', error.code || '', error.message || error); break; }
        if(rows.some(r=> 'looks' in r)) cloudDeckCols.looks = true;
        send.forEach(d=>{ seen[d.id] = d.updatedAt; });
        break;
      }
      for(const id of Object.keys(tombs)){
        if(!DECK_UUID_RE.test(id)){ delete tombs[id]; continue; }
        let error = null, done = false;
        if(cloudDeckCols.deleted_at !== false){
          const at = new Date(Number(tombs[id]) || Date.now()).toISOString();
          ({ error } = await sbClient.from('player_decks').update({deleted_at: at, updated_at: at}).eq('id', id).eq('profile_id', uid));
          if(!error){ cloudDeckCols.deleted_at = true; done = true; }
          else if(deckSyncColMissing(error) === 'deleted_at'){ cloudDeckCols.deleted_at = false; error = null; }
        }
        if(!done && !error){ ({ error } = await sbClient.from('player_decks').delete().eq('id', id).eq('profile_id', uid)); done = !error; }
        if(done){ delete tombs[id]; delete seen[id]; } else ok = false;
      }
      deckSyncWrite(deckSyncKey(DECK_SYNC_SEEN_KEY), seen); deckSyncWrite(deckSyncKey(DECK_SYNC_TOMBS_KEY), tombs);
    }catch(e){ ok = false; }
    return ok;
  })().then(ok=>{
    deckSyncInFlight = null;
    if(deckSyncDirty && isSignedIn()) return deckSyncFlush();
    setDeckSyncState(ok ? 'synced' : 'offline');
    if(!ok) deckSyncRetrySoon();
    else if(deckSyncNeedPull && !deckSyncPulling){ deckSyncNeedPull = false; return deckSyncPull('newer-in-cloud'); }
  });
  return deckSyncInFlight;
}
function refreshAuthGateUI(){
  refreshAccountUI();
  if(currentTab==='profile') renderProfile();
  if(currentTab==='shop') renderShop();
  if(currentTab==='play' && playSubTab==='raid' && !matchState && document.getElementById('playSubBody')) renderRaidSubTab(document.getElementById('playSubBody'));
}
function loadRatingLocal(){
  try{ const raw = localStorage.getItem('bramblewood_arena_rating'); if(raw) return Number(raw)||RANK_MEAN; }catch(e){}
  return RANK_MEAN;
}
function saveCurrencies(skipCloudPush){ let t = null; try{ const s = JSON.stringify(myCurrencies); localStorage.setItem('bramblewood_arena_currencies', s); t = s; }catch(e){}
  try{ if(typeof cheat2OnWalletSave === 'function') cheat2OnWalletSave(myCurrencies, t, !!skipCloudPush); }catch(e){}
  if(!skipCloudPush) cloudPushCurrencies(); }
function ui17InfiniteEnergy(){ try{ return ui17InfEnergyStored() && adminModeEnabled === true && adminAllowed(); }catch(e){ return false; } }
function msUntilNextEnergyTick(){
  const s = settleEnergy();
  if(s.current >= energyMax()) return null;
  return Math.max(0, ENERGY_REGEN_MS - (Date.now() - s.lastRegenAt));
}
function storeRaidTicketBox(b){
  const changed = b.n !== myCurrencies.raidPoints || (b.n < RAID_POINTS_MAX && new Date(b.at).toISOString() !== myCurrencies.raidPointsUpdatedAt);
  myCurrencies.raidPoints = b.n; myCurrencies.raidPointsUpdatedAt = new Date(b.at).toISOString();
  try{ localStorage.setItem(RAID_TICKET_CYCLE_KEY, String(b.cycle)); }catch(e){}
  if(changed) saveCurrencies();
}
function cardMaxLevel(d){ if(!d) return 10; if(d.id === 'hero') return 100; if(d.isCastle || (d.archetypes||[]).includes('Castle')) return 20; return RARITY_MAX_LEVEL[d.rarity||'common'] || 10; }
function statsBeyondLevel(d, L){
  const cap = cardMaxLevel(d) === 10 ? 11 : cardMaxLevel(d); L = L|0;
  if(L <= cap) return statsAtLevel(d, L);
  let from = cap, st = statsAtLevel(d, cap);
  for(let l = L; l > cap; l--){ const ov = d.levelStats && (d.levelStats[l] || d.levelStats[String(l)]); if(ov){ from = l; st = {attack: ov.attack != null ? ov.attack : st.attack, health: ov.health != null ? ov.health : st.health}; break; } }
  st = Object.assign({}, st);
  for(let l = from + 1; l <= L; l++){ const atk = st.attack != null && (st.health == null || hashStr(`${d.id}:lv${l}`) % 2 === 0); if(atk) st.attack += 1; else if(st.health != null) st.health += 1; }
  return st;
}
function saveCardCopies(){ let t = null; try{ if(copiesOtherTab()) localStorage.removeItem(SYNC2_BASE_KEY + ':' + cloudUserId); }catch(e){}
  try{ const s = JSON.stringify(myCardCopies); localStorage.setItem('bramblewood_arena_card_copies', s); t = s; copiesSavedText = s; localStorage.setItem(CARD_DUPS_LIFETIME_KEY, JSON.stringify(myCardDupsLifetime)); }catch(e){}
  try{ if(typeof cheat2OnCopiesSave === 'function') cheat2OnCopiesSave(myCardCopies, t); }catch(e){}
  soonCheckMilestones(); }
function isBaseSourceCard(id){ const d = copyBaseDef(id); try{ return !!d && cardSourceOf(d).kind === 'base'; }catch(e){ return false; } }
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
function materializeCopies(id, n){
  const a = myCardCopies[id] = myCardCopies[id] || []; if(a.length >= n) return false;
  while(a.length < n) a.push({foil:false, m:1, uid: newCopyUid(), level: copyBaseLevelOf(id)});
  copyModelSync(id); saveCardCopies(); return true;
}
function testRulesPanelHTML(){ return ensureGroup("admin").then(()=> testRulesPanelHTML.apply(this, arguments)); }
function applyForgeTierEdits(ed){
  ed = ed || {};
  FORGE_TIERS.forEach((t, i)=>{ const d = FORGE_TIERS_DEFAULT[i], e = ed[t.tier] || {}; if(!d.cost) return; const num = (v, dv)=> (v != null && v !== '' && isFinite(+v)) ? Math.max(0, Math.round(+v)) : dv;
    t.cost = {gold: num(e.gold, d.cost.gold), dust: num(e.dust, d.cost.dust)}; t.strange = num(e.strange, d.strange || 0); t.map = num(e.map, d.map); });
}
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
function saveMyProfile(p){ try{ localStorage.setItem('bramblewood_arena_profile', JSON.stringify(p)); }catch(e){} myProfile = p; }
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
    if(playSubTab==='arena'){ renderArenaSubTab(body); placePlayFullHud(); return; }
    if(playSubTab==='practice'){ renderPracticeSubTab(body); placePlayFullHud(); return; }
    if(playSubTab==='raid'){ renderRaidSubTab(body); placePlayFullHud(); return; }
    if(playSubTab==='autobattle'){ renderAutobattleSubTab(body); return; }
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
function liveRefuse(cfg, errs){
  console.warn('[RANKDECK1] live match ' + cfg.matchId + ' refused, the opponent deck is not legal: ' + errs.join('; '));
  standardMatchActive = false; _stdDefsCache = null;
  const requeue = !cfg.friendly && Date.now() - (liveRefuse.requeuedAt || 0) > 120000; if(requeue) liveRefuse.requeuedAt = Date.now();
  if(sbClient){ sbClient.rpc('abandon_live_match', {p_match_id: cfg.matchId}).then(r=>{ if(requeue && r && !r.error) findLiveRankedMatch(); }, ()=>{});
    const ch = sbClient.channel('live-match-'+cfg.matchId, {config:{broadcast:{self:false}}}), bye = ()=>{ try{ ch.send({type:'broadcast', event:'abandon', payload:{}}); }catch(e){} };
    ch.on('broadcast', {event:'look'}, bye);
    ch.subscribe(st=>{ if(st === 'SUBSCRIBED') bye(); }); setTimeout(()=>{ try{ sbClient.removeChannel(ch); }catch(e){} }, 60000); }
  showToast(TX('toast.rankdeck1-refused'), 'error'); renderArenaSubTabIfOpen();
}
function liveReportCancel(){ if(liveReportTimer){ clearTimeout(liveReportTimer); liveReportTimer = null; } }
function liveTableMissing(error){ return !!error && (/does not exist|schema cache|relation/i.test(error.message||'') || error.code==='42P01' || error.code==='PGRST205'); }
function pzRegisterSave(){ const Z = typeof BramblewoodPuzzle !== 'undefined' ? BramblewoodPuzzle : null; if(Z && !PROGRESS_KEYS.includes(Z.KEY)){ PROGRESS_KEYS.push(Z.KEY); PROGRESS_MERGE_KEYS[Z.KEY] = Z.merge; } }
function progressPullDecision(o){
  if(!o.hasRow) return 'push';
  if(o.shrinkOk) return 'push';
  if(o.cloudScore > o.localScore) return 'pull';
  if(o.localScore > o.cloudScore) return 'push';
  return o.cloudAt > o.localAt ? 'pull' : 'push';
}
async function livePullProgress(){
  if(!sbClient || !cloudUserId) return false;
  if(LiveData.available===false) return true;
  const uid = cloudUserId;
  try{
    const mark = typeof sf1ProgressMarkOf === 'function' && !progressShrinkOk() ? sf1ProgressMarkOf(uid) : null;
    if(mark && progressScore(progressSnapshot()) >= mark.score){
      const { data: head, error: herr } = await sbClient.from('player_progress').select('updated_at').eq('profile_id', uid).maybeSingle();
      if(herr){ if(liveTableMissing(herr)){ LiveData.available = false; return true; } return false; }
      if(uid !== cloudUserId) return false;
      if(head && Date.parse(head.updated_at) === Date.parse(mark.at)){
        LiveData.available = true; LiveData.cloudProgress = {uid, score: mark.score};
        const h = snapshotHash(progressSnapshot());
        if(mark.h && h === mark.h) LiveData.progressPushedHash = h;
        else if(cloudSyncSettled()) livePushProgress(true); else LiveData.progressPushPending = true;
        return true;
      }
      sf1ProgressMark(null);
    }
    const { data, error } = await sbClient.from('player_progress').select('data, updated_at').eq('profile_id', uid).maybeSingle();
    if(error){ if(liveTableMissing(error)){ LiveData.available = false; return true; } return false; }
    if(uid !== cloudUserId) return false;
    LiveData.available = true;
    const localAt = Number(localStorage.getItem(PROGRESS_LOCAL_AT_KEY)||0);
    const hasRow = !!(data && data.data), cloudScore = hasRow ? progressScore(data.data) : 0, localScore = progressScore(progressSnapshot());
    LiveData.cloudProgress = {uid, score: cloudScore};
    const decision = progressPullDecision({hasRow, cloudAt: hasRow ? Date.parse(data.updated_at) || 0 : 0, localAt, cloudScore, localScore, shrinkOk: progressShrinkOk()});
    if(decision === 'pull'){
      Object.entries(data.data).forEach(([k,v])=>{ if(!PROGRESS_KEYS.includes(k) || typeof v!=='string') return; try{
        v = migrateStoredNodeValue(k, v);
        const merge = PROGRESS_MERGE_KEYS[k]; localStorage.setItem(k, merge ? merge(localStorage.getItem(k), v) : v); expeditionSaveChanged(k); }catch(e){} });
      try{ myDiscoveredCardIds = new Set(JSON.parse(localStorage.getItem(DISCOVERED_KEY)||'[]')); }catch(e){}
      mySeenCardIds = null;
      try{ reloadCardSockets(); myMateria = JSON.parse(localStorage.getItem('bramblewood_materia_v1')||'null'); invalidateCardDefs(); }catch(e){}
      try{ codexReloadSticky(); }catch(e){}
      try{ cos2Boot(); }catch(e){}
      LiveData.progressPushedHash = progressUnionCloud(data.data) ? null : snapshotHash(progressSnapshot());
      if(typeof sf1ProgressMark === 'function'){ sf1ProgressMark(uid, data.updated_at, cloudScore, LiveData.progressPushedHash || ''); LiveData.progressCloudBlob = {uid, at: data.updated_at, data: data.data}; }
      try{ localStorage.setItem(PROGRESS_LOCAL_AT_KEY, String(Date.parse(data.updated_at))); }catch(e){}
      if(typeof performance !== 'undefined' && performance.now() < 30000) mapResumeTried = false;
      try{ netRedraw(); }catch(e){}
    } else if(cloudSyncSettled()) livePushProgress(true);
    else LiveData.progressPushPending = true;
    return true;
  }catch(e){ return false; }
} function stackLater(){ if(stackQueued) return; stackQueued = setTimeout(()=>{ stackQueued = 0; stackSync(); }, 60); }
function setDialogueFlag(k, v){ const f = loadDialogueFlags(); f[k] = v; try{ localStorage.setItem(DIALOGUE_FLAGS_KEY, JSON.stringify(f)); }catch(e){} }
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
    if(loadConquestProgress().completed.includes(conquestNodeId('m1', '0-1'))) return;
    setDialogueFlag('rel2_map0_hint', true); setTimeout(()=> showToast(TX('ui.rel2-map0-hint'), 'ok'), 900);
  }catch(e){}
}
function mapCuriositiesHTML(map){
  const flags = loadDialogueFlags();
  const gate = c=> c.after !== undefined ? c.after : firstFightKey(map);
  return MAP_CURIOSITIES.filter(c=> c.map === map.id && decorShown(map.id, '~cur:' + c.key, gate(c))).map(c=>{ const seen = !!flags['seen:' + c.dialogue]; const st = String(flags['cur:' + c.key] || ''), waits = !seen && st[0] === '?' && !curioIf(st.slice(1))  , p = (c.at && c.at[st - 1]) || decorPos(map.id, '~cur:' + c.key, {x:c.x, y:c.y});
    const gated = !decorRevealed(map.id, '~cur:' + c.key, gate(c));
    return `<button type="button" class="map-curio ${seen ? 'is-done' : waits ? '' : 'is-new'} ${gated ? 'is-gated' : ''}" data-curio="${c.key}" data-lkey="~cur:${c.key}" style="left:${p.x}%; top:${p.y}%;" title="${escapeAttr(c.name + decorGateNote(map, '~cur:' + c.key, gate(c)))}" aria-label="${escapeAttr(c.name)}"><span class="mcu-ico" aria-hidden="true">${waySpriteHTML(curioArt(c), c.icon)}</span>${seen || waits ? '' : '<span class="map-spot-new">!</span>'}</button>`; }).join('');
}
function wireWanderingMerchantShop(root){
  const b = root.querySelector('[data-wander-buy]');
  if(b) b.addEventListener('click', ()=> requireSignIn('to buy packs', ()=> buyPack(b.dataset.wanderBuy, b, 1, {wanderer:true})));
  clearInterval(wireWanderingMerchantShop._t);
  wireWanderingMerchantShop._t = setInterval(()=>{
    const t = document.querySelector('[data-wander-timer]');
    if(!t || currentTab !== 'shop'){ clearInterval(wireWanderingMerchantShop._t); return; }
    t.textContent = 'leaves in ' + fmtCountdown(msToLocalMidnight());
  }, 30000);
}
function earlyBrambleHp(own, enemyTotal){ return Math.max(Number(own) || 0, (Number(enemyTotal) || 0) + EARLY_BRAMBLE_LEAD); }
function wetMap(mid){ const b = MAP_BIOME_OF[mid] || (()=>{ const m = CONQUEST_MAPS.find(x=> x.id === mid); return m && m.parent ? MAP_BIOME_OF[m.parent] : null; })(); return b === 'beach' || b === 'water' || b === 'reef'; }
function simulateSkirmishVsMyDeck(){ return ensureGroup("admin").then(()=> simulateSkirmishVsMyDeck.apply(this, arguments)); }
async function runSkirmishCurveCheck(mapId, draft){
  const map = CONQUEST_MAPS.find(m=> m.id===mapId); if(!map) return;
  const id = ++skirmishCurveRunId, list = map.nodes.filter(n=> n.deck && n.kind!=='tutorial').map(n=> n.key === draft.key ? draft : n);
  const btn = ()=> document.getElementById('seCurveRun');
  { const b = btn(); if(b) b.disabled = true; }
  try{
    await checkSkirmishCurve(mapId, list, {
      cancelled: ()=> id !== skirmishCurveRunId || !btn(),
      onStart: (i, N)=>{ const b = btn(); if(b){ b.disabled = true; b.textContent = `Checking ${i + 1}/${N}…`; } },
      onFight: (i, r)=>{ const k = mapId + ':' + r.key;
        if(r.mark === '!') delete skirmishCurveCache[k]; else if(r.v != null) skirmishCurveCache[k] = r.v;
        if(r.mark || r.partial) skirmishCurveNote[k] = {mark: r.mark, why: r.why}; else delete skirmishCurveNote[k];
        const ch = document.querySelector(`.se-curve .se-curve-chip[data-curve-key="${(window.CSS && CSS.escape) ? CSS.escape(r.key) : r.key}"]`);
        if(ch) ch.outerHTML = skirmishCurveChipHTML(mapId, list[i], draft.key); } });
  } finally {
    if(id === skirmishCurveRunId){ const b = btn(); if(b){ b.disabled = false; b.textContent = 'Check the whole map'; } if(b && window.__seRerender) window.__seRerender(); }
  }
}
function artReviewOf(d){ const r = d && d.artReview; return r && r.status === 'rejected' && (!r.art || r.art === artSig(d.art)) ? r : null; }
function edOpenCardEditor(){ return ensureGroup("admin").then(()=> edOpenCardEditor.apply(this, arguments)); }
function nodeEnemyLevelOverride(node){
  const v = node && node.enemyLevel; if(v === '' || v == null || !isFinite(Number(v))) return null;
  return Math.max(0, Math.min((node && node.levelCap) || 20, Math.round(Number(v) * 100) / 100));
}
function openDeckBuilderPopup(){ return ensureGroup("admin").then(()=> openDeckBuilderPopup.apply(this, arguments)); }
function mapPoolIds(mapId){ return [...new Set(mapPoolTiers(mapId).flatMap(t=> t.ids))]; }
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
function saveResumeSnapshot(){
  const m = matchState;
  if(!m || !RESUMABLE_MODES.has(m.mode) || m.resolving) return;
  if(m.mode === 'coop') return gdSaveRun(m);
  if(m.over || m.resultDecided){ clearResumeSnapshot(); return; }
  matchUidOf(m);
  try{ const snap = {savedAt: Date.now(), log: (m.log||[]).slice(-60), coin: m.engine && m.engine.coinHolder ? m.engine.coinHolder() : undefined  }; RESUME_FIELDS.forEach(k=>{ if(m[k]!==undefined) snap[k] = m[k]; });
    const ov = (typeof matchDefsOverlay !== 'undefined' && matchDefsOverlay) || {}, js = JSON.stringify(snap); snap.defsOverlay = {};
    Object.keys(ov).forEach(k=>{ if(js.includes('"' + k + '"')) snap.defsOverlay[k] = /^data:/.test(ov[k].art || '') ? Object.assign({}, ov[k], {art: null}) : ov[k]; });
    if(m.finishing) snap.speedMult = m._finishSpeed;
    localStorage.setItem(RESUME_KEY, JSON.stringify(snap)); }catch(e){}
}
function endlessDungeon(cfg){
  const n = cfg.floors || 50, nodes = [], fk = f=> `${cfg.keyNo != null ? cfg.keyNo : cfg.mapNumber}-${cfg.code}-${f}`;
  for(let f = 1; f <= n; f++){
    const th = cfg.themeOf ? cfg.themeOf(f) : null;
    const boss = f % 10 === 0, deck = th ? Object.assign({}, (boss && th.bossDeck) || th.deck) : Object.assign({}, cfg.deck, boss ? cfg.bossAdds : {});
    const thRules = th ? ((boss && th.bossRules) || th.rules) : null;
    nodes.push({key:fk(f), kind: boss ? 'miniboss' : 'skirmish', name: boss ? `${cfg.bossName}, floor ${f}` : `${th ? th.name : cfg.name}, floor ${f}`,
      icon: boss ? cfg.bossIcon : (th ? th.icon : cfg.icon), deck, hqHp: Math.round((cfg.baseHq||40) + f*3 + (boss ? 20 : 0)), floor: f, code: `${cfg.mapNumber}-${cfg.code}-${f}`,
      ...(th ? {theme: th.key} : {}), ...(thRules ? {rules: Object.assign({}, thRules)} : {}), dungeonId: cfg.id,
      flavor: boss ? cfg.bossFlavor : cfg.flavor, requires: f === 1 ? [] : [fk(f-1)],
      rewards:{first:{gold: 15 + f*3 + (boss ? 40 : 0), dust: 4 + f + (boss ? 20 : 0)}},
      fixedPos: cfg.axis === 'x' ? {x: +(4 + (f - 1) * (94 / (n - 1))).toFixed(2), y: [50, 34, 50, 66][f % 4]}
        : {x: [50, 66, 50, 34][f % 4], y: +(98 - (f - 1) * (96 / (n - 1))).toFixed(2)}});
  }
  return {id: cfg.id, sub: true, parent: cfg.parent, endless: true, axis: cfg.axis === 'x' ? 'x' : 'y', entry: cfg.entry, name: cfg.name, icon: cfg.icon, blurb: cfg.blurb, sequential: true, nodes,
    preview: !!cfg.preview, ...(cfg.mapField ? {mapField: cfg.mapField} : {})};
}
function isLumberSource(d){ const e = (d && d.effects) || {}; if(e.onSpawnGold || e.onReadyGold || e.bounty || e.stockpile) return true;
  if((e.delivery || e.deliveryEvery) && (!e.deliveryRes || /^lumber/i.test(String(e.deliveryRes)))) return true;
  return (e.triggers || []).some(t=> t && (t.do === 'gainGold' || t.do === 'gainLumber' || (t.do === 'gain' && (!t.resource || t.resource === 'lumber')))); }
function towerTargetBR(f){ return TOWER_BR_START + TOWER_BR_STEP * (f - 1); }
function seededUnit(key){ return hashStr(String(key)) / 4294967296; }
function towerDeckBR(deck, levels, defs){
  defs = defs || CARD_DEFS_BASELINE; const n = Object.values(deck).reduce((a, b)=> a + b, 0) || 1;
  let t = 0; Object.entries(deck).forEach(([id, k])=>{ const d = defs[id]; if(d) t += k * ratingWeightOf(d) * ratingLevelFactor(levels[id], TOWER_LEVEL_CAP); });
  return Math.round(t * DECK_SIZE / n);
}
function applyAmbushNode(){
  const st = ambushState(), map = ambushMap(); if(!st.triggered || !map || map.nodes.some(n=> n.key === 'ambush')) return;
  const foe = st.foe || ambushFoe(), hb = foe === 'hummingbirds';
  const fixed = AMBUSH_DECKS[hb ? 'hummingbirds' : 'otters'];
  map.nodes.push(Object.assign({key:'ambush', kind:'elite', name: hb ? 'Sunfeather Ambush' : 'Rivergate Ambush', icon: hb ? '🐦' : '🦦', deck: fixed ? Object.assign({}, fixed) : (st.deck || ambushDeck(foe)), hqHp:24,
    flavor: hb ? 'A Sunfeather war-band drops out of the canopy, blades already drawn.' : 'A Rivergate shield-line rises out of the shallows, right across your path.',
    rewardTokens:['factionGrowth'], rewards:{first:{gold:160, dust:195}}  , requires: [], floating: true, ambush:true, optional: true, fixedPos: st.pos || null, faction: foe}, AMBUSH_HARD[hb ? 'hummingbirds' : 'otters'] || {}));
}
function ambushLocksNode(map, node){ return false; }
function secretDesignedLinks(mapId, key){
  const s = secretEntryOf(mapId, key); if(!s) return [];
  if(s.type === 'jumper') return [s.e.after];
  return (Array.isArray(s.e.requires) ? s.e.requires : (s.e.near ? [s.e.near] : [])).slice();
}
function secretCurrentLinks(mapId, key){ const p = cleanSecretPatch(((nodeEdits[mapId]||{}).patches||{})[key]); return Array.isArray(p.requires) ? p.requires.slice() : secretDesignedLinks(mapId, key); }
function jumperState(){ try{ const s = JSON.parse(localStorage.getItem(JUMPER_KEY) || '{}') || {}; s.arrived = s.arrived || {}; return s; }catch(e){ return {arrived:{}}; } }
function mfxGeo(canvas){
  const layout = document.getElementById('conquestLayout'); if(!layout || !canvas || !canvas.isConnected) return null;
  const L = layout.getBoundingClientRect(), C = canvas.getBoundingClientRect(); if(!(L.width > 0) || !(C.width > 0)) return null;
  const s = Math.max(L.width / 256, L.height / 144), dw = 256 * s, dh = 144 * s, ox = L.left + (L.width - dw) / 2, oy = L.top + (L.height - dh) / 2;
  return {L, C, s, dw, dh, ax: ox - C.left, ay: oy - C.top, lx: L.left - C.left, ly: L.top - C.top,
    key: [L.left, L.top, L.width, L.height, C.left, C.top, C.width, C.height].map(v=> Math.round(v)).join(',')};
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
function proLinkFor(key){ try{ return location.origin + location.pathname + '#pro=' + encodeURIComponent(key); }catch(e){ return '#pro=' + key; } }
function proFightsAdminHTML(){ return ensureGroup("admin").then(()=> proFightsAdminHTML.apply(this, arguments)); }
function worldRevealed(){
  if(!loadTutorial2Done() && !(typeof conquestLayoutEdit !== 'undefined' && conquestLayoutEdit)) return false;
  if(adminModeEnabled) return true;
  try{ if(localStorage.getItem('bramblewood_world_open_v1') === '1') return true; }catch(e){}
  try{ const p = loadConquestProgress(); if(conquestMapCleared('m1')) return true;
    return p.completed.some(id=> !['m1','mq','mf','mtut'].includes(String(id).split(':')[0])); }catch(e){ return true; }
}
function mapRoadGeom(map, positions, j, i){
  const A = positions[j], B = positions[i], dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1;
  const blocked = positions.some((P, k)=>{ if(k===i || k===j || (map.nodes[k] && map.nodes[k].ambush)) return false; const t = ((P.x-A.x)*dx + (P.y-A.y)*dy) / (L*L); if(t < 0.08 || t > 0.92) return false; return Math.abs((P.x-A.x)*dy - (P.y-A.y)*dx) / L < 4.5; });
  if(!blocked) return {blocked: false, cx: (A.x+B.x)/2, cy: (A.y+B.y)/2};
  const nx = -dy / L, ny = dx / L, bow = Math.min(18, 6 + L*0.18);
  return {blocked: true, cx: (A.x+B.x)/2 + nx*bow*(ny > 0 ? -1 : 1), cy: (A.y+B.y)/2 + ny*bow*(ny > 0 ? -1 : 1)};
}
function ambushRoadSpot(map, positions){
  try{
    const ai = map.nodes.findIndex(n=> n.ambush); if(ai < 0) return null;
    const ti = map.nodes.findIndex(n=> !n.ambush && skirmishCode(map.id, n.key) === AMBUSH_AT); if(ti < 0) return null;
    const j = (map.nodes[ti].requires || []).map(k=> map.nodes.findIndex(n=> n.key === k)).find(x=> x >= 0 && !map.nodes[x].ambush); if(j === undefined) return null;
    const A = positions[j], B = positions[ti], g = mapRoadGeom(map, positions, j, ti); if(!A || !B) return null;
    return {index: ai, x: g.blocked ? 0.25*A.x + 0.5*g.cx + 0.25*B.x : g.cx, y: g.blocked ? 0.25*A.y + 0.5*g.cy + 0.25*B.y : g.cy};
  }catch(e){ return null; }
}
function mapNodePositions(map){
  const pos = ambushOnRoad(map, mapNodePositionsRaw(map));
  if(map.endless || (typeof conquestLayoutEdit !== 'undefined' && conquestLayoutEdit)) return pos;
  return pos.map(p=> p && isFinite(p.x) && isFinite(p.y) ? Object.assign({}, p, {x: Math.min(96, Math.max(4, p.x)), y: Math.min(95, Math.max(5, p.y))}) : p);
}
function mapNodePositionsRaw(map){
  const sec = map.nodes.some(n=> n.secret || n.jumper || n.ambush);
  const auto = sec ? (()=>{ const pp = autoMapNodePositions(Object.assign({}, map, {nodes: map.nodes.filter(n=> !n.secret && !n.jumper && !n.ambush)})); let k = 0; return map.nodes.map(n=> (n.secret || n.jumper || n.ambush) ? (n.fixedPos || {x:50, y:50}) : pp[k++]); })() : autoMapNodePositions(map);
  const base = auto.map((p, i)=> (map.nodes[i] && map.nodes[i].fixedPos) ? map.nodes[i].fixedPos : p);
  const ov = mapLayoutOf(map.id);
  if(!ov) return tutSideCentred(map, base);
  const opening = map.id === 'm1' && !loadTutorial2Done();
  return tutSideCentred(map, map.nodes.map((n,i)=> (!n.ambush && !(opening && n.kind==='tutorial') && ov[n.key] && isFinite(ov[n.key].x) && isFinite(ov[n.key].y)) ? {x:+ov[n.key].x, y:+ov[n.key].y} : base[i]));
}
function currentSeason(){
  try{ const q = new URLSearchParams(location.search).get('season'); if(['spring','summer','autumn','winter'].includes(q)) return q; }catch(e){}
  const mo = new Date().getMonth(); return mo <= 1 || mo === 11 ? 'winter' : mo <= 4 ? 'spring' : mo <= 7 ? 'summer' : 'autumn';
}
function ensureTutorialMarkersComplete(progress){
  if(!loadTutorialDone()) return progress;
  let changed = false;
  CONQUEST_MAPS.forEach(mp=> mp.nodes.filter(n=> n.kind==='tutorial' && (n.stage === 2 ? loadTutorial2Done() : true)).forEach(n=>{
    const id = conquestNodeId(mp.id, n.key);
    if(!progress.completed.includes(id)){ progress.completed.push(id); changed = true; }
  }));
  if(changed) saveConquestProgress(progress);
  return progress;
}
function dungeonDayIndex(t){ const d = new Date(t || Date.now()); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); }
function premiumFromProfile(row){ if(!row || typeof row !== 'object') return false; if(row.premium === true) return true; const v = Number(row.lifetime_spend_usd); return isFinite(v) && v > PREMIUM_SPEND_USD; }
async function refreshPremiumFlag(){
  try{ cloudPremium = false; if(typeof sbClient === 'undefined' || !sbClient || !cloudUserId) return; const { data, error } = await (typeof cloudOwnProfile === 'function' ? cloudOwnProfile() : sbClient.from('profiles').select('*').eq('id', cloudUserId).maybeSingle()); if(!error) cloudPremium = premiumFromProfile(data); }catch(e){}
}
function gdPlayerOpen(id){ try{ if(!CoopM) return false; if(!id) return gdOpenTypes().length > 0; const d = CoopM.DUNGEONS[id]; if(!d) return false;
  if(dungeonsAdminView()) return true; if(d.preview || !tutorialFullyDone()) return false; return mapsPassed() >= (id === 'hollow' ? GD_OPEN_AFTER_MAP : d.mapNumber == null ? Infinity : d.mapNumber); }catch(e){ return false; } }
function gdOpenTypes(){ return CoopM ? Object.keys(CoopM.DUNGEONS).filter(id=> gdPlayerOpen(id)) : []; }
function freeRetry(mapOrId, node){ const id = conquestNodeId(mapOrId && mapOrId.id || mapOrId, node.key); return freeRetryLost().includes(id) && mapsPassed() < 1 && !loadConquestProgress().completed.includes(id); }
function tierNum(n){ return n > 40 ? 3 : n >= 21 ? 2 : 1; }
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
function placeConquestHud(){
  const wrap = document.getElementById('appWrap'), view = document.getElementById('view-play'), layout = document.getElementById('conquestLayout');
  if(!wrap || !view || !layout) return;
  wrap.classList.add('cq-hud');
  const snap = (!matchState && loadTutorialDone()) ? loadResumeSnapshot() : null, main = document.getElementById('conquestMain');
  if(main && !main.querySelector('.cq-rejoin') && snap){
    const name = (snap.conquestNode && snap.conquestNode.name) || RESUME_MODE_LABEL[snap.mode] || 'your fight';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'cq-rejoin'; b.innerHTML = `<span>▶</span> Continue <b>${escapeHtml(name)}</b> <small>round ${snap.round||1}</small>`;
    b.onclick = ()=>{ if(!resumeAbandonedMatchNow()) b.remove(); };
    main.appendChild(b);
  }
  const tabs = view.querySelector('.play-subtabs-row .play-subtabs');
  wrap.classList.toggle('cq-no-tabs', !tabs || tabs.hidden);
  syncSubtabsFade(tabs);
  requestAnimationFrame(()=>{ const pane = document.getElementById('conquestMain') || layout; const t = pane.getBoundingClientRect().top - view.getBoundingClientRect().top; view.style.setProperty('--cq-top', Math.max(0, Math.round(t)) + 'px'); });
}
function dockKicker(map, node){ const stops = map.nodes.filter(n=> n.kind !== 'tutorial' && !(n.chance > 0) && !n.secret && !n.ambush), i = stops.indexOf(node); return i < 0 ? '' : TX('ui.uiux1d2-fightn', {n: i + 1, m: stops.length}); }
function mapDockMount(map, body, mainEl, trailOn, fogShown, visibleFlags){
  const lay = mainEl.parentElement; if(!lay) return; lay.querySelectorAll(':scope > .map-dock').forEach(d=> d.remove());
  if(!trailOn || matchState) return; const node = mapDockNode(map, visibleFlags, fogShown); if(!node) return;
  const key = node.key; lay.insertAdjacentHTML('beforeend', `<div class="map-dock" id="mapDock">${fightSheetHTML(map, node, {id: 'mapDockFight', one: true, kicker: dockKicker(map, node)})}<button type="button" class="btn ghost map-dock-details" id="mapDockDetails">${escapeHtml(_t('Details'))}</button></div>`);
  const fb = lay.querySelector('#mapDockFight'); if(fb) fb.addEventListener('click', ()=> startConquestMatch(map.id, key, {stage: true}));
  const db = lay.querySelector('#mapDockDetails'); if(db) db.addEventListener('click', ()=>{ conquestDetailsKey = key; conquestSelectedNodeKey = key; renderConquestSubTab(body); });
  storyBossPrefetch(map.id, node);
  mainEl.style.setProperty('--dock-h', lay.querySelector('#mapDock').offsetHeight + 'px');
  nav3Coins();
}
function liveRaidDefs(){ return allRaidDefs().filter(d=> d.live!==false); }
function net1RaidSince(cur, inst, now){
  if(!cur || cur.inst !== inst || !cur.full || !(now - cur.full < NET1_RAID_FULL_MS) || !(cur.maxAt > 0) || !Array.isArray(cur.rows)) return '';
  return new Date(Math.floor((cur.maxAt - NET1_RAID_OVERLAP_MS) / 60e3) * 60e3).toISOString();
}
async function checkRaidFalls(){
  try{ if(typeof sbClient === 'undefined' || !sbClient || LiveData.available === false) return;
    const live = liveRaidDefs(); if(!live.length) return; const hardest = live[live.length - 1];
    const flags = loadDialogueFlags();
    for(const def of live){ const cycle = RaidM.cycleOf(Date.now()), inst = myRaidInstance(def, cycle);
      await liveRefreshRaidParts(def.id, cycle);
      const st = currentRaidStateFor(def); if(!st.defeated) continue;
      const key = 'raidFall:' + def.id + ':' + cycle + (st.gen ? ':g' + st.gen : '') + (inst > 1 ? ':i' + inst : ''); if(flags[key]) continue;
      setDialogueFlag(key, true);
      const rows = ((liveRaidParts[def.id + ':' + cycle] || {}).rows || []).slice().sort((a, b)=> (b.at||0) - (a.at||0)), last = rows[0];
      const fresh = last && Date.now() - (last.at||0) < 10*60*1000;
      showToast(TX('toast.has-fallen', {name: def.name, v2: last && last.name ? ` The last blow: ${last.name}.` : ''}), 'ok');
      if(fresh && def === hardest){ grantCurrency('dust', econPay('raids', 'dust', 5)); grantCurrency('gold', econPay('raids', 'gold', 4));   setTimeout(()=> showToast(TX('toast.for-being-there-when-it-fell'), 'ok'), 2600); }
    } }catch(e){}
}
function net1WorldCheck(){
  if(typeof document !== 'undefined' && document.hidden && Date.now() - net1WorldCheckAt < 9*60*1000) return;
  net1WorldCheckAt = Date.now(); checkRaidFalls(); checkWorldEvents();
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
function loadTutorialDone(){ try{ return localStorage.getItem('bramblewood_arena_tutorial_done')==='1'; }catch(e){ return false; } }
function saveFactionChoice(pick){ try{ localStorage.setItem('bramblewood_arena_faction', pick); }catch(e){} }
function loadTutorial2Done(){ try{ return localStorage.getItem(TUTORIAL2_KEY) === '1'; }catch(e){ return false; } }
function healTutorial2Flag(){
  try{ if(loadTutorial2Done() && loadTutorialDone()) return false;
    const done = (loadConquestProgress().completed || []).map(String);
    const t2 = loadTutorial2Done() || done.includes('mtut:tutorial2') || done.some(id=> !/^mtut:/.test(id));
    if(!t2 || !(loadTutorialDone() || done.includes('mtut:tutorial') || loadTutorial2Done() || done.includes('mtut:tutorial2'))) return false;
    if(!loadTutorialDone()) saveTutorialDone();
    if(!loadTutorial2Done()) saveTutorial2Done();
    return true;
  }catch(e){}
  return false;
}
function loadTutorialStage(){
  try{ const n = parseInt(localStorage.getItem('bramblewood_arena_tutorial_stage')||'1', 10); if(n>=1 && n<=TUTORIAL_STAGE_COUNT) return n; }catch(e){}
  return 1;
}
function pl1FactionStartCards(key){
  const defs = getCardDefs(), pool = pl1FactionPool(key), f = FACTION_SHOWCASE[key] || {cards:[]};
  const commons = pool.filter(id=> (defs[id].rarity||'common') === 'common').sort();
  const starters = pool.filter(id=> defs[id].rarity === 'starter').sort();
  const out = commons.slice(0, 3);
  [...starters, ...f.cards].forEach(id=>{ if(out.length < 3 && defs[id] && !out.includes(id)) out.push(id); });
  return out;
}
function saveTutorialRivalHpFields(){ return ensureGroup("admin").then(()=> saveTutorialRivalHpFields.apply(this, arguments)); }
function tutorialDealHighlight(deck, hlId, hand){
  if(!hlId || !Array.isArray(deck) || !deck.length) return false;
  const defs = getCardDefs(), is = id=> id === hlId || !!(defs[id] && defs[id].derivedFrom === hlId);
  const lo = Math.max(0, deck.length - hand);
  for(let i = lo; i < deck.length; i++) if(is(deck[i])) return true;
  for(let j = lo - 1; j >= 0; j--) if(is(deck[j])){ const t = deck[lo]; deck[lo] = deck[j]; deck[j] = t; return true; }
  return false;
}
function expeditionCtx(){ const defs = referenceBaseDefs(), m = expeditionCtx.memo; if(m && m.defs === defs) return m; return (expeditionCtx.memo = {defs, road: BramblewoodRogue.roadFrom(mainConquestMaps(), mapPoolIds), lv10: id=>{ const b = defs[id]; return b ? statsBeyondLevel(b, Math.max(cardBaseLevel(b), EXP_LEVEL)) : null; }}); }
function eng35Expand(e){ const L = eng35Lib(); return L && e ? L.expand(e) : e; }
function rw3NodeIds(mapId, nodeKey){ if(!rw3Keys().length) return []; const defs = getCardDefs(), at = mapId + ':' + nodeKey; return rw3AllIds().filter(id=> defs[id] && !isEasterEgg(defs[id]) && rw3NodeOf(id) === at); }
function ui38Css(){
  if(document.getElementById('ui38Css')) return;
  const st = document.createElement('style'); st.id = 'ui38Css';
  st.textContent = '.ui37-src.is-fit{background:#cfe3c8; color:#1d3a17;} .ui37-src.is-concept{background:#2f7f86; color:#fff;}'
    + ' .ui38-min{font-weight:600; opacity:.7; font-size:.8em;} .ui38-cchip .cc-disc{background:repeating-linear-gradient(45deg, rgba(255,255,255,.08) 0 4px, transparent 4px 8px), #3a2e1e; outline:1.5px dashed rgba(255,243,220,.55); outline-offset:-4px;}'
    + ' .ui38-cchip .cc-disc::before{content:"" !important;} .ui37-tile.is-concept{border-style:dashed;}'
    + ' .pk1-mc-modal .ui39-list{margin:0; padding:0; border:0; background:none;}'
    + ' .pk1-mc-overlay .ui39-list .ui37-row{display:flex; flex-wrap:wrap; gap:12px 10px; align-items:flex-start;}'
    + ' .ui37-tile.ui39-tile{display:flex; flex-direction:column; align-items:center; flex-wrap:nowrap; gap:4px; padding:5px 5px 6px; border-radius:12px; width:calc(var(--card-full-w) + 12px); max-width:100%; box-sizing:border-box;}'
    + ' .ui39-tile > .rv1-tile, .ui39-tile > .ui39-ctile{width:var(--card-full-w); max-width:100%;} .ui39-ctile{display:flex; flex-direction:column;} .ui39-ctile .ui39-cc{width:100% !important; height:auto !important; margin:0; border-radius:8px; cursor:help;} .ui39-tile .ui37-pills{justify-content:center;} .ui39-tile .ui37-yn{align-self:center;}'
    + ' .ui39-tile.is-no > .rv1-tile{opacity:.6;} .ui37-tile.ui39-tile.is-no{opacity:1;}'
    + ' .ui39-tile.ui43-no > :first-child{filter:grayscale(1); opacity:.45; transition:filter .15s, opacity .15s;} .ui39-tile.ui43-no:hover > :first-child{opacity:.7;}'
    + ' .ui39-cc{display:flex !important; flex-direction:column; gap:3px; padding:6px 6px 7px; box-sizing:border-box; text-align:left; color:#f6ead2; overflow:hidden; font:600 10px/1.25 system-ui,sans-serif;'
    + ' background:repeating-linear-gradient(45deg, rgba(255,255,255,.05) 0 6px, transparent 6px 12px), #3a2e1e; border:2px dashed rgba(255,243,220,.5); aspect-ratio:auto !important; min-height:calc(var(--card-full-w) * 1.25);}'
    + ' .ui39-cc.rar-uncommon{border-color:#6fbf73;} .ui39-cc.rar-rare{border-color:#5aa0e6;}'
    + ' .ui39-cc-name{font:800 11.5px/1.15 \'Baloo 2\',system-ui,sans-serif; color:#ffe7b0;} .ui39-cc-art{display:flex; align-items:center; justify-content:center; min-height:30px; border-radius:6px; background:rgba(0,0,0,.25); font-size:9px; opacity:.75;}'
    + ' .ui39-cc-line{white-space:nowrap; overflow:hidden; text-overflow:ellipsis;} .ui39-cc-rar{font-weight:800; white-space:normal;} .ui39-cc-animal{text-transform:capitalize;} .ui39-cc-role{opacity:.9; display:-webkit-box; -webkit-line-clamp:5; -webkit-box-orient:vertical; overflow:hidden;}'
    + ' .ui44-after{display:inline-flex; align-items:center; gap:6px; flex-wrap:wrap; max-width:100%; font-weight:700;} .ui44-after select{max-width:100%; min-width:0; font:inherit; padding:3px 6px; border-radius:8px; background:var(--surface-2, #fff8e8); color:inherit; border:1px solid rgba(120,90,50,.45);} .ui44-sel{display:flex; flex-direction:column; gap:2px; max-width:100%; min-width:0;} .ui44-note{margin:0; font-size:.85em;}'
    + ' @media (max-width:560px){ .pk1-mc-modal .rv2-tip{max-width:min(240px, 62vw);} .pk1-mc-modal .rv1-bar .rv2-copy:nth-child(2) .rv2-tip, .pk1-mc-modal #rv3ExportTip{left:auto; right:0;} }';
  document.head.appendChild(st);
}
function sbFragileUse(){ return ensureGroup("admin").then(()=> sbFragileUse.apply(this, arguments)); }
function sbShieldH(){ return ensureGroup("admin").then(()=> sbShieldH.apply(this, arguments)); }
function sbEffectsOf(){ return ensureGroup("admin").then(()=> sbEffectsOf.apply(this, arguments)); }
function ui27PartTerm(){ return ensureGroup("admin").then(()=> ui27PartTerm.apply(this, arguments)); }
function ceSkillWarnHTML(){ return ensureGroup("admin").then(()=> ceSkillWarnHTML.apply(this, arguments)); }
function cePowerHTML(){ return ensureGroup("admin").then(()=> cePowerHTML.apply(this, arguments)); }
function ceBudgetRefresh(){ return ensureGroup("admin").then(()=> ceBudgetRefresh.apply(this, arguments)); }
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
function lookModeOk(m){ return !!m && !m.fxLib && !['tutorial', 'sandbox', 'replay'].includes(m.mode); }
function terrainObj(biome, tier){
  const b = TERRAIN_BIOMES[biome]; tier = Math.max(0, Math.min(3, tier|0)); if(!b || !tier) return null;
  const st = TERRAIN_TIER_STATS[tier];
  return {biome, tier, name: b.name, icon: b.icon, types: b.types.slice(), atk: st.atk, hp: st.hp, grant: tier >= 2 && b.grant ? Object.assign({}, b.grant) : null, sig: tier >= 2 ? b.sig : null};
}
function wireHudChrome(){
  wireSettingsButton('Hud');
  const d = document.getElementById('acceptDrawHudBtn'); if(d) d.onclick = acceptDrawOffer;
}
function matchCastleTileHTML(charDef, hp, maxHp, hqSide, sideLabel){
  const def = charDef || {id:'none-castle', name:'Bramble', icon:'🏰', rarity:'common', health:maxHp};
  const visualDef = {...def, icon: def.icon || '🏰', health: maxHp};
  return cardTileHTML(visualDef, {
    isCastle: true, size: 'compact',
    liveHp: hp,
    ownHealth: def.health != null ? def.health : maxHp, armorRow: armorRowHTML(castleArmorNow(hqSide), 0, 0, 0),
    sideLabel: sideLabel,
    extraClass: 'match-castle-tile' + (def.id === 'raid-castles' || def.raidMerged ? ' raid-castles' : '')
      + (castleFallenNow(hqSide, hp) ? ' castle-fallen' : ''),
    extraAttrs: `data-hq="${hqSide}"`,
  }).replace(/<\/div>\s*$/, `${eng27FortPipsHTML(hqSide)}${coin1TokenHTML(hqSide)}</div>`);
}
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
    const vw = document.documentElement.clientWidth || window.innerWidth;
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
function ui14PostBattleEditBtns(m){
  if(!m || !m.over || !m.winModalDismissed || !adminModeEnabled) return;
  const defs = getCardDefs();
  document.querySelectorAll('#battlefieldEl .board-card[data-uid]').forEach(bc=>{
    if(bc.querySelector(':scope > .ui14-edit')) return;
    const c = currentCardByUid(Number(bc.getAttribute('data-uid'))), id = c && c.defId; if(!id || !defs[id]) return;
    bc.insertAdjacentHTML('beforeend', `<button type="button" class="ui14-edit" data-ui14-edit="${escapeAttr(id)}" title="${escapeAttr(TX('ui.ed-edit-card-tip'))}" aria-label="${escapeAttr(TX('ui.ed-edit-card'))}">✏️</button>`);
  });
}
function hasAnyMeaningfulAction(m, me){
  const defs = getCardDefs();
  const anyPlayable = me.hand.some(hc=> defs[hc.defId] && canPlayWithOffer(m, me, hc));
  if(anyPlayable) return true;
  if(leaderSummonableNow(m, me)) return true;
  return me.hand.length>0 && !me.discardUsedThisTurn && pitchAllowedIn(m);
}
function clearAutoSkipTimer(){
  const m = matchState;
  if(m && m.autoSkipTimer){ clearTimeout(m.autoSkipTimer); m.autoSkipTimer = null; }
}
function maybeAutoSkip(){
  const m = matchState;
  if(!m || m.over || m.resolving || m.awaitingPass){ clearAutoSkipTimer(); return; }
  if(m.mode==='liveRanked' && m.active!==m.liveMySeat){ clearAutoSkipTimer(); return; }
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
function reserveRowsOf(m){ try{ return (m && m.engine && m.engine.reserveRows) || 0; }catch(e){ return 0; } }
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
function ffBtnLabel(mult){ const m = (!mult || mult <= 0) ? 1 : mult, n = m >= 3 ? 3 : m >= 1.5 ? 2 : 1;
  return `<span class="ff-arrows">${(m < 1 ? '▷' : '▶').repeat(n)}</span><span class="ff-n">${m}×</span>`; }
function ffBtnTitle(mult){
  return TX('ui.tip1-speed'); }
function entranceCardTweenDur(mult){
  mult = mult || 1;
  if(sharpBoard()) return Math.max(0.2, (380/mult)/1000);
  return Math.max(0.16, (420*1.5/mult)/1000);
}
function fightPaletteFromCss(bf){
  const cs = getComputedStyle(bf);
  const cols = (String(cs.backgroundImage).match(/rgba?\([^)]*\)|color\(srgb[^)]*\)/g) || []).concat([cs.backgroundColor]).map(_rgbOf)
    .filter(c=> c && c[3] > .5 && c[0] + c[1] + c[2] > 24);
  return cols.length ? [cols[0], cols[cols.length - 1]] : null;
}
function firstPidOf(m, round){ return ((round == null ? m.round : round) % 2 === 0) === !(m.rogue && m.rogue.first === 1) ? 1 : 2; }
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
function panCameraToShowUid(uid){
  if(battlefieldPanMaxX<=0.5) return;
  const el = boardCardEl(uid);
  const inner = document.getElementById('battlefieldInner');
  const battlefield = inner ? inner.closest('.battlefield') : null;
  if(!el || !battlefield) return;
  const camRect = battlefield.getBoundingClientRect();
  const elRect = el.getBoundingClientRect();
  const margin = 28;
  let targetPanX = battlefieldPanX;
  if(elRect.left < camRect.left+margin) targetPanX = battlefieldPanX + (camRect.left+margin - elRect.left);
  else if(elRect.right > camRect.right-margin) targetPanX = battlefieldPanX - (elRect.right - (camRect.right-margin));
  else return;
  targetPanX = Math.max(-battlefieldPanMaxX - battlefieldLeanX, Math.min(battlefieldPanMaxX - battlefieldLeanX, targetPanX));
  if(Math.abs(targetPanX-battlefieldPanX)<1) return;
  cancelBattlefieldRecenter();
  const trueBeforeTransform = inner.style.transform;
  battlefieldPanX = targetPanX;
  battlefieldCameraFollowedThisRound = true;
  applyBattlefieldTransform();
  const afterTransform = inner.style.transform;
  if(panCameraToShowUid._transitionActive){
    inner.style.transform = afterTransform;
  } else {
    inner.style.transition = 'none';
    inner.style.transform = trueBeforeTransform;
    void inner.offsetWidth;
    inner.style.transition = `transform ${layoutSec(.35).toFixed(3)}s ease-out`;
    inner.style.transform = afterTransform;
  }
  panCameraToShowUid._transitionActive = true;
  fitBattlefieldZoom._transitionActive = true;
  clearTimeout(panCameraToShowUid._clearT);
  panCameraToShowUid._clearT = setTimeout(()=>{
    if(inner) inner.style.transition = '';
    panCameraToShowUid._transitionActive = false;
    fitBattlefieldZoom._transitionActive = false;
  }, Math.round(layoutSec(.35) * 1000) + 30);
}
function mb2FitPhoneBoard(m, battlefield, inner, rowMine){
  const app = document.getElementById('appWrap');
  if(!app || !battlefield || !inner || !m || m.raidFull || !mb2IsPhone()) return null;
  const win = mb2SpanWindow(m), gap = 4, padX = 4;
  const handW = parseFloat(getComputedStyle(app).getPropertyValue('--match-card-w')) || 75;
  inner.style.transform = '';
  const availW = inner.clientWidth;
  const frameH = mb2FrameInnerHeight(battlefield);
  const cols = mb2ColumnsFor(m, win, n=> (availW - padX - (n - 1)*gap) / n);
  const rowExtra = 40, divider = 8;
  let wFromH = ((frameH - divider)/2 - rowExtra) * 0.8;
  if(m.coop){ const nRes = document.querySelectorAll('#battlefieldInner .reserve-row.coop-rows:not(.is-empty)').length; if(nRes) wFromH = ((frameH - divider - 2*rowExtra - 8*nRes) / (2 + nRes)) * 0.8; }
  const occ = mb2OccupiedSlots(m);
  let ulo = occ ? Math.min(0, occ[0]) : 0, uhi = occ ? Math.max(0, occ[1]) : 0;
  { const k = Math.max(-ulo, uhi); if(2*k + 1 - (uhi - ulo + 1) <= MB2_CENTRE_SLACK){ ulo = -k; uhi = k; } }
  ulo = Math.max(ulo, win.lo); uhi = Math.min(uhi, win.hi);
  const nU = Math.max(1, uhi - ulo + 1), nF = bfCapped(m) ? Math.min(nU, bfFramedCols(nU + 2)) : nU, wU = (availW - padX - (nF - 1)*gap) / nF;
  let w = Math.max(24, Math.min(handW, Math.max(cols.wV, wU), wFromH)); w = Math.floor(w*2)/2;
  const all = cols.wN >= w - 0.5, winFits = cols.wV >= w - 0.5;
  app.style.setProperty('--mb2-bw', w + 'px'); app.style.setProperty('--mb2-gap', gap + 'px');
  return {win, cols: all ? cols.N : winFits ? cols.V : nF, units: all || winFits ? 0 : nU, mid: all ? 0 : winFits ? cols.mid : (ulo + uhi)/2, pitch: w + gap};
}
function mb2FlipReframe(inner, before, after){
  if(!inner || !before || !after || !(before.pitch > 0) || !(after.pitch > 0)) return;
  if(Math.abs(before.pitch - after.pitch) < 0.5 && Math.abs(before.x - after.x) < 1) return;
  try{ if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return; }catch(e){}
  const s = (before.scale * before.pitch) / after.pitch, dy = (before.top + before.cy) - after.top;
  const target = inner.style.transform;
  inner.style.transition = 'none';
  inner.style.transform = `translateX(${before.x.toFixed(1)}px) translateY(${dy.toFixed(1)}px) scale(${s.toFixed(4)})`;
  void inner.offsetWidth;
  inner.style.transition = `transform ${layoutSec(.3).toFixed(3)}s cubic-bezier(.3,.1,.2,1)`;
  inner.style.transform = target;
  fitBattlefieldZoom._transitionActive = true; panCameraToShowUid._transitionActive = true;
  clearTimeout(mb2FlipReframe._t);
  mb2FlipReframe._t = setTimeout(()=>{ inner.style.transition = ''; fitBattlefieldZoom._transitionActive = false; panCameraToShowUid._transitionActive = false; }, Math.round(layoutSec(.3) * 1000) + 40);
}
function ui2SetRowSpan(m, rowsList, rowEls){
  const n = ui2UnitSpan(rowsList); if(m) m._ui2Span = n;
  (rowEls || []).forEach(el=>{ if(!el) return; const all = el.children.length, f = bfCapped(m) ? bfFramedCols(all) : all, cap = f < all, on = all > n; if(on || cap) el.style.setProperty('--row-n', String(cap ? Math.min(n, bfFramedCols(n + 2)) : n));   else el.style.removeProperty('--row-n'); el.classList.toggle('ui2-span', on); el.classList.toggle('zoom-cap', cap); });
}
function rzActive(m){ return !!(m && !m.over && (m.raidFull || m.coop) && matchState === m && document.getElementById('battlefieldInner') && document.getElementById('battlefieldEl')); }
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
function isDevilryDef(d){ return !!(d && (d.darkSummon || (Array.isArray(d.archetypes) && (d.archetypes.includes('Imp') || d.archetypes.includes('Devil'))))); }
function syncUnitLightPools(){
  const bf = document.getElementById('battlefieldEl'); if(!bf) return;
  try{ markLitFoes(bf); }catch(e){}
  try{ clipLightsToBoard(bf); }catch(e){}
  if(!bf.classList.contains('bf-lantern')){ bf.style.removeProperty('--unit-lights'); return; }
  const r = bf.getBoundingClientRect(); if(!r.width) return;
  const zoom = bf.offsetWidth ? r.width / bf.offsetWidth : 1;
  const pools = [...bf.querySelectorAll('.board-card .unit-light')].map(sp=>{ const card = sp.closest('.board-card'); const t = card && (card.querySelector('.card-tile') || card); if(!t) return '';
    const b = t.getBoundingClientRect(); if(!b.width) return '';
    const x = ((b.left + b.width/2) - r.left) / zoom, y = ((b.top + b.height/2) - r.top) / zoom, k = (sp.classList.contains('ul-leader') || sp.classList.contains('ul-foelit')) ? 'leader' : 'aura';
    const rad = Math.round((k === 'leader' ? 0.85 : 2.05) * b.width / zoom), core = k === 'leader' ? 0.62 : 0.36;
    return `radial-gradient(circle ${rad}px at ${x.toFixed(0)}px ${y.toFixed(0)}px, rgba(0,0,0,${core}) 0, rgba(0,0,0,${(core + 1) / 2}) 45%, #000 100%)`; }).filter(Boolean);
  if(pools.length) bf.style.setProperty('--unit-lights', pools.join(', ')); else bf.style.removeProperty('--unit-lights');
}
function bountyHoldingNow(){
  const m = matchState; if(!m || m.over || m.resolving) return false;
  return m.selectedUid!=null || !!(bwPressedCard && bwPressedCard.isConnected) || !!document.querySelector('#handStrip .card-tile.dragging, #leaderWidget.dragging, .hand-drag-ghost');
}
function eng19HandHeld(m, uid){ return !!(m && m.resolving && m._eng19HandHold && m._eng19HandHold.has(uid)); }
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
function holdArrivalDead(m, pre, events, all){
  fightSafe(()=> fix9ArrivalShown(m, pre, events), 'fix9ArrivalShown');
  if(!m || !Array.isArray(events) || !events.some(ev=> ev && ev.type==='death')) return;
  const playsIn = Array.isArray(all) ? all : events;
  const defs = getCardDefs(); m._arrivalHold = m._arrivalHold || new Map(); m._arrivalCollapse = m._arrivalCollapse || new Map();
  events.forEach(ev=>{
    if(!ev) return;
    if(ev.type==='collapseIn' && ev.uid != null) m._arrivalCollapse.set(String(ev.uid), {pid: ev.side==='A' ? 1 : 2, fromSide: ev.fromSide});
    if(ev.type!=='death' || ev.uid == null) return;
    const u = String(ev.uid), was = pre && pre.get(u);
    if(was){ m._arrivalHold.set(u, Object.assign({}, was, {card: Object.assign({}, was.card, {hp: was.hp != null ? Math.max(1, was.hp) : Math.max(1, was.card.hp || 0)})})); return; }
    const pe = playsIn.find(x=> x && x.type==='play' && String(x.uid) === u); if(!pe) return;
    const d = defs[pe.defId] || defs[String(pe.defId).split('@')[0]] || {};
    m._arrivalHold.set(u, {pid: pe.side==='A' ? 1 : 2, lane: pe.boardSide || 'center', idx: Infinity, card: {uid: pe.uid, defId: pe.defId, slot: pe.slot, hp: Math.max(1, d.health||1), maxHp: d.health||1, atk: d.attack||0, baseAtk: d.attack||0, wait: d.wait||0}});
  });
}
function canPlayWithOffer(m, pl, hc){ return m.engine.canPlay(pl, hc.defId, hc.uid) || needsPrayerOffer(m, pl, hc); }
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
function battle1CanFinish(m){ return !!(m && !m.over && !m.coop && !m.testKit && !m.fxLib && !['liveRanked', 'pc', 'sandbox', 'tutorial'].includes(m.mode) && !(m.leaderDefId && m.leaderUid == null && !m.caged)
  && [1, 2].every(p=> m.players[p] && !m.players[p].hand.length && !m.players[p].deck.length)); }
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
function ribbonShieldSync(side, shOverride){
  const m = matchState; if(!m) return;
  const rib = document.querySelector(`.battlefield .bf-hp[data-hpribbon="${side}"]`), track = rib && rib.querySelector('.bf-hp-track'); if(!track) return;
  const hq = m.players[side==='A' ? 1 : 2].hq;
  if(shOverride==null && m.resolving && m.displayHqShield && m.displayHqShield[side] != null) shOverride = m.displayHqShield[side];
  const sh = Math.max(0, shOverride!=null ? shOverride : (hq.shield || 0)), L = ribLayersOf(hq);
  m._ribSh = m._ribSh || {}; const st = m._ribSh[side] = m._ribSh[side] || {f:null, key:'', anim:null};
  let stack = track.querySelector(':scope > .bf-sh-stack');
  if(!L.length){ if(stack) stack.remove(); rib.classList.remove('has-shield'); st.f = null; st.key = ''; st.anim = null; return; }
  const key = L.join('+'), f = ribLayerFractions(L, sh);
  if(!stack || stack.children.length !== L.length){ if(stack) stack.remove(); const tmp = document.createElement('div'); tmp.innerHTML = ribShieldStackHTML(hq); stack = tmp.firstElementChild; track.appendChild(stack); }
  const els = [...stack.children];
  els.forEach((e, k)=>{ e.style.width = (f[k] * 100).toFixed(2) + '%'; });
  rib.classList.toggle('has-shield', sh > 0);
  const prev = st.key === key && st.f ? st.f : null, motion = !reducedMotion() && !!els[0].animate;
  if(prev && motion) f.forEach((v, k)=>{ if(v <= 0 && prev[k] > 0) ribShieldBreakVfx(rib, track, k, prev[k]); });
  if(prev) f.forEach((v, k)=>{ if(v < prev[k]) els[k].getAnimations().forEach(a=> a.cancel()); });
  if(motion){ els.forEach(e=>{ e.style.transition = 'none'; });
    if(prev) f.forEach((v, k)=>{ if(v < prev[k] - .001){ const e = els[k]; e.animate([{width: (prev[k] * 100).toFixed(2) + '%'}, {width: (v * 100).toFixed(2) + '%'}], {duration: ribEaseMs((st.sh || 0) - sh), easing: 'cubic-bezier(.22,.8,.3,1)'}); } }); }
  if(motion){
    const grown = []; f.forEach((v, k)=>{ const from = prev ? prev[k] : 0; if(v > from + .001) grown.push({k, from, to: v}); });
    if(grown.length){ const maxL = Math.max(...L); let at = 0;
      grown.forEach((g, i)=>{ g.dur = Math.round(Math.max(420, Math.min(1700, 420 + 1280 * (L[g.k] / maxL)))); g.delay = at; at += g.dur / 2; });
      st.anim = {t0: performance.now(), items: grown}; }
    if(st.anim){ const el0 = performance.now() - st.anim.t0, end = Math.max(...st.anim.items.map(g=> g.delay + g.dur));
      if(el0 >= end) st.anim = null;
      else st.anim.items.forEach(g=>{ const e = els[g.k]; if(!e || el0 >= g.delay + g.dur || e.getAnimations().length) return;
        e.animate([{width:(g.from * 100).toFixed(2) + '%'}, {width:(g.to * 100).toFixed(2) + '%'}], {duration: g.dur, delay: g.delay - el0, easing:'ease-in-out', fill:'backwards'}); }); }
  } else st.anim = null;
  st.f = f; st.key = key; st.sh = sh;
}
function isMagicDef(d){ return !!(d && ((d.effects && d.effects.magic) || d.dmgType === 'magic')); }
function pl2StatSnap(rows){
  const out = new Map();
  try{ rows.forEach(row=>{ if(!row) return; row.querySelectorAll('.board-card[data-uid]').forEach(el=>{ const a = el.querySelector('.stats .atk'), h = el.querySelector('.stats .hp');
    out.set(el.getAttribute('data-uid'), {atk: pl2StatNum(a), hp: pl2StatNum(h)}); }); }); }catch(e){}
  return out;
}
function maybeDeckShuffle(m){
  if(m && !fxAtLeast('med')){ m._deckShuffled = true; return; }
  if(!m || m._deckShuffled || m._shufflePending || (m.round||1) > 1) return;
  if(!m._shuffleArmed){ m._shuffleArmed = true; m._shufflePending = true; setTimeout(()=>{ m._shufflePending = false; if(m === matchState) maybeDeckShuffle(m); }, 90); return; }
  if(document.querySelector('.vs-opener, .vs-screen')){ m._shufflePending = true; setTimeout(()=>{ m._shufflePending = false; if(m === matchState) maybeDeckShuffle(m); }, 300); return; }
  m._deckShuffled = true;
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!hasGsap() || reduce) return;
  deckShuffleVfx(['deckWidgetTop', 'deckWidgetBottom'].map(id=> document.getElementById(id)), {quiet:true});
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
function deathVfx(uid){
  try{ window.snapGuardWake && window.snapGuardWake(); }catch(e){}
  const el = boardCardEl(uid);
  if(!el) return;
  try{ if(el.querySelector('.guard-plates')){ if(window.UnitFX && UnitFX.guardBreak && fxAtLeast('low') && !el.classList.contains('guard-down')  ){ UnitFX.guardBreak(el, {speed:(matchState && matchState.speedMult) || 1}); SoundKit.clang(); } else el.querySelector('.guard-plates').classList.add('is-broken'); } }catch(e){}
  try{ p3Farewell(el); }catch(e){}
  try{ vfx7Death(el); }catch(e){}
  { const fxd = {uid, style:deathStyleFor(uid), handled:false}; fxHook('deathLook', el, fxd); if(fxd.handled) return; }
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
function ui14FumesOn(m){
  if(!m || m.over) return false; if(m._ui14Fumes != null) return m._ui14Fumes;
  let on = false; try{ const cn = m.conquestNode, f = cn && findConquestNode(cn.mapId, cn.nodeId); on = !!(f && f.node && fightRules(cn.mapId, f.node).sulphurFumes); }catch(e){}
  m._ui14Fumes = on; return on;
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
  const f = m.engine.getField(); return f ? f.id : null;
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
  rows.forEach(r=>{ if(r.key === 'misty' && mistHidesMoon(m)){ r.text = MISTY_TEXT + ' ' + MISTY_MOON_TEXT; r.short = MISTY_SHORT + ', no moon'; } });
  rows.forEach(r=>{ if(r.selfish) boonRowWithCount(r, boonCountOfMatch(m)); });
  return rows;
}
function tideRiseTilt(){ return Math.round((Math.random()*2 - 1)*TIDE_RISE_TILT_MAX*10)/10; }
function tideSwellHTML(){ try{ return (window.FX && FX.B && FX.B.tideSwellHTML) ? FX.B.tideSwellHTML() : ''; }catch(e){ return ''; } }
function guidedStepsFor(m){ const st = Math.min(2, (m && m.tutorialStage) || 1); return GUIDED_STEPS.filter(g=> (g.stage||1) === st); }
function statusTipText(emo, k){ const s = STATUS_KEYWORDS.find(x=> x.k === k); return emo + ' ' + s.name + ': ' + s.text; }
function showCoachTip(tip, anchorEl){
  if(matchState && (matchState.mode === 'liveRanked' || matchState.liveReplaying)) return;
  if(matchState && matchState.over && !matchState.winModalDismissed && tip && !/^(leader|rank)/.test(tip.id||'')) return;
  hideCoachTip(); if(tip && tip.id === coachPendingId) coachPendingId = null;
  const b = document.createElement('div');
  b.className = 'coach-tip'+(tip.block?' is-blocking':''); b.setAttribute('role', tip.block ? 'dialog' : 'status');
  const btnLabel = tip.action || tip.fadeMs ? '' : (tip.block || tip.next ? 'Next ▶' : 'Got it');
  b.innerHTML = `<div class="coach-text">${keywordizeHTML(tip.html && !(GUIDED_STEPS.includes(tip) && tutorialCfg.steps && tutorialCfg.steps[tip.id]) ? tip.html : escapeHtml(GUIDED_STEPS.includes(tip) ? guidedStepText(tip) : tip.text))}</div>${btnLabel?`<button type="button" class="btn small primary coach-ok">${btnLabel}</button>`:''}`;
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
function defaultAvatar(){
  const f = loadFactionChoice();
  return {character: f==='hummingbirds' ? 'hummingbird' : (f==='otters' ? 'otter' : 'mouse'), color:'acorn', title:'newcomer'};
}
function cos2MapFights(n, kinds){
  const id = mapIdAt(n), p = loadConquestProgress();
  return CONQUEST_MAPS.filter(m=> m.id === id || m.parent === id).reduce((t, m)=> t + m.nodes.filter(x=> x.kind !== 'tutorial' && (!kinds || kinds.includes(baseKind(x.kind || 'skirmish'))) && p.completed.includes(conquestNodeId(m.id, x.key))).length, 0);
}
function cos2Ctx(){
  const cleared = {}, mc = n=> n < 0 ? false : (n in cleared ? cleared[n] : (cleared[n] = conquestMapCleared(mapIdAt(n))));
  return {mapCleared: mc, achievement: id=> myClaimedAchievements.has(id), achievementClaimed: id=> myClaimedAchievements.has(id),
    rankAtLeast: rankAtLeastName,
    bossBeaten: n=> cos2MapFights(n, ['boss', 'finalboss']) > 0, skirmishWins: n=> cos2MapFights(n, ['skirmish']), level: (()=>{ try{ return playerLevelInfo().level; }catch(e){ return 0; } })()};
}
function expProgPeek(){ if(typeof BramblewoodExProgress === 'undefined') return null; let raw = null; try{ raw = localStorage.getItem(BramblewoodExProgress.KEY); }catch(e){} return BramblewoodExProgress.parse(raw); }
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
function hqTileEl(side){ return document.querySelector(`[data-hq="${side}"]`); }
function reducedMotion(){ return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
function dnFloat(el, dmg, o){
  if(!el) return; o = o || {};
  const p = dmgFloatParts(dmg, o.type, !!o.crit, o.mods, !!o.blocked, o.glyph);
  const cls = ((o.cls != null && !(p.cls === 'blocked' || /\bcrit\b/.test(p.cls)) ? o.cls : p.cls) + (o.addCls ? ' ' + o.addCls : '')).trim();
  const onCard = !!(el.closest && el.closest('.board-card, .card-tile, .fx-float-host'));
  floatText(el, p.text, cls, {post: p.post, postKey: p.mod, fit: o.fit != null ? !!o.fit : onCard, noIcon: true, critEl: p.critEl, heavy: !cls && (dmg||0) >= 8, slam: o.slam});
  if(!o.silent) dnMarkSound(el, dnMarkSoundKey(o.mods, !!o.blocked, dmg));
}
function fix3WrapSproutPop(){ try{ const C = window.FX && FX.C; if(!C || !C.sproutPop || C._fix3Sprout) return !!(C && C._fix3Sprout); const o = C.sproutPop;
  C.sproutPop = function(el, opts){ const p = el && el.isConnected ? fix3StandIn(el) : null; return o.call(this, p || el, opts); }; C._fix3Sprout = true; return true; }catch(e){ return false; } }
function vis3CentrePips(root){
  try{ const put = (img, o)=>{ img.style.translate = o ? `${(-o[0] * 100).toFixed(1)}% ${(-o[1] * 100).toFixed(1)}%` : ''; };
    const apply = img=>{ const o = vis3PipOffset(img); if(o === undefined) return; if(o && o.wait){ o.wait.addEventListener('load', ()=> apply(img), {once: true}); return; } put(img, o); };
    const now = [];
    (root || document).querySelectorAll('.badges .abadge img').forEach(img=>{
      if(!img.complete){ img.addEventListener('load', ()=> apply(img), {once: true}); return; }
      const o = vis3PipOffset(img); if(o === undefined) return; if(o && o.wait){ o.wait.addEventListener('load', ()=> apply(img), {once: true}); return; } now.push([img, o]); });
    now.forEach(([img, o])=> put(img, o)); }catch(e){}
}
function eqSlotMarks(pid, sl, c){
  const m = matchState; if(!m || !m.engine || !m.engine.floorAt) return '';
  const defs = getCardDefs(), pl = m.players[pid]; let out = '';
  const f = m.engine.floorAt(pid, sl);
  if(f && !f.once && !(f.hidden && tiles1Hidden(f.by))) out += `<span class="eq-floor eq-floor-${f.kind}" title="${escapeAttr((EQ_FLOOR_TIP[f.kind] || EQ_FLOOR_TIP.rubble)(f))}">${EQ_FLOOR_ICON[f.kind] || '⚠️'}${f.rounds != null ? `<small>${f.rounds}</small>` : ''}</span>` + cd1TileHTML(f.kind);
  const lone = m.engine.loneEquipAt ? m.engine.loneEquipAt(pl, sl) : null;
  if(lone){ const d = defs[lone.defId] || {}, mx = eq2DurMax(lone.defId), du = lone.dur != null ? lone.dur : mx; out += `<span class="eq-lone" title="${escapeAttr(TX('ui.eq-lone-tip', {name: d.name || lone.defId}) + ' ' + TX('ui.eq2-dur', {n: du, max: mx}))}">${d.icon || '⚒️'}${eq2PipsHTML(du, mx)}</span>`; }
  if(c) out += eq2MarksHTML(pid, c);
  out += `<span class="eq-hz-drop" data-hzcell="${pid}:${sl}" aria-hidden="true"></span>`;
  return out;
}
function eqSyncHolding(){ if(eqHoldQueued) return; eqHoldQueued = true; requestAnimationFrame(()=>{ eqHoldQueued = false; document.body.classList.toggle('eq-hz-holding', eqHeldHazardUid() != null); }); }
function eq2SyncHolding(){ if(eq2HoldQueued) return; eq2HoldQueued = true; requestAnimationFrame(()=>{ eq2HoldQueued = false; const uid = eq2HeldParasiteUid(), on = uid != null;
  document.body.classList.toggle('eq2-para-holding', on);
  if(on){ const m = matchState, ok = new Set((m.engine.parasiteTargets(m.players, viewerHandPid(m)) || []).map(c=> String(c.uid)));
    document.querySelectorAll('.eq2-para-drop').forEach(x=> x.classList.toggle('is-ok', ok.has(String(x.getAttribute('data-parauid'))))); } }); }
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
function forgeLevelled(id){ return getCardLevel(id) > cardBaseLevel(forgeBaseDef(id)); }
function forgeReady(id){ const L = getCardLevel(id); if(PROMOTION_PAGE_LIVE && promotionTargets(id).length && L >= Math.max(1, Number((getCardDefs()[id]||{}).promoteAt)||3) && myCurrencies.gold >= PROMOTE_COST.gold && myCurrencies.dust >= PROMOTE_COST.dust) return true; if(L < 10 && L >= playerLevelCap(id)) return false;   return L < 10 ? canAffordLevelUp(L, id) : (limitBreakState(id).ok || (nextPrestigeTier(id) ? canAffordPrestige(id) : false)); }
function syncCommunityTabs(tab){
  if(tab !== 'friends') try{ npcSuggestRevealed = false; }catch(e){}
  let bar = document.getElementById('communityTabs');
  const on = COMMUNITY_TABS.some(([t])=> t === tab), open = COMMUNITY_TABS.filter(([t])=> tabOpen(t));
  if(true || !on || open.length < 2){ if(bar) bar.hidden = true; return; }
  const view = document.getElementById('view-' + tab); if(!view) return;
  if(!bar){ bar = document.createElement('div'); bar.id = 'communityTabs'; bar.className = 'community-tabs'; }
  if(bar.nextElementSibling !== view) view.parentNode.insertBefore(bar, view);
  bar.innerHTML = `<h2 class="community-title"><span aria-hidden="true">👥</span> Community</h2><div class="community-seg" role="tablist" aria-label="Community">${open.map(([t, ic, l])=> `<button type="button" class="cm-tab ${t===tab?'is-on':''}" role="tab" aria-selected="${t===tab}" data-commtab="${t}"><span aria-hidden="true">${ic}</span> ${l}</button>`).join('')}</div>`;
  bar.hidden = false;
  bar.querySelectorAll('[data-commtab]').forEach(b=> b.onclick = ()=> switchTab(b.dataset.commtab));
}
function homeNextFight(){
  try{
    const p = loadConquestProgress();
    for(const map of mainConquestMaps()){ if(!isMapUnlocked(map, p)) continue;
      const vis = map.nodes.map((n, k)=> ({n, k})).filter(x=> x.n.kind !== 'tutorial' && isNodeVisible(map, x.n, x.k, p));
      const at = vis.findIndex(x=> !p.completed.includes(conquestNodeId(map.id, x.n.key)));
      if(at >= 0){ const all = map.nodes.filter(n=> n.kind !== 'tutorial'), from = all.indexOf(vis[at].n);
        return {map, node: vis[at].n, stops: all.slice(from, from + 4).map(n=> vis.some(x=> x.n === n) ? n : {hidden: true}), done: at}; } }
  }catch(e){}
  return null;
}
function nav5MenuHTML(o){
  const nf = o.locked ? null : homeNextFight(), id = nf && (MAP_ART_ALIAS[nf.map.id] || nf.map.id);
  const sub = o.locked ? homeLockHTML() : o.rejoin ? `<span class="n5-sub">${escapeHtml(_t('Continue'))} ▶️</span><span>${escapeHtml(o.rejoin)}</span>`
    : nf ? `<span class="n5-sub">${escapeHtml(nf.map.name || '')}</span><span>${escapeHtml(nf.node.icon || '⚔️')} ${escapeHtml(nf.node.name || '')}</span>` : '';
  const explore = `<button type="button" class="n5-box n5-explore" id="homeExploreBtn"${id && MAP_ART_IDS.has(id) ? ` style="background-image:url('${escapeAttr(artUrl('maps/' + id))}')"` : ''}><span class="n5-h">${escapeHtml(TX('ui.nav5-explore'))}</span>${sub}</button>`;
  const art = artUrl('maps/msf'), shut = !expeditionOpen(), dest = ['codex', 'camp', 'shop', 'arena', 'dungeons'].map(k=> NAV3_TABS.find(t=> t.k === k)).map(t=> `<button type="button" class="n5-go${nav3Locked(t) ? ' is-locked" aria-disabled="true' : ''}" data-n5="${t.k}">${areaSpriteHTML('tiles/' + {codex: 'daily'  , camp: 'nest', shop: 'market', arena: 'arena', dungeons: 'dungeon'}[t.k], t.ico)}<b>${escapeHtml(t.label())}</b></button>`).join('');
  return `<div class="n5-menu">
    ${explore}
    <button type="button" class="n5-box n5-ascend${shut ? ' is-locked" aria-disabled="true' : ''}" id="homeAscendBtn" style="background-image:url('${escapeAttr(art)}')"><span class="n5-h">${escapeHtml(TX('ui.ex-title'))}</span><span>${shut ? '🔒' : escapeHtml(expMenuLine())}</span></button>
    <nav class="n5-dest" aria-label="${escapeAttr(TX('ui.nav4-main-menu'))}">${dest}</nav>
    <div class="n5-foot">${homeChipsHTML()}<button type="button" class="hv2-chip" id="homeMoreBtn"><span aria-hidden="true">⋯</span><b>${escapeHtml(TX('ui.uiux1a-more'))}</b></button></div>
  </div>`;
}
function homeSceneHTML(){
  return `<div class="home-scene" aria-hidden="true">
    <div class="hs-layer hs-back" data-depth="0.015"></div>
    ${HOME_OTTER_ART ? `<img class="hs-layer hs-otter" data-depth="0.05" src="${HOME_OTTER_ART}" alt="">` : ''}
    ${HOME_BIRD_ART ? `<img class="hs-layer hs-bird" data-depth="0.08" src="${HOME_BIRD_ART}" alt="">` : ''}
    <div class="hs-shade"></div><div class="hs-spot"></div>
  </div>`;
}
function renderWildpaths(){
  const root = document.getElementById('view-paths'); if(!root) return;
  const all = WILDPATH_TREES.flatMap(t=> t.nodes.map(n=> Object.assign({tree:t}, n)));
  const sel = all.find(n=> n.id === wildpathSel);
  root.innerHTML = `<div class="wp-page">
    <header class="wp-head">${wildpathsLogoSVG(64)}<div><h2>Wildpaths</h2><p>Passive skills for Conquest</p>${(()=>{ const wp = wildpathPoints(); return `<p class="wp-points" data-wptip="earn" tabindex="0" title="${escapeAttr(WILDPATH_EARN_TIP)}"><b>🐾 ${wp.total} Path point${wp.total===1?'':'s'}</b> · ${wp.fromMaps} from maps, ${wp.fromS} from boss S ranks</p>`; })()}</div>
      <span class="wp-points" data-wptip="earn" tabindex="0" title="${escapeAttr('Path points to spend. ' + WILDPATH_EARN_TIP)}">✦ ${wildpathAvailable()} Path point${wildpathAvailable()===1?'':'s'}</span></header>
    ${''  }
    <div class="wp-trees">${WILDPATH_TREES.map(t=> `<section class="wp-tree" aria-label="${escapeAttr(t.name)}"><h3><span>${t.icon}</span> ${escapeHtml(t.name)}</h3><p>${escapeHtml(t.blurb)}</p>${wildpathTreeSVG(t)}</section>`).join('')}</div>
    <div class="wp-detail" aria-live="polite">${sel ? `<b>${sel.icon} ${escapeHtml(sel.name)}</b>${sel.capstone ? ' <small>capstone</small>' : ''}${sel.ranks ? ` <small>${sel.ranks} ranks</small>` : ''}<span>${escapeHtml(sel.desc)}</span>${WILDPATH_LIVE.has(sel.id) ? '' : '<small class="wp-req">Preview: not in fights yet.</small>'}${sel.card && getCardDefs()[sel.card] ? `<div class="c18-sp-card" data-c18-card="${escapeAttr(sel.card)}">${cardTileHTML(getCardDefs()[sel.card], {editable:false, inPlay:true})}<small>${escapeHtml(TX('ui.c18-sp-only'))}</small></div>` : ''  }${(sel.req||[]).length ? `<small class="wp-req">Comes after: ${sel.req.map(r=> escapeHtml((all.find(n=> n.id===r)||{}).name || r)).join(' or ')}</small>` : `<small class="wp-req">Starting mark.</small>`}${(()=>{ const st = wildpathCanLearn(sel), c = wildpathCost(sel); return `<div class="wp-learn"><b>✦ ${c} a rank</b>${st === 'max' ? '<small>Learned.</small>' : `<button type="button" class="btn small primary" id="wpLearn" ${st === 'ok' ? '' : 'disabled'}>Learn</button><small>${st === 'locked' ? 'Learn the one before.' : st === 'points' ? `You have ✦ ${wildpathAvailable()}.` : ''}</small>`}</div>`; })()}` : '<span>Pick a mark to read it.</span>'}</div>
  </div>`;
  { const sb = null; if(sb) sb.onclick = ()=>{ const r = buyEnergyUpgrade(); if(r === 'ok'){ showToast(TX('toast.max-energy-is-now', {energyMax: energyMax()}), 'ok'); try{ SoundKit.unlockChime && SoundKit.unlockChime(); }catch(e){} try{ refreshEnergyHud(); }catch(e){} renderWildpaths(); } else if(r === 'cost') showToast(TX('toast.not-enough-maple-leaves-yet'), 'warn'); }; }
  { const lb = root.querySelector('#wpLearn'); if(lb) lb.onclick = ()=>{ const cardMark = !!(WILDPATH_TREES.flatMap(t=> t.nodes).find(x=> x.id === wildpathSel) || {}).card; if(wildpathLearn(wildpathSel)){ if(!cardMark)   showToast(WILDPATH_LIVE.has(wildpathSel) ? TX('toast.learned-works-from-your-next-fight') : TX('toast.learned-still-a-preview-not-in'), 'ok'); renderWildpaths(); } }; }
  root.querySelectorAll('[data-wp]').forEach(g=>{ const pick = ()=>{ wildpathSel = g.dataset.wp; renderWildpaths(); const ng = root.querySelector(`[data-wp="${wildpathSel}"]`); if(ng) ng.focus({preventScroll:true}); };
    g.addEventListener('click', pick); g.addEventListener('keydown', e=>{ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); pick(); } }); });
  if(!renderWildpaths.drawn){ renderWildpaths.drawn = true; root.classList.add('wp-draw'); setTimeout(()=> root.classList.remove('wp-draw'), 2600); }
  let tip = document.getElementById('wpTip'); if(!tip){ tip = document.createElement('div'); tip.id = 'wpTip'; tip.className = 'wp-tip'; tip.setAttribute('role', 'tooltip'); tip.hidden = true; document.body.appendChild(tip); }
  const showTip = (el, html)=>{ tip.innerHTML = html; tip.hidden = false; const r = el.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight;
    const left = Math.max(8, Math.min(innerWidth - tw - 8, r.left + r.width/2 - tw/2)), above = r.top - th - 10;
    tip.style.left = left + 'px'; tip.style.top = (above >= 8 ? above : Math.min(innerHeight - th - 8, r.bottom + 10)) + 'px'; };
  const hideTip = ()=>{ tip.hidden = true; };
  root.querySelectorAll('[data-wp]').forEach(g=>{ const n = all.find(x=> x.id === g.dataset.wp); if(!n) return; g.removeAttribute('title');
    g.addEventListener('pointerenter', e=>{ if(e.pointerType !== 'touch') showTip(g, wildpathTipHTML(n, all)); });
    g.addEventListener('pointerleave', hideTip); g.addEventListener('focus', ()=> showTip(g, wildpathTipHTML(n, all))); g.addEventListener('blur', hideTip); });
  root.querySelectorAll('[data-wptip="earn"]').forEach(el=>{ el.removeAttribute('title'); const html = `<b>🐾 Path points</b><span>${escapeHtml(WILDPATH_EARN_TIP)}</span><small>Only maps from Map ${WILDPATH_FROM_MAP} on count.</small>`;
    el.addEventListener('pointerenter', ()=> showTip(el, html)); el.addEventListener('pointerleave', hideTip); el.addEventListener('focus', ()=> showTip(el, html)); el.addEventListener('blur', hideTip);
    el.addEventListener('click', ()=> showTip(el, html)); });
  if(renderWildpaths.tapTip && wildpathSel){ const g = root.querySelector(`[data-wp="${wildpathSel}"]`), n = all.find(x=> x.id === wildpathSel); if(g && n){ showTip(g, wildpathTipHTML(n, all)); clearTimeout(renderWildpaths.tapTimer); renderWildpaths.tapTimer = setTimeout(hideTip, 2600); } }
  renderWildpaths.tapTip = false;
  root.querySelectorAll('[data-wp]').forEach(g=> g.addEventListener('pointerdown', e=>{ if(e.pointerType === 'touch') renderWildpaths.tapTip = true; }));
  if(!renderWildpaths.tipWired){ renderWildpaths.tipWired = true; addEventListener('scroll', ()=>{ const t = document.getElementById('wpTip'); if(t) t.hidden = true; }, {passive:true, capture:true}); }
}
function bwSheetClose(){ if(bwSheetCur) bwSheetCur(); }
function merchantsUnlocked(){ return FEATURE_SPOTS.filter(sp=> sp.merchant && featureUnlocked(sp.key)); }
function getShopPacks(){
  const withNew = list=> list.concat(SHOP_PACKS_DEFAULT.filter(d=> !list.some(p=> p && p.id === d.id))).map(normalizePack);
  if(cloudShopPacks) return withNew(cloudShopPacks);
  try{
    const raw = localStorage.getItem(SHOP_PACKS_OVERRIDE_KEY);
    if(raw){
      const parsed = JSON.parse(raw);
      if(Array.isArray(parsed) && parsed.length) return withNew(parsed);
    }
  }catch(e){   }
  return SHOP_PACKS_DEFAULT.map(normalizePack);
}
function backBtnHTML(id, label){ return `<button type="button" class="pb-back" id="${id}" title="${escapeAttr(label)}" aria-label="${escapeAttr(label)}">${PB_BACK_SVG}</button>`; }
function nav4Of(tab){
  if(tab === 'play') return ['arena', 'practice', 'autobattle', 'sandbox'].includes(playSubTab) ? 'arena' : ['raid', 'dungeons'].includes(playSubTab) ? 'dungeons' : playSubTab === 'expedition' ? 'expedition'   : 'map';
  if(tab === 'codex') return codexSubTab === 'forge' ? 'camp' : 'codex';
  if(tab === 'trail') return 'map';
  if(['deck', 'nest', 'stomp', 'inventory', 'paths', 'promotion', 'village'].includes(tab)) return 'camp';
  if(['shop', 'market'].includes(tab)) return 'shops';
  if(['profile', 'achievements', 'friends', 'ranking', 'guild'].includes(tab)) return 'profile';
  return tab;
}
function nav3Coins(){ const c = document.getElementById('nav3Coins'); if(!c) return;
  if(!(matchState && !matchState.over)){ document.body.classList.toggle('res-leaves', nav4Of(currentTab) === 'shops' || currentTab === 'nest' || currentTab === 'guild'   || (currentTab === 'codex' && codexSubTab === 'forge'));
    document.body.classList.toggle('res-energy', currentEnergy() < mapEnergyBase(mainConquestMaps().findIndex(x=> x.id === conquestSelectedMap))[1]   || (currentTab === 'play' && ['raid', 'dungeons'].includes(playSubTab)) || [...document.querySelectorAll('button[data-energy-cost]')].some(b=> +b.dataset.energyCost > 0 && b.getClientRects().length)); }
  const h = `${mapleLeafIconHTML()} ${(myCurrencies && myCurrencies.gold) || 0}`; if(c.innerHTML !== h) c.innerHTML = h; }
function handCentre(again){
  const root = document.documentElement, g = handBox(); handBoxC = null; if(!g) return;
  const same = el=>{ if(!el || !el.getClientRects().length) return null; const q = el.getBoundingClientRect(); return q.top < g.strip.b && q.bottom > g.strip.t ? q : null; };
  const pass = same(document.getElementById('n3fPass')), limit = pass && pass.left > g.bfC ? pass.left - 6 : root.clientWidth - 4;
  let left = 4; document.querySelectorAll('.bottom-play-row > :is(.match-castle-tile, #deckWidgetBottom, .graveyard-pile)').forEach(el=>{ const q = same(el); if(q && q.right < g.bfC) left = Math.max(left, q.right + 6); });
  const own = document.querySelectorAll('#handStrip > .card-tile'), need = own.length ? own.length * (own[0].offsetWidth + 6) + (g.r - g.l - g.cardsW) : 0,
    room = Math.max(2 * Math.min(g.bfC - left, limit - g.bfC), Math.min(limit - left, need)) - (g.r - g.l - g.cardsW) - 2, rv = Math.floor(Math.max(120, innerWidth < 900 ? Math.min(room, g.strip.r - g.strip.l - g.pad) : room)) + 'px';
  if(root.style.getPropertyValue('--hand-room') !== rv){ root.style.setProperty('--hand-room', rv); if(!again) return handCentre(true); }
  const dx = Math.round(Math.max(left - g.l, Math.min(limit - g.r, g.bfC - (g.l + g.r) / 2))) + 'px';
  if(root.style.getPropertyValue('--hand-dx') !== dx) root.style.setProperty('--hand-dx', dx);
}
function nav2Sync(){ requestAnimationFrame(()=>{ document.querySelectorAll(NAV2_SUBNAVS).forEach(syncSubtabsFade);
  const t = document.getElementById('pbTitle'), v = document.getElementById('view-' + currentTab); nav3Sync(); if(!t) return;
  t.textContent = nav4Title(currentTab); }); }
function holoClass(d){
  const i = RARITY_TIER_BANDS.indexOf((d && d.rarity) || 'common');
  return 'is-holo ' + (i >= 11 ? 'holo-cosmos holo-starlight' : (i >= 4 && i <= 6) ? 'holo-pearl' : 'holo-rainbow');
}
function packPoolOf(d){ const src = cardSourceOf(d); if(src.kind==='pack' && !isBasicPackSource(src)) return parseInt(src.tier, 10) || 1; return basicPackTierOf(d); }
function loadFactionPacks(){ const out = {}; try{ const o = JSON.parse(localStorage.getItem(FACTION_PACKS_KEY) || '{}'); Object.keys(FACTION_PACKS).forEach(k=> out[k] = Math.max(0, (o[k]|0))); }catch(e){ Object.keys(FACTION_PACKS).forEach(k=> out[k] = 0); } return out; }
function openStashedPacks(){
  const names = [], defs = getCardDefs(); let n = 0;
  const fpInv = loadFactionPacks(), had = Object.values(fpInv).some(k=> k > 0) || Object.values(loadFreePacks()).some(k=> (k|0) > 0);
  if(!had) return 0;
  Object.keys(fpInv).forEach(id=>{ let k = fpInv[id]|0; while(k > 0){ const c = creditFactionPack(id); if(!c) break; k--; n++; c.o.results.forEach(r=> names.push(r.id)); } fpInv[id] = k; });
  saveFactionPacks(fpInv);
  const frInv = loadFreePacks();
  Object.keys(frInv).forEach(id=>{ let k = frInv[id]|0; while(k > 0){ const c = creditFreePack(id); if(!c) break; k--; n++; c.o.results.forEach(r=> names.push(r.id)); } frInv[id] = Math.max(0, k); });
  saveFreePacks(frInv);
  if(n){ const list = [...new Set(names)].map(id=> (defs[id]||{}).name).filter(Boolean), shown = list.slice(0, 6).join(', ') + (list.length > 6 ? ` and ${list.length - 6} more` : '');
    showToast(TX('toast.pack-you-had-waiting-opened', {n, s: n===1?'':'s', plural_were: n===1?'was':'were', shown}), 'ok'); }
  return n;
}
function loadFreePacks(){ try{ const o = JSON.parse(localStorage.getItem(FREE_PACKS_KEY)||'{}'); return (o && typeof o === 'object') ? o : {}; }catch(e){ return {}; } }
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
function res4TrailFresh(month, old){ return {v:1, month, pts:0, claimed:[], chests:0, day:'', dayTiers:[], winDay:'', week:'', weekTiers:[], ch:[], chPaid:[], decks:[], log:[], seen:0, titles:(old && old.titles) || []}; }
function res4TrailChestsReached(pts){ const over = (pts || 0) - TRAIL_TIERS * TRAIL_TIER_COST; return over > 0 ? Math.min(TRAIL_CHEST_MAX, Math.floor(over / TRAIL_CHEST_EVERY)) : 0; }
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
function setAtmosphere(id){
  if(!ATMOSPHERES.some(a=> a.id===id)) id = 'off';
  try{ localStorage.setItem(ATMO_KEY, id); }catch(e){}
  document.body.dataset.atmo = id;
  if(liveClockTimer){ clearInterval(liveClockTimer); liveClockTimer = null; }
  if(id==='live'){
    const tod = timeOfDay(); document.body.dataset.tod = tod;
    liveClockTimer = setInterval(()=>{ if(loadAtmosphere()==='live' && timeOfDay()!==document.body.dataset.tod) setAtmosphere('live'); }, 5*60*1000);
    try{ if(typeof Ambience!=='undefined') Ambience.setTimeOfDay(tod); }catch(e){}
  } else { delete document.body.dataset.tod; try{ if(typeof Ambience!=='undefined') Ambience.setTimeOfDay(null); }catch(e){} }
  const fx = id==='live' ? ({dawn:'golden', day:'off', dusk:'golden', night:'moonlit'})[document.body.dataset.tod] : id;
  let tint = document.getElementById('atmoTint'); if(!tint){ tint = document.createElement('div'); tint.id = 'atmoTint'; document.body.appendChild(tint); }
  let cv = document.getElementById('atmoCanvas'); if(!cv){ cv = document.createElement('canvas'); cv.id = 'atmoCanvas'; document.body.appendChild(cv); }
  if(atmoRaf){ cancelAnimationFrame(atmoRaf); atmoRaf = null; } clearTimeout(atmoWait);
  const ctx = cv.getContext('2d'); ctx.clearRect(0,0,cv.width,cv.height);
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(fx==='off' || reduce){ cv.hidden = true; return; }
  cv.hidden = false;
  const K = (fx==='moonlit' || fx==='golden') ? .5 : 1;
  let VW = innerWidth, VH = innerHeight;
  const fit = ()=>{ VW = innerWidth; VH = innerHeight; cv.width = Math.round(VW*K); cv.height = Math.round(VH*K); ctx.setTransform(K,0,0,K,0,0); };
  if(cv._fit) window.removeEventListener('resize', cv._fit); cv._fit = fit; fit(); window.addEventListener('resize', fit);
  const N = fx==='rain' ? 140 : fx==='autumn' ? 26 : (id==='live' ? 26 : 48);
  const rnd = Math.random;
  const ps = Array.from({length:N}, ()=> ({x: rnd()*innerWidth, y: rnd()*innerHeight, v: 0.3 + rnd(), p: rnd()*Math.PI*2, s: 1 + rnd()*2.5}));
  const leaves = ['🍂','🍁','🍃'];
  const sprite = (col)=>{ const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d');
    const rg = g.createRadialGradient(16,16,0,16,16,16); rg.addColorStop(0, col); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0,0,32,32); return c; };
  const moteImg = sprite(fx==='moonlit' ? 'rgba(210,255,140,1)' : 'rgba(255,236,170,.85)');
  let lastDraw = 0, paused = false;
  const LIST_TABS = {deck:1, codex:1, shop:1, nest:1, profile:1};
  const frame = t=>{
    if(document.body.dataset.atmo !== id) return;
    if(LIST_TABS[document.body.dataset.tab]){ if(!cv._listCleared){ ctx.clearRect(0,0,VW,VH); cv._listCleared = true; } atmoWait = setTimeout(()=>{ atmoRaf = requestAnimationFrame(frame); }, 250); return; } cv._listCleared = false;
    atmoRaf = requestAnimationFrame(frame);
    const inFight = typeof matchState !== 'undefined' && matchState && !matchState.over;
    if(inFight){ if(!paused){ ctx.clearRect(0,0,VW,VH); paused = true; document.body.classList.add('in-fight'); } return; }
    if(paused){ paused = false; document.body.classList.remove('in-fight'); }
    if(!fxAtLeast('med')){ if(!cv._fxCleared){ ctx.clearRect(0,0,VW,VH); cv._fxCleared = true; } return; } cv._fxCleared = false;
    if(document.hidden) return;
    if(document.body.dataset.tab === 'play' && mapCovered()){ if(!cv._coverCleared){ ctx.clearRect(0,0,VW,VH); cv._coverCleared = true; } return; } cv._coverCleared = false;
    if(t - lastDraw < mapCanvasGap() - 3) return; lastDraw = t;
    ctx.clearRect(0,0,VW,VH);
    ps.forEach((q,i)=>{
      if(fx==='rain'){ q.y += 28*q.v; q.x -= 4*q.v; if(q.y > VH){ q.y = -20; q.x = rnd()*VW + 60; }
        ctx.strokeStyle = 'rgba(190,210,235,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x - 3, q.y + 14); ctx.stroke(); }
      else if(fx==='autumn'){ q.y += 1.4*q.v; q.x += Math.sin(t/900 + q.p)*1.6; if(q.y > VH+20){ q.y = -20; q.x = rnd()*VW; }
        ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(Math.sin(t/700 + q.p)); ctx.globalAlpha = .75; ctx.font = (12 + q.s*4)+'px serif'; ctx.fillText(leaves[i%3], 0, 0); ctx.restore(); }
      else {
        q.y -= 0.3*q.v; q.x += Math.sin(t/1400 + q.p)*0.6; if(q.y < -10){ q.y = VH + 10; q.x = rnd()*VW; }
        const a = 0.35 + 0.35*Math.sin(t/(fx==='moonlit'?500:900) + q.p);
        const r = q.s*4; ctx.globalAlpha = Math.max(0, a); ctx.drawImage(moteImg, q.x - r, q.y - r, r*2, r*2); ctx.globalAlpha = 1; }
    });
  };
  atmoRaf = requestAnimationFrame(frame);
}
function mountSceneShader(host, opts){
  if(!host || !shadersEnabled() || host.querySelector(':scope > .bw-shader')) return null;
  const img = splashArtURL(); if(!img || img.indexOf('__SPLASH') >= 0) return null;
  return ShaderM.mount(host, Object.assign({preset:'scene', image: img, prepend: true, depth: null}, opts||{}));
}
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
function battleWeatherKind(m){
  if(typeof loadAtmosphere==='function' && loadAtmosphere()==='rain') return 11;
  const override = loadBattlefieldBgOverride();
  const mapId = (override && override!=='auto' && override!=='calm') ? override : (m && m.conquestNode && m.conquestNode.mapId) || 'm1';
  const k = ShaderM.MAP_KIND[mapId];
  if(matchIsRainy(m)) return 11;
  return k == null ? 0 : k;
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
function worldRaining(at){ const h = Math.floor((at || Date.now())/3600000); let x = Math.imul(h ^ 0x9e3779b9, 0x85ebca6b) >>> 0; x = (x ^ (x >>> 13)) >>> 0; x = Math.imul(x, 0xc2b2ae35) >>> 0; x = (x ^ (x >>> 16)) >>> 0; return (x % 100) < 10; }
function voiceLinesMode(){ let v = null; try{ v = localStorage.getItem(VOICE_LINES_KEY); }catch(e){} return (v === 'on' || v === 'leaders' || v === 'off') ? v : 'leaders'; }
function rankLoad(){ let raw = null; try{ raw = localStorage.getItem(RANK_KEY); }catch(e){} return rankParse(raw); }
async function rankFlush(kind){
  if(!rankOnline()) return; const s0 = rankLoad(), o = s0.open[kind];
  if(!s0.wait[kind] && o && o.out != null && !rankStarts[o.ref]){ s0.wait[kind] = {ref: o.ref, outcome: o.out}; delete s0.open[kind]; rankSave(s0); }
  const w = s0.wait[kind]; if(!w) return; const d = await rankCall('rank_report', {p_kind: kind, p_ref: w.ref, p_outcome: w.outcome}); if(d.err) return;
  const s = rankLoad(); if(rankWaitDone(kind, s, w.ref)){ rankTake(kind, s, d); rankSave(s); }
}
function renderExpeditionSubTab(){ return ensureGroup("expedition").then(()=> renderExpeditionSubTab.apply(this, arguments)); }
function expTwistInfo(id){ const fx = BramblewoodRogue.TWISTS[id] || {}; return {icon: EXP_TWIST_ICON[id] || '🧭', name: TX('ui.ex-op-' + id), lines: expFxLines(fx)}; }
function renderVillage(){ return ensureGroup("village").then(()=> renderVillage.apply(this, arguments)); }