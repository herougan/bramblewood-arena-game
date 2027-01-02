
function migrateNodeKey(mapId, key){
  if(typeof key !== 'string') return key;
  if(mapId === 'mm'){ const m = /^mm-(\d+)$/.exec(key); return m ? `6-MM-${m[1]}` : key; }
  const t = LEGACY_NODE_KEYS[mapId]; return (t && Object.prototype.hasOwnProperty.call(t, key)) ? t[key] : key;
}
function iconHTML(key, fallbackEmoji, opts){
  opts = opts || {};
  const k = String(key == null ? '' : key).toLowerCase().replace(/[^a-z0-9_-]/g, '');
  const art = ICON_ART[k], fb = fallbackEmoji == null ? '' : String(fallbackEmoji);
  const cls = 'ico ico-' + k + (opts.cls ? ' ' + opts.cls : ''), tip = opts.title ? ` title="${escapeAttr(opts.title)}"` : '';
  if(art && !opts.emojiOnly){
    if(typeof art === 'string') return `<img class="${cls} ico-art" data-ik="${k}" src="${escapeAttr(art)}" alt="${escapeAttr(opts.alt != null ? opts.alt : fb)}" draggable="false"${tip}>`;
    if(art.html) return art.html;
  }
  const nz = emojiNudgeStyle(fb);
  const em = g=> typeof EmojiStyle !== 'undefined' && EmojiStyle ? EmojiStyle.html(g) : g;
  const parts = icoParts(fb);
  if(parts.length > 1) return `<span class="${cls} ico-stack${nz ? ' ico-nudge' : ''}" data-ik="${k}"${tip}${nz}>${parts.map(g=> `<span class="ico-part">${em(g)}</span>`).join('')}</span>`;
  return `<span class="${cls}${nz ? ' ico-nudge' : ''}" data-ik="${k}"${tip}${nz}>${em(fb)}</span>`;
}
function bloom2Value(v){ const b = parseBloomCopyText(v) || {}, w = (Array.isArray(b.when) ? b.when : [b.when]).filter(Boolean).map(x=> String(x).toLowerCase().replace(/\s+/g, ''));
  return {when: w, mode: b.mode === 'or' ? 'or' : 'and', lumber: Math.max(0, Math.round(Number(b.lumber) || 0))}; }
function grantBraceText(g){ g = g || {}; const st = (g.attack || g.health) ? [`+${Number(g.attack)||0}/+${Number(g.health)||0}`] : [];
  return '{' + st.concat(Object.entries(g).filter(([k])=> k !== 'attack' && k !== 'health').map(([k, v])=>{ const pd = PASSIVE_DEFS.find(p=> p.key===k); return `${pd ? pd.label : k}${v === true ? '' : ' ' + v}`; })).join(', ') + '}'; }
function grantToText(g){ g = g || {}; const st = (g.attack || g.health) ? [`+${Number(g.attack)||0}/+${Number(g.health)||0}`] : []; return st.concat(Object.entries(g).filter(([k])=> k !== 'attack' && k !== 'health').map(([k, v])=> v === true ? k : `${k} ${v}`)).join(', '); }
function n1Dies(def){ const e = (def && def.effects) || {}; return !!(e.injuredDeadly && numOr(e.injured, 1) >= (Number(def.health) || 0)); }
function eng50GrantText(t){ const k = t && t.skill; if(!k) return ''; const p = PASSIVE_DEFS.find(x=> x.key === k), v = t[k];
  return ((p && p.label) || k) + (typeof v === 'number' && v > 0 && !(p && p.kind === 'boolean') ? ' ' + v : ''); }
function zoneSignHTML(k){ const z = ZONE_LOOK[k]; if(!z) return ''; let on = 0; try{ on = window.FX && FX.V && FX.V.zoneSign && FX.V.zoneSign(k, z.c, z.good); }catch(e){} return `<i class="zn-sg zs-${k}${on ? ' on' : ''}" aria-hidden="true">${on ? '' : z.icon}</i>`; }
function zoneParts(k, v, e){ const own = e && e[k] ? e : null; return {n: numOr(own ? own[k] : Array.isArray(v) ? v[1] : v, zoneN0(ZONE_SK[k][0])), life: (own ? own[k + 'Life'] : Array.isArray(v) ? v[0] : 0) || 3}; }
function zoneLine(k, v, e){ const [kind, where] = ZONE_SK[k], z = zoneParts(k, v, e); return TX('ui.zones2-' + where, {zone: EQ_KIND_NAME[kind](), life: zoneLifeText(z.life), rule: zoneRule(kind, z.n)}); }
function kinglyOfApp(e){ const g = e && e.kinglyGrant; return g && typeof g === 'object' && Object.keys(g).length ? g : KINGLY_DEFAULT_APP; }
function dmgWord(t){ return t && t !== 'physical' ? (DMG_LABEL[t] || t).toLowerCase() + ' ' : ''; }
function rarityPartsOf(r){ return typeof BramblewoodBudget !== 'undefined' && BramblewoodBudget.rarityParts ? BramblewoodBudget.rarityParts(r) : {flag:null, rank:r || 'common'}; }
function procSkillText(verb){ return v=>{ const c = Array.isArray(v) ? Number(v[0])||0 : 0, d = Array.isArray(v) ? Math.max(1, Number(v[1])||1) : 1, rs = `${d} round${d === 1 ? '' : 's'}`;
  return !c ? `Its hits can ${verb}.` : c >= 100 ? `Its hits ${verb} for ${rs}.` : `Its hits have a ${c}% chance to ${verb} for ${rs}.`; }; }
function sknew1TokText(k, v, e){ const n = e && e[k] ? numOr(e[k], 1) : (Array.isArray(v) ? numOr(v[1], 1) : numOr(v, 1)); return TX('ui.sknew1-tok-' + k, {who: sknew1WhoText(k, sknew1Who(k, e, v)), n}); }
function revealInTutorial(){ try{ return typeof matchState !== 'undefined' && !!matchState && matchState.mode === 'tutorial' && !matchState.over; }catch(e){ return false; } }
function eng23SeenWithMet(r){ if(!r || !Array.isArray(r.seenWith) || !r.seenWith.length) return false;
  try{ const defs = getCardDefs0(); for(const id of seenCardIds()){ const e = defs[id] && defs[id].effects; if(e && r.seenWith.some(k=> skillValOn(e[k]))) return true; } }catch(e){} return false; }
function cheat2Ls(){ try{ return typeof localStorage !== 'undefined' ? localStorage : null; }catch(e){ return null; } }
function cheat2SealCheck(){
  if(cheat2Mem.sealChecked) return []; cheat2Mem.sealChecked = true;
  const ls = cheat2Ls(); if(!ls) return []; const st = cheat2State(), edited = [];
  CHEAT2_SEALED.forEach(key=>{ let text = null; try{ text = ls.getItem(key); }catch(e){}
    if(text == null){ delete st.seal[key]; return; }
    const a = Array.isArray(st.seal[key]) && st.seal[key].length ? st.seal[key] : null, h = cheat2Hash(text);
    if(a && !a.includes(h)) edited.push(key);
    if(!a || !a.includes(h)) st.seal[key] = [h]; });
  cheat2Put(st);
  if(edited.length) cheat2Flag('save-edited', {keys: edited});
  return edited;
}
function versionBanner(kind, text, btnLabel, onBtn){
  if(document.getElementById('versionBanner')) return;
  const b = document.createElement('div'); b.id = 'versionBanner'; b.className = 'version-banner is-' + kind; b.setAttribute('role', 'alert');
  b.innerHTML = `<span>${escapeHtml(text)}</span>${btnLabel ? `<button type="button" class="btn small primary">${escapeHtml(btnLabel)}</button>` : ''}<button type="button" class="btn small ghost vb-close" aria-label="Dismiss">✕</button>`;
  const go = b.querySelector('.btn.primary'); if(go) go.onclick = onBtn;
  b.querySelector('.vb-close').onclick = ()=> b.remove();
  document.body.appendChild(b);
  try{ fxHook('banner', b); }catch(e){}
}
function getCardDefs(){
  const res = getCardDefs0();
  try{ const dd = matchState && matchState.engine && matchState.engine.derivedDefs; if(dd) for(const k in dd){ if(res[k] !== dd[k]) res[k] = dd[k];
    const r = dd[k]; if(r && r.relicOf && !r._relicNamed){ const b = res[r.relicOf]; if(b && b.name){ r.name = TX('ui.relic-name', {name: b.name}); r._relicNamed = true; } }
    if(r && r.fossilOf && !r._fossilNamed){ const b = res[r.fossilOf]; if(b && b.name){ r.name = TX('ui.fossil-name', {name: b.name}); r._fossilNamed = true; } }
    if(r && r.sk2Palisade && !r._sk2Named){ r.name = TX('ui.sk2-palisade-name'); r._sk2Named = true; }
    if(r && r.bulwarkShield && !r._enNamed){ r.name = TX('ui.en-bulwark-shield'); r._enNamed = true; }
    if(r && r.sk2Forged && !r._sk2Named){ r.name = TX('ui.sk2-forged-name'); r._sk2Named = true; } } }catch(e){}
  return res;
}
function noteSighted(defIds){
  if(!defIds || (matchState && (matchState.fxLib || matchState.mode === 'rogue'))) return;
  if(matchState && matchState.watch) return;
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
function cardFirstMapList(d){ if(!d) return null; const id = d.derivedFrom || d.id; return packIndex().first[id] || null; }
function isBasicPackSource(s){ if(!s || s.kind !== 'pack') return false; const t = parseInt(s.tier, 10) || 1; return (t >= 1 && t <= 10) || (t > 100 && t < 200); }
function rw3Keys(){ return [...new Set(Object.keys(rw3State.r || {}).concat(Object.keys(rw3State.f || {})))]; }
function basicPackTierOf(d){
  if(!d || d.token || d.test || isEasterEgg(d)) return 0;
  if(typeof rw3IsReward === 'function' && (rw3IsReward(d) || rw3IsBaby(d))) return 0;
  const ps = typeof packsetTierOf === 'function' ? packsetTierOf(d) : 0; if(ps) return ps;
  const id = d.derivedFrom || d.id, idx = packIndex(), s = cardSourceOf(d);
  if(isBasicPackSource(s)){ const f = idx.first[id]; if(f) return packTierOfMapNumber(f.n) || 0; }
  else if(s.kind === 'pack') return 0;
  return idx.extra[id] || 0;
}
function tutSideNodeHidden(map, node){
  try{ if(!map || map.id !== 'mtut' || !node || TUT_SIDE_GATE[node.key] == null || (typeof conquestLayoutEdit !== 'undefined' && conquestLayoutEdit)) return false;
    return !loadTutorialDone() || !loadTutorial2Done();
  }catch(e){ return false; }
}
async function initDb(){
  try{
    if(!window.claude || !window.claude.use){ setDbPill(false, 'no live database in this view'); return; }
    dbHandle = await window.claude.use('db');
    if(!dbHandle){ setDbPill(false, 'live database unavailable here'); return; }
    setDbPill(true, '');
    dbUnsub = dbHandle.collection('cards').onSnapshot(snap=>{
      snap.docs.forEach(doc=>{
        const data = migrateWorthyToBounty(doc.data());
        if(!data) return;
        if(data.__deleted){ liveDeletes[doc.id] = true; liveTombstones[doc.id] = data; delete liveCards[doc.id]; }
        else { liveCards[doc.id] = data; delete liveDeletes[doc.id]; delete liveTombstones[doc.id]; }
      });
      onCardsChanged();
    }, err=>{ setDbPill(false, 'live database disconnected'); });
  } catch(e){ setDbPill(false, 'live database unavailable here'); }
}
function wtbHasWorthy(v){ if(Array.isArray(v)) return v.some(wtbHasWorthy); if(v && typeof v === 'object') return Object.keys(v).some(k=> k === 'worthy' || wtbHasWorthy(v[k])); return v === 'worthy'; }
function wtbFix(v){
  if(Array.isArray(v)){ const a = v.map(wtbFix); return v.includes('worthy') && v.includes('bounty') ? a.filter((x, i)=> x !== 'bounty' || a.indexOf(x) === i) : a; }
  if(v && typeof v === 'object'){
    const o = {}; Object.keys(v).forEach(k=>{ if(k !== 'worthy') o[k] = wtbFix(v[k]); });
    if('worthy' in v){ const n = x=> x === true ? 1 : Math.max(0, Number(x)||0); const w = n(v.worthy), b = n(o.bounty); if(w > 0 || b > 0) o.bounty = Math.max(w, b); }
    return o;
  }
  return v === 'worthy' ? 'bounty' : v;
}
function migrateWorthyToBounty(d){
  if(!d || typeof d !== 'object') return d;
  const keys = ['effects', 'equip', 'granted'].filter(k=> d[k] && wtbHasWorthy(d[k]));
  const snap = d.deletedSnapshot && typeof d.deletedSnapshot === 'object' ? migrateWorthyToBounty(d.deletedSnapshot) : d.deletedSnapshot;
  if(!keys.length && snap === d.deletedSnapshot) return d;
  const out = Object.assign({}, d); keys.forEach(k=>{ out[k] = wtbFix(d[k]); }); if(snap !== d.deletedSnapshot) out.deletedSnapshot = snap;
  return out;
}
function dropCataphractOnReady(id, d){
  if(id !== 'cataphract-destrier' || !d || !d.effects || typeof d.effects !== 'object') return d;
  const e = d.effects, trs = Array.isArray(e.triggers) ? e.triggers : null;
  const legacyTrig = t=> t && t.on === 'onReady' && (t.do === 'damage' || t.do === 'missile') && Number(t.amount) === 6;
  if(!e.onReadyDamage && !(trs && trs.some(legacyTrig))) return d;
  const fx = Object.assign({}, e); delete fx.onReadyDamage; if(trs) fx.triggers = trs.filter(t=> !legacyTrig(t));
  return Object.assign({}, d, {effects: fx});
}
function net1OvrPlan(cache, list, build){
  if(!cache || cache.build !== build || !cache.rows || typeof cache.rows !== 'object' || !Array.isArray(list)) return null;
  const keep = [], fetch = [];
  list.forEach(r=>{ const c = r && cache.rows[r.id]; if(c && c.updated_at === r.updated_at) keep.push(c); else if(r && typeof r.id === 'string') fetch.push(r.id); });
  return fetch.length > NET1_OVR_DELTA_MAX ? null : {keep, fetch};
}
async function net1OvrLoadRows(){
  const cols = NET1_OVR_COLS;
  let cache = null; try{ cache = JSON.parse(localStorage.getItem(NET1_OVR_CACHE_KEY) || 'null'); }catch(e){}
  if(cache && cache.build === NET1_OVR_FMT){
    try{
      const { data: list, error } = await sbClient.from('card_overrides').select('id, updated_at');
      const plan = !error && net1OvrPlan(cache, list, NET1_OVR_FMT);
      if(plan){
        let fresh = [];
        if(plan.fetch.length){ const r = await sbClient.from('card_overrides').select(cols).in('id', plan.fetch); if(r.error || !Array.isArray(r.data)) throw r.error || new Error('no rows'); fresh = await net1OvrSnaps(r.data); }
        const rows = plan.keep.concat(fresh);
        if(fresh.length || plan.keep.length !== Object.keys(cache.rows).length) net1OvrCacheWrite(rows, cache.at, false);
        return rows;
      }
    }catch(e){   }
  }
  const { data, error } = await sbClient.from('card_overrides').select(cols);
  if(error || !Array.isArray(data)) return null;
  let rows = data; try{ rows = await net1OvrSnaps(data); }catch(e){ return data; }
  net1OvrCacheWrite(rows, Date.now(), false);
  return rows;
}
async function loadCloudCardOverrides(){
  if(!sbClient) return;
  try{
    const data = await net1OvrLoadRows();
    if(!Array.isArray(data)) return;
    net1OvrPolledAt = Date.now(); ovrListed = true;
    const there = new Set(data.map(r=> r.id)), gone = Object.keys(ovrOnPage).filter(id=> !there.has(id));
    const kinds = data.filter(r=> ovrOnPage[r.id] !== r.updated_at).map(applyOverrideRow).concat(gone.map(dropOverrideRow)); ovrSince(data);
    if(kinds.includes('card')) onCardsChanged();
  }catch(e){   }
}
function fxLevelSetting(){
  let v = null; try{ v = localStorage.getItem(FX_KEY); }catch(e){}
  if(FX_ORDER.includes(v)) return v;
  const lowPower = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.connection && navigator.connection.saveData);
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  return reduce ? 'low' : lowPower ? 'med' : 'high';
}
function bwDrawSoon(fn){ if(drawSoonQ){ drawSoonQ.add(fn); return; } drawSoonQ = new Set([fn]);
  setTimeout(()=> requestAnimationFrame(t=>{ const q = drawSoonQ; drawSoonQ = null; q.forEach(f=>{ try{ f(t); }catch(e){} }); }), mapCanvasGap() - 14); }
function mapCanvasGap(){ const n = performance.now(); if(n - mapGapAt > 250){ mapGapAt = n; try{ mapGapW = innerWidth; }catch(e){} } try{ return (mapGapW < 768 || FX_ORDER.indexOf(fxLevelShown()) < 3) ? 48 : 32; }catch(e){ return 32; } }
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
function preloadFightAssets(m){
  if(!m || m._preloaded || m.fxLib) return; m._preloaded = true;
  fightPreloadHold.length = 0;
  const defs = getCardDefs(), ids = fightDefIdsOf(m), urls = new Set(), glyphs = new Set(['✖', '🧪', '💀', '⚡', '🕐', '⏳', '✨', '🔥', '❄️', '☠️', '🩸', '💥', '🛡', '🍃', '🌿', '✚', '🪵', '👻', '🐾', '🪓', '⏩', '🪃']);
  ids.forEach(id=>{ const d = defs[id]; if(d.art) urls.add(d.art); if(d.icon) glyphs.add(d.icon);
    Object.keys(d.effects || {}).forEach(k=>{ if(typeof SKILL_ICON !== 'undefined' && SKILL_ICON[k]) glyphs.add(SKILL_ICON[k]); }); });
  [1, 2].forEach(p=>{ const ch = m.players && m.players[p] && m.players[p].character; if(ch && ch.art) urls.add(ch.art); if(ch && ch.icon) glyphs.add(ch.icon); });
  try{ const fr = matchFieldRules(m); matchFieldCondRows(m, fr).forEach(row=>{ const a = fieldArtOf(fieldArtKeyOfRow(row, fr)); if(a) urls.add(a); }); }catch(e){}
  try{ const own = new Set([(matchFieldRules(m) || {}).field]); ids.forEach(id=>{ const d = defs[id]; if(d.field) own.add(d.field.id); if((d.effects || {}).rainmaker) own.add('rain'); });
    Object.entries(FIELD_EFFECT_ART_KEY).forEach(([f, k])=>{ const a = own.has(f) && fieldArtOf(k); if(a) urls.add(a); }); }catch(e){}
  try{ Object.values(CARD_BACKINGS).forEach(b=>{ if(b && b.art) urls.add(b.art); }); }catch(e){}
  try{ if([...ids].some(id=>{ const e = defs[id].effects || {}; return e.arrow || e.fireArrow || e.iceArrow; })){ if(ARROW_PNG) urls.add(ARROW_PNG); if(FIRE_ARROW_PNG) urls.add(FIRE_ARROW_PNG); } }catch(e){}
  urls.forEach(u=>{ if(!u || /^art\//.test(u)) return; try{ const img = new Image(); img.decoding = 'async'; img.src = u; if(img.decode) img.decode().catch(()=>{}); fightPreloadHold.push(img); }catch(e){} });
  try{ const g = document.createElement('div'); g.setAttribute('aria-hidden', 'true');
    g.style.cssText = 'position:fixed; left:-10000px; top:0; opacity:0; pointer-events:none; font-size:28px; white-space:nowrap; contain:strict; width:4000px; height:40px;';
    g.textContent = [...glyphs].join(' '); document.body.appendChild(g); setTimeout(()=> g.remove(), 1500); }catch(e){}
  try{ const c = SoundKit.audioContext && SoundKit.audioContext(); if(c){ if(c.state === 'suspended' && c.resume) c.resume().catch(()=>{});
    const b = c.createBuffer(1, 1, c.sampleRate), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(); } }catch(e){}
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
function e10HardyBadgeHTML(d){ const n = eqHardyOf(d); if(!d || d.cardType !== 'equipment' || n < 2) return ''; const tip = TX('ui.e10-hardy', {n});
  return `<span class="e10-hardy" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}" role="img" style="position:absolute; z-index:5; bottom:28%; right:3px; padding:0 4px; border-radius:8px; background:#3a2a07e0; color:#ffd56a; box-shadow:0 0 0 1px #d9a53a; font:700 clamp(8px, 9cqw, 12px)/1.3 system-ui;">💍${n}</span>`; }
function socketSlotHTML(d){
  if(!socketsRevealed()) return '';
  let n = 0; try{ n = typeof socketSlotsOf === 'function' ? socketSlotsOf(d) : 0; }catch(e){ n = 0; } if(!(n > 0)) return '';
  const gems = d.socketGem && typeof gemParts === 'function' ? gemParts(d.socketGem) : [];
  return Array.from({length: Math.min(n, 4)}, (_, i)=>{ const k = gems[i] && typeof socketKind === 'function' ? socketKind(gems[i]) : null, base = k ? (k.base || k.id) : '';
    const tip = k ? TX('ui.h1-slot-full', {gem: socketGemName(k.id)}) : TX('ui.h1-slot-empty');
    return `<div class="h1-slot ${k ? 'is-full mk-' + base : 'is-empty'}"${i ? ` style="top:calc(38% + ${i * 22}px)"` : ''} title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}" role="img">${k ? matIconHTML(k.id, {size: 'sm', tap: false}) : ''}</div>`; }).join('');
}
function ui3TintKeys(d){
  try{
    const e = (d && d.effects) || {}, res = [].concat(e.resist || [], d && d.resist || [], e.immune || []).map(x=> String(x).toLowerCase()), on = new Set();
    if(res.includes('poison')) on.add('poison');
    if(res.includes('heat') || res.includes('fire') || e.dry) on.add('heat');
    if(res.includes('cold') || res.includes('ice') || res.includes('frost')) on.add('cold');
    if(e.darksight || e.sonar || e.keenSense) on.add('dark');
    if(e.diurnal || e.diurnalHp || e.diurnalGrant) on.add('diurnal');
    if(e.nocturnal || e.nocturnalHp || e.nocturnalGrant) on.add('nocturnal');
    return UI3_TINTS.filter(t=> on.has(t[0])).slice(0, 3);
  }catch(err){ return []; }
}
function nmHTML(name, costParts, wait){ const eng = name; name = nmShown(name); const sc = nmFitScale(name), ce = nmPartsEm(costParts), we = nmWaitEm(wait);
  const lw = Math.max(1, ...String(name || '').split(/\s+/).filter(Boolean).map(nmWidthEm));
  const st = `--nm-lw:${Math.round(lw * 100) / 100};--nm-w:${Math.round(nmWidthEm(name) * 100) / 100};` + (ce ? `--nm-cem:${ce};` : '') + (we ? `--nm-wem:${we};` : '');
  const words = String(name || '').split(/\s+|(?<=-)/).filter(Boolean).map(nmWidthEm);
  const lines = room=>{ let n = 0, run = room; for(const e of words){ if(run + .25 + e <= room) run += .25 + e; else { n += Math.ceil(e / room) || 1; run = e % room || room; } } return n; };
  return `<div class="nm${lines(4.7) > 2 || words.some(e=> e > 4.7) ? ' nm-long' : ''}${lines(6.9) > 3 ? ' nm-xlong' : ''}"${typeof nmFontOk === 'undefined' || nmFontOk ? '' : ` data-est="${escapeAttr(eng)}"`  } style="${st}"><span class="nmt"${sc < 1 ? ` style="--nm-s:${sc}"` : ''}>${escapeHtml(eng)}</span></div>`; }
function echo1PipOff(bopts){ if(!eng28DarkPipOff(bopts)) return false; try{ const m = matchState, f = m.engine && m.engine.getField ? m.engine.getField() : null; if(f && f.id === 'fog') return false;
  return ![1, 2].some(pid=> m.players && m.players[pid] && ['left', 'center', 'right'].some(sd=> (m.players[pid].row[sd] || []).some(c=> c && c.hp > 0 && (c.smoke > 0 || c.blind > 0 || ((getCardDefs()[c.defId] || {}).effects || {}).stealth)))); }catch(e){ return false; } }
function eng28DarkPipOff(bopts){ try{ return !!(bopts && (bopts.live || bopts.hand) && matchState && !matchState.over) && !eng28FightDark(); }catch(e){ return false; } }
function pips2Post(out, kOf, bopts){
  const lv = bopts && bopts.live; if(!lv || lv.uid == null) return;
  let c = null; try{ c = currentCardByUidSafe(lv.uid); }catch(err){} if(!c) return;
  const m = (typeof matchState !== 'undefined' && matchState && !matchState.over) ? matchState : null, todo = [];
  for(let i = out.length - 1; i >= 0; i--){ const h = out[i]; if(typeof h !== 'string') continue;
    const k = kOf.get(h) || (/data-sk="(\w+)"/.exec(h) || [])[1]; if(!k) continue;
    let st = null; try{ st = pips2State(k, c, null, lv); }catch(err){ st = null; }
    let rel = true; if(m && PIPS3_REL[k]){ try{ rel = !!PIPS3_REL[k](m, c, lv); }catch(err){ rel = true; } }
    todo.unshift({i, h, k, st, rel}); }
  const del = [];
  todo.forEach(t=>{ const {i, h, k, st, rel} = t; let an = null;
    if(st && st.gone) an = pips3Anim(lv.uid, k, 'spent'); else if(!rel) an = pips3Anim(lv.uid, k, 'away'); else if(m && PIPS3_REL[k]) an = pips3Anim(lv.uid, k, 'back');
    if(an && an.gone){ del.push(i); return; }
    if(st && st.gone && !an) return;
    if(!st && !an) return; const s2 = st || {};
    if(s2.on === undefined && s2.n == null && !s2.grey && !an) return;
    const cls = ('p2-pip ' + (s2.on ? 'p2-on' : s2.on === false ? 'p2-off' : '') + (s2.grey ? ' p2-grey' : '') + (s2.n != null || s2.inl ? ' p2-col' : '') + (an ? ' ' + an.cls : '')).trim(), nh = `<span class="${cls}${s2.tip ? ' p2-cnt' : ''}" data-p2="${k}"${s2.n != null ? ` data-p2n="${s2.n}"` : ''}${s2.tip ? ` title="${escapeAttr(s2.tip)}" aria-label="${escapeAttr(s2.tip)}"` : ''}${an ? ` style="${an.style}"` : ''}>${s2.tip ? h.replace(/ (title|aria-label)="[^"]*"/g, '') : h}${s2.inl ? `<b class="p2-n">${s2.inl}</b>` : ''}</span>`;
    out[i] = nh; kOf.set(nh, k); });
  del.sort((a, b)=> b - a).forEach(i=> out.splice(i, 1));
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
function dcSetFace(root, face){ const dc = root && (root.matches && root.matches('[data-dc]') ? root : root.querySelector && root.querySelector('[data-dc]')); if(!dc) return;
  if(dc._dc) return dc._dc.show(face); dc.classList.toggle('is-still', detailStill()); dc.dataset.face = face === 'back' ? 'back' : 'front'; }
function ux8TriggerLevels(){ return ensureGroup("admin").then(()=> ux8TriggerLevels.apply(this, arguments)); }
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
function ui12CloudLoading(){ return cloudPendingNow() || (ui12ExpectCloud && !ui12CloudInitDone && Date.now() - ui12LoadT0 < 30000); }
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
function markNameChosen(){ try{ localStorage.setItem(NAME_CHOSEN_KEY, '1'); }catch(e){} }
function walletSaved(text){ walletTab = text || walletTab; const v = walletAny(); if(v) walletPut(Object.assign({}, v, {t: text})); }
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
function sync2BaseRead(uid){ uid = uid || cloudUserId;
  try{ const v = JSON.parse(localStorage.getItem(SYNC2_BASE_KEY + ':' + uid) || 'null'); if(v && typeof v === 'object' && !Array.isArray(v)) return v;
    return localStorage.getItem(SYNC2_BASE_KEY + ':synced:' + uid) ? {} : null; }catch(e){ return null; }
}
function cloudCopiesColumnMissing(error){ return !!error && (/copies/i.test(error.message || '') || error.code === 'PGRST204' || error.code === '42703'); }
function deckContentHash(d){ return deckStable({n: (d && d.name) || '', c: (d && d.characterId) || null, l: (d && d.leaderId) || null, k: (d && d.counts) || {}, x: (d && d.looks && Object.keys(d.looks).length) ? d.looks : null}); }
function deckSyncPrepareLocal(decks, now){
  const remap = {}, used = new Set(); now = now || Date.now();
  (decks || []).forEach(d=>{ if(!d || typeof d !== 'object') return;
    if(!DECK_UUID_RE.test(String(d.id || '')) || used.has(d.id)){ const nid = genUUID(); if(d.id && !remap[d.id]) remap[d.id] = nid; d.id = nid; }
    used.add(d.id);
    if(!Number.isFinite(d.updatedAt)) d.updatedAt = now; });
  deckSyncSeed(decks);
  return remap;
}
function deckToRow(d, uid, cols){
  const row = {id: d.id, profile_id: uid, name: String(d.name || 'Deck').slice(0, 40), character_id: d.characterId || null, leader_id: d.leaderId || null,
    counts: d.counts || {}, updated_at: new Date(Number(d.updatedAt) || Date.now()).toISOString()};
  if(cols && cols.looks === false && d.looks && Object.keys(d.looks).length) row.counts = Object.assign({}, row.counts, {[DECK_META_KEY]: {looks: d.looks}});
  if(cols && cols.looks !== false) row.looks = d.looks || null;
  if(cols && cols.deleted_at !== false) row.deleted_at = null;
  return row;
}
function deckSyncMerge(local, rows, o){
  o = o || {}; const tombs = o.tombs || {}, seen = o.seen || {}, nextSeen = Object.assign({}, seen);
  const L = new Map(), C = new Map(); (local || []).forEach(d=>{ if(d && d.id) L.set(d.id, d); });
  (rows || []).forEach(r=>{ if(r && r.id) C.set(r.id, deckFromRow(r)); });
  const keep = new Map(), removed = [], deleteRemote = [], dropTombs = [];
  const ids = Array.from(new Set([].concat(Array.from(L.keys()), Array.from(C.keys()), Object.keys(tombs))));
  ids.forEach(id=>{
    const l = L.get(id), c = C.get(id), t = Number(tombs[id]) || 0;
    if(c && c.deletedAt){
      if(l && (Number(l.updatedAt) || 0) > c.deletedAt) keep.set(id, l);
      else if(l) removed.push(l);
      if(t) dropTombs.push(id); delete nextSeen[id]; return; }
    if(t && !l){
      if(c && c.updatedAt > t){ keep.set(id, c); dropTombs.push(id); nextSeen[id] = c.updatedAt; }
      else if(c) deleteRemote.push(id);
      else { dropTombs.push(id); delete nextSeen[id]; }
      return; }
    if(t && l) dropTombs.push(id);
    if(l && c){
      const lu = Number(l.updatedAt) || 0;
      if(c.updatedAt > lu){ const w = Object.assign({}, c); if(w.looks === undefined && l.looks) w.looks = l.looks; keep.set(id, w); }
      else keep.set(id, l);
      nextSeen[id] = c.updatedAt; return; }
    if(l){
      if(seen[id] != null && (Number(l.updatedAt) || 0) <= Number(seen[id])){ removed.push(l); delete nextSeen[id]; }
      else keep.set(id, l);
      return; }
    if(c){ keep.set(id, c); nextSeen[id] = c.updatedAt; }
  });
  let decks = (local || []).filter(d=> d && keep.has(d.id)).map(d=> keep.get(d.id));
  const fresh = Array.from(keep.values()).filter(d=> !L.has(d.id)).sort((a, b)=> (a.updatedAt || 0) - (b.updatedAt || 0));
  decks = decks.concat(fresh).map(d=>{ const x = Object.assign({}, d); delete x.deletedAt; return x; });
  if(!decks.length && removed.length){ decks = removed.splice(0).map(d=> Object.assign({}, d)); }
  return {decks, removed, deleteRemote, dropTombs, seen: nextSeen};
}
function deckSyncColMissing(error){ if(!error) return null; const m = String(error.message || '');
  if(error.code === 'PGRST204' || error.code === '42703' || /column/i.test(m)){ if(/deleted_at/i.test(m)) return 'deleted_at'; if(/looks/i.test(m)) return 'looks'; }
  return null; }
function fix3AuthSpot(){ const from = (typeof currentTab !== 'undefined' && currentTab !== 'profile') ? currentTab : (fix3AuthReturn && fix3AuthReturn.tab) || null;
  return from ? {tab: from, sub: typeof playSubTab !== 'undefined' ? playSubTab : null, map: typeof conquestSelectedMap !== 'undefined' ? conquestSelectedMap : null} : null; }
function hideSignInBanner(){ const b = document.getElementById('signInBanner'); if(b) b.remove(); document.body.classList.remove('has-signin-banner'); stackLater(); }
function loadRatingLocal(){
  try{ const raw = localStorage.getItem('bramblewood_arena_rating'); if(raw) return Number(raw)||RANK_MEAN; }catch(e){}
  return RANK_MEAN;
}
function saveCurrencies(skipCloudPush){ let t = null; try{ const s = JSON.stringify(myCurrencies); localStorage.setItem('bramblewood_arena_currencies', s); t = s; }catch(e){}
  try{ if(typeof cheat2OnWalletSave === 'function') cheat2OnWalletSave(myCurrencies, t, !!skipCloudPush); }catch(e){}
  walletSaved(t);
  if(!skipCloudPush) cloudPushCurrencies(); }
function staminaSteps(key, max){ try{ return Math.max(0, Math.min(max, parseInt(localStorage.getItem(key)||'0', 10) || 0)); }catch(e){ return 0; } }
function an36Hammer(){ if(reducedMotion() || fxLevel() === 'none') return; const e = document.createElement('i'); e.className = 'an36 an36-hammer'; e.setAttribute('aria-hidden', 'true'); document.body.appendChild(e); setTimeout(()=> e.remove(), 1320); }
function saveEnergyState(s){ if(s && s.ui17Inf) return;   try{ localStorage.setItem(ENERGY_KEY, JSON.stringify(s)); }catch(e){} }
function ui17InfiniteEnergy(){ try{ return ui17InfEnergyStored() && adminModeEnabled === true && adminAllowed(); }catch(e){ return false; } }
function htmlOnce(el, html){ if(el && el._html !== html){ el._html = html; el.innerHTML = html; } }
function refreshEnergyHud(){
  const s = settleEnergy();
  const nextMs = msUntilNextEnergyTick();
  const ico = '<span class="energy-ico">⚡</span>';
  const clock = ms=>{ const sec = Math.max(0, Math.ceil(ms/1000)), h = Math.floor(sec/3600), m = Math.floor(sec%3600/60), ss = sec%60; return h ? `${h}:${String(m).padStart(2,'0')}:${String(ss).padStart(2,'0')}` : `${String(m).padStart(2,'0')}:${String(ss).padStart(2,'0')}`; };
  const html = s.ui17Inf ? `<span class="ui17-inf" title="${escapeAttr(TX('ui.ui17-inf-energy'))}">∞</span>${ico}`   : `${s.current}/${energyMax()}${ico}${s.current < energyMax() && nextMs != null ? `<span class="energy-next"> ${clock(nextMs)}</span>` : ''}`;
  const low = s.current < ENERGY_COST.skirmish;
  [['energyPill','energyPillText'], ['energyPillPlay','energyPillPlayText']].forEach(([pillId, textId])=>{
    const pill = document.getElementById(pillId);
    const textEl = document.getElementById(textId);
    htmlOnce(textEl, html);
    if(pill) pill.classList.toggle('energy-low', low);
  });  try{ refreshEnergyButtons(); nav3Coins(); }catch(e){}
}
function statsAtLevel(d, L){
  if((L|0) < cardBaseLevel(d)){ const ov0 = d.levelStats && (d.levelStats[0] || d.levelStats['0']); const r = v=> v==null ? v : Math.max(v > 0 ? 1 : 0, Math.round(v * 0.85));
    return {attack: ov0 && ov0.attack != null ? ov0.attack : r(d.attack), health: ov0 && ov0.health != null ? ov0.health : r(d.health)}; }
  const cap = cardMaxLevel(d) === 10 ? 11 : cardMaxLevel(d);
  const base = cardBaseLevel(d), lv = Math.max(base, Math.min(cap, L|0));
  const ov = d.levelStats && (d.levelStats[lv] || d.levelStats[String(lv)]);
  if(ov) return {attack: ov.attack!=null ? ov.attack : d.attack, health: ov.health!=null ? ov.health : d.health};
  const row = lv > base ? forgeCurveOf(d).rows[lv] : null;
  return {attack: row ? row.attack : d.attack, health: row ? row.health : d.health};
}
function isHatchling(id){ return hatchlingIds().has(id) && !((typeof myCardLevels !== 'undefined' && myCardLevels && myCardLevels[id]) > 0); }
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
function copyModelSyncAll(){ Object.keys(myCardCopies || {}).forEach(id=>{ try{ copyModelSync(id); }catch(e){} }); }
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
function materializeCopies(id, n){
  const a = myCardCopies[id] = myCardCopies[id] || []; if(a.length >= n) return false;
  while(a.length < n) a.push({foil:false, m:1, uid: newCopyUid(), level: copyBaseLevelOf(id)});
  copyModelSync(id); saveCardCopies(); return true;
}
function applyForgeTierEdits(ed){
  ed = ed || {};
  FORGE_TIERS.forEach((t, i)=>{ const d = FORGE_TIERS_DEFAULT[i], e = ed[t.tier] || {}; if(!d.cost) return; const num = (v, dv)=> (v != null && v !== '' && isFinite(+v)) ? Math.max(0, Math.round(+v)) : dv;
    t.cost = {gold: num(e.gold, d.cost.gold), dust: num(e.dust, d.cost.dust)}; t.strange = num(e.strange, d.strange || 0); t.map = num(e.map, d.map); });
}
function saveMyCharacter(){ if(deckDraftActive()) return markDeckDirty(); try{ localStorage.setItem('bramblewood_arena_character', myCharacterId); }catch(e){} if(typeof syncActiveDeckFromGlobals==='function') syncActiveDeckFromGlobals(); }
function ed2Mini(){
  const box = document.getElementById('ed2Mini'); if(!box) return;
  const defs = getCardDefs(), wait = [0,0,0,0,0], el = {};
  Object.entries(myDeckCounts).forEach(([id, n])=>{ const d = defs[id]; if(!d || !(n > 0)) return; wait[Math.min(4, d.wait|0)] += n; const k = atkElementOf(d); if(k) el[k] = (el[k] || 0) + n; });
  const max = Math.max(1, ...wait), lead = defs[myLeaderId], said = wait.map((n, i)=> (i === 4 ? '4+' : i) + ': ' + n).join(', ');
  const marks = `<span class="ed2-curve" role="img" aria-label="⏳ ${said}" title="⏳ ${said}">${wait.map((n, i)=> `<i><b class="${n ? '' : 'is-0'}" style="height:${n ? Math.max(4, Math.round(n / max * 28)) : 2}px"></b><small>${i === 4 ? '4+' : i}</small></i>`).join('')}</span><span class="ed2-els">${Object.entries(el).map(([k, n])=> `<span class="ed2-el">${ATK_ELEM_GLYPH[k]}${n}</span>`).join('')}</span>`;
  box.innerHTML = `${lead ? `<button type="button" class="ed2-lead" aria-label="${escapeAttr(lead.name)}" title="${escapeAttr(lead.name)}">${cardIcoHTML(lead, true)}</button>` : ''}${marks}`;
  const top = document.getElementById('ed2Head'); if(top) top.innerHTML = marks;
  const b = box.querySelector('.ed2-lead'); if(b) b.onclick = ()=> openLoadoutPicker('leader');
}
function genDeckId(){ return genUUID(); }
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
function setMainDeck(id){ if(!myDecks.find(d=> d.id===id)) return; mainDeckId = id; try{ localStorage.setItem('bramblewood_arena_main_deck', id); }catch(e){} }
function heroLevelFromXp(xp){ let L = 1, left = xp; while(L < HERO_MAX_LEVEL && left >= heroXpToNext(L)){ left -= heroXpToNext(L); L++; } return {level:L, into:left, need: L < HERO_MAX_LEVEL ? heroXpToNext(L) : 0}; }
function heroSkillDef(key){ return [...PASSIVE_DEFS, ...ACTIVE_PRESETS].find(p=> p.key===key); }
function gemEnchant(k){ const p = gemParts(k).filter(x=> ENCHANTS[x]); if(!p.length) return null;
  const o = {atk:0, hp:0}; p.forEach(x=>{ const e = ENCHANTS[x]; o.atk += e.atk || 0; o.hp += e.hp || 0; if(e.fx) o.fx = Object.assign({}, o.fx || {}, e.fx); }); return o; }
function migrateEnchantsToSockets(){
  let done = false; try{ done = localStorage.getItem(SOCKETS_MIGRATED_KEY) === '1'; }catch(e){}
  if(done) return 0; let moved = 0;
  Object.keys(myCardEnchants || {}).forEach(id=>{ const kind = myCardEnchants[id]; if(!ENCHANTS[kind]) return;
    let d = null; try{ d = (typeof copyBaseDef === 'function' && copyBaseDef(id)) || getCardDefs()[id]; }catch(e){ d = null; }
    const a = myCardCopies[id] || [], i = a.length ? bestCopyIdx(id) : -1, c = i >= 0 ? a[i] : null;
    if(d && cardHasSocket(d) && c && c.uid && !copySocketGem(id, c.uid)){ (myCardSockets[id] = myCardSockets[id] || {})[c.uid] = kind; moved++; }
    else { const st = materiaStore(); st[kind] = (st[kind]||0) + 1; saveMateria(); } });
  myCardEnchants = {}; saveCardEnchants(); saveCardSockets();
  try{ localStorage.setItem(SOCKETS_MIGRATED_KEY, '1'); }catch(e){}
  return moved;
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
function liveRoundSend(m, before, events, over){
  let s = ''; try{ s = JSON.stringify({n: m.round, events, over: !!over, after: {players: m.players, coinPid: null}}); }catch(e){ return; } if(s.length + before.length > LIVE_ROUND_MAX) return;
  const p = JSON.parse(s); p.before = JSON.parse(before); try{ liveMatchSub.send({type:'broadcast', event:'round', payload: p}); }catch(e){} standsSend(m, 'blows', p); }
function liveBound(v, k, d, list, num){
  if(typeof v === 'number'){ const M = /uid|^(hp|maxHp|dmg|amount|total|atk|attack|health|round|left|until|shellUntil)$/i.test(k) ? 1e7 : /^(count|n|tokens|times|stack|cols|copies)$/.test(k) ? Math.min(99, num) : num; return Number.isFinite(v) ? Math.max(-M, Math.min(M, v)) : 0; }
  if(typeof v === 'string') return v.slice(0, 120); if(!v || typeof v !== 'object') return v; if(d > 8) return null;
  if(Array.isArray(v)) return v.slice(0, list).map(x=> liveBound(x, k, d + 1, list, num));
  const o = {}; Object.keys(v).slice(0, 400).forEach(q=>{ o[q] = liveBound(v[q], q, d + 1, list, num); }); return o; }
function pzRegisterSave(){ const Z = typeof BramblewoodPuzzle !== 'undefined' ? BramblewoodPuzzle : null; if(Z && !PROGRESS_KEYS.includes(Z.KEY)){ PROGRESS_KEYS.push(Z.KEY); PROGRESS_MERGE_KEYS[Z.KEY] = Z.merge; } }
function expeditionSaveChanged(k){ try{ const f = typeof SYNC3_RELOAD !== 'undefined' && SYNC3_RELOAD[k]; if(f) f(); }catch(e){}   try{ if(k === EXP_SAVE_KEY && typeof expeditionOnSaveChanged === 'function') expeditionOnSaveChanged(); }catch(e){} }
function progressPullDecision(o){
  if(!o.hasRow) return 'push';
  if(o.shrinkOk) return 'push';
  if(o.cloudScore > o.localScore) return 'pull';
  if(o.localScore > o.cloudScore) return 'push';
  return o.cloudAt > o.localAt ? 'pull' : 'push';
}
function sf1Prints(d){ const k = {}; PROGRESS_KEYS.forEach(n=>{ k[n] = typeof d[n] === 'string' ? sf1Print(d[n]) : ''; }); return k; }
function progressReload(){
  try{ myHero = loadHero(); }catch(e){}
  try{ myDiscoveredCardIds = new Set(JSON.parse(localStorage.getItem(DISCOVERED_KEY)||'[]')); }catch(e){}
  mySeenCardIds = null;
  try{ reloadCardSockets(); myMateria = JSON.parse(localStorage.getItem('bramblewood_materia_v1')||'null'); invalidateCardDefs(); }catch(e){}
  try{ codexReloadSticky(); }catch(e){}
  try{ cos2Boot(); }catch(e){}
}
function storyBeforeFight(){ try{ document.querySelectorAll('#toastHost .toast').forEach(t=>{ if(t._q.road && !toastUrgent(t._q.kind)) toastCut(t); }); clearTimeout(toastTimer); toastTimer = setTimeout(toastTurn, 1500);   if(window.StoryUI && StoryUI.dismiss) StoryUI.dismiss('fight'); storyClearDock(); }catch(e){} }
function dlgResultsUp(){ return !!document.querySelector('.winloss-overlay'); } function stackLater(){ if(stackQueued) return; stackQueued = setTimeout(()=>{ stackQueued = 0; stackSync(); }, 60); }
function playDialogue(id, opts){
  opts = opts || {};
  const script = dialogueScript(id); if(!script) return Promise.resolve(null);
  if(opts.once && loadDialogueFlags()['seen:'+id]) return Promise.resolve(null);
  if(opts.expand) expandDialogueDock();
  if(dialoguesPending.has(id)) return Promise.resolve(null);
  if(!opts.force && dialogueLastPlayed[id] && Date.now() - dialogueLastPlayed[id] < DIALOGUE_REPEAT_MS) return Promise.resolve(null);
  dialoguesPending.add(id);
  const tip = /^ex-tut:/.test(id); let at = '', gone = false; if(tip) queueMicrotask(()=>{ at = dlgTipKey(); });
  const fight0 = typeof matchState !== 'undefined' && matchState && !matchState.over ? matchState : null, map0 = !fight0 && dlgMapNow();
  const stale = ()=> fight0 ? matchState !== fight0 || !!fight0.over : !!(map0 && dlgMapNow() && dlgMapNow() !== map0);
  const run0 = async ()=>{
    if(stale()){ if(opts.onDone) opts.onDone([]); return {replies:[], interrupted:true}; }
    dlgStale = stale;
    if(tip && dlgTipKey() !== at){ gone = true; if(typeof expTutAsked !== 'undefined') expTutAsked.delete(id.slice(7));   if(opts.onDone) opts.onDone([]); return null; }
    const epoch0 = dialogueEpoch;
    dialogueLastPlayed[id] = Date.now();
    const staged = opts.stage ? await storyStagePlay(script, id) : 0;
    if(staged < 0){ if(opts.onDone) try{ opts.onDone([]); }catch(e){} return {replies:[], interrupted:true}; }
    if(staged && staged >= script.lines.length){ if(opts.once) setDialogueFlag('seen:'+id, true); if(opts.onDone) try{ opts.onDone([]); }catch(e){} return {replies:[]}; }
    const dock = dialogueDock();
    if(opts.expand) expandDialogueDock();
    if(tip) dlgTipPlace(true);
    if(dialogueDockCollapsed){ const chipB = document.querySelector('#dialogueDock .dlg-chip b'); if(chipB) chipB.textContent = String(Math.min(9, (+chipB.textContent || 0) + 1)); }
    const replies = [];
    const byLabel = {}; script.lines.forEach((l,i)=>{ if(l.label) byLabel[l.label] = i; });
    let i = staged, guard = 0;
    while(i < script.lines.length && guard++ < 50 && epoch0 === dialogueEpoch){
      while(window.StoryUI && StoryUI.staging && StoryUI.staging()) await sleep(250);
      if(epoch0 !== dialogueEpoch) break;
      const line = script.lines[i];
      const sp = speakerFor(line.who);
      const b = document.createElement('div');
      b.className = 'dlg-line' + (line.options ? ' dlg-to-you' : '');
      b.innerHTML = `${speakerPortraitHTML(sp)}<div class="dlg-body"><div class="dlg-name">${escapeHtml(sp.name)}</div><div class="dlg-text">${escapeHtml(line.text)}</div></div>`;
      while(epoch0 === dialogueEpoch && dlgHeld()) await sleep(250);
      if(stale()) dialogueEpoch++;
      if(epoch0 !== dialogueEpoch) break;
      dock.appendChild(b);
      while(dock.children.length > dialogueMaxLines()) dock.firstElementChild.remove();
      const st = window.StoryUI ? StoryUI.line(b, line, {id, sp, script}) : null;
      if(!st && hasGsap()) gsap.from(b, {x: -40, opacity: 0, duration: .35, ease: 'power3.out'});
      if(opts.onLine) try{ opts.onLine(i, document.getElementById('dialogueDock')); }catch(e){}
      if(!st) try{ fxHook('dialogueLine', b, line, id); }catch(e){}
      let next = i+1;
      if(line.options){
        const choice = await new Promise(resolve=>{
          const row = document.createElement('div'); row.className = 'dlg-replies';
          const replyMs = Math.round(DIALOGUE_REPLY_MS * dialogueSpeedMul()), replyS = Math.ceil(replyMs/1000);
          row.innerHTML = line.options.map((o,k)=> `<button type="button" class="btn small dlg-reply" data-k="${k}">${escapeHtml(o.label)}</button>`).join('') + `<span class="dlg-timer" title="Answer within ${replyS} seconds (the clock waits while you point at or focus the replies)"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15"></circle></svg><b>${replyS}</b></span>`;
          b.querySelector('.dlg-body').appendChild(row);
          const ring = row.querySelector('circle'), num = row.querySelector('.dlg-timer b');
          let used = 0, last = Date.now(), hover = false;
          row.addEventListener('pointerenter', ()=>{ hover = true; }); row.addEventListener('pointerleave', ()=>{ hover = false; });
          const tick = setInterval(()=>{ const now = Date.now(), paused = hover || row.contains(document.activeElement) || dlgHeld(); if(!paused) used += now - last; last = now; row.classList.toggle('is-paused', paused);
            if(tip && epoch0 === dialogueEpoch && dlgTipKey() !== at){ gone = true; dialogueEpoch++; }
            if(epoch0 !== dialogueEpoch){ clearInterval(tick); resolve(null); return; }   const left = Math.max(0, replyMs - used); num.textContent = Math.ceil(left/1000); ring.style.strokeDashoffset = String(94.2 * (1 - left/replyMs)); if(!left){ clearInterval(tick); resolve(null); } }, 250);
          row.querySelectorAll('.dlg-reply').forEach(btn=> btn.onclick = ()=>{ clearInterval(tick); resolve(line.options[+btn.dataset.k]); });
        });
        if(epoch0 !== dialogueEpoch){ b.querySelector('.dlg-replies') && b.querySelector('.dlg-replies').remove(); break; }
        if(tip){
          b.remove(); if(!choice){ if(opts.onAfk) opts.onAfk(); return {replies, afk:true}; }
          replies.push(choice.label); if(choice.goto && byLabel[choice.goto] != null) next = byLabel[choice.goto]; i = next; continue;
        }
        if(!choice){
          b.querySelector('.dlg-replies') && b.querySelector('.dlg-replies').remove(); b.classList.remove('dlg-to-you');
          const bye = document.createElement('div'); bye.className = 'dlg-line';
          bye.innerHTML = `${speakerPortraitHTML(sp)}<div class="dlg-body"><div class="dlg-name">${escapeHtml(sp.name)}</div><div class="dlg-text">${escapeHtml(afkLineFor(line.who))}</div></div>`;
          dock.appendChild(bye); if(!(window.StoryUI && StoryUI.line(bye, {who: line.who, text: afkLineFor(line.who)}, {id, sp, script})) && hasGsap()) gsap.from(bye, {x: -40, opacity: 0, duration: .35, ease: 'power3.out'});
          try{ fxHook('dialogueAfk', bye); }catch(e){}
          while(dock.children.length > dialogueMaxLines()) dock.firstElementChild.remove();
          await dialogueWait(2600);
          Array.from(dock.children).forEach(el=>{ if(hasGsap()) gsap.to(el, {opacity:0, x:-30, duration:.3, onComplete:()=> el.remove()}); else el.remove(); });
          if(opts.onAfk) try{ opts.onAfk(); }catch(e){}
          return {replies, afk:true};
        }
        if(choice.act) setTimeout(()=> performDialogueAct(choice.act), 700);
        const reply = document.createElement('div');
        reply.className = 'dlg-line dlg-mine';
        reply.innerHTML = `<div class="dlg-body"><div class="dlg-name">You</div><div class="dlg-text">${escapeHtml(choice ? choice.label : '…')}</div></div><span class="dlg-portrait dlg-me">${avatarHTML(loadAvatar(), 34)}</span>`;
        b.querySelector('.dlg-replies').remove();
        b.classList.remove('dlg-to-you');
        dock.appendChild(reply);
        if(window.StoryUI) StoryUI.mine(reply);
        if(hasGsap()) gsap.from(reply, {x: 40, opacity: 0, duration: .3, ease: 'power3.out'});
        while(dock.children.length > dialogueMaxLines()) dock.firstElementChild.remove();
        replies.push(choice ? choice.label : '…');
        const target = choice ? choice.goto : line.silent;
        if(target && byLabel[target]!=null) next = byLabel[target];
        await dialogueWait(DIALOGUE_GAP_MS * dialogueSpeedMul());
      } else {
        if(line.act) setTimeout(()=> performDialogueAct(line.act), 600);
        if(!(await dialogueWait(Math.max(dialogueReadMs(line.text), st ? st.ms + 1200 * dialogueSpeedMul() : 0))) && i + 1 < script.lines.length) await dialogueWait(DIALOGUE_GAP_MS * dialogueSpeedMul());
        if(line.goto && byLabel[line.goto]!=null) next = byLabel[line.goto];
        if(line.goto === '__end') next = script.lines.length;
      }
      i = next;
    }
    const whole = epoch0 === dialogueEpoch; if(whole && opts.once) setDialogueFlag('seen:'+id, true);
    if(whole && !tip) await dialogueWait(1800 * dialogueSpeedMul());
    Array.from(dock.children).forEach(el=>{ if(hasGsap()) gsap.to(el, {opacity:0, x:-30, duration:.3, onComplete:()=> el.remove()}); else el.remove(); });
    if(opts.onDone) try{ opts.onDone(replies); }catch(e){}
    return whole ? {replies} : {replies, interrupted:true};
  };
  const run = async ()=>{ try{ return await run0(); } finally { dialoguesPending.delete(id); try{ if(window.StoryUI) StoryUI.end(id); }catch(e){} dlgStale = null;   if(tip){ dlgTipPlace(false); const h = document.getElementById('playSubBody'); if(gone && h && currentTab === 'play' && playSubTab === 'expedition' && !matchState) renderExpeditionSubTab(h);   } } };
  const p = dialogueQueue.then(run, run);
  dialogueQueue = p.catch(()=>{});
  return p;
}
function storyWindowUp(){ try{ return [...document.querySelectorAll('.map-veil, .fxg-title-stage, .winloss-overlay, #deckSwapOverlay, .modal-overlay, .ds2-overlay, #packOpenOverlay, .rr-stage, [role="dialog"]:not(.sty-stage)')].some(e=> !e.hidden && !e.closest('[hidden]') && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'); }catch(e){ return false; } }
async function s1lWhenFree(map, hold){ for(let i = 0; i < 75; i++){ if(currentTab !== 'play' || playSubTab !== 'conquest' || conquestSelectedMap !== map.id) return false; if(hold && hold()) i--; else if(!s1lBusy()) return true; await sleep(400); } return false; }
function decorShown(mapId, key, fallback){ return decorEditing() || decorRevealed(mapId, key, fallback); }
function fadeNewBang(el){
  if(!el) return; el.classList.remove('is-new');
  el.querySelectorAll('.map-spot-new').forEach(b=>{ b.classList.add('is-fading'); setTimeout(()=> b.remove(), 450); });
}
function rel2FirstMapHint(){
  try{ if(matchState || conquestSelectedMap !== 'm1' || !loadTutorial2Done() || loadDialogueFlags()['rel2_map0_hint']) return;
    const still = ()=> !['0-1', '0-2'].every(k=> loadConquestProgress().completed.includes(conquestNodeId('m1', k))); if(!still()) return;
    setDialogueFlag('rel2_map0_hint', true); setTimeout(()=> showToast(TX('ui.rel2-map0-hint'), 'ok', {tab: 'play', still}), 900);
  }catch(e){}
}
function subMapIsDark(map){ if(!map) return false; if(isCaveSubMap(map) || map.dark || DARK_MAPS.has(map.id)) return true; try{ if(isCaveMap(map)) return true; }catch(e){}
  try{ return map.nodes.some(n=> n.kind !== 'tutorial' && (n.rules || {}).dark); }catch(e){ return false; } }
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
function shieldMapOf(node){ let no = fightMapNumber(node);   const m = node && node.floor > 1 ? mapOfNode(node) : null; if(m && m.endless && !m.tower) no += (node.floor - 1) * ENDLESS_FLOOR_CURVE.floorMaps; return no; }
function shieldOverrideOf(node){
  const o = node && node.shieldOverride; if(o == null || o === '') return null;
  const raw = Array.isArray(o) ? o : [o], out = [];
  for(const v of raw.slice(0, ARMOUR_LAYER_MAX)){ const n = Math.max(0, Math.round(Number(v)||0)); if(!(n > 0)) break; out.push(n); }
  return out;
}
function roadCurveFights(map){ return (map.nodes || []).filter(n=> n.deck && Object.keys(n.deck).length && n.kind !== 'tutorial' && !/raidboss|megaraid/.test(n.kind || '')); }
function wetMap(mid){ const b = MAP_BIOME_OF[mid] || (()=>{ const m = CONQUEST_MAPS.find(x=> x.id === mid); return m && m.parent ? MAP_BIOME_OF[m.parent] : null; })(); return b === 'beach' || b === 'water' || b === 'reef'; }
function fightSerial(){ try{ return Number(localStorage.getItem(FIGHT_SERIAL_KEY)) || 0; }catch(e){ return 0; } }
function fieldRowsSeen(){ try{ return JSON.parse(localStorage.getItem(FIELD_ROWS_KEY) || '{}') || {}; }catch(e){ return {}; } }
function volcanoChanceWord(r, key){ const o = volcanoOddsOf(r, 2); if(!o) return ''; return volcanoBand(o[key]) + (r.volcano === 'even' && r[key + 'Chance'] == null ? ', and rising' : ''); }
function matchFieldUnrevealed(m){ return !!(m && m.conquestNode && fieldUnrevealedMap(m.conquestNode.mapId)); }
function res3FieldNewStore(){ try{ const o = JSON.parse(localStorage.getItem(RES3_FIELD_NEW_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; }catch(e){ return {}; } }
function simulateSkirmishVsMyDeck(){ return ensureGroup("admin").then(()=> simulateSkirmishVsMyDeck.apply(this, arguments)); }
function artReviewOf(d){ const r = d && d.artReview; return r && r.status === 'rejected' && (!r.art || r.art === artSig(d.art)) ? r : null; }
function matchUidOf(m){ if(!m) return null; if(!m.matchUid) m.matchUid = 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); return m.matchUid; }
function openSkirmishGallery(){ return ensureGroup("admin").then(()=> openSkirmishGallery.apply(this, arguments)); }
function dbpAdvanceSortFn(){ return ensureGroup("admin").then(()=> dbpAdvanceSortFn.apply(this, arguments)); }
function openDeckBuilderPopup(){ return ensureGroup("admin").then(()=> openDeckBuilderPopup.apply(this, arguments)); }
function mpClean(p){
  const arr = a=> [...new Set((Array.isArray(a) ? a : []).filter(x=> typeof x === 'string' && x))], o = {cards: arr(p && p.cards), submaps: {}, special: arr(p && p.special)};
  Object.keys((p && p.submaps) || {}).forEach(k=>{ const s = p.submaps[k];
    if(Array.isArray(s)) o.submaps[k] = arr(s);
    else { o.submaps[k] = arr(s && s.cards); o.special = arr(o.special.concat(arr(s && s.special))); } });
  return o;
}
function mapPoolIds(mapId){ return [...new Set(mapPoolTiers(mapId).flatMap(t=> t.ids))]; }
function applyCloudMapPools(top, r){
  const localAt = (mapPoolEdits[top] && mapPoolEdits[top].localAt) || 0, cloudAt = Date.parse(r.updated_at || '') || 0;
  if(localAt && localAt > cloudAt){ setTimeout(()=>{ if(cloudCardAdmin) publishMapPools(top); }, 4000); return; }
  if(r.deleted || !r.data || !r.data.pool) delete mapPoolEdits[top]; else mapPoolEdits[top] = {pool: mpClean(r.data.pool), localAt: 0};
  persistMapPools(); mpChanged();
}
function xpToNext(level){ const L = Math.max(1, level|0); return Math.round(200 + 50*(L-1) + 20*(Math.pow(1.12, L-1) - 1)); }
function pl1XpOnMap(m){ return !!m && !ARENA_FIGHT_MODES.has(m.mode); }
function res3InstallRankFlight(){ try{ if(window.FX && window.FX.E && window.FX.E.nodeRankEmblem !== res3RankEmblemFlight) window.FX.E.nodeRankEmblem = res3RankEmblemFlight; }catch(e){} }
function dopaFxLevel(){ const f = fxLevel(); return f === 'none' ? 'none' : reducedMotion() ? 'reduced' : f; }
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
function levelBadgeHTML(L){ const own = !L;
  L = L || playerLevelInfo(); if(own) ui25LastBadge = L;
  return `<div class="player-level" id="playerLevelBadge" title="${L.into} / ${L.need} XP to level ${L.level+1}">
    <span class="pl-num">⭐ Level ${L.level}</span><span class="pl-bar"><span style="width:${Math.round(L.into/L.need*100)}%"></span></span><span class="pl-xp">${L.into}/${L.need} XP</span></div>`;
}
function loadLifetimeStats(){ try{ return JSON.parse(localStorage.getItem(STATS_KEY)||'{}') || {}; }catch(e){ return {}; } }
function grantBossKitItem(){
  if(!featureUnlockedSafe('fieldkit')) return null;
  const o = loadItems(), pool = Object.keys(ITEM_DEFS).filter(id=> (o.counts[id]||0) < ITEM_CAP); if(!pool.length) return null;
  const tot = pool.reduce((t, id)=> t + (SKIRMISH_KIT_WEIGHT[id] || 1), 0); let x = Math.random() * tot, pick = pool[pool.length - 1];
  for(const id of pool){ x -= (SKIRMISH_KIT_WEIGHT[id] || 1); if(x < 0){ pick = id; break; } }
  o.counts[pick] = (o.counts[pick]||0) + 1; saveItems(o);
  return {id: pick, boss: true};
}
function rollDailyQuest(day, slot, roll){
  const r = seededRng(hashStr(`dq:${day}:${slot}:${roll}`));
  let x = r()*100, rank = 'D'; for(const k of QUEST_RANKS){ x -= QUEST_RANK_WEIGHT[k]; if(x < 0){ rank = k; break; } }
  const kinds = DAILY_QUEST_KINDS.filter(k=> !k.needs || featureUnlocked(k.needs));
  const k = kinds[Math.floor(r()*kinds.length)], goal = k.goals[QUEST_RANKS.indexOf(rank)];
  return {id:`dq-${slot}-${roll}`, slot, roll, counter:k.counter, goal, rank, label:k.label(goal)};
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
function mo1FillSlot(def){ const i = CONQUEST_MAPS.findIndex(m=> m.id === def.id); if(i < 0){ CONQUEST_MAPS.push(def); return; }
  delete def.sub; delete def.parent; delete def.entry; def.unlockAfter = CONQUEST_MAPS[i].unlockAfter; CONQUEST_MAPS[i] = def; }
function towerTargetBR(f){ return TOWER_BR_START + TOWER_BR_STEP * (f - 1); }
function c13IsAdminMap(m){ const map = typeof m === 'string' ? C13_ADMIN_SUBMAPS.find(x=> x.id === m) : m; return !!(map && map.adminOnly); }
function c13SyncAdminSubMaps(){
  let maps; try{ maps = CONQUEST_MAPS; }catch(e){ return; }
  const on = c13AdminOn();
  C13_ADMIN_SUBMAPS.forEach(def=>{
    const i = maps.indexOf(def);
    if(on && i < 0){ c13ApplyTexts(def); maps.push(def); }
    else if(!on && i >= 0){ maps.splice(i, 1);
      try{ if(conquestSelectedMap === def.id){ conquestSelectedMap = def.parent; conquestSelectedNodeKey = null; } }catch(e){} }
  });
}
function ambushMap(){ try{ return mainConquestMaps()[AMBUSH_MAP_INDEX] || null; }catch(e){ return null; } }
function applyAmbushNode(){
  const st = ambushState(), map = ambushMap(); if(!st.triggered || !map || map.nodes.some(n=> n.key === 'ambush')) return;
  const foe = st.foe || ambushFoe(), hb = foe === 'hummingbirds';
  const fixed = AMBUSH_DECKS[hb ? 'hummingbirds' : 'otters'];
  map.nodes.push(Object.assign({key:'ambush', kind:'elite', name: hb ? 'Sunfeather Ambush' : 'Rivergate Ambush', icon: hb ? '🐦' : '🦦', deck: fixed ? Object.assign({}, fixed) : (st.deck || ambushDeck(foe)), hqHp:24,
    flavor: hb ? 'A Sunfeather war-band drops out of the canopy, blades already drawn.' : 'A Rivergate shield-line rises out of the shallows, right across your path.',
    rewardTokens:['factionGrowth'], rewards:{first:{gold:160, dust:195}}  , requires: [], floating: true, ambush:true, optional: true, fixedPos: st.pos || null, faction: foe}, AMBUSH_HARD[hb ? 'hummingbirds' : 'otters'] || {}));
}
function jumperState(){ try{ const s = JSON.parse(localStorage.getItem(JUMPER_KEY) || '{}') || {}; s.arrived = s.arrived || {}; return s; }catch(e){ return {arrived:{}}; } }
function roadEnderKind(i){ if(i === 0) return 'skirmish'; if(i < 5) return 'elite'; if(i % 20 === 0) return 'worldboss'; if(i >= 50 && i % 10 === 0) return 'finalboss'; if(i % 5 === 0) return 'boss'; return 'miniboss'; }
function mo1OldOpen(p, chain, oldKeys, base){
  chain = chain || MO1_OLD_CHAIN;
  const done = new Set(p.completed || []), at = p.clearedAt || {}, memo = {};
  const cleared = id=>{ const m = CONQUEST_MAPS.find(x=> x.id === id), f = m ? m.nodes.filter(n=> !(oldKeys && oldKeys[id]) || oldKeys[id].includes(n.key)).filter(n=> baseKind(n.kind || '') !== 'raidboss' && n.kind !== 'tutorial' && !(n.chance > 0) && !n.secret && !n.ambush) : [];
    return f.length > 0 && f.every(n=> done.has(conquestNodeId(id, n.key))); };
  const open = id=>{ if(base && base.includes(id)) return true; if(id in memo) return memo[id]; memo[id] = false; const c = chain[id], m = CONQUEST_MAPS.find(x=> x.id === id); if(!c || !m) return false;
    let ok = m.nodes.some(n=> done.has(conquestNodeId(id, n.key)));
    if(!ok && c.length === 1) ok = !c[0] || (open(c[0]) && cleared(c[0]));
    else if(!ok){ const [host, after, gate, days] = c; ok = open(host) && (!gate || cleared(gate)) && (!after || done.has(conquestNodeId(host, after)));
      if(ok && days && after){ const t = at[conquestNodeId(host, after)]; if(t && Date.now() - t < days * 86400000) ok = false; } }
    return (memo[id] = ok); };
  return Object.keys(chain).filter(open);
}
function startMapMovers(canvas, map, decor){
  const token = ++mapMoverToken;
  const biome = MAP_BIOMES[MAP_BIOME_OF[map.id]] || MAP_BIOMES.forest;
  if(!hasGsap() || !canvas) return;
  const spots = decor.filter(d=> d.cls==='map-small' || d.cls==='map-tree').map(d=> ({x:d.x, y:d.y - (d.cls==='map-tree' ? 4 : 1.5)}));
  const mv = biome.mover;
  for(let i=0;i<mv.n;i++){
    const el = document.createElement('span');
    el.className = 'map-mover mv-'+mv.kind; el.textContent = mv.emoji; el.style.fontSize = (mv.kind==='firefly' ? 10 : 15)+'px';
    const saved = (mapMoverPos[map.id] = mapMoverPos[map.id] || [])[i];
    const start = saved ? {x:saved.x, y:saved.y} : (spots.length ? spots[Math.floor(Math.random()*spots.length)] : {x:20+Math.random()*60, y:20+Math.random()*60});
    mapMoverPos[map.id][i] = start;
    el.style.left = start.x+'%'; el.style.top = start.y+'%';
    canvas.appendChild(el);
    moverLoop(el, spots, mv.kind, token, start, mapMoverPos[map.id], i, !!saved);
  }
}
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
function mapStageClass(id){ const art = MAP_ART_ALIAS[id]; return `conquest-layout map-theme-${id}${art ? ' map-theme-' + art : ''}${MAP_ART_IDS.has(art || id) ? ' has-map-art' : ''}`; }
function loadLastMap(){ try{ const o = JSON.parse(localStorage.getItem(LAST_MAP_KEY) || 'null'); return o && typeof o.map === 'string' ? o : null; }catch(e){ return null; } }
function bal24Mark(key){ return ((BAL24_PRO_MARKS && BAL24_PRO_MARKS.marks) || {})[key] || null; }
function proEntriesOf(ent){
  if(!ent) return []; let e = ent._skirm; if(e !== undefined) return e || [];
  const list = skirmDecksOf(ent), out = [];
  if(list.length){ const key = String(list[0].id).replace(/-B?PRO-\d+$/, '') + '-SK';
    out.push({id: key, name: key, level: list[0].level != null ? list[0].level : 1, leaders: [], deck: Object.assign({}, list[0].deck || {}), skirm: true, decks: list}); }
  const weak = skirmWeakDecksOf(ent);
  if(weak.length){ const key = String(weak[0].id).replace(/-WPRO-\d+$/, '') + '-WK';
    out.push({id: key, name: key, level: weak[0].level != null ? weak[0].level : 1, leaders: [], deck: Object.assign({}, weak[0].deck || {}), skirm: true, weak: true, decks: weak}); }
  Object.defineProperty(ent, '_skirm', {value: out.length ? out : null, enumerable: false, writable: true}); return out;
}
function proLinkFor(key){ try{ return (BW.packed ? BW_SITE : location.origin + location.pathname) + '#pro=' + encodeURIComponent(key); }catch(e){ return '#pro=' + key; } }
function isNodeVisible(map, node, index, progress){
  if(ambushLocksNode(map, node)) return false;
  if(node.chance > 0 && !adminModeEnabled){ const nid = conquestNodeId(map.id, node.key); if(!progress.completed.includes(nid) && !(progress.found||[]).includes(nid)) return false; }
  if(tutSideNodeGated(map, node)) return false;
  if(!map.sequential) return true;
  if(Array.isArray(node.requires)){
    if(node.requires.length===0) return true;
    return node.requires[nodeNeedsAllLinks(node) ? 'every' : 'some'](reqKey => {
      const reqNode = map.nodes.find(n=>n.key===reqKey);
      if(reqNode && reqNode.kind==='tutorial') return reqNode.stage === 2 ? loadTutorial2Done() : loadTutorialDone();
      return progress.completed.includes(conquestNodeId(map.id, reqKey));
    });
  }
  if(index===0) return true;
  const prevNode = map.nodes[index-1];
  return progress.completed.includes(conquestNodeId(map.id, prevNode.key));
}
function mapRoadGeom(map, positions, j, i){
  const A = positions[j], B = positions[i], dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1;
  const blocked = positions.some((P, k)=>{ if(k===i || k===j || (map.nodes[k] && map.nodes[k].ambush)) return false; const t = ((P.x-A.x)*dx + (P.y-A.y)*dy) / (L*L); if(t < 0.08 || t > 0.92) return false; return Math.abs((P.x-A.x)*dy - (P.y-A.y)*dx) / L < 4.5; });
  if(!blocked) return {blocked: false, cx: (A.x+B.x)/2, cy: (A.y+B.y)/2};
  const nx = -dy / L, ny = dx / L, bow = Math.min(18, 6 + L*0.18);
  return {blocked: true, cx: (A.x+B.x)/2 + nx*bow*(ny > 0 ? -1 : 1), cy: (A.y+B.y)/2 + ny*bow*(ny > 0 ? -1 : 1)};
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
function layoutNodePositions(nodes, mapId){
  const perRow = nodes.length<=4 ? nodes.length : Math.ceil(Math.sqrt(nodes.length*1.6));
  const rows = Math.ceil(nodes.length / Math.max(1,perRow));
  const scatter = mapId !== 'm1';
  return nodes.map((n,i)=>{
    const row = Math.floor(i/perRow);
    let col = i%perRow;
    if(row%2===1) col = perRow-1-col;
    const colCount = Math.min(perRow, nodes.length - row*perRow) || perRow;
    const xPad = 9, yPad = 16;
    let x = colCount<=1 ? 50 : xPad + (col/(perRow-1||1))*(100-2*xPad);
    let y = rows<=1 ? 50 : yPad + (row/(rows-1||1))*(100-2*yPad);
    if(scatter){
      const h = hashStr(`${mapId}:${legacyNodeKey(mapId, n.key)}`);
      const jx = ((h % 2000) / 1000) - 1;
      const jy = ((Math.floor(h/2000) % 2000) / 1000) - 1;
      x = Math.max(6, Math.min(94, x + jx*13));
      y = Math.max(10, Math.min(90, y + jy*11));
    }
    return {x, y};
  });
}
function dungeonDayIndex(t){ const d = new Date(t || Date.now()); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); }
function saveDungeonTickets(s){ try{ localStorage.setItem(DUNGEON_TICKETS_KEY, JSON.stringify(s)); }catch(e){} }
function dungeonTicketsLeft(){ return loadDungeonTickets().n; }
function dungeonGoldLeavesPreview(mapId, node){
  if(!node || !node.floor) return null; const map = CONQUEST_MAPS.find(m=> m.id === mapId); if(!isDailyDungeonMap(map)) return null;
  const first = node.floor > dungeonBestFloor(mapId), n = dungeonGoldLeavesFor(mapId, node.floor, first), every = dungeonGoldLeavesFor(mapId, node.floor, false);
  if(!n) return null;
  return {n, label: first ? (every ? `${n} Gold Leaves: 10 for the first clear, and ${every} for every clear` : '10 Gold Leaves for the first clear') : `${n} Gold Leaves for every clear`};
}
function gdPlayerOpen(id){ try{ if(!CoopM) return false; if(!id) return gdOpenTypes().length > 0; const d = CoopM.DUNGEONS[id]; if(!d) return false;
  if(dungeonsAdminView()) return true; if(d.preview || !tutorialFullyDone()) return false; return mapsPassed() >= (id === 'hollow' ? GD_OPEN_AFTER_MAP : d.mapNumber == null ? Infinity : d.mapNumber); }catch(e){ return false; } }
function freeRetryLost(){ try{ return JSON.parse(localStorage.getItem(FREE_RETRY_KEY) || '[]'); }catch(e){ return []; } }
function tierNum(n){ return n > 40 ? 3 : n >= 21 ? 2 : 1; }
function cqBarPlace(mainEl, row){
  if(!row.isConnected || currentTab !== 'play') return;
  const rect = q=>{ const e = document.querySelector(q), r = e && e.getClientRects()[0]; return r && r.height && r.top < 240 ? r : null; };
  const lay = mainEl.parentElement, n5 = rect('#n5Ctrls'), ctr = n5 || rect('.topbar-wrap'), wide = innerWidth >= 900 && !!n5;
  const left = lay.offsetLeft + 10, right = wide ? n5.left - 12 : lay.offsetLeft + lay.offsetWidth - 10;
  Object.assign(row.style, {left: left + 'px', width: Math.max(0, right - left) + 'px', top: (wide ? 6 : (ctr ? ctr.bottom : 0) + 6) + 'px'});
  row.classList.toggle('is-tight', wide && right - left < 500);
  mainEl.style.setProperty('--cq-head', Math.round(Math.max(row.getBoundingClientRect().bottom - mainEl.getBoundingClientRect().top, wide ? 52 : 0) + 8) + 'px');
}
function fxaud2InMatch(){ try{ const w = document.getElementById('appWrap'); return !!(w && w.classList.contains('in-match')); }catch(e){ return false; } }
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
function starterDeckCardIds(){
  const cfg = (typeof tutorialCfg !== 'undefined' && tutorialCfg) || STARTER_CFG_DEFAULT, out = new Set();
  ['starterShared', 'starterOtters', 'starterHummingbirds', 'starterBoth', 'starterFiller'].forEach(k=> Object.keys(cfg[k] || STARTER_CFG_DEFAULT[k] || {}).forEach(id=> out.add(id)));
  return out;
}
function noteGainedForSwap(id, source){
  try{
    if(SWAP_SKIP_SOURCES.has(source) || adminModeEnabled) return;
    if(swapOffersShown() >= SWAP_OFFERS_MAX || !swapTutorialDone()) return;
    if(!dominatedDeckCard(id)) return;
    queueDeckSwap({id, natural:true, strict:true});
  }catch(e){}
}
function mapStopFaceHTML(map, node, progress, done){
  let id = null; const tick = done ? '<i class="map-node-tick" aria-hidden="true">✓</i>' : '';
  try{ if(!node.tower && !map.endless && (conquestDeckRevealed(map, node, progress) || leadersShownFor(node, map.id).length)) id = skirmishLeadersOf(node, map.id)[0] || nodeShowcaseId(node); }catch(e){}
  const d = id && getCardDefs()[id];
  return d && d.art ? `<span class="map-node-ico map-node-face" data-leader="${escapeAttr(id)}">${cardIcoHTML(d, true)}</span>${tick}` : `<span class="map-node-ico">${node.icon}</span>${tick}`;
}
function mapBossWire(map, body, fresh){
  const el = document.getElementById('mapBoss'); if(!el) return;
  const open = ()=>{ const bn = mapBossNode(map); if(bn){ conquestSelectedNodeKey = bn.key; rememberLastMap(map.id, bn.key); renderConquestSubTab(body); if(mapUsesSheet(map, bn) && !mapTrailOn(map)) openMapSheet(map, bn, body); } };
  if(el.classList.contains('is-ready')){ el.addEventListener('click', open); el.addEventListener('keydown', e=>{ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); open(); } }); }
  if(!el.classList.contains('is-ready') || el.classList.contains('is-won') || !fresh) return;
  let seen = {}; try{ seen = JSON.parse(localStorage.getItem(MAP_BOSS_SEEN_KEY) || '{}') || {}; }catch(e){}
  const calm = reducedMotion(), first = !seen[map.id]; let tries = 0;
  const go = ()=>{ if(!el.isConnected || currentTab !== 'play') return;
    if(mapBossBusy()){ if(dialoguesPending.size || (window.StoryUI && StoryUI.staging && StoryUI.staging()) || ++tries < 60) return setTimeout(go, 400); return; }
    if(first){ mapBossRevealRuns++; el.classList.add(calm ? 'reveal-fade' : 'reveal-mist'); mapBossMarkSeen(seen, map.id); } };
  setTimeout(go, 700);
}
function loadRaidAttempts(){ try{ return JSON.parse(localStorage.getItem(RAID_ATTEMPTS_KEY)||'[]') || []; }catch(e){ return []; } }
function raidEditScaled(e, d){ try{ return RaidM && RaidM.migrateRaidScale ? RaidM.migrateRaidScale(e, d) : e; }catch(err){ return e; } }
function liveRaidDefs(){ return allRaidDefs().filter(d=> d.live!==false); }
function applyCloudRaidDef(id, r){
  if(r.deleted || !r.data || !r.data.def) delete raidDefEdits[id]; else raidDefEdits[id] = r.data.def;
  try{ localStorage.setItem(RAID_DEFS_KEY, JSON.stringify(raidDefEdits)); }catch(e){}
  try{ if(playSubTab==='raid' && document.getElementById('playSubBody') && !matchState) renderRaidSubTab(document.getElementById('playSubBody')); }catch(e){}
}
function net1RaidMerge(held, got){
  const seen = new Set(), out = [];
  (held || []).forEach(r=>{ if(r && r.sid && !seen.has(r.sid)){ seen.add(r.sid); out.push(r); } });
  (got || []).forEach(r=>{ if(r && r.sid && !seen.has(r.sid)){ seen.add(r.sid); out.push(r); } });
  return out.sort((a, b)=> (a.at - b.at) || (a.sid < b.sid ? -1 : a.sid > b.sid ? 1 : 0));
}
function raidHubHTML(){
  const live = liveRaidDefs(), tickets = currentRaidPoints(), next = msUntilNextRaidPointTick();
  live.forEach(def=>{ const c = RaidM.cycleOf(Date.now()); Promise.all([liveRefreshRaidParts(def.id, c), raidLastCycle(def, c)]).then(x=> x.some(Boolean)).then(ch=>{ if(ch && playSubTab==='raid' && !matchState && document.querySelector('.raid-hub')) renderRaidSubTab(document.getElementById('playSubBody')); }).catch(()=>{}); });
  const claims = live.map(def=> ({def, list: raidClaimsFor(def)})).filter(x=> x.list.length);
  return `<div class="raid-hub">
    <div class="rh-head"><h2>🐙 ${escapeHtml(TX('ui.raid-hub-title'))}</h2>${raidTicketChipHTML(tickets, next)}</div>
    ${tickets <= 0 ? `<p class="r3-hint r3-no-tickets" role="status">${escapeHtml(raidNoTicketsText())}</p>` : ''}
    ${raidTicketsHeld()   ? `<p class="r3-hint rk-use-row">${raidTicketUseBtnHTML()}</p>` : ''  }
    ${adminModeEnabled ? adminRaidTicketsHTML('hub') : ''  }
    ${claims.map(x=> `<div class="rh-claims"><b>${escapeHtml(x.def.name || x.def.id)}</b>${x.list.map((c, i)=> raidClaimRowHTML(c, i, x.def.id)).join('')}</div>`).join('')}
    <div class="rh-list">${live.map(raidHubCardHTML).join('')}</div>
  </div>`;
}
function loadTutorialDone(){ try{ return localStorage.getItem('bramblewood_arena_tutorial_done')==='1'; }catch(e){ return false; } }
function saveFactionChoice(pick){ try{ localStorage.setItem('bramblewood_arena_faction', pick); }catch(e){} }
function loadTutorialStage(){
  try{ const n = parseInt(localStorage.getItem('bramblewood_arena_tutorial_stage')||'1', 10); if(n>=1 && n<=TUTORIAL_STAGE_COUNT) return n; }catch(e){}
  return 1;
}
function expeditionCtx(){ const defs = referenceBaseDefs(), m = expeditionCtx.memo; if(m && m.defs === defs) return m; return (expeditionCtx.memo = {defs, road: BramblewoodRogue.roadFrom(mainConquestMaps(), mapPoolIds), lv10: id=>{ const b = defs[id]; return b ? statsBeyondLevel(b, Math.max(cardBaseLevel(b), EXP_LEVEL)) : null; }}); }
function expeditionGuardStart(go){
  let sn = null; try{ sn = matchState || expGuardSkip ? null : loadResumeSnapshot(); }catch(e){}
  if(!sn || !['rogue', 'raidOffline', 'coop'].includes(sn.mode)) return false; const ex = sn.mode === 'rogue';
  bwConfirm({title: TX(ex ? 'ui.ex-replace-title' : 'ui.rp1-replace-title'), body: TX(ex ? 'ui.ex-replace-body' : 'ui.rp1-replace-body'), okLabel: TX('ui.ex-replace-ok'), focusCancel: true}).then(ok=>{
    if(!ok || matchState) return; expGuardSkip = true; try{ go(); }finally{ expGuardSkip = false; } if(matchState) clearResumeSnapshot(); });
  return true;
}
function eng35Expand(e){ const L = eng35Lib(); return L && e ? L.expand(e) : e; }
function ui37FileEntry(top){ const b = ((MAP_PICKS_BASE || {}).maps || {})[top]; return b ? {yes: ui37Arr(b.yes), no: ui37Arr(b.no), t: {}, after: '', localAt: 0} : null; }
function ar1ApplyRow(mapId, r){
  const localAt = (ar1Local[mapId] && ar1Local[mapId].localAt) || 0, cloudAt = Date.parse(r.updated_at || '') || 0;
  if(localAt && localAt > cloudAt){ setTimeout(()=>{ if(cloudCardAdmin) ar1Publish(mapId); }, 4000); return; }
  if(r.deleted || !r.data) delete ar1Local[mapId]; else ar1Local[mapId] = {wants: Array.isArray(r.data.wants) ? r.data.wants : []};
  ar1Save(); try{ if(ar1Live) ar1Live.draw(); }catch(e){}
}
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
function sbEffectsOf(){ return ensureGroup("admin").then(()=> sbEffectsOf.apply(this, arguments)); }
function cePowerHTML(){ return ensureGroup("admin").then(()=> cePowerHTML.apply(this, arguments)); }
function applyCloudPackSet(r){
  const localAt = packsetState.localAt || 0, cloudAt = Date.parse(r.updated_at || '') || 0;
  if(localAt && localAt > cloudAt){ setTimeout(()=>{ if(cloudCardAdmin) packsetPublish(); }, 4000); return; }
  const d = (!r.deleted && r.data) || {}, o = x=> (x && typeof x === 'object' && !Array.isArray(x)) ? x : {};
  packsetState = {yes: packsetArr(d.yes), no: packsetArr(d.no), map: o(d.map), tyes: o(d.tyes), cuts: o(d.cuts), tiers: o(d.tiers), localAt: 0};
  packsetSave(); packIndexReset(); try{ if(packsetLive) packsetLive.draw(); }catch(e){}
}
function deckLooksAll(){
  if(myDeckLooks) return myDeckLooks;
  let o = null; try{ o = JSON.parse(localStorage.getItem(DECK_LOOKS_KEY) || 'null'); }catch(e){}
  if(!o || typeof o !== 'object'){ o = legacyDeckLooks(myDeckCounts); try{ localStorage.setItem(DECK_LOOKS_KEY, JSON.stringify(o)); }catch(e){} }
  myDeckLooks = o; return o;
}
function terrainObj(biome, tier){
  const b = TERRAIN_BIOMES[biome]; tier = Math.max(0, Math.min(3, tier|0)); if(!b || !tier) return null;
  const st = TERRAIN_TIER_STATS[tier];
  return {biome, tier, name: b.name, icon: b.icon, types: b.types.slice(), atk: st.atk, hp: st.hp, grant: tier >= 2 && b.grant ? Object.assign({}, b.grant) : null, sig: tier >= 2 ? b.sig : null};
}
function wireLeaderWidget(){
  wireLeaderDragDelegation();
  const el = document.getElementById('leaderWidget');
  if(!el || !el.classList.contains('summonable')) return;
  el.addEventListener('click', ()=> attemptSummonLeader());
}
function ribLayersOf(hq){ const mx = Math.max(0, Math.round((hq && hq.maxShield) || 0)); if(!(mx > 0)) return [];
  const L = ((hq.shieldLayers || []).map(n=> Math.max(0, Math.round(Number(n) || 0))).filter(n=> n > 0));
  return L.length && L.reduce((a, b)=> a + b, 0) === mx ? L : [mx]; }
function coin1TokenHTML(side){ const m = matchState; if(!m || m.over || !m.engine || !m.engine.coinHolder) return ''; const pid = m.liveRole === 'peer' ? m.liveCoinPid : (m.resolving && m._coinRound) || m.engine.coinHolder(); if(!pid) return '';
  if(side !== (pid === 1 ? 'A' : 'B')) return '';
  const t = escapeAttr(TX('ui.coin1-coin')); return `<span class="coin-token" title="${t}" aria-label="${t}">🪙</span>`; }
function trcMenuClose(){ try{ document.querySelectorAll('.trc-pop').forEach(x=> x.remove()); const b = document.getElementById('trcMoreBtn'); if(b) b.setAttribute('aria-expanded', 'false'); }catch(e){} }
function boardMiniOn(){ if(BOARD_MINI_FLAG) return true; try{ return localStorage.getItem('bramblewood_board_mini_v1') === '1'; }catch(e){ return false; } }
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
function fightPaletteFromCss(bf){
  const cs = getComputedStyle(bf);
  const cols = (String(cs.backgroundImage).match(/rgba?\([^)]*\)|color\(srgb[^)]*\)/g) || []).concat([cs.backgroundColor]).map(_rgbOf)
    .filter(c=> c && c[3] > .5 && c[0] + c[1] + c[2] > 24);
  return cols.length ? [cols[0], cols[cols.length - 1]] : null;
}
function firstPidOf(m, round){ return ((round == null ? m.round : round) % 2 === 0) === !(m.rogue && m.rogue.first === 1) ? 1 : 2; }
function applyBattlefieldTransform(){
  const inner = document.getElementById('battlefieldInner');
  if(!inner) return;
  inner.style.transform = battlefieldTransformCSS();
}
function boardAnimationsBusy(){
  try{
    if(inFlightFlipTimelines.some(t=> t && t.isActive && t.isActive())) return true;
    for(const t of enteringTimelines.values()) if(t && ((t.isActive && t.isActive()) || (t.paused && t.paused()))) return true;
  }catch(e){}
  return false;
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
function ui23Unhealth(d){ return d && (d.subtype === 'undead' || (d.species || []).includes('Undead') || (d.effects || {}).undead  ) ? ' is-unhealth' : ''; }
function vis4ShieldHit(el){
  if(!el || !hasGsap() || reducedMotion() || !fxAtLeast('low')) return;
  const {r} = vis4ShieldRect(el), rip = vis4ShieldRect(el, 'is-ripple').r;
  gsap.timeline({onComplete:()=> r.remove()}).to(r, {opacity:1, duration:.06}).to(r, {opacity:0, duration:.42, delay:.16, ease:'power1.in'});
  gsap.timeline({onComplete:()=> rip.remove()}).to(rip, {opacity:.9, duration:.05}).to(rip, {scale:1.12, opacity:0, duration:.5, ease:'power2.out'});
  try{ const t = el.querySelector('.card-tile') || el; t.animate([{filter:'brightness(1)'}, {filter:'brightness(1.25)'}, {filter:'brightness(1)'}], {duration:260}); }catch(e){}
}
function syncUnitLightPools(){
  const bf = document.getElementById('battlefieldEl'); if(!bf) return;
  try{ markLitFoes(bf); }catch(e){}
  try{ clipLightsToBoard(bf); }catch(e){}
  if(!bf.classList.contains('bf-lantern')){ bf.style.removeProperty('--unit-lights'); return; }
  const r = bf.getBoundingClientRect(); if(!r.width) return;
  const zoom = bf.offsetWidth ? r.width / bf.offsetWidth : 1;
  const pools = [...bf.querySelectorAll('.board-card .unit-light')].map(sp=>{ const card = sp.closest('.board-card'); const t = card && (card.querySelector('.card-tile, .mat-tile') || card); if(!t) return '';
    const b = t.getBoundingClientRect(); if(!b.width) return '';
    const x = ((b.left + b.width/2) - r.left) / zoom, y = ((b.top + b.height/2) - r.top) / zoom, k = (sp.classList.contains('ul-leader') || sp.classList.contains('ul-foelit')) ? 'leader' : 'aura';
    const rad = Math.round((k === 'leader' ? 0.85 : 2.05) * b.width / zoom), core = k === 'leader' ? 0.62 : 0.36;
    return `radial-gradient(circle ${rad}px at ${x.toFixed(0)}px ${y.toFixed(0)}px, rgba(0,0,0,${core}) 0, rgba(0,0,0,${(core + 1) / 2}) 45%, #000 100%)`; }).filter(Boolean);
  if(pools.length) bf.style.setProperty('--unit-lights', pools.join(', ')); else bf.style.removeProperty('--unit-lights');
}
function ui5TideHandFx(m, strip){
  try{
    const seen = m._ui5TideSeen || {}, now = {}, t = Date.now();
    strip.querySelectorAll('[data-handuid]').forEach(el=>{
      const uid = el.getAttribute('data-handuid'), chips = el.querySelectorAll('.tide-hand'); if(!chips.length) return;
      const on = [...chips].some(c=> c.getAttribute('data-tide-on') === '1'), prev = seen[uid];
      let anim = null, at = t;
      if(prev && prev.on === on && prev.anim && t - prev.at < 900){ anim = prev.anim; at = prev.at; }
      else if(!prev && !on) anim = 'tide-fade-out';
      else if(prev && prev.on && !on) anim = 'tide-fade-out';
      else if(prev && !prev.on && on) anim = 'tide-fade-in';
      now[uid] = {on, anim, at};
      if(anim) chips.forEach(c=>{ [c, c.parentElement && c.parentElement.classList.contains('abadge') ? c.parentElement : null, (()=>{ const bd = c.closest('.badges'); return bd && bd.children.length === 1 ? bd : null; })()].forEach(n=>{ if(!n) return; n.classList.add(anim); if(at !== t) n.style.animationDelay = '-' + (t - at) + 'ms'; }); });
    });
    m._ui5TideSeen = now;
  }catch(err){}
}
function vis5DangerPlate(bf, name, rl){
  bf.querySelectorAll('.danger-warn').forEach(x=> x.remove());
  const el = document.createElement('div'); el.className = 'danger-warn vis5-danger' + (fxAtLeast('med') && !reducedMotion() ? '' : ' is-calm'); el.setAttribute('role', 'alert');
  el.innerHTML = `<i class="dw-edge" aria-hidden="true"></i><i class="dw-sweep" aria-hidden="true"></i><div class="dw-plate"><span class="dw-sign" aria-hidden="true">⚠️</span><span class="dw-txt"><b class="dw-head">${escapeHtml(TX('ui.vis5-danger'))}</b><span class="dw-name">${escapeHtml(name)} is here!<small>${escapeHtml(rl)} · watch out</small></span></span><span class="dw-sign" aria-hidden="true">⚠️</span></div>`;
  bf.appendChild(el); setTimeout(()=> el.remove(), 1500);
  try{ SoundKit.dangerSting ? SoundKit.dangerSting() : (SoundKit.blindTone && SoundKit.blindTone()); }catch(e){}
}
function canPlayWithOffer(m, pl, hc){ return m.engine.canPlay(pl, hc.defId, hc.uid) || needsPrayerOffer(m, pl, hc); }
function playAnimWatchdog(){
  if(typeof document === 'undefined' || !hasGsap()) return;
  const w = window.__bwPlayAnimWatchdog = window.__bwPlayAnimWatchdog || {runs: 0, fixed: 0, last: null};
  w.runs++;
  const now = performance.now();
  entranceBorn.forEach((b, uid)=>{
    const tl = b.tl;
    if(!tl || enteringTimelines.get(uid) !== tl){ entranceBorn.delete(uid); return; }
    const due = b.at + ((tl.delay() || 0) + tl.totalDuration()) * 1000 + PLAY_ANIM_GRACE_MS;
    if(now < due || tl.progress() >= 1) return;
    entranceBorn.delete(uid);
    try{ tl.progress(1); }catch(e){}
    try{ if(b.el && b.el.isConnected){ b.el.classList.remove('is-entering'); gsap.set(b.el, {opacity:1, x:0, y:0, rotate:0, scale:1}); } }catch(e){}
    enteringUids.delete(uid); if(enteringTimelines.get(uid) === tl) enteringTimelines.delete(uid);
    w.fixed++; w.last = {kind:'entrance', uid, lateMs: Math.round(now - due + PLAY_ANIM_GRACE_MS)};
  });
  handFlightDue.forEach((f, uid)=>{ if(now < f.due) return; handFlightDue.delete(uid); if(f.squash ? f.land() : handFlightsLive.has(uid) && (f.land(), true)){ w.fixed++; w.last = {kind: f.squash ? 'squash' : 'flight', uid}; } });
  document.querySelectorAll('.board-card[data-uid]').forEach(el=>{ if(el.style.visibility === 'hidden' && !handFlightsLive.has(String(el.getAttribute('data-uid')))){ el.style.visibility = ''; w.fixed++; w.last = {kind:'hidden', uid: el.getAttribute('data-uid')}; } });
  if(!handFlightsLive.size) document.querySelectorAll('.hand-flight-proxy').forEach(p=>{ p.remove(); w.fixed++; w.last = {kind:'proxy'}; });
  document.querySelectorAll('#battlefieldInner .board-card[data-uid] > .card-tile, #battlefieldInner .board-card[data-uid] > .float-body > .card-tile').forEach(t=>{
    const card = t.closest('.board-card'); if(!card || card.matches('.falling, .burning, .bleeding, .ghost-preview, .is-entering, .is-attacking')) { tileRestSeen.delete(t); return; }
    if(gsap.isTweening(t) || attackingUids.has(String(card.dataset.uid))){ tileRestSeen.delete(t); return; }
    let off = false; const st = t.style;
    if(!((st.transform && st.transform !== 'none') || st.scale || st.translate || st.rotate)){ tileRestSeen.delete(t); return; }
    try{ const sx = +gsap.getProperty(t, 'scaleX'), sy = +gsap.getProperty(t, 'scaleY'), x = +gsap.getProperty(t, 'x') || 0, y = +gsap.getProperty(t, 'y') || 0, r = +gsap.getProperty(t, 'rotation') || 0;
      off = Math.abs(sx - 1) > 0.01 || Math.abs(sy - 1) > 0.01 || Math.abs(x) > 1 || Math.abs(y) > 1 || Math.abs(r) > 0.5; }catch(e){}
    if(!off){ tileRestSeen.delete(t); return; }
    const n = (tileRestSeen.get(t) || 0) + 1; tileRestSeen.set(t, n); if(n < 2) return;
    tileRestSeen.delete(t);
    gsap.to(t, {scaleX:1, scaleY:1, x:0, y:0, rotation:0, duration:.18, ease:'power2.out', clearProps:'transform,scale,translate,rotate'});
    w.fixed++; w.last = {kind:'face', uid: card.dataset.uid};
  });
}
function battle1CanFinish(m){ return !!(m && !m.over && !m.coop && !m.testKit && !m.fxLib && !['liveRanked', 'pc', 'sandbox', 'tutorial', 'puzzle'].includes(m.mode) && !(m.leaderDefId && m.leaderUid == null && !m.caged)
  && [1, 2].every(p=> m.players[p] && !m.players[p].hand.length && !m.players[p].deck.length)); }
function updateHqHpDisplay(side, hpOverride){
  const m = matchState; if(!m) return;
  const pid = side==='A' ? 1 : 2;
  const hq = m.players[pid].hq;
  if(hpOverride===undefined && m.resolving && m.displayHqHp && m.displayHqHp[side] != null) hpOverride = m.displayHqHp[side];
  const hp = hpOverride!==undefined ? hpOverride : hq.hp;
  const el = hqTileEl(side); if(!el) return;
  const fill = el.querySelector('.castle-hp-bar-oncard-fill');
  if(fill) fill.style.width = Math.max(0,(hp/hq.maxHp)*100)+'%';
  const hpText = el.querySelector('.hp');
  const own = (castleCharOf(m, pid) || {}).health;
  if(hpText) hpText.innerHTML = `<i class="sg">❤</i>${hpStatHTML(Math.max(0,hp), hp, hq.maxHp, own != null ? own : hq.maxHp)}`;
  updateCastleCracks(el, hp, hq.maxHp); vrLook('brambleFire', el, {f: hq.maxHp > 0 ? hp/hq.maxHp : 1});
  updateHpRibbon(side, hp);
  castleShieldSync(side, hpOverride!==undefined && m.displayHqShield ? m.displayHqShield[side] : undefined);
}
function pl2StatSnap(rows){
  const out = new Map();
  try{ rows.forEach(row=>{ if(!row) return; row.querySelectorAll('.board-card[data-uid]').forEach(el=>{ const a = el.querySelector('.stats .atk'), h = el.querySelector('.stats .hp');
    out.set(el.getAttribute('data-uid'), {atk: pl2StatNum(a), hp: pl2StatNum(h)}); }); }); }catch(e){}
  return out;
}
function updateCardWaitDisplay(uid, waitRemaining){
  const el = boardCardEl(uid); if(!el) return;
  fx9GuardSync(el, currentCardByUid(uid));
  if(waitRemaining<=0) el.querySelectorAll('.ab-trig.is-off').forEach(b=>{ b.classList.remove('is-off'); b.classList.add('is-waking'); b.title = String(b.title||'').replace(' (off for now: it is Waiting, Stunned, Frozen or Asleep)', ''); });
  const badge = el.querySelector('.waitbadge'); if(!badge) return;
  const total = Math.max(1, Number(badge.getAttribute('data-wait-total'))||waitRemaining||1);
  const frac = Math.max(0, Math.min(1, waitRemaining/total));
  const fg = badge.querySelector('.wait-ring-fg');
  if(fg){
    const r = 8, circumference = 2*Math.PI*r;
    fg.style.strokeDasharray = circumference.toFixed(2);
    fg.style.strokeDashoffset = (circumference*(1-frac)).toFixed(2);
  }
  const numEl = badge.querySelector('.wait-num');
  if(numEl) numEl.textContent = waitRemaining + (((currentCardByUid(uid)||{}).frozen)|0);
  if(fxAtLeast('low')){ const g = document.createElement('span'); g.className = 'wait-flip'; g.textContent = '⏳'; g.setAttribute('aria-hidden', 'true'); badge.appendChild(g); setTimeout(()=> g.remove(), 760); }
  badge.classList.remove('tick-pulse'); void badge.offsetWidth;
  badge.classList.add('tick-pulse');
  setTimeout(()=> badge.classList.remove('tick-pulse'), 420);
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
function ui14EyeFade(){
  const now = Date.now();
  document.querySelectorAll('#battlefieldEl .board-card[data-uid]').forEach(bc=>{
    if(!bc.querySelector(':scope > .fxb-shut, :scope > .fxb-eyebadge')){ bc.classList.remove('ui14-eye-out', 'ui14-eye-gone'); return; }
    const key = bc.getAttribute('data-uid') + '|' + (bc.dataset.fxbSight || ''), t0 = ui14EyeSeen.get(key);
    if(t0 == null){ ui14EyeSeen.set(key, now); if(ui14EyeSeen.size > 400) ui14EyeSeen.clear(); bc.classList.remove('ui14-eye-out', 'ui14-eye-gone');
      setTimeout(()=>{ if(bc.isConnected && (bc.getAttribute('data-uid') + '|' + (bc.dataset.fxbSight || '')) === key) bc.classList.add('ui14-eye-out'); }, UI14_EYE_MS); }
    else if(now - t0 >= UI14_EYE_MS && !bc.classList.contains('ui14-eye-out')) bc.classList.add('ui14-eye-gone');
  });
}
function ui14FumesOn(m){
  if(!m || m.over) return false; if(m._ui14Fumes != null) return m._ui14Fumes;
  let on = false; try{ const cn = m.conquestNode, f = cn && findConquestNode(cn.mapId, cn.nodeId); on = !!(f && f.node && fightRules(cn.mapId, f.node).sulphurFumes); }catch(e){}
  m._ui14Fumes = on; return on;
}
function windPillHTML(m){
  const w = m && m._windNow; if(!w || m.over) return '';
  if(!w.windy){ const calm = TX('ui.eng20-wind-calm'), tip = TX('ui.eng20-wind-calm-tip'); return bfPillHTML('wind-pill is-calm', `<span class="wind-ico is-still">${EN20_STILL_AIR_SVG}</span>`, calm, '', pillTipHTML(calm, [tip]), tip); }
  const k = w.kind || 'normal';
  if(k === 'cross' || k === 'heavyCross'){ const hv = k === 'heavyCross', head = TX(hv ? 'ui.eng20-wind-heavy-cross-name' : 'ui.eng20-wind-cross-name');
    return bfPillHTML('wind-pill is-windy is-cross', `<span class="wind-ico">💨<i class="wind-dir">${hv ? '⇔' : '↔'}</i></span>`, head, '', pillTipHTML(head, [TX(hv ? 'ui.eng20-wind-heavy-cross' : 'ui.eng20-wind-cross')]), head, 'bf:wind', 'wind'); }
  if(k === 'heavy'){ const head = TX(w.mine ? 'ui.eng20-wind-heavy-back' : 'ui.eng20-wind-heavy-face');
    return bfPillHTML('wind-pill is-windy is-heavy', `<span class="wind-ico">💨<i class="wind-dir">${w.mine ? '⇈' : '⇊'}</i></span>`, head, '', pillTipHTML(head, [TX(w.mine ? 'ui.eng20-wind-heavy-tail' : 'ui.eng20-wind-heavy-head')]), head, 'bf:wind', 'wind'); }
  const head = w.mine ? 'Wind at your back' : 'Wind in your face';
  return bfPillHTML('wind-pill is-windy', `<span class="wind-ico">💨<i class="wind-dir">${w.mine ? '⬆' : '⬇'}</i></span>`, head, '', pillTipHTML(head, [w.mine ? TX('ui.wind-pill-back') : TX('ui.wind-pill-face')]  ), 'Wind ' + (w.mine ? 'at your back' : 'in your face'), 'bf:wind', 'wind');
}
function fogPillHTML(m){
  const fr = matchFieldRules(m) || {}; if(!m || m.over || fr.misty || !(fieldEffectOf(m) === 'fog' || fr.fog)) return '';
  const nm = TX('ui.skn1-fog'), line = (FIELD_TEXT.fog && FIELD_TEXT.fog.text) || '';
  return bfPillHTML('fog-pill', '🌫️', nm, '', pillTipHTML(nm, [line]), nm + (line ? ': ' + line : ''));
}
function matchFieldCondRows(m, fr){
  let rows = fieldConditionRows(fr || {}, fr && fr.fieldKinds ? matchFieldKindDefs(m) : null);
  if(m && m.arenaRuleset && !m.conquestNode && !m.raidFieldRules) rows = rows.concat(arenaExtraRows(m.arenaRuleset));
  if(matchFieldUnrevealed(m)) rows = rows.filter(r=> r.key !== 'misty');
  rows.forEach(r=>{ if(r.key === 'misty' && mistHidesMoon(m)){ r.text = MISTY_TEXT + ' ' + MISTY_MOON_TEXT; r.short = MISTY_SHORT + ', no moon'; } });
  rows.forEach(r=>{ if(r.selfish) boonRowWithCount(r, boonCountOfMatch(m)); });
  return rows;
}
function isWetField(m){ try{ return battleWeatherKind(m) === 11; }catch(e){ return false; } }
function suddenDeathSky(m){
  return !!(m && !m.over && m.round >= SUDDEN_DEATH_ROUND && m.mode!=='tutorial' && !m.coop   && !(m.raidRoundCap && m.raidRoundCap <= SUDDEN_DEATH_ROUND));
}
function guidedStepActive(m){
  if(!m || m.mode!=='tutorial') return null;
  for(const st of guidedStepsFor(m)){
    if(coachSeen.has(st.id)) continue;
    if(st.done && st.done(m)){ markCoachSeen(st.id); continue; }
    if(st.when && !st.when(m)){ if(st.optional) continue; return null; }
    return st;
  }
  return null;
}
function conquestMapCleared(mapId){
  try{ const map = CONQUEST_MAPS.find(m=>m.id===mapId); if(!map) return false; const p = loadConquestProgress();
    const fights = map.nodes.filter(n=> baseKind(n.kind||'')!=='raidboss' && n.kind!=='tutorial' && !(n.chance > 0) && !n.secret && !n.ambush  );
    return fights.length > 0 && fights.every(n=> p.completed.includes(conquestNodeId(map.id, n.key))); }catch(e){ return false; }
}
function defaultAvatar(){
  const f = loadFactionChoice();
  return {character: f==='hummingbirds' ? 'hummingbird' : (f==='otters' ? 'otter' : 'mouse'), color:'acorn', title:'newcomer'};
}
function saveAvatar(a){ try{ localStorage.setItem(AVATAR_KEY, JSON.stringify(a)); }catch(e){} }
function p3BackCls(L){ return L && L.back ? ' p3b p3b-' + p3Slug(L.back) : ''; }
function hint1Rule(D, deck, leader, own, cap, score, o){
  o = Object.assign({over: 0.5, list: HINT1_CARDS, out: 'dear', ok: ()=> true}, o);
  const size = Object.values(deck).reduce((t, k)=> t + k, 0), lumber = Object.entries(deck).reduce((t, [id, k])=> t + k * ((D[id] || {}).cost || 0), 0);
  if(!(lumber / size > o.over)) return null;
  const card = o.list.find(id=> D[id] && id !== leader && !(D[id].cost > 0) && !D[id].stoneCost && Math.min(own(id), cap(id)) - (deck[id] || 0) >= 3 && o.ok(id)); if(!card) return null;
  const d = Object.assign({}, deck), out = {}, cost = id=> (D[id] || {}).cost || 0, sc = id=> D[id] ? score(id) : 0;
  const by = o.out === 'dear' ? (a, b)=> cost(b) - cost(a) || sc(a) - sc(b) || (a < b ? -1 : 1) : (a, b)=> sc(a) - sc(b) || (a < b ? -1 : 1);
  for(let i = 0; i < 3; i++){ const ids = Object.keys(d).filter(id=> id !== card), spare = ids.filter(id=> d[id] > 1), x = (o.out === 'dear' && spare.length ? spare : ids).sort(by)[0]; out[x] = (out[x] || 0) + 1; if(!--d[x]) delete d[x]; }
  d[card] = (d[card] || 0) + 3; return {card, out, deck: d};
}
function hint1Load(){ let s = null; try{ s = JSON.parse(localStorage.getItem(HINT1_KEY)); }catch(e){} return Object.assign({losses: {}, seen: [], no: 0}, s); }
function wireBattleLogScroll(){
  const log = document.getElementById('battleLog'); if(!log || log.dataset.pinWired) return; log.dataset.pinWired = '1';
  log.addEventListener('scroll', ()=>{ if(!log.clientHeight || !log.isConnected) return; battleLogPinned = battleLogAtBottom(log); battleLogScrollTop = log.scrollTop; if(battleLogPinned) log._setTop = log.scrollTop; }, {passive:true});
}
function hqTileEl(side){ return document.querySelector(`[data-hq="${side}"]`); }
function hqHitBigVfx(el, dmg, ev, fells){
  if(!el) return;
  let blocks = 0;
  const hk = pl2BrambleTile(el).offsetWidth/24 || 3, drawn = vrLook('contact', el, {dmg: Math.max(4, dmg || 0), type: ev && ev.dmgType, crit: ev && ev.crit, kill: !!fells, stop: 80, up: true, px: Math.max(1.5, hk), y: '40%'}); if(fells) vrLook('shatter', el);
  else { const m = matchState, s = ev && ev.targetSide, mx = m && m.players && s ? m.players[s === 'A' ? 1 : 2].hq.maxHp : 0, left = m && m.displayHqHp && mx > 0 ? (m.displayHqHp[s] - (dmg || 0))/mx : 1; if(left > 0 && left <= .33) blocks = vrLook('brambleCrumble', el, {dmg}); }
  const tier = hqHitTier(dmg), amp = [0, 5, 9, 14, 20][tier], sc = [1, 1.02, 1.035, 1.05, 1.07][tier];
  if(hasGsap()){
    gsap.killTweensOf(el, 'x,scale');
    const d = animMs().impactPad/1000/4 * (tier >= 4 ? 1.25 : 1);
    gsap.timeline()
      .to(el, {x:-amp, scale:sc, duration:d, ease:'power1.inOut'})
      .to(el, {x:amp, duration:d*1.6, ease:'power1.inOut'})
      .to(el, {x:-amp/2, duration:d*1.2, ease:'power1.inOut'})
      .to(el, {x:0, scale:1, duration:d, ease:'power1.inOut', clearProps:'x,scale'});
  } else {
    el.classList.add('shake');
    setTimeout(()=> el.classList.remove('shake'), 340);
  }
  const flash = tier >= 3 ? 'hq-hit-flash-big' : 'hq-hit-flash-small';
  if(!blocks){ el.classList.remove('hq-hit-flash-big', 'hq-hit-flash-small'); void el.offsetWidth;
    el.classList.add(flash);
    setTimeout(()=> el.classList.remove(flash), 560); }
  if(!drawn){ const burst = document.createElement('div');
    burst.className = 'fx-burst hit-burst hq-hit-burst hq-burst-t' + tier;
    burst.textContent = '💥';
    el.appendChild(burst);
    setTimeout(()=> burst.remove(), 560); }
  pl2BrambleHitFx(el, tier, blocks);
  if(tier >= 3) playEarthquake(tier);
}
function rockSolidVfx(el){ fx7Run(el, 1100, (add, r)=>{ add('rim', '--c:#9a8e7a;', [{opacity:0, transform:'scale(1.06)'}, {opacity:.95, transform:'scale(1)', offset:.3}, {opacity:.4, offset:.7}, {opacity:0}], {still:true, ms:900, peak:.75});
  for(let i = 0; i < 5; i++){ const x = r.width*(.14 + i*.17), fall = r.height*(.5 + (i % 3)*.12), b = 10 + (i % 2)*6;
    add('pebble', `left:${x}px; top:${r.height*.06}px; width:${6 + (i % 3)*2}px; height:${5 + (i % 3)*2}px;`, [FX7_C(0, 0, 1, 0), Object.assign(FX7_C((i - 2)*3, fall, 1, 1), {offset:.45, easing:'cubic-bezier(.5,0,.9,.6)'}), Object.assign(FX7_C((i - 2)*5, fall - b, 1, 1), {offset:.62}), FX7_C((i - 2)*6, fall, 1, 0)], {ms:760, delay:i*50}); }
  add('ring', `left:${r.width/2 - 30}px; top:${r.height - 14}px; --c:#b8ad98;`, [FX7_C(0, 0, .3, .8), FX7_C(0, 0, 1.9, 0)], {ms:600, delay:260}); }); }
function ui53PlatesOn(){ if(!UI53_Q) UI53_Q = setTimeout(()=>{ UI53_Q = 0; const row = document.getElementById('battlefieldInner'); if(!row || row === UI53_ROW) return; UI53_ROW = row;
  if(!UI53_MO) UI53_MO = new MutationObserver(l=>{ for(const r of l) ui53Plate(r.target); }); UI53_MO.disconnect(); UI53_MO.observe(row, {subtree: true, attributes: true, attributeFilter: ['style']}); row.querySelectorAll('.has-guard .card-tile').forEach(ui53Plate); }, 0); }
function poisonBubbleBurstVfx(uid){
  const el = boardCardEl(uid);
  if(!el || !fxAtLeast('low') || ui27Away() || reducedMotion()) return;
  const count = 4 + Math.floor(Math.random()*3);
  for(let i=0;i<count;i++){
    const b = document.createElement('div');
    b.className = 'poison-bubble';
    b.textContent = '🫧';
    const startX = 20 + Math.random()*60;
    const dx = (Math.random()*30-15);
    const rise = 34 + Math.random()*24;
    const size = 10 + Math.random()*8;
    const delay = Math.random()*0.18;
    b.style.left = startX + '%';
    b.style.fontSize = size + 'px';
    el.appendChild(b);
    if(b.animate){
      b.style.top = '70%'; const d = Math.round(delay*1000), a = b.animate([
        {offset:0, opacity:0, transform:'translate(0, 0) scale(.5)', easing:'ease-out'},
        {offset:.22, opacity:.9, transform:`translate(${(dx*.04).toFixed(1)}px, ${(-rise*.4).toFixed(1)}px) scale(1)`, easing:'ease-out'},
        {offset:.72, opacity:.7, transform:`translate(${dx.toFixed(1)}px, ${(-rise).toFixed(1)}px) scale(1)`, easing:'ease-in'},
        {offset:1, opacity:0, transform:`translate(${dx.toFixed(1)}px, ${(-rise*1.25).toFixed(1)}px) scale(1)`}], {duration:1000, delay:d, fill:'both'});
      a.onfinish = ()=> b.remove(); a.oncancel = ()=> b.remove();
    } else if(hasGsap()){ b.style.opacity = '0'; fix3GsapBatch(b, ()=>{
      gsap.set(b, {top:'70%', x:0, y:0, opacity:0, scale:.5});
      gsap.timeline({delay, onComplete:()=> b.remove()})
        .to(b, {opacity:.9, scale:1, y:-rise*0.4, duration:.22, ease:'power1.out'})
        .to(b, {opacity:.7, y:-rise, x:dx, duration:.5, ease:'power1.out'}, '<0.02')
        .to(b, {opacity:0, y:-rise*1.25, duration:.28, ease:'power1.in'}, '>-0.08'); });
    } else {
      b.style.top = '70%';
      b.style.opacity = '.85';
      setTimeout(()=> b.remove(), 900+delay*1000);
    }
  }
}
function ui32VenomOnly(ev){
  const m = matchState; if(!m || !ev || ev.sweep || (ev.dmg || 0) > 0 || ev.armorBlocked) return 0;
  const conv = ev.elementalConvert === 'poison' ? (Number(ev.elementalAmount) || 0) : 0;
  const e = (getCardDefs()[ev.attDefId] || {}).effects || {}; const skill = (Number(e.poison) || 0) + (!e.poison && e.venomous ? (e.venomous === true ? 2 : Math.max(0, Number(e.venomous) || 0)) : 0) + (e.rabid ? (e.rabid === true ? 2 : Math.max(0, Number(e.rabid) || 0)) : 0);
  const through = (Number(ev.elementalAmount) || 0) > 0;
  const rc = m.replayCards && m.replayCards[ev.targetUid]; if(!rc || !(rc.hp > 0)) return 0;
  const tdf = getCardDefs()[rc.defId || ev.targetDefId] || {}; if((tdf.archetypes || []).includes('Structure')) return 0;
  return conv + (through ? skill : 0);
}
function triggerFiredVfx(ev){
  if(window.FX && FX.V && FX.V.owns && FX.V.owns(ev)) return;
  try{ if(!(SoundKit.hookFallback && SoundKit.hookFallback(ev.hook))) SoundKit.trigger && SoundKit.trigger(); }catch(e){}
  const el = boardCardEl(ev.uid); if(!el || !el.isConnected) return;
  const all = [...el.querySelectorAll('.ab-trig')]; if(!all.length) return;
  const mine = all.filter(b=> b.dataset.hook === ev.hook), list = mine.length ? mine : all;
  list.forEach(b=>{ b.classList.remove('is-firing'); void b.offsetWidth; b.classList.add('is-firing'); setTimeout(()=> b.classList.remove('is-firing'), 900); });
}
function raidTideCrests(events, m){
  if(!m || !m.raidFull || reducedMotion() || !fxAtLeast('low')) return;
  const waves = [...new Set((events || []).filter(ev=> ev && ev.type === 'fieldTick' && ev.field === 'crushingHit' && ev._tideWave != null).map(ev=> ev._tideWave))].sort((a, b)=> a - b);
  const bf = document.getElementById('battlefieldEl'); if(!bf || !waves.length) return;
  const down = raidTideDown(events), mult = Math.max(1, m.speedMult || 1), H = bf.clientHeight, band = H / RAID_TIDE_WAVES;
  waves.forEach(w=> setTimeout(()=>{ if(matchState !== m) return; const host = document.getElementById('battlefieldEl'); if(!host) return;
    const idx = down ? w : RAID_TIDE_WAVES - 1 - w, el = document.createElement('div'); el.className = 'raid-tide-crest' + (down ? ' is-down' : ''); el.setAttribute('aria-hidden', 'true');
    el.style.cssText = `top:${(idx * band).toFixed(0)}px; height:${band.toFixed(0)}px; --rtc-ms:${Math.round(RAID_TIDE_WAVE_MS * 1.5 / mult)}ms;`; el.innerHTML = '<i></i>';
    host.appendChild(el); try{ SoundKit.splash && SoundKit.splash(); }catch(e){}
    setTimeout(()=> el.remove(), Math.round(RAID_TIDE_WAVE_MS * 1.5 / mult) + 120); }, Math.round(w * RAID_TIDE_WAVE_MS / mult)));
}
function zonePeekOff(){ if(zonePeekEl){ zonePeekEl.remove(); zonePeekEl = null; } }
function eq2HeldParasiteUid(){
  const m = matchState; if(!m || m.over || m.resolving || !m.engine || !m.engine.isParasiteDef) return null; const pl = m.players && m.players[viewerHandPid(m)]; if(!pl) return null; const defs = getCardDefs();
  const pick = uid=>{ const hc = uid != null && pl.hand.find(h=> h.uid === uid); return hc && m.engine.isParasiteDef(defs[hc.defId]) ? hc.uid : null; };
  const el = document.querySelector('#handStrip .card-tile.dragging') || (typeof bwPressedCard !== 'undefined' && bwPressedCard && bwPressedCard.isConnected ? bwPressedCard : null);
  const fromEl = el ? pick(Number(el.getAttribute('data-handuid'))) : null; return fromEl != null ? fromEl : pick(m.selectedUid);
}
function eq2SyncHolding(){ if(eq2HoldQueued) return; eq2HoldQueued = true; requestAnimationFrame(()=>{ eq2HoldQueued = false; const uid = eq2HeldParasiteUid(), on = uid != null;
  document.body.classList.toggle('eq2-para-holding', on);
  if(on){ const m = matchState, ok = new Set((m.engine.parasiteTargets(m.players, viewerHandPid(m)) || []).map(c=> String(c.uid)));
    document.querySelectorAll('.eq2-para-drop').forEach(x=> x.classList.toggle('is-ok', ok.has(String(x.getAttribute('data-parauid'))))); } }); }
function n1BerryTip(c, n){ const e = ((getCardDefs()[c && c.defId] || {}).effects) || {}; return e.nursingBerries || e.deliveryRes === 'berry' ? TX('ui.n1-berries-tip', {n}) : TX('ui.sk2-berries-tip', {n, b: SK2_UI.foragingBerries}); }
function s17SkillVfx(ev){
  if(!ev || !matchState) return; const m = matchState, F = window.SkillFX;
  const rcOf = u=> m.replayCards && u != null ? m.replayCards[u] : null;
  const fx = lvl=> !!F && !reducedMotion() && fxAtLeast(lvl || 'med');
  const fl = (el, txt, cls)=>{ if(el) try{ floatText(el, txt, cls); }catch(e){} };
  const snd = k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} };
  const refresh = u=>{ try{ updateCardStatusDisplay(u); }catch(e){} };
  if(ev.type === 'reflectShot'){ const d = boardCardEl(ev.uid), a = ev.targetUid != null ? boardCardEl(ev.targetUid) : (()=>{ try{ return hqTileEl(ev.targetSide); }catch(e){ return null; } })();
    snd('reflectTone'); fl(d, '🪞 Reflect!', 'quick'); if(d && F && F.mirrorFlash && fx('low')) try{ F.mirrorFlash(d, a); }catch(e){} return; }
  if(ev.type === 'bloodlustLeap'){ const pid = ev.side === 'A' ? 1 : 2, rr = m.replayRows && m.replayRows[pid];
    if(m.replayCards && m.replayCards[ev.uid]) m.replayCards[ev.uid].slot = ev.to;
    if(rr){ const all = ['left','center','right'].flatMap(ln=> rr[ln]); const slotOf = u=>{ if(String(u) === String(ev.uid)) return ev.to; const rc = m.replayCards && m.replayCards[u]; return rc && rc.slot != null ? rc.slot : 0; };
      rr.center = all.filter(u=> slotOf(u) === 0); rr.left = all.filter(u=> slotOf(u) < 0).sort((a, b)=> Math.abs(slotOf(a)) - Math.abs(slotOf(b))); rr.right = all.filter(u=> slotOf(u) > 0).sort((a, b)=> slotOf(a) - slotOf(b)); }
    try{ renderBoard({collapseLandingUids:[]}); }catch(e){}
    snd('swipeTone'); const el = boardCardEl(ev.uid);
    if(el){ fl(el, '🩸 Leap!', 'debuff'); const dir = ev.to > ev.from ? 1 : -1; el.style.setProperty('--wave-dx', (dir * 14) + 'px'); el.style.setProperty('--wave-rot', (dir * 4) + 'deg'); el.classList.remove('wave-pushed'); void el.offsetWidth; el.classList.add('wave-pushed'); setTimeout(()=> el.classList.remove('wave-pushed'), 600);
      if(F && F.bloodlustPulse && fx('low')) try{ F.bloodlustPulse(el, {full:true}); }catch(e){} }
    return; }
  if(ev.type === 'sentry'){ fl(boardCardEl(ev.uid), '🗼 Sentry!', 'quick'); snd('ambushTone'); return; }
  if(ev.type === 'statusFx'){
    if(ev.kind === 'lasso'){ const el = boardCardEl(ev.targetUid), rc = rcOf(ev.targetUid); if(rc) rc.lassoed = 1; snd('curse'); fl(el, '➰ ' + TX('ui.eng15-stn-lassoed'), 'debuff'); if(el && F && F.vineBind && fx()) try{ F.vineBind(el, {}); }catch(e){} refresh(ev.targetUid); return; }
    if(ev.kind === 'pinDown'){ const el = boardCardEl(ev.targetUid), rc = rcOf(ev.targetUid); if(rc) rc.pinDown = 1; snd('curse'); fl(el, '📌 ' + TX('ui.e14-stn-pinned'), 'debuff'); if(el && F && F.vineBind && fx()) try{ F.vineBind(el, {}); }catch(e){} refresh(ev.targetUid); return; }
    if(ev.kind === 'webbed'){ const el = boardCardEl(ev.targetUid), rc = rcOf(ev.targetUid); if(rc) rc.webbed = Math.max(rc.webbed||0, ev.amount||1); snd('curse'); fl(el, '🕸️ Webbed', 'debuff'); if(el && F && F.vineBind && fx() && !(window.FX && FX.V && FX.V.owns && FX.V.owns(ev))) try{ F.vineBind(el, {}); }catch(e){}   refresh(ev.targetUid); return; }
    if(ev.kind === 'carrion'){ const el = boardCardEl(ev.targetUid), rc = rcOf(ev.targetUid); if(rc) rc.hp = Math.min(rc.maxHp || rc.hp + ev.amount, (rc.hp||0) + (ev.amount||0)); fl(el, `🦴 +${ev.amount}`, 'heal'); try{ updateCardHpDisplay(ev.targetUid); }catch(e){} return; }
    if(ev.kind === 'vanguard'){ w2Later(380, ()=> fl(boardCardEl(ev.targetUid), `🎖️ +${ev.amount}/+${ev.amount}`, 'heal')); return; }
  }
  if(ev.type === 'statusEnd' && ev.status === 'webbed'){ const rc = rcOf(ev.uid); if(rc) rc.webbed = 0; refresh(ev.uid); }
  if(ev.type === 'statusEnd' && ev.status === 'pinDown'){ const rc = rcOf(ev.uid); if(rc) rc.pinDown = 0; refresh(ev.uid); }
  if(ev.type === 'statusEnd' && ev.status === 'lassoed'){ const rc = rcOf(ev.uid); if(rc) rc.lassoed = 0; refresh(ev.uid); }
}
function skills2Vfx(ev){
  const snd = k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} }, fl = (el, t, c)=>{ if(el) try{ floatText(el, t, c); }catch(e){} };
  const rc = u=> matchState && matchState.replayCards ? matchState.replayCards[u] : null;
  if(ev.type === 'amore'){ w2Later(500, ()=>{ const a = boardCardEl(ev.uid), b = boardCardEl(ev.mateUid);
      [ev.uid, ev.mateUid].forEach(u=>{ const r = rc(u); if(r){ r.maxHp += ev.hp; r.hp += ev.hp; r.amoreWith = u === ev.uid ? ev.mateUid : ev.uid; r.amoreRegen = ev.regen; } try{ updateCardHpDisplay(u); }catch(e){} });
      snd('rallyTone'); floatGlyphs(a, b, ['💕', '❤️', '💕']); floatGlyphs(b, a, ['❤️', '💕']); fl(a, `💕 +0/+${ev.hp}`, 'buff'); fl(b, `💕 +0/+${ev.hp}`, 'buff'); }); return; }
  if(ev.type === 'amoreBroken'){ const el = boardCardEl(ev.uid), r = rc(ev.uid); if(r){ r.amoreBroken = true; r.amoreRegen = 0; }
    snd('curse'); fl(el, '🤎 Heartbroken', 'debuff'); floatGlyphs(el, el, ['🤎', '💔'], {rise:30, rise2:60, size:26}); return; }
  if(ev.type === 'lumberBurn'){ const pill = document.getElementById(ev.side === 'A' ? 'hudLumberPill' : 'hudLumberPillB') || document.getElementById('hudLumberPill'), me = boardCardEl(ev.uid);
    if(ev.side === 'A' && pill) fl(pill, '🔥 -1', 'dmg'); if(pill && me && ev.side === 'A') floatGlyphs(pill, me, ['🔥'], {size:18, rise:20}); else if(me) fl(me, '🔥 -1🪵', 'debuff'); snd('burnAway'); return; }
  if(ev.type === 'fireHit'){ const at = Math.max(0, (animMs().windup||0) + (animMs().impactPad||0) + 60);
    setTimeout(()=>{ const el = ev.castle ? hqTileEl(ev.targetSide) : boardCardEl(ev.targetUid); try{ dnFloat(el, ev.dmg, {type:'heat', mods: ev.mods}); }catch(e){}
      if(!ev.castle){ const r = rc(ev.targetUid); if(r) r.hp = Math.max(0, (r.hp||0) - (ev.dmg||0)); try{ updateCardHpDisplay(ev.targetUid); }catch(e){} }
      else try{ displayHqDamage(matchState, ev.targetSide, ev.dmg); }catch(e){}
      if(el) floatGlyphs(el, el, ['🔥', '🔥'], {size:20, rise:26, rise2:44, ms:700}); }, at); return; }
}
function en2PatchInFlight(){ try{ if(window.SkillFX && SkillFX.boomerangInFlight && !SkillFX.__en2){ const inF = SkillFX.boomerangInFlight; SkillFX.boomerangInFlight = key=> (key != null && (EN2_BOOM_FLIGHTS[String(key)] || 0) > Date.now()) || inF(key); SkillFX.__en2 = true; } }catch(e){} }
function matchLogPanelHTML(){
  const list = loadRecentOpponents(), defs = getCardDefs();
  const tab = matchLogTab || (list.length ? matchLogKind(list[0]) : 'pvp');
  const rows = kind=> list.map((o, i)=> Object.assign({i}, o)).filter(o=> matchLogKind(o) === kind);
  const when = t=>{ const d = new Date(t || 0); return isNaN(d) || !t ? '' : d.toLocaleDateString(undefined, {month:'short', day:'numeric'}); };
  const row = o=>{
    const top = Object.keys(o.deck || {}).sort((a, b)=> o.deck[b] - o.deck[a]).slice(0, 5).map(id=> defs[id] ? defs[id].icon : '').join('');
    const mode = (RECENT_OPP_MODE_LABEL[o.mode] || o.mode || '') + (o.standard ? ' · Standard' : '');
    return `<button type="button" class="ro-row ro-btn ml-row" data-ro-view="${o.i}" title="${escapeAttr(TX('ui.ar-log-open'))}"><span class="ro-res ${o.result || ''}">${o.result==='win' ? 'W' : o.result==='loss' ? 'L' : 'D'}</span>
      <span class="ro-name"><b>${escapeHtml(o.name || 'Opponent')}</b><span class="ro-meta">${escapeHtml(mode)}${o.myDeck && !o.standard ? ` · 🃏 ${escapeHtml(o.myDeck)}` : ''} · <span aria-hidden="true">${top}</span></span></span>
      <span class="ml-date">${escapeHtml(when(o.at))}</span></button>`;
  };
  const pane = kind=>{ const r = rows(kind);
    return `<div class="ro-list ro-compact ml-list" id="matchLog-${kind}" data-ml-list="${kind}" role="tabpanel" aria-labelledby="matchLogTab-${kind}" ${kind === tab ? '' : 'hidden'}>${r.length ? r.map(row).join('') : `<p class="empty-hint ml-empty">${escapeHtml(TX(kind === 'pvp' ? 'ui.ar-log-empty-pvp' : 'ui.ar-log-empty-pve'))}</p>`}</div>`; };
  const tabBtn = (kind, label)=> `<button type="button" class="tk-speed-btn ${kind === tab ? 'is-on' : ''}" role="tab" id="matchLogTab-${kind}" aria-selected="${kind === tab}" aria-controls="matchLog-${kind}" data-ml-tab="${kind}">${label} <small>${rows(kind).length}</small></button>`;
  return `<div class="panel pf-matchlog" id="matchLogPanel"><div class="ml-head"><h3>📜 ${escapeHtml(TX('ui.ar-log-title'))}</h3>
      <div class="ml-tabs" role="tablist" aria-label="${escapeAttr(TX('ui.ar-log-title'))}">${tabBtn('pvp', '⚔️ PvP')}${tabBtn('pve', '🗺️ ' + escapeHtml(TX('ui.ar-log-pve')))}</div></div>
    ${pane('pvp')}${pane('pve')}</div>`;
}
function forgeLevelled(id){ return getCardLevel(id) > cardBaseLevel(forgeBaseDef(id)); }
function scaleTrailClaimable(){ return scaleTrailComplete() && !scaleTrailRewarded(); }
function res3ForgeTabShown(k){ return res3ForgeTabOpen(k) || RES3_FORGE_TAB_TEASED.has(k); }
async function forgeRefine(btn){
  if(forgeBusy || !forgeSelectedId) return;
  const id = forgeSelectedId, d = getCardDefs()[id];
  const i = forgeRefineIdx(id), copy = myCardCopies[id][i]; if(copy && copy.uid) forgeCopyPick = {id, uid: copy.uid};
  const beforeHTML = cardTileHTML(d, {size:'full', extraClass:'forge-preview ' + copyFinishClass(d, copy) + (copy.shiny?' is-shiny':'')});
  const step = refineCard(id, i);
  if(!step){ denyShake(btn); return; }
  forgeBusy = true; btn.disabled = true;
  const afterHTML = cardTileHTML(d, {size:'full', extraClass:'forge-preview ' + copyFinishClass(d, myCardCopies[id][i]) + (copy.shiny?' is-shiny':'')});
  try{ await forgeCentreStage(()=>{
    fxHook('forgeUpgrade', 'refine', document.getElementById('anvilStage'), {finish: step.key, at: (step.key==='prism' || step.key==='gold') ? 1450 : 1150});
    return forgeSmithAnimation(beforeHTML, afterHTML, step.key==='prism' || step.key==='gold'); }); }catch(e){}
  forgeBusy = false; renderForge();
  showToast(TX('toast.fg-finish-done', {name: d.name, label: step.label}), 'ok');
}
function fightSheetHTML(map, node, opts){
  opts = opts || {}; const defs = getCardDefs(), prog = loadConquestProgress(), sum = node.kind === 'tutorial' ? tutorialSummaryNode(node) : node;
  const shown = conquestDeckRevealed(map, node, prog), done = prog.completed.includes(conquestNodeId(map.id, node.key));
  const ids = Object.keys(sum.deck || {}).filter(id=> defs[id]).sort((a, b)=> (defs[b].cost || 0) - (defs[a].cost || 0) || ((defs[b].attack || 0) + (defs[b].health || 0)) - ((defs[a].attack || 0) + (defs[a].health || 0))).slice(0, 3);
  const lead1 = opts.one ? (()=>{ const L = skirmishLeadersOf(node, map.id)[0]; return (L && sum.deck && sum.deck[L] && defs[L]) ? L : ids[0]; })() : null;
  const cards = shown ? (opts.one ? [lead1].filter(Boolean) : ids).map(id=> `<span class="hv2-card" data-defid="${escapeAttr(id)}" data-shown-level="${edShownLevel(sum, id)}" aria-label="${escapeAttr(defs[id].name)}">${cardTileHTML(edEnemyShownDef(sum, id), {inPlay: true, size: 'compact'})}</span>`).join('') : '<span class="hv2-card hv2-back" aria-hidden="true">?</span>'.repeat(3)  ;
  const cost = (node.virtual || node.pro) ? 0 : fightEnergyCost(map, node), can = currentEnergy() >= cost;
  const bb = opts.id && bossSplashOf(node, map.id);
  return `<section class="hv2-sheet${bb ? ' has-bb' : ''}"${bb ? ` style="--bb:url('${bb.art}'); --bp:${bb.at}"` : ''} aria-label="${escapeAttr(node.name || '')}"><p class="hv2-kicker">${escapeHtml(opts.kicker || TX(done ? 'ui.uiux1d-replay' : 'ui.uiux1c-next'))}${bossWordOf(node, map.id) ? ' · ' + escapeHtml(kindLabelOf(node, map.id)) : ''} · <b>${escapeHtml(node.icon || '')} ${escapeHtml(node.name || '')}</b></p>
    <div class="hv2-cards">${cards}</div>${node.flavor ? `<p class="hv2-flavor">${escapeHtml(node.flavor)}</p>` : ''}
    <div class="hv2-reward">${cnpRewardStripHTML(map.id, node, done, null)}</div>
    <button type="button" class="btn primary hv2-fight home-play home-tile" id="${escapeAttr(opts.id || 'homeFightBtn')}" data-energy-cost="${cost}"${can || opts.label ? '' : ' aria-disabled="true"'} aria-label="${escapeAttr((opts.label || _t(done ? 'Fight again' : 'Fight')) + ' · ' + (opts.sub || cost + '⚡'))}"><span>${escapeHtml(opts.label || _t(done ? 'Fight again' : 'Fight'))} ${opts.label ? '▶️' : '⚔️'}</span>${opts.sub ? `<small>${escapeHtml(opts.sub)}</small>` : ''}</button></section>`;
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
function villageMenuValue(){ try{ return nav3Layout() === 'A' && localStorage.getItem(VL_MENU_KEY) !== 'list' ? 'village' : 'list'; }catch(e){ return 'list'; } }
function wireHomeScene(root){
  if(homeSceneBound) return; homeSceneBound = true;
  if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let raf = null, tx = 0, ty = 0;
  const apply = ()=>{ raf = null; document.querySelectorAll('#view-home .hs-layer').forEach(el=>{ const d = +el.dataset.depth || 0; el.style.setProperty('--px', (tx*d*100).toFixed(2)+'px'); el.style.setProperty('--py', (ty*d*60).toFixed(2)+'px'); }); };
  const queue = ()=>{ if(!raf) raf = requestAnimationFrame(apply); };
  window.addEventListener('pointermove', e=>{ if(currentTab!=='home') return; tx = (e.clientX/innerWidth - 0.5) * 2; ty = (e.clientY/innerHeight - 0.5) * 2; queue(); }, {passive:true});
  window.addEventListener('deviceorientation', e=>{ if(currentTab!=='home' || e.gamma==null) return; tx = Math.max(-1, Math.min(1, e.gamma/30)); ty = Math.max(-1, Math.min(1, (e.beta-40)/30)); queue(); }, {passive:true});
}
function loadInvSeen(){ try{ const o = JSON.parse(localStorage.getItem(INV_SEEN_KEY) || '{}'); return (o && typeof o === 'object') ? o : {}; }catch(e){ return {}; } }
function openTavern(){
  try{ settleWeeklyBeer(); }catch(e){}
  let ov = document.getElementById('tavernOverlay'); if(!ov){ ov = document.createElement('div'); ov.id = 'tavernOverlay'; ov.className = 'modal-overlay'; document.body.appendChild(ov); }
  const wasOpen = !ov.hidden && !!ov.innerHTML;
  const close = ()=>{ ov.hidden = true; ov.innerHTML = ''; tavernTab = 'recruit'; if(currentTab === 'home') try{ renderHome(); }catch(e){} else if(currentTab === 'deck') try{ renderDeckSection(); }catch(e){} };
  const draw = ()=>{ ov.innerHTML = `<div class="modal tavern-modal" role="dialog" aria-label="The Tavern"><div class="modal-head-row"><h2>🍺 The Tavern</h2><button class="modal-close-btn" id="tvClose" aria-label="Close">✕</button></div>
      ${neWalletHTML(['gold', 'dust', 'beer'])  }
      ${facilityTabsHTML('tavern', tavernTab, [['recruit', TX('ui.tavern-tab-recruit')], ['upgrades', '⬆️ ' + TX('ui.upgrades-tab')]])  }
      ${tavernTab === 'upgrades' ? `<div class="facility-upgrades" id="tavernUpgradesTab">${staminaPanelHTML('tavern')}${deckSlotPanelHTML('tavern')  }</div>` : tavernBeerHTML() + tavernRecruitHTML()}</div>`;
    ov.hidden = false; ov.querySelector('#tvClose').onclick = close;
    wireStamina(ov, draw); wireDeckSlots(ov, draw);
    ov.querySelectorAll('[data-tv-recruit]').forEach(b=> b.onclick = ()=>{ const id = b.dataset.tvRecruit, r = tavernRecruit(id);
      if(r === 'ok'){ const d = getCardDefs()[id] || {}; showToast(TX('toast.joins-you', {v1: d.name || 'A new card'}), 'ok'); try{ SoundKit.unlockChime && SoundKit.unlockChime(); }catch(e){} draw(); }
      else { denyShake(b); showToast(r === 'beer' ? TX('toast.you-need-a-beer-to-recruit') : r === 'gone' ? TX('toast.that-one-has-moved-on') : TX('toast.not-enough-to-recruit-yet'), 'warn'); } }); };
  draw(); ov.onclick = e=>{ if(e.target === ov) close(); };
  if(!wasOpen) fxHook('tavernOpen', ov.querySelector('.tavern-modal'));
}
function normalizePack(p){
  const o = Object.assign({pool:1, foilChance:0.01, foilGuaranteed:false}, p);
  if(PACK_TIER_POOL[o.id] && (+o.pool || 1) === 1) o.pool = PACK_TIER_POOL[o.id];
  o.cost = Object.assign({gold:0, gems:0}, p.cost||{});
  o.foilFinishes = Object.assign({}, p.foilFinishes && Object.keys(p.foilFinishes).length ? p.foilFinishes : PACK_FOIL_FINISHES_DEFAULT);
  o.rarityWeights = Object.assign({}, PACK_RARITY_WEIGHT, p.rarityWeights||{});
  if(o.comingSoon === undefined) o.comingSoon = SHOP_PACKS_COMING_SOON.has(o.id);
  return o;
}
function merchantsUnlocked(){ return FEATURE_SPOTS.filter(sp=> sp.merchant && featureUnlocked(sp.key)); }
function nav4Of(tab){
  if(tab === 'play') return ['arena', 'practice', 'autobattle', 'sandbox'].includes(playSubTab) ? 'arena' : ['raid', 'dungeons'].includes(playSubTab) ? 'dungeons' : playSubTab === 'expedition' ? 'expedition'   : 'map';
  if(tab === 'codex') return codexSubTab === 'forge' ? 'camp' : 'codex';
  if(tab === 'trail') return 'map';
  if(['deck', 'nest', 'stomp', 'inventory', 'paths', 'promotion'].includes(tab)) return 'camp';
  if(['shop', 'market'].includes(tab)) return 'shops';
  if(['profile', 'achievements', 'friends', 'ranking', 'guild'].includes(tab)) return 'profile';
  return tab;
}
function uxbPageEnter(el){ if(!el || !el.animate || reducedMotion() || !fxAtLeast('low') || document.hidden) return; try{ const full = document.body.classList.contains('conquest-full') || (el.id === 'view-home' && villageOn())  ;   el.animate(full ? [{opacity: 0}, {opacity: 1}] : [{opacity: 0, transform: 'translateY(8px)'}, {opacity: 1, transform: 'none'}], {duration: 180, easing: 'ease-out'}); }catch(e){} }
function nav3Coins(){ const c = document.getElementById('nav3Coins'); if(!c) return;
  if(!(matchState && !matchState.over)){ document.body.classList.toggle('in-forge', currentTab === 'codex' && codexSubTab === 'forge');
    document.body.classList.toggle('res-leaves', nav4Of(currentTab) === 'shops' || currentTab === 'nest' || currentTab === 'guild'   || (currentTab === 'codex' && codexSubTab === 'forge'));
    document.body.classList.toggle('res-energy', currentEnergy() < mapEnergyBase(mainConquestMaps().findIndex(x=> x.id === conquestSelectedMap))[1]   || (currentTab === 'play' && ['raid', 'dungeons'].includes(playSubTab)) || !!document.querySelector('.vl-greet')   || [...document.querySelectorAll('button[data-energy-cost]')].some(b=> +b.dataset.energyCost > 0 && !b.closest('[hidden]') && (b.checkVisibility ? b.checkVisibility() : b.getClientRects().length))  ); }
  const h = `${mapleLeafIconHTML()} ${(myCurrencies && myCurrencies.gold) || 0}`; htmlOnce(c, h); }
function handPose(v){ const d = document.documentElement.dataset; if((d.hand || '') !== v){ if(v) d.hand = v; else delete d.hand; } }
function packSlotPack(pack, pool, n){ return Object.assign({}, getShopPacks().find(p=> !p.slots && PACK_TIER_POOL[p.id] === pool) || {pool, rarityWeights: pack.rarityWeights}, {cards: n}); }
function pickFoilFinish(pack){
  const f = pack.foilFinishes || PACK_FOIL_FINISHES_DEFAULT;
  const keys = Object.keys(f).filter(k=> (+f[k]||0) > 0);
  if(!keys.length) return 'auto';
  let r = Math.random() * keys.reduce((t,k)=> t + (+f[k]), 0);
  for(const k of keys){ r -= +f[k]; if(r <= 0) return k; }
  return keys[keys.length-1];
}
function packRarityClass(r){ r = r || 'common'; return r === 'starter' ? 'common' : (ROAD_RARITY_ALIAS[r] || r); }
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
function creditFactionPack(id){
  const fp = FACTION_PACKS[id]; if(!fp || !factionPackPool(fp, 'own').length) return null;
  const roll = rollFactionPackCards(fp); if(!roll.pulls.length) return null;
  const pack = {id:'fp-' + id, name:fp.name, icon:fp.icon, cards:roll.pulls.length, foilChance:FACTION_PACK_FOIL  , foilFinishes:PACK_FOIL_FINISHES_DEFAULT};
  const foils = rollPackFoils(pack, roll.pulls.length);
  const results = roll.pulls.map((r, i)=>{ const wasNew = !myUnlockedCardIds.has(r.id) && !(myCardCopies[r.id]||[]).length, seenNew = !seenCardIds().has(r.id)  ; const finish = foils[i]; unlockCardForPlayer(r.id, 'factionPack', finish ? {foil:true, finish} : null); return {id:r.id, isNew:wasNew, seenNew, shiny:lastGrantWasShiny, foil:!!finish, finish:finish||null}; });
  results.forEach(r=> rollBonusCopy(r, 'factionPack'));
  try{ queueMultiDeckSwap(results.map(r=> r.id), 'factionPack'); }catch(e){}
  try{ bumpQuestCounter('packsOpened', 1); }catch(e){}
  return {pack, o:{results, leveledId:null, glow: rollPackGlow(results, getCardDefs()), jackpot:false, bonus:false}};
}
function clanPool(id){ return clanCardIds(id).filter(k=> clanRoomOf(k) > 0); }
function rollClanToken(mapId, node, first, energy, rng){
  const p = clanTokenChance(mapId, node, first); if(!(p > 0) || (!first && !(energy > 0))) return null;
  const prog = first ? null : loadConquestProgress(), today = itemDay(), n = prog && prog.clanDay && prog.clanDay.d === today ? prog.clanDay.n : 0;
  if(n >= CLAN_REPEATS_A_DAY || !((rng || Math.random)() < p)) return null;
  const id = clanOfMap(mapId); grantRaidShards('clan-' + id, 1);
  if(prog){ prog.clanDay = {d: today, n: n + 1}; saveConquestProgress(prog); }
  return {id, have: clanTokensOf(id)};
}
function clanTokenChipHTML(t){ const c = CLAN_TOKENS[t.id], full = t.have >= CLAN_COST, tip = full ? TX('ui.sd1-tip-full', {pack: c.pack()}) : TX('ui.sd1-tip', {n: CLAN_COST, pack: c.pack()});
  return `<span class="rw-act rw-clan${full ? ' is-full' : ''}" data-tip="${escapeAttr(tip)}"><span aria-hidden="true">${c.icon}</span> <span>${escapeHtml(c.token())}</span> <b>${Math.min(t.have, 99)} / ${CLAN_COST}</b></span>`; }
function stashedPacks(){ return Object.values(loadFactionPacks()).some(k=> k > 0) || Object.values(loadFreePacks()).some(k=> (k|0) > 0); }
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
function trackPick(pool, rnd){
  rnd = rnd || Math.random;
  const defs = getCardDefs(); pool = pool.filter(id=> defs[id] && !defs[id].token && !defs[id].test && !isEquipmentDef(defs[id]) && !isEasterEgg(defs[id]));
  const rar = id=> defs[id].rarity || 'common';
  const stages = TRACK_STAGES.concat(trackMapReached() >= TRACK_LATE_MAP ? TRACK_LATE : []);
  for(const r of stages){ const missing = pool.filter(id=> rar(id) === r && !copiesOwned(id)); if(missing.length) return missing[Math.floor(rnd()*missing.length)]; }
  const dupes = pool.filter(id=> stages.includes(rar(id))).map(id=> [id, Math.max(0, maxCopiesForRarity(rar(id)) - copiesOwned(id))]).filter(x=> x[1] > 0);
  const tot = dupes.reduce((t, x)=> t + x[1], 0); if(!tot) return null;
  let r = rnd()*tot; for(const [id, w] of dupes){ r -= w; if(r <= 0) return id; } return dupes[dupes.length-1][0];
}
function grantFactionRewardCards(n){ const out = []; for(let i = 0; i < (n|0); i++){ const id = factionReward(); if(id) out.push(id); } return out; }
function factionPoolCardIds(){
  const defs = getCardDefs();
  return Object.keys(defs).filter(id=>{ const d = defs[id]; return !!d && !d.token && !d.test && !isUnattainable(d) && !isEquipmentDef(d) && !isEasterEgg(d) && isFactionPoolDef(d); });
}
function grantOne(id, why){ const before = copiesOwned(id); unlockCardForPlayer(id, why); return copiesOwned(id) > before || (loadPitchHeld()||[]).some(h=> h.id === id); }
function loadFreePacks(){ try{ const o = JSON.parse(localStorage.getItem(FREE_PACKS_KEY)||'{}'); return (o && typeof o === 'object') ? o : {}; }catch(e){ return {}; } }
function creditFreePack(id){
  const pack = getShopPacks().find(p=> p.id === id); if(!pack || !packCardPool().length) return null;
  const o = purchasePackOnce(pack, true); if(!o) return null;
  saveCurrencies(); if(o.leveledId) saveCardLevels();
  try{ bumpQuestCounter('packsOpened', 1); }catch(e){}
  return {pack, o};
}
function holdPackForArmoury(ref){ try{ const a = JSON.parse(localStorage.getItem(HELD_PACKS_KEY) || '[]'); a.push(ref); localStorage.setItem(HELD_PACKS_KEY, JSON.stringify(a)); }catch(e){} }
function openPackView(){ return ensureGroup("pack").then(()=> openPackView.apply(this, arguments)); }
function collLoad(){ let raw = null; try{ raw = localStorage.getItem(COLL_KEY); }catch(e){}
  if(raw !== collRaw || !collState){ collRaw = raw; let s = {}; try{ s = JSON.parse(raw) || {}; }catch(e){} collState = {on: s.on || [], off: s.off || [], used: s.used | 0, top: s.top | 0}; }
  return collState; }
function chromaCls(id){ const s = collLoad(); return s.on.includes(id) && !s.off.includes(id) ? ' is-chroma' : ''; }
function res3LevelRewardsAt(L){
  L = L | 0; if(L < 1) return []; let row = null;
  RES3_LEVEL_TRACK.forEach(r=>{ if(L >= r.from) row = r; });
  if(!row) return []; const next = RES3_LEVEL_TRACK[RES3_LEVEL_TRACK.indexOf(row) + 1];
  if(next && L >= next.from) return [];
  return (row.give[(L - row.from) % row.give.length] || []).slice();
}
function res4LevelPackId(k){ return k === 'packT' ? res4PackTierId() : RES3_LEVEL_PACK[k]; }
function ui23LevelCardShown(results, L){
  const defs = getCardDefs(), list = results.filter(r=> r && defs[r.id]); if(!list.length) return;
  const wl = document.querySelector('.winloss-overlay');
  if(!wl){ if(matchState){ setTimeout(()=> ui23LevelCardShown(results, L), 1500); return; }   list.forEach(r=>{ try{ showToast('⭐ ' + TX('ui.ui23-level-card', {n: L, name: defs[r.id].name}), 'ok'); }catch(e){} }); return; }
  const tiles = list.map(r=> `<div class="rw-card is-unlock unlocked shown ui23-level-card" data-tip="${escapeAttr(TX('ui.ui23-level-card', {n: L, name: defs[r.id].name}))}">${cardTileHTML(defs[r.id], {inPlay:true, size:'full'})}${ui23CardTagsHTML(!!r.seenNew, !!r.isNew, 'rw-new')}</div>`).join('');
  const fan = wl.querySelector('.rw-unlocks .res3-fan');
  if(fan) fan.insertAdjacentHTML('beforeend', tiles);
  else { const first = wl.querySelector('.rw-sec'); const html = `<div class="rw-sec rw-unlocks"><div class="rw-head">${TX('results.cards-won')}</div><div class="res3-fan">${tiles}</div></div>`; if(first) first.insertAdjacentHTML('beforebegin', html); else list.forEach(r=>{ try{ showToast('⭐ ' + TX('ui.ui23-level-card', {n: L, name: defs[r.id].name}), 'ok'); }catch(e){} }); }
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
function res4PackTierId(){ let reach = 0; try{ reach = playerMapReach(); }catch(e){} return mapEndPackId(Math.max(0, Math.min(reach, 999))); }
function res4TrailTier(pts){ return Math.max(0, Math.min(TRAIL_TIERS, Math.floor((pts || 0) / TRAIL_TIER_COST))); }
function res4TrailPayLeftovers(old, st){
  try{ const reached = res4TrailTier(old.pts), got = new Set(old.claimed || []); let n = 0;
    for(let t = 1; t <= reached; t++) if(!got.has(t)){ res4TrailGrantTier(t, st, old.month); n++; }
    for(let c = old.chests || 0; c < res4TrailChestsReached(old.pts); c++){ res4TrailGrantPack('bonus'); n++; }
    if(n) setTimeout(()=>{ try{ showToast('🚐 ' + TX('ui.res4-tr-leftovers', {n, month: res4MonthName(old.month)}), 'ok'); }catch(e){} }, 1600);
  }catch(e){}
}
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
function wireAdminProfileTools(){
  const say = document.getElementById('pfAdminConfirm'); if(!say) return;
  const arm = (btn, label, fn)=>{ if(!btn) return; btn.onclick = ()=>{ if(btn.dataset.armed){ fn(); return; } btn.dataset.armed = '1'; const t = btn.textContent; btn.textContent = 'Tap again to ' + label.toLowerCase(); say.hidden = false; say.textContent = label + ': tap again within 4 seconds.'; setTimeout(()=>{ delete btn.dataset.armed; btn.textContent = t; say.hidden = true; }, 4000); }; };
  arm(document.getElementById('pfResetAll'), 'Reset all', adminResetAll);
  arm(document.getElementById('pfResetMap'), 'Reset to Map', ()=> adminResetToMap(document.getElementById('pfResetMapN').value));
  const rc = document.getElementById('pfResetCodex'); if(rc) rc.onclick = adminResetCodex;
  const fr = document.getElementById('pfFullReset'); if(fr) fr.onclick = ui17OpenFullReset;
  arm(document.getElementById('pfResetForge'), TX('ui.fg-reset-forge'), ()=>{ const r = resetForgeProgress(); try{ refreshDeckHeroBanner(); }catch(e){} showToast(TX('toast.fg-forge-reset', {cards: r.cards, zero: r.zero}), 'ok'); renderProfile(); });
}
function tutorialResetHTML(){
  const b = (k, label, tip)=> `<button type="button" class="btn small" data-tutreset="${k}" title="${escapeAttr(TX(tip))}">${escapeHtml(TX(label))}</button>`;
  return `<div class="panel pf-tutorials"><h3>🎓 ${escapeHtml(TX('ui.ui52-tutorials'))}</h3><div class="pf-tut-row">${b('basic', 'ui.ui52-reset-basic', 'ui.ui52-reset-basic-tip')}${b('all', 'ui.ui52-reset-all', 'ui.ui52-reset-all-tip')}</div></div>`;
}
function net1OnlineFromSeen(profiles, now){
  const cut = now - UI17_ONLINE_MIN * 60000, out = new Set();
  (profiles || []).forEach(p=>{ const t = p && p.last_seen_at ? Date.parse(p.last_seen_at) : 0; if(t && t >= cut) out.add(p.id); });
  return out;
}
function loadNpcFriends(){ try{ const a = JSON.parse(localStorage.getItem(NPC_FRIENDS_KEY) || '[]'); return Array.isArray(a) ? a.filter(k=> DIALOGUE_SPEAKERS[k]) : []; }catch(e){ return []; } }
function showLoginScreen(){
  const splash = document.getElementById('splashScreen');
  if(!splash) return;
  splash.hidden = false;
  splash.classList.remove('leaving');
  renderEntranceAuth();
}
function hasStoredCloudSession(){
  try{ return Object.keys(localStorage).some(k=> /^sb-.*-auth-token$/.test(k) && /"access_token"/.test(localStorage.getItem(k)||'') && !/"is_anonymous":true/.test(localStorage.getItem(k)||'')); }catch(e){ return false; }
}
function ui12RefreshFrontLock(){
  if(typeof document === 'undefined') return;
  const busy = ui12CloudLoading();
  ['startBtn', 'loginSubmitBtn', 'loginNameInput', 'entranceSignInBtn'].forEach(id=>{ const el = document.getElementById(id); if(!el) return;
    el.disabled = busy; el.classList.toggle('ui12-locked', busy); if(busy) el.setAttribute('aria-busy', 'true'); else el.removeAttribute('aria-busy'); });
  const w = document.getElementById('ui12AuthWait');
  if(w){ w.hidden = !busy; if(busy) w.textContent = TX('ui.ui12-loading-save'); }
  const np = document.getElementById('npInput'); if(np){ np.disabled = busy; const b = np.form && np.form.querySelector('button[type=submit]'); if(b) b.disabled = busy; }
  if(busy && !ui12LockPoll) ui12LockPoll = setInterval(()=>{ if(!ui12CloudLoading()){ clearInterval(ui12LockPoll); ui12LockPoll = null; ui12RefreshFrontLock(); } }, 250);
}
function timeOfDay(d){ const h = (d || new Date()).getHours(); return h>=5 && h<8 ? 'dawn' : h>=8 && h<17 ? 'day' : h>=17 && h<20 ? 'dusk' : 'night'; }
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
function wireSettingsButton(idSuffix){
  const btn = document.getElementById('settingsBtn'+idSuffix);
  const panel = document.getElementById('settingsPanel'+idSuffix);
  if(!btn || !panel) return;
  if(panel.dataset.ui30Wired === '1'){ if(SETTINGS_OPEN.has(idSuffix) && panel.hidden){ panel.hidden = false; btn.classList.add('is-open'); btn.setAttribute('aria-expanded','true'); } return; }
  panel.dataset.ui30Wired = '1';
  const sliders = {
    master: {el: document.getElementById('masterVolumeSlider'+idSuffix), val: document.getElementById('masterVolumeVal'+idSuffix), get: ()=>SoundKit.getMasterVolume(), set: v=>SoundKit.setMasterVolume(v)},
    music: {el: document.getElementById('musicVolumeSlider'+idSuffix), val: document.getElementById('musicVolumeVal'+idSuffix), get: ()=>SoundKit.getMusicVolume(), set: v=>SoundKit.setMusicVolume(v)},
    sfx:   {el: document.getElementById('sfxVolumeSlider'+idSuffix),   val: document.getElementById('sfxVolumeVal'+idSuffix),   get: ()=>SoundKit.getSfxVolume(),   set: v=>SoundKit.setSfxVolume(v)},
    voice: {el: document.getElementById('voiceVolumeSlider'+idSuffix), val: document.getElementById('voiceVolumeVal'+idSuffix), get: ()=>SoundKit.getVoiceVolume(), set: v=>SoundKit.setVoiceVolume(v)},
    battleMusic: {el: document.getElementById('battleMusicSlider'+idSuffix), val: document.getElementById('battleMusicVal'+idSuffix), get: ()=> battleMusicVolume(),
      set: v=>{ setMusicLevel(BATTLE_MUSIC_KEY, v); try{ Songbook.setVolume(); }catch(e){} }},
    menuMusic: {el: document.getElementById('menuMusicSlider'+idSuffix), val: document.getElementById('menuMusicVal'+idSuffix), get: ()=> menuMusicVolume(),
      set: v=>{ setMusicLevel(CALM_MUSIC_KEY, v); try{ Songbook.setVolume(); }catch(e){} }},
  };
  Object.values(sliders).forEach(s=>{
    if(!s.el) return;
    const pct = Math.round(s.get()*100);
    s.el.value = String(pct);
    if(s.val) s.val.textContent = pct+'%';
    s.el.addEventListener('input', ()=>{
      const v = parseInt(s.el.value,10)/100;
      s.set(v);
      if(s.val) s.val.textContent = Math.round(v*100)+'%';
    });
  });
  const bfSelect = document.getElementById('battlefieldBgSelect'+idSuffix);
  if(bfSelect){
    const current = loadBattlefieldBgOverride();
    bfSelect.innerHTML = `<option value="auto">🗺️ Auto (by map)</option><option value="calm">🌿 Calm (minimal)</option>` +
      CONQUEST_MAPS.filter(map=>{ try{ return adminModeEnabled || map.id === current || (!map.reserved && isMapUnlocked(map, loadConquestProgress())); }catch(e){ return true; } }).map(map=>`<option value="${map.id}">${mapNumberOf(map.id) ?? ''} ${map.icon} ${escapeAttr(map.name)}</option>`).join('');
    bfSelect.value = current;
    if(bfSelect.value !== current){ bfSelect.value = 'auto'; saveBattlefieldBgOverride('auto'); }
    bfSelect.addEventListener('change', ()=>{
      saveBattlefieldBgOverride(bfSelect.value);
      const bfEl = document.getElementById('battlefieldEl');
      if(bfEl && matchState) bfEl.className = 'battlefield ' + battlefieldMapClass(matchState);
    });
  }
  const shSel = document.getElementById('shaderSelect'+idSuffix);
  if(shSel){
    const fill = ()=>{ const can = !!(ShaderM && ShaderM.isSupported());
      shSel.innerHTML = can ? `<option value="on">On</option><option value="off">Off</option>` : `<option value="off">Not supported on this device</option>`;
      shSel.disabled = !can; shSel.value = shadersEnabled() ? 'on' : 'off'; };
    if(typeof requestIdleCallback === 'function') requestIdleCallback(fill, {timeout: 1500}); else fill();
    shSel.addEventListener('change', ()=> setShadersEnabled(shSel.value === 'on'));
  }
  const srSel = document.getElementById('soundReducedSelect'+idSuffix);
  if(srSel){ srSel.innerHTML = `<option value="off">Off</option><option value="on">On</option>`; srSel.value = SoundKit.getReducedSound() ? 'on' : 'off'; srSel.addEventListener('change', ()=> SoundKit.setReducedSound(srSel.value === 'on')); }
  const fxSel = document.getElementById('fxSelect'+idSuffix);
  if(fxSel){
    fxSel.innerHTML = [['high','High — everything'],['med','Medium'],['low','Low — fastest with effects'],['none','None']].map(([v, l])=> `<option value="${v}">${l}</option>`).join('');
    fxSel.value = fxLevelSetting();
    fxSel.addEventListener('change', ()=>{ setFxLevel(fxSel.value); if(shSel) shSel.value = shadersEnabled() ? 'on' : 'off'; document.querySelectorAll('select[id^="fxSelect"]').forEach(x=>{ x.value = fxLevelSetting(); }); showToast((TX('toast.effects') + ' ') + fxSel.options[fxSel.selectedIndex].text.split(' —')[0]); });
  }
  const fxStSel = document.getElementById('fxStyleSelect'+idSuffix);
  if(fxStSel){
    fxStSel.innerHTML = [['classic','Classic'],['pixel','Pixel'],['minimal','Minimal']].map(([v, l])=> `<option value="${v}">${l}</option>`).join('');
    fxStSel.value = fxStyle();
    fxStSel.addEventListener('change', ()=>{ setFxStyle(fxStSel.value); document.querySelectorAll('select[id^="fxStyleSelect"]').forEach(x=>{ x.value = fxStyle(); }); showToast(TX('toast.effectsStyle') + ' ' + fxStSel.options[fxStSel.selectedIndex].text); });
  }
  const fxAutoSel = document.getElementById('fxAutoSelect'+idSuffix);
  if(fxAutoSel){
    fxAutoSel.innerHTML = `<option value="on">On</option><option value="off">Off</option>`;
    fxAutoSel.value = fxAutoEnabled() ? 'on' : 'off';
    fxAutoSel.addEventListener('change', ()=>{ try{ localStorage.setItem(FX_AUTO_KEY, fxAutoSel.value); }catch(e){} document.querySelectorAll('select[id^="fxAutoSelect"]').forEach(x=>{ x.value = fxAutoEnabled() ? 'on' : 'off'; }); });
  }
  const vlSel = document.getElementById('voiceLinesSelect'+idSuffix);
  if(vlSel){
    vlSel.innerHTML = [['on','On'],['leaders','Leaders only'],['off','Off']].map(([v, l])=> `<option value="${v}">${l}</option>`).join('');
    vlSel.value = voiceLinesMode();
    vlSel.addEventListener('change', ()=>{ setVoiceLinesMode(vlSel.value); document.querySelectorAll('select[id^="voiceLinesSelect"]').forEach(x=>{ x.value = voiceLinesMode(); }); showToast((TX('toast.voice-lines') + ' ') + vlSel.options[vlSel.selectedIndex].text); });
  }
  const ceSel = document.getElementById('castleEmoteSelect'+idSuffix);
  if(ceSel){ ceSel.innerHTML = `<option value="on">On</option><option value="off">Off</option>`; ceSel.value = castleEmotesOn() ? 'on' : 'off';
    ceSel.addEventListener('change', ()=>{ try{ localStorage.setItem(CASTLE_EMOTE_KEY, ceSel.value); }catch(e){} document.querySelectorAll('select[id^="castleEmoteSelect"]').forEach(x=>{ x.value = ceSel.value; }); castleEmoteClear(); if(matchState) ['A', 'B'].forEach(castleEmotePaint); }); }
  const dsSel = document.getElementById('dialogueSpeedSelect'+idSuffix);
  if(dsSel){
    dsSel.innerHTML = [['slow','Slow'],['medium','Medium'],['fast','Fast']].map(([v, l])=> `<option value="${v}">${l}</option>`).join('');
    dsSel.value = dialogueSpeed();
    dsSel.addEventListener('change', ()=>{ setDialogueSpeed(dsSel.value); document.querySelectorAll('select[id^="dialogueSpeedSelect"]').forEach(x=>{ x.value = dialogueSpeed(); }); showToast((TX('toast.npc-dialogue') + ' ') + dsSel.options[dsSel.selectedIndex].text); });
  }
  const ssSel = document.getElementById('storyScenesSelect'+idSuffix);
  if(ssSel){
    const ssName = {full: TX('ui.story1stage-full'), short: TX('ui.story1stage-short'), off: TX('ui.story1stage-off')};
    ssSel.innerHTML = STORY_SCENES_MODES.map(v=> `<option value="${v}">${escapeHtml(ssName[v])}</option>`).join('');
    ssSel.value = storyScenesMode();
    ssSel.addEventListener('change', ()=>{ setStoryScenesMode(ssSel.value); document.querySelectorAll('select[id^="storyScenesSelect"]').forEach(x=>{ x.value = storyScenesMode(); }); showToast(TX('toast.story1stage-set', {v: ssSel.options[ssSel.selectedIndex].text})); });
  }
  const emSel = document.getElementById('emojiStyleSelect'+idSuffix);
  if(emSel){
    emSel.innerHTML = EmojiStyle.sets().concat('system').map(v=> `<option value="${v}">${EMOJI_SET_NAMES[v] || v}</option>`).join('');
    emSel.value = EmojiStyle.get(); EmojiStyle.refreshCredits();
    emSel.addEventListener('change', ()=>{ EmojiStyle.set(emSel.value).then(ok=>{ if(emSel.value !== 'system' && !ok){ try{ localStorage.setItem(EMOJI_STYLE_KEY, 'system'); }catch(e){} emSel.value = 'system'; } document.querySelectorAll('select[id^="emojiStyleSelect"]').forEach(x=>{ x.value = EmojiStyle.get(); }); }); });
  }
  wireLanguageSelects();
  { const ls = document.getElementById('layoutSelect'+idSuffix); if(ls){ ls.innerHTML = [['A', 'ui.nav3-layout-a'], ['B', 'ui.nav3-layout-b'], ['C', 'ui.nav3-layout-c']].map(([v, k])=> `<option value="${v}">${escapeHtml(TX(k))}</option>`).join(''); ls.value = nav3Layout(); ls.addEventListener('change', ()=> nav3SetLayout(ls.value)); } }
  { const ms = document.getElementById('menuSelect'+idSuffix); if(ms){ ms.innerHTML = [['village', _t('Village')], ['list', TX('ui.vl-menu-list')]].map(([v, t])=> `<option value="${v}">${escapeHtml(t)}</option>`).join(''); ms.value = villageMenuValue(); ms.addEventListener('change', ()=> villageMenuSet(ms.value)); } }
  const atmo = document.getElementById('atmosphereSelect'+idSuffix);
  if(atmo){
    atmo.innerHTML = ATMOSPHERES.map(x=> `<option value="${x.id}">${x.label}</option>`).join('');
    atmo.value = loadAtmosphere();
    atmo.addEventListener('change', ()=> setAtmosphere(atmo.value));
  }
  const open = ()=>{
    panel.hidden = false; SETTINGS_OPEN.add(idSuffix); settingsFlagSync();
    if(!idSuffix) renderSettingsLinks();
    if(atmo) atmo.value = loadAtmosphere();
    if(emSel){ emSel.value = EmojiStyle.get(); EmojiStyle.refreshCredits(); }
    btn.classList.add('is-open');
    btn.setAttribute('aria-expanded','true');
  };
  const close = ()=>{
    panel.hidden = true; SETTINGS_OPEN.delete(idSuffix); settingsFlagSync();
    btn.classList.remove('is-open');
    btn.setAttribute('aria-expanded','false');
  };
  btn.addEventListener('click', (e)=>{
    e.stopPropagation();
    if(panel.hidden) open(); else close();
  });
  panel.addEventListener('click', e=>{ if(e.target && e.target.closest && e.target.closest('.settings-close')) closeAnyOpenSettingsPanel(); e.stopPropagation(); });
  if(SETTINGS_OPEN.has(idSuffix)) open();
}
function castleCastOfCard(id){ const d = id && getCardDefs()[id], g = d && d.animal ? animalGroupOf(d.animal) : ''; return CASTLE_CAST_OF[id] || (id in CASTLE_CAST ? id : '') || CASTLE_CAST_OF[d && d.animal] || CASTLE_CAST_OF[g] || ''; }
function castleEmotePaint(side){ const t = hqTileEl(side); if(!t) return; const b = t.querySelector('.m1-btn'); if(b) b.remove(); t.insertAdjacentHTML('beforeend', castleEmoteBtnHTML(side)); }
async function duelUnseal(key, t){ const [iv, x] = String(t || '').split('.'); return netClean(JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name: 'AES-GCM', iv: duelUnB64(iv)}, key, duelUnB64(x))))); }
function duelLentDeck(seed){ const defs = gdDefs(); for(let i = 0; i < 40; i++){ let d = null; try{ d = Ghosts.generateGhostDeck(defs, 1, (seed + i * 7919) >>> 0); }catch(e){} if(d && duelDeckOk(d, null)) return d; } return publicDeck(myDeckCounts); }
function duelAfter(){ if(!matchState && !DUEL) duelDropOld(); standsLeave(); if(!duelStart.on) return; duelStart.on = false; if(!loadTutorialDone()) switchTab('home'); if(duelStart.splash && !DUEL){ duelStart.splash = false; if(!(myProfile && myProfile.name)) showLoginScreen(); } }
function duelNextPick(k){
  const m = matchState, N = m && m.duel && m.over && duelNextOf(m); if(!N || N.mine || N.done || N.gone || !duelTwistOf(k)) return;
  N.mine = {k, n: Math.floor(Math.random() * 1e6)}; duelNextSend(m); try{ SoundKit.cardFlip ? SoundKit.cardFlip() : SoundKit.woodKnock(); }catch(e){} duelNextPaint(m);
  const t = setInterval(()=>{ if(matchState !== m || N.done || N.gone) return clearInterval(t); duelNextSend(m); }, 2500); duelNextTry(m); }
function duelNextTry(m){
  const N = duelNextOf(m); if(N.done || !N.mine || !N.foe || !m.over) return; N.done = true; duelNextSend(m);
  const a = m.duel.host ? N.mine : N.foe, b = m.duel.host ? N.foe : N.mine, plain = N.foe.k === 'again', same = a.k === b.k, k = plain ? '' : same ? a.k : ((a.n + b.n) % 2 ? b : a).k, nextFight = ()=>{ if(matchState !== m) return; const d = m.duel; m._nextGo = true; endMatch(); duelAgain(d, k); };
  if(plain) return nextFight(); duelCoin(N.mine.k, N.foe.k, k, same, nextFight); }
function standsBlind(p){ const o = Object.assign({}, p); ['deckCounts', 'character'].forEach(k=> delete o[k]); o.hand = (p.hand || []).map((c, i)=> ({uid: 'h' + i})); o.deck = (p.deck || []).map(()=> 0); return o; }
function barkCall(d){ const f = typeof Sound3 !== 'undefined' && Sound3.callOf(d); if(!f || !Sound3.takes['call_' + f] || SoundKit.getVoiceVolume() <= 0) return false; SoundKit.creatureCall(f); return true; }
async function rankFlush(kind){
  if(!rankOnline()) return; const s0 = rankLoad(), o = s0.open[kind];
  if(!s0.wait[kind] && o && o.out != null && !rankStarts[o.ref]){ s0.wait[kind] = {ref: o.ref, outcome: o.out}; delete s0.open[kind]; rankSave(s0); }
  const w = s0.wait[kind]; if(!w) return; const d = await rankCall('rank_report', {p_kind: kind, p_ref: w.ref, p_outcome: w.outcome}); if(d.err) return;
  const s = rankLoad(); if(rankWaitDone(kind, s, w.ref)){ rankTake(kind, s, d); rankSave(s); }
}
function renderExpeditionSubTab(){ return ensureGroup("expedition").then(()=> renderExpeditionSubTab.apply(this, arguments)); }