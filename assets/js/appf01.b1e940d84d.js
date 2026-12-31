
function migrateNodeKey(mapId, key){
  if(typeof key !== 'string') return key;
  if(mapId === 'mm'){ const m = /^mm-(\d+)$/.exec(key); return m ? `6-MM-${m[1]}` : key; }
  const t = LEGACY_NODE_KEYS[mapId]; return (t && Object.prototype.hasOwnProperty.call(t, key)) ? t[key] : key;
}
function migrateLegacyNodeIds(){
  try{
    const keys = []; for(let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if(k && k.startsWith('bramblewood_')) keys.push(k); }
    keys.forEach(k=>{ try{ const raw = localStorage.getItem(k), v = migrateStoredNodeValue(k, raw); if(v !== raw) localStorage.setItem(k, v); }catch(e){} });
  }catch(e){   }
}
function triggerDetailText(t){ let p = ''; try{ p = triggerPreviewText(t); }catch(e){ return ''; } const i = p.indexOf(', '); const d = i >= 0 ? p.slice(i + 2) : p; return d.charAt(0).toUpperCase() + d.slice(1); }
function emojiNudgeStyle(fb){
  try{ const n = EMOJI_NUDGE[String(fb).replace(/️/g, '')]; if(!n || typeof EmojiStyle === 'undefined' || !EmojiStyle || EmojiStyle.active() !== 'fluent') return ''; return ` style="--enx:${n[0]}em;--eny:${n[1]}em"`; }catch(e){ return ''; }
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
function bloomCopyLabel(bc){ return TX('ui.bl-head', {when: bloomCopyWhenText(bc)}); }
function transformCondsOf(tf){ const w = tf && (tf.when != null ? tf.when : TRANSFORM_PRESETS_APP[tf.name]); return (Array.isArray(w) ? w : [w]).filter(Boolean).map(x=> String(x).toLowerCase().replace(/\s+/g, '')); }
function valSuffix(v){ return (v === true || v === 1 || v === '1' || v == null) ? '' : ' ' + v; }
function oneOffTagHTML(){ return ensureGroup("admin").then(()=> oneOffTagHTML.apply(this, arguments)); }
function e22FortifyParts(v){ const out = {}; if(!v) return out;
  if(typeof v === 'object'){ E22_FP.forEach(k=>{ const n = Math.round(Number(v[k])||0); if(n > 0) out[k] = n; }); return out; }
  String(v).split(/[,;&]/).forEach(x=>{ const t = x.trim().toLowerCase(); if(!t) return; const m = /([+-]?\d+)/.exec(t), n = m ? Math.abs(Number(m[1])) : 1;
    const k = /health|hp/.test(t) ? 'health' : /thorn/.test(t) ? 'thorns' : /regen/.test(t) ? 'regen' : /bolt/.test(t) ? 'bolt' : /shield/.test(t) ? 'shield' : /armou?r/.test(t) ? 'armor' : null;
    if(k && n > 0) out[k] = (out[k]||0) + n; }); return out; }
function e22ResName(r){ return ({lumber:()=> TX('ui.e22-res-lumber'), stone:()=> TX('ui.e22-res-stone'), metal:()=> TX('ui.e22-res-metal'), uranium:()=> TX('ui.e22-res-uranium'), pearl:()=> TX('ui.e22-res-pearl'), gold:()=> TX('ui.e22-res-gold'), grace:()=> TX('ui.e22-res-grace')}[r] || (()=> TX('ui.e22-res-lumber')))(); } function skillDefaultGet(k){ return skillDefaultGets[k] || (skillDefaultGets[k] = e=> e[k]); }
function rarityDef(key){ return RARITY_DEFS.find(r=>r.key===key) || RARITY_DEFS[1]; }
function foilClass(d){ return (d && d.splashEffect==='foil') ? 'card-tile-foil' : ''; }
function procSkillText(verb){ return v=>{ const c = Array.isArray(v) ? Number(v[0])||0 : 0, d = Array.isArray(v) ? Math.max(1, Number(v[1])||1) : 1, rs = `${d} round${d === 1 ? '' : 's'}`;
  return !c ? `Its hits can ${verb}.` : c >= 100 ? `Its hits ${verb} for ${rs}.` : `Its hits have a ${c}% chance to ${verb} for ${rs}.`; }; }
function sk3SpellText(sp){
  if(sp.do === 'graveCall') return TX('ui.spell3-grave-call', {cap: sp.cap || 10});
  if(sp.do === 'smokeScreen') return TX('ui.spell3-smoke-screen', {n: sp.amount || 2});
  if(sp.do === 'magnet') return TX('ui.spell3-magnet', {n: sp.amount || 2});
  return null; }
function sknew1WhoText(k, w){ return TX('ui.sknew1-who-' + (w === 'random' ? (SKNEW1_TOK[k].buff ? 'random-ally' : 'random-foe') : w)); }
function skillText(p, v, e){ const f = SKILL_TEXT[p.key], n = p.numberKey ? (e||{})[p.numberKey] : undefined; try{ return f ? f(v, n, e) : p.desc(v, n, e); }catch(_){ return p.desc(v, n, e); } }
function revealInTutorial(){ try{ return typeof matchState !== 'undefined' && !!matchState && matchState.mode === 'tutorial' && !matchState.over; }catch(e){ return false; } }
function skillOrderSortChips(out, kOf){ let prev = ''; const ks = new Map(); out.forEach(h=>{ const k = kOf.get(h) || (/data-sk="(\w+)"/.exec(h) || [])[1] || prev; ks.set(h, k); prev = k; });
  const sorted = skillOrderSort(out, h=> ks.get(h)); out.length = 0; sorted.forEach(h=> out.push(h)); }
function cheat2Flags(){ return cheat2State().flags.slice(); }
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
function cheat2GainIssues(prev, next, granted){ const out = []; if(!prev || !next) return out;
  Object.keys(CHEAT2_GAIN_CAP).forEach(k=>{ const up = (Number(next[k]) || 0) - (Number(prev[k]) || 0) - ((granted || {})[k] || 0); if(up > CHEAT2_GAIN_CAP[k]) out.push({k, up: Math.round(up)}); });
  return out; }
function versionBanner(kind, text, btnLabel, onBtn){
  if(document.getElementById('versionBanner')) return;
  const b = document.createElement('div'); b.id = 'versionBanner'; b.className = 'version-banner is-' + kind; b.setAttribute('role', 'alert');
  b.innerHTML = `<span>${escapeHtml(text)}</span>${btnLabel ? `<button type="button" class="btn small primary">${escapeHtml(btnLabel)}</button>` : ''}<button type="button" class="btn small ghost vb-close" aria-label="Dismiss">✕</button>`;
  const go = b.querySelector('.btn.primary'); if(go) go.onclick = onBtn;
  b.querySelector('.vb-close').onclick = ()=> b.remove();
  document.body.appendChild(b);
  try{ fxHook('banner', b); }catch(e){}
}
function bwSwOn(){ try{ if(bwSwStop || !navigator.serviceWorker || location.protocol !== 'https:' || window.top !== window || (navigator.connection || {}).saveData) return; if(/[?&]nosw\b/.test(location.search)) return bwSwOff(); navigator.serviceWorker.register('sw.js', {updateViaCache: 'none'}).catch(()=>{}); }catch(e){} }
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
  if(typeof matchDefsOverlay !== 'undefined' && matchDefsOverlay) Object.assign(out, matchDefsOverlay);
  return out;
}
function isBasicPackSource(s){ if(!s || s.kind !== 'pack') return false; const t = parseInt(s.tier, 10) || 1; return (t >= 1 && t <= 10) || (t > 100 && t < 200); }
function packsetTierOf(d){ const st = packsetState; return packsetOff || !st || !st.tiers ? 0 : st.tiers[d.derivedFrom || d.id] || 0; }
function rw3Want(d){ const n = (rw3State.n || {})[d.id]; return Math.max(0, Math.min(n == null ? 1 : Math.round(Number(n)) || 0, maxCopiesForRarity(d.rarity || 'common'))); }
function basicPackTierOf(d){
  if(!d || d.token || d.test || isEasterEgg(d)) return 0;
  if(typeof rw3IsReward === 'function' && (rw3IsReward(d) || rw3IsBaby(d))) return 0;
  const ps = typeof packsetTierOf === 'function' ? packsetTierOf(d) : 0; if(ps) return ps;
  const id = d.derivedFrom || d.id, idx = packIndex(), s = cardSourceOf(d);
  if(isBasicPackSource(s)){ const f = idx.first[id]; if(f) return packTierOfMapNumber(f.n) || 0; }
  else if(s.kind === 'pack') return 0;
  return idx.extra[id] || 0;
}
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
function mapNumberOf(mapId){
  if(mapId === 'mtut12') mapId = 'mtut';
  const all = typeof CONQUEST_MAPS!=='undefined' ? CONQUEST_MAPS : [], m = all.find(x=> x.id===mapId); if(!m) return null;
  const main = mainConquestMaps(); const i = main.indexOf(m.sub ? all.find(x=> x.id===m.parent) : m);
  return i < 0 ? null : i;
}
function tutSideNodeHidden(map, node){
  try{ if(!map || map.id !== 'mtut' || !node || TUT_SIDE_GATE[node.key] == null || (typeof conquestLayoutEdit !== 'undefined' && conquestLayoutEdit)) return false;
    return !loadTutorialDone() || !loadTutorial2Done();
  }catch(e){ return false; }
}
function mainConquestMaps(){ return (typeof CONQUEST_MAPS!=='undefined' ? CONQUEST_MAPS : []).filter(m=> !m.sub); }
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
async function net1OvrSnaps(rows){
  const ids = rows.filter(r=> r && r.deleted && typeof r.id === 'string' && !r.id.startsWith('__cfg:')).map(r=> r.id);
  if(!ids.length) return rows;
  const { data, error } = await sbClient.from('card_overrides').select('id, deleted_snapshot').in('id', ids);
  if(error || !Array.isArray(data)) throw error || new Error('no snapshots');
  const m = {}; data.forEach(s=>{ if(s && s.id) m[s.id] = s.deleted_snapshot; });
  return rows.map(r=> ids.includes(r.id) ? Object.assign({}, r, {deleted_snapshot: m[r.id] == null ? null : m[r.id]}) : r);
}
function net1OvrCacheWrite(rows, at, merge){
  try{
    let cache = merge ? JSON.parse(localStorage.getItem(NET1_OVR_CACHE_KEY) || 'null') : {build: NET1_OVR_FMT, at, rows: {}};
    if(!cache || cache.build !== NET1_OVR_FMT || !cache.rows) return;
    rows.forEach(r=>{ if(r && typeof r.id === 'string') cache.rows[r.id] = net1OvrSlim(r); });
    localStorage.setItem(NET1_OVR_CACHE_KEY, JSON.stringify(cache));
  }catch(e){ try{ localStorage.removeItem(NET1_OVR_CACHE_KEY); }catch(e2){} }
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
function applyOverridesCopy(){
  try{ const c = JSON.parse(localStorage.getItem(NET1_OVR_CACHE_KEY) || 'null'); if(!c || c.build !== NET1_OVR_FMT || !c.rows) return; const rows = Object.values(c.rows);
    rows.forEach(r=>{ try{ applyOverrideRow(r); }catch(e){} }); ovrSince(rows); }catch(e){}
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
function ambienceFlavorForMatch(m){ const id = m && m.conquestNode && m.conquestNode.mapId; return id && MATCH_AMBIENCE_FLAVOR.has(id) ? id : null; }
function codexViewModeStored(){ const m = uiSticky('codexView').mode; return m === 'full' ? 'full' : m === 'grid' ? 'compressed' : 'album'; }
function fxLevelSetting(){
  let v = null; try{ v = localStorage.getItem(FX_KEY); }catch(e){}
  if(FX_ORDER.includes(v)) return v;
  const lowPower = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.connection && navigator.connection.saveData);
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  return reduce ? 'low' : lowPower ? 'med' : 'high';
}
function mapCovered(){ const n = performance.now(); if(n - mapCoverAt > 250){ mapCoverAt = n; try{ mapCoverV = !!document.querySelector('.modal-overlay:not([hidden]), .ds2-overlay, #packOpenOverlay:not([hidden]), .rr-stage, .way-scene, .pz-screen'); }catch(e){ mapCoverV = false; } } return mapCoverV; }
function applyFxLevel(){ try{ document.documentElement.dataset.fx = fxLevelShown();   }catch(e){} }
function fxAutoEnabled(){ try{ return localStorage.getItem(FX_AUTO_KEY) !== 'off'; }catch(e){ return true; } }
function artWarmAffordsAll(){
  try{ const c = navigator.connection; if(!c) return !(window.matchMedia && matchMedia('(pointer: coarse)').matches); return !(c.saveData || c.type === 'cellular' || /(^|-)(2g|3g)$/.test(c.effectiveType || '')); }catch(e){ return true; }
}
function preloadFightAssets(m){
  if(!m || m._preloaded || m.fxLib) return; m._preloaded = true;
  fightPreloadHold.length = 0;
  const defs = getCardDefs(), ids = fightDefIdsOf(m), urls = new Set(), glyphs = new Set(['✖', '🧪', '💀', '⚡', '🕐', '⏳', '✨', '🔥', '❄️', '☠️', '🩸', '💥', '🛡', '🍃', '🌿', '✚', '🪵', '👻', '🐾', '🪓', '⏩', '🪃']);
  ids.forEach(id=>{ const d = defs[id]; if(d.art) urls.add(d.art); if(d.icon) glyphs.add(d.icon);
    Object.keys(d.effects || {}).forEach(k=>{ if(typeof SKILL_ICON !== 'undefined' && SKILL_ICON[k]) glyphs.add(SKILL_ICON[k]); }); });
  [1, 2].forEach(p=>{ const ch = m.players && m.players[p] && m.players[p].character; if(ch && ch.art) urls.add(ch.art); if(ch && ch.icon) glyphs.add(ch.icon); });
  try{ const fr = matchFieldRules(m); matchFieldCondRows(m, fr).forEach(row=>{ const a = fieldArtOf(fieldArtKeyOfRow(row, fr)); if(a) urls.add(a); }); }catch(e){}
  try{ Object.values(FIELD_EFFECT_ART_KEY).forEach(k=>{ const a = fieldArtOf(k); if(a) urls.add(a); }); }catch(e){}
  try{ Object.values(CARD_BACKINGS).forEach(b=>{ if(b && b.art) urls.add(b.art); }); }catch(e){}
  try{ if([...ids].some(id=>{ const e = defs[id].effects || {}; return e.arrow || e.fireArrow || e.iceArrow; })){ if(ARROW_PNG) urls.add(ARROW_PNG); if(FIRE_ARROW_PNG) urls.add(FIRE_ARROW_PNG); } }catch(e){}
  urls.forEach(u=>{ if(!u || /^art\//.test(u)) return; try{ const img = new Image(); img.decoding = 'async'; img.src = u; if(img.decode) img.decode().catch(()=>{}); fightPreloadHold.push(img); }catch(e){} });
  try{ const g = document.createElement('div'); g.setAttribute('aria-hidden', 'true');
    g.style.cssText = 'position:fixed; left:-10000px; top:0; opacity:0; pointer-events:none; font-size:28px; white-space:nowrap; contain:strict; width:4000px; height:40px;';
    g.textContent = [...glyphs].join(' '); document.body.appendChild(g); setTimeout(()=> g.remove(), 1500); }catch(e){}
  try{ const c = SoundKit.audioContext && SoundKit.audioContext(); if(c){ if(c.state === 'suspended' && c.resume) c.resume().catch(()=>{});
    const b = c.createBuffer(1, 1, c.sampleRate), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(); } }catch(e){}
}
function artPosOf(d){ const v = d && d.artPosY; if(v === undefined || v === null || v === '') return null; const n = Math.round(Number(v)); return Number.isFinite(n) && n !== 50 ? Math.max(0, Math.min(100, n)) : null; }
function artPosStyle(d){ const n = artPosOf(d); return n === null ? '' : ` data-apy style="--apy:${n}; object-position:50% ${n}%"`; }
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
function cardArchetypeKey(d){
  const line = inferMechanicLine(d||{}); if(line && line !== 'none' && line !== 'None' && CARD_ARCHETYPE_MARK[line]) return line;
  if((d.archetypes||[]).includes('Ecclesia') || d.prayerReq > 0) return 'grace';
  return null;
}
function archMarkHTML(d, waitShown, live){
  if(!d || d.isCastle || d.field || d.cardType==='materia') return '';
  const key = cardArchetypeKey(d); if(!key) return '';
  if(cardFrameArch(d, cardBackingKind(d))) return '';
  let [t, icon] = CARD_ARCHETYPE_MARK[key];
  const ww = !waitShown ? 0 : live ? 24 : (Math.min(3, Math.max(1, d.wait|0)) * 11 + 14);
  return `<div class="archmark ${waitShown ? 'with-wait' : ''}" style="--ww:${ww}px" title="${escapeAttr(t + ' archetype')}" aria-hidden="true">${icon}</div>`;
}
function socketsRevealed(){ try{ if(typeof adminModeEnabled !== 'undefined' && adminModeEnabled && adminAllowed()) return true; }catch(e){} try{ return furthestMapReached() >= SOCKET_REVEAL_MAP; }catch(e){ return false; } }
function socketSlotHTML(d){
  if(!socketsRevealed()) return '';
  let n = 0; try{ n = typeof socketSlotsOf === 'function' ? socketSlotsOf(d) : 0; }catch(e){ n = 0; } if(!(n > 0)) return '';
  const gems = d.socketGem && typeof gemParts === 'function' ? gemParts(d.socketGem) : [];
  return Array.from({length: Math.min(n, 4)}, (_, i)=>{ const k = gems[i] && typeof socketKind === 'function' ? socketKind(gems[i]) : null, base = k ? (k.base || k.id) : '';
    const tip = k ? TX('ui.h1-slot-full', {gem: socketGemName(k.id)}) : TX('ui.h1-slot-empty');
    return `<div class="h1-slot ${k ? 'is-full mk-' + base : 'is-empty'}"${i ? ` style="top:calc(38% + ${i * 22}px)"` : ''} title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}" role="img">${k ? `<span>${k.icon}</span>` : ''}</div>`; }).join('');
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
function cardSizeAttr(opts){ const s = opts && opts.size; return CARD_SIZES.includes(s) ? ` data-size="${s}"` : ''; }
function nmShown(name){ try{ return (window.BramblewoodI18n && BramblewoodI18n.translate(String(name || ''))) || name; }catch(e){ return name; } }
function nmHTML(name, costParts, wait){ const eng = name; name = nmShown(name); const sc = nmFitScale(name), ce = nmPartsEm(costParts), we = nmWaitEm(wait);
  const lw = Math.max(1, ...String(name || '').split(/\s+/).filter(Boolean).map(nmWidthEm));
  const st = `--nm-lw:${Math.round(lw * 100) / 100};--nm-w:${Math.round(nmWidthEm(name) * 100) / 100};` + (ce ? `--nm-cem:${ce};` : '') + (we ? `--nm-wem:${we};` : '');
  const words = String(name || '').split(/\s+|(?<=-)/).filter(Boolean).map(nmWidthEm);
  const lines = room=>{ let n = 0, run = room; for(const e of words){ if(run + .25 + e <= room) run += .25 + e; else { n += Math.ceil(e / room) || 1; run = e % room || room; } } return n; };
  return `<div class="nm${lines(4.7) > 2 || words.some(e=> e > 4.7) ? ' nm-long' : ''}${lines(6.9) > 3 ? ' nm-xlong' : ''}"${typeof nmFontOk === 'undefined' || nmFontOk ? '' : ` data-est="${escapeAttr(eng)}"`  } style="${st}"><span class="nmt"${sc < 1 ? ` style="--nm-s:${sc}"` : ''}>${escapeHtml(eng)}</span></div>`; }
function armorRowHTML(now, own, magic, ownMagic){ const h = shieldRunHTML(now, own, false) + shieldRunHTML(magic, ownMagic, true); return h ? `<span class="armor-row">${h}</span>` : ''; }
function armorRowOf(d, live){
  const e = (maskHiddenSkills(d).effects) || {}, o = (ownDefOf(d).effects) || {};
  if(d._foe && ['armor', 'magicArmor'].some(k=> (d.effects||{})[k] && !e[k])) return '';
  const own = armorN(o.armor), ownM = armorN(o.magicArmor);
  return armorRowHTML(live ? live.armor : armorN(e.armor), e.armor === undefined && !live ? 0 : own, live ? live.magic : armorN(e.magicArmor), e.magicArmor === undefined && !live ? 0 : ownM);
}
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
function eng28FightDark(){ try{ const m = matchState; if(!m) return false; if(matchDarkLevel(m)) return true;
  return [1, 2].some(pid=> m.players && m.players[pid] && ['left', 'center', 'right'].some(sd=> (m.players[pid].row[sd] || []).some(c=> c && c.hp > 0 && ((getCardDefs()[c.defId] || {}).effects || {}).castDarkness))); }catch(e){ return false; } }
function echo1PipOff(bopts){ if(!eng28DarkPipOff(bopts)) return false; try{ const m = matchState, f = m.engine && m.engine.getField ? m.engine.getField() : null; if(f && f.id === 'fog') return false;
  return ![1, 2].some(pid=> m.players && m.players[pid] && ['left', 'center', 'right'].some(sd=> (m.players[pid].row[sd] || []).some(c=> c && c.hp > 0 && (c.smoke > 0 || c.blind > 0 || ((getCardDefs()[c.defId] || {}).effects || {}).stealth)))); }catch(e){ return false; } }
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
function dcSetFace(root, face){ const dc = root && (root.matches && root.matches('[data-dc]') ? root : root.querySelector && root.querySelector('[data-dc]')); if(!dc) return;
  if(dc._dc) return dc._dc.show(face); dc.classList.toggle('is-still', detailStill()); dc.dataset.face = face === 'back' ? 'back' : 'front'; }
function editorDraftFromForm(){ return ensureGroup("admin").then(()=> editorDraftFromForm.apply(this, arguments)); }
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
function isHostedOnline(){ try{ return /^https?:$/.test(location.protocol); }catch(e){ return false; } }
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
function markNameChosen(){ try{ localStorage.setItem(NAME_CHOSEN_KEY, '1'); }catch(e){} }
function cloudTestOffline(){ try{ return !!navigator.webdriver && !window.__bwAllowCloud; }catch(e){ return false; } }
function walletPut(v){ walletMem = v; try{ if(v) localStorage.setItem(WALLET_KEY, JSON.stringify(v)); else localStorage.removeItem(WALLET_KEY); }catch(e){ try{ localStorage.removeItem(WALLET_KEY); }catch(e2){} } }
function walletLeft(g, was, is){ const o = {}; Object.keys(g || {}).forEach(k=>{ o[k] = Math.max(0, (Number(g[k]) || 0) - Math.max(0, (Number(is[k]) || 0) - (Number(was[k]) || 0))); }); return o; }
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
function sync2BaseRead(uid){ uid = uid || cloudUserId;
  try{ const v = JSON.parse(localStorage.getItem(SYNC2_BASE_KEY + ':' + uid) || 'null'); if(v && typeof v === 'object' && !Array.isArray(v)) return v;
    return localStorage.getItem(SYNC2_BASE_KEY + ':synced:' + uid) ? {} : null; }catch(e){ return null; }
}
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
function tutorialFullyDone(){
  if(!loadTutorialDone()) return false;
  if(typeof matchState!=='undefined' && matchState && matchState.mode==='tutorial') return false;
  for(const id of ['factionScreen','tutorialDeckPickerScreen','splashScreen']){
    const el = document.getElementById(id);
    if(el && !el.hidden) return false;
  }
  return true;
}
function hideSignInBanner(){ const b = document.getElementById('signInBanner'); if(b) b.remove(); document.body.classList.remove('has-signin-banner'); stackLater(); }
function raidShardsClean(v){ const out = {}; if(v && typeof v === 'object' && !Array.isArray(v)) Object.keys(v).forEach(k=>{ const n = Math.floor(Number(v[k])); if(k && n > 0 && isFinite(n)) out[String(k).slice(0, 64)] = n; }); return out; }
function staminaSteps(key, max){ try{ return Math.max(0, Math.min(max, parseInt(localStorage.getItem(key)||'0', 10) || 0)); }catch(e){ return 0; } }
function placeStamina(where){ const P = STAMINA_PLACES[where]; return P ? staminaSteps(P.key, P.costs.length) : 0; }
function energyMax(){ return ENERGY_MAX_BASE + STAMINA_ORDER.reduce((s, w)=> s + STAMINA_PLACES[w].each * placeStamina(w), 0); }
function saveEnergyState(s){ if(s && s.ui17Inf) return;   try{ localStorage.setItem(ENERGY_KEY, JSON.stringify(s)); }catch(e){} }
function ui17InfEnergyStored(){ try{ return localStorage.getItem(UI17_INF_ENERGY_KEY) === '1'; }catch(e){ return false; } }
function refreshEnergyButtons(){ const e = currentEnergy(); document.querySelectorAll('button[data-energy-cost]').forEach(b=>{ const short = e < (+b.dataset.energyCost||0); b.disabled = !!b.dataset.edLocked;   b.classList.toggle('is-energy-short', short); if(short || b.dataset.noKeys) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled'); }); }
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
function settleRaidPoints(){
  const RM = raidTicketModel(); if(!RM){ if(myCurrencies.raidPoints==null) myCurrencies.raidPoints = RAID_POINTS_MAX; return myCurrencies.raidPoints; }
  const box = raidTicketBox(), s = RM.settleTickets(box, Date.now(), {cap: RAID_POINTS_MAX, regenMs: RAID_POINTS_REGEN_MS});
  if(s.n !== box.n || s.cycle !== box.cycle || (s.n < RAID_POINTS_MAX && s.at !== box.at)) storeRaidTicketBox(s);
  return myCurrencies.raidPoints;
}
function currentRaidPoints(){ return settleRaidPoints(); }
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
function saveCardLevels(skipCloudPush){ try{ localStorage.setItem('bramblewood_arena_levels', JSON.stringify(myCardLevels)); }catch(e){} if(!skipCloudPush) cloudPushCardLevels(); }
function hatchlingIds(){ if(!window.__bwHatch){ try{ window.__bwHatch = new Set(JSON.parse(localStorage.getItem('bramblewood_hatchlings_v1') || '[]')); }catch(e){ window.__bwHatch = new Set(); } } return window.__bwHatch; }
function isHatchling(id){ return hatchlingIds().has(id) && !((typeof myCardLevels !== 'undefined' && myCardLevels && myCardLevels[id]) > 0); }
function getCardLevel(defId){ if(isHatchling(defId)) return 0; const d = (typeof CARD_DEFS_BASELINE!=='undefined' && CARD_DEFS_BASELINE[defId]) || (typeof liveCards!=='undefined' && liveCards[defId]) || null; return Math.max(cardBaseLevel(d), Math.min(LIMIT_BREAK_LEVEL, myCardLevels[defId]||0)); }
function copiesOtherTab(){ try{ return localStorage.getItem('bramblewood_arena_card_copies') !== copiesSavedText; }catch(e){ return false; } }
function topCopyLevel(id){ const a = myCardCopies[id] || []; let t = -1; a.forEach(c=>{ const L = copyLevel(id, c); if(L > t) t = L; }); return t; }
function copyModelSyncAll(){ Object.keys(myCardCopies || {}).forEach(id=>{ try{ copyModelSync(id); }catch(e){} }); }
function syncTestRules(){ try{ const o = {}; TEST_RULE_DEFS.forEach(r=>{ o[r.key] = testRuleOn(r.key); }); globalThis.BramblewoodTestRules = o; }catch(e){} }
function loadForgeTierEdits(){ try{ return JSON.parse(localStorage.getItem(FORGE_TIER_EDITS_KEY) || '{}') || {}; }catch(e){ return {}; } }
function genDeckId(){ return genUUID(); }
function deckLeaderIdOf(d){ let ld = null; try{ ld = d && d.leaderId && getCardDefs()[d.leaderId]; }catch(e){} return ld && !(!ld.cardType || ld.cardType === 'unit') ? DECK_DEFAULT_LEADER_ID : ((d && d.leaderId) || DECK_DEFAULT_LEADER_ID); }
function loadHero(){ try{ const h = JSON.parse(localStorage.getItem(HERO_KEY)||'null'); if(h && HERO_PEOPLES[h.people]) return heroXpMigrate(Object.assign({xp:0, alloc:{atk:0,hp:0,speed:0}, picks:{}, materia:{}, battles:0, wins:0}, h)); }catch(e){} return null; }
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
function ratingWeightOf(d){ if(!d) return 0; const r = d.rarity || 'common', as = (RARITY_DEFS.find(x=> x.key===r) || {}).as; return RATING_WEIGHT[r] || RATING_WEIGHT[as] || 1; }
function ratingLevelFactor(L, cap){ L = Math.max(0, Math.min(cap || 11, Number(L)||0)); return L <= 0 ? 0.7 : 1 + (L - 1) * 0.31; }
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
function snapshotHash(d){ return String(hashStr(JSON.stringify(d))); }
function sf1Device(){ let d = null; try{ d = localStorage.getItem(SF1_DEVICE_KEY); }catch(e){} if(!d){ d = sf1DeviceMem = sf1DeviceMem || Math.random().toString(36).slice(2, 8); try{ localStorage.setItem(SF1_DEVICE_KEY, d); }catch(e){} } return d; }
function sf1ProgressMark(v){ const was = v && v.k && sf1ProgressMarkOf(v.uid, true); if(was && was.k) Object.keys(was.k).forEach(n=>{ if(!(n in v.k) && !PROGRESS_KEYS.includes(n)) v.k[n] = was.k[n]; }); sf1Mem = v; try{ if(v) localStorage.setItem(SAVEFAST1_PROGRESS_KEY, JSON.stringify(v)); else localStorage.removeItem(SAVEFAST1_PROGRESS_KEY); }catch(e){ try{ localStorage.removeItem(SAVEFAST1_PROGRESS_KEY); }catch(e2){} } }
function progressShrinkOk(){ try{ return localStorage.getItem(PROGRESS_SHRINK_OK_KEY) === '1'; }catch(e){ return false; } }
function rel3CloseOnTabChange(){
  try{ if(window.StoryUI && StoryUI.dismiss) StoryUI.dismiss('tab'); }catch(e){}
  storyClearDock();
  document.querySelectorAll('.speech-bubble').forEach(b=> b.remove()); try{ bubbleFollowers.clear(); }catch(e){}
  const sw = document.getElementById('deckSwapOverlay'); if(sw && sw.querySelector('#dsKeep')) sw.remove();
}
function storyBeforeFight(){ try{ if(window.StoryUI && StoryUI.dismiss) StoryUI.dismiss('fight'); storyClearDock(); }catch(e){} }
function stackFree(el, b){
  const ctl = [...document.querySelectorAll('button, a[href], input, select, [role="button"], .card-tile')].filter(c=> !c.closest('.dialogue-dock, .toast-host, .signin-banner')).map(c=> c.getBoundingClientRect()).filter(r=> r.width && r.height && r.right > b.left && r.left < b.right && r.bottom > 0 && r.top < innerHeight);
  for(let y = b.top, i = 0; y >= 0; i++){ const hit = ctl.filter(r=> r.top < y + b.height && r.bottom > y); if(!hit.length) return y; y = i ? Math.min(...hit.map(r=> r.top)) - b.height - 4 : innerHeight - b.height - 4; }
  return null;
}
function saveNodeShowcase(){ return ensureGroup("admin").then(()=> saveNodeShowcase.apply(this, arguments)); }
function storyGuideArrive(map, o){
  try{ if(!map || !loadTutorialDone() || s1lRun) return; const n = map.sub ? null : mapNumberOf(map.id);
    { const f0 = loadDialogueFlags(); if(f0['tw:pending'] && !f0['seen:training_wheels_off'] && !dialoguesPending.has('training_wheels_off')){
        s1lWhenFree(map).then(ok=>{ if(ok) playDialogue('training_wheels_off', {stage:true, once:true}); }); return; } }
    if(n === 0 && !(o && o.now) && !loadDialogueFlags()['seen:outskirts_reveal']) return;
    if(!(o && o.now) && storyTwoArrive(map)) return;
    const fl = loadDialogueFlags(), rows = S1L.filter(r=> s1lAt(r, map) && !fl['s1l:' + r[0]] && (r[2] === 'arr' || (r[2] === 'clr' && s1lEnderDone(map) && !storyTwoHere(map.id))));
    return rows.length ? s1lPlay(map, rows, o) : null; }catch(e){ return null; }
}
function mapIdAt(n){ const m = mainConquestMaps()[n]; return m ? m.id : '~map' + n; }
function saveUnlocks(u){ try{ localStorage.setItem(UNLOCKS_KEY, JSON.stringify(u)); }catch(e){} }
function spotAfter(spot){ const a = spotAfterRaw(spot); return Array.isArray(a) ? (a[a.length - 1] || null) : a; }
function spotAfterRaw(spot){ try{ return decorAfter(spot.map, '~spot:' + spot.key, spot.after); }catch(e){ return spot.after; } }
function spotAfterKeys(spot){ const a = spotAfterRaw(spot); return (Array.isArray(a) ? a : [a]).filter(Boolean); }
function migrateFeatureUnlocks(){
  const u = {unlocked:{}, migrated: Date.now(), sched1012: Date.now()};
  if(loadTutorialDone()){ const pr = loadConquestProgress(); FEATURE_SPOTS.forEach(sp=>{ if(spotAvailable(sp, pr)) u.unlocked[sp.key] = true; }); }
  saveUnlocks(u);
  return u;
}
function pl2SpotHidden(sp){ return !!(sp && sp.adminOnly && !(typeof adminModeEnabled !== 'undefined' && adminModeEnabled)); }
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
function subMapIsDark(map){ if(!map) return false; if(isCaveSubMap(map) || map.dark || DARK_MAPS.has(map.id)) return true; try{ if(isCaveMap(map)) return true; }catch(e){}
  try{ return map.nodes.some(n=> n.kind !== 'tutorial' && (n.rules || {}).dark); }catch(e){ return false; } }
function wanderingMerchantToday(){
  if(!featureUnlocked('shop')) return null;
  const pr = loadConquestProgress();
  const maps = CONQUEST_MAPS.filter(m=> !m.sub && isMapUnlocked(m, pr));
  if(!maps.length) return null;
  const r = seededRng(hashStr('wanderer:' + localDayKey()));
  const map = maps[Math.floor(r()*maps.length)], who = WANDERERS[Math.floor(r()*WANDERERS.length)];
  return Object.assign({mapId: map.id, mapName: map.name, seed: Math.floor(r()*1e9)}, who);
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
function roadCurveFights(map){ return (map.nodes || []).filter(n=> n.deck && Object.keys(n.deck).length && n.kind !== 'tutorial' && !/raidboss|megaraid/.test(n.kind || '')); }
function mapDayNight(mid){ return MAP_DAYNIGHT[mid] || (mid ? 'cycle' : 'day'); }
function mapFieldsOf(mid, node){ const m = mid && node && MAP_FIELDS_BASE.maps[mid]; return (m && m.fights[node.key]) || null; }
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
function volcanoRulesOn(r){ return !!(r && (VOLCANO_LEVELS[r.volcano] || r.lavaTideChance != null || r.petrifyChance != null || r.eruptionChance != null)); }
function volcanoChanceWord(r, key){ const o = volcanoOddsOf(r, 2); if(!o) return ''; return volcanoBand(o[key]) + (r.volcano === 'even' && r[key + 'Chance'] == null ? ', and rising' : ''); }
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
function matchFieldUnrevealed(m){ return !!(m && m.conquestNode && fieldUnrevealedMap(m.conquestNode.mapId)); }
function matchFieldRules(m){ const r = matchFieldRulesBase(m);
  let cast = false; try{ cast = !!(m && !m.over && m.engine && m.engine.darkCastNow && m.engine.darkCastNow(m.players)); }catch(e){}
  return cast && !(r && r.dark) ? Object.assign({}, r || {}, {dark:'dark', darkCast:true}) : r; }
function simulateSkirmishVsDeck(){ return ensureGroup("admin").then(()=> simulateSkirmishVsDeck.apply(this, arguments)); }
function bwDataReady(name){ return !BW_DATA_URLS[name] || !!BW_DATA_LOADED[name]; }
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
function edNodeKindChipHTML(){ return ensureGroup("admin").then(()=> edNodeKindChipHTML.apply(this, arguments)); }
function matchUidOf(m){ if(!m) return null; if(!m.matchUid) m.matchUid = 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); return m.matchUid; }
function openSkirmishGallery(){ return ensureGroup("admin").then(()=> openSkirmishGallery.apply(this, arguments)); }
function dbpAdvanceSortFn(){ return ensureGroup("admin").then(()=> dbpAdvanceSortFn.apply(this, arguments)); }
function mpClean(p){
  const arr = a=> [...new Set((Array.isArray(a) ? a : []).filter(x=> typeof x === 'string' && x))], o = {cards: arr(p && p.cards), submaps: {}, special: arr(p && p.special)};
  Object.keys((p && p.submaps) || {}).forEach(k=>{ const s = p.submaps[k];
    if(Array.isArray(s)) o.submaps[k] = arr(s);
    else { o.submaps[k] = arr(s && s.cards); o.special = arr(o.special.concat(arr(s && s.special))); } });
  return o;
}
function mapPoolScope(mapId){ const sub = mpIsSub(mapId), top = mpTopOf(mapId); return {mapId, top, sub, ent: mpEntry(top)}; }
function openMapCardsEditor(){ return ensureGroup("admin").then(()=> openMapCardsEditor.apply(this, arguments)); }
function xpToNext(level){ const L = Math.max(1, level|0); return Math.round(200 + 50*(L-1) + 20*(Math.pow(1.12, L-1) - 1)); }
function loadXp(){ try{ const x = JSON.parse(localStorage.getItem(XP_KEY)||'null'); if(x && typeof x.xp==='number') return Object.assign({milestones:[]}, x); }catch(e){} return {xp:0, milestones:[]}; }
function levelFromXp(xp){ let level = 1, rest = xp; while(rest >= xpToNext(level)){ rest -= xpToNext(level); level++; } return {level, into: rest, need: xpToNext(level)}; }
function res3InstallRankFlight(){ try{ if(window.FX && window.FX.E && window.FX.E.nodeRankEmblem !== res3RankEmblemFlight) window.FX.E.nodeRankEmblem = res3RankEmblemFlight; }catch(e){} }
function pl2MapViewed(){ try{ if(pl1XpPending) pl1XpOnMapSoon(); }catch(e){} }
function soonCheckMilestones(){
  if(typeof window === 'undefined') return;
  clearTimeout(milestoneCheckTimer);
  milestoneCheckTimer = setTimeout(()=>{ try{ checkXpMilestones(); }catch(e){} try{ dopaAchvCheck(); }catch(e){}   }, 700);
}
function levelBadgeHTML(L){ const own = !L;
  L = L || playerLevelInfo(); if(own) ui25LastBadge = L;
  return `<div class="player-level" id="playerLevelBadge" title="${L.into} / ${L.need} XP to level ${L.level+1}">
    <span class="pl-num">⭐ Level ${L.level}</span><span class="pl-bar"><span style="width:${Math.round(L.into/L.need*100)}%"></span></span><span class="pl-xp">${L.into}/${L.need} XP</span></div>`;
}
function refreshLevelBadge(){ const el = document.getElementById('playerLevelBadge'); const L = playerLevelInfo(), prev = ui25LastBadge; ui25LastBadge = L;
  if(el){ el.outerHTML = levelBadgeHTML(L); try{ if(prev && (L.level > prev.level || (L.level === prev.level && L.into > prev.into)) && fxLevel() !== 'none' && !reducedMotion()) ui25AnimateBadge(document.getElementById('playerLevelBadge'), prev, L); }catch(e){} }
  try{ res3CheckLevelTrack(); }catch(e){} }
function loadLifetimeStats(){ try{ return JSON.parse(localStorage.getItem(STATS_KEY)||'{}') || {}; }catch(e){ return {}; } }
function localDayKey(d){ d = d || new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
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
function mo1FillSlot(def){ const i = CONQUEST_MAPS.findIndex(m=> m.id === def.id); if(i < 0){ CONQUEST_MAPS.push(def); return; }
  delete def.sub; delete def.parent; delete def.entry; def.unlockAfter = CONQUEST_MAPS[i].unlockAfter; CONQUEST_MAPS[i] = def; }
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
function c13NodeIsAdminTest(mapId){ return C13_ADMIN_SUBMAPS.some(m=> m.id === mapId); }
function ambushMap(){ try{ return mainConquestMaps()[AMBUSH_MAP_INDEX] || null; }catch(e){ return null; } }
function roadEnderKind(i){ if(i === 0) return 'skirmish'; if(i < 5) return 'elite'; if(i % 20 === 0) return 'worldboss'; if(i >= 50 && i % 10 === 0) return 'finalboss'; if(i % 5 === 0) return 'boss'; return 'miniboss'; }
function mapsk3PayOwed(){ const p = loadConquestProgress(), o = p.mapsk3Owed; if(!o || !o.length) return 0;
  if(o.includes('pack3')) holdPackForArmoury({kind:'free', id: MAP_FREE_PACKS[3] || 'bronze'});
  if(o.includes('egg') && !loadDialogueFlags()['egg:first']){ setDialogueFlag('egg:first', true); grantEgg('water', 'mq'); }
  delete p.mapsk3Owed; saveConquestProgress(p); return o.length; }
function saveConquestProgress(p){ try{ localStorage.setItem(CONQUEST_PROGRESS_KEY, JSON.stringify(p)); }catch(e){} soonCheckMilestones(); }
function distToSeg(px,py, ax,ay, bx,by){ const dx=bx-ax, dy=by-ay; const L=dx*dx+dy*dy||1; let t=((px-ax)*dx+(py-ay)*dy)/L; t=Math.max(0,Math.min(1,t)); const x=ax+t*dx, y=ay+t*dy; return Math.hypot(px-x, py-y); }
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
function isDarkMap(map){ return isCaveMap(map) || map.id === 'm8'; }
function loadLastMap(){ try{ const o = JSON.parse(localStorage.getItem(LAST_MAP_KEY) || 'null'); return o && typeof o.map === 'string' ? o : null; }catch(e){ return null; } }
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
function refPlayToggleHTML(){ return ensureGroup("admin").then(()=> refPlayToggleHTML.apply(this, arguments)); }
function proDeepLinkKey(hash){ const m = /(?:^#|&)pro=([^&]+)/.exec(hash == null ? ((typeof location !== 'undefined' && location.hash) || '') : hash); try{ return m ? decodeURIComponent(m[1]) : null; }catch(e){ return null; } }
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
function mapTrailDepths(map){
  const idx = {}; map.nodes.forEach((n,i)=>{ idx[n.key] = i; }); const memo = {};
  const dep = i=>{ if(memo[i] != null) return memo[i]; memo[i] = 0; const n = map.nodes[i], rq = (Array.isArray(n.requires) ? n.requires : (i > 0 ? [map.nodes[i-1].key] : [])).map(k=> idx[k]).filter(j=> j != null && j !== i && !map.nodes[j].secret);
    return memo[i] = rq.length ? 1 + Math.max(...rq.map(dep)) : 0; };
  return map.nodes.map((n,i)=> (n.secret || n.jumper || n.ambush || n.kind === 'tutorial' || n.chance > 0) ? -1 : dep(i));
}
function mapTrailPositions(map, raw){
  const dp = mapTrailDepths(map), bi = map.nodes.indexOf(mapBossNode(map)), by = {}; dp.forEach((d,i)=>{ if(d >= 0 && i !== bi) (by[d] = by[d] || []).push(i); });
  const ds = Object.keys(by).map(Number).sort((a, b)=> a - b), per = innerWidth < 768 ? 4 : 6, rows = Math.max(1, Math.ceil(ds.length / per)), cols = Math.min(per, ds.length);
  const out = raw.slice();
  ds.forEach((d, r)=>{
    const row = Math.floor(r / per), c = r % per, col = row % 2 ? cols - 1 - c : c, ids = by[d];
    const up = i=>{ const ys = (map.nodes[i].requires || []).map(k=> map.nodes.findIndex(n=> n.key === k)).filter(j=> j >= 0 && out[j]).map(j=> out[j].y); return ys.length ? ys.reduce((a, b)=> a + b, 0) / ys.length : 50; };
    ids.sort((a, b)=> up(a) - up(b));
    const x = cols === 1 ? 50 : 11 + col * 78 / (cols - 1), y = 100 * (rows - row - .5) / rows + (c % 2 ? -1 : 1) * (rows === 1 ? 7 : 9 / rows);
    const gap = rows === 1 ? 72 / Math.max(2, ids.length) : Math.min(64 / rows, 80 / rows / Math.max(1, ids.length - 1));
    ids.forEach((i, j)=>{ out[i] = Object.assign({}, raw[i], {x: x + (ids.length > 2 && j % 2 ? 6 : 0), y: Math.min(88, Math.max(8, y + (j - (ids.length - 1) / 2) * gap))}); });
  });
  if(bi >= 0) out[bi] = Object.assign({}, raw[bi], {x: 50, y: 0});
  const taken = out.filter((p, i)=> dp[i] >= 0 && i !== bi), far = p=> Math.min(100, ...taken.map(q=> Math.hypot(p.x - q.x, (p.y - q.y) * .8)));
  map.nodes.forEach((n, i)=>{ if(dp[i] >= 0 || n.ambush || n.kind === 'tutorial') return;
    let at = out[i]; if(far(at) < 18) [12, 32, 52, 72, 88].forEach(y=> [11, 24, 37, 50, 63, 76, 89].forEach(x=>{ if(far({x, y}) > far(at)) at = {x, y}; }));
    out[i] = Object.assign({}, raw[i], {x: at.x, y: at.y}); taken.push(out[i]); });
  return ambushOnRoad(map, out);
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
function mapPawnNow(mapId){
  const w = mapPawnWalk; if(!w || w.mapId !== mapId) return null;
  const now = performance.now();
  for(const L of w.legs){ const p = (now - L.t0) / (L.dur*1000); if(p < 1){ if(p < 0) return {x:L.from.x, y:L.from.y, leg:L, p:0}; return {x:L.from.x + (L.to.x - L.from.x)*p, y:L.from.y + (L.to.y - L.from.y)*p, leg:L, p}; } }
  return null;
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
function dungeonGoldLeavesPreview(mapId, node){
  if(!node || !node.floor) return null; const map = CONQUEST_MAPS.find(m=> m.id === mapId); if(!isDailyDungeonMap(map)) return null;
  const first = node.floor > dungeonBestFloor(mapId), n = dungeonGoldLeavesFor(mapId, node.floor, first), every = dungeonGoldLeavesFor(mapId, node.floor, false);
  if(!n) return null;
  return {n, label: first ? (every ? `${n} Gold Leaves: 10 for the first clear, and ${every} for every clear` : '10 Gold Leaves for the first clear') : `${n} Gold Leaves for every clear`};
}
function dailyDungeonsOpen(){ try{ return !!(dungeonsAdminView() || unlockedDailyDungeons().length); }catch(e){ return false; } }
function dungeonsTabOpen(){ try{ return dungeonsAdminView() || gdPlayerOpen(); }catch(e){ return false; } }
function refreshTopbarDungeonKey(tab){
  const b = document.getElementById('dungeonKeyBtnTop'); if(!b) return;
  const show = dailyDungeonsOpen() || tabOpen('raid'); b.hidden = !show; if(!show) return;
  const k = dungeonKeyBadge(dungeonTicketsLeft());
  b.title = k.tip; b.setAttribute('aria-label', k.tip); b.classList.toggle('is-empty', k.empty); const c = b.querySelector('.dk-n'); if(c) c.textContent = k.text;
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
function freeRetryLost(){ try{ return JSON.parse(localStorage.getItem(FREE_RETRY_KEY) || '[]'); }catch(e){ return []; } }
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
function nodeIsEliteForRank(node){ const k = baseKind((node && node.kind) || 'skirmish'); return k === 'elite' || k === 'boss' || k === 'raidboss' || k === 'finalboss'; }
function cardRewardIsChallenge(mapId, node, cardId){
  const d = cardId ? getCardDefs()[cardId] : null, s = d && d.source;
  return !!(s && s.kind === 'map' && s.challenge === true && node && s.id === mapId && s.node === node.key);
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
function maybeOfferDeckSwap(){
  if(pendingDeckSwap && pendingDeckSwap.length && !(typeof matchState !== 'undefined' && matchState) && (mapTitleHold() || document.querySelector('.way-scene, .pz-screen')  )){ setTimeout(maybeOfferDeckSwap, 400); return; }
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
      ${many ? `<div class="ds2-thumbs">${list.map((k, i)=> `<button type="button" class="ds2-thumb ${k === sel ? 'is-on' : ''}" data-pick="${side}" data-id="${escapeAttr(k)}" aria-label="${escapeAttr(defs[k].name)}" aria-pressed="${k === sel}">${cardTileHTML(defs[k], {inPlay:true})}</button>`).join('')}</div>` : ''}</div>`; };
  const sayHTML = ()=> `<b>${item.teach && inSel === id ? 'New card!' : inSel === id ? TX('ui.rw4-swap-good') : 'Your pick!'}</b> Swap <b>${escapeHtml(defs[outSel].name)}</b> for <b>${escapeHtml(defs[inSel].name)}</b>?${whyFor(defs[inSel], defs[outSel]) ? `<br><span>${escapeHtml(whyFor(defs[inSel], defs[outSel]))}</span>` : ''}`;
  const ov = document.createElement('div'); ov.id = 'deckSwapOverlay'; ov.className = 'ds2-overlay';
  ov.innerHTML = `<div class="ds2" role="dialog" aria-modal="true" aria-label="Swap a card">
    <div class="ds2-stage">${colHTML('out', outList, outSel)}<span class="ds2-arrows" aria-hidden="true">⇄</span>${colHTML('in', inList, inSel)}</div>
    <p class="ds2-say">${sayHTML()}</p>
    <div class="ds2-actions">${item.forced ? '<button type="button" class="btn ghost small" id="dsCancel">Cancel</button>' : '<button type="button" class="btn ghost small" id="dsKeep" aria-label="Keep my deck">Keep<span class="ds2-lbl-x"> my deck</span></button>'}<button type="button" class="btn primary big" id="dsSwap">🔁 Swap</button></div></div>`;
  document.body.appendChild(ov);
  const redrawCol = side=>{ const col = ov.querySelector(`[data-col="${side}"]`); if(!col) return; col.outerHTML = side === 'out' ? colHTML('out', outList, outSel) : colHTML('in', inList, inSel); const say = ov.querySelector('.ds2-say'); if(say) say.innerHTML = sayHTML();
    const nc = ov.querySelector(`[data-col="${side}"] .ds2-${side === 'out' ? 'old' : 'new'}`); if(nc && hasGsap() && !reducedMotion()) gsap.fromTo(nc, {scale:.9, opacity:.4}, {scale:1, opacity:1, duration:.25, ease:'back.out(2)'}); };
  const choose = (side, k)=>{ if(ov.classList.contains('is-done')) return;
    if(side === 'out'){ if(!outList.includes(k) || k === outSel) return; outSel = k; redrawCol('out'); }
    else { if(!inList.includes(k) || k === inSel) return; inSel = k; outList = outListFor(inSel); if(!outList.includes(outSel)) outSel = outList[0]; redrawCol('in'); redrawCol('out'); }
    try{ SoundKit.quick && SoundKit.quick(); }catch(e){} };
  ov.addEventListener('click', e=>{ const nv = e.target.closest('[data-nav]'); if(nv){ const side = nv.dataset.nav, list = side === 'out' ? outList : inList, cur = side === 'out' ? outSel : inSel; choose(side, list[(list.indexOf(cur) + (+nv.dataset.dir) + list.length) % list.length]); return; }
    const pk = e.target.closest('[data-pick]'); if(pk) choose(pk.dataset.pick, pk.dataset.id); });
  const close = ()=>{ ov.classList.add('is-out'); if(item.forced) setDialogueFlag(SWAP_TUTORIAL_FLAG, true); setTimeout(()=>{ ov.remove(); setTimeout(maybeOfferDeckSwap, 300); }, reducedMotion() ? 60 : 240); };
  const keep = ov.querySelector('#dsKeep'); if(keep) keep.onclick = ()=>{ try{ localStorage.setItem(SWAP_DECLINES_KEY, String((+localStorage.getItem(SWAP_DECLINES_KEY) || 0) + 1)); }catch(e){} close(); };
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
function mapStopFaceHTML(map, node, progress, done){
  let id = null; const tick = done ? '<i class="map-node-tick" aria-hidden="true">✓</i>' : '';
  try{ if(!node.tower && !map.endless && (conquestDeckRevealed(map, node, progress) || leadersShownFor(node, map.id).length)) id = skirmishLeadersOf(node, map.id)[0] || nodeShowcaseId(node); }catch(e){}
  const d = id && getCardDefs()[id];
  return d && d.art ? `<span class="map-node-ico map-node-face" data-leader="${escapeAttr(id)}">${cardIcoHTML(d, true)}</span>${tick}` : `<span class="map-node-ico">${node.icon}</span>${tick}`;
}
function mapBossHTML(map, progress, visibleFlags){
  const bn = mapBossNode(map); if(!bn) return '';
  const idx = map.nodes.indexOf(bn), ready = !!visibleFlags[idx], won = progress.completed.includes(conquestNodeId(map.id, bn.key));
  const lead = (()=>{ try{ return leadersShownFor(bn, map.id)[0] || null; }catch(e){ return null; } })(), d = lead && getCardDefs()[lead];
  const face = d && d.art ? cardIcoHTML(d, true) : `<span class="mb-emoji">${bn.icon || '👑'}</span>`;
  const name = escapeHtml(bn.name || '');
  return `<section class="map-boss ${ready ? 'is-ready' : 'is-locked'}${won ? ' is-won' : ''}" id="mapBoss" data-boss="${escapeAttr(bn.key)}"${ready ? ` role="button" tabindex="0" aria-label="${escapeAttr(TX('ui.uiux1d-ready', {name: bn.name || ''}))}"` : ` role="img" aria-label="${escapeAttr(TX('ui.uiux1d-locked'))}"`}>
    ${ready ? `<p class="mb-kicker">${escapeHtml(won ? TX('ui.nv-vs-boss') : TX('ui.nav6-boss'))}</p><b class="mb-name">${name}</b>` : ''}
    <div class="mb-face">${face}<span class="mb-eyes" aria-hidden="true"><i></i><i></i></span><span class="mb-mist" aria-hidden="true"><b class="ml"></b><b class="mr"></b></span></div>
    ${ready ? '' : `<p class="mb-sub">${escapeHtml(TX('ui.uiux1d-locked'))}</p>`}</section>`;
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
function fightPayRead(){ try{ const v = JSON.parse(localStorage.getItem(FIGHT_PAY_KEY) || 'null'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }catch(e){ return {}; } }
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
function expeditionGuardStart(go){
  let sn = null; try{ sn = matchState || expGuardSkip ? null : loadResumeSnapshot(); }catch(e){}
  if(!sn || !['rogue', 'raidOffline', 'coop'].includes(sn.mode)) return false; const ex = sn.mode === 'rogue';
  bwConfirm({title: TX(ex ? 'ui.ex-replace-title' : 'ui.rp1-replace-title'), body: TX(ex ? 'ui.ex-replace-body' : 'ui.rp1-replace-body'), okLabel: TX('ui.ex-replace-ok'), focusCancel: true}).then(ok=>{
    if(!ok || matchState) return; expGuardSkip = true; try{ go(); }finally{ expGuardSkip = false; } if(matchState) clearResumeSnapshot(); });
  return true;
}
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
function ui37FileEntry(top){ const b = ((MAP_PICKS_BASE || {}).maps || {})[top]; return b ? {yes: ui37Arr(b.yes), no: ui37Arr(b.no), t: {}, after: '', localAt: 0} : null; }
function ui38BuildConcepts(){ const o = {}; try{ Object.keys(UI38_PROS.maps || {}).forEach(mid=> (UI38_PROS.maps[mid].concepts || []).forEach(c=>{ if(c && c.id) o[c.id] = Object.assign({mapId: mid, mapNo: mapNumberOf(mid)}, c); })); }catch(e){}
  try{ MAP_SWAPS.maps.forEach(m=> m.add.forEach(x=>{ if(x.concept && !o[x.concept.id]) o[x.concept.id] = Object.assign({}, x.concept); })); }catch(e){}
  try{ const l1 = (typeof CLAUDE_NEW !== 'undefined' && CLAUDE_NEW && CLAUDE_NEW.list1) || {}; Object.keys(l1).forEach(mid=> ((l1[mid] || {}).concepts || []).forEach(c=>{ if(c && c.id && !o[c.id]) o[c.id] = Object.assign({mapId: mid, mapNo: mapNumberOf(mid)}, c); })); }catch(e){}
  return o; }
function flairLairMap(map){ return !!(map && map.finalBoss === true); }
function flairLairNode(map, node){ return flairLairMap(map) && !!(node && node.finalBoss === true); }
function showVersusOpener(map, node, myChar, enemyChar){
  const host = document.getElementById('view-play'); if(!host || !node) return;
  host.querySelectorAll('.vs-opener').forEach(e=> e.remove());
  const isBoss = /boss/.test(baseKind(node.kind||'')) || node.kind==='dungeon', isElite = baseKind(node.kind)==='elite';
  const kindLabel = isBoss ? 'Boss' : isElite ? 'Elite' : 'Skirmish';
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
      <div class="ui14-vs-map">🏰 ${escapeHtml(myChar && myChar.name || 'Bramble')}${deck ? ' · ' + escapeHtml(deck.name) : ''}</div>
      ${(()=>{ try{ return `<div class="vs-lvl is-mine" title="Your battle rating"><small>Your BR</small><b>⚔ ${ui23MyBR()}</b></div>`; }catch(e){ return ''; } })()}
    </div>
    <div class="vs-mid"><span class="vs-mark">VS</span></div>
    <div class="vs-side vs-them ui14-vs-card ui16-vs-them${ui16Stage ? ' has-art' : ''}"${bgStyle}>
      ${map ? `<div class="ui14-vs-map ui16-vs-map">${escapeHtml(map.icon || '')} ${escapeHtml(map.name || '')}</div>` : ''}
      <div class="ui14-vs-kicker vs-kind${isBoss ? ' vis3-kind-boss' : isElite ? ' vis3-kind-elite' : ''}">${map ? escapeHtml(skirmishCode(map.id, node.key)) + ' · ' : ''}${kindLabel}</div>
      ${ui16Stage || `<div class="vs-portrait vs-rival-ico ui14-vs-round" aria-hidden="true">${escapeHtml(node.icon || (enemyChar && enemyChar.icon) || '⚔️')}${isBoss && !/raid|final|world|mega/.test(node.kind || '') ? '<span class="vis3-skull-frame"></span>' : isElite ? '<span class="vis3-elite-frame"></span>' : ''}</div>`}
      <div class="vs-name">${escapeHtml(node.name)}</div>
      ${(()=>{ try{ const ev = enemyDeckLevel(node), mine = ui23MyBR(); return `<div class="vs-lvl ${deckLevelGapClass(ev, mine)}" title="Enemy battle rating"><small>Their BR</small><b>⚔ ${ev}</b></div>`; }catch(e){ return ''; } })()}
      ${''  }
      <div class="vs-taunt">“${escapeHtml(tauntLine)}”</div>
      <i class="ui14-vs-timer" aria-hidden="true"><i style="animation-duration:${hold}ms"></i></i>
    </div>
    ${lair ? flairLairBannerHTML() : ''}<div class="vs-skip">Tap to skip</div>`;
  host.appendChild(el);
  const repeat = ui14OpenerHold.repeat;
  let gone = false;
  const close = ()=>{ if(gone) return; gone = true; el.classList.add('is-leaving'); setTimeout(()=> el.remove(), 380); if(isBoss) setTimeout(()=> bossEntrance(node, lair), 360); else if(isElite) setTimeout(()=>{ try{ fxHook('eliteEntrance', node); }catch(e){} }, 360); };
  el.addEventListener('click', close);
  setTimeout(close, hold);
  try{ if(isBoss){ if(SoundKit.bossSting) SoundKit.bossSting(); else if(SoundKit.castleCollapse) SoundKit.castleCollapse(); } else if(SoundKit.pitchChime) SoundKit.pitchChime(); }catch(e){}
  if(!repeat) setTimeout(()=>{ if(!gone) try{ SoundKit.babble(rivalPeople, tauntLine); }catch(e){} }, isBoss ? 700 : 380);
  if(isBoss && hasGsap()){ const bf = document.getElementById('battlefieldEl'); if(bf) gsap.fromTo(bf, {x:-6}, {x:0, duration:.5, ease:'elastic.out(1,0.3)', delay:.35}); }
}
function sbAttackOf(){ return ensureGroup("admin").then(()=> sbAttackOf.apply(this, arguments)); }
function sbFormulaText(){ return ensureGroup("admin").then(()=> sbFormulaText.apply(this, arguments)); }
function ceBudgetHTML(){ return ensureGroup("admin").then(()=> ceBudgetHTML.apply(this, arguments)); }
function poolCardForEditor(){ return ensureGroup("admin").then(()=> poolCardForEditor.apply(this, arguments)); }
function cardLookOf(m, uid, defId){
  if(!m || uid == null || !defId || !lookModeOk(m)) return '';
  m.cardLooks = m.cardLooks || {}; const k = String(uid), had = m.cardLooks[k];
  if(had && had.d === defId) return had.l || '';
  const used = {}; Object.values(m.cardLooks).forEach(x=>{ if(x && x.d === defId && x.l) used[x.l] = (used[x.l]||0) + 1; });
  const l = deckLooksFor(defId, m.myDeckCountsAtStart || myDeckCounts); let look = '';
  for(const key of Object.keys(l)){ if((used[key]||0) < l[key]){ look = key; break; } }
  m.cardLooks[k] = {d: defId, l: look}; return look;
}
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
function wireLeaderWidget(){
  wireLeaderDragDelegation();
  const el = document.getElementById('leaderWidget');
  if(!el || !el.classList.contains('summonable')) return;
  el.addEventListener('click', ()=> attemptSummonLeader());
}
function ribLayersOf(hq){ const mx = Math.max(0, Math.round((hq && hq.maxShield) || 0)); if(!(mx > 0)) return [];
  const L = ((hq.shieldLayers || []).map(n=> Math.max(0, Math.round(Number(n) || 0))).filter(n=> n > 0));
  return L.length && L.reduce((a, b)=> a + b, 0) === mx ? L : [mx]; }
function castleFallenNow(side, hp){ try{ const m = matchState; return !!(m && !(hp > 0) && m.mode !== 'sandbox' && (m.over || (m._castleGone && m._castleGone[side]))); }catch(e){ return false; } }
function coin1TokenHTML(side){ const m = matchState; if(!m || m.over || !m.engine || !m.engine.coinHolder) return ''; const pid = (m.resolving && m._coinRound) || m.engine.coinHolder();
  if(side !== (pid === 1 ? 'A' : 'B')) return '';
  const t = escapeAttr(TX('ui.coin1-coin')); return `<span class="coin-token" title="${t}" aria-label="${t}">🪙</span>`; }
function trcMenuClose(){ try{ document.querySelectorAll('.trc-pop').forEach(x=> x.remove()); const b = document.getElementById('trcMoreBtn'); if(b) b.setAttribute('aria-expanded', 'false'); }catch(e){} }
function boardMiniOn(){ if(BOARD_MINI_FLAG) return true; try{ return localStorage.getItem('bramblewood_board_mini_v1') === '1'; }catch(e){ return false; } }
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
function fitBfDivider(){
  const bf = document.getElementById('battlefieldEl'), inner = document.getElementById('battlefieldInner'); if(!bf || !inner) return;
  const dv = inner.querySelector(':scope > .battlefield-divider'); if(!dv) return;
  const T = battlefieldLeanX + battlefieldPanX, S = Math.max(0.2, battlefieldScale || 1), W = inner.offsetWidth, L0 = inner.offsetLeft, BW = bf.clientWidth, pad = 10 + Math.ceil(Math.abs(battlefieldTilt || 0) * 5);
  const xAt = sx=> W/2 + (sx - L0 - W/2 - T)/S;
  const sxL = Math.max(pad, L0 + 10), sxR = Math.min(BW - pad, L0 + W - 10);
  const ml = Math.ceil(xAt(sxL)), mr = Math.ceil(W - xAt(sxR));
  dv.style.marginLeft = ml + 'px'; dv.style.marginRight = mr + 'px';
}
function applyBattlefieldTransform(){
  const inner = document.getElementById('battlefieldInner');
  if(!inner) return;
  inner.style.transform = battlefieldTransformCSS();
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
function boardAnimationsBusy(){
  try{
    if(inFlightFlipTimelines.some(t=> t && t.isActive && t.isActive())) return true;
    for(const t of enteringTimelines.values()) if(t && ((t.isActive && t.isActive()) || (t.paused && t.paused()))) return true;
  }catch(e){}
  return false;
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
function raidFrameKey(m){ const bf = document.getElementById('battlefieldEl'); let w = ''; try{ const sw = m && mb2SpanWindow(m); if(sw) w = ':w' + sw.lo + ',' + sw.hi; }catch(e){}
  return (window.innerWidth|0) + 'x' + (window.innerHeight|0) + ':' + ((m && m._slotRange)|0) + (bf ? ':' + Math.round(bf.clientWidth/4) + 'x' + Math.round(bf.clientHeight/4) : '') + w; }
function mb2OccupiedSlots(m){
  let lo = Infinity, hi = -Infinity;
  const see = s=>{ s = +s; if(Number.isFinite(s)){ if(s < lo) lo = s; if(s > hi) hi = s; } };
  [1, 2].forEach(pid=>{ const pl = m && m.players && m.players[pid]; if(!pl) return;
    ['left', 'center', 'right'].forEach(k=> ((pl.row && pl.row[k]) || []).forEach(c=>{ if(c && Number.isInteger(c.slot)) see(c.slot); }));
    (pl.reserve || []).forEach(row=>{ if(row) Object.keys(row).forEach(sl=>{ if(row[sl]) see(sl); }); }); });
  return lo <= hi ? [lo, hi] : null;
}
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
function raidFightMineSync(){
  const m = matchState, bf = document.getElementById('battlefieldEl'); if(!bf) return;
  let c = bf.querySelector(':scope > .raid-fight-mine');
  if(!m || !m.raidFull || m.over || !m.raidDef || !RaidM || !m.players){ if(c) c.remove(); return; }
  const rank = raidFightRank(m), hq = m.players[2].hq, dealt = Math.max(0, (m.raidCastleStart || 0) - Math.max(0, hq.hp));
  const part = (m.raidDef.parts || []).find(p=> p.id === m.raidPart), dmg = RaidM.contributionFor(m.raidDef, dealt, hq.hp <= 0, part, rank);
  if(!c){ c = document.createElement('div'); c.className = 'raid-fight-mine'; c.setAttribute('role', 'status'); bf.appendChild(c); }
  c.innerHTML = `${rank ? `<span class="rank-hex rank-${escapeAttr(rank)}" aria-label="${escapeAttr(TX('results.raid-rank', {rank}))}"><i></i><b>${escapeHtml(rank)}</b></span>` : ''}<span class="rfm-dmg"><b>${Math.round(dmg).toLocaleString(raidLocale())}</b><small>${escapeHtml(TX('ui.raid2-damage'))}</small></span>`;
}
function deckHasEcclesia(m, pl){
  if(!pl) return false; if(pl._hasEcclesia !== undefined) return pl._hasEcclesia;
  const defs = getCardDefs(), isE = x=>{ const d = defs[x && (x.defId || x)]; return !!(d && (d.prayerReq > 0 || (d.effects && d.effects.prayer) || d.mechanicLine==='grace' || (d.archetypes||[]).includes('Ecclesia'))); };
  const any = (pl.deck||[]).some(isE) || (pl.hand||[]).some(isE) || (pl.graveyard||[]).some(isE) || (pl.exile||[]).some(isE) || ['left','center','right'].some(l=> (pl.row[l]||[]).some(isE));
  pl._hasEcclesia = any; return any;
}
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
function fightTreatmentKind(pid){ const m = matchState; if(!m || pid!==2 || m.mode!=='conquest' || !m.conquestNode) return ''; return nodeTreatmentKind((findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node || m.conquestNode); }
function ui23Unhealth(d){ return d && (d.subtype === 'undead' || (d.species || []).includes('Undead') || (d.effects || {}).undead  ) ? ' is-unhealth' : ''; }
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
function evoHeldHandUid(){
  const m = matchState; if(!m || m.over || m.resolving) return null;
  if(m.selectedUid != null) return m.selectedUid;
  const t = (bwPressedCard && bwPressedCard.isConnected) ? bwPressedCard : document.querySelector('#handStrip .card-tile.dragging');
  const u = t && t.getAttribute('data-handuid'); return u != null && u !== '' ? Number(u) : null;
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
function fightLockNet(m){
  const now = performance.now();
  if(!m || !m.resolving || m.over || m.resultDecided || m.liveReplaying || m.mode==='liveRanked' || m.mode==='pc' || m.fxLib || m.testKit || now - (m._rrBeat || now) < (m._upkeep ? 20000 : 8000) || ui27Away() || now - ui27BackAt < 3000) return false;
  const anim = fightAnimating(); if(document.querySelector(BLOCKING_UI_SEL) || (anim && now - m._rrBeat < (m._upkeep ? 30000 : 20000))) return false;
  dbgJ('net', Object.assign({lock: m._upkeep ? 'upkeep' : 'resolving', animating: anim}, dbgLock(m)));
  try{ console.warn('[fight] a round held the input with nothing moving; finishing it'); }catch(e){}
  m._committing = null; fightRecoverRound(m, m._rrRound0); dbgUpload('net'); return true;
}
function dbgOn(){ return typeof cloudCardAdmin !== 'undefined' && cloudCardAdmin === true; }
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
function fieldResSideHTML(m, mine){
  if(!m || !m.players) return '';
  const mePid = viewerHandPid(m), pid = mine ? mePid : (mePid === 1 ? 2 : 1);
  const hold = m._resHold && m._resHold[pid], p0 = m.players[pid];
  const p = hold ? Object.assign({}, p0, Object.fromEntries(Object.keys(hold).map(k=> [k, Math.max(0, (p0[k]||0) - hold[k])]))) : p0;
  const pills = sideResourcePillsHTML(m, p, mine);
  try{ fxHook('fieldRes', m, pid, p0, mine); }catch(e){}
  return mine ? `<div class="field-res mine" id="fieldResMine">${pills}</div>` : `<div class="field-res enemy" id="fieldResEnemy">${pills}</div>`;
}
function crackStage(hp, maxHp){ const f = maxHp>0 ? hp/maxHp : 1; return f<=0.15 ? 3 : f<=0.33 ? 2 : f<=0.66 ? 1 : 0; }
function atkPlateCls(d){ const k = atkElementOf(d); return k ? ' atk-el atk-' + (k === 'heat' ? 'fire' : k) : ''; }
function deckPileStyle(n){
  const k = Math.min(6, Math.ceil((n||0) / 4)); if(!k) return '';
  const edges = Array.from({length:k}, (_, i)=> `${i+1}px ${i+1}px 0 ${i % 2 ? 'rgba(60,40,20,.85)' : 'rgba(236,214,170,.95)'}`);
  return `box-shadow:${edges.join(', ')}, ${k}px ${k+3}px 0 rgba(0,0,0,.22); top:${-k}px; left:${-k}px; margin-top:0;`;
}
async function resolveRound(opts){
  const m = matchState; const r0 = m ? m.round : 0;
  try{ return await resolveRoundCore(opts); }
  catch(e){ try{ console.error('[fight] resolveRound failed', e); }catch(_){} dbgJ('error', {where: 'resolveRound', msg: String(e && e.message || e).slice(0, 300)}); fightRecoverRound(m, r0); }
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
function matchPhaseMatters(m){ try{ const pm = m && m.engine && m.engine.getPhaseMode ? m.engine.getPhaseMode() : null; if(pm === 'cycle' || pm === 'nightFirst') return true; }catch(e){} return matchHasPhaseCards(m); }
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
function fieldArtOf(key){ const a = key && FIELD_ART[key]; return a && a.art && !/^art\//.test(a.art) ? a.art : ''; }
function fieldEffectCardHTML(m){
  const id = fieldEffectOf(m), f = id && m.engine.getField(); if(!f) return '';
  const left = f.rounds != null ? ` · ${f.rounds} ${f.rounds===1 ? 'round' : 'rounds'} left` : '';
  const fr0 = matchFieldRules(m) || {}; if(id === 'fog' && Number(fr0.fogOdds) > 0) f.text = TX('ui.f3-fog-odds', {n: Number(fr0.fogOdds)});
  f.name = fieldGradeName(f.name, weatherGradeOf(id, fr0));
  const def = {id:'__field', name: f.name, icon: f.icon, art: fieldArtOf(FIELD_EFFECT_ART_KEY[id]), rarity:'common', field:{label: f.rounds != null ? `🌐 ${f.rounds} left` : '🌐 Field', title: f.text}};
  return matchFieldTileHTML(def, `field-weather env-card field-${id}`, `tabindex="0" data-fieldhover="1" aria-label="${escapeAttr('Field effect, ' + f.name + ': ' + f.text + left)}"`,
    `<div class="env-ribbon" aria-hidden="true">Environment</div>` + (FIELD_EVERY_ROUND.has(id) ? `<span class="env-pip" aria-label="Acts every round">⏱</span>` : ''));
}
function tideSceneSet(m, k){
  if(!m || !TIDE_SCENE_Y[k]) return; const cur = m._tideScene; if(cur && cur.k === k) return;
  m._tideScene = {k, from: cur ? cur.k : 'none', at: cur ? Date.now() : 0, tilt: tideRiseTilt()};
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
function conquestMapCleared(mapId){
  try{ const map = CONQUEST_MAPS.find(m=>m.id===mapId); if(!map) return false; const p = loadConquestProgress();
    const fights = map.nodes.filter(n=> baseKind(n.kind||'')!=='raidboss' && n.kind!=='tutorial' && !(n.chance > 0) && !n.secret && !n.ambush  );
    return fights.length > 0 && fights.every(n=> p.completed.includes(conquestNodeId(map.id, n.key))); }catch(e){ return false; }
}
function saveAvatar(a){ try{ localStorage.setItem(AVATAR_KEY, JSON.stringify(a)); }catch(e){} }
function p3BackCls(L){ return L && L.back ? ' p3b p3b-' + p3Slug(L.back) : ''; }
function uxgBump(k){ try{ const o = JSON.parse(localStorage.getItem(UXG_KEY) || '{}'); o[k] = (o[k] || 0) + 1; localStorage.setItem(UXG_KEY, JSON.stringify(o)); }catch(e){} }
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
  if(!reducedMotion()) try{ h.firstElementChild.animate([{translate: '0px 0px', scale: '.3', opacity: 0}, {translate: '0px -26px', scale: '1.15', opacity: 1, offset: .45}, {translate: '0px 0px', scale: '1', opacity: 1, offset: .75},
    {translate: '0px -6px', scale: '1', opacity: 1, offset: .87}, {translate: '0px 0px', scale: '1', opacity: 1}], {duration: 560, easing: 'ease-out', fill: 'backwards'}); }catch(e){}
  try{ SoundKit.at(cardEl && cardEl.isConnected ? cardEl : h, ()=>{ if(SoundKit.lootPop) SoundKit.lootPop(2); }); }catch(e){}
}
function wireBattleLogScroll(){
  const log = document.getElementById('battleLog'); if(!log || log.dataset.pinWired) return; log.dataset.pinWired = '1';
  log.addEventListener('scroll', ()=>{ if(!log.clientHeight || !log.isConnected) return; battleLogPinned = battleLogAtBottom(log); battleLogScrollTop = log.scrollTop; if(battleLogPinned) log._setTop = log.scrollTop; }, {passive:true});
}
function sharpBoard(){ return !!(typeof matchState!=='undefined' && matchState && isSlotMatch(matchState)); }
function ui53Plate(t){ if(!t.classList.contains('card-tile')) return; const b = t.closest('.board-card.has-guard'); if(!b) return;
  for(const gp of b.children) if(gp.classList.contains('guard-plates')){ const v = t.style.transform || ''; if(gp.style.transform !== v) gp.style.transform = v; return; } }
function ui32VenomOnly(ev){
  const m = matchState; if(!m || !ev || ev.sweep || (ev.dmg || 0) > 0 || ev.armorBlocked) return 0;
  const conv = ev.elementalConvert === 'poison' ? (Number(ev.elementalAmount) || 0) : 0;
  const e = (getCardDefs()[ev.attDefId] || {}).effects || {}; const skill = (Number(e.poison) || 0) + (!e.poison && e.venomous ? (e.venomous === true ? 2 : Math.max(0, Number(e.venomous) || 0)) : 0) + (e.rabid ? (e.rabid === true ? 2 : Math.max(0, Number(e.rabid) || 0)) : 0);
  const through = (Number(ev.elementalAmount) || 0) > 0;
  const rc = m.replayCards && m.replayCards[ev.targetUid]; if(!rc || !(rc.hp > 0)) return 0;
  const tdf = getCardDefs()[rc.defId || ev.targetDefId] || {}; if((tdf.archetypes || []).includes('Structure')) return 0;
  return conv + (through ? skill : 0);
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
function w2HazardMark(h){
  if(!h) return '';
  const out = [];
  if(h.hiddenBy != null && tiles1Hidden(h.hiddenBy)) return '';
  if(h.trap > 0) out.push(vis3TrapRingHTML() + `<span class="w2-hazard-mark trap" title="${escapeAttr(EQ_FLOOR_TIP.trap({n: h.trap, once: true}))}">🪤 ${h.trap}</span>`);
  if(h.scorch > 0) out.push(`<span class="w2-hazard-mark scorch" title="${escapeAttr(EQ_FLOOR_TIP.scorch({n: h.scorch, once: true}))}">🔥 ${h.scorch}</span>`);
  return out.join('');
}
function eq2HeldParasiteUid(){
  const m = matchState; if(!m || m.over || m.resolving || !m.engine || !m.engine.isParasiteDef) return null; const pl = m.players && m.players[viewerHandPid(m)]; if(!pl) return null; const defs = getCardDefs();
  const pick = uid=>{ const hc = uid != null && pl.hand.find(h=> h.uid === uid); return hc && m.engine.isParasiteDef(defs[hc.defId]) ? hc.uid : null; };
  const el = document.querySelector('#handStrip .card-tile.dragging') || (typeof bwPressedCard !== 'undefined' && bwPressedCard && bwPressedCard.isConnected ? bwPressedCard : null);
  const fromEl = el ? pick(Number(el.getAttribute('data-handuid'))) : null; return fromEl != null ? fromEl : pick(m.selectedUid);
}
function syncCloudFx(m){
  const bf = document.getElementById('battlefieldEl'); if(!bf || !window.SkillFX || !SkillFX.cloudShadows) return;
  const on = !!(m && !m.over && (matchFieldRules(m) || {}).cloudy) && fxLevel() !== 'none';
  SkillFX.cloudShadows(bf, on);
}
function fx1206Install(S){ if(S && S.prim && !S.__fx1206){ S.__fx1206 = true; Object.keys(FX1206_CUES).forEach(k=>{ if(typeof S[k] !== 'function') S[k] = (...a)=>{ try{ FX1206_CUES[k](S.prim, ...a); }catch(e){} }; }); } return S; }
function overlayDelegateChanges(){
  document.getElementById('editorOverlay').addEventListener('change', e=>{
    const i = e.target.getAttribute('data-i');
    if(i===null) return;
    const idx = Number(i);
    if(!editingCard.effects.triggers[idx]) return;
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
function scaleTrailClaimable(){ return scaleTrailComplete() && !scaleTrailRewarded(); }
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
function fightSheetHTML(map, node, opts){
  opts = opts || {}; const defs = getCardDefs(), prog = loadConquestProgress(), sum = node.kind === 'tutorial' ? tutorialSummaryNode(node) : node;
  const shown = conquestDeckRevealed(map, node, prog), done = prog.completed.includes(conquestNodeId(map.id, node.key));
  const ids = Object.keys(sum.deck || {}).filter(id=> defs[id]).sort((a, b)=> (defs[b].cost || 0) - (defs[a].cost || 0) || ((defs[b].attack || 0) + (defs[b].health || 0)) - ((defs[a].attack || 0) + (defs[a].health || 0))).slice(0, 3);
  const lead1 = opts.one ? (()=>{ const L = skirmishLeadersOf(node, map.id)[0]; return (L && sum.deck && sum.deck[L] && defs[L]) ? L : ids[0]; })() : null;
  const cards = shown ? (opts.one ? [lead1].filter(Boolean) : ids).map(id=> `<span class="hv2-card" data-defid="${escapeAttr(id)}" data-shown-level="${edShownLevel(sum, id)}" aria-label="${escapeAttr(defs[id].name)}">${cardTileHTML(edEnemyShownDef(sum, id), {inPlay: true, size: 'compact'})}</span>`).join('') : '<span class="hv2-card hv2-back" aria-hidden="true">?</span>'.repeat(3)  ;
  const cost = (node.virtual || node.pro) ? 0 : fightEnergyCost(map, node), can = currentEnergy() >= cost;
  return `<section class="hv2-sheet" aria-label="${escapeAttr(node.name || '')}"><p class="hv2-kicker">${escapeHtml(opts.kicker || TX(done ? 'ui.uiux1d-replay' : 'ui.uiux1c-next'))} · <b>${escapeHtml(node.icon || '')} ${escapeHtml(node.name || '')}</b></p>
    <div class="hv2-cards">${cards}</div>${node.flavor ? `<p class="hv2-flavor">${escapeHtml(node.flavor)}</p>` : ''}
    <div class="hv2-reward">${cnpRewardStripHTML(map.id, node, done, null)}</div>
    <button type="button" class="btn primary hv2-fight home-play home-tile" id="${escapeAttr(opts.id || 'homeFightBtn')}" data-energy-cost="${cost}"${can || opts.label ? '' : ' aria-disabled="true"'} aria-label="${escapeAttr((opts.label || _t(done ? 'Fight again' : 'Fight')) + ' · ' + (opts.sub || cost + '⚡'))}"><span>${escapeHtml(opts.label || _t(done ? 'Fight again' : 'Fight'))} ${opts.label ? '▶️' : '⚔️'}</span>${opts.sub ? `<small>${escapeHtml(opts.sub)}</small>` : ''}</button></section>`;
}
function expMenuLine(){ try{ const R = BramblewoodRogue, run = expeditionLoad().run;
  if(run && !run.over && expIsV4(run)) return TX('ui.ex4-note', {r: run.round, w: run.wins, max: R.EX.WIN});
  const tw = expTwistInfo(R.dayOf(dungeonDayIndex()).twist); return tw.icon + ' ' + tw.name + ' · ' + expChangesIn(); }catch(e){ return ''; } }
function wireHomeScene(root){
  if(homeSceneBound) return; homeSceneBound = true;
  if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let raf = null, tx = 0, ty = 0;
  const apply = ()=>{ raf = null; document.querySelectorAll('#view-home .hs-layer').forEach(el=>{ const d = +el.dataset.depth || 0; el.style.setProperty('--px', (tx*d*100).toFixed(2)+'px'); el.style.setProperty('--py', (ty*d*60).toFixed(2)+'px'); }); };
  const queue = ()=>{ if(!raf) raf = requestAnimationFrame(apply); };
  window.addEventListener('pointermove', e=>{ if(currentTab!=='home') return; tx = (e.clientX/innerWidth - 0.5) * 2; ty = (e.clientY/innerHeight - 0.5) * 2; queue(); }, {passive:true});
  window.addEventListener('deviceorientation', e=>{ if(currentTab!=='home' || e.gamma==null) return; tx = Math.max(-1, Math.min(1, e.gamma/30)); ty = Math.max(-1, Math.min(1, (e.beta-40)/30)); queue(); }, {passive:true});
}
function featureUnlockedSafe(k){ try{ return featureUnlocked(k); }catch(e){ return false; } }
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
function normalizePack(p){
  const o = Object.assign({pool:1, foilChance:0.01, foilGuaranteed:false}, p);
  if(PACK_TIER_POOL[o.id] && (+o.pool || 1) === 1) o.pool = PACK_TIER_POOL[o.id];
  o.cost = Object.assign({gold:0, gems:0}, p.cost||{});
  o.foilFinishes = Object.assign({}, p.foilFinishes && Object.keys(p.foilFinishes).length ? p.foilFinishes : PACK_FOIL_FINISHES_DEFAULT);
  o.rarityWeights = Object.assign({}, PACK_RARITY_WEIGHT, p.rarityWeights||{});
  if(o.comingSoon === undefined) o.comingSoon = SHOP_PACKS_COMING_SOON.has(o.id);
  return o;
}
function uxbPageEnter(el){ if(!el || !el.animate || reducedMotion() || !fxAtLeast('low') || document.hidden) return; try{ const full = document.body.classList.contains('conquest-full');   el.animate(full ? [{opacity: 0}, {opacity: 1}] : [{opacity: 0, transform: 'translateY(8px)'}, {opacity: 1, transform: 'none'}], {duration: 180, easing: 'ease-out'}); }catch(e){} }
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
function handPose(v){ const d = document.documentElement.dataset; if((d.hand || '') !== v){ if(v) d.hand = v; else delete d.hand; } }
function packLevelUpsHTML(){ return ensureGroup("pack").then(()=> packLevelUpsHTML.apply(this, arguments)); }
function mapRewardNodeKey(map){ if(!map || !map.nodes) return null; const e = map.nodes.find(n=> n.ender); if(e) return e.key; const b = map.nodes.slice().reverse().find(n=> ['boss','finalboss'].includes(baseKind(n.kind||''))); return (b || map.nodes[map.nodes.length - 1] || {}).key || null; }
function mapEndPackRefs(mapId, node){
  if(!MAP_END_PACKS || !node) return [];
  const mains = mainConquestMaps(), idx = mains.findIndex(m=> m.id === mapId); if(idx < 0 || mapRewardNodeKey(mains[idx]) !== node.key) return [];
  return [{kind:'end', id: mapEndPackId(idx)}, {kind:'faction', id:'mine'}];
}
function loadPersonal(){ try{ return JSON.parse(localStorage.getItem(PERSONAL_KEY) || '{}') || {}; }catch(e){ return {}; } }
function res4TrailRead(){ try{ const v = JSON.parse(localStorage.getItem(RES4_TRAIL_KEY) || 'null'); return v && v.v === 1 ? v : null; }catch(e){ return null; } }
function res4TrailTier(pts){ return Math.max(0, Math.min(TRAIL_TIERS, Math.floor((pts || 0) / TRAIL_TIER_COST))); }
function res4TrailDrawChallenges(week){
  const pool = TRAIL_CHALLENGES.filter(c=> !c.needs || featureUnlockedSafe(c.needs)), r = seededRng(hashStr('trail:' + week)), out = [];
  const left = pool.slice(); while(out.length < TRAIL_CH_PER_WEEK && left.length) out.push(left.splice(Math.floor(r() * left.length), 1)[0].id);
  return out;
}
function res4TrailOpen(){ try{ return loadTutorialDone() || adminModeEnabled || devModeEnabled; }catch(e){ return false; } }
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
    if(!splash){ if(needsFactionPick || needsTutorialResume) enterTutorialFlow(); else if(!tryResumeAbandonedMatch()){ switchTab('home'); maybeRemindSignIn(); } clearWatchdog(); return; }
    switchTab('home');
    splash.classList.add('leaving');
    setTimeout(()=>{
      try{
        splash.hidden = true; splash.classList.remove('leaving');
        enterTutorialFlow();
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
function timeOfDay(d){ const h = (d || new Date()).getHours(); return h>=5 && h<8 ? 'dawn' : h>=8 && h<17 ? 'day' : h>=17 && h<20 ? 'dusk' : 'night'; }
function conquestParallaxMount(layout, map){
  if(!layout) return;
  const t = performance.now() / 1000, d = s=> `animation-delay:-${(t % (2 * s)).toFixed(1)}s`;
  layout.insertAdjacentHTML('afterbegin', `<div class="cq-par${tierNum(mapNumberOf(map.id)) >= 2 ? ' tier-2' : ''}" aria-hidden="true"><i class="cq-par-b" style="${d(55)}"></i><i class="cq-par-c" style="${d(80)}"></i></div>`);
  cqParEl = layout.firstElementChild;
}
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
function mapHeadFolded(map){
  if(!map || !map.id) return false;
  if(mapHeadLastMap !== map.id){ mapHeadLastMap = map.id; mapHeadOpen = false; if(mapHeadFirstLook !== map.id) mapHeadFirstLook = null; }
  const phone = window.matchMedia && matchMedia('(max-width:560px)').matches;
  if(mapHeadFirstLook === map.id) return phone;
  const seen = mapHeadSeenList(); if(seen.includes(map.id)) return true;
  seen.push(map.id); try{ localStorage.setItem(MAP_HEAD_SEEN_KEY, JSON.stringify(seen)); }catch(e){}
  mapHeadFirstLook = map.id; return phone;
}
function caveScreenOff(){ document.body.classList.remove('cave-screen'); const o = document.getElementById('caveScreenDark'); if(o) o.remove(); }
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
    const can = !!(ShaderM && ShaderM.isSupported());
    shSel.innerHTML = can ? `<option value="on">On</option><option value="off">Off</option>` : `<option value="off">Not supported on this device</option>`;
    shSel.disabled = !can; shSel.value = shadersEnabled() ? 'on' : 'off';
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
function closeLanguagePanel(){
  const btn = document.getElementById('langBtn');
  const panel = document.getElementById('langPanel');
  if(!panel || panel.hidden) return;
  panel.hidden = true;
  if(btn){ btn.classList.remove('is-open'); btn.setAttribute('aria-expanded','false'); }
}
function rankOut(kind, st0, st1, r){
  const RK = BramblewoodRank, small = sh=>{ const lv = rankLv(sh); return lv ? {lv, tier: sh.tier, step: sh.step || null, soft: !!sh.soft, top: !!sh.top} : {lv: 0, n: sh.count, max: sh.need, final: !!sh.final}; };
  const out = {b: small(RK.shown(st0)), a: small(RK.shown(st1)), best: st0.best | 0}; if(r.delta == null || !out.b.lv || !out.a.lv) return out;
  const n = v=> Math.round(Number(v) || 0), d = n(st1.pts) - n(st0.pts), climb = n(r.drift), bonus = n(r.bonus), guard = n(r.delta - (r.elo + r.drift + r.bonus)), res = d - climb - bonus - guard;
  out.d = d; out.why = [[kind === 'expedition' ? 'run' : r.elo >= 0 ? 'win' : 'loss', res], [climb >= 0 ? 'climb' : 'high', climb], ['bonus', bonus], [guard < 0 ? 'cap' : 'guard', guard]].filter((x, i)=> i === 0 || x[1]);
  return out;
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