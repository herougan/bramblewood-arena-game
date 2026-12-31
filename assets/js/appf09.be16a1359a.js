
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
function wireLongPressLabel(b){
  let t = null, pressed = false;
  const bubble = ()=>{ pressed = true; const e = document.createElement('div'); e.className = 'ib-bubble'; e.setAttribute('role', 'status'); e.textContent = b.getAttribute('aria-label'); b.appendChild(e); setTimeout(()=> e.remove(), 1400); };
  b.addEventListener('pointerdown', ()=>{ pressed = false; clearTimeout(t); t = setTimeout(bubble, 450); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev=> b.addEventListener(ev, ()=> clearTimeout(t)));
  b.addEventListener('contextmenu', e=>{ if(pressed) e.preventDefault(); });
  return ()=>{ const was = pressed; pressed = false; return was; };
}
function filterSheetSync(n){ const c = filterSheetCur; if(c && c.btn && c.btn.isConnected){ c.n = n; c.btn.textContent = TX('ui.uiux1b-show', {n}); } }
function transformHead(tf){ const when = '{' + transformWhenText(tf) + '}', gain = grantBraceText(transformGainOfApp(tf));
  if(tf && tf.name === 'matured') return TX('ui.tf-head-stem', {name: transformPresetName(tf.name), when, gain});
  return tf && tf.name ? TX('ui.tf-head-named', {name: transformPresetName(tf.name), when, gain}) : TX('ui.tf-head', {when, gain}); }
function swimmerLine(e){ return `Swimmer – On Tide, ${swimmerBonusText(e, 'flow')}. On Ebb, +1 Armor.`; }
function giHunterHead(p, e){ const h = giHunterParts(null, e); return `${p.label} ${h.n} (${GI_HUNTER_WORD[h.vs]()})`; }
function e22BuildSize(v){ let a = SK2_UI.fortifyAtk, h = SK2_UI.fortifyHp;
  if(v && typeof v === 'object'){ if(v.attack != null) a = Number(v.attack)||0; if(v.health != null) h = Number(v.health)||1; }
  else if(typeof v === 'string'){ const m = /(\d+)\s*\/\s*(\d+)/.exec(v); if(m){ a = Number(m[1]); h = Number(m[2]); } }
  return {atk: Math.max(0, Math.round(a)), hp: Math.max(1, Math.round(h))}; }
function rarityPartsOf(r){ return typeof BramblewoodBudget !== 'undefined' && BramblewoodBudget.rarityParts ? BramblewoodBudget.rarityParts(r) : {flag:null, rank:r || 'common'}; }
function roadRevealedCap(n){ let top = 'common'; ROAD_RARITY_STEPS.forEach(k=>{ if(ROAD_NEVER.includes(k)) return; const at = ROAD_MAIN_FROM[k] != null ? ROAD_MAIN_FROM[k] : RARITY_INTRO[k]; if(at != null && n >= at) top = k; }); return top; }
function keywordizeLines(lines){
  const seen = new Map();
  const out = lines.map(l=> keywordizeHTML(l, seen));
  if(out.some(l=> /\bkw-legendary\b/.test(l))) seen.set('legendary', {name: TX('ui.legendary-ability'), c: LEGENDARY_GOLD, text: TX('ui.legendary-ability-desc')});
  return {lines: out, gloss: [...seen.values()]};
}
function procSkillText(verb){ return v=>{ const c = Array.isArray(v) ? Number(v[0])||0 : 0, d = Array.isArray(v) ? Math.max(1, Number(v[1])||1) : 1, rs = `${d} round${d === 1 ? '' : 's'}`;
  return !c ? `Its hits can ${verb}.` : c >= 100 ? `Its hits ${verb} for ${rs}.` : `Its hits have a ${c}% chance to ${verb} for ${rs}.`; }; }
function sknew2Vfx(ev){
  if(!ev || !matchState || ev.type !== 'statusFx' || (ev.kind !== 'sweepWide' && ev.kind !== 'excavate')) return; const el = boardCardEl(ev.attUid); if(!el) return;
  if(ev.kind === 'sweepWide'){ try{ floatText(el, '🧹 ' + TX('ui.skn-sweep') + '!', 'quick'); SoundKit.sweepTone(); }catch(e){} return; }
  try{ floatText(el, ev.from === 'none' ? '⛏️ …' : '⛏️ ' + (ev.from === 'deck' ? '🦴 ' : '') + (sknew2Mine(ev) ? cardName(ev.drewDefId) : '+1 🂠'), 'buff'); SoundKit.excavateDig && SoundKit.excavateDig(); }catch(e){} }
function revealInTutorial(){ try{ return typeof matchState !== 'undefined' && !!matchState && matchState.mode === 'tutorial' && !matchState.over; }catch(e){ return false; } }
function premiereMapOf(k){ if(BT3_TRIGGER_KEY.test(k)) return 2; const base = k.replace(/(Grant|Hp)$/, '');
  for(let n = 0; n < 60; n++){ const row = (mapFocusCfg && mapFocusCfg[n]) || MAP_FOCUS_SKILLS[n]; if(row && row.includes(base)) return n; }
  return SKILL_REVEAL_MAP[base] ? SKILL_REVEAL_MAP[base].from : 0; }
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
function setStandardFormat(on){ try{ localStorage.setItem(STANDARD_FORMAT_KEY, on ? '1' : '0'); }catch(e){} }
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
function isBasicPackSource(s){ if(!s || s.kind !== 'pack') return false; const t = parseInt(s.tier, 10) || 1; return (t >= 1 && t <= 10) || (t > 100 && t < 200); }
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
function tutSideGateFightCode(node){
  try{ const n = TUT_SIDE_GATE[node && node.key]; const m = n ? mainConquestMaps()[n - 1] : null; const k = m && mapRewardNodeKey(m);
    return k ? skirmishCode(m.id, k) : ''; }catch(e){ return ''; }
}
function baseGameBeaten(){
  try{ const mains = mainConquestMaps().slice(0, BASE_GAME_MAPS + 1); return mains.length > 0 && mains.every(m=> conquestMapCleared(m.id)); }catch(e){ return false; }
}
function codexViewSectionOf(d, view){
  if(isEasterEgg(d) && easterEggsShown()   && !['skirmish', 'pack', 'event', 'unassigned'].includes(view) && !codexFlatById) return easterEggSectionOf();
  if(view==='tiers') return codexSectionOf(d);
  const sf = (view === 'bands' || view === 'advance') && subfactionOf(d);
  if(sf) return {key:'sub-' + sf, order:[8, Object.keys(SUBFACTIONS).indexOf(sf), 0, ''], label:SUBFACTIONS[sf].icon + ' ' + SUBFACTIONS[sf].name(), tip:SUBFACTIONS[sf].blurb()};
  const src = packViewSourceOf(d);
  if(view==='all'){
    if(src.kind==='smith') return codexSmithSection();
    return {key:'all', order:[0,0,0,''], label:'', bare:true};
  }
  if(view==='bands'){
    if(src.kind==='base') return mapBandOf(-1);
    if(src.kind==='map') return mapBandOf(mapNumberOf(src.id) ?? 999);
    if(src.kind==='pack') return packSectionOf(src, 'band');
    if(src.kind==='event') return {key:'band-ev', order:[4,0,0,''], label:TX('ui.cx-sec-events')};
    if(src.kind==='raid') return {key:'band-raid-' + (src.id||''), order:[5,0,0,''], label:TX('ui.cx-sec-raid'), tip:TX('ui.cx-sec-raid-tip')};
    if(src.kind==='smith') return codexSmithSection();
    if(src.kind==='starpath') return c18StarPathSection();
    return {key:'band-more', order:[9,0,0,''], label:TX('ui.cx-sec-other')};
  }
  if(view==='advance'){
    const k = advancementKey(d);
    if(src.kind==='base') return {key:'adv-base', order:[0,0,0,''], label:TX('ui.cx-sec-base'), tip:TX('ui.codex-base-tip')};
    if(src.kind==='map'){ const b = mapBandOf(mapNumberOf(src.id) ?? 999); return {key:'adv-' + b.key, order:[1, b.order[1], 0, ''], label:b.label, tip:b.tip}; }
    if(src.kind==='pack') return packSectionOf(src, 'adv');
    if(src.kind==='event') return {key:'adv-ev-'+(src.name||src.theme||''), order:[4,0,0,k], label:src.name || src.theme || 'unnamed', tip:TX('ui.cx-sec-events')};
    if(src.kind==='raid') return {key:'adv-raid-' + (src.id||''), order:[5,0,0,k], label:TX('ui.cx-sec-raid'), tip:TX('ui.cx-sec-raid-tip')};
    return {key:'adv-un', order:[9,0,0,''], label:'Unassigned', tip:'Not obtainable yet'};
  }
  if(view==='skirmish'){
    if(src.kind!=='map') return null;
    const mi = mapIndexOf(src.id);
    const f = src.node ? findConquestNode(src.id, src.node) : null;
    const ni = f ? f.map.nodes.indexOf(f.node) : 999;
    return {key:`sk-${src.id}-${src.node||''}`, order:[mi,ni,0,''], label: f ? `${skirmishCode(src.id, src.node)} ${f.node.name}` : `Map ${mapNumberOf(src.id)}`, tip: src.node ? conquestNodeLabel(src.id, src.node) : 'No node chosen (not obtainable)', mapId:src.id, nodeKey:src.node||null};
  }
  if(view==='pack'){
    if(src.kind!=='pack') return null;
    const tier = Math.max(1, Number(src.tier)||1);
    if(tier >= 11 && tier <= 13) return Object.assign({key:'pk-factions', order:[0,0,0,'']}, packPoolSection(11));
    return Object.assign({key:`pk-${tier}`, order:[tier,0,0,'']}, tier >= 98 && tier <= 99 ? packPoolSection(tier)   : {label:`Pack pool ${tier}`});
  }
  if(view==='event'){
    if(src.kind!=='event') return null;
    const theme = (src.theme||'Event').trim(), name = (src.name||'(unnamed event)').trim();
    return {key:`ev-${theme}-${name}`, order:[0,0,0,theme.toLowerCase()+'|'+name.toLowerCase()], label:name, tip:theme};
  }
  if(view==='unassigned'){
    if(src.kind!=='unsorted') return null;
    return {key:'un', order:[0,0,0,''], label:'Unassigned', tip:'Not obtainable anywhere yet'};
  }
  return codexSectionOf(d);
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
function eng27LogText(ev, nm){
  if(!ev) return null;
  if(ev.type === 'fortify' && ev.neg) return {cls:'', text:TX('ui.eng27-log-unfortify', {name: nm(ev.defId), x: eng27UnfortifyText(ev.parts)})};
  if(ev.type === 'brambleArmor' && ev.fortify) return {cls:'', text:TX('ui.eng27-log-fort-armor', {n: ev.blocked||1})};
  if(ev.type === 'brambleVulnerable') return {cls:'', text:TX('ui.eng27-log-vulnerable', {n: ev.extra||1})};
  if(ev.type === 'evaded' && ev.reason === 'mach') return {cls:'', text:TX('ui.eng27-log-mach', {att: nm(ev.attDefId), name: nm(ev.targetDefId)})};
  if(ev.type === 'evaded' && ev.reason === 'antiAir') return {cls:'', text:TX('ui.eng27-log-antiair', {att: nm(ev.attDefId), name: nm(ev.targetDefId)})};
  if(ev.type === 'frenzy' && ev.encore) return {cls:'quick', text:TX('ui.eng27-log-encore', {name: nm(ev.attDefId)})};
  if(ev.type === 'statusFx' && ev.kind === 'eng27Grant') return {cls:'gold', text:TX('ui.eng27-log-grant', {name: nm(ev.attDefId), n: ev.amount||0, x: (ev.skills || []).map(k=> (PASSIVE_DEFS.find(p=> p.key === k) || {}).label || k).join(', ')})};
  if(ev.type === 'statusFx' && ev.kind === 'eng27Hype') return {cls:'quick', text:TX(ev.ff ? 'ui.eng27-log-hype-ff' : 'ui.eng27-log-hype', {name: nm(ev.attDefId), ally: nm(ev.targetDefId)})};
  return null;
}
function animalGroupOf(a){ return a ? (ANIMAL_GROUPS[a] || String(a).split(' ').pop()) : ''; }
function fxLevelSetting(){
  let v = null; try{ v = localStorage.getItem(FX_KEY); }catch(e){}
  if(FX_ORDER.includes(v)) return v;
  const lowPower = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.connection && navigator.connection.saveData);
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  return reduce ? 'low' : lowPower ? 'med' : 'high';
}
function codexStatsBoxHTML(n, body){
  return `<div class="codex-stats ${codexStatsOpen?'is-open':''}" id="codexStatsBox">
    <div class="section-divider group-header" style="margin-top:22px;"><span class="st-label">Codex Stats</span><span class="st-sub">Breakdowns across the ${n} cards in the Codex.</span>
      <button type="button" class="btn small ${codexStatsOpen?'ghost':''}" onclick="toggleCodexStats()" aria-expanded="${codexStatsOpen}">${codexStatsOpen ? 'Hide' : '📊 Reveal stats'}</button></div>
    ${codexStatsOpen ? body : ''}
  </div>`;
}
function codexLevelMode(){ try{ return localStorage.getItem(CODEX_LEVEL_KEY) === 'best' ? 'best' : 'base'; }catch(e){ return 'base'; } }
function codexLadderUpdate(defs, ids, visible){
  const row = document.querySelector('.cx-ladder'); if(!row) return;
  const tot = {}, own = {};
  ids.forEach(id=>{ const d = defs[id]; if(d.test || isHofVariant(d) || !visible(id)) return; const r = d.rarity || 'common'; tot[r] = (tot[r] | 0) + 1; if(!d.locked) own[r] = (own[r] | 0) + 1; });
  row.querySelectorAll('[data-rung]').forEach(b=>{ const k = b.dataset.rung, t = tot[k] | 0, o = own[k] | 0;
    b.querySelector('.cx-rn').textContent = o + '/' + t; b.querySelector('.cx-bar b').style.width = (t ? Math.round(100 * o / t) : 0) + '%';
    b.setAttribute('aria-pressed', codexFilter.rarity === k); b.setAttribute('aria-label', rarityLabelOf(k) + ' ' + o + '/' + t); b.classList.toggle('is-empty', !t); b.hidden = !t && codexFilter.rarity !== k; });
}
function codexChunkSizes(gridEl){
  let cols = 6, trackW = 130, top = 250;
  try{
    const tr = getComputedStyle(gridEl).gridTemplateColumns.split(' ').filter(Boolean);
    if(tr.length && parseFloat(tr[0]) > 0){ cols = tr.length; trackW = parseFloat(tr[0]); }
    top = gridEl.getBoundingClientRect().top;
  }catch(e){}
  const rowH = Math.max(100, trackW * 1.32), h = window.innerHeight || 800;
  const rows = Math.max(1, Math.ceil((h - Math.max(0, top) - 30 + CODEX_AHEAD_PX) / rowH));
  return {first: Math.max(cols, Math.min(CODEX_FIRST_CHUNK, cols * rows)), step: Math.max(4, Math.min(30, cols * 2))};
}
function codexFilterCount(){ return [codexFilter.archetype, codexFilter.animal, codexFilter.mechLine, codexFilter.rarity, codexFilter.series, codexFilter.sub, codexSkillsChosen().length ? 1 : '', codexFilter.phylum, codexFilter.kind].filter(Boolean).length; }
function codexFilterBadge(){
  const t = document.getElementById('cxFiltersToggle'); if(!t) return; const n = codexFilterCount(); let b = t.querySelector('.cx-fcount');
  if(!n){ if(b) b.remove(); return; } if(!b){ b = document.createElement('b'); b.className = 'cx-fcount'; t.append(' ', b); } b.textContent = n;
}
function ui18CardSkillKeys(d){
  const out = [], seen = new Set(), add = (k0, lvl)=>{ const k = typeof eng35FusedKey === 'function' ? eng35FusedKey(k0) : k0; if(UI18_NOT_SKILL.has(k) || seen.has(k)) return; const p = skillDefOf(k); if(!p || !p.label || p.retired) return; seen.add(k); out.push({key:k, lvl}); };
  const e = (d && d.effects) || {}; Object.keys(e).forEach(k=>{ if(skillValOn(e[k])) add(k, 0); });
  const ls = (d && d.levelSkills) || {}; Object.keys(ls).map(Number).sort((a, b)=> a - b).forEach(L=>{ const o = ls[L] || ls[String(L)] || {}; Object.keys(o).forEach(k=>{ if(skillValOn(o[k])) add(k, L); }); });
  return out;
}
function taxIsA(d, T){ if(!d || !T) return false; if(TAXO) return TAXO.isA(d, T); return archetypesOf(d).includes(T) || (d.species||[]).includes(T); }
function cfWire(root, f, P, onChange, keep){
  const $ = id=> root.querySelector('#' + P + id); if(!$('Sort')) return;
  const changed = ()=>{ ui(); onChange && onChange(); };
  const ui = ()=>{ const n = cfActiveCount(f), b = $('FiltersBtn'), c = b && b.querySelector('.cx-fcount'); if(c){ c.textContent = n; c.hidden = !n; }
    const cl = $('Clear'); if(cl) cl.disabled = !n;
    const sb = $('SkillBtn'), ns = (f.skills || []).length; if(sb){ const k = sb.querySelector('.cx-fcount'); if(k){ k.textContent = ns; k.hidden = !ns; } sb.classList.toggle('primary', !!ns); }
    const pn = $('SkillPanel'); if(pn && pn.dataset.built){ const on = new Set(f.skills || []); pn.querySelectorAll('[data-cxskill]').forEach(x=> x.setAttribute('aria-pressed', on.has(x.dataset.cxskill))); }
    const act = $('SkillActive'); if(act){ act.hidden = !ns; act.innerHTML = ns ? `<span>${escapeHtml(TX('ui.codex-skill-active'))}</span>${f.skills.map(k=> `<button type="button" class="chip cx-sk-chip is-on" data-cxskilloff="${escapeAttr(k)}" aria-label="${escapeAttr(TX('ui.codex-skill-remove'))}: ${escapeAttr(skillPickName(k))}">${skillPickIcon(k)} ${escapeHtml(skillPickName(k))} <i aria-hidden="true">✕</i></button>`).join('')}` : ''; } };
  const tog = $('FiltersBtn'), panel = $('Panel');
  if(tog && panel) tog.addEventListener('click', ()=>{ panel.hidden = !panel.hidden; tog.setAttribute('aria-expanded', !panel.hidden); if(keep) keep.panel = !panel.hidden; });
  [['Arch', 'archetype'], ['Animal', 'animal'], ['Phylum', 'phylum'], ['Rarity', 'rarity'], ['MechLine', 'mechLine']].forEach(([id, k])=>{ const el = $(id); if(el) el.addEventListener('change', ()=>{ f[k] = el.value; changed(); }); });
  $('Sort').addEventListener('change', e=>{ f.sort = e.target.value; changed(); });
  { const d = $('SortDir'); if(d) d.addEventListener('click', ()=>{ f.dir = f.dir === 'asc' ? 'desc' : 'asc'; d.textContent = cfDirLabel(f.dir); changed(); }); }
  { const cl = $('Clear'); if(cl) cl.addEventListener('click', ()=>{ Object.assign(f, {archetype:'', animal:'', phylum:'', rarity:'', mechLine:'', skills:[]}); ['Arch', 'Animal', 'Phylum', 'Rarity', 'MechLine'].forEach(id=>{ const el = $(id); if(el) el.value = ''; }); changed(); }); }
  const sb = $('SkillBtn'), sp = $('SkillPanel');
  if(sb && sp) sb.addEventListener('click', ()=>{ if(!sp.dataset.built){ sp.innerHTML = `<div class="cx-skill-head"><small>${escapeHtml(TX('ui.codex-skill-hint'))}</small></div>` + skillPickerChipsHTML(codexSkillChoices(), new Set(f.skills || [])); sp.dataset.built = '1'; }
    sp.hidden = !sp.hidden; sb.setAttribute('aria-expanded', !sp.hidden); if(keep) keep.skills = !sp.hidden; });
  if(keep && keep.panel && tog && panel){ panel.hidden = false; tog.setAttribute('aria-expanded', true); }
  if(keep && keep.skills && sb && sp){ keep.skills = false; sb.click(); }
  const onPick = e=>{ const t = e.target && e.target.closest ? e.target : null; if(!t) return;
    const chip = t.closest('[data-cxskill]'), off = t.closest('[data-cxskilloff]'); const cur = (f.skills || []).slice();
    if(chip){ const k = chip.dataset.cxskill; f.skills = cur.includes(k) ? cur.filter(x=> x !== k) : cur.concat(k); changed(); }
    else if(off){ f.skills = cur.filter(x=> x !== off.dataset.cxskilloff); changed(); } };
  if(sp) sp.addEventListener('click', onPick); { const act = $('SkillActive'); if(act) act.addEventListener('click', onPick); }
  ui();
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
function saveBattlefieldBgOverride(v){ try{ localStorage.setItem(BATTLEFIELD_BG_KEY, v); }catch(e){} }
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
function nmHTML(name, costParts, wait){ const eng = name; name = nmShown(name); const sc = nmFitScale(name), ce = nmPartsEm(costParts), we = nmWaitEm(wait);
  const lw = Math.max(1, ...String(name || '').split(/\s+/).filter(Boolean).map(nmWidthEm));
  const st = `--nm-lw:${Math.round(lw * 100) / 100};--nm-w:${Math.round(nmWidthEm(name) * 100) / 100};` + (ce ? `--nm-cem:${ce};` : '') + (we ? `--nm-wem:${we};` : '');
  const words = String(name || '').split(/\s+|(?<=-)/).filter(Boolean).map(nmWidthEm);
  const lines = room=>{ let n = 0, run = room; for(const e of words){ if(run + .25 + e <= room) run += .25 + e; else { n += Math.ceil(e / room) || 1; run = e % room || room; } } return n; };
  return `<div class="nm${lines(4.7) > 2 || words.some(e=> e > 4.7) ? ' nm-long' : ''}${lines(6.9) > 3 ? ' nm-xlong' : ''}"${typeof nmFontOk === 'undefined' || nmFontOk ? '' : ` data-est="${escapeAttr(eng)}"`  } style="${st}"><span class="nmt"${sc < 1 ? ` style="--nm-s:${sc}"` : ''}>${escapeHtml(eng)}</span></div>`; }
function echo1PipOff(bopts){ if(!eng28DarkPipOff(bopts)) return false; try{ const m = matchState, f = m.engine && m.engine.getField ? m.engine.getField() : null; if(f && f.id === 'fog') return false;
  return ![1, 2].some(pid=> m.players && m.players[pid] && ['left', 'center', 'right'].some(sd=> (m.players[pid].row[sd] || []).some(c=> c && c.hp > 0 && (c.smoke > 0 || c.blind > 0 || ((getCardDefs()[c.defId] || {}).effects || {}).stealth)))); }catch(e){ return false; } }
function pips3Anim(uid, k, kind){
  const m = matchState; if(PIPS3.m !== m){ PIPS3.m = m; PIPS3.rec.clear(); }
  const key = uid + '|' + k, sc = pips3Scale(), dur = PIPS3.DUR / sc, now = PIPS3.now(); let r = PIPS3.rec.get(key);
  if(reducedMotion()) return kind === 'back' ? null : {gone: true};
  if(!r || (kind !== 'spent' && r.kind !== kind)){
    if(!r && kind === 'back') return null;
    if(now - PIPS3.batchAt > 400) PIPS3.idx = 0; PIPS3.batchAt = now;
    r = {kind, t0: now + Math.min(PIPS3.idx++, 10) * PIPS3.STEP / sc}; PIPS3.rec.set(key, r); }
  const el = now - r.t0; if(el >= dur){ if(kind === 'back'){ PIPS3.rec.delete(key); return null; } return {gone: true}; }
  return {cls: 'p3-' + kind, style: `--p3-d:${Math.round(dur)}ms;--p3-dl:${Math.round(-el)}ms`};
}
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
function mcxStep(panel, d){ const S = mcxMaps(), i = S.mains.findIndex(m=> m.id === mcxCurrent(S)), m = S.mains[i + d]; if(m) mcxShow(panel, m.id, d); }
function mapCodexHTML(){
  mcxFirstMemo = null; const S = mcxMaps();
  return `<div class="panel mx-panel${fxAtLeast('med') && !reducedMotion() ? ' mx-anim' : ''}"><div class="mx-one">${mcxOneHTML(S)}</div></div>`;
}
function cardUsageStats(defId){
  if(!isSignedIn()) return {available:false, reason:'signedout'};
  if(matchHistoryList===null) return {available:false, reason:'loading'};
  if(!matchHistoryList.length) return {available:false, reason:'empty'};
  let timesPlayed=0, matchesWith=0, winsWith=0, totalWins=0;
  matchHistoryList.forEach(row=>{
    if(row.result==='win') totalWins++;
    const plays = (row.log||[]).filter(ev=> myPlay(ev) && ev.defId===defId);
    if(plays.length){ timesPlayed += plays.length; matchesWith++; if(row.result==='win') winsWith++; }
  });
  const matchesTotal = matchHistoryList.length;
  if(!matchesWith) return {available:true, everPlayed:false, matchesTotal};
  return {
    available:true, everPlayed:true, matchesTotal, timesPlayed, matchesWith, winsWith,
    winRate: Math.round(100*winsWith/matchesWith),
    contribution: totalWins>0 ? Math.round(100*winsWith/totalWins) : null,
  };
}
function recordCardStatsForMatch(m){
  if(!m || m._cardStatsDone) return; m._cardStatsDone = true;
  const lists = m._csEv || []; m._csEv = null;
  if(m.mode === 'sandbox' || m.mode === 'rogue'   || m.fxLib || m.testKit || m.adminTest) return;
  const side = (m.mode === 'liveRanked' && m.liveMySeat === 2) ? 'B' : 'A', stats = m.stats;
  cardStatsLater(()=> addCardStats(tallyCardStats(side, stats, lists)));
}
function dcSetFace(root, face){ const dc = root && (root.matches && root.matches('[data-dc]') ? root : root.querySelector && root.querySelector('[data-dc]')); if(!dc) return;
  if(dc._dc) return dc._dc.show(face); dc.classList.toggle('is-still', detailStill()); dc.dataset.face = face === 'back' ? 'back' : 'front'; }
function mountDetailCard(root, o){
  o = o || {};
  const dc = root && (root.matches && root.matches('[data-dc]') ? root : root.querySelector('[data-dc]')); if(!dc) return null;
  if(dc._dc) dc._dc.destroy();
  const stage = dc.querySelector('.dc-stage'), spin = dc.querySelector('.dc-spin'), front = dc.querySelector('.dc-front'), shadow = dc.querySelector('.dc-shadow');
  const can = v=> typeof v === 'function' ? !!v() : v !== false;
  let turn = dc.dataset.face === 'back' ? 180 : 0, tx = 0, ty = 0, px = 0, py = 0, drag = null, swallowClick = 0, dead = false, hover = false, heatT = 0;
  const heat = ms=>{ if(still()) return; dc.classList.add('is-hot'); clearTimeout(heatT); heatT = setTimeout(()=>{ if(!drag && !hover) dc.classList.remove('is-hot'); }, ms); };
  const faceOf = t=> ((Math.round(t / 180) % 2) + 2) % 2 ? 'back' : 'front';
  const still = ()=> o.still != null ? !!o.still : detailStill();
  const paint = ()=>{
    if(dead) return;
    const s0 = still(); dc.classList.toggle('is-still', s0);
    { const fc = Math.cos((turn + ty) * Math.PI / 180) < -0.000001 ? 'back' : 'front'; if(dc.dataset.facing !== fc) dc.dataset.facing = fc; }
    if(s0){ spin.style.transform = ''; dc.style.removeProperty('--dc-dim'); return; }
    const deg = turn + ty, r = deg * Math.PI / 180, s = Math.sin(r), c = Math.cos(r);
    spin.style.transform = `rotateX(${tx.toFixed(2)}deg) rotateY(${deg.toFixed(2)}deg)`;
    dc.style.setProperty('--dc-px', px.toFixed(3)); dc.style.setProperty('--dc-py', py.toFixed(3));
    dc.style.setProperty('--dc-dim', (0.62 + 0.38 * Math.abs(c)).toFixed(3));
    dc.style.setProperty('--dc-sheen', (50 - 140 * s).toFixed(1) + '%');
    if(shadow) shadow.style.transform = `translateX(${(-26 * s).toFixed(1)}px) scaleX(${(0.25 + 0.75 * Math.abs(c)).toFixed(3)})`;
    const tile = front && front.querySelector('.card-tile');
    if(tile && tile.classList.contains('is-holo')){
      const hx = 0.5 - 0.45 * s + px * 0.2, hy = 0.4 + py * 0.25;
      tile.style.setProperty('--hx', (hx * 100).toFixed(1) + '%'); tile.style.setProperty('--hy', (hy * 100).toFixed(1) + '%');
      tile.style.setProperty('--hbx', (50 + (hx - 0.5) * 90).toFixed(1) + '%'); tile.style.setProperty('--hby', (50 + (hy - 0.5) * 90).toFixed(1) + '%');
      tile.classList.add('holo-active'); }
  };
  const mode = m=>{ spin.classList.toggle('is-live', m === 'live'); spin.classList.toggle('is-long', m === 'long'); spin.classList.toggle('is-slow', m === 'slow'); };
  let slowUntil = 0;
  const settle = ()=>{ dc.dataset.face = faceOf(turn); stage && stage.setAttribute('aria-pressed', dc.dataset.face === 'back' ? 'true' : 'false'); if(o.onFace) try{ o.onFace(dc.dataset.face); }catch(e){} };
  const flip = dir=>{ if(dead) return; mode(o.slow ? 'slow' : ''); if(o.slow) slowUntil = Date.now() + 1300; heat(o.slow ? 1400 : 650); turn += (dir < 0 ? -180 : 180); tx = ty = 0; paint(); settle(); try{ SoundKit.cardFlip && SoundKit.cardFlip(); }catch(e){} };
  const show = (face, instant)=>{ if(dead) return; if(faceOf(turn) !== face) turn += 180; if(instant){ spin.classList.add('no-anim'); } mode(''); paint(); settle(); if(instant){ void spin.offsetWidth; spin.classList.remove('no-anim'); } };
  const spinOnce = ()=>{ if(dead) return;
    if(still()){ try{ if(reducedMotion() || !stage || !stage.animate){ flip(1); return; } stage.animate([{transform:'rotateY(0deg)'}, {transform:'rotateY(360deg)'}], {duration:700, easing:'cubic-bezier(.3,.7,.2,1)'}); try{ SoundKit.cardFlip && SoundKit.cardFlip(); }catch(e){} }catch(e){ flip(1); } return; }
    mode('long'); heat(1200); turn += 360; paint(); setTimeout(()=>{ if(!drag) mode(''); }, 1150); };
  const tiltTo = (e)=>{ const r = stage.getBoundingClientRect(); if(!r.width) return;
    px = Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1)); py = Math.max(-1, Math.min(1, (e.clientY - r.top) / r.height * 2 - 1));
    tx = -py * 10; ty = px * 12; hover = true; dc.classList.add('is-hot'); mode('live'); paint(); };
  const untilt = ()=>{ px = py = tx = ty = 0; hover = false; if(Date.now() >= slowUntil){ dc.classList.remove('is-hot'); mode(''); } paint(); };
  const onMove = e=>{
    if(drag && drag.id === e.pointerId){
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if(!drag.on){
        if(Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.3 && can(o.spin)){ drag.on = true; try{ stage.setPointerCapture(e.pointerId); }catch(_){} dc.classList.add('is-dragging', 'is-hot'); tx = ty = 0; mode('live'); }
        else if(Math.abs(dy) > 10){ drag = null; return; } else return;
      }
      const w = stage.getBoundingClientRect().width || 300, now = performance.now();
      if(!still()){ turn = drag.turn0 + dx / w * 180; drag.v = (turn - drag.lastTurn) / Math.max(8, now - drag.lastT) * 1000; drag.lastTurn = turn; drag.lastT = now; paint(); }
      return;
    }
    if((e.pointerType === 'mouse' || e.pointerType === 'pen') && can(o.tilt) && !still() && Date.now() >= slowUntil) tiltTo(e);
  };
  const onDown = e=>{ if(e.button > 0) return; drag = {id: e.pointerId, x: e.clientX, y: e.clientY, turn0: turn, lastTurn: turn, lastT: performance.now(), v: 0, on: false}; };
  const onUp = e=>{
    if(!drag || drag.id !== e.pointerId) return; const d0 = drag; drag = null;
    if(!d0.on) return;
    dc.classList.remove('is-dragging'); swallowClick = Date.now() + 400;
    if(still()){ if(Math.abs(e.clientX - d0.x) > 40) flip(e.clientX < d0.x ? -1 : 1); return; }
    const extra = Math.max(-3, Math.min(3, Math.round(d0.v * 0.25 / 180))) * 180;
    turn = Math.round((turn + extra) / 180) * 180; if(o.settle === 'front' && faceOf(turn) === 'back') turn += (d0.v < 0 ? -180 : 180);
    tx = ty = 0; mode(Math.abs(extra) >= 360 ? 'long' : ''); heat(Math.abs(extra) >= 360 ? 1200 : 650); paint(); settle(); if(Math.abs(extra) >= 360) setTimeout(()=> mode(''), 1150);
    if(e.pointerType !== 'mouse') untilt();
  };
  const onCancel = e=>{ if(drag && drag.id === e.pointerId){ const was = drag.on; drag = null; dc.classList.remove('is-dragging'); if(was){ turn = Math.round(turn / 180) * 180; if(o.settle === 'front' && faceOf(turn) === 'back') turn += 180; mode(''); paint(); settle(); } } };
  const onClick = e=>{ if(Date.now() < swallowClick){ e.preventDefault(); e.stopPropagation(); swallowClick = 0; return; }
    if(typeof o.tap === 'function'){ o.tap(e); return; } if(o.tap === 'none') return; flip(1); };
  const onKey = e=>{ if(o.keys === false) return;
    if(e.key === 'Enter' || e.key === ' '){ if(o.tap === 'none') return; e.preventDefault(); e.stopPropagation(); typeof o.tap === 'function' ? o.tap(e) : flip(1); }
    else if(e.key === 'ArrowLeft' || e.key === 'ArrowRight'){ e.preventDefault(); e.stopPropagation(); flip(e.key === 'ArrowLeft' ? -1 : 1); } };
  stage.addEventListener('pointermove', onMove); stage.addEventListener('pointerdown', onDown); stage.addEventListener('pointerup', onUp);
  stage.addEventListener('pointercancel', onCancel); stage.addEventListener('pointerleave', e=>{ if(!drag && e.pointerType !== 'touch') untilt(); });
  dc.addEventListener('click', onClick, true); stage.addEventListener('keydown', onKey);
  const ctl = {el: dc, flip, show, spinOnce, face: ()=> faceOf(turn),
    setFront(html){ front.innerHTML = html + '<span class="dc-glare" aria-hidden="true"></span>'; paint(); },
    destroy(){ dead = true; stage.removeEventListener('pointermove', onMove); stage.removeEventListener('pointerdown', onDown); stage.removeEventListener('pointerup', onUp);
      stage.removeEventListener('pointercancel', onCancel); dc.removeEventListener('click', onClick, true); stage.removeEventListener('keydown', onKey); if(dc._dc === ctl) dc._dc = null; }};
  dc._dc = ctl; paint(); settle();
  return ctl;
}
function readOnValue(row){
  const famEl = row.querySelector('[data-t="onFamily"]');
  if(!famEl) return null;
  const isFamily = TRIGGER_FAMILIES.some(f=>f.familyKey===famEl.value);
  if(isFamily){
    const subEl = row.querySelector('[data-t="onSub"]');
    return subEl ? subEl.value : famEl.value;
  }
  return famEl.value;
}
function markNameChosen(){ try{ localStorage.setItem(NAME_CHOSEN_KEY, '1'); }catch(e){} }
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
function hideSignInBanner(){ const b = document.getElementById('signInBanner'); if(b) b.remove(); document.body.classList.remove('has-signin-banner'); stackLater(); }
function blossomLossPay(winPay, dealt, maxHp){ if(!(dealt > 0) || !(maxHp > 0) || !(winPay > 0)) return 0; return Math.max(1, Math.round(winPay * BRAMBLE_LOSS_SHARE * Math.min(1, dealt / maxHp))); }
function staminaSteps(key, max){ try{ return Math.max(0, Math.min(max, parseInt(localStorage.getItem(key)||'0', 10) || 0)); }catch(e){ return 0; } }
function facilityUpgradeState(place){
  const st = w=> ({done: placeStamina(w), of: (STAMINA_PLACES[w] || {costs:[]}).costs.length, ready: staminaReady(w)});
  const sum = parts=> parts.reduce((a, b)=> ({done: a.done + b.done, of: a.of + b.of, ready: a.ready || b.ready}), {done:0, of:0, ready:false});
  try{
    if(place === 'forge'){ const parts = [st('forge'), {done: forgeTier() - 1, of: FORGE_TIERS.length - 1, ready: canUpgradeForge().ok}];
      if(dailyDungeonsOpen()) parts.push({done: dungeonKeyCap() - DUNGEON_TICKETS_CAP, of: DUNGEON_KEY_CAP_MAX - DUNGEON_TICKETS_CAP, ready: canRaiseDungeonKeyCap().ok});
      return sum(parts); }
    if(place === 'nest'){ const nx = nextNestUnlock(); return sum([st('nest'), {done: nestBuiltCount(), of: NEST_UNLOCKS.length - 1, ready: !!(nx && nx.reached && nx.affordable)}]); }
    if(place === 'tavern') return st('tavern');
  }catch(e){}
  return {done:0, of:0, ready:false};
}
function saveEnergyState(s){ if(s && s.ui17Inf) return;   try{ localStorage.setItem(ENERGY_KEY, JSON.stringify(s)); }catch(e){} }
function ui17SetInfiniteEnergy(on){
  if(on && !adminAllowed()) return false;
  try{ localStorage.setItem(UI17_INF_ENERGY_KEY, on ? '1' : '0'); }catch(e){}
  try{ refreshEnergyHud(); refreshEnergyButtons(); }catch(e){}
  return true;
}
function freeEnergyClaimedToday(){ try{ return localStorage.getItem(FREE_ENERGY_KEY) === todayKey(); }catch(e){ return false; } }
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
function maybeOpenPitching(){
  const held = loadPitchHeld(); if(!pitchingUnlocked()) return;
  if(!held.length) return;
  try{ localStorage.removeItem(PITCH_HELD_KEY); }catch(e){}
  held.forEach(h=>{ try{ unlockCardForPlayer(h.id, h.source || 'reward'); }catch(e){} });
  const defs = getCardDefs();
  held.forEach(h=>{ const d = defs[h.id]; if(d && swapEligibleDef(d)) try{ queueDeckSwap({id:h.id, forced:true, teach:'lumber'}); }catch(e){} });
}
function rarityLessonScript(d){
  const r = d.rarity || 'common', tier = (RARITY_DEFS.find(x=> x.key===r) || {}).as || r;
  const rar = (tier === 'veryrare' || tier === 'superrare') ? 'Rare' : rarityDef(r).label;
  return {lines:[
    {who:'traveller', text:TX('tutorial.quite-a-collection-time-you-learnt')},
    {who:'traveller', text:TX('tutorial.the-colour-of-a-card-s', {name: d.name, v2: RARITY_RING_WORD[tier] || 'its colour', rar})},
    ...(d.id ? [{who:d.id, text:TX('tutorial.and-proud-of-it', {rar})}] : []),
    {who:'traveller', text:TX('tutorial.rarer-cards-are-stronger-and-their')},
  ]};
}
function copyIndexByUid(id, uid){ const a = myCardCopies[id] || []; if(uid){ const i = a.findIndex(c=> c && c.uid === uid); if(i >= 0) return i; } return bestCopyIdx(id); }
function copyModelSyncAll(){ Object.keys(myCardCopies || {}).forEach(id=>{ try{ copyModelSync(id); }catch(e){} }); }
function isEventCard(d){ return !!(d && (/^event/.test(d.rarity||'') || (d.source && d.source.kind==='event'))); }
function levelUpCost(currentLevel, defId, uid){
  const raw = levelUpCostRaw(currentLevel, defId), cr = forgeCreditOf(defId, uid);
  return {dust: Math.max(0, raw.dust - cr.dust), gold: Math.max(0, raw.gold - cr.gold), mats: levelUpMats(currentLevel, defId), raw, credit: {dust: Math.min(cr.dust, raw.dust), gold: Math.min(cr.gold, raw.gold)}};
}
function saveMyCharacter(){ if(deckDraftActive()) return markDeckDirty(); try{ localStorage.setItem('bramblewood_arena_character', myCharacterId); }catch(e){} if(typeof syncActiveDeckFromGlobals==='function') syncActiveDeckFromGlobals(); }
function castleLevelUpCostRaw(L, id){
  L = Math.max(0, Math.min(CASTLE_LIMIT_MAX - 1, L|0));
  const ch = id && CHARACTER_DEFS[id], r = (ch && ch.rarity) || 'common', k = LEVEL_COST_MULT[r] || LEVEL_COST_MULT[(RARITY_DEFS.find(x=> x.key===r) || {}).as] || 1;
  if(L >= CASTLE_MAX_LEVEL){ const f = 4 * (1 + (L - CASTLE_MAX_LEVEL) * 0.25); return {dust: Math.round((15 + 9*12) * k * f), gold: Math.round((10 + 9*8) * k * f), mats: castleLevelMats(L)}; }
  const step = L < 10 ? L : L - 10, f = L < 10 ? 1 : 3;
  return {dust: Math.round((15 + step*12) * k * f), gold: Math.round((10 + step*8) * k * f)};
}
function castleCreditSave(id, c){ const cr = castleCreditMigrate(); cr[id] = {v: 2, blossoms: Math.max(0, c.blossoms|0), dust: Math.max(0, c.dust|0), gold: Math.max(0, c.gold|0)}; try{ localStorage.setItem(CASTLE_CREDIT_KEY, JSON.stringify(cr)); }catch(e){} }
function openLoadoutPicker(kind, popts){
  popts = popts || {};
  const capOf = id=> popts.raidDef ? raidLeaderCapCheck(popts.raidDef, id) : {ok:true};
  document.querySelectorAll('.loadout-picker-overlay').forEach(e=> e.remove());
  const defs = getCardDefs();
  const ov = document.createElement('div'); ov.className = 'modal-overlay loadout-picker-overlay';
  const isCastle = kind === 'castle';
  let q = '';
  const inDeck = id=> (myDeckCounts||{})[id] > 0;
  const leaderIds = ()=> getDraftableIds().filter(id=> defs[id] && !defs[id].locked && canLeadDef(defs[id]))
    .filter(id=> !q || defs[id].name.toLowerCase().includes(q))
    .sort((a,b)=> (inDeck(a) - inDeck(b)) || (RARITY_TIER_BANDS.indexOf(defs[b].rarity||'common') - RARITY_TIER_BANDS.indexOf(defs[a].rarity||'common')) || ((defs[b].attack||0)+(defs[b].health||0)) - ((defs[a].attack||0)+(defs[a].health||0)));
  const body = ()=> isCastle
    ? `<div class="lp-grid lp-castles">${Object.values(CHARACTER_DEFS).map(ch=> ({ch, open: castleUnlocked(ch) || (typeof adminModeEnabled!=='undefined' && adminModeEnabled)})).sort((a,b)=> (b.open - a.open)).map(({ch, open})=> `<button type="button" class="lp-item ${ch.id===myCharacterId?'is-on':''} ${open?'':'is-locked'}" ${open ? `data-pick="${escapeAttr(ch.id)}"` : 'disabled'} title="${open ? '' : escapeAttr(ch.drop ? 'Drops now and then from fights on Map ' + mapNumberOf(ch.drop.map) + ', or from a basic pack' : TX('ui.brunlock2-lock', {n: mapNumberOf(ch.unlockMap)})  )}">
        <span class="lp-tile">${(()=>{ const lc = castleLeveled(ch, castleLevelOf(ch.id)); return matchCastleTileHTML(lc, lc.health, lc.health, 'preview', ''); })()}</span><b>${escapeHtml(ch.name)} <span class="lp-lv">Lv ${castleLevelOf(ch.id)}/${castleLevelOf(ch.id) >= CASTLE_MAX_LEVEL ? CASTLE_LIMIT_MAX : CASTLE_MAX_LEVEL}</span></b><small>${escapeHtml(characterDescHTML(ch))}</small></button>`).join('')}</div>
      <p class="lp-temper"><button type="button" class="btn small" data-lp-reinforce>🏰 ${escapeHtml(TX('ui.fg-rf-go-forge'))}</button></p>`  
    : `<div class="lp-grid">${''  }${leaderIds().slice(0, 120).map(id=> inDeck(id) ? `<button type="button" class="lp-item is-used" disabled aria-disabled="true" title="${escapeAttr(defs[id].name)} is in your deck. Take it out to make it your leader">
        <span class="lp-tile">${cardTileHTML(defs[id], {inPlay:true})}</span><b>${escapeHtml(defs[id].name)}</b><small>In your deck</small></button>` : (id !== myLeaderId && deckRankBlockFor(myDeckCounts, id, defs, [])) ? `<button type="button" class="lp-item is-used is-too-costly" disabled aria-disabled="true" title="${escapeAttr(deckRankLimitText(deckRankBlockFor(myDeckCounts, id, defs, [])))}">
        <span class="lp-tile">${cardTileHTML(defs[id], {inPlay:true})}</span><b>${escapeHtml(defs[id].name)}</b><small>${escapeHtml(deckRankLimitText(deckRankBlockFor(myDeckCounts, id, defs, [])))}</small></button>`   : !capOf(id).ok ? `<button type="button" class="lp-item is-used is-too-costly" disabled aria-disabled="true" title="${escapeAttr(capOf(id).text)}">
        <span class="lp-tile">${cardTileHTML(defs[id], {inPlay:true})}</span><b>${escapeHtml(defs[id].name)}</b><small>${escapeHtml(capOf(id).text)}</small></button>` : `<button type="button" class="lp-item ${id===myLeaderId?'is-on':''}" data-pick="${escapeAttr(id)}">
        <span class="lp-tile">${cardTileHTML(defs[id], {inPlay:true})}</span><b>${escapeHtml(defs[id].name)}</b></button>`).join('') || '<p class="panel-sub">No cards match.</p>'}</div>`;
  ov.innerHTML = `<div class="modal loadout-picker" role="dialog" aria-label="${isCastle ? 'Choose your bramble' : 'Choose your leader'}">
      <button type="button" class="modal-close-btn" aria-label="Close" data-close>✕</button>
      <h2>${isCastle ? '🏰 Choose your bramble' : '👑 Choose your leader'}</h2>
      <p class="panel-sub">${isCastle ? 'Your bramble sets your starting health and gives your whole side a passive.' : 'Your leader waits beside the board; summon it once per match. It counts double toward battle rating. Leaders are Heroic or above, or have the Leader passive.'}</p>
      ${isCastle ? '' : '<input data-text-filter autocomplete="off" type="search" class="lp-search" id="lpSearch" placeholder="Search your cards…" aria-label="Search your cards">'}
      <div class="lp-body">${body()}</div>
    </div>`;
  document.body.appendChild(ov);
  if(!isCastle) maybeLeaderRuleLesson(leaderIds().length > 0);
  const close = ()=>{ ov.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = e=>{ if(e.key==='Escape') close(); };
  document.addEventListener('keydown', onKey);
  ov.addEventListener('click', e=>{
    if(e.target===ov || e.target.closest('[data-close]')) return close();
    if(e.target.closest('[data-lp-reinforce]')){ close(); forgeMode = 'castles'; codexSubTab = 'forge'; switchTab('codex'); return; }
    const tb = e.target.closest('[data-temper-castle]');
    if(tb){ if(temperCastle(tb.dataset.temperCastle)){ try{ SoundKit.clang(); SoundKit.unlock && SoundKit.unlock(); }catch(_){} showToast(TX('toast.tempered-to-lv', {v1: castleLevelOf(tb.dataset.temperCastle)}), 'ok'); ov.querySelector('.lp-body').innerHTML = body(); try{ refreshDeckHeroBanner(); }catch(_){} } return; }
    const b = e.target.closest('[data-pick]'); if(!b) return;
    const id = b.dataset.pick;
    if(isCastle){ myCharacterId = id; saveMyCharacter(); }
    else { myLeaderId = id || null; saveMyLeader(); }
    try{ SoundKit.pickup(); }catch(_){}
    close(); refreshDeckHeroBanner();
    if(popts.raidDef && currentTab==='play' && playSubTab==='raid' && !matchState) try{ renderRaidSubTab(document.getElementById('playSubBody')); }catch(_){}
  });
  const srch = ov.querySelector('#lpSearch');
  if(srch){ srch.focus(); srch.addEventListener('input', ()=>{ q = srch.value.trim().toLowerCase(); ov.querySelector('.lp-body').innerHTML = body(); }); }
}
function brambleCodexEntries(){
  const use = brambleUsage();
  return Object.values(CHARACTER_DEFS).filter(Boolean).map(ch=>{ let owned = false; try{ owned = castleUnlocked(ch); }catch(e){}
    return {ch, owned, attacks: [], origins: ['player'].concat([...(use.get(ch.id) || [])])}; }).concat(brambleRaidEntries());
}
function bramblesTabHTML(){
  const all = brambleCodexEntries(), c = brambleCounts(all), f = brambleFilter;
  const opt = (v, cur, label)=> `<option value="${escapeAttr(v)}" ${cur === v ? 'selected' : ''}>${escapeHtml(label)}</option>`;
  return `<div class="panel ux2-brambles">
    <div class="codex-toolbar ux2-br-bar">
      <input data-text-filter autocomplete="off" type="search" id="brSearch" placeholder="${escapeAttr(TX('ui.ux2-br-search'))}" aria-label="${escapeAttr(TX('ui.ux2-br-search'))}" value="${escapeAttr(f.q || '')}">
      <select id="brFx" aria-label="${escapeAttr(TX('ui.ux2-fx-label'))}">${opt('', f.fx, '✨ ' + TX('ui.ux2-fx-all'))}${BRAMBLE_FX.filter(x=> c.fx[x.key] || f.fx === x.key).map(x=> opt(x.key, f.fx, `${x.icon} ${x.label()} (${c.fx[x.key] || 0})`)).join('')}</select>
      <select id="brOwn" aria-label="${escapeAttr(TX('ui.ux2-own-label'))}">${opt('', f.own, TX('ui.ux2-own-any'))}${opt('owned', f.own, '✓ ' + TX('ui.ux2-own-yes'))}${opt('not', f.own, TX('ui.ux2-own-no'))}</select>
      <select id="brSort" aria-label="${escapeAttr(TX('ui.ux2-sort-label'))}">${opt('', f.sort, TX('ui.ux2-sort-game'))}${opt('hp-desc', f.sort, TX('ui.ux2-sort-hp-desc'))}${opt('hp-asc', f.sort, TX('ui.ux2-sort-hp-asc'))}${opt('name', f.sort, TX('ui.ux2-sort-name'))}</select>
    </div>
    <div class="ux-cx-kinds br2-from"><div class="ux-kind-chips" role="group" aria-label="${escapeAttr(TX('ui.ux2-br-from'))}">${[{key:'', icon:'🗂️', label:()=> TX('ui.ux-kind-all')}].concat(BRAMBLE_ORIGINS).map(o=>{ const n = o.key ? (c.origins[o.key] || 0) : all.length, on = (f.origin || '') === o.key;
      return `<button type="button" class="chip ux-kind ${on ? 'on' : ''} ${n ? '' : 'is-empty'}" data-brorigin="${o.key}" aria-pressed="${on}" aria-label="${escapeAttr(o.label())}" title="${escapeAttr(o.label())}">${o.icon} <span class="br2-lbl">${escapeHtml(o.label())}</span> <b class="ux-kind-n">${n}</b></button>`; }).join('')}</div></div>
    <p class="ux2-br-count" id="brCount" aria-live="polite"></p>
    <div class="char-picker bramble-codex-grid" id="brGrid"></div>
  </div>`;
}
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
function deckSizeBadgeHTML(counts){
  const total = deckTotal(counts);
  const ok = total===DECK_SIZE;
  const countHTML = `<b style="color:${ok?'var(--health)':'var(--ink)'}">${escapeHtml(_t('{n}/{max} cards', {n:total, max:DECK_SIZE}))}</b>`;
  const diff = total - DECK_SIZE;
  const warnPillHTML = ok ? ` <span class="deck-size-ok-pill">✓ ${_t('ready to play')}</span>`
    : ` <span class="deck-size-warn-pill">${diff > 0 ? _t('{n} over · take {n} out to play', {n:diff}) : _t('{n} more to play', {n:-diff})}</span>`;
  let rankPill = ''; if(counts === myDeckCounts){ try{ const o = BramblewoodBudget.deckRankOver(counts, getCardDefs(), deckLeaderIds())[0];
    if(o) rankPill = ` <span class="deck-size-warn-pill">${escapeHtml(TX('ui.dr-over-pill', {rank: _t(deckRankLabel(o.rank)), n: o.n, cap: o.cap}))}</span>`; }catch(e){} }
  let copyPill = ''; if(counts === myDeckCounts){ try{ const p = deckCopyProblem(counts); if(p) copyPill = ` <span class="deck-size-warn-pill">${escapeHtml(deckCopyProblemText(p))}</span>`; }catch(e){} }
  return `${countHTML}${warnPillHTML}${rankPill}${copyPill}`;
}
function genDeckId(){ return genUUID(); }
function deckIsLegal(d){ return !!d && deckTotal(d.counts||{}) === DECK_SIZE; }
function deckSlotMapGate(step){ if(!step || !step.map || adminModeEnabled) return null; const m = mainConquestMaps().find(x=> mapNumberOf(x.id) === step.map); return m && conquestMapCleared(m.id) ? null : step.map; }
function heroLevelFromXp(xp){ let L = 1, left = xp; while(L < HERO_MAX_LEVEL && left >= heroXpToNext(L)){ left -= heroXpToNext(L); L++; } return {level:L, into:left, need: L < HERO_MAX_LEVEL ? heroXpToNext(L) : 0}; }
function heroSkillDef(key){ return [...PASSIVE_DEFS, ...ACTIVE_PRESETS].find(p=> p.key===key); }
function statKeyFor(side, defId){ return side + '|' + defId; }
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
function mapParRating(mapNo){ return 12 * Math.pow((400/1.4)/12, (Math.max(1, mapNo) - 1) / 19); }
function clearDungeonRun(){ try{ localStorage.removeItem(DUNGEON_RUN_KEY); }catch(e){} }
function cancelLiveRankedQueue(){
  liveQueueing = false; pollLiveQueue.fails = 0;
  if(liveQueuePollTimer){ clearTimeout(liveQueuePollTimer); liveQueuePollTimer = null; }
  if(sbClient) sbClient.rpc('cancel_ranked_queue', {}).then(()=>{}, ()=>{});
  renderArenaSubTabIfOpen();
}
function liveDeckErrors(deck, leader){ return Ghosts ? Ghosts.validateDeck(getCardDefs(), liveKnownDeck(deck), leader ? [leader] : [], true) : []; }
function netClean(v, depth, seen){
  seen = seen || {n: 0}; depth = depth || 0;
  if(depth > 24 || ++seen.n > 100000) return null;
  if(typeof v === 'string') return v.replace(/[<>"`&]/g, '');
  if(!v || typeof v !== 'object') return (typeof v === 'number' || typeof v === 'boolean') ? v : null;
  if(Array.isArray(v)) return v.map(x=> netClean(x, depth + 1, seen));
  const out = {};
  Object.keys(v).forEach(k=>{ if(k === '__proto__' || k === 'constructor' || k === 'prototype') return; out[k.replace(/[<>"`&]/g, '')] = netClean(v[k], depth + 1, seen); });
  return out;
}
function asyncRunSummaryHTML(){
  if(!Ghosts) return '';
  const run = loadAsyncRun();
  const stage = run ? run.wins : 0;
  const pool = asyncStagePool(stage);
  return `<span class="async-run-line">${run ? `Run: <b>${run.wins}W–${run.losses}L</b> · Stage ${stage+1}/${Ghosts.ASYNC.MAX_WINS}` : `New run · up to ${Ghosts.ASYNC.MAX_WINS} wins, ${Ghosts.ASYNC.MAX_LOSSES} losses ends it`} · ${pool.active} decks at this stage</span>`;
}
function expeditionSaveChanged(k){ try{ const f = typeof SYNC3_RELOAD !== 'undefined' && SYNC3_RELOAD[k]; if(f) f(); }catch(e){}   try{ if(typeof BramblewoodRogue !== 'undefined' && k === BramblewoodRogue.KEY && typeof expeditionOnSaveChanged === 'function') expeditionOnSaveChanged(); }catch(e){} }
function storyBeforeFight(){ try{ if(window.StoryUI && StoryUI.dismiss) StoryUI.dismiss('fight'); storyClearDock(); }catch(e){} }
function playDialogue(id, opts){
  opts = opts || {};
  const script = dialogueScript(id); if(!script) return Promise.resolve(null);
  if(opts.once && loadDialogueFlags()['seen:'+id]) return Promise.resolve(null);
  if(opts.expand) expandDialogueDock();
  if(dialoguesPending.has(id)) return Promise.resolve(null);
  if(!opts.force && dialogueLastPlayed[id] && Date.now() - dialogueLastPlayed[id] < DIALOGUE_REPEAT_MS) return Promise.resolve(null);
  dialoguesPending.add(id);
  const tip = /^ex-tut:/.test(id); let at = '', gone = false; if(tip) queueMicrotask(()=>{ at = dlgTipKey(); });
  const run0 = async ()=>{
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
      if(epoch0 !== dialogueEpoch) break;
      dock.appendChild(b);
      while(dock.children.length > dialogueMaxLines()) dock.firstElementChild.remove();
      const st = window.StoryUI ? StoryUI.line(b, line, {id, sp, script}) : null;
      if(!st && hasGsap()) gsap.from(b, {x: -40, opacity: 0, duration: .35, ease: 'power3.out'});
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
  const run = async ()=>{ try{ return await run0(); } finally { dialoguesPending.delete(id); try{ if(window.StoryUI) StoryUI.end(id); }catch(e){} if(tip){ dlgTipPlace(false); const h = document.getElementById('playSubBody'); if(gone && h && currentTab === 'play' && playSubTab === 'expedition' && !matchState) renderExpeditionSubTab(h);   } } };
  const p = dialogueQueue.then(run, run);
  dialogueQueue = p.catch(()=>{});
  return p;
}
function bossBanterId(){ const base = dialogueScript('boss_banter'); if(!base) return null; if(factionVoice() !== 'aurelia') return 'boss_banter';
  const swap = {shieldback:'aurelia', swiftpaw:'vesper'}; DIALOGUES['boss_banter@birds'] = Object.assign({}, base, {lines: base.lines.map(l=> Object.assign({}, l, {who: swap[l.who] || l.who}))}); return 'boss_banter@birds'; }
async function s1lWhenFree(map, hold){ for(let i = 0; i < 75; i++){ if(currentTab !== 'play' || playSubTab !== 'conquest' || conquestSelectedMap !== map.id) return false; if(hold && hold()) i--; else if(!s1lBusy()) return true; await sleep(400); } return false; }
function storyResultsHTML(m){
  try{ if(!m || !m.over || !m.conquestNode || m.conquestNode.mapId !== 'mf' || m.conquestNode.nodeId !== '1-5' || (m.winner !== 1 && m.winner !== 2)) return '';
    if(m._s1lRes == null){ const fk = m.winner === 1 ? 'win' : 'loss'; m._s1lRes = '';
      if(!s1lSeen('res:' + fk)){ setDialogueFlag('s1l:res:' + fk, true);
        m._s1lRes = (m.winner === 1 ? ['bw', 'bh'] : ['bl']).map(k=>{ const sp = speakerFor(k === 'bh' ? 'hedgehog' : 'thistle-baron'); return `<div class="s1l-chip">${speakerPortraitHTML(sp)}<div><b>${escapeHtml(sp.name)}</b><span>${escapeHtml(s1lTx(k))}</span></div></div>`; }).join(''); } }
    return m._s1lRes ? `<div class="s1l-res" role="note">${m._s1lRes}</div>` : ''; }catch(e){ return ''; }
}
function storyTwoHold(){ try{ return packRevealBusy() || !!(pl1XpPending && Date.now() - pl1XpPending.at < 15000) || dopaQ.length > 0 || !!(window.FX && FX.V && FX.V.dopaState && FX.V.dopaState().open)   || !!document.querySelector('.pl1-xp-float, .fxf-lvlh, #deckSwapOverlay')  ; }catch(e){ return false; } }
function fadeNewBang(el){
  if(!el) return; el.classList.remove('is-new');
  el.querySelectorAll('.map-spot-new').forEach(b=>{ b.classList.add('is-fading'); setTimeout(()=> b.remove(), 450); });
}
function mapCampfireHTML(){
  return `<span class="map-campfire" style="left:11%; top:16%;" aria-hidden="true"><i class="mcf-glow"></i><b class="mcf-fire">🔥</b><span class="mcf-logs"></span>${Array.from({length:7}, (_, k)=> `<i class="mcf-spark" style="--sx:${(k*13)%22 - 11}px; animation-delay:${(k*0.37).toFixed(2)}s; animation-duration:${(1.6 + (k%3)*0.45).toFixed(2)}s"></i>`).join('')}</span>`;
}
function subMapIsDark(map){ if(!map) return false; if(isCaveSubMap(map) || map.dark || DARK_MAPS.has(map.id)) return true; try{ if(isCaveMap(map)) return true; }catch(e){}
  try{ return map.nodes.some(n=> n.kind !== 'tutorial' && (n.rules || {}).dark); }catch(e){ return false; } }
function wanderingMerchantShopHTML(){
  const w = wanderingMerchantToday(); if(!w) return '';
  const st = wandererState();
  if(!st.found) return `<div class="wander-card is-unknown" id="wanderCard"><span class="wc-ico" aria-hidden="true">🧭</span><div class="wc-body"><b>A wandering merchant is out on the map today.</b></div></div>`;
  const p = wandererDealPack();
  const left = `<span class="wc-timer" data-wander-timer>leaves in ${fmtCountdown(msToLocalMidnight())}</span>`;
  if(!p) return `<div class="wander-card" id="wanderCard"><span class="wc-ico" aria-hidden="true">${w.icon}</span><div class="wc-body"><b>${escapeHtml(w.name)}</b><span>At ${escapeHtml(w.mapName)}, ${left}.</span></div></div>`;
  const c = wandererDealCost(p), price = [c.gold ? `${mapleLeafIconHTML()}${c.gold}` : '', c.gems ? `🍂${c.gems}` : ''].filter(Boolean).join(' ');
  const was = packCostHTML(p);
  const btn = st.bought ? `<button type="button" class="btn" disabled>Bought today</button>`
    : `<button type="button" class="btn primary" data-wander-buy="${p.id}" ${packsOpen() && !canAffordPacks(Object.assign({}, p, {cost:c}), 1) ? 'disabled' : ''}>Buy ${escapeHtml(p.name)}</button>`;
  return `<div class="wander-card" id="wanderCard"><span class="wc-ico" aria-hidden="true">${w.icon}</span>
    <div class="wc-body"><b>${escapeHtml(w.name)}</b><span>At ${escapeHtml(w.mapName)}, ${left}.</span>
      <span class="wc-deal">${p.icon} ${escapeHtml(p.name)} <s>${was}</s> <b>${price}</b> <em>25% off, once today</em></span>
      ${wandererMysteryPack() ? `<span class="wc-deal">${wandererMysteryLineHTML()}</span>` : ''}</div>${btn}</div>`;
}
function visitOldWell(el){
  if(!mapTapGate(el, 2600)) return;
  if(fix3MapZeroQuiet('m1')){ fix3QuietTip(el, '🪣', TX('ui.fix3-old-well'), 'seen:well_m1'); return; }
  pzCall('wayWell', el);
}
function cpuAiPillHTML(level){ const k = level == null ? 'smart' : cpuAiKeyOf(level); return `<div class="vs-ai-pill is-${k}" title="How the CPU plays this fight">🧠 ${CPU_AI_LABEL[k]} CPU</div>`; }
function nodeCastleLevel(node){ if(node && node.castleLevel != null && node.castleLevel !== '') return Math.max(0, Math.min(20, Number(node.castleLevel)||0)); if(baseBrambleHp(node) != null) return 0;   return KIND_CASTLE_LEVEL[baseKind((node && node.kind) || 'skirmish')] || 0; }
function sideMapAhead(m){ if(!m || !m.sub || m.tower) return 0; const a = Number(m.aheadMaps); return Math.max(1, Number.isFinite(a) && m.aheadMaps != null ? Math.round(a) : SIDE_MAP_AHEAD); }
function shieldOverrideOf(node){
  const o = node && node.shieldOverride; if(o == null || o === '') return null;
  const raw = Array.isArray(o) ? o : [o], out = [];
  for(const v of raw.slice(0, ARMOUR_LAYER_MAX)){ const n = Math.max(0, Math.round(Number(v)||0)); if(!(n > 0)) break; out.push(n); }
  return out;
}
function openBrambleEditor(mapId, nodeKey, host){
  if(!adminModeEnabled) return null;
  const found = findConquestNode(mapId, nodeKey); if(!found || !host) return null; const node = found.node;
  document.querySelectorAll('.cnp-bramble-ed').forEach(x=> x.remove());
  const sc = skirmishCastle(node), cid = nodeCastleId(node) || '', ids = Object.keys(CHARACTER_DEFS).filter(id=> CHARACTER_DEFS[id]);
  const ed = document.createElement('div'); ed.className = 'cnp-bramble-ed'; ed.setAttribute('role', 'group'); ed.setAttribute('aria-label', 'Edit bramble');
  ed.innerHTML = `<label class="cbe-row"><span>Health ❤️</span><input type="number" min="1" max="999" step="1" id="cbeHp" value="${sc.hp}" inputmode="numeric"></label>
    <label class="cbe-row"><span>Bramble</span><select id="cbeChar"><option value="" ${cid ? '' : 'selected'}>Plain bramble (no effect)</option>${ids.filter(id=> id !== 'castle').map(id=> `<option value="${escapeAttr(id)}" ${id === cid ? 'selected' : ''}>${escapeHtml(CHARACTER_DEFS[id].icon || '')} ${escapeHtml(CHARACTER_DEFS[id].name)}</option>`).join('')}</select></label>
    <p class="cbe-fx" id="cbeFx" aria-live="polite"></p>
    <div class="cbe-btns"><button type="button" class="btn small primary" id="cbeSave">Save</button><button type="button" class="btn small ghost" id="cbeReset" title="Drop the edited Health and bramble: the rule gives them again">Back to the rule</button><button type="button" class="btn small ghost" id="cbeCancel">Cancel</button></div>`;
  host.insertAdjacentElement('afterend', ed);
  const fx = ed.querySelector('#cbeFx'), pick = ed.querySelector('#cbeChar');
  const showFx = ()=>{ const ch = pick.value ? CHARACTER_DEFS[pick.value] : null; fx.textContent = ch ? (brambleEffectText(ch) || 'No effect.') : 'No effect.'; };
  pick.addEventListener('change', showFx); showFx();
  const done = ()=>{ ed.remove(); if(currentTab === 'play' && !matchState) renderPlay(); };
  ed.querySelector('#cbeCancel').onclick = ()=> ed.remove();
  ed.querySelector('#cbeSave').onclick = ()=>{
    const hp = Math.round(Number(ed.querySelector('#cbeHp').value));
    if(!(hp >= 1)){ showToast('Health has to be 1 or more.', 'warn'); return; }
    saveNodeField(mapId, nodeKey, 'brambleHealth', hp);
    saveNodeField(mapId, nodeKey, 'characterId', pick.value || null);
    showToast(`🛠️ ${node.name}: bramble ${hp} HP${pick.value ? ' · ' + CHARACTER_DEFS[pick.value].name : ''} saved.`, 'ok'); done();
  };
  ed.querySelector('#cbeReset').onclick = ()=>{ saveNodeField(mapId, nodeKey, 'brambleHealth', null); saveNodeField(mapId, nodeKey, 'characterId', null); showToast('↺ Bramble back to the rule.', 'ok'); done(); };
  setTimeout(()=>{ const i = ed.querySelector('#cbeHp'); if(i){ i.focus(); i.select(); } }, 30);
  return ed;
}
function expectedPlayerDeck(mapId, nodeKey){
  const defs = getCardDefs(), owned = new Set();
  Object.keys(defs).forEach(id=>{ const d = defs[id]; if(!d.token && !d.test && !d.hero && !d.hallOfFame && id!=='wandering-traveller' && cardSourceOf(d).kind==='base') owned.add(id); });
  const map = CONQUEST_MAPS.find(m=> m.id===mapId); if(!map) return {};
  const mains = mainConquestMaps(), stopMap = map.sub ? CONQUEST_MAPS.find(m=> m.id===map.parent) : map;
  const earlier = [];
  for(const m of mains){ if(m===stopMap) break; m.nodes.forEach(n=> earlier.push([m.id, n.key])); }
  if(map.sub && stopMap){ const ix = stopMap.nodes.findIndex(n=> n.key===map.entry.after); stopMap.nodes.slice(0, ix+1).forEach(n=> earlier.push([stopMap.id, n.key])); }
  const ix = map.nodes.findIndex(n=> n.key===nodeKey); map.nodes.slice(0, Math.max(0, ix)).forEach(n=> earlier.push([map.id, n.key]));
  earlier.forEach(([m, k])=> nodeRewardCardIds(m, k).forEach(id=> owned.add(id)));
  const ids = [...owned].sort((a,b)=> skirmishCardScore(defs[b]) - skirmishCardScore(defs[a]) || (a<b?-1:1));
  const deck = {}; let n = 0;
  for(const id of ids){ const k = Math.min(4, maxCopiesForRarity(defs[id].rarity), DECK_SIZE - n); if(k<=0) break; if(typeof deckRankBlockFor === 'function' && deckRankBlockFor(deck, id, defs, [])) continue;   deck[id] = k; n += k; }
  return deck;
}
function roadCurveFights(map){ return (map.nodes || []).filter(n=> n.deck && Object.keys(n.deck).length && n.kind !== 'tutorial' && !/raidboss|megaraid/.test(n.kind || '')); }
function fightSerial(){ try{ return Number(localStorage.getItem(FIGHT_SERIAL_KEY)) || 0; }catch(e){ return 0; } }
function fieldRowsSeen(){ try{ return JSON.parse(localStorage.getItem(FIELD_ROWS_KEY) || '{}') || {}; }catch(e){ return {}; } }
function volcanoChanceWord(r, key){ const o = volcanoOddsOf(r, 2); if(!o) return ''; return volcanoBand(o[key]) + (r.volcano === 'even' && r[key + 'Chance'] == null ? ', and rising' : ''); }
function matchFieldUnrevealed(m){ return !!(m && m.conquestNode && fieldUnrevealedMap(m.conquestNode.mapId)); }
function res3FieldNewStore(){ try{ const o = JSON.parse(localStorage.getItem(RES3_FIELD_NEW_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; }catch(e){ return {}; } }
function forgeGainShift(mapNo){ const pL = referencePlayerLevel(mapNo); return pL > 0 ? Math.max(0, gainOfLevel(pL) - legacyGainOfLevel(pL)) : 0; }
function levelMix(level){
  const L = Math.max(0, Number(level) || 0);
  if(Math.abs(L - Math.round(L)) < 1e-6) return {lo: Math.round(L), hi: Math.round(L), frac: 0};
  let lo = 0, hi = 11; for(const s of LEVEL_STAT_STEPS){ if(s <= L) lo = s; if(s > L){ hi = s; break; } }
  return {lo, hi, frac: (L - lo) / Math.max(1e-9, hi - lo)};
}
function edCodexCreateBtn(body){
  const deck = document.getElementById('codexToDeckBtn');
  if(!body || !adminModeEnabled || !deck || document.getElementById('edCodexCreateCard')) return;
  const tip = escapeAttr(TX('ui.ed-create-card-tip')), lbl = TX('ui.ed-create-card');
  deck.insertAdjacentHTML('beforebegin', `<button type="button" class="btn primary small ed-cx-create" id="edCodexCreateCard" title="${tip}" aria-label="${escapeAttr(lbl)}">🆕<span class="ed-cx-lbl"> ${escapeHtml(lbl)}</span></button>`);
  document.getElementById('edCodexCreateCard').addEventListener('click', ()=>{ cardEditorHooks = {closed: ()=>{ try{ if(currentTab === 'codex') renderCodexGrid(true); }catch(e){} }}; openCardEditor(null); });
}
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
async function publishMapPools(top){
  persistMapPools();
  const e = mapPoolEdits[top], row = e ? {data: {kind: 'map-pools', mapId: top, pool: e.pool}, deleted: false, deleted_snapshot: null} : {data: null, deleted: true, deleted_snapshot: null};
  const ok = await cloudWriteCardOverride(`__cfg:map-pools:${top}`, row);
  mpStatus = {ok, at: Date.now()}; mpChanged('status');
  return ok;
}
function applyCloudMapPools(top, r){
  const localAt = (mapPoolEdits[top] && mapPoolEdits[top].localAt) || 0, cloudAt = Date.parse(r.updated_at || '') || 0;
  if(localAt && localAt > cloudAt){ setTimeout(()=>{ if(cloudCardAdmin) publishMapPools(top); }, 4000); return; }
  if(r.deleted || !r.data || !r.data.pool) delete mapPoolEdits[top]; else mapPoolEdits[top] = {pool: mpClean(r.data.pool), localAt: 0};
  persistMapPools(); mpChanged();
}
function xpToNext(level){ const L = Math.max(1, level|0); return Math.round(200 + 50*(L-1) + 20*(Math.pow(1.12, L-1) - 1)); }
function pl1XpOnMap(m){ return !!m && !ARENA_FIGHT_MODES.has(m.mode); }
function res3InstallRankFlight(){ try{ if(window.FX && window.FX.E && window.FX.E.nodeRankEmblem !== res3RankEmblemFlight) window.FX.E.nodeRankEmblem = res3RankEmblemFlight; }catch(e){} }
function pl2StackAttrs(label){ return ' tabindex=0 role=group aria-label="' + escapeAttr(label) + '"'; }
function dopaFxLevel(){ const f = fxLevel(); return f === 'none' ? 'none' : reducedMotion() ? 'reduced' : f; }
function dopaRankNote(a, b, big){
  const level = dopaFxLevel(), labels = {title: TX('ui.dopa1-rank-up'), tierUp: TX('ui.dopa1-new-tier'), skip: TX('results.tap-to-skip')};
  if(level === 'none'){ showToast(labels.title + ' ' + b.label, 'ok'); return; }
  dopaQueue('rank', ()=> FX.V.rankUp({from: a, to: b, big: !!big, level, labels}));
}
function dopa2ForgeCount(bd, ad){
  if(!bd || !ad || !dopa2On('statCount')) return;
  const card = document.querySelector('#anvilStage .forge-preview-wrap .card-tile'), level = dopaFxLevel();
  const stats = [['atk', atkGlyphOf(ad), 'attack'], ['hp', '❤', 'health']].map(([k, icon, f])=> ({k, icon, from: Number(bd[f]) || 0, to: Number(ad[f]) || 0})).filter(s=> s.to > s.from);
  if(card && stats.length) dopaQueue('claim', ()=> FX.V.statCount(card, stats, {level}));
}
function levelBadgeHTML(L){ const own = !L;
  L = L || playerLevelInfo(); if(own) ui25LastBadge = L;
  return `<div class="player-level" id="playerLevelBadge" title="${L.into} / ${L.need} XP to level ${L.level+1}">
    <span class="pl-num">⭐ Level ${L.level}</span><span class="pl-bar"><span style="width:${Math.round(L.into/L.need*100)}%"></span></span><span class="pl-xp">${L.into}/${L.need} XP</span></div>`;
}
function loadLifetimeStats(){ try{ return JSON.parse(localStorage.getItem(STATS_KEY)||'{}') || {}; }catch(e){ return {}; } }
function questBoardEntrance(board){
  if(!board || reducedMotion() || typeof gsap === 'undefined') return;
  try{ SoundKit.pageTurn(); setTimeout(()=>{ try{ SoundKit.woodKnock(); }catch(e){} }, 300); }catch(e){}
  gsap.fromTo(board, {y: innerHeight*0.6, rotation:-4, scale:.92, opacity:0}, {y:0, rotation:0, scale:1, opacity:1, duration:.55, ease:'back.out(1.4)', clearProps:'transform,opacity'});
  const r = board.getBoundingClientRect();
  for(let i = 0; i < 12; i++){
    const p = document.createElement('div'); p.className = 'qb-paper'; p.setAttribute('aria-hidden', 'true'); document.body.appendChild(p);
    const x0 = r.left + r.width*(0.15 + Math.random()*0.7), y0 = r.top + r.height*(0.25 + Math.random()*0.5);
    const ang = Math.random()*Math.PI*2, dist = 160 + Math.random()*260;
    gsap.set(p, {x:x0, y:y0 + 120, rotation:Math.random()*60 - 30, opacity:0, scale:.6 + Math.random()*.5});
    gsap.timeline({delay:.25 + Math.random()*.25, onComplete:()=> p.remove()})
      .to(p, {opacity:1, duration:.08})
      .to(p, {x:x0 + Math.cos(ang)*dist, y:y0 + Math.sin(ang)*dist*0.6 - 80, rotation:`+=${Math.random()*540 - 270}`, duration:1.1 + Math.random()*.5, ease:'power2.out'}, 0)
      .to(p, {y:`+=${120 + Math.random()*120}`, opacity:0, duration:.7, ease:'power1.in'}, '-=.35');
  }
}
function renderAutobattleSubTab(body){
  if(!AutoB){ body.innerHTML = '<div class="panel">Autobattler unavailable.</div>'; return; }
  const run = loadAbRun();
  const defs = getCardDefs();
  if(!run){
    body.innerHTML = `<div class="panel ab-panel ab-intro">
      <h2>🧩 Autobattler</h2>
      <p class="panel-sub">Build a deck from nothing and watch it fight other players' runs. You make the choices; the fights play themselves.</p>
      <ol class="ab-loop" aria-label="How a run works">
        <li><span class="abl-ico">🏰</span><b>Draft</b><span>a bramble, two leaders, then cards</span></li>
        <li><span class="abl-ico">⚔️</span><b>Fight</b><span>another player's run with as many wins</span></li>
        <li><span class="abl-ico">✨</span><b>Boon</b><span>copy a card, +1/+1, or a new passive</span></li>
        <li><span class="abl-ico">🏆</span><b>${AutoB.AB.WIN_GOAL} wins</b><span>cash out, or go Endless</span></li>
      </ol>
      <button class="btn primary big ab-start-hero" id="abStartBtn">🧩 Start a run</button>
      <details class="ab-rules-more"><summary>Full rules</summary>
      <ul class="ab-rules">
        <li>❤️ <b>${AutoB.AB.START_HP} health.</b> A loss in your first ${AutoB.AB.EARLY_FIGHTS} fights costs ${AutoB.AB.EARLY_LOSS}; after that a loss costs ${AutoB.AB.LATE_LOSS}.</li>
        <li>🏆 <b>Reach ${AutoB.AB.WIN_GOAL} wins.</b> Then cash out, or keep going in Endless (stops at fight ${AutoB.AB.HARD_STOP}).</li>
        <li>👑 <b>Two leaders:</b> your leader starts every fight on the board; your sub-leader joins on round ${AutoB.AB.SUB_LEADER_ROUND} and can be swapped between fights.</li>
        <li>✨ <b>After every fight</b> pick a boon: duplicate a card, +1/+1 a card, or give a card a passive.</li>
        <li>👻 <b>Opponents</b> are other players' runs with the same number of wins.</li>
      </ul></details>
    </div>`;
    document.getElementById('abStartBtn').onclick = ()=>{ saveAbRun(AutoB.newRun((Math.random()*2**32)>>>0, Date.now())); renderAutobattleSubTab(body); };
    return;
  }
  const rerender = ()=> renderAutobattleSubTab(body);
  if(run.phase==='draft'){
    const off = AutoB.draftOffers(defs, CHARACTER_DEFS, run);
    const titles = {castle:'Pick your bramble', leader:'Pick your leader — starts every fight on the board', subLeader:`Pick your sub-leader — joins on round ${AutoB.AB.SUB_LEADER_ROUND}`, card:'Pick a card'};
    const pickNo = off.kind==='card' ? ` (${run.step-2} of ${AutoB.AB.PICKS})` : '';
    body.innerHTML = `<div class="panel ab-panel">
      <div class="ab-draft-head"><h2>Draft · ${titles[off.kind]}${pickNo}</h2><span class="ab-step">Step ${run.step+1} / ${AutoB.DRAFT_STEPS}</span></div>
      <div class="ab-offers">${off.options.map(id=> `<button type="button" class="ab-offer" data-pick="${escapeAttr(id)}">${off.kind==='castle' ? castleTileHTML(CHARACTER_DEFS[id]) : cardTileHTML(defs[id], {inPlay:true, size:'full'  })}</button>`).join('')}</div>
      ${abDeckSummaryHTML(run)}
    </div>`;
    body.querySelectorAll('[data-pick]').forEach(b=> b.onclick = ()=>{ AutoB.applyDraftPick(run, b.dataset.pick); saveAbRun(run); rerender(); });
    return;
  }
  if(run.phase==='result' && abLastFight){ renderAbResult(body, run); return; }
  if(run.phase==='result') run.phase = abNextPhaseAfterResult(run);
  if(run.phase==='boon'){
    run.pendingBoons = run.pendingBoons || AutoB.boonOffers(defs, run); saveAbRun(run);
    body.innerHTML = `<div class="panel ab-panel">${abStatusBarHTML(run)}
      <h2>✨ Pick a boon</h2>
      <div class="ab-offers">${run.pendingBoons.map((bn,i)=>{ const d = abDisplayDef(run, bn.card);
        return `<button type="button" class="ab-offer ab-boon" data-boon="${i}"><div class="ab-boon-label">${bn.type==='dup'?'📑':bn.type==='buff'?'💪':'🔮'} ${escapeHtml(bn.label)}</div>${d?cardTileHTML(d, {inPlay:true, size:'full'}):''}</button>`; }).join('')}</div>
      ${abDeckSummaryHTML(run)}</div>`;
    body.querySelectorAll('[data-boon]').forEach(b=> b.onclick = ()=>{ AutoB.applyBoon(run, run.pendingBoons[+b.dataset.boon], defs); run.phase = 'prep'; saveAbRun(run); rerender(); });
    return;
  }
  if(run.phase==='goal'){
    body.innerHTML = `<div class="panel ab-panel ab-center">${abStatusBarHTML(run)}
      <div class="ab-big">🏆</div><h2>${AutoB.AB.WIN_GOAL} wins!</h2>
      <p class="panel-sub">Cash out now, or keep going in Endless — every extra win adds to your rewards, but you can still lose your run. Endless stops at fight ${AutoB.AB.HARD_STOP}.</p>
      <div class="ab-actions"><button class="btn primary big" id="abEndlessBtn">♾️ Go Endless</button><button class="btn big" id="abCashBtn">💰 Cash out</button></div></div>`;
    document.getElementById('abEndlessBtn').onclick = ()=>{ AutoB.goEndless(run); saveAbRun(run); rerender(); };
    document.getElementById('abCashBtn').onclick = ()=>{ AutoB.cashOut(run); saveAbRun(run); rerender(); };
    return;
  }
  if(run.phase==='over'){
    if(!run.rewarded){ const rw = econPayAll('autobattle', AutoB.runRewards(run)); Object.entries(rw).forEach(([k,v])=>{ if(v>0) grantCurrency(k, v); }); run.rewarded = rw; saveAbRun(run); }
    const rw = run.rewarded;
    const why = {'out-of-health':'Out of health', 'hard-stop':`Fight ${AutoB.AB.HARD_STOP} — the run is complete`, 'cashed-out':'Cashed out'}[run.overReason] || 'Run over';
    body.innerHTML = `<div class="panel ab-panel ab-center">
      <div class="ab-big">${run.wins>=AutoB.AB.WIN_GOAL?'🏅':'🧩'}</div><h2>${escapeHtml(why)}</h2>
      <p class="ab-final"><b>${run.wins}</b> wins · ${run.losses} losses · ${run.fights} fights</p>
      <div class="winloss-conquest-rewards">${rw.gold?`<span class="hud-pill forge-cur-gold">${mapleLeafIconHTML()} +${rw.gold} Maple Leaves</span>`:''}${rw.dust?`<span class="hud-pill forge-cur-dust">✨ +${rw.dust} Dust</span>`:''}${rw.metal?`<span class="hud-pill forge-cur-metal">${TX('ui.ore1-plus', {n: rw.metal})}</span>`:''}</div>
      <div class="ab-history">${run.history.map(h=> `<span class="ab-h ${h.won?'w':h.draw?'d':'l'}" title="Fight ${h.n} vs ${escapeAttr(h.opp)}">${h.won?'W':h.draw?'D':'L'}</span>`).join('')}</div>
      <div class="ab-actions"><button class="btn primary big" id="abNewRunBtn">Start a new run</button></div></div>`;
    document.getElementById('abNewRunBtn').onclick = ()=>{ saveAbRun(null); abLastFight = null; rerender(); };
    return;
  }
  const subOpts = AutoB.canSwapSubLeader(run) ? AutoB.subLeaderOffers(defs, run) : [];
  const L = abDisplayDef(run, run.leader), S = abDisplayDef(run, run.subLeader);
  body.innerHTML = `<div class="panel ab-panel">${abStatusBarHTML(run)}
    <div class="ab-prep">
      <div class="ab-commanders">
        <div class="ab-slot"><div class="ab-slot-l">Bramble <span class="ab-note">+${Math.round(AutoB.AB.CASTLE_GROWTH*100)}% health per fight</span></div>${castleTileHTML(Object.assign({}, CHARACTER_DEFS[run.castle]||{name:'Bramble',health:30}, {health: AutoB.castleHealthFor((CHARACTER_DEFS[run.castle]||{health:30}).health, run.fights)}))}</div>
        <div class="ab-slot"><div class="ab-slot-l">👑 Leader</div>${L?cardTileHTML(L, {inPlay:true, size:'full'}):''}</div>
        <div class="ab-slot"><div class="ab-slot-l">🥈 Sub-leader <span class="ab-note">joins round ${AutoB.AB.SUB_LEADER_ROUND}</span></div>${S?cardTileHTML(S, {inPlay:true, size:'full'}):''}
          ${subOpts.length ? `<div class="ab-swap"><div class="ab-note">Swap for:</div>${subOpts.map(id=> `<button type="button" class="btn small" data-swap="${escapeAttr(id)}" title="${escapeAttr(defs[id].name+' — '+defs[id].attack+'/'+defs[id].health)}">${defs[id].icon} ${escapeHtml(defs[id].name)}</button>`).join('')}</div>` : `<div class="ab-note">Swapped this round</div>`}</div>
      </div>
      <div class="ab-fight-box"><button class="btn primary big" id="abFightBtn">⚔️ Fight</button><div class="ab-note">vs a run with ${run.wins} win${run.wins===1?'':'s'}</div>
        <button type="button" class="btn small ghost" id="abAbandonBtn">Abandon run</button></div>
    </div>
    ${abDeckSummaryHTML(run)}</div>`;
  body.querySelectorAll('[data-swap]').forEach(b=> b.onclick = ()=>{ AutoB.swapSubLeader(run, b.dataset.swap); saveAbRun(run); rerender(); });
  document.getElementById('abAbandonBtn').onclick = async()=>{ if(await bwAsk(TX('dialog.abandon-this-run-you-keep-the'))){ AutoB.cashOut(run); run.overReason = 'cashed-out'; saveAbRun(run); rerender(); } };
  document.getElementById('abFightBtn').onclick = ()=> abFight(body, run);
  wireAbDeckMoves(body, run);
}
function fightReplaySteps(frames){
  const steps = [];
  for(let i=0;i<frames.length;i+=2){
    const play = frames[i], hit = frames[i+1]; if(!play) break;
    const prev = steps.length ? steps[steps.length-1].after : null;
    const seen = new Set(prev ? prev.sides.flat().map(c=> c.uid) : []);
    steps.push({round: play.round, kind:'play', layout: play, isNew: uid=> !seen.has(uid), hq: play.hq, after: play});
    if(hit){
      const hpNow = new Map(hit.sides.flat().map(c=> [c.uid, c.hp]));
      steps.push({round: play.round, kind:'hit', layout: play, hpOf: c=> hpNow.has(c.uid) ? hpNow.get(c.uid) : 0, dead: c=> !hpNow.has(c.uid), hq: hit.hq, hqBefore: play.hq, after: hit});
    }
  }
  return steps;
}
function mo1FillSlot(def){ const i = CONQUEST_MAPS.findIndex(m=> m.id === def.id); if(i < 0){ CONQUEST_MAPS.push(def); return; }
  delete def.sub; delete def.parent; delete def.entry; def.unlockAfter = CONQUEST_MAPS[i].unlockAfter; CONQUEST_MAPS[i] = def; }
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
function saveAmbushState(st){ try{ localStorage.setItem(AMBUSH_KEY, JSON.stringify(st)); }catch(e){} }
function ambushMap(){ try{ return mainConquestMaps()[AMBUSH_MAP_INDEX] || null; }catch(e){ return null; } }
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
function mfxPlacePatch(layer, el, G, px, py){
  const w = el._w * G.s, h = el._h * G.s, ox = (G.L.width - G.dw) / 2, oy = (G.L.height - G.dh) / 2, left = ox + px / 100 * G.dw - w / 2, top = oy + py / 100 * G.dh - h / 2, layers = layer._bgLayers || [];
  el.style.left = left.toFixed(1) + 'px'; el.style.top = top.toFixed(1) + 'px'; el.style.width = w.toFixed(1) + 'px'; el.style.height = h.toFixed(1) + 'px';
  el.style.backgroundImage = layers.join(', ');
  el.style.backgroundSize = layers.map(l=> /url\(/.test(l) ? `${G.dw.toFixed(1)}px ${G.dh.toFixed(1)}px` : `${G.L.width.toFixed(1)}px ${G.L.height.toFixed(1)}px`).join(', ');
  el.style.backgroundPosition = layers.map(l=> /url\(/.test(l) ? `${(ox - left).toFixed(1)}px ${(oy - top).toFixed(1)}px` : `${(-left).toFixed(1)}px ${(-top).toFixed(1)}px`).join(', ');
}
function mapArtPointToCanvas(layout, canvas, ix, iy, iw, ih){
  const L = layout.getBoundingClientRect(), C = canvas.getBoundingClientRect();
  const s = Math.max(L.width/iw, L.height/ih), dw = iw*s, dh = ih*s, ox = L.left + (L.width - dw)/2, oy = L.top + (L.height - dh)/2;
  const x = ox + (ix + 0.5)*s, y = oy + (iy + 0.5)*s;
  return {x: (x - C.left)/C.width*100, y: (y - C.top)/C.height*100};
}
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
function findProFight(key){
  key = String(key || '').replace(/-(?:B?PRO-\d+|REF)$/, '-SK');
  for(const id of Object.keys(proMapEntries())){ const ent = proMapEntries()[id], e = proEntriesOf(ent).find(x=> x.id === key);
    if(e){ const map = CONQUEST_MAPS.find(m=> m.id === id); if(map) return {map, node: proNodeOf(id, e, ent), entry: e}; } }
  return null;
}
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
function nodeRequiresAncestors(map, key, seen){ seen = seen || new Set(); const n = map.nodes.find(x=> x.key===key); (n && n.requires || []).forEach(k=>{ if(!seen.has(k)){ seen.add(k); nodeRequiresAncestors(map, k, seen); } }); return seen; }
async function toggleNodeLink(map, fromKey, toKey){
  const to = map.nodes.find(n=> n.key===toKey), from = map.nodes.find(n=> n.key===fromKey); if(!to || !from) return;
  if(to.kind==='tutorial'){ showToast(TX('toast.the-tutorial-marker-can-t-require'), 'warn'); return; }
  if(to.ambush || from.ambush) return;
  const reqs = (Array.isArray(to._designRequires) ? to._designRequires : (to.requires||[])).slice(), has = reqs.includes(fromKey);
  if(!has && nodeRequiresAncestors(map, fromKey).has(toKey)){ showToast(TX('toast.that-would-make-a-loop-already', {name: from.name, name2: to.name}), 'warn'); return; }
  const next = has ? reqs.filter(k=> k!==fromKey) : reqs.concat(fromKey);
  const e = nodePatchFor(map.id);
  if(isAddedNode(map.id, toKey)) e.added = e.added.map(n=> n.key===toKey ? Object.assign({}, n, {requires: next}) : n);
  else {
    const base = designedNodeBase(map.id, toKey);
    const pt = Object.assign({}, e.patches[toKey]||{});
    if(secretEntryOf(map.id, toKey)) SECRET_RUNTIME_FIELDS.forEach(k=>{ delete pt[k]; });
    stripRuntimeNodeFields(pt);
    if(JSON.stringify(next) === JSON.stringify(base.requires||[])) delete pt.requires; else pt.requires = next;
    if(Object.keys(pt).length) e.patches[toKey] = pt; else delete e.patches[toKey];
  }
  persistNodeEdits(); applyNodeEdits();
  const published = await publishNodeEdits(map.id);
  showToast(`🔗 ${from.icon||''} ${from.name} ${has ? TX('toast.no-longer-unlocks') : TX('toast.now-unlocks')} ${to.icon||''} ${to.name}${!has || next.length ? '' : (' ' + TX('toast.it-now-opens-with-the-map'))}${published ? ' · published' : ''}`, 'ok');
}
function tutMapOpenSlide(map, positions){
  try{
    if(map.nodes.some(n=> tutSideNodeHidden(map, n)) || localStorage.getItem(TUT_MAP_OPEN_KEY)) return;
    { const done = (loadConquestProgress().completed || []).map(String);
      if(['T-2', 'T-3', 'T-4'].some(k=> done.includes(conquestNodeId('mtut', k))) || done.some(id=>{ const n = mapNumberOf(id.split(':')[0]); return n != null && n >= 2; })){
        localStorage.setItem(TUT_MAP_OPEN_KEY, '1'); return; } }
    const cv = document.getElementById('conquestCanvas'); if(!cv) return;
    if(reducedMotion()){ localStorage.setItem(TUT_MAP_OPEN_KEY, '1'); return; }
    const from = tutPairCentred(map, positions);
    const pair = map.nodes.map((n, i)=> n.kind === 'tutorial' ? {el: cv.querySelector(`.map-node[data-lkey="${n.key}"]`), a: from[i], b: positions[i]} : null).filter(x=> x && x.el && x.a && x.b);
    if(!pair.length) return;
    const rest = [...cv.querySelectorAll('.map-node, .map-trail-svg')].filter(el=> !pair.some(x=> x.el === el));
    const restTo = rest.map(el=> getComputedStyle(el).opacity || '1');
    pair.forEach(x=>{ x.el.style.left = x.a.x + '%'; x.el.style.top = x.a.y + '%'; });
    rest.forEach(el=> el.style.opacity = '0');
    cv.classList.add('tut-opening');
    let tries = 0;
    const go = ()=>{
      if(!cv.isConnected) return;
      const lay = document.getElementById('conquestLayout');
      if((document.querySelector('.tut-reward') || tutorialRewardPopPending || (lay && lay.querySelector(':scope > .map-veil'))) && tries++ < 150){ setTimeout(go, 200); return; }
      try{ localStorage.setItem(TUT_MAP_OPEN_KEY, '1'); }catch(e){}
      pair.forEach(x=>{ const an = x.el.animate([{left: x.a.x + '%', top: x.a.y + '%'}, {left: x.b.x + '%', top: x.b.y + '%'}], {duration: 900, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'forwards'});
        an.onfinish = ()=>{ x.el.style.left = x.b.x + '%'; x.el.style.top = x.b.y + '%'; an.cancel(); }; });
      rest.forEach((el, i)=>{ const an = el.animate([{opacity: 0}, {opacity: restTo[i]}], {duration: 450, delay: 700 + i*120, easing: 'ease-out', fill: 'forwards'});
        an.onfinish = ()=>{ el.style.opacity = ''; an.cancel(); }; });
      setTimeout(()=> cv.classList.remove('tut-opening'), 800);
    };
    setTimeout(go, 400);
  }catch(e){}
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
function mapTravelMs(steps){
  let t = 250;
  for(let k = 1; k <= Math.max(1, steps); k++) t += 100 + 200*Math.pow(0.72, k - 1);
  return Math.round(Math.min(t, 2600));
}
function dungeonGoldLeavesPreview(mapId, node){
  if(!node || !node.floor) return null; const map = CONQUEST_MAPS.find(m=> m.id === mapId); if(!isDailyDungeonMap(map)) return null;
  const first = node.floor > dungeonBestFloor(mapId), n = dungeonGoldLeavesFor(mapId, node.floor, first), every = dungeonGoldLeavesFor(mapId, node.floor, false);
  if(!n) return null;
  return {n, label: first ? (every ? `${n} Gold Leaves: 10 for the first clear, and ${every} for every clear` : '10 Gold Leaves for the first clear') : `${n} Gold Leaves for every clear`};
}
function dungeonSweepLocked(btn){ try{ denyShake(btn); }catch(e){} try{ SoundKit.deny && SoundKit.deny(); }catch(e){} showToast(TX('ui.dungeon-sweep-locked'), 'warn'); }
function dungeonKeyRuleText(){ return TX('ui.dungeon-key-rule', {cap: dungeonKeyCap()}); }
function gdRoomCounts(){ const r = GD.s && GD.s.room; if(!r || !r.seats) return null; let humans = 0, cpu = 0; r.seats.forEach(x=>{ if(x){ if(x.cpu) cpu++; else humans++; } }); return {size: r.seats.length, humans, cpu}; }
function groupDungeonCardHTML(id){
  if(!CoopM) return '';
  id = CoopM.DUNGEONS[id] ? id : 'hollow';
  const dg = CoopM.DUNGEONS[id], signed = !!(sbClient && isSignedIn()), mine = !!GD.s && GD.typeId === id, inp = id === 'hollow' ? 'gdJoinCode' : 'gdJoinCode-' + id;
  const last = dg.floors[dg.floors.length - 1];
  const inv = (GD.invites || []).slice(0, 3).map(i=> `<p class="dg-sub gd-invite-line">✉️ ${escapeHtml(TX('ui.ar3-invited', {name: i.name || 'Player'}))} <button type="button" class="btn small primary" data-gd-open="join" data-code="${escapeAttr(i.code)}">${escapeHtml(TX('ui.ar3-join'))}</button></p>`).join('');
  return `<div class="dg-card dg-group dg1-card" data-gd-type="${escapeAttr(id)}">${dg.preview ? `<span class="dg-admin-tag">🛠️ ${escapeHtml(TX('ui.dungeon1-preview'))}</span>` : ''}<div class="dg-diamond map-theme-marena">${compassDiamondSVG('dg-group-' + id, false)}<span class="wd-ico">${dg.icon}</span></div>
    <div class="dg-body"><b class="dg-name">${escapeHtml(gdThemedName(dg.id))}</b><small class="res3-gd-where">${escapeHtml(TX(last.nameKey))}</small>
      <p class="dg-sub">${escapeHtml(TX(dg.blurbKey || 'ui.coop2-group-sub'))}</p>
      <p class="dg-sub gd-facts">${escapeHtml(TX('ui.coop2-group-facts', {floors: dg.floors.length, energy: gdCost()}))}</p><p class="dg-sub">${gdPayLineHTML()}</p>
      <p class="dg-sub gd-people-line">${(()=>{ const c = mine ? gdRoomCounts() : null; return c ? gdPeopleHTML(c) : gdPeopleHTML({fixed: true, size: dg.players}); })()}</p>${GD.s && !mine ? '' : inv}
      ${GD.s ? (mine ? `<div class="dg-acts"><button type="button" class="btn primary" data-gd-open="show">👥 ${escapeHtml(TX('ui.ar3-room-title', {code: GD.code}))}</button></div>` : '') : `<div class="dg-acts gd-acts">
        <button type="button" class="btn primary" data-gd-open="solo" data-gd-type="${escapeAttr(id)}">▶ ${escapeHtml(TX('ui.up1-play'))}</button>
        <button type="button" class="btn" data-gd-open="private" data-gd-type="${escapeAttr(id)}">🔒 ${escapeHtml(TX('ui.up1-private'))}</button>
        ${signed ? `<label class="gd-local-opt"><input type="checkbox" id="gdLocalOpt"> ${escapeHtml(TX('ui.ar3-local-opt'))}</label>` : ''}</div>`}</div></div>`;
}
function gdPrivateOpen(typeId, code, msg){
  gdPrivateClose(); GD.priv = {typeId: typeId || 'hollow', code: gdCodeClean(code)};
  const w = document.createElement('div'); w.className = 'gd-priv'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', TX('ui.up1-private-title'));
  w.innerHTML = `<div class="gd-priv-back" data-gd-priv-x></div><div class="panel gd-priv-box"><button type="button" class="pl2-coop-x" data-gd-priv-x aria-label="✕">✕</button>
    <h3>🔒 ${escapeHtml(TX('ui.up1-private-title'))}</h3><label for="gdPrivCode">${escapeHtml(TX('ui.ar3-code-label'))}</label>
    <div class="gd-priv-row"><input id="gdPrivCode" class="gd-code-in is-hidden" maxlength="7" autocomplete="off" spellcheck="false" placeholder="****-**" value="${escapeAttr(GD.priv.code)}" aria-describedby="gdPrivErr gdPrivHint"><button type="button" class="btn small" id="gdPrivEye" aria-pressed="false" aria-label="${escapeAttr(TX('ui.up1-show-code'))}" title="${escapeAttr(TX('ui.up1-show-code'))}">👁</button></div>
    <p class="gd-priv-hint" id="gdPrivHint">${escapeHtml(TX('ui.up1-code-hint'))}</p><p class="gd-priv-err" id="gdPrivErr" role="alert">${escapeHtml(msg || '')}</p>
    <div class="gd-priv-acts"><button type="button" class="btn primary" id="gdPrivHost" disabled>${escapeHtml(TX('ui.up1-host'))}</button><button type="button" class="btn" id="gdPrivJoin" disabled>${escapeHtml(TX('ui.ar3-join'))}</button></div></div>`;
  document.body.appendChild(w);
  const inp = w.querySelector('#gdPrivCode'), host = w.querySelector('#gdPrivHost'), join = w.querySelector('#gdPrivJoin'), eye = w.querySelector('#gdPrivEye'), err = w.querySelector('#gdPrivErr');
  const sync = ()=>{ const c = gdCodeClean(inp.value); if(inp.value !== c) inp.value = c; GD.priv.code = c; host.disabled = join.disabled = !gdCodeValid(c); if(!msg || inp.dataset.edited) err.textContent = ''; };
  inp.addEventListener('input', ()=>{ inp.dataset.edited = '1'; sync(); }); sync();
  const go = h=>{ const c = gdCodeClean(inp.value); if(!gdCodeValid(c)){ err.textContent = TX('ui.up1-code-bad'); return; } err.textContent = ''; GD.priv.code = c; if(h) gdCreate(false, GD.priv.typeId, c); else gdJoin(c); };
  host.addEventListener('click', ()=> go(true)); join.addEventListener('click', ()=> go(false));
  inp.addEventListener('keydown', e=>{ if(e.key === 'Enter' && !join.disabled){ e.preventDefault(); go(false); } });
  eye.addEventListener('click', ()=>{ const on = inp.classList.toggle('is-hidden') === false; eye.setAttribute('aria-pressed', String(on)); eye.textContent = on ? '🙈' : '👁'; const t = TX(on ? 'ui.up1-hide-code' : 'ui.up1-show-code'); eye.setAttribute('aria-label', t); eye.title = t; });
  w.addEventListener('click', e=>{ if(e.target.closest('[data-gd-priv-x]')){ GD.priv = null; gdPrivateClose(); } });
  setTimeout(()=>{ try{ inp.focus(); }catch(e){} }, 30);
}
function gdPendingUid(m, uid){ const S = GD.s; return !!(m && m.coop && S && Object.values(S.pending).some(p=> p.uid === uid)); }
function gdMapId(id){ try{ const d = CoopM && CoopM.DUNGEONS[id || 'hollow']; return mapIdAt(id === 'hollow' || !id ? GD_OPEN_AFTER_MAP : d && d.mapNumber); }catch(e){ return null; } }
function gdListenInvites(){
  if(!CoopM || !sbClient || !isSignedIn() || GD.inviteSub) return;
  try{ GD.inviteSub = sbClient.channel('bw-coop-inv-' + cloudUserId).on('broadcast', {event: 'invite'}, ({payload})=>{
      const p = payload || {}; let friend = false; try{ friend = socialBuckets().friends.some(f=> f.other.id === p.from); }catch(e){}
      if(!friend || !gdCodeValid(p.code)) return;
      GD.invites = [p].concat((GD.invites || []).filter(i=> i.code !== p.code)).slice(0, 5);
      showToast(TX('ui.ar3-invited', {name: p.name || 'Player'}), 'ok');
      try{ const body = document.getElementById('playSubBody'); if(body && currentTab === 'play' && playSubTab === 'dungeons' && !matchState) renderDungeonsSubTab(body); }catch(e){}
    }).subscribe(); }catch(e){}
}
function freeRetryLost(){ try{ return JSON.parse(localStorage.getItem(FREE_RETRY_KEY) || '[]'); }catch(e){ return []; } }
function towerCardHTML(progress){
  const map = CONQUEST_MAPS.find(m=> m.id === 'tw'); if(!map) return '';
  const admin = typeof adminModeEnabled !== 'undefined' && adminModeEnabled, unlocked = isMapUnlocked(map, progress), open = unlocked || admin, f = dungeonFloorProgress(map, progress);
  const next = map.nodes[Math.min(map.nodes.length - 1, f.done)], br = next ? enemyDeckLevel(next) : 0;
  const summit = unlocked && f.total > 0 && f.done >= f.total;
  const climb = summit
    ? `<div class="dg-floor dg-summit"><span class="wc-bar"><span style="width:100%"></span></span><span>🏔️ <b>Summit</b> · all ${f.total} floors</span></div>
          <p class="dg-sub dg-summit-line">You stand atop ${escapeHtml(map.name)}. Nobody had seen the top until you did. The wind up here smells of every creature that ever tried.</p>
          <p class="dg-sub dg-tower-free">${escapeHtml(TX('ui.tower-summit-free'))  }</p>
          <div class="dg-acts"><label class="dg-floor-pick">Floor <select data-tower-floor aria-label="Floor to fight again">${map.nodes.map((n, i)=> `<option value="${i + 1}"${i === map.nodes.length - 1 ? ' selected' : ''}>${i + 1}${n.kind === 'boss' ? ' 👑' : ''}</option>`).join('')}</select></label>
            <button type="button" class="btn primary" data-tower-replay title="${escapeAttr(TX('ui.tower-cost-free'))}">🔁 Fight it again</button><span class="dg-tower-cost is-free">${escapeHtml(TX('ui.tower-free-tag'))}</span></div>`
    : `<div class="dg-floor"><span class="wc-bar"><span style="width:${Math.round(100 * f.done / f.total)}%"></span></span><span><b>Floor ${Math.min(f.total, f.done + 1)}</b> / ${f.total} · ⚔ ${br}</span></div>
          <div class="dg-acts"><button type="button" class="btn primary" data-dungeon-go="tw">${unlocked ? (f.done ? '▶ Keep climbing' : '🗼 Enter') : '🛠️ Open (admin)'}</button>${next ? `<span class="dg-tower-cost">${escapeHtml(TX('ui.tower-cost-refund', {n: nodeEnergyCost(map, next) || 1}))}</span>` : ''  }</div>`;
  return `<div class="dg-list"><div class="dg-card dg-tower ${open ? '' : 'is-locked'}">${!unlocked && admin ? '<span class="dg-admin-tag" title="Players open it by clearing Map 20">🛠️ Admin preview</span>' : ''}<div class="dg-diamond map-theme-tw">${compassDiamondSVG('dg-tw', !open)}<span class="wd-ico">${open ? map.icon : '🔒'}</span></div>
      <div class="dg-body"><b class="dg-name">${escapeHtml(map.name)}</b><span class="dg-where">Map 20 · The Sundered Peak</span>
        <p class="dg-sub dg-tower-rule">${escapeHtml(TX('ui.tower-rule'))  }</p>
        ${open ? climb
        : `<p class="dg-sub">🔒 Clear the Sundered Peak (Map 20) to open it.</p>`}</div></div></div>`;
}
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
function teachingCardPick(){
  if(typeof PLAIN_REWARDS_UPTO_MAP === 'number' && PLAIN_REWARDS_UPTO_MAP >= 1) return null;
  const f = loadDialogueFlags(), defs = getCardDefs(), fac = loadFactionChoice(), arch = fac === 'hummingbirds' ? 'Hummingbird' : fac === 'otters' ? 'Otter' : null;
  for(const k of TEACH_KEYS){
    if(f['teach:' + k]) continue;
    if(skillHiddenNow(k)) continue;
    const ok = id=>{ const d = defs[id]; return d && d.effects && d.effects[k] != null && !d.token && !d.test && !isEquipmentDef(d) && !d.hidden && !d.tutorial && !(d.cost > 0) && !isUnattainable(d) && ['common','starter','basic'].includes(d.rarity || 'common') && (d.attack||0) + (d.health||0) <= 9 && !(myDeckCounts[id] > 0); };
    const pool = Object.keys(defs).filter(ok); if(!pool.length) continue;
    const mine = arch ? pool.filter(id=> (defs[id].archetypes||[]).includes(arch)) : [];
    const from0 = mine.length ? mine : pool;
    let better = []; try{ better = from0.filter(id=> weakestDeckCard(id)); }catch(e){}
    const from = better.length ? better : from0; return from[Math.floor(Math.random() * from.length)];
  }
  return null;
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
function mapBossBusy(){ try{ return !!(s1lBusy() || document.querySelector('.fxf-lvlh, .fxf-lvl')); }catch(e){ return false; } }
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
function currentOfflineRaid(){
  if(!Ghosts) return null;
  const now = Date.now();
  const boss = Ghosts.featuredRaidBoss(RAID_BOSSES, now);
  if(!boss) return null;
  const cycle = Ghosts.raidCycle(now);
  const liveKey = boss.id+':'+cycle;
  liveRefreshRaid(boss.id, cycle).then(changed=>{ if(changed && playSubTab==='raid' && !matchState && document.querySelector('.offline-raid-panel')) renderRaidSubTab(document.getElementById('playSubBody')); });
  const liveRows = (LiveData.raid[liveKey] && LiveData.raid[liveKey].rows) || [];
  const attempts = liveRows.concat(loadRaidAttempts().filter(a=> !a.pushed));
  const key = boss.id + ':' + cycle + ':' + attempts.length;
  if(_raidStateCache && _raidStateCache.key===key) return _raidStateCache.state;
  const engineApi = {makeSimEngine};
  const state = Ghosts.raidState(engineApi, getCardDefs(), boss, attempts, now);
  _raidStateCache = {key, state};
  return state;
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
function guildScaledBramble(hp, stagePct){
  let g = 0; try{ g = guildBrambleHpPct(); }catch(e){ g = 0; }
  return (typeof BramblewoodGuild !== 'undefined') ? BramblewoodGuild.scaleBramble(hp, stagePct, g) : RaidM.scaleCastle(hp, stagePct);
}
function raidLeaderCapOf(def){ const n = Math.round(Number(def && def.leaderCostCap) || 0); return n > 0 ? n : 0; }
function raidBrambleAbilityLines(attacks){
  return (attacks || []).map(a=>{ const v = {name: a.name || (a.pattern === 'frontRow' ? 'Tail Sweep' : 'Tentacle Smack'), every: Math.max(1, a.every || 1), dmg: raidAtkDmgText(a)};
    return a.pattern === 'column' ? TX('ui.u3-smack-desc', {name: v.name, every: v.every, dmg: v.dmg}) : a.pattern === 'frontRow' ? TX('ui.u3-sweep-desc', {name: v.name, every: v.every, dmg: v.dmg}) : a.pattern === 'single' ? TX('ui.eq2-strike-desc', {name: v.name, every: v.every, dmg: v.dmg})   : ''; }).filter(Boolean);
}
function raidDeathBeatMs(){ return Math.max(18, Math.round((raidLowFx() ? 300 : 560) / raidSpeedOf())); }
function raidStaggerNext(ev, nx, over){
  if(!raidStrikeEv(ev) || !raidStrikeEv(nx) || raidStrikerOf(ev) === raidStrikerOf(nx)) return 0;
  if(over && (ev.type === 'hitHQ' || ev.field === 'volleyCastle')) return 0;
  return raidStaggerMs();
}
function raidSmackRoll(m, round, i, salt){
  const s = ((Number(m && m.raidSeed) >>> 0) ^ Math.imul((round|0) + 1, 0x9E3779B1) ^ Math.imul((i|0) + 1, 0x85EBCA77) ^ Math.imul(salt|0, 0xC2B2AE3D)) >>> 0;
  return seededRng(s)();
}
function raidSmackBack(m, round, i){ return raidSmackRoll(m, round, i, 0) < RAID_SMACK_BACK_CHANCE; }
function buildFactionStarterDeck(pick){
  return starterDeckParts(pick).all;
}
function starterDeckParts(pick){
  const defs = getCardDefs(), cfg = (typeof tutorialCfg!=='undefined' && tutorialCfg) || STARTER_CFG_DEFAULT;
  const side = pick==='otters' ? cfg.starterOtters : pick==='hummingbirds' ? cfg.starterHummingbirds : cfg.starterBoth;
  const other = pick==='otters' ? 'hummingbirds' : pick==='hummingbirds' ? 'otters' : null;
  const ids = [], seen = new Set(), take = id=>{ if(!defs[id] || seen.has(id) || defs[id].token) return; if(other && defs[id].faction === other) return; seen.add(id); ids.push(id); };
  const FILLER_OUT = new Set(['sparrow-chick']);
  const filler = Object.keys(cfg.starterFiller || STARTER_CFG_DEFAULT.starterFiller || {}).filter(id=> ((cfg.starterFiller || STARTER_CFG_DEFAULT.starterFiller)[id]|0) > 0 && !FILLER_OUT.has(id) && defs[id] && !defs[id].token && !(other && defs[id].faction === other));
  [side || {}, cfg.starterShared || STARTER_CFG_DEFAULT.starterShared].forEach(list=> Object.keys(list).forEach(id=>{ if((list[id]|0) > 0 && !FILLER_OUT.has(id)) take(id); }));
  const keepWeak = filler.filter(id=> !seen.has(id));
  starterTopUpList(cfg).forEach(id=>{ if(!keepWeak.includes(id) && !FILLER_OUT.has(id)) take(id); });
  const target = starterDeckTarget(pick);
  const shown = {}, hidden = {}, all = {};
  ids.slice(0, Math.max(STARTER_SHOWN, target - keepWeak.length)).concat(keepWeak).slice(0, target).forEach((id, i)=>{ (i < STARTER_SHOWN ? shown : hidden)[id] = 1; all[id] = 1; });
  return {shown, hidden, all};
}
function tutorialRewards2(pick, forGrant){ if(TUTORIAL_FACTION_REWARDS) return tutorialFactionRewards(2, forGrant);
  const r = tutorialRewards2Cfg(); return (r[pick] || r.both || []).filter(id=> getCardDefs()[id]); }
function claimTutorialWin(pick){
  if(matchState && matchState.adminTest){ showToast(TX('toast.tutorial-test-finished-nothing-was-granted'), 'ok'); return false; }
  const firstTime = !loadTutorialDone();
  if(firstTime){
    const won = grantTutorialSeriesRewards(pick);
    const deck = buildFactionStarterDeck(pick); won.forEach(id=> deck[id] = (deck[id]||0) + 1);
    tutorialStarterCopiesLevel0(deck);
    myDeckCounts = deck; saveMyDeck(); saveTutorialDone();
    noteTutorialProgress({level:4, doneAt:Date.now()});
  }
  return firstTime;
}
function saveEggChoiceQueue(q){ try{ localStorage.setItem(EGG_CHOICE_KEY, JSON.stringify(q.slice(-20))); }catch(e){} }
function tutorialWinLossSubtitleHTML(m){
  const stage = m.tutorialStage || 1;
  const meta = TUTORIAL_STAGE_META[stage] || TUTORIAL_STAGE_META[1];
  if(m.winner!==1) return `<p class="splash-sub">${TX('results.you-lost-this-one-nothing-is', {v1: stage >= 2 ? ' (part 2)' : ''})}</p>`;
  if(stage === 1) return `<p class="splash-sub">${loadTutorialDone() ? TX('results.nicely-done') : TX('results.your-first-deck-is-waiting-part')}</p>`;
  if(m.winner===1 && stage>=TUTORIAL_STAGE_COUNT){
    const defs = getCardDefs();
    const pick = m.tutorialFaction || loadFactionChoice() || 'both';
    const rewardIds = [];
    if(pick==='otters' || pick==='both') rewardIds.push('river-warden');
    if(pick==='hummingbirds' || pick==='both') rewardIds.push('sunspire-envoy');
    rewardIds.push('rabbit-kit');
    if(loadTutorial2Done() && !m.tutorialFirstPart2) return `<p class="splash-sub">${TX('results.nicely-done-that-was-a-replay')}</p>`;
    return `<p class="splash-sub">${TX('results.that-s-everything-the-training-wheels')}</p>`;
  }
  return `<p class="splash-sub">${meta.title} — ${meta.teaches}${m.winner===1?'':`. ${meta.lesson}`}</p>`;
}
function fightGrant(m, kind, amount){
  if(!(amount > 0)) return;
  if(m && m.fightReward && !m.fightReward.settled){ m.fightReward.local[kind] = (m.fightReward.local[kind]||0) + amount; fightPayNote(m); return; }
  grantCurrency(kind, amount);
}
function dungeonWaves(node){
  const d = dungeonConfig(node), R = d.rounds, out = [];
  for(let i = 0; i < R; i++){
    const last = i === R - 1, t = R > 2 ? i/(R - 2) : 0;
    const frac = last ? 1 : (d.hpFrom + (d.hpTo - d.hpFrom)*Math.min(1, t))/100;
    out.push({hp: Math.max(1, Math.round(d.full*frac)), shield: i === 0 ? (d.shieldFirst||0) : last ? (d.shieldLast||0) : 0});
  }
  return out;
}
function expQuestSay(){ if(!(matchState && !matchState.over)) expQuestMet.splice(0).forEach(x=> showToast(TX('ui.exl-q-met', {name: expQuestName(x)}), 'good')); }
function expQuestAdd(add){ const P = typeof BramblewoodExProgress !== 'undefined' ? BramblewoodExProgress : null; if(!P) return; let raw = null; try{ raw = localStorage.getItem(P.KEY); }catch(e){}
  const p = P.parse(raw), met = P.questAdd(p, dungeonDayIndex(), add); if(raw == null) P.catchUp(p, expeditionLoad().meta); try{ localStorage.setItem(P.KEY, JSON.stringify(p)); }catch(e){} expQuestMet.push(...met); expQuestSay(); }
function expeditionV4Setup(run){
  const R = BramblewoodRogue, p = run.pending; if(!p || p.k !== 'fight' || !p.foe) return null;
  matchDefsOverlay = {}; matchLeaderGrantMap = null; const ov = matchDefsOverlay, me = expV4Side(run, run.round), fmA = R.fightMods(me), A = expV4Deck(me, '', ov), boss = p.kind === 'boss';
  let B, foe = null, fmB = {arm: 0, sh: 0, lumber: 0, draw: 0, foeHp: 0, foeHand: 0, hp: 0}, rules, mode = CONQUEST_DEFAULT_MODE, hqB = {}, node = null, mapId = null, cpu = EXP_CPU;
  if(boss){ const m = CONQUEST_MAPS.find(x=> x.id === p.foe.id); node = m && (m.nodes || []).find(n=> n.key === p.foe.node); if(!node) return null;
    mapId = m.id; NODE_MAP_HINT.set(node, m.id); matchLeaderGrantMap = prepareLeaderGrants(node); const s = {2: {hq: {}}}; applySkirmishSetup(s, node); hqB = s[2].hq;
    invalidateCardDefs(true); const lead = id=> expV4Deck(expV4Side({leader: (getCardDefs()[id] || {}).derivedFrom || id}), '~boss', ov).leader || id;
    B = {deck: expV4Deck(expV4Side({army: node.deck || {}}), '~boss', ov).deck, leader: null, reserve: (s[2].reserveLeaders || []).map(lead), openingExtra: s[2].openingExtra};
    rules = expV4Rules(fightRules(m.id, node), me, null); if(node.battleMode && node.battleMode !== 'gladiator') mode = node.battleMode; }
  else { foe = expV4Side(p.foe, run.round); fmB = R.fightMods(foe); const d = expV4Deck(foe, '~fo', ov); B = {deck: d.deck, leader: d.leader, reserve: d.leader ? [d.leader] : null};
    const m = mainConquestMaps()[p.map]; mapId = m ? m.id : null; node = m && (m.nodes || []).find(n=> n.kind === 'skirmish') || null;
    rules = expV4Rules(m ? fightRules(m.id, {key: 'expedition', kind: 'skirmish'}) : {}, me, foe); }
  invalidateCardDefs(true);
  const hpOf = (fm, other)=> Math.max(1, Math.round((p.hp + (fm.hp || 0)) * (1 - Math.min(R.EX.FOE_HP_CAP, other.foeHp || 0) / 100)));
  const castle = hp=> Object.assign({}, CHARACTER_DEFS.castle || {id: 'castle', name: 'Bramble'}, {health: hp, effects: {}});
  return {A, B, fmA, fmB, me, foe, rules, mode, hqB, node, mapId, boss, cpu, hpA: hpOf(fmA, fmB), hpB: boss ? hpOf(fmB, fmA) : R.aidIn(p.foe, false, hpOf(fmB, fmA), ov[B.leader]), castle, kind: p.kind, first: R.coinOf(p),
    name: boss ? node.name : expFoeName(p.foe), seed: ((p.seed >>> 0) ^ hashStr(String(boss ? 'boss' : p.foe.owner || 'foe'))) >>> 0};
}
function expeditionWatch(m){ const eng = m && m.engine; if(!eng || !m.rogue || eng._exWatch) return; eng._exWatch = true; m.rogue.dl = Array.isArray(m.rogue.dl) ? m.rogue.dl : [];
  Object.keys(eng).forEach(k=>{ const f = eng[k]; if(typeof f !== 'function') return;
    eng[k] = function(){ const arrs = [], at = []; for(const a of arguments) if(Array.isArray(a)){ arrs.push(a); at.push(a.length); }
      const out = f.apply(this, arguments);
      arrs.forEach((a, i)=>{ for(let j = at[i]; j < a.length; j++){ const e = a[j]; if(e && e.type === 'death' && !e.revives && (e.side === 'A' || e.side === 'B')) m.rogue.dl.push([e.side, m.round | 0]); } });
      return out; }; }); }
function expeditionFacts(m){
  const ev = []; ((m.rogue && m.rogue.dl) || []).forEach(([side, r])=> ev.push({type: 'roundStart', round: r}, {type: 'death', side}));
  ev.push({type: 'roundStart', round: m.round | 0});
  Object.keys(m.stats || {}).forEach(k=>{ const s = m.stats[k]; if(s && s.side === 'A') for(let i = 0; i < (s.played | 0); i++) ev.push({type: 'play', side: 'A'}); });
  const P = m.players[1], alive = [...P.row.left, ...P.row.center, ...P.row.right].filter(c=> c && !c.gap && c.kind !== 'hq' && (c.hp == null || c.hp > 0)).length;
  return BramblewoodRogue.fightFacts(ev, 'A', {alive, hqLost: Math.max(0, P.hq.maxHp - Math.max(0, P.hq.hp))});
}
function expeditionGuardStart(go){
  let sn = null; try{ sn = matchState || expGuardSkip ? null : loadResumeSnapshot(); }catch(e){}
  if(!sn || !['rogue', 'raidOffline', 'coop'].includes(sn.mode)) return false; const ex = sn.mode === 'rogue';
  bwConfirm({title: TX(ex ? 'ui.ex-replace-title' : 'ui.rp1-replace-title'), body: TX(ex ? 'ui.ex-replace-body' : 'ui.rp1-replace-body'), okLabel: TX('ui.ex-replace-ok'), focusCancel: true}).then(ok=>{
    if(!ok || matchState) return; expGuardSkip = true; try{ go(); }finally{ expGuardSkip = false; } if(matchState) clearResumeSnapshot(); });
  return true;
}
function peopleOfCard(d){
  const out = new Set();
  (d.archetypes||[]).forEach(a=>{ const p = PEOPLE_OF_ARCHETYPE[a]; if(p) out.add(p); });
  if(!out.size){ const hit = PEOPLE_NAME_HINTS.find(([, re])=> re.test(d.id||'')); if(hit) out.add(hit[0]); }
  return out;
}
function rv2IsCarried(e){ return /carried/i.test(String((e && e.why) || '')); }
function rv2TagsOf(e, baby, starter){
  const why = String((e && e.why) || ''), t = [];
  if(/skirmish reward|first-clear/i.test(why)) t.push(['skirmish', TX('ui.rv2-tag-skirmish'), '']);
  if(e && e.flag === 'unlikely') t.push(['unlikely', TX('ui.ui13-tag-unlikely'), String(e.flagWhy || '') || TX('ui.ui13-tip-unlikely')]);
  t.push(baby ? ['baby', TX('ui.ui13-tag-baby'), TX('ui.ui13-tip-baby')] : rv2IsCarried(e) ? ['carried', TX('ui.rv2-tag-carried'), ''] : ['unique', TX('ui.rv2-tag-unique'), '']);
  if(starter) t.push(['starter', TX('ui.ux8-tag-starter'), TX('ui.ux8-tip-starter')]);
  if(e.by === 'claude') t.push(['claude', TX('ui.rv2-tag-claude'), TX('ui.rv2-tip-claude')]);
  return t;
}
function rv1TileHTML(e, kind, defs, secKey){
  rvTileEntries.set(secKey + '|' + e.id + '|' + kind, e);
  const mark = kind === 'cut' ? '✂' : '';
  const btn = kind === 'chosen' ? [TX('ui.rv1-act-cut'), 'cut'] : [TX('ui.rv1-act-keep'), 'keep'];
  const dd = defs[e.id], pt = dd ? basicPackTierOf(dd) : 0;
  const baby = ui13IsBaby(e.id, defs), unlikely = e.flag === 'unlikely';
  const pills = (kind === 'cut' ? lf2CutPillHTML(e, secKey)   : '') + rv2TagsOf(e, baby, ux8IsStarter(e.id, defs)).map(([k, txt, tip])=> `<b class="rv2-pill is-${k}"${tip ? ` title="${escapeAttr(tip)}"` : ''}>${escapeHtml(txt)}</b>`).join('') + (pt && !(!adminModeEnabled && isCardHiddenForPlayer(dd)) ? `<b class="rv2-pill is-pack" title="${escapeAttr(packTierName(pt) || TX('ui.rw5-where-pack-later'))}">📦 ${escapeHtml(TX('ui.pk1-in-pack', {n: pt}))}</b>` : '');
  const fl = !!rvFlips[rvFlipTop + '|' + secKey + '|' + e.id];
  return `<span class="rv1-tile is-${kind}${fl ? ' is-flipped' : ''}${baby ? ' is-baby' : ''}${unlikely ? ' is-unlikely' : ''}" data-rv-id="${escapeAttr(e.id)}" data-rv-sec="${escapeAttr(secKey)}" data-rv-kind="${kind}" data-rv-carried="${rv2IsCarried(e) ? 1 : 0}" data-rv-baby="${baby ? 1 : 0}" data-rv-unlikely="${unlikely ? 1 : 0}">`
    + (mark ? `<i class="rv1-mark" aria-hidden="true">${mark}</i>` : '') + vis4MapCardTilesHTML([e.id], defs, {packs: true, large: true, power: true, why: e.why || ''})
    + `<span class="rv2-pills">${pills}</span>`
    + `<span class="ui13-acts"><button type="button" class="rv1-act" data-rv-act="${btn[1]}" aria-pressed="${fl ? 'true' : 'false'}" title="${escapeAttr(TX('ui.lf2-picks-note'))}" aria-label="${escapeAttr(TX('ui.lf2-picks-note'))}">${escapeHtml(fl ? TX('ui.rv1-undo') : btn[0])}</button></span></span>`;
}
function ui19McSkillText(r){
  { const gk = typeof eng35GivesKeyOf === 'function' ? eng35GivesKeyOf(r.key) : null, gp = gk && r.fx && r.fx[gk] != null && typeof r.fx[gk] === 'object' ? skillDefOf(gk) : null;
    if(gp) try{ return String(skillText(gp, r.fx[gk], r.fx) || ''); }catch(e){} }
  const p = skillDefOf(r.key); if(!p) return '';
  try{ const v = p.get ? p.get(r.fx) : r.fx[r.key]; return String(skillText(p, v === undefined ? true : v, r.fx) || ''); }catch(e){ try{ return String(p.desc(true, undefined, r.fx) || ''); }catch(e2){ return ''; } }
}
function eng35FusedKey(k){ const L = eng35Lib(); return L ? L.fusedKey(k) : k; }
function ui34PseudoDef(key){
  const s = ui34StatusId(key); if(!s) return null;
  const st = (typeof ENG36_STATUS_LIST !== 'undefined' && ENG36_STATUS_LIST[s]) || {}, name = TX('ui.eng36-st-' + s);
  return {key, label: TX('ui.ui34-resist-of', {name}), icon: st.icon || '🛡️', text: TX('ui.ui34-resist-text', {name})};
}
function ui47IsAdminAdded(top, id){ return ui47AdminOf(top).includes(id); }
function rw3SetNode(id, v){ rw3State.node = Object.assign({}, rw3State.node, {[id]: v}); rw3Commit(); }
function rw3SetN(id, v){ const n = v === '' ? 1 : Math.max(0, Math.min(9, Math.round(Number(v)) || 0)); rw3State.n = Object.assign({}, rw3State.n, {[id]: n}); rw3Commit(); }
function rw3KeyFor(id){ try{ const f = (packIndex().first || {})[id]; return rw3MapOf(id) || (packsetState.map || {})[id] || (f && f.loc ? mpTopOf(f.loc) : ''); }catch(e){ return ''; } }
function rw3FreeIds(defs){
  const ids = new Set(Object.keys(defs).filter(id=> defs[id].kind === 'baby'));
  [STARTER_CFG_DEFAULT, TUTORIAL_CFG_DEFAULT, (typeof tutorialCfg !== 'undefined' && tutorialCfg) || {}].forEach(c=>{
    ['starterShared', 'starterOtters', 'starterHummingbirds', 'starterBoth', 'starterFiller'].forEach(k=> Object.keys((c && c[k]) || {}).forEach(id=> ids.add(id))); ((c && c.starterTopUp) || []).forEach(id=> ids.add(id)); });
  ['otters', 'hummingbirds', 'both'].forEach(f=>{ try{ Object.keys(starterDeckParts(f).all).forEach(id=> ids.add(id)); }catch(e){} });
  try{ ui43TutorialCards().forEach(id=> ids.add(id)); }catch(e){}
  return [...ids].filter(id=>{ const d = defs[id]; return d && !d.token && !d.test && !d.derivedFrom && !isEasterEgg(d); });
}
function ui37FileEntry(top){ const b = ((MAP_PICKS_BASE || {}).maps || {})[top]; return b ? {yes: ui37Arr(b.yes), no: ui37Arr(b.no), t: {}, after: '', localAt: 0} : null; }
function ar1ApplyRow(mapId, r){
  const localAt = (ar1Local[mapId] && ar1Local[mapId].localAt) || 0, cloudAt = Date.parse(r.updated_at || '') || 0;
  if(localAt && localAt > cloudAt){ setTimeout(()=>{ if(cloudCardAdmin) ar1Publish(mapId); }, 4000); return; }
  if(r.deleted || !r.data) delete ar1Local[mapId]; else ar1Local[mapId] = {wants: Array.isArray(r.data.wants) ? r.data.wants : []};
  ar1Save(); try{ if(ar1Live) ar1Live.draw(); }catch(e){}
}
function ui29SrcHTML(id){
  const s = (ui29Plan().sources || {})[id]; if(!s) return '';
  const now = Array.isArray(s) ? s[0] : s, pr = Array.isArray(s) ? s[1] : null;
  const lab = k=> ({pack: TX('ui.ui29-src-pack'), 'pack-unique': TX('ui.ui29-src-pack-unique'), 'skirmish-unique': TX('ui.ui29-src-skirmish-unique'), achievement: TX('ui.ui29-src-achievement'), starter: TX('ui.ui29-src-starter'), base: TX('ui.ui29-src-base'), faction: TX('ui.ui29-src-faction'), reward: TX('ui.ui29-src-reward'), special: TX('ui.ui29-src-special'), none: TX('ui.ui29-src-none')})[k] || k;
  const tip = pr ? TX('ui.ui29-src-tip2', {now: lab(now), proposed: lab(pr)}) : TX('ui.ui29-src-tip', {now: lab(now)});
  return `<b class="rv2-pill ui29-src is-${escapeAttr(String(pr || now).replace(/[^a-z-]/g, ''))}" title="${escapeAttr(tip)}" data-ui29-src="${escapeAttr(now)}"${pr ? ` data-ui29-src-proposed="${escapeAttr(pr)}"` : ''}>${escapeHtml(pr ? lab(now) + ' → ' + lab(pr) : lab(now))}</b>`;
}
function ui29AddedOf(key){ const a = ui29Added[key]; return Array.isArray(a) ? a.filter(x=> typeof x === 'string') : []; }
function renderSandboxSubTab(body){
  const wrap = document.getElementById('appWrap');
  if(wrap){ wrap.classList.add('wide-map'); wrap.classList.remove('in-match'); document.body.classList.remove('bw-in-match'); }
  body.innerHTML = `<div class="panel">
      <h2>🧪 Sandbox Test Battle</h2>
      <p class="panel-sub">A blank battlefield with no deck, no hand, and no cost gates -- spawn any card straight onto either side and run real combat to see exactly how it behaves. Developer-Mode-only; never seen by a normal player.</p>
      <button class="btn big" id="sandboxStartBtn" type="button">▶ Start Sandbox Battle</button>
    </div>
    <div class="panel">
      <h2>🧪 Test Kit</h2>
      <p class="panel-sub">Pick any card — or build a Test Card from scratch (attack, health, skills) — and watch it fight on a small looping field, 2 allies vs 3 enemies, at up to 5× speed. The field resets itself whenever your card dies, everything else dies, or the fight stalls. Made for checking effects, VFX and sounds.</p>
      <button class="btn primary big" id="testKitStartBtn" type="button">🧪 Open Test Kit</button>
    </div>`;
  const btn = document.getElementById('sandboxStartBtn');
  if(btn) btn.addEventListener('click', startSandboxMatch);
  const tk = document.getElementById('testKitStartBtn');
  if(tk) tk.addEventListener('click', startTestKit);
  const cc = document.createElement('div'); cc.className = 'panel card-check'; body.appendChild(cc); renderCardCheck(cc);
  const sb = document.createElement('div'); sb.className = 'panel card-check stat-budget'; body.appendChild(sb); renderStatBudget(sb);
  const dp = document.createElement('div'); dp.className = 'panel card-decorator'; body.appendChild(dp);
  renderCardDecorator(dp);
}
function renderCardCheck(host){
  if(ccState.upTo == null) ccState.upTo = Math.max(0, mapsPassed() + 1);
  const n = cardCheckPool(ccState.upTo).length, rows = ccState.rows;
  const sorted = rows ? rows.slice().sort((a, b)=> ({strong:0, weak:1, ok:2})[a.verdict] - ({strong:0, weak:1, ok:2})[b.verdict] || b.wr - a.wr) : [];
  const counts = rows ? ['strong','ok','weak'].map(v=> rows.filter(r=> r.verdict === v).length) : null;
  host.innerHTML = `<h2>📊 Card check</h2>
    <p class="panel-sub">How strong each card is, measured in simulated matches against the same filler deck, next to what its rarity should deliver. Only the cards a player meets up to the map you pick: that map's and earlier maps' rewards, the Base cards and your faction's cards. Every card is measured at Level 1 (Lv 0 cards are marked: their first level is a big step).</p>
    <div class="cc-controls"><label>Up to Map <input type="number" id="ccUpTo" min="0" max="60" value="${ccState.upTo}" class="w-60"></label><label>Games per card <input type="number" id="ccGames" min="4" max="200" value="${ccState.games}" class="w-60"></label>
      <button type="button" class="btn primary" id="ccRun" ${ccState.running ? 'disabled' : ''}>${ccState.running ? 'Running…' : `Check ${n} cards`}</button><span id="ccProg" class="panel-sub"></span></div>
    ${rows ? `<p class="panel-sub">${counts[0]} too strong · ${counts[1]} in band · ${counts[2]} too weak</p><div class="cc-table-wrap"><table class="cc-table"><thead><tr><th>Card</th><th>Rarity</th><th>From</th><th>Win rate</th><th>Band</th><th></th></tr></thead><tbody>${sorted.map(r=> `<tr class="cc-${r.verdict}"><td>${escapeHtml(r.name)}${r.lv0 ? ' <small title="Starts at Level 0">Lv0</small>' : ''}</td><td>${escapeHtml(r.rarity)}</td><td>${escapeHtml(r.where)}</td><td>${Math.round(r.wr*100)}%</td><td>${Math.round(r.band[0]*100)}–${Math.round(r.band[1]*100)}%</td><td>${r.verdict === 'ok' ? '✓' : r.verdict === 'strong' ? '▲ strong' : '▼ weak'}</td></tr>`).join('')}</tbody></table></div>` : ''}`;
  const up = host.querySelector('#ccUpTo'); if(up) up.addEventListener('change', ()=>{ ccState.upTo = Math.max(0, Number(up.value)||0); ccState.rows = null; renderCardCheck(host); });
  const gm = host.querySelector('#ccGames'); if(gm) gm.addEventListener('change', ()=>{ ccState.games = Math.max(4, Math.min(200, Number(gm.value)||30)); });
  const rb = host.querySelector('#ccRun'); if(rb) rb.addEventListener('click', ()=> runCardCheck(host));
}
function testKitSkillDefault(sd){
  if(sd.kind==='boolean') return true;
  if(sd.kind==='number') return sd.key === 'reflect' ? 50 : sd.key === 'stunOnHit' ? 1 : 2;
  if(sd.kind==='twoNumber') return sd.key==='explode' ? [2, 5] : sd.key==='dynamite' ? [3, 5] : FXL_CHANCE_TWO.has(sd.key) ? [50, 1] : [2, 2];
  if(sd.kind==='selectNumber'){ const o = testKitSelectOpts(sd); return [(o[0]&&o[0].value)||'damage', 3]; }
  return null;
}
function startTestKit(){
  if(!testKit) testKit = testKitLoadPrefs();
  testKit.token++; testKit.fieldNo = 0; testKit.counts = {}; testKit.busy = false; testKit.running = true;
  testKitBuildDefs();
  const engine = makeSimEngine(getCardDefs(), nextMatchRng(), {recordEvents:true});
  matchState = {engine, players:{1:engine.newPlayer(1,{},TESTKIT_WALL), 2:engine.newPlayer(2,{},TESTKIT_WALL)}, sideOf:id=>id===1?'A':'B', stats:{},
    over:false, winner:0, selectedUid:null, log:[], round:1, resolving:false, mode:'sandbox', testKit:true,
    active:1, turnDone:{1:false,2:false}, awaitingPass:false, deckTotals:{1:0,2:0}, speedMult:testKit.speed, leaderDefId:null, leaderUid:null};
  switchTab('play');
  testKitBuildField('Started', {silent:true});
  renderPlay();
  testKitLoop(testKit.token);
}
async function testKitLoop(token){
  while(testKit && testKit.token===token){
    const m = matchState; if(!m || !m.testKit) return;
    if(testKit.running && !testKit.busy && !m.resolving){ await testKitPlayRound(token); await sleep(Math.max(60, 300/(m.speedMult||1))); }
    else await sleep(120);
  }
}
function testKitSkillRowHTML(sd){
  const on = testKit.skills[sd.key]!==undefined; const v = on ? testKit.skills[sd.key] : testKitSkillDefault(sd);
  let inputs = '';
  if(sd.kind==='number') inputs = `<input type="number" class="tk-num" min="0" data-tkskill="${sd.key}" data-idx="-1" value="${Number(v)||0}" ${on?'':'disabled'} aria-label="${escapeAttr(sd.label)} amount">`;
  if(sd.kind==='twoNumber'){ const lbl = sd.placeholders || (sd.key==='explode' ? ['Timer','Dmg'] : ['%','Rounds']);
    inputs = [0,1].map(i=>`<input type="number" class="tk-num" min="0" data-tkskill="${sd.key}" data-idx="${i}" value="${Number(v[i])||0}" ${on?'':'disabled'} title="${lbl[i]}" aria-label="${escapeAttr(sd.label)} ${lbl[i]}">`).join(''); }
  if(sd.kind==='selectNumber') inputs = `<select class="tk-sel" data-tkskill="${sd.key}" data-idx="0" ${on?'':'disabled'}>${testKitSelectOpts(sd).map(o=>`<option value="${escapeAttr(o.value)}" ${o.value===v[0]?'selected':''}>${escapeHtml(o.label)}</option>`).join('')}</select><input type="number" class="tk-num" min="1" data-tkskill="${sd.key}" data-idx="1" value="${Number(v[1])||1}" ${on?'':'disabled'} aria-label="${escapeAttr(sd.label)} amount">`;
  const desc = (()=>{ try{ return sd.desc(v); }catch(e){ return ''; } })();
  return `<label class="tk-skill ${on?'is-on':''}" title="${escapeAttr(desc)}"><input type="checkbox" data-tkskilltoggle="${sd.key}" ${on?'checked':''}><span class="tk-skill-name">${escapeHtml(sd.label)}</span><span class="tk-skill-inputs">${inputs}</span></label>`;
}
function restoreScrolls(root, saved){ if(!root || !saved) return; Object.entries(saved).forEach(([k, [t, l]])=>{ let el = null;
  if(k === ':root') el = root; else if(k[0] === '#') el = root.querySelector(k); else { const [cls, i] = k.slice(1).split(':'); el = root.querySelectorAll('.' + cls)[Number(i)]; }
  if(el){ el.scrollTop = t; el.scrollLeft = l; } }); }
async function testKitManual(act, n, uidOverride){
  const m = matchState; if(!m || !m.testKit || testKit.busy || m.resolving) return;
  if(testKit.running){ testKit.running = false; testKitRefreshTransport(); }
  const subjectAlive = testKitAllCards(m, 1).some(c=> c.uid===testKit.subjectUid);
  if(!subjectAlive && act!=='enemyAttack' && uidOverride == null){ testKitBuildField('Test card died'); }
  const enemyUid = testKitEnemyFacingUid(m);
  const tgt = uidOverride != null ? uidOverride : (testKit.manualTarget==='enemy') ? enemyUid : testKit.subjectUid;
  const E = m.engine, P = m.players, so = m.sideOf;
  testKit.busy = true;
  try{
    await resolveRound({manual:true, run: events=>{
      if(act==='attack') E.debugAttack(P, so, testKit.subjectUid, m.stats, events);
      else if(act==='enemyAttack'){ if(enemyUid) E.debugAttack(P, so, enemyUid, m.stats, events); }
      else if(act==='dmg') E.debugDamage(P, so, tgt, n, m.stats, events);
      else if(act==='heal') E.debugHeal(P, so, tgt, n, m.stats, events);
      else if(act==='kill') E.debugDamage(P, so, tgt, 99999, m.stats, events);
      else if(act==='hook') E.debugFireTrigger(P, so, tgt, testKit.hook, m.stats, events);
      return false;
    }});
    [1,2].forEach(pid=>{ m.players[pid].hq.hp = m.players[pid].hq.maxHp; });
    m.over = false; m.winner = 0; updateHqHpDisplay('A'); updateHqHpDisplay('B');
  } finally { testKit.busy = false; testKitRefreshStatus(); testKitRefreshTransport(); }
}
function fxlKnownTypes(){ if(fxLib && fxLib.types) return fxLib.types; const defs = getCardDefs(), s = new Set(); Object.values(defs).forEach(d=> (d && d.archetypes || []).forEach(t=> s.add(t))); if(fxLib) fxLib.types = s; return s; }
function fxlRenderInfo(){
  if(!fxLib || !fxLib.ui) return;
  const entry = fxlEntry(), sc = fxLib.sc || {}, g = FXL_GROUPS.find(x=> x.key === entry.group);
  const card = (()=>{ try{ const d = (matchDefsOverlay||{})[FXL_IDS.subject]; return d && !entry.field ? describeEffects(d).filter(l=> !/^🧬|^Token card|Dev-only/.test(l)) : []; }catch(e){ return []; } })();
  const stepWord = st=> st === 'round' ? 'fight one round' : st.spawn ? `bring in the ${fxlBaseDefName(st.spawn)}` : st.kill ? `kill the ${fxlBaseDefName(st.kill)}` : st.dmg ? `deal ${st.n} damage to the ${fxlBaseDefName(st.dmg)}` : st.heal ? `heal the ${fxlBaseDefName(st.heal)} by ${st.n}` : st.attack ? `the ${fxlBaseDefName(st.attack)} attacks once` : st.fire ? 'fire the trigger by hand' : '?';
  fxLib.ui.info.innerHTML = `<div class="fxl-title"><span class="fxl-big-ico" aria-hidden="true">${entry.iconHTML || escapeHtml(entry.icon)}</span><div><h2>${escapeHtml(entry.name)}</h2><span class="fxl-chip">${g ? g.icon + ' ' + escapeHtml(g.label) : ''}</span> <code class="fxl-key">${escapeHtml(entry.key)}</code></div></div>
    <p class="fxl-desc">${keywordizeHTML(escapeHtml(fxlEntryText(entry)))}</p>
    ${card.length ? `<div class="fxl-cardtext"><b>On the Specimen's card:</b> ${card.map(l=> keywordizeHTML(escapeHtml(l))).join('<br>')}</div>` : ''}
    ${sc.unsupported ? `<div class="fxl-warn" role="note">⚠️ Can't be shown here. ${escapeHtml(sc.unsupported)}</div>` : `<div class="fxl-setup"><b>▶ Play will:</b> ${escapeHtml((sc.steps||[]).map(stepWord).join(', then '))}.${(sc.notes||[]).length ? ' ' + escapeHtml(sc.notes.join(' ')) : ''}${sc.hand ? ' <span class="fxl-hand" title="This entry has a hand-made setup">✋ hand-made setup</span>' : ''}</div>`}
    ${sc.quiet ? `<div class="fxl-warn is-soft" role="note">ℹ️ In this small fight the engine reports the same events with or without it, so there may be nothing to see. It probably needs a situation this stage doesn't set up.</div>` : ''}`;
}
function ui17OverviewTiles(d){
  const v = k=> d[k] === undefined ? null : d[k];
  const srv = d.server === 'sql' ? 'sql' : d.server === 'err' ? 'err' : null, sv = k=> srv || (d.server ? (d.server[k] ?? 0) : null);
  return [
    ['online', 'ui.ui17-ov-online', v('online'), d.presence != null ? TX('ui.ui17-ov-presence', {n: d.presence}) : TX('ui.ui17-ov-online-sub', {n: UI17_ONLINE_MIN})],
    ['hour', 'ui.ui17-ov-hour', v('hour'), ''], ['day', 'ui.ui17-ov-day', v('day'), ''], ['week', 'ui.ui17-ov-week', v('week'), ''],
    ['total', 'ui.ui17-ov-total', v('total'), ''], ['today', 'ui.ui17-ov-new', v('today'), ''],
    ['fights', 'ui.ui17-ov-fights', sv('fights_1h'), ''], ['matches', 'ui.ui17-ov-matches', sv('matches_1h'), ''],
    ['raids', 'ui.ui17-ov-raids', v('raids'), ''],
    ['conns', 'ui.ui17-ov-conns', sv('db_connections'), d.server && typeof d.server === 'object' && d.server.db_size_mb != null ? TX('ui.ui17-ov-db-size', {n: d.server.db_size_mb}) : ''],
  ];
}
function ui35DeckViewBarHTML(){
  const b = (k, key)=> `<button type="button" class="ui35-view-btn" data-ui35-view="${k}" aria-pressed="${deckCardView === k}">${escapeHtml(TX(key))}</button>`;
  return `<span class="ui35-view" role="group" aria-label="${escapeAttr(TX('ui.ui35-view-label'))}">${b('full', 'ui.ui35-view-full')}${b('compact', 'ui.ui35-view-compact')}</span>`;
}
function renderMyDeckPanels(){
  const defs = getCardDefs();
  const searchEl = document.getElementById('deckSearch');
  const q = searchEl ? searchEl.value.trim().toLowerCase() : '';
  const kindEl = document.getElementById('deckKindFilter');
  const kind = kindEl ? kindEl.value : '';
  const cfSort = cfSortFn(deckCfState.sort, deckCfState.dir, defs);
  const lvlEl = document.getElementById('deckLevelFilter');
  const lvlMode = lvlEl ? lvlEl.value : '';
  const minLvl = /^\d+$/.test(lvlMode) ? +lvlMode : 0;
  const badgeEl = document.getElementById('myDeckSizeBadge');
  if(badgeEl) badgeEl.innerHTML = deckSizeBadgeHTML(myDeckCounts);
  try{ refreshDeckHeroBanner(); }catch(e){}
  const compact = deckCardView === 'compact';
  const listEl = document.getElementById('myDeckList'); listEl.classList.toggle('is-stacks', !compact); listEl.classList.toggle('ui35-cmp', compact);
  listEl.innerHTML = Object.keys(myDeckCounts).filter(id=> myDeckCounts[id]>0 && defs[id]).sort(cfSort).map(id=>{ const n = myDeckCounts[id];
    const looks = deckLooksFor(id), plainN = n - deckLookCount(looks);
    const chip = (look, k)=> compact ? ui35DeckChipHTML(id, defs[id], look, k) : `<span class="dchip deck-stack ${look ? 'is-look' : ''}" draggable="true" data-defid="${id}" ${look ? `data-look="${escapeAttr(look)}" style="${lookStyle(id, look)}"` : ''} title="${escapeAttr(defs[id].name + (look ? ' (' + lookLabel(id, look) + ')' : ''))} ×${k}: click to add one, Shift+click to take one out">${stackHTML(cardTileHTML(defs[id], {inPlay:true, extraClass: lookTileClass(id, look), size:'full'  }), k, '×' + k)}${look ? `<span class="look-tag" aria-hidden="true">${look === 'shiny' ? '✦' : '🎨'}</span>` : ''}<button type="button" class="dchip-minus" data-minus="${id}" ${look ? `data-minus-look="${escapeAttr(look)}"` : ''} aria-label="Take one ${escapeAttr(defs[id].name)} out" title="Take one out">−</button></span>`;
    return (plainN > 0 ? chip('', plainN) : '') + Object.keys(looks).map(k=> chip(k, looks[k])).join(''); }).join('') || '<span class="empty-hint">No cards yet — add some below.</span>';
  listEl.querySelectorAll('.dchip:not(.is-look)').forEach(el=> el.insertAdjacentHTML('beforeend', deckSwapCornerHTML(el.dataset.defid, defs[el.dataset.defid])));
  const baseSort = cfSort;
  const sortFn = (a,b)=>{ if(lvlMode==='sort'){ const d = (myCardLevels[b]||0) - (myCardLevels[a]||0); if(d) return d; } return baseSort(a, b); };
  const allIds = (defs[HERO_ID] ? [HERO_ID] : []).concat(getDraftableIds())
    .filter(id=> cfMatch(defs[id], deckCfState))
    .filter(id=> !kind || defs[id].type===kind)
    .filter(id=> !q || defs[id].name.toLowerCase().includes(q))
    .filter(id=> !minLvl || (myCardLevels[id]||0) >= minLvl);
  document.getElementById('myDeckPool').classList.toggle('show-levels', !!lvlMode); document.getElementById('myDeckPool').classList.toggle('ui35-cmp', compact);
  const unlockedIds = allIds.filter(id=>!defs[id].locked && ownedForDeck(id)).sort(sortFn);
  const lockedIds = allIds.filter(id=>defs[id].locked).sort(sortFn);
  document.getElementById('myDeckPool').innerHTML =
    (unlockedIds.map(id=>{
      return compact ? ui35PoolTileHTML(id, defs) : neDeckPoolStackHTML(id, defs);
    }).join('') || `<p class="empty-hint">${q ? escapeHtml(TX('ui.editor-no-match', {q})) : 'No cards match. Win fights and open packs to collect more.'}${q || kind || lvlMode || cfActiveCount(deckCfState) ? ` <button type="button" class="btn small" id="deckClearBtn">${escapeHtml(TX(q ? 'ui.editor-clear-search' : 'ui.tx-clear-filters'))}</button>` : ''}</p>`);
  { const fb = document.getElementById('dkFiltersBtn'); if(fb) fb.classList.toggle('primary', !!(kind || lvlMode)); }
  { const cb = document.getElementById('deckClearBtn'); if(cb) cb.onclick = ()=>{ [searchEl, kindEl, lvlEl].forEach(el=>{ el.value = ''; el.dispatchEvent(new Event('input')); }); const c = document.getElementById('dkClear'); if(c && !c.disabled) c.click(); else renderMyDeckPanels(); }; }
  { const after = ()=>{ saveMyDeck(); renderMyDeckPanels(); };
    const fast = id=>{ const prev = myDeckCounts[id] | 0; return ()=>{ { const p = deckCopyPicks(id), n = myDeckCounts[id] | 0; if(p.length > n) setDeckCopyPicks(id, p.slice(0, n)); }   saveMyDeck(); if(!tentQuickCount(id, prev)) renderMyDeckPanels(); }; };
    const lookClick = (e, id, look)=>{
      const remove = !!e.shiftKey, cur = deckLooksFor(id);
      if(remove){ if(!(cur[look] > 0)) return; deckCardClick({shiftKey:true}, id, myDeckCounts, '#myDeckPool', '#myDeckList', ()=>{ setDeckLook(id, look, -1); after(); }, true); return; }
      const st = lookStock(id), have = look === 'shiny' ? st.shiny : (st.skins[look.slice(5)] ? 1 : 0), used = myDeckCounts[id] | 0;
      const plainRoom = st.plain === Infinity ? Infinity : st.plain - (used - deckLookCount(cur)) - Object.keys(cur).filter(k=> k.startsWith('skin:')).length;
      if((cur[look] | 0) >= have || (look !== 'shiny' && plainRoom <= 0)){ const el = document.querySelector(`#myDeckPool .look-stack[data-look="${cssEsc(look)}"][data-lookid="${cssEsc(id)}"]`); denyShake(el); if(el) floatText(el, look === 'shiny' ? _t('All in your deck') : _t('No plain copy left to dress'), 'debuff'); return; }
      deckCardClick({}, id, myDeckCounts, '#myDeckPool', '#myDeckList', ()=>{ setDeckLook(id, look, +1); after(); }, true);
    };
    neLookClick = lookClick;
    neFanAddCopy = (id, uid, btn)=>{ const c = copyByUid(id, uid); if(!c) return;
      if(neDeckFull(id)){ denyShake(btn); floatText(btn, id === myLeaderId ? '👑 ' + _t('Your leader') : _t('Max {n} per deck', {n: maxCopiesForRarity((getCardDefs()[id] || {}).rarity)}), 'debuff'); return; }
      deckCardClick({}, id, myDeckCounts, '#myDeckPool', '#myDeckList', ()=>{ const p = deckCopyPicks(id).filter(u=> u !== uid); p.push(uid); setDeckCopyPicks(id, p.slice(-(myDeckCounts[id] | 0)));
        if(c.shiny){ const lk = deckLooksFor(id); if((lk.shiny | 0) < (myDeckCounts[id] | 0)) setDeckLook(id, 'shiny', +1); } after(); }, true); };
    document.querySelectorAll('#myDeckList .dchip').forEach(el=>{ const id = el.getAttribute('data-defid'), look = el.getAttribute('data-look');
      el.addEventListener('click', e=>{ if(e.target.closest('.dchip-swap')){ e.stopPropagation(); openDeckSwapSheet(id); return; } if(e.target.closest('.dchip-minus')){ e.stopPropagation(); if(look) lookClick({shiftKey:true}, id, look); else deckCardClick({shiftKey:true}, id, myDeckCounts, '#myDeckPool', '#myDeckList', fast(id), true); return; } if(look) lookClick(e, id, look); else deckCardClick(e, id, myDeckCounts, '#myDeckPool', '#myDeckList', fast(id), true); });
      el.addEventListener('contextmenu', e=>{ e.preventDefault(); if(look) lookClick({shiftKey:true}, id, look); else deckCardClick({shiftKey:true}, id, myDeckCounts, '#myDeckPool', '#myDeckList', fast(id), true); }); });
    document.querySelectorAll('#myDeckPool .ui35-pool-tile').forEach(el=>{ const id = el.getAttribute('data-defid');
      el.addEventListener('click', e=> deckCardClick(e, id, myDeckCounts, '#myDeckPool', '#myDeckList', fast(id), true));
      el.addEventListener('contextmenu', e=>{ if(!(myDeckCounts[id] > 0)) return; e.preventDefault(); deckCardClick({shiftKey:true}, id, myDeckCounts, '#myDeckPool', '#myDeckList', fast(id), true); }); });
    document.querySelectorAll('#myDeckPool .look-stack').forEach(el=>{ const id = el.dataset.lookid, look = el.dataset.look; const t = el.querySelector('.card-tile'); if(t) t.classList.add('is-look-tile');
      el.addEventListener('click', e=>{ e.stopPropagation(); lookClick(e, id, look); }, true);
      el.addEventListener('contextmenu', e=>{ e.preventDefault(); e.stopPropagation(); lookClick({shiftKey:true}, id, look); }, true); });
    document.querySelectorAll('#myDeckPool .card-tile:not(.locked)').forEach(el=>{ el.title = (el.title ? el.title + ' · ' : '') + 'Click: add one · Shift+click: take one out';
      el.addEventListener('contextmenu', e=>{ const id = el.getAttribute('data-defid'); if(!(myDeckCounts[id] > 0)) return; e.preventDefault(); deckCardClick({shiftKey:true}, id, myDeckCounts, '#myDeckPool', '#myDeckList', fast(id), true); }); });
  document.querySelectorAll('#myDeckPool .card-tile:not(.locked):not(.is-look-tile)').forEach(el=> el.addEventListener('click', (e)=>{ const id=el.getAttribute('data-defid');
    deckCardClick(e, id, myDeckCounts, '#myDeckPool', '#myDeckList', fast(id), true); })); }
  document.querySelectorAll('#myDeckList .dchip, #myDeckPool .card-tile:not(.locked), #myDeckPool .ui35-pool-tile').forEach(el=>{
    el.setAttribute('draggable', 'true');
    el.addEventListener('dragstart', e=> e.dataTransfer.setData('text/plain', el.getAttribute('data-defid')));
  });
  wireCardTileFlourish(document.getElementById('myDeckPool'));
  { const pool = document.getElementById('myDeckPool'); if(pool){ pool.classList.toggle('ne-show-limits', !!neShowLimits); neWirePoolFan(pool); } neFanRefresh(); }
}
async function afterPlayerActionCore(m, actingPid, opts){
  { const pl = m.players[actingPid || 1], tinyMore = !!(pl && pl.playedThisTurn && !(opts && opts.pass) && m.mode !== 'liveRanked' && m.mode !== 'pc' && actingPid === viewerHandPid(m) && bloom2TinyLeft(m, pl));
    if(pl && (tinyMore || (!pl.playedThisTurn && (pl.playsThisTurn||0) > 0 && m.engine.actionsPerTurn && m.engine.actionsPerTurn() > 1 && pl.hand.some(h=> m.engine.canPlay(pl, h.defId, h.uid))))){
    m._needsCommit = false;
    fightSafe(renderBoard, 'renderBoard'); fightSafe(renderHand, 'renderHand'); fightSafe(updateControlsDisabled); fightSafe(renderHUD, 'renderHUD');
    if(m.playerArrivalEvents) waitForBoardEntrances(1400).then(()=>{ if(matchState===m) replayAiArrivalEvents(m); });
    return; } }
  if(m.mode!=='pc' && m.mode!=='liveRanked'){
    if(m.mode!=='pvp' && m._aiActedRound !== m.round){ m._aiActedRound = m.round; fightSafe(aiActNow, 'aiActNow'); }
    fightSafe(renderBoard, 'renderBoard'); fightSafe(renderHand, 'renderHand'); fightSafe(updateControlsDisabled); fightSafe(renderHUD, 'renderHUD');
    try{ await waitForBoardEntrances(1400); }catch(e){ console.error('[fight] waitForBoardEntrances failed', e); }
    try{ await replayAiArrivalEvents(m); }catch(e){ console.error('[fight] replayAiArrivalEvents failed', e); }
    await sleep(180);
    if(matchState !== m) return;
    await resolveRound();
    return;
  }
  m.turnDone[actingPid] = true;
  const other = actingPid===1 ? 2 : 1;
  if(!m.turnDone[other]){
    m.active = other;
    if(m.mode==='pc') m.awaitingPass = true;
    renderMatchUI();
    if(m.mode==='liveRanked') broadcastLiveState();
    return;
  }
  m.awaitingPass = false;
  fightSafe(renderBoard, 'renderBoard'); fightSafe(renderHand, 'renderHand'); fightSafe(updateControlsDisabled); fightSafe(renderHUD, 'renderHUD');
  await waitForBoardEntrances(1400);
  await sleep(180);
  await resolveRound();
  if(m.mode==='liveRanked') broadcastLiveState();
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
function coin1TokenHTML(side){ const m = matchState; if(!m || m.over || !m.engine || !m.engine.coinHolder) return ''; const pid = (m.resolving && m._coinRound) || m.engine.coinHolder();
  if(side !== (pid === 1 ? 'A' : 'B')) return '';
  const t = escapeAttr(TX('ui.coin1-coin')); return `<span class="coin-token" title="${t}" aria-label="${t}">🪙</span>`; }
function trcMenuClose(){ try{ document.querySelectorAll('.trc-pop').forEach(x=> x.remove()); const b = document.getElementById('trcMoreBtn'); if(b) b.setAttribute('aria-expanded', 'false'); }catch(e){} }
function boardMiniOn(){ if(BOARD_MINI_FLAG) return true; try{ return localStorage.getItem('bramblewood_board_mini_v1') === '1'; }catch(e){ return false; } }
function ownRowCenterEmpty(m){
  if(!m) return false;
  const pid = viewerHandPid(m);
  return m.players[pid].row.center.length===0;
}
function syncFightTimeScale(m){ try{ if(hasGsap()){ gsap.globalTimeline.timeScale(m && m.finishing ? 20 : 1); gsap.ticker.lagSmoothing(m && m.resolving ? 0 : 500, 33); } }catch(e){} }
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
function rzToggle(m){
  const g = rzGeom(m), s = m._rz; if(!g || !s) return; s.touched = true; s.max = g.zmax;
  const out = s.z > g.lo + (g.zmax - g.lo) / 2; rzTo(m, out ? rzOutView(g) : rzFocus(g, g.zmax), RZ_MS);
  rzRemember({z: out ? g.lo : g.zmax, lo: g.lo, max: g.zmax});
}
function rzUsable(g){ return g.zmax >= g.lo * RZ_MINZ_GAIN; }
function rt1Reset(){ const m = typeof matchState !== 'undefined' ? matchState : null; if(RT1.m !== m){ RT1.m = m; RT1.seen.clear(); RT1.lit.clear(); RT1.rite.clear(); } }
function rt1RiteHTML(c){
  try{ rt1Reset(); const uid = String(c && c.uid); if(!c || c.cageOf) return '';
    if(!rc1InRitual(c)){ if(RT1.rite.has(uid)){ const n = RT1.rite.get(uid); RT1.rite.delete(uid); const live = rt1Live(c); if(live && live.hp > 0) requestAnimationFrame(()=> rt1Lift(boardCardEl(uid), n)); } return ''; }
    const conds = rt1Conds(c); if(!conds || !conds.length) return '';
    const now = performance.now(), T = 1000 + 250 * (conds.length - 1), anim = fxAtLeast('med') && !reducedMotion();
    if(!RT1.seen.has(uid)) RT1.seen.set(uid, now); const first = RT1.seen.get(uid) === now, enterEl = now - RT1.seen.get(uid);
    const lit = RT1.lit.get(uid) || []; conds.forEach((q, i)=>{ if(q.met && lit[i] == null){ lit[i] = first ? -1 : now; if(!first) try{ SoundKit.candleCatch && SoundKit.candleCatch(); }catch(e){} } }); RT1.lit.set(uid, lit); RT1.rite.set(uid, conds.length);
    return rt1RiteMarkup(conds, {enterEl: anim && enterEl < T + 400 ? enterEl : null, litEl: conds.map((q, i)=> anim && lit[i] > 0 && now - lit[i] < 650 ? now - lit[i] : null)});
  }catch(e){ return ''; }
}
function fogWrapClasses(f){ const k = f.peek && f.peek.kind; return 'is-fogged' + (k === 'atk' ? ' fog-show-atk' : '') + (k === 'hp' ? ' fog-show-hp' : '') + (k === 'skill' ? ' fog-show-skill' : ''); }
function fogTileOpts(f){ const k = f.peek && f.peek.kind; return {atk: k === 'atk', hp: k === 'hp', skill: k === 'skill' ? f.peek.skill : null}; }
function fightTreatedDef(d, pid){ return (d && d.art && fightTreatmentKind(pid)==='boss') ? Object.assign({}, d, {artExtended:true}) : d; }
function ui23Unhealth(d){ return d && (d.subtype === 'undead' || (d.species || []).includes('Undead') || (d.effects || {}).undead  ) ? ' is-unhealth' : ''; }
function ui23HeartOf(c, extra){ return Math.max(0, (Number(c.hp) || 0) + (extra || 0)) + vis3ShieldAmount(c); }
function ui11ShieldChipGone(chip){ try{ const pg = chip.closest('.bc-item'); if(pg){ pg.innerHTML = ''; pg.classList.add('is-empty'); return; }   const slot = chip.closest('.abadge') || chip, strip = slot.parentElement; slot.remove(); if(strip && strip.classList.contains('badges') && !strip.querySelector('.abadge, .badge-cycle')) strip.remove(); }catch(e){} }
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
async function eng23FeedByUid(uid){
  const m = matchState; if(!eng23TurnOk(m) || !pitchAllowedIn(m)) return;
  const pid = activePlayerId(m), pl = m.players[pid], card = pl.hand.find(h=> h.uid === uid), btn = document.querySelector('[data-eng23-feed]');
  if(!card || !m.engine.eng23CanFeed(pl)){ denyShake(document.querySelector(`.card-tile[data-handuid="${uid}"]`) || btn); return; }
  recordFightAction(m, {a:'feed', uid});
  const feedTile = document.querySelector(`#handStrip .card-tile[data-handuid="${CSS.escape(String(uid))}"]`);
  const ev = [], r = m.engine.feedBramble(m.players, m.sideOf, pid, card, m.stats, ev); if(!r) return;
  if(m.selectedUid === uid) m.selectedUid = null;
  fightSafe(()=> ui16PitchToGrave(m, feedTile, {defId: card.defId, gains: []}), 'feed flight');
  fightSafe(()=>{ try{ SoundKit.healTone && SoundKit.healTone(); }catch(e){} ev.forEach(x=>{ try{ pushLog(x); renderVfxForEvent(x); }catch(e){} }); }, 'feed presentation');
  await eng23AfterAct(m, pid);
}
function sweepAllowed(mapId, nodeKey){ const nid = conquestNodeId(mapId, nodeKey); if(!nodeBestRankS(mapId, nodeKey)) return false;
  return (autoTier('sweep') && autoSNodes().has(nid)) || autoTier('autoSweep'); }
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
function hqRibbonFloatAnchor(side){
  const rib = document.querySelector(`.battlefield .bf-hp[data-hpribbon="${side}"]`);
  if(!rib || !rib.getClientRects().length) return null;
  const r = rib.getBoundingClientRect(); if(!r.width) return null;
  const track = rib.querySelector('.bf-hp-track'), tr = track && track.getClientRects().length ? track.getBoundingClientRect() : null;
  const bar = tr && tr.width > 0 ? tr : r;
  const x = hqFillEndX(rib, bar), y = bar.top + bar.height/2;
  const a = document.createElement('div'); a.className = 'hq-float-anchor'; a.setAttribute('aria-hidden', 'true');
  a.style.cssText = `position:fixed; width:0; height:0; z-index:1100; pointer-events:none; left:${x.toFixed(1)}px; top:${y.toFixed(1)}px;`;
  document.body.appendChild(a); setTimeout(()=> a.remove(), 2200);
  return a;
}
function deathStyleFor(uid){
  const m = matchState, rc = m && m.replayCards && m.replayCards[uid];
  const d = rc ? getCardDefs()[rc.defId] : null;
  const hurt = (m && m.lastHurtBy && m.lastHurtBy[uid]) || '';
  const fiery = d && (d.dmgType==='heat' || (d.archetypes||[]).includes('Volcanic') || (d.resist||[]).includes('heat') && (d.archetypes||[]).includes('Elemental'));
  if(hurt==='heat' || (fiery && hurt!=='cold')) return 'burn';
  if(hurt==='poison' || hurt==='acid' || hurt==='decay') return 'poison';
  if(hurt==='cold') return 'cold';
  if(hurt==='bleed') return 'bleed';
  return 'fall';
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
function isWetField(m){ try{ return battleWeatherKind(m) === 11; }catch(e){ return false; } }
function suddenDeathSky(m){
  return !!(m && !m.over && m.round >= SUDDEN_DEATH_ROUND && m.mode!=='tutorial' && !m.coop   && !(m.raidRoundCap && m.raidRoundCap <= SUDDEN_DEATH_ROUND));
}
function setupEnemyBehaviour(m){
  if(m.enemyBehaviour!==undefined) return;
  if(!ENEMY_BEHAVIOUR_MODES.has(m.mode)){ m.enemyBehaviour = null; return; }
  const node = m.conquestNode;
  let b = node && node.enemyBehaviour;
  if(!b && node && /boss|elite|champion/.test(node.kind||'')) b = 'neverSurrender';
  if(!b){ const r = seededRng((currentMatchSeed||1) ^ 0xbe7a)(); b = r < 0.75 ? 'surrender' : 'offerDraw'; }
  m.enemyBehaviour = b;
  const lp = node && LOOP_PRESETS[node.loopUnits];
  m.players[2].loopCards = lp ? lp.ids.slice() : [];
}
async function forfeitMatch(){
  const m = matchState; if(!m || m.over || m.resolving || m.resultDecided || !FORFEIT_MODES.has(m.mode)) return;
  if(m.coop && GD.kind !== 'solo') return gdLeaveAsk();
  if(!(await bwConfirm({title:TX('dialog.forfeit-title'), body:TX('dialog.forfeit-body'), okLabel:TX('dialog.forfeit-ok'), focusCancel:true, centre:true}))) return;
  if(matchState !== m || m.over) return;
  if(m.coop) return m.resultDecided ? undefined : gdLeaveRun();
  m.forcedWinner = 2; m.endReason = 'forfeit';
  await resolveRound();
}
function markCoachSeen(id){ try{ if(matchState && /^(g-|pl-|leader|wait)/.test(id)) matchState._lastGuidedRound = matchState.round; }catch(e){} if(id === 'g-hand') setTimeout(()=> document.querySelectorAll('#handStrip .card-tile.tut-hl-cand').forEach(el=> el.classList.add('tut-highlight')), 0); { const i = GUIDED_STEPS.findIndex(st=> st.id===id); if(i >= 0 && matchState && matchState.mode==='tutorial' && !matchState.adminTest){ const tp = loadTutorialProgress(); if((tp.stepIndex||0) < i+1) noteTutorialProgress({level:2, step:id, stepIndex:i+1}); } }
  coachSeen.add(id); if(id === 'tl-what') ['tl-when', 'trig-off', 'trig-on'].forEach(k=> coachSeen.add(k));   try{ localStorage.setItem(COACH_SEEN_KEY, JSON.stringify([...coachSeen])); }catch(e){} }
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
function firstUncommonEnemy(m){
  const r = m.players[2].row, defs = getCardDefs(), unc = RARITY_TIER_BANDS.indexOf('uncommon');
  return [...r.left, ...r.center, ...r.right].find(c=> c.hp > 0 && !c.gap && defs[c.defId] && defs[c.defId].cardType !== 'structure' && !((defs[c.defId].archetypes||[]).includes('Structure')) && RARITY_TIER_BANDS.indexOf(defs[c.defId].rarity || 'common') >= unc) || null;
}
function syncCoachPhantom(pointer, opts){
  opts = opts || {};
  const m = typeof matchState !== 'undefined' ? matchState : null;
  let held = document.querySelector('#handStrip .card-tile.dragging') || (m && m.selectedUid != null ? document.querySelector(`#handStrip [data-handuid="${m.selectedUid}"]`) : null);
  if(!held && opts.always){ if(opts.pick) held = opts.pick(); else { const tiles = [...document.querySelectorAll('#handStrip .card-tile[data-handuid]')]; held = tiles.find(t=> !t.classList.contains('playable')) || tiles[0] || null; } }
  const want = held && opts.prefer ? opts.prefer() : null, src = (want && want.isConnected && want.classList.contains('playable')) ? want : held;
  const row = document.getElementById(opts.to || 'rowMine');
  if(!src || !row || reducedMotion()){ dropCoachPhantom(); if(pointer) pointer.style.opacity = ''; return; }
  if(coachPhantom && coachPhantom.isConnected && coachPhantom.__src === src) return;
  dropCoachPhantom();
  const hr = src.getBoundingClientRect(), w = Math.min(96, src.offsetWidth || (hr.width || 90) * 0.8);
  const ph = document.createElement('div'); ph.className = 'coach-phantom'; ph.setAttribute('aria-hidden', 'true');
  const ghost = src.cloneNode(true); ghost.classList.remove('dragging', 'armed', 'coach-anchor', 'coach-locked', 'tut-highlight', 'tut-hl-cand'); ghost.style.transform = 'none'; ghost.style.opacity = ''; ghost.style.visibility = '';
  ['id', 'draggable', 'data-handuid', 'tabindex', 'role'].forEach(a=> ghost.removeAttribute(a));
  ph.appendChild(ghost); const hand = document.createElement('span'); hand.className = 'cph-hand'; hand.textContent = '👆'; ph.appendChild(hand);
  ph.style.width = w + 'px'; mountDragGhost(ph, src);
  const slot = !opts.to ? row.querySelector('.slot-target, .center-slot-empty') : null, sr = slot && slot.getBoundingClientRect();
  const tr = (sr && sr.width) ? sr : row.getBoundingClientRect(), phH = ph.offsetHeight || src.offsetHeight || hr.height || 120;
  const sx = hr.left + hr.width/2 - w/2, sy = hr.top, ex = tr.left + tr.width/2 - w/2, ey = tr.top + tr.height/2 - phH/2;
  try{ ph.animate([
      {transform:`translate(${sx}px, ${sy}px) scale(.9)`, opacity:0}, {transform:`translate(${sx}px, ${sy - 12}px) scale(1)`, opacity:.85, offset:.12},
      {transform:`translate(${ex}px, ${ey}px) scale(1)`, opacity:.85, offset:.75}, {transform:`translate(${ex}px, ${ey + 6}px) scale(.96)`, opacity:0}],
      {duration:1500, iterations:Infinity, easing:'ease-in-out'}); }catch(e){ ph.style.transform = `translate(${ex}px, ${ey}px)`; }
  ph.__src = src; coachPhantom = ph; if(pointer) pointer.style.opacity = '0';
}
function conquestMapCleared(mapId){
  try{ const map = CONQUEST_MAPS.find(m=>m.id===mapId); if(!map) return false; const p = loadConquestProgress();
    const fights = map.nodes.filter(n=> baseKind(n.kind||'')!=='raidboss' && n.kind!=='tutorial' && !(n.chance > 0) && !n.secret && !n.ambush  );
    return fights.length > 0 && fights.every(n=> p.completed.includes(conquestNodeId(map.id, n.key))); }catch(e){ return false; }
}
function saveAvatar(a){ try{ localStorage.setItem(AVATAR_KEY, JSON.stringify(a)); }catch(e){} }
function cos2FightEnd(m){
  if(!m || m._cos2Done) return; m._cos2Done = true;
  if(COS2_UNCOUNTED.has(m.mode) || m.fxLib || m.testKit || m.adminTest || m.proFight || m.towerReplay) return;
  const side = (m.mode === 'liveRanked' && m.liveMySeat === 2) ? 'B' : 'A', me = side === 'A' ? 1 : 2, won = m.winner === me, defs = getCardDefs();
  let done = 0, taken = 0, hit = 0;
  Object.values(m.stats || {}).forEach(s=>{ if(!s) return; const d = Math.max(0, Number(s.dealt) || 0); if(s.side === side) done += d; else taken += d; });
  (m._csEv || []).forEach(list=> (list || []).forEach(e=>{ if(e && e.type === 'hit' && e.side === side) hit = Math.max(hit, Number(e.dmg) || 0); }));
  const cards = [...new Set(Object.values(m.stats || {}).filter(s=> s && s.side === side).map(s=> String(s.defId || '').split('~')[0]).filter(id=> defs[id]))];
  const pl = m.players && m.players[me], hq = pl && pl.hq, tribes = [];
  try{ if(won && pl && pl.row){ const c = {}; [...pl.row.left, ...pl.row.center, ...pl.row.right].forEach(u=>{ const d = u && defs[u.defId], g = d && d.animal ? animalGroupOf(d.animal) : ''; if(g) c[g] = (c[g] || 0) + 1; });
    Object.keys(c).forEach(g=>{ if(c[g] >= 3) tribes.push(g); }); } }catch(e){}
  const nd = m.mode === 'conquest' ? m.conquestNode : null;
  COS.fightEnd({won, damageDone: done, damageTaken: taken, biggestHit: hit, flawless: !!(won && hq && hq.hp >= hq.maxHp), cards, tribes, road: !!nd, map: nd ? mapNumberOf(nd.mapId) : null});
  if(won && nd){ const f = findConquestNode(nd.mapId, nd.nodeId);
    if(baseKind(((f && f.node) || nd).kind || 'skirmish') === 'skirmish'){ const id = COS.skirmishDrop(cos2HighestMap()); if(id){ cos2Pending.push({id, kind: 'drop'}); cos2ShowSoon(); } } }
}
function cos2SlotFor(it, ctx){
  if(it.category === 'card-skin') return COS.skinSlot(it.card);
  if(it.category !== 'decor') return COS2_SLOT_OF[it.category] || it.category;
  return COS2_DECOR.find(s=> COS.slotOpen(s, ctx) && !COS.worn(s)) || 'decor1';
}
function cos2GlyphHTML(it){
  if(COS2_ART[it.category]) return cos2Art(it.id) || escapeHtml(it.glyph);
  if(it.category === 'banner') return `<i class="ui16-sw is-bg cos2-sw" data-ui16-bg="${escapeAttr(it.legacy)}"></i>`;
  if(it.category === 'border') return `<i class="ui16-sw is-border cos2-sw" data-ui16-border="${escapeAttr(it.legacy)}"></i>`;
  if(it.category === 'name-effect') return cos2NameFxHTML({nameFx: it.legacy}, 'Aa');
  if(it.category === 'card-back') return `<i class="cos2-sw cos2-back bw-back bk-unit${it.source.kind === 'default' ? '' : p3BackCls({back: it})}"></i>`;
  return escapeHtml(it.glyph);
}
function cos2StripHTML(){
  const ctx = cos2Ctx(), prof = COS.profile(), c = COS.load(), defs = getCardDefs(), nB = COS.badgeSlots(ctx), nL = COS.statLineSlots(ctx), open = new Set(COS.statsOpen(ctx).map(s=> s.id));
  const ep = expProgPeek(), badges = cos2PinnedBadgesHTML(ctx, ep), lvChip = ep && ep.xp ? expLvChipHTML(ep) : '';
  let coll = ''; if(prof.showCollectionLevel && COS.collectionLevelOpen(ctx)){ const s = collectionStats(); coll = `<span class="cos2-chip" title="${escapeAttr(_t('Collection level'))}"><span aria-hidden="true">📚</span> <b>${Number(s.levelSum || 0).toLocaleString()}</b></span>`; }
  const since = TX('ui.cos2-since', {date: new Date(COS.stats().since).toLocaleDateString()}), retro = new Set(['wins', 'highestMap', 'arenaRating']);
  const lines = prof.statLines.filter(id=> open.has(id) && COS2_STAT_TX[id]).slice(0, nL).map(id=> `<span class="cos2-chip"${retro.has(id) ? '' : ` title="${escapeAttr(since)}"`}><small>${escapeHtml(TX(COS2_STAT_TX[id]))}</small> <b>${escapeHtml(cos2StatValue(id))}</b></span>`).join('');
  const scOpen = COS.unlocked(((COS.catalogue.proposedSlots || [])[0] || {}).unlock, ctx), sd = scOpen && prof.showcaseCard ? defs[prof.showcaseCard] : null;
  const sc = sd && !sd.locked && !sd.test ? `<span class="cos2-show" title="${escapeAttr(TX('ui.cos2-showcase'))}">${cardTileHTML(sd, {inPlay: true})}</span>` : '';
  const isNew = COS.items().some(it=> COS.isNew(it.id, c));
  return `<div class="cos2-strip">${badges}${lvChip}${coll}${lines}${sc}<button type="button" class="btn small pf-rivals" id="pfRivalsBtn">👁 ${escapeHtml(TX('ui.pf-others'))}</button><button type="button" class="btn small cos2-wardrobe-btn${isNew ? ' has-new' : ''}" data-cos2-open="">🎨 ${escapeHtml(TX('ui.cos2-wardrobe'))}</button></div>`;
}
function expLvChipHTML(p){ const n = BramblewoodExProgress.levelOf(p.xp).level, label = TX('ui.ex5-lv', {n});
  return `<span class="cos2-chip ex5-lvchip" role="img" title="${escapeAttr(label)}" aria-label="${escapeAttr(label)}"><span class="ex5-frame" aria-hidden="true">${escapeHtml(expLook('ex-badge-frame'))}</span> <b>${n}</b></span>`; }
function cos2EarnedBadges(ep){ return ACHIEVEMENT_DEFS.filter(d=> myClaimedAchievements.has(d.id)).concat(ep ? BramblewoodExProgress.DATA.achievements.filter(a=> ep.ach[a.id]).map(a=> ({id: 'ex:' + a.id, icon: a.icon, title: a.name})) : []); }
function cos2GradPickerHTML(c){
  const it = COS.item(COS.worn('nameEffect', c)); if(!it || !it.fx || it.fx.kind !== 'gradient') return '';
  const cur = COS.profile().nameGrad, stops = cur || (it.fx.colors || []).filter(x=> /^#[0-9a-f]{6}$/i.test(x)).slice(0, 3), three = stops.length > 2, v = i=> stops[i] || stops[0] || '#ffd56e';
  const inp = i=> `<input type="color" data-cos2-gstop="${i}" value="${escapeAttr(v(i))}" aria-label="${escapeAttr(TX('ui.uq3-grad-stop', {n: i + 1}))}"${i === 2 && !three ? ' hidden' : ''}>`;
  return `<h4 class="cos2-sub">${escapeHtml(TX('ui.uq3-grad'))}</h4><div class="cos2-picks cos2-grad">${COS2_GRAD_PRESETS.map((g, i)=> `<button type="button" class="cos2-pick cos2-gpre" data-cos2-gpre="${i}" aria-label="${escapeAttr(TX('ui.uq3-grad-preset', {n: i + 1}))}" style="background:linear-gradient(90deg, ${g.join(', ')})"></button>`).join('')}
    ${inp(0)}${inp(1)}${inp(2)}<label class="cos2-check"><input type="checkbox" data-cos2-gthree ${three ? 'checked' : ''}> ${escapeHtml(TX('ui.uq3-grad-third'))}</label>
    <button type="button" class="btn small" data-cos2-greset ${cur ? '' : 'disabled'}>${escapeHtml(TX('ui.uq3-grad-reset'))}</button></div>`;
}
function p3WornFinish(d, copy){
  const f = COS.myLook().finish, id = d && d.id, own = id ? (myCardCopies[id] || []) : []; if(!f || (copy && !own.includes(copy))) return '';
  return (copy ? copy.foil || copyLevel(id, copy) >= 5 : own.some(c=> c && c.foil) || topCopyLevel(id) >= 5) ? 'is-holo holo-' + f.finish : ''; }
function p3BackCls(L){ return L && L.back ? ' p3b p3b-' + p3Slug(L.back) : ''; }
function playRewardReveal(m){
  const defs = getCardDefs();
  const cards = [...new Set(m.rewardCardIds || m.conquestCardsEarned || (m.raidCardDrop ? [m.raidCardDrop] : [])  )].filter(id=> defs[id]);
  const unlocks = [...(m.unlockedFights||[]).map(f=> ({icon:(f.node && f.node.icon) || '⚔️', label: _t('New fight: {name}', {name:(f.node && f.node.name) || ''})})),
                   ...(m.unlockedActivities||[]).map(a=> ({icon:a.icon || '✨', label:a.label || ''}))];
  if(!cards.length && !unlocks.length) return Promise.resolve();
  if(!fxAtLeast('low') || reducedMotion() || !hasGsap()) return Promise.resolve();
  return new Promise(resolve=>{
    let done = false, timers = [];
    const stage = document.createElement('div'); stage.className = 'rr-stage'; stage.setAttribute('role','dialog'); stage.setAttribute('aria-label', _t(TX('results.rewards')));
    stage.innerHTML = `<div class="rr-dim"></div><div class="rr-hint">${escapeHtml(_t(TX('results.tap-to-skip')))}</div>`;
    document.body.appendChild(stage);
    const later = (fn, ms)=> timers.push(setTimeout(()=>{ if(!done) fn(); }, ms));
    const dimEl = stage.querySelector('.rr-dim');
    if(!cards.length) gsap.set(dimEl, {opacity:0}); else gsap.fromTo(dimEl, {opacity:0}, {opacity:1, duration:.35, ease:'power1.out'});
    const finish = natural=>{ if(done) return; done = true; timers.forEach(clearTimeout); document.removeEventListener('keydown', onKey, true);
      if(natural === true && unlocks.length){
        stage.querySelectorAll('.rr-token').forEach(tk=> gsap.to(tk, {opacity:0, scale:.92, duration:.3, ease:'power1.in'}));
        resolve(true); gsap.to(stage, {opacity:0, duration:.3, delay:.05, onComplete:()=> stage.remove()});
        return; }
      gsap.to(stage, {opacity:0, duration:.18, onComplete:()=> stage.remove()}); setTimeout(()=> resolve(natural === true), 120); };
    const onKey = e=>{ if(e.key==='Tab') return; e.preventDefault(); finish(); };
    stage.addEventListener('pointerdown', finish); document.addEventListener('keydown', onKey, true);
    let t = 0;
    cards.forEach((id, i)=>{
      later(()=>{
        stage.querySelectorAll('.rr-card').forEach(c=> gsap.to(c, {opacity:0, y:-30, scale:.9, duration:.2, onComplete:()=> c.remove()}));
        const c = document.createElement('div'); c.className = 'rr-card';
        c.innerHTML = detailCardHTML(defs[id], {face:'back', focus:false, tile: cardTileHTML(defs[id], {inPlay:true, size:'detail', extraClass:'dc-tile'}) + `<span class="rr-new">${escapeHtml(_t(TX('results.new')))}</span>`, alias:{front:'rr-front', back:'rr-back'}}) + '<div class="rr-shine"></div>';
        stage.appendChild(c);
        const shine = c.querySelector('.rr-shine'), tag = c.querySelector('.rr-new');
        mountDetailCard(c, {spin:false, tap:'none', keys:false});
        gsap.set(tag, {scale:0, rotation:-14});
        try{ SoundKit.rareRise && SoundKit.rareRise(defs[id].rarity==='legendary' || defs[id].rarity==='mythic'); }catch(e){}
        gsap.timeline()
          .fromTo(c, {y:60, scale:.7, opacity:0}, {y:0, scale:1, opacity:1, duration:.35, ease:'back.out(1.6)'})
          .fromTo(shine, {opacity:0, scale:.6}, {opacity:1, scale:1.25, duration:.75, ease:'power2.in'}, '+=0.05')
          .add(()=>{ dcSetFace(c, 'front'); try{ SoundKit.unlock && SoundKit.unlock(); }catch(e){} })
          .to(shine, {opacity:0, scale:1.6, duration:.6, ease:'power2.out'})
          .to(tag, {scale:1, rotation:-8, duration:.4, ease:'back.out(3)'}, '-=0.35');
      }, t);
      t += 2300;
    });
    if(unlocks.length){
      later(()=>{
        stage.querySelectorAll('.rr-card').forEach(c=> gsap.to(c, {opacity:0, y:-30, duration:.2, onComplete:()=> c.remove()}));
        gsap.to(dimEl, {opacity:0, duration:.3});
        const bf = document.querySelector('.battlefield'), br = bf ? bf.getBoundingClientRect() : {left:0, top:0, width:innerWidth, height:innerHeight};
        unlocks.forEach((u, k)=>{
          later(()=>{
            const tok = document.createElement('div'); tok.className = 'rr-token';
            tok.innerHTML = `<span class="rr-token-ico">${escapeHtml(u.icon)}</span><span class="rr-token-lbl">${escapeHtml(u.label)}</span>`;
            stage.appendChild(tok);
            const n = unlocks.length, stack = n > 1 && br.width < 640;
            const x = stack ? br.left + br.width/2 : br.left + br.width * ((k + 1) / (n + 1));
            const y = stack ? br.top + br.height * ((k + 1) / (n + 1)) : br.top + br.height * 0.5;
            gsap.set(tok, {left:x, top:y, xPercent:-50, yPercent:-50});
            gsap.timeline()
              .fromTo(tok, {y:-(y + 120), rotation:(k%2 ? 10 : -10), scale:1.15}, {y:0, rotation:0, scale:1, duration:.5, ease:'power3.in'})
              .add(()=>{ try{ SoundKit.woodKnock && SoundKit.woodKnock(); }catch(e){}
                const host = bf || document.body; gsap.fromTo(host, {y:0}, {y:3, duration:.04, yoyo:true, repeat:3, ease:'none', clearProps:'y'});
                const dust = document.createElement('span'); dust.className = 'rr-dust'; tok.appendChild(dust); setTimeout(()=> dust.remove(), 600); })
              .to(tok, {scaleY:.86, scaleX:1.1, duration:.07}).to(tok, {scaleX:1, scaleY:1, duration:.3, ease:TX('results.elastic-out-1-5')});
          }, k*380);
        });
      }, t);
      t += unlocks.length*380 + 1500;
    }
    later(()=> finish(true), t + 200);
  });
}
function delayForEvent(ev, prevKind){
  if(emptyHealEvent(ev)) return 0;
  let base;
  if(ev.type==='arrow' || ev.type==='bolt') base = 40;
  else if(ev._arrowShot) base = 760;
  else if(ev.quake) base = 100;
  else if((ev.type==='hit' || ev.type==='hitHQ' || ev.type==='evaded') && ev._bolt) base = ev._bolt.more ? ev._bolt.ms + 30 : 640;
  else if(ev.type==='hit' || ev.type==='hitHQ' || ev.type==='evaded') base = ev.ranged ? 1260 : ev.ambush ? 640   : 900;
  else if(ev.type==='blindMiss') base = 900;
  else if(ev.type==='tipsySwing' && ev.miss) base = 700;
  else if(ev.type==='sweepWhiff') base = 620;
  else if(ev.type==='fastForward') base = 520;
  else if(ev.type==='converge') base = 900;
  else if(ev.type==='death') base = 900;
  else if(ev.type==='render') base = 780;
  else if(ev.type==='pounce') base = 340;
  else if(ev.type==='positionBeam' && ev._pbMs) base = ev._pbMs;
  else if(ev.type==='triggerFired') base = 300;
  else if(ev.type==='wave') base = ev.blocked ? 640 : 820;
  else if(ev.type==='forkSwing') base = 0;
  else if(ev.type==='rampart' || ev.type==='brambleArmor') base = 0;
  else if(ev.type==='shieldSoak' && matchState && matchState.resolving) base = 0;
  else if(ev.type==='powder') base = (ev.front3n > 1 && ev.front3 < ev.front3n - 1) ? 0 : 620;
  else if(ev.type==='rebuild') base = 560;
  else if(ev.type==='statusFx' && ev.kind==='inspired') base = (prevKind!=null && vfxKindOf(ev)===prevKind) ? 60 : 380;
  else base = (prevKind!=null && vfxKindOf(ev)===prevKind) ? 60 : 150;
  base = vis4AvalancheBeat(ev, base);
  if(ev._anim2 && ANIM2_K[ev._anim2]) base = Math.round(base * ANIM2_K[ev._anim2]);
  const mult = (matchState && matchState.speedMult) || 1;
  return Math.max(18, Math.round(base / mult));
}
function towerAscentHTML(m){
  const f = towerResultsFloor(m), top = f >= TOWER_FLOORS, lit = top ? 4 : 1;
  const line = top ? TX('results.tower-step-top', {n: f}) : TX('results.tower-step-up', {n: f, next: f + 1});
  return `<div class="wl-ascent${top ? ' is-top' : ''}" role="status"><span class="wl-ascent-tower" aria-hidden="true">${[0, 1, 2, 3, 4].map(i=> `<i class="${i === lit ? 'is-lit' : !top && i === 2 ? 'is-next' : ''}"></i>`).join('')}<b class="wl-ascent-beam"></b></span><span class="wl-ascent-txt"><b>${escapeHtml(line)}</b><small>${escapeHtml(TX('results.tower-step-sub'))}</small></span></div>`;
}
function uxgLegendHTML(){ if(uxgSeen('legend', 3)) return ''; uxgBump('legend'); return `<p class="uxg-legend">${escapeHtml(TX('ui.uxg-stats-legend'))}</p>`; }
function wireBattleLogScroll(){
  const log = document.getElementById('battleLog'); if(!log || log.dataset.pinWired) return; log.dataset.pinWired = '1';
  log.addEventListener('scroll', ()=>{ if(!log.clientHeight || !log.isConnected) return; battleLogPinned = battleLogAtBottom(log); battleLogScrollTop = log.scrollTop; if(battleLogPinned) log._setTop = log.scrollTop; }, {passive:true});
}
function layoutSpeedFor(mult){
  const T = LAYOUT_SPEEDS, g = Math.max(T[0][0], Math.min(T[T.length - 1][0], Number(mult) || 1)), i = T.findIndex(([s])=> s >= g);
  const [s1, k1] = T[i], [s0, k0] = T[Math.max(0, i - 1)];
  return s1 === s0 ? k1 : k0 + (k1 - k0) * (g - s0) / (s1 - s0);
}
function playRowsNoteText(v){ return v === 'any' ? TX('ui.play-rows-any-note') : TX('ui.play-rows-own-note'); }
function hqHitBigVfx(el, dmg){
  if(!el) return;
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
  el.classList.remove('hq-hit-flash-big', 'hq-hit-flash-small'); void el.offsetWidth;
  el.classList.add(flash);
  setTimeout(()=> el.classList.remove(flash), 560);
  const burst = document.createElement('div');
  burst.className = 'fx-burst hit-burst hq-hit-burst hq-burst-t' + tier;
  burst.textContent = '💥';
  el.appendChild(burst);
  setTimeout(()=> burst.remove(), 560);
  pl2BrambleHitFx(el, tier);
  if(tier >= 3) playEarthquake(tier);
}
function fx7Run(el, ms, build){
  if(!el || !el.isConnected || !fxAtLeast('low') || !el.animate) return;
  const r = ui23Rect(el.getBoundingClientRect()); if(!r) return;
  const calm = reducedMotion() || !fxAtLeast('med'), host = fxHostAt(el, ms, r), dir = host.dataset.row === 'enemy' ? 1 : -1;
  const add = (cls, css, frames, o)=>{ o = o || {}; if(calm && !o.still) return;
    const i = document.createElement('i'); i.className = 'fx7 fx7-' + cls; if(css) i.style.cssText = css; host.appendChild(i);
    i.animate(calm ? [{opacity:0}, {opacity:o.peak || .85, offset:.3}, {opacity:0}] : frames, {duration:calm ? 800 : o.ms || 800, delay:calm ? 0 : o.delay || 0, easing:o.ease || 'ease-out', fill:'forwards'}); };
  build(add, r, dir); }
function rockSolidVfx(el){ fx7Run(el, 1100, (add, r)=>{ add('rim', '--c:#9a8e7a;', [{opacity:0, transform:'scale(1.06)'}, {opacity:.95, transform:'scale(1)', offset:.3}, {opacity:.4, offset:.7}, {opacity:0}], {still:true, ms:900, peak:.75});
  for(let i = 0; i < 5; i++){ const x = r.width*(.14 + i*.17), fall = r.height*(.5 + (i % 3)*.12), b = 10 + (i % 2)*6;
    add('pebble', `left:${x}px; top:${r.height*.06}px; width:${6 + (i % 3)*2}px; height:${5 + (i % 3)*2}px;`, [FX7_C(0, 0, 1, 0), Object.assign(FX7_C((i - 2)*3, fall, 1, 1), {offset:.45, easing:'cubic-bezier(.5,0,.9,.6)'}), Object.assign(FX7_C((i - 2)*5, fall - b, 1, 1), {offset:.62}), FX7_C((i - 2)*6, fall, 1, 0)], {ms:760, delay:i*50}); }
  add('ring', `left:${r.width/2 - 30}px; top:${r.height - 14}px; --c:#b8ad98;`, [FX7_C(0, 0, .3, .8), FX7_C(0, 0, 1.9, 0)], {ms:600, delay:260}); }); }
function fx9GuardCls(c){ const up = fx9GuardUp(c), was = fx9GuardMem(c, up), anim = was !== up && fxLevel() !== 'none';
  return (up ? '' : 'guard-down') + (anim ? (up ? ' gp-rise' : ' gp-fall') : ''); }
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
function enemyPitchSlotFx(cardHTML, at, opts){
  opts = opts || {};
  let landed = false; const land = ()=>{ if(landed) return; landed = true; try{ opts.onLand && opts.onLand(); }catch(e){} };
  if(!at || !document.body.animate){ land(); return; }
  const k = 1 / Math.max(0.25, Number(opts.speed) || 1), w = opts.w || 60, h = Math.round(w * 1.25), lift = Math.round(h * 0.55);
  const host = document.createElement('div'); host.className = 'enemy-pitch-slot-fx'; host.setAttribute('aria-hidden', 'true');
  host.style.cssText = `position:fixed; left:${at.x - w/2}px; top:${at.y - h}px; width:${w}px; height:${h}px; pointer-events:none; z-index:10040;`;
  const slot = document.createElement('div'); slot.className = 'eps-slot'; host.appendChild(slot);
  const card = document.createElement('div'); card.className = 'eps-card';
  card.innerHTML = cardHTML || '<div class="card-tile"></div>';
  const tile = card.firstElementChild; if(tile){ tile.style.width = '100%'; tile.style.height = '100%'; tile.style.margin = '0'; tile.style.boxSizing = 'border-box'; }
  host.appendChild(card); document.body.appendChild(host);
  const T = 1500 * k;
  slot.animate([{opacity:0, transform:'scale(.9)'}, {opacity:1, transform:'scale(1)', offset:.16}, {opacity:1, transform:'scale(1)', offset:.74}, {opacity:0, transform:'scale(1.04)'}], {duration:T, easing:'ease-out', fill:'both'});
  card.animate([
    {transform:`translateY(${-lift}px) rotate(-6deg) scale(1.06)`, opacity:0, filter:'brightness(1)', offset:0},
    {transform:`translateY(${-lift}px) rotate(-4deg) scale(1.06)`, opacity:1, filter:'brightness(1)', offset:.2},
    {transform:'translateY(0) rotate(0deg) scale(1)', opacity:1, filter:'brightness(1)', offset:.42, easing:'ease-out'},
    {transform:'translateY(0) rotate(0deg) scale(1.04, .95)', opacity:1, filter:'brightness(1)', offset:.47},
    {transform:'translateY(0) rotate(0deg) scale(1)', opacity:1, filter:'brightness(1)', offset:.54},
    {transform:'translateY(0) rotate(0deg) scale(1)', opacity:1, filter:'brightness(1.35)', offset:.68},
    {transform:'translateY(0) rotate(0deg) scale(.96)', opacity:0, filter:'brightness(1.6)', offset:.9},
    {transform:'translateY(0) rotate(0deg) scale(.96)', opacity:0, filter:'brightness(1.6)', offset:1},
  ], {duration:T, easing:'cubic-bezier(.45,0,.55,1)', fill:'both'});
  setTimeout(()=>{ slot.classList.add('is-hit'); }, T * 0.44);
  setTimeout(()=>{
    land();
    const g = opts.gain;
    if(g){ const t = document.createElement('div'); t.className = 'eps-gain'; t.setAttribute('aria-hidden', 'true'); t.innerHTML = `+${g.amount} ${g.glyph}${g.name ? `<small>${escapeHtml(g.name)}</small>` : ''}`;
      t.style.left = at.x + 'px'; t.style.top = (at.y - h/2) + 'px'; document.body.appendChild(t);
      t.animate([{transform:'translate(-50%,-30%) scale(.5)', opacity:0}, {transform:'translate(-50%,-60%) scale(1.15)', opacity:1, offset:.22}, {transform:'translate(-50%,-80%) scale(1)', opacity:1, offset:.7}, {transform:'translate(-50%,-130%) scale(.95)', opacity:0}], {duration:1100 * k, easing:'ease-out', fill:'both'}).onfinish = ()=> t.remove();
      setTimeout(()=> t.remove(), 1400 * k + 200); }
  }, T * 0.88);
  setTimeout(()=> host.remove(), T + 80);
}
function dnLogNum(n, ev, mods){ ev = ev || {}; const md = mods !== undefined ? mods : (ev.mods || (ev.bulwark > 0 ? ['armor'] : null)), blocked = !!(ev.armorBlocked || ev.bulwark > 0) && mods === undefined;
  const mk = dnModKey(md, blocked, n), crit = !!ev.crit && !ev.ambush && !(blocked && !(n > 0));
  return (crit ? DN_CRIT_MARK : '') + n + (mk ? DN_MOD_GLYPH[mk] : ''); }
function ui32VenomOnly(ev){
  const m = matchState; if(!m || !ev || ev.sweep || (ev.dmg || 0) > 0 || ev.armorBlocked) return 0;
  const conv = ev.elementalConvert === 'poison' ? (Number(ev.elementalAmount) || 0) : 0;
  const e = (getCardDefs()[ev.attDefId] || {}).effects || {}; const skill = (Number(e.poison) || 0) + (!e.poison && e.venomous ? (e.venomous === true ? 2 : Math.max(0, Number(e.venomous) || 0)) : 0) + (e.rabid ? (e.rabid === true ? 2 : Math.max(0, Number(e.rabid) || 0)) : 0);
  const through = (Number(ev.elementalAmount) || 0) > 0;
  const rc = m.replayCards && m.replayCards[ev.targetUid]; if(!rc || !(rc.hp > 0)) return 0;
  const tdf = getCardDefs()[rc.defId || ev.targetDefId] || {}; if((tdf.archetypes || []).includes('Structure')) return 0;
  return conv + (through ? skill : 0);
}
function castleShotMs(ev){
  if(!ev || ev.type !== 'hit' || ev.attDefId !== 'castle' || !ev.ranged) return null;
  return Math.max(60, Math.round(440 / ((matchState && matchState.speedMult) || 1)));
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
function funkyStamp(events, m){
  const mult = Math.max(1, (m && m.speedMult) || 1); let head = null, i = 0; const V = window.FX && FX.V, live = V && V.FUNKY_WARP_MS && !reducedMotion() && fxAtLeast('low');
  (events || []).forEach(ev=>{ if(!ev || ev.field !== 'funkySpores') return; if(ev.type === 'fieldTick' && ev.uid == null){ head = ev; head._funky = []; i = 0; return; }
    const uid = ev.uid != null ? ev.uid : ev.targetUid; if(!head || uid == null) return; head._funky.push({uid, colour: ev.colour});
    if(live) ev._fxGap = Math.round((V.FUNKY_WARP_MS + V.SPORE_ARC_MS + i*90) / mult); i++; });
}
function fieldTickRowKey(ev, r){
  if(ev && ev.type === 'boonFire') return 'boon';
  if(ev && ev.type === 'bossGimmick') return bossGimmickRowKey(ev.gimmick);
  if(ev && ev.type === 'statusFx') return ev.kind === 'frostbite' ? 'frostbite' : ev.kind === 'surge' ? 'bossSurge' : null;
  if(ev && ev.type === 'lumber' && ev.fieldKind) return 'fk-' + ev.fieldKind;
  if(ev && ev.type === 'lumber') return ev.cause === 'windfall' ? 'windfall' : null;
  if(ev && ev.type === 'roundStart') return r && r.enemyOre && (ev.round | 0) >= 2 ? 'enemyOre' : null;
  if(ev && ev.type === 'tide') return ev.moonpull ? null : r && r.highTide ? 'highTide' : 'tide';
  if(ev && ev.type === 'evaded') return ev.reason === 'canopy' ? (r && r.canopy ? 'canopy' : 'undergrowth') : ev.reason === 'sandstorm' ? 'sandstorm' : ev.reason === 'ashy' ? (r && r.ashy ? 'ashy' : 'ashyAfter') : null;
  if(ev && ev.type === 'hit' && (ev.tallGrass || ev.laneBonus > 0)) return ev.tallGrass ? 'tallGrass' : (ev.lane === 'bishop' || (ev.lane !== 'rook' && r && r.bishopPath)) ? 'bishopPath' : 'rookRow';
  if(!ev || ev.type !== 'fieldTick') return null; const f = ev.field;
  if(f === 'fieldKind') return 'fk-' + ev.fk;
  if(f === 'quicksandSink') return 'quicksand';
  if(f === 'scorched') return 'eruption';
  if(f === 'wildfire' || f === 'wildfireSweep') return 'wildfire';
  if(f === 'comet' || f === 'cometRain' || f === 'eruptionReset') return 'eruption';
  if(f === 'eruption' || f === 'lavaTide' || f === 'petrify') return volcanoRulesOn(r) ? f : 'eruption';
  if(f === 'frozen') return 'frost';
  if(f === 'leylines') return 'leylines3';
  if(f === 'ashy') return 'ashyAfter';
  if(f === 'thunderHit') return 'thunderstorm';
  if(f === 'icefallHit') return 'icefall';
  if(f === 'stalactiteHit') return 'stalactites'; if(f === 'timberfallHit') return 'timberfall';
  return f;
}
function bossGimmickVfx(ev){
  const m = matchState; if(!m || !ev) return; const g = bossGimmickDefOf(ev.gimmick); if(!g) return;
  if(!(m.fxLib) && markFieldRow(bossGimmickRowKey(ev.gimmick))){ const p = document.getElementById('fieldCondCard'); if(p){ p.classList.add('has-new'); try{ fxHook('fieldReveal', p); }catch(e){} } }
  envCardsFire([ev], m);
  fxBatchVfx(ev);
  if(ev.hq){ const side = ev.side, hq = hqTileEl(side); if(m.displayHqShield && m.displayHqShield[side] != null) m.displayHqShield[side] = Math.max(0, m.displayHqShield[side] + (ev.shield || 0) - (ev.shieldLost || 0));
    try{ castleShieldSync(side); }catch(e){} if(hq) try{ floatText(hq, g.icon + ' ' + (ev.shield ? '+' + ev.shield : '−' + (ev.shieldLost || 0)) + '🛡️', ev.shield ? 'buff' : 'debuff'); }catch(e){} return; }
  if(ev.nap){ (ev.uids || []).forEach(u=>{ const rc = m.replayCards && m.replayCards[u]; if(rc) rc.asleep = Math.max(rc.asleep || 0, 1); const el = boardCardEl(u); if(el) try{ floatText(el, '💤', 'debuff'); updateCardStatusDisplay(u); }catch(e){} }); return; }
  const rc = m.replayCards && m.replayCards[ev.uid], el = boardCardEl(ev.uid);
  if(rc){ if(ev.dmg) rc.hp = Math.max(0, (rc.hp || 0) - ev.dmg); if(ev.heal) rc.hp = Math.min(rc.maxHp || rc.hp + ev.heal, (rc.hp || 0) + ev.heal);
    if(ev.freeze) rc.frozen = (rc.frozen || 0) + ev.freeze; if(ev.stun) rc.stunned = Math.max(rc.stunned | 0, 1); if(ev.blind) rc.blind = Math.max(rc.blind || 0, 1); if(ev.tangled) rc.tangled = Math.max(rc.tangled || 0, 1); }
  try{ updateCardHpDisplay(ev.uid); updateCardStatusDisplay(ev.uid); }catch(e){}
  if(!el) return;
  try{ if(ev.dmg) dnFloat(el, ev.dmg, {type:'physical'}); else if(ev.heal) floatText(el, g.icon + ' +' + ev.heal, 'heal'); else floatText(el, g.icon + ' ' + TX('ui.c11-' + ev.gimmick + '-name'), 'debuff'); }catch(e){}
  el.classList.add('boon-touched'); setTimeout(()=> el.classList.remove('boon-touched'), 900);
}
function fieldGapMaxMs(events){ let g = 0; (events || []).forEach(ev=>{ if(ev && ev._fxGap > g) g = ev._fxGap; }); return g; }
function castleThrowVfx(fromEl, toEl, glyph, landMs){
  if(!fromEl || !toEl || reducedMotion()) return;
  const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect(); if(!a.width || !b.width) return;
  const p0 = {x:a.left + a.width/2, y:a.top + a.height*0.3}, p1 = {x:b.left + b.width/2, y:b.top + b.height/2}, mid = {x:(p0.x + p1.x)/2, y:(p0.y + p1.y)/2 - 26};
  const p = document.createElement('div'); p.className = 'projectile castle-throw'; p.textContent = glyph || '🧪'; p.setAttribute('aria-hidden', 'true');
  p.style.cssText = 'font-size:28px; left:0; top:0; transition:none; opacity:0;'; document.body.appendChild(p);
  const fl = Math.max(80, Math.min(landMs, Math.round(330 / ((matchState && matchState.speedMult) || 1)))), t0 = performance.now() + Math.max(0, landMs - fl);
  const step = ()=>{ const k = Math.max(0, Math.min(1, (performance.now() - t0)/fl)), q = 1 - k;
    p.style.transform = `translate(${(q*q*p0.x + 2*q*k*mid.x + k*k*p1.x - 14).toFixed(1)}px, ${(q*q*p0.y + 2*q*k*mid.y + k*k*p1.y - 14).toFixed(1)}px) rotate(${(k*160 - 20).toFixed(0)}deg)`;
    p.style.opacity = performance.now() < t0 ? '0' : '1';
    if(k < 1) requestAnimationFrame(step); else p.remove(); };
  requestAnimationFrame(step); setTimeout(()=> p.remove(), landMs + 400);
}
function skillFxOnce(key){ const m = matchState, k = (m ? m.round : 0) + ':' + key; if(skillFxSeen.has(k)) return false; if(skillFxSeen.size > 400) skillFxSeen.clear(); skillFxSeen.add(k); return true; }
function ninthPassVfx(ev){
  if(!ev || !matchState) return; const F = window.SkillFX;
  if(ev.type === 'bolt'){
    const am = animMs(); matchState.pendingBolt = {uid: ev.uid, element: ev.element};
    if(ev.element === 'shock') return;
    const from = boardCardEl(ev.uid) || hqTileEl(ev.side), to = ev.targetUid != null ? boardCardEl(ev.targetUid) : hqTileEl(ev.targetSide);
    try{ SoundKit.launch(); }catch(e){}
    if(window.FX && FX.H && FX.H.boltShot && fxLevel() !== 'none' && !reducedMotion() && from && to) FX.H.boltShot(from, to, {element: ev.element, spitfire: ev.key === 'spitfire', total: am.windup + am.projectile, uid: ev.uid});
    else if(F && F.boltGlob && fxLevel() !== 'none') F.boltGlob(from, to, {element: ev.element, flight: am.windup + am.projectile});
    else if(to) setTimeout(()=> spawnProjectile(from, to, '●'), am.windup);
    if(ev.element === 'poison' && to) setTimeout(()=>{ try{ floatText(to, `🐍 +${ev.amount} ☠`, 'debuff'); }catch(e){} }, am.windup + am.projectile);
    return;
  }
  if(ev.type === 'arrow') matchState.pendingBolt = null;
  if(ev.type === 'statusFx' && (ev.kind === 'chilli' || ev.kind === 'chilliBurn')){
    const t = boardCardEl(ev.targetUid);
    if(ev.kind === 'chilliBurn'){ const rc = matchState.replayCards && matchState.replayCards[ev.targetUid]; if(rc) rc.hp = Math.max(0, (rc.hp||0) - (ev.amount||0)); try{ updateCardHpDisplay(ev.targetUid); }catch(e){} }
    if(t && F && F.chilliHeat && !reducedMotion() && fxAtLeast('med')) F.chilliHeat(t, {burn: ev.kind === 'chilliBurn'});
  }
  if(ev.type === 'statusFx' && ev.kind === 'bloodlust'){
    const t = boardCardEl(ev.attUid);
    if(t && F && F.bloodlustPulse && !reducedMotion() && fxAtLeast('low')) F.bloodlustPulse(t, {full: ev.total != null && ev.total >= ev.max});
  }
}
function tiles1Hidden(by){ const m = matchState; return by != null && !!m && by !== viewerHandPid(m); }
function eqVfx(ev){
  if(ev.type === 'equipReady'){ const el = boardCardEl(ev.uid); if(el) floatText(el, `⚒️ +${ev.attack}/+${ev.health}`, 'buff'); }
  else if(ev.type === 'floorTick' && ev.dmg > 0){ const el = boardCardEl(ev.uid); if(el) dnFloat(el, ev.dmg, {type: ev.dmgType, mods: ev.mods}); }
  else if(ev.type === 'floorTick' && ev.poison > 0){ const el = boardCardEl(ev.uid); if(el) floatText(el, `${EQ_FLOOR_ICON[ev.kind] || ''} ☠${ev.poison}`, 'poison'); }
  else if(ev.type === 'floorSlide'){ const el = boardCardEl(ev.uid); if(el) floatText(el, '⛸️', 'buff'); }
  else if(ev.type === 'floorTick' && (ev.action === 'status' || ev.action === 'wait')){ const el = boardCardEl(ev.uid); if(el) floatText(el, `${EQ_FLOOR_ICON[ev.kind] || ''} ${ev.status === 'wet' ? '💧' : ev.status === 'confused' ? '😵‍💫' : '⏳+' + (ev.wait || 1)}`, 'debuff');
    if(el && ev.kind === 'mud' && ev.action === 'wait'){ cd1MudSplat(el); try{ SoundKit.at(el, ()=> SoundKit.mudSplat()); }catch(e){} } }
  else if(ev.type === 'floorSet' && !(ev.hidden && tiles1Hidden(ev.side === 'B' ? 2 : 1))){ const el = w2CellEl(ev.pid, ev.slot) || boardCardEl((tiles1UnitAt(ev.pid, ev.slot) || {}).uid); if(el && fxAtLeast('low')) floatText(el, EQ_FLOOR_ICON[ev.kind] || '⚠️', 'buff'); }
  else if(ev.type === 'floorEnd' && ev.why === 'wind'){ const el = w2CellEl(ev.pid, ev.slot) || boardCardEl((tiles1UnitAt(ev.pid, ev.slot) || {}).uid); if(el && fxAtLeast('low')) floatText(el, '🌬️', 'buff'); try{ SoundKit.swipeTone(); }catch(e){} }
}
function eq2HpBarHTML(c, d){
  if(!VIS3_UNIT_HPBAR) return '';
  const p = eq2HpParts(c, d); if(!(p.bonus > 0) && !(p.temp > 0)) return '';
  const pc = x=> (Math.max(0, x) / p.total * 100).toFixed(1) + '%';
  const tip = [TX('ui.eq2-hp-line', {hp: p.hp, max: p.max}), p.bonus > 0 ? TX('ui.eq2-hp-bonus', {n: p.bonus}) : '', p.temp > 0 ? TX('ui.eq2-hp-temp', {n: p.temp}) : ''].filter(Boolean).join(' · ');
  return `<span class="eq2-hpbar" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}"><i class="eq2-hb-base" style="width:${pc(Math.min(p.hp, p.base))}"></i><i class="eq2-hb-bonus" style="width:${pc(p.hp - p.base)}"></i><i class="eq2-hb-temp" style="width:${pc(p.temp)}"></i></span>`;
}
function eq2Vfx(ev){
  if(!ev || !matchState) return; const fl = (el, t, cls)=>{ if(el) try{ floatText(el, t, cls); }catch(e){} }, snd = k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} };
  const defs = getCardDefs();
  switch(ev.type){
    case 'equip': { const rc = eq2Rc(ev.uid); if(rc){ rc.equipment = ev.equipDefId; rc.equipOn = !ev.pending; rc.equipDur = ev.dur != null ? ev.dur : null; } eq2Refresh(ev.uid); return; }
    case 'equipReady': { const rc = eq2Rc(ev.uid); if(rc) rc.equipOn = true; eq2Refresh(ev.uid); return; }
    case 'equipWear': { const rc = eq2Rc(ev.uid); if(rc) rc.equipDur = ev.dur; eq2Refresh(ev.uid);
      const el = boardCardEl(ev.uid), u = el && el.querySelector('.eq-under'); if(u){ u.classList.remove('eq2-wear'); void u.offsetWidth; u.classList.add('eq2-wear'); }
      if(ev.why !== 'hit') fl(el, `🧪 −${ev.n}${(defs[ev.equipDefId] || {}).icon || '⚒️'}`, 'debuff'); return; }
    case 'equipCrack': { if(ev.uid == null) return; const rc = eq2Rc(ev.uid); if(rc){ rc.equipLives = ev.lives; if(ev.dur != null) rc.equipDur = ev.dur; }
      const el = boardCardEl(ev.uid), u = el && el.querySelector('.eq-under'); if(u){ u.classList.remove('eq2-wear'); void u.offsetWidth; u.classList.add('eq2-wear'); }
      fl(el, TX('ui.e10-crack-float'), 'debuff'); snd('lockBreak'); eq2Refresh(ev.uid); return; }
    case 'equipBreak': { const rc = eq2Rc(ev.uid); if(rc){ rc.equipment = null; rc.equipOn = false; rc.equipDur = null; rc.equipLives = null; if(ev.atk != null) rc.atk = ev.atk; if(ev.hp != null) rc.hp = ev.hp; if(ev.maxHp != null) rc.maxHp = ev.maxHp; }
      const el = boardCardEl(ev.uid); eq2Shatter(el, (defs[ev.equipDefId] || {}).icon); fl(el, TX('ui.eq2-break'), 'debuff'); snd('lockBreak');
      try{ updateCardAtkDisplay(ev.uid); updateCardHpDisplay(ev.uid); }catch(e){} eq2Refresh(ev.uid); return; }
    case 'equipDrop': { const rc = eq2Rc(ev.fromUid); if(rc){ rc.equipment = null; rc.equipOn = false; rc.equipDur = null; } return; }
    case 'tempSoak': { const rc = eq2Rc(ev.uid); if(rc){ if(ev.pool === 'shell') rc.tempHp = ev.left; else rc.tempHpR = ev.left; } eq2Refresh(ev.uid);
      { const m = matchState, am = animMs(), at = m && m.resolving ? am.windup + am.impactPad : 0; setTimeout(()=>{ try{ updateCardStatusDisplay(ev.uid); }catch(e){} }, at); }
      return; }
    case 'dive': { const el = boardCardEl(ev.attUid); if(ev.strike){ en7Strike(ev); return; }   if(el){ el.classList.remove('eq2-diving'); void el.offsetWidth; el.classList.add('eq2-diving'); setTimeout(()=> el.classList.remove('eq2-diving'), 700); }
      fl(el, TX('ui.eq2-dive-float', {n: ev.bonus}), 'quick'); snd('featherFlutter'); return; }
    case 'parasiteAttach': { const rc = eq2Rc(ev.targetUid); if(rc) rc.parasite = {uid: ev.uid, defId: ev.defId, atk: ev.atk, hp: ev.hp, maxHp: ev.maxHp, wait: ev.wait};
      eq2Refresh(ev.targetUid); const el = boardCardEl(ev.targetUid); fl(el, (defs[ev.defId] || {}).icon || '🪱', 'debuff'); if(el){ el.classList.remove('eq2-hooked'); void el.offsetWidth; el.classList.add('eq2-hooked'); } snd('drip'); return; }
    case 'parasiteDrain': { const rc = eq2Rc(ev.targetUid); if(rc){ rc.hp = Math.max(0, (rc.hp || 0) - (ev.dmg || 0)); if(rc.parasite) rc.parasite.hp = ev.hp; }
      const el = boardCardEl(ev.targetUid); try{ updateCardHpDisplay(ev.targetUid); }catch(e){} if(el && ev.dmg > 0) try{ dnFloat(el, ev.dmg, {type: 'physical', mods: ev.mods}); }catch(e){}
      const p = el && el.querySelector('.eq2-para'); if(p){ p.classList.remove('eq2-feed'); void p.offsetWidth; p.classList.add('eq2-feed'); } eq2Refresh(ev.targetUid); return; }
    case 'parasiteDrop': { const rc = eq2Rc(ev.hostUid); if(rc) rc.parasite = null; return; }
    case 'raidStrike': { const el = ev.uid != null ? boardCardEl(ev.uid) : hqTileEl('A'), from = hqTileEl('B');
      if(from && el && fxAtLeast('low')) try{ spawnProjectile(from, el, '🦑'); }catch(e){}
      if(ev.guard){ fl(el, '🦺', 'buff'); const a = boardCardEl(ev.aimUid); fl(a, TX('ui.eq2-guarded'), 'quick'); }
      if(el && ev.uid != null && ev.dmg > 0) try{ dnFloat(el, ev.dmg, {type: 'physical', mods: ev.mods}); }catch(e){} snd('konk'); return; }
  }
  if(ev.type === 'statusFx' && ev.kind === 'bolster'){ const rc = eq2Rc(ev.targetUid), was = rc ? rc.tempHpR || 0 : 0; if(rc) rc.tempHpR = ev.amount; eq2Refresh(ev.targetUid);
    if(!was) fl(boardCardEl(ev.targetUid), `🫧 +${ev.amount}`, 'buff'); }
}
function eq2HeldParasiteUid(){
  const m = matchState; if(!m || m.over || m.resolving || !m.engine || !m.engine.isParasiteDef) return null; const pl = m.players && m.players[viewerHandPid(m)]; if(!pl) return null; const defs = getCardDefs();
  const pick = uid=>{ const hc = uid != null && pl.hand.find(h=> h.uid === uid); return hc && m.engine.isParasiteDef(defs[hc.defId]) ? hc.uid : null; };
  const el = document.querySelector('#handStrip .card-tile.dragging') || (typeof bwPressedCard !== 'undefined' && bwPressedCard && bwPressedCard.isConnected ? bwPressedCard : null);
  const fromEl = el ? pick(Number(el.getAttribute('data-handuid'))) : null; return fromEl != null ? fromEl : pick(m.selectedUid);
}
function sk2StatusBadges(c, badges){
  const e = ((getCardDefs()[c.defId] || {}).effects) || {};
  const b = sk2Val(c, 'sk2Berries'), sc = sk2Val(c, 'sk2Scavenge'), sv = sk2Val(c, 'sk2Salvage');
  if(b > 0) badges.push(`<span class="abadge sk2-berries" title="${escapeAttr(TX('ui.sk2-berries-tip', {n: b, b: SK2_UI.foragingBerries}))}">🫐${b}</span>`);
  if(sc > 0) badges.push(`<span class="abadge sk2-scavenge" title="${escapeAttr(TX('ui.sk2-scavenge-tip', {n: sc, m: sk2ScavengeEvery(e)}))}">🦝${sc}</span>`);
  if(sv > 0) badges.push(`<span class="abadge sk2-salvage" title="${escapeAttr(TX('ui.sk2-salvage-tip', {n: sv, m: sk2SalvageEvery(e)}))}">🏚️${sv}</span>`);
}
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
function EN3_STACK_DROP_MS(){ return Math.max(160, Math.round(520 / ((matchState && matchState.speedMult) || 1))); }
function en6LogText(ev, nm){
  if(!ev) return null;
  if(ev.type === 'statusFx' && ev.kind === 'hibernate') return {cls:'', text:TX(ev.on ? 'ui.en6-log-hib-on' : 'ui.en6-log-hib-off', {name: nm(ev.targetDefId)})};
  if(ev.type === 'heal' && ev.cause === 'hibernate') return {cls:'heal', text:TX('ui.en6-log-hib-heal', {name: nm(ev.targetDefId), n: ev.amount})};
  if(ev.type === 'season') return {cls:'gold', text:TX('ui.en6-log-season', {season: en6SeasonName(ev.season)})};
  if(ev.type === 'brambleShot') return {cls:'', text:TX(ev.targetSide === 'B' ? 'ui.en6-log-bramble-foe' : 'ui.en6-log-bramble-you', {name: nm(ev.defId), d: ev.amount})};
  return null;
}
function fx1206Cue(name, at){ try{ const S = fx1206Install(SoundKit); if(S && typeof S[name] === 'function'){ if(at && S.at) S.at(at, ()=> S[name]()); else S[name](); } }catch(e){} }
function fx1206Look(kind, a, b, o){
  o = o || {}; if(!FX1206[kind] || !document.body.animate || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  const sp = Math.max(1, o.speed || 1), lo = o.level === 'low', pip = fx1206Pip(a, kind);
  const box = e=>{ if(e && e.x != null && !e.getBoundingClientRect) return {x:e.x, y:e.y, w:44, h:55, bot:e.y + 27};
    const t = (e && e.querySelector && e.querySelector('.card-tile')) || e, r = t && t.getBoundingClientRect ? t.getBoundingClientRect() : null; return r && r.width ? {x:r.left + r.width/2, y:r.top + r.height/2, w:r.width, h:r.height, bot:r.bottom} : null; };
  const pop = d=>{ const p = !o.noPip && fx1206At(a, pip); if(!p) return; fx1206Later(()=> fx1206Squash(pip, sp), d); fx1206Ring(p.x, p.y, kind, lo ? 1.6 : 2.3, 380/sp, d); };
  const chips = (c, y, n, d)=>{ for(let i = 0; i < n; i++){ const g = -Math.PI*(.12 + .76*i/Math.max(1, n - 1)), R = c.w*(.38 + (i % 2)*.16);
    fx1206Node('fx1206-chip', c.x, y, [{transform:'translate(0,0) rotate(0deg)', opacity:0}, {transform:'translate(0,0) rotate(0deg)', opacity:1, offset:.1}, {transform:`translate(${(Math.cos(g)*R).toFixed(1)}px, ${(Math.sin(g)*R*.7 - 4).toFixed(1)}px) rotate(${i % 2 ? 160 : -140}deg)`, opacity:0}], 420/sp, d + i*20/sp); } };
  const rise = (cls, x, y, n, ms, d, up)=>{ for(let i = 0; i < n; i++) fx1206Node(cls, x + (i - (n - 1)/2)*9, y, [{transform:'translateY(0) scale(.5)', opacity:0}, {transform:'translateY(-6px) scale(1)', opacity:1, offset:.3}, {transform:`translateY(${-(up || 24) - i*5}px) scale(.6)`, opacity:0}], ms/sp, d + i*50/sp); };
  if(kind === 'forge'){ pop(0);
    if(!lo && window.FX && FX.V && FX.V.repairSparks) FX.V.repairSparks(a, {level:o.level, speed:sp});
    if(b && window.SkillFX && SkillFX.lootArc) fx1206Later(()=>{ if(a.isConnected && b.isConnected) SkillFX.lootArc(a, b, {glyph:'🗡️', n:1}); }, 240/sp); return; }
  if(kind === 'excavate'){ pop(0); const c = box(b); if(!c) return;
    fx1206Ring(c.x, c.bot - c.h*.06, kind, 2.6, 520/sp, 0, true); if(!lo){ fx1206Ring(c.x, c.bot - c.h*.06, kind, 1.8, 520/sp, 120/sp, true); chips(c, c.bot - c.h*.1, 5, 40/sp); }
    const t = fx1206Node('fx1206-fossil', c.x, c.y, [{opacity:.92}, {opacity:.92, offset:.35}, {opacity:0}], 680/sp, 0); t.style.width = c.w + 'px'; t.style.height = c.h + 'px'; return; }
  if(kind === 'skyfall'){ pop(0); const c = box(b); if(!c) return;
    const imp = Math.max(0, o.impact || 0), fall = Math.max(160, Math.min(imp || 380/sp, 380/sp)), t0 = Math.max(0, imp - fall), H = Math.min(c.y + 40, 260), dx = (c.w*.2).toFixed(0);
    const sh = fx1206Node('fx1206-shadow', c.x, c.bot - 8, [{transform:'scale(.2)', opacity:0}, {transform:'scale(1)', opacity:.7, offset:.9}, {transform:'scale(1.1)', opacity:0}], fall + 90, t0, '', 'ease-in'); sh.style.width = (c.w*.8).toFixed(0) + 'px';
    fx1206Node('fx1206-rock', c.x, c.y, [{transform:`translate(${dx}px, ${-H}px) rotate(0deg)`, opacity:0}, {transform:`translate(${dx*.85}px, ${(-H*.85).toFixed(0)}px) rotate(30deg)`, opacity:1, offset:.12},
      {transform:'translate(0,0) rotate(220deg)', opacity:1, offset:.95}, {transform:'translate(0,0) rotate(230deg) scale(.5)', opacity:0}], fall + 30, t0, '', 'cubic-bezier(.55,0,.9,.6)');
    fx1206Ring(c.x, c.bot - c.h*.1, kind, 2.6, 460/sp, t0 + fall, true); if(!lo){ fx1206Ring(c.x, c.y, kind, 1.9, 360/sp, t0 + fall); chips(c, c.y, 5, t0 + fall); } return; }
  if(kind === 'kinRally' || kind === 'armourer' || kind === 'grant'){
    const p = o.toAlly ? fx1206At(a, pip) : box(b), q = o.toAlly ? box(b) : fx1206At(a, pip); if(!p || !q) return; const dx = q.x - p.x, dy = q.y - p.y, T = 300/sp;
    fx1206Node('fx1206-spark', p.x, p.y, [{transform:'translate(0,0) scale(.5)', opacity:0}, {transform:'translate(0,0) scale(1.3)', opacity:1, offset:.15}, {transform:`translate(${(dx*.5).toFixed(1)}px, ${(dy*.5 - 22).toFixed(1)}px) scale(1)`, opacity:1, offset:.55},
      {transform:`translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(.7)`, opacity:0}], T, 0, '', 'ease-in-out').style.setProperty('--c', FX1206[kind].c);
    if(o.toAlly) fx1206Ring(q.x, q.y, kind, lo ? 1.6 : 2.3, 380/sp, T*.9); else pop(T*.9);
    const c = kind === 'armourer' && !lo ? box(b) : null;
    if(c){ const g = fx1206Node('fx1206-glint', c.x, c.y, [{opacity:0}, {opacity:1, offset:.15}, {opacity:1, offset:.8}, {opacity:0}], 440/sp, T*.9); g.style.width = c.w + 'px'; g.style.height = c.h + 'px';
      const bar = document.createElement('i'); g.appendChild(bar); try{ bar.animate([{transform:'translateX(-120%) skewX(-18deg)'}, {transform:`translateX(${(c.w*1.2).toFixed(0)}px) skewX(-18deg)`}], {duration:440/sp, delay:T*.9, easing:'ease-out', fill:'both'}); }catch(e){} }
    return; }
  if(kind === 'heavyMetal'){ pop(0); const p = fx1206At(a, pip); if(!p) return;
    const y = p.y - p.h/2 - 9;
    fx1206Node('fx1206-tick', p.x, y, [{transform:'translateY(-26px) scale(1.5)', opacity:0, easing:'cubic-bezier(.4,0,.6,1.6)'}, {transform:'translateY(0) scale(1.1, .9)', opacity:1, offset:.22, easing:'ease-out'},
      {transform:'translateY(-2px) scale(1)', opacity:1, offset:.6, easing:'ease-in'}, {transform:`translateY(${lo ? -16 : -26}px) scale(.9)`, opacity:0}], 900/sp, 0, '+1' + (o.ore === 'metal' ? '🔩' : '🪨'), 'linear');
    if(!lo){ fx1206Ring(p.x, y + 8, kind, 2, 320/sp, 190/sp, true); chips({x:p.x, w:Math.max(26, p.w)}, y + 6, 3, 190/sp); } return; }
  if(kind === 'climb'){ const c = box(a); if(!c) return;
    const P = [0, 1, 2].map(i=> ({x:c.x - c.w*.22 + i*c.w*.22, y:c.bot - c.h*(.2 + .26*i)})), D = 900/sp, at = [.12, .42, .72];
    if(lo){ fx1206Ring(P[0].x, P[0].y + 12, kind, 1.8, 380/sp, 0, true); pop(100/sp); return; }
    const kf = [{transform:'translate(0, 6px) scale(.6)', opacity:0}, {transform:'translate(0, 0) scale(1)', opacity:1, offset:at[0]}], xy = (q, dy)=> `${(q.x - P[0].x).toFixed(1)}px, ${(q.y - P[0].y + (dy || 0)).toFixed(1)}px`;
    [1, 2].forEach(i=> kf.push({transform:`translate(${xy({x:(P[i - 1].x + P[i].x)/2, y:(P[i - 1].y + P[i].y)/2}, -12)}) scale(1.05, .95)`, opacity:1, offset:at[i] - .15, easing:'ease-out'}, {transform:`translate(${xy(P[i])}) scale(1)`, opacity:1, offset:at[i]}));
    kf.push({transform:`translate(${xy(P[2], -6)}) scale(.8)`, opacity:0});
    P.forEach((q, i)=>{ fx1206Node('fx1206-hold', q.x, q.y + 13, [{transform:'scaleX(.2)', opacity:0}, {transform:'scaleX(1)', opacity:1, offset:.12}, {transform:'scaleX(1)', opacity:1, offset:.85}, {transform:'scaleX(1)', opacity:0}], D + 200/sp, i*60/sp, '', 'linear');
      fx1206Ring(q.x, q.y + 14, kind, 1.6, 300/sp, D*at[i], true); });
    fx1206Node('fx1206-climber', P[0].x, P[0].y, kf, D, 0, '🧗', 'linear'); pop(D*at[2]); return; }
  if(kind === 'darkness'){ const d = 400/sp; pop(d); const p = fx1206At(a, pip); if(p && !lo) rise('fx1206-mote', p.x, p.y, 3, 460, d, 22); return; }
  if(kind === 'coreEvil'){ const p = box(a); if(!p) return; fx1206Ring(p.x, p.y, kind, 2.4, 460/sp, 0); if(lo) return;
    fx1206Ring(p.x, p.y, kind, 1.6, 420/sp, 120/sp);
    fx1206Node('fx1206-star', p.x, p.y, [{transform:'translateY(4px) scale(.3) rotate(-90deg)', opacity:0}, {transform:'translateY(-6px) scale(1.25) rotate(0deg)', opacity:1, offset:.3}, {transform:`translateY(${-Math.max(26, p.h*.6).toFixed(0)}px) scale(.8)`, opacity:0}], 620/sp, 60/sp, '★');
    rise('fx1206-mote', p.x, p.y, 4, 520, 80/sp, 30); }
}
function fx1206Draws(){ return fxAtLeast('low') && !reducedMotion() && !!document.body.animate && !document.hidden; }
function vfx7Hit(el, dmg, o){
  o = o || {}; if(!el || o.blocked || !(dmg > 0) || !vfx7Draws()) return 0;
  const tier = o.crit ? 3 : (o.hq || dmg >= 8) ? 2 : dmg >= 4 ? 1 : 0; if(!tier) return 0;
  const now = performance.now(); const hq = vfx7HitAt.a; while(hq.length && now - hq[0] > 400) hq.shift(); if(hq.length >= 6) return 0; hq.push(now);
  const rays = tier >= 2 && fxAtLeast('high');
  vfx7Later(el, r=>{ const c = VFX7_HIT_C[o.type] || VFX7_HIT_C.physical, x = r.left + r.width/2, y = r.top + r.height/2, sp = vfx7Speed(), S = v=> `scale(${v})`, big = [0, 2.1, 3, 3.8][tier];
    fx1206Node('fx1206-ring', x, y, [{transform:S(.4), opacity:0}, {transform:S(.9), opacity:1, offset:.2}, {transform:S(big), opacity:0}], 340/sp, 0).style.setProperty('--c', c);
    if(o.crit) fx1206Node('fx1206-ring', x, y, [{transform:S(.3), opacity:0}, {transform:S(.8), opacity:1, offset:.2}, {transform:S(big*1.3), opacity:0}], 420/sp, 70/sp).style.setProperty('--c', '#ffd36a');
    if(rays){ const R = v=> `scale(${v}) rotate(`;
      for(let i = 0; i < (tier === 3 ? 2 : 1); i++) fx1206Node('vfx7-rays', x, y, [{transform:R(.4) + (i*15) + 'deg)', opacity:0}, {transform:R(1) + (i*15 + 10) + 'deg)', opacity:1, offset:.3}, {transform:R(Math.max(1.6, r.width/34)) + (i*15 + 25) + 'deg)', opacity:0}], 320/sp, i*40/sp, '', 'ease-out').style.setProperty('--c', o.crit ? '#ffe28a' : c); } });
  return tier;
}
function cd1Kill(ev){ const rc = ev && ev.type === 'hit' && matchState && matchState.replayCards && matchState.replayCards[ev.targetUid]; return !!(rc && rc.hp > 0 && (ev.dmg || 0) > 0 && rc.hp - ev.dmg <= 0); }
function cd1StopMs(dmg, kill){ return Math.min(90, 60 + Math.max(0, (dmg || 0) - CD1_SLAM_DMG)*4 + (kill ? 15 : 0)); }
function cd1Flash(el, kill){
  const t = (el.querySelector && el.querySelector('.card-tile')) || el; if(!t || !t.animate) return 0;
  const f = document.createElement('span'); f.className = 'cd1-flash'; f.setAttribute('aria-hidden', 'true'); t.appendChild(f);
  const o = kill ? .95 : .85, a = f.animate([{opacity:o}, {opacity:o, offset:.3}, {opacity:0}], {duration: kill ? 150 : 110, easing:'ease-out'});
  a.onfinish = a.oncancel = ()=> f.remove(); setTimeout(()=> f.remove(), 1000);
  return 1;
}
function vfxcRise(age){ const t = Math.min(1, Math.max(0, age/870)); for(let i = 1; i < VFXC_RISE.length; i++){ const [t0, y0] = VFXC_RISE[i - 1], [t1, y1] = VFXC_RISE[i]; if(t <= t1) return y0 + (y1 - y0)*(t - t0)/(t1 - t0); } return 54; }
function vfxcLaneKey(el){ const c = el && el.closest && el.closest('.board-card[data-uid]'); return c ? 'u' + c.getAttribute('data-uid') : el; }
function vfxcLaneY(el){ const a = vfxcLanes.get(vfxcLaneKey(el)); return a && a.length ? a[a.length - 1].y : 0; }
function getMyriadIds(){
  const defs = getCardDefs();
  return getDraftableIds().filter(id=> myriadIncludeLocked || !defs[id].locked);
}
function hideSimRunError(){
  const el = document.getElementById('simRunError'); if(el) el.hidden = true;
}
async function runSimulation(){
  if(simRunning) return;
  hideSimRunError();
  const n = Math.max(1, Math.min(2000000, Number(document.getElementById('nInput').value)||1000));
  if(!simMyriadActive() && !simAnyDeckSize && (deckTotal(simDecks.A)!==DECK_SIZE || deckTotal(simDecks.B)!==DECK_SIZE)){
    showSimRunError(`Both decks must have exactly ${DECK_SIZE} cards each (currently ${deckTotal(simDecks.A)} and ${deckTotal(simDecks.B)}). Use "Set Myriad Deck" instead to test with every unlocked card at once.`);
    return;
  }
  simRunning = true;
  document.getElementById('runBtn').disabled = true;
  const prog = document.getElementById('runProgress'); prog.hidden = false; prog.max = n; prog.value = 0;
  document.getElementById('resultsPanel').hidden = true;
  const cardDefs = getCardDefs();
  const numWorkers = Math.max(1, Math.min(8, navigator.hardwareConcurrency||4));
  const per = Math.ceil(n/numWorkers);
  let blobUrl;
  const finishRun = ()=>{
    simRunning = false;
    document.getElementById('runBtn').disabled = false;
    prog.hidden = true;
    simWorkers.forEach(w=>{ try{ w.terminate(); }catch(e){} });
    simWorkers = [];
    if(blobUrl) URL.revokeObjectURL(blobUrl);
  };
  try{
    blobUrl = await buildWorkerBlobURL();
  } catch(err){
    showSimRunError(`Couldn't start the simulation: ${err && err.message ? err.message : 'an unexpected error occurred'}.`);
    finishRun();
    return;
  }
  let doneCount = 0, totalDone = 0;
  const results = [];
  const promises = [];
  let hadWorkerError = false;
  for(let w=0; w<numWorkers; w++){
    const count = Math.min(per, n - w*per);
    if(count<=0) break;
    promises.push(new Promise(resolve=>{
      let worker;
      try{
        worker = new Worker(blobUrl);
      } catch(err){
        hadWorkerError = true;
        showSimRunError(`Couldn't start a simulation worker: ${err && err.message ? err.message : 'an unexpected error occurred'}. Try a smaller game count.`);
        resolve();
        return;
      }
      simWorkers.push(worker);
      let localDone = 0;
      worker.onerror = (errEvent)=>{
        hadWorkerError = true;
        console.error('Simulation worker error:', errEvent);
        showSimRunError(`A simulation worker hit an error (${errEvent.message||'unknown error'}) — results below may be based on partial data. Try a smaller game count or reload if this keeps happening.`);
        try{ worker.terminate(); }catch(e){}
        resolve();
      };
      worker.onmessage = (e)=>{
        if(e.data.type==='progress'){ totalDone += (e.data.done-localDone); localDone = e.data.done; prog.value = totalDone; }
        else if(e.data.type==='done'){ results.push(e.data); worker.terminate(); resolve(); }
      };
      worker.postMessage({type:'run', n:count, deckA:simDecks.A, deckB:simDecks.B, seed: Math.floor(Math.random()*1e9)+w, cardDefs});
    }));
  }
  await Promise.all(promises);
  if(results.length===0){
    if(!hadWorkerError) showSimRunError('The simulation produced no results. Try again with a smaller game count.');
    finishRun();
    return;
  }
  const wins = {0:0,1:0,2:0}; let totalRounds=0; const aggregate={};
  results.forEach(r=>{
    wins[0]+=r.wins[0]; wins[1]+=r.wins[1]; wins[2]+=r.wins[2]; totalRounds+=r.totalRounds;
    Object.entries(r.aggregate).forEach(([key,s])=>{
      if(!aggregate[key]) aggregate[key] = Object.assign({}, s, {});
      else {
        const a = aggregate[key];
        ['drawn','played','dealt','taken','faceDamage','kills','deaths','lumberGenerated','graceGenerated','poisonApplied','spawnedTokens','thornsDealt','exiled','gamesWithPlay','gamesWonWithPlay'].forEach(k=> a[k]=(a[k]||0)+(s[k]||0));
      }
    });
  });
  simResults = {wins, totalRounds, aggregate, n, cardDefs};
  renderSimResults();
  finishRun();
}
function forgeCopiesWorthASheet(id){ return (forgeMode === 'upgrade' || forgeMode === 'refine' || forgeMode === 'enchant') && copyModelOn() && forgeCopyGroups(id).length > 1; }
function forgeOnScreen(){ const v = document.getElementById('view-forge') || document.querySelector('.forge-scene'); return !!(v && v.offsetParent && !document.hidden); }
function forgeDisBtnHTML(){ const ds = disenchantSummary(); return `<button type="button" class="btn small ghost" id="forgeDisBtn" ${ds.copies ? '' : 'aria-disabled="true"'} title="${escapeAttr(TX('ui.fg-dis-tip', {c: maxCopiesForRarity('common'), u: maxCopiesForRarity('uncommon'), r: maxCopiesForRarity('rare')}))}">♻️ ${escapeHtml(TX('ui.fg-dis-btn'))}${ds.copies ? ` · ${ds.copies} → ✨ ${ds.dust}` : ''}</button>`; }
function scaleTrailRewarded(){ return !!loadDialogueFlags()[SCALE_TRAIL_DONE_FLAG]; }
function scaleTrailClaimable(){ return scaleTrailComplete() && !scaleTrailRewarded(); }
function showScaleTrailReward(res){
  if(!res || typeof document === 'undefined') return;
  const defs = getCardDefs(), d = res.card ? defs[res.card] : null, into = d && d.hatchInto && d.hatchInto.defId ? defs[d.hatchInto.defId] : null;
  document.querySelectorAll('.st-reward-overlay').forEach(x=> x.remove());
  const ov = document.createElement('div'); ov.className = 'modal-overlay st-reward-overlay'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-labelledby', 'stRewardTitle');
  const extra = Object.entries(res.currencies || {}).map(([k, v])=> `<span class="er-rw-chip">${(CURRENCY_META[k]||{}).glyph||''} ${v}</span>`).join('');
  ov.innerHTML = `<div class="modal st-reward">
    <div class="st-reward-band">🐉 The Scale Trail · ${DRAGON_SCALE_NODES.length}/${DRAGON_SCALE_NODES.length}</div>
    <h2 id="stRewardTitle">All eight scales found</h2>
    <div class="st-reward-stage">${d ? `<div class="st-reward-card" id="stRewardCard">${cardTileHTML(d, {inPlay:true})}</div>` : ''}</div>
    ${d ? `<p class="st-reward-name"><b>${escapeHtml(d.name)}</b>${into ? ` <small>hatches into the ${escapeHtml(into.name)}</small>` : ''}</p>` : ''}
    ${extra ? `<div class="er-rw-chips st-reward-extra">${extra}</div>` : ''}
    <p class="st-reward-sub">${into ? 'It\'s in your collection. Put it in a deck and keep it warm: when its Wait runs out, it hatches.' : 'It\'s yours. The dragons are only sleeping.'}</p>
    <div class="st-reward-foot"><button type="button" class="er-seal" id="stRewardOk">Keep it warm</button></div>
  </div>`;
  document.body.appendChild(ov);
  const card = ov.querySelector('#stRewardCard'), ok = ov.querySelector('#stRewardOk');
  const onKey = e=>{ if(e.key === 'Escape') close(); };
  const close = ()=>{ ov.remove(); document.removeEventListener('keydown', onKey); };
  document.addEventListener('keydown', onKey); ok.onclick = close; ov.onclick = e=>{ if(e.target === ov) close(); };
  try{ ok.focus(); }catch(e){}
  const land = ()=>{
    if(card && hasGsap() && !reducedMotion()) gsap.fromTo(card, {scale:.2, opacity:0, rotation:-8}, {scale:1, opacity:1, rotation:0, duration:.55, ease:'back.out(2)'});
    else if(card) card.style.opacity = '';
    try{ const r = (card || ok).getBoundingClientRect(); questRewardFlight(r, {title:'Scale Trail complete!', reward: res.currencies || {}, xp:0}); }catch(e){}
    const rwName = d ? d.name : 'reward';
    showToast(TX('toast.the-scale-trail-is-complete-the', {rwName}), 'ok');
  };
  if(card && hasGsap() && !reducedMotion() && fxLevel() !== 'none') card.style.opacity = '0';
  scaleTrailEggFx(card || ok).then(land, land);
}
function rollSkirmishCardDrop(node, mapId, opts, chance){
  if(Math.random() >= (chance != null ? chance : SKIRMISH_DROP_CHANCE)) return null;
  const r = skirmishDropRoll(node, mapId); if(!r.id || !dropRankOk(node, mapId, r.id, opts)) return null;
  unlockCardForPlayer(r.id, 'cardDrop'); return r.id;
}
function rollMateriaDrops(node, isFirstClear, rank){
  const out = {}; if(!node || node.kind==='tutorial') return out;
  const k = baseKind(node.kind || 'skirmish'), add = (id, n)=>{ out[id] = (out[id]||0) + n; };
  if(isFirstClear && (k==='boss' || k==='finalboss')){ try{ const mid = mapIdOfNode(node), num = mid ? mapNumberOf(mid) : null; const n = num != null ? STRANGE_MATERIA_DROPS[num] : 0; if(n && mapRewardNodeKey(CONQUEST_MAPS.find(m=> m.id===mid)) === node.key) add('strange-materia', n); }catch(e){} }
  if(isFirstClear){ if(k==='elite') add('iron-shard', 1); if(k==='boss'){ add('iron-shard', 2); add('river-pearl', 1); add('tempering-stone', 1); } if(k==='raidboss' || k==='finalboss'){ add('iron-shard', 3); add('ember-core', 1); add('tempering-stone', 2); } }
  else { if(Math.random() < 0.05  ) add('iron-shard', 1); if((k==='boss' || k==='elite') && Math.random() < 0.05) add('tempering-stone', 1); }
  if(['SS','SSS'].includes(rank) && Math.random() < 0.10) add('ember-core', 1);
  Object.entries(out).forEach(([id, n])=>{ for(let i = 0; i < n; i++) unlockCardForPlayer(id, 'materia'); });
  return out;
}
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
function limitBreakDupBoardHTML(id, lb){
  const d = forgeBaseDef(id) || {}; lb = lb || {dups: lifetimeDuplicates(id), dupsNeed: limitBreakDupsNeeded(d)};
  const need = lb.dupsNeed, have = Math.min(lb.dups, need), rar = rarityDef(d.rarity || 'common').label;
  const tip = `Limit break needs ${need} duplicates of ${d.name || 'this card'} (${rar}). Every extra copy you ever get fills a hole, even ones you later melt, fuse or feed. Rarer cards need fewer, but their duplicates are much harder to find.`;
  return `<div class="lb-dups ${have >= need ? 'is-full' : ''}" title="${escapeAttr(tip)}"><span class="lb-dupboard" role="img" aria-label="${have} of ${need} duplicates">${Array.from({length:need}, (_, k)=> `<i class="${k < have ? 'on' : ''}"></i>`).join('')}</span><span class="lb-dups-label">${have}/${need} duplicates</span></div>`;
}
function fuseCopies(id, n){
  let fed = 0, dust = 0, gold = 0;
  for(let k = 0; k < (n | 0); k++){ const v = feedDuplicate(id, null); if(!v) break; fed++; dust += v.dust; gold += v.gold; }
  return fed ? {n: fed, dust, gold} : null;
}
function forgeTemperAnimation(beforeHTML, afterHTML){
  return new Promise(resolve=>{
    const stage = document.getElementById('anvilStage'), mountEl = stage && stage.querySelector('.forge-preview-wrap');
    const card = mountEl && mountEl.querySelector('.card-tile');
    if(!stage || !card || reducedMotion() || !hasGsap()){ resolve(); return; }
    if(!window.ProcFX || !ProcFX.forge){ forgeSmithAnimation(beforeHTML, afterHTML, false).then(resolve, resolve); return; }
    let f = null; try{ f = ProcFX.forge(card, {seed: 'temper:' + (forgeSelectedId || '') + ':' + Date.now()}); }catch(e){ f = null; }
    if(!f || !f.tl){ forgeSmithAnimation(beforeHTML, afterHTML, false).then(resolve, resolve); return; }
    const fxl = card.querySelector(':scope > .pfx-forge-fx');
    if(fxl){ fxl.style.left = card.offsetLeft + 'px'; fxl.style.top = card.offsetTop + 'px'; mountEl.appendChild(fxl); }
    const tl = f.tl, hammer = stage.querySelector('.forge-hammer');
    if(hammer) hammer.style.opacity = '0';
    stage.classList.add('is-hot');
    [1.9, 2.45, 3.0].forEach((at, i)=> tl.call(()=>{ try{ SoundKit.forgeHit ? SoundKit.forgeHit(i, i === 2) : SoundKit.clang(); }catch(e){} }, null, at + .15));
    tl.call(()=>{ stage.classList.remove('is-hot'); tl.timeScale(FORGE_TEMPER_SPEED.temper); tl.seek('temper', true); }, null, 3.0 + .4);
    tl.call(()=>{ try{ SoundKit.readyChime ? SoundKit.readyChime() : (SoundKit.coin && SoundKit.coin()); }catch(e){} }, null, 'temper+=0.15');
    let done = false;
    const finish = ()=>{ if(done) return; done = true;
      try{ f.destroy(); }catch(e){}
      stage.classList.remove('is-hot', 'is-quench');
      if(mountEl.isConnected) mountEl.innerHTML = afterHTML;
      resolve(); };
    tl.eventCallback('onComplete', finish);
    setTimeout(finish, 4000);
    tl.call(()=> tl.timeScale(FORGE_TEMPER_SPEED.hammer), null, 'hammer');
    tl.seek('heat').timeScale(FORGE_TEMPER_SPEED.heat).play();
  });
}
async function forgeTemper(btn){
  if(forgeBusy || !forgeSelectedId) return;
  const id = forgeSelectedId, uid = forgeUid(id), L = forgeCopyLevel(id, uid);
  if(L>=playerLevelCap(id) || L < 1 || !canAffordLevelUp(L, id, uid)){ denyShake(btn); if(L >= 1 && L < playerLevelCap(id)) cobbleWhyNot(L, id, uid); return; }
  forgeBusy = true; btn.disabled = true; if(reducedMotion() || !hasGsap()) try{ SoundKit.forgeStrike(); }catch(e){}
  const c = levelUpCost(L, id, uid), keep = (copyByUid(id, uid) || {}).uid, b0 = forgeCopyDef(id, getCardDefs()[id]), bd = Object.assign({}, b0);
  const beforeHTML = cardTileHTML(b0, {size:'full', extraClass:'forge-preview'});
  myCurrencies.dust -= c.dust; myCurrencies.gold -= c.gold; saveCurrencies();
  if(c.credit && (c.credit.dust || c.credit.gold)) spendForgeCredit(id, c.credit, uid);
  Object.entries(c.mats||{}).forEach(([mid, n])=> spendCopies(mid, n));
  forgeSetCopyLevel(id, uid, L+1); if(keep) forgeCopyPick = {id, uid: keep};
  try{ bumpQuestCounter('forgeLevels', 1); }catch(e){}
  const ad = forgeCopyDef(id, getCardDefs()[id]), afterHTML = cardTileHTML(ad, {size:'full', extraClass:'forge-preview'});
  let centred = false; try{ centred = await forgeCentreStage(()=> forgeTemperAnimation(beforeHTML, afterHTML).then(()=>{ try{ dopa2ForgeCount(bd, ad); }catch(e){} }), {burst: {kind: 'levelUp', text: 'LEVEL ' + (L+1) + '!'}, hold: 900}); }catch(e){}
  forgeBusy = false; renderForge();
  const pop = document.querySelector('#forgeDetail .forge-level-label');
  if(pop){ pop.classList.add('pop'); }
  if(!centred) metaFx('levelUp', '#forgeDetail .card-tile', {text:'LEVEL ' + (L+1) + '!'});
  showToast(TX('toast.is-now-level', {v1: getCardDefs()[id].name, v2: L+1}), 'ok');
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
function spendRenameTicket(){ if(renameTickets() < 1) return false; addRenameTickets(-1); return true; }
function shopTicketDetailHTML(){
  return `<b class="sd-name">${RENAME_TICKET.icon} ${escapeHtml(RENAME_TICKET.name)}</b><span class="sd-line">${escapeHtml(TX('ui.rename-ticket-shop-line'))}</span><span class="sd-line">${escapeHtml(TX('ui.rename-ticket-you-carry', {n: renameTickets(), cap: RENAME_TICKET_CAP}))}</span><span class="sd-price">${shelfPriceHTML({gold:RENAME_TICKET_PRICE, gems:0})}</span>${shopTicketFull() ? `<span class="sd-why">${escapeHtml(TX('ui.rename-ticket-full', {cap: RENAME_TICKET_CAP}))}</span>` : ''}`;
}
function raidBonusTicketIcon(){ return '<span class="rk-tk-ico is-bonus">🎫<i aria-hidden="true">🐙</i></span>'; }
function raidBonusTickets(){ try{ return Math.max(0, Math.floor(Number(localStorage.getItem(RAID_BONUS_TICKET_KEY)) || 0)); }catch(e){ return 0; } }
function raidTicketsHeld(){ return raidTicketItems() + raidBonusTickets(); }
function tavernRecruitPool(){
  const defs = getCardDefs(), seen = seenCardIds();
  return Object.keys(defs).filter(id=>{ const d = defs[id]; const have = (myCardCopies[id]||[]).length; if(!d || !(seen.has(id) || have)) return false;
    if(have && have >= maxCopiesForRarity(d.rarity)) return false;
    if(d.token || d.hero || d.test || d.basic || d.cardType === 'materia' || d.cardType === 'item' || isHofVariant(d) || d.derivedFrom) return false;
    try{ if(isUnattainable(d)) return false; }catch(e){}
    return TAVERN_RECRUIT_RARITIES.includes(d.rarity || 'common'); });
}
function renderSettingsLinks(){
  const el = document.getElementById('settingsLinks'); if(!el) return;
  el.innerHTML = `<button type="button" class="btn ghost small" id="settingsWorkshopBtn">✏️ Workshop</button>${adminEntryVisible() ? `<button type="button" class="btn ghost small" id="settingsAdminBtn">🛠️ Admin</button>` : ''}`;
  const w = document.getElementById('settingsWorkshopBtn'); if(w) w.onclick = ()=>{ closeAnyOpenSettingsPanel(); openWorkshopPage(); };
  const a = document.getElementById('settingsAdminBtn'); if(a) a.onclick = ()=>{ closeAnyOpenSettingsPanel(); switchTab('admin'); };
}
function refreshDeckSaveBar(){
  const bar = document.getElementById('deckSaveBar'); if(!bar) return;
  bar.classList.toggle('is-dirty', deckDirty);
  bar.querySelector('.dsb-state').textContent = deckDirty ? 'Unsaved changes' : 'All changes saved';
  bar.querySelectorAll('button').forEach(b=> b.disabled = !deckDirty);
}
function stompDataReady(){ try{ return typeof CARD_DEFS_BASELINE !== 'undefined' && Object.keys(CARD_DEFS_BASELINE).length > 0 && typeof HERO_PEOPLES !== 'undefined'; }catch(e){ return false; } }
function normalizePack(p){
  const o = Object.assign({pool:1, foilChance:0.01, foilGuaranteed:false}, p);
  if(PACK_TIER_POOL[o.id] && (+o.pool || 1) === 1) o.pool = PACK_TIER_POOL[o.id];
  o.cost = Object.assign({gold:0, gems:0}, p.cost||{});
  o.foilFinishes = Object.assign({}, p.foilFinishes && Object.keys(p.foilFinishes).length ? p.foilFinishes : PACK_FOIL_FINISHES_DEFAULT);
  o.rarityWeights = Object.assign({}, PACK_RARITY_WEIGHT, p.rarityWeights||{});
  if(o.comingSoon === undefined) o.comingSoon = SHOP_PACKS_COMING_SOON.has(o.id);
  return o;
}
function adminCurrencyTapNext(n){ n = Math.max(0, Math.floor(Number(n) || 0)); return Math.min(ADMIN_RESOURCE_MAX, n < ADMIN_CUR_TAP_STEP ? n + ADMIN_CUR_TAP_STEP : n * 2); }
function uxbPageEnter(el){ if(!el || !el.animate || reducedMotion() || !fxAtLeast('low') || document.hidden) return; try{ const full = document.body.classList.contains('conquest-full') || (el.id === 'view-home' && villageOn())  ;   el.animate(full ? [{opacity: 0}, {opacity: 1}] : [{opacity: 0, transform: 'translateY(8px)'}, {opacity: 1, transform: 'none'}], {duration: 180, easing: 'ease-out'}); }catch(e){} }
function nav3MoreSheet(){
  const rows = currentTab === 'home' ? [] : NAV3_TABS.filter(t=> !t.vl && t.cls && t.cls.includes('n3-rail'));
  const pl = homePlaces();
  bwSheet({title: TX('ui.uiux1a-more'), body: `<div class="n3-more-list">${rows.map(t=> `<button type="button" class="n3-more-it${nav3Locked(t) ? ' is-locked" aria-disabled="true' : ''}" data-n3m="${t.k}"><span aria-hidden="true">${t.ico}</span>${escapeHtml(t.label())}</button>`).join('')}${pl.map(p=> `<button type="button" class="n3-more-it${p.clear ? ' is-clearable is-shaking' : ''}" data-n3p="${p.k}"><span aria-hidden="true">${p.ico}</span>${escapeHtml(_t(p.label))}${p.n ? `<b class="n3-more-n">${p.n}</b>` : ''}</button>`).join('')}</div>`,
    onOpen: root=> root.addEventListener('click', e=>{ const pb = e.target.closest('[data-n3p]'); if(pb){ const p = pl.find(x=> x.k === pb.dataset.n3p); bwSheetClose(); setTimeout(p.go, 0); return; }
      const b = e.target.closest('[data-n3m]'); if(!b) return; const t = NAV3_TABS.find(x=> x.k === b.dataset.n3m);
      bwSheetClose(); if(nav3Locked(t)){ showToast(TX('toast.that-opens-up-later-keep-pushing')); return; } setTimeout(t.go, 0); })});
}
function fightPassEl(){ const b = document.getElementById('n3fPass'); return (b && !b.hidden && document.documentElement.dataset.layout !== 'B') ? b : document.getElementById('skipZone'); }
function handPose(v){ const d = document.documentElement.dataset; if((d.hand || '') !== v){ if(v) d.hand = v; else delete d.hand; } }
function nav3Apply(){ document.querySelectorAll('select[id^="layoutSelect"]').forEach(x=>{ x.value = nav3Layout(); }); document.querySelectorAll('select[id^="menuSelect"]').forEach(x=>{ x.value = villageMenuValue(); }); nav3Sync(); }
function eggChanceFor(node, mapId, firstClear){
  if(!node) return 0; const k = node.kind === 'raidWin' ? 'raidWin' : (EGG_FIRST_CHANCE[node.kind] != null ? node.kind : baseKind(node.kind || 'skirmish'));
  if(k === 'raidWin' || k === 'raidboss') return 0.01;
  if(firstClear) return EGG_FIRST_CHANCE[k] != null ? EGG_FIRST_CHANCE[k] : EGG_FIRST_CHANCE.skirmish;
  let energy = 1; try{ energy = nodeEnergyCost(mapId, node) || 1; }catch(e){}
  return Math.min(1, 0.001 * energy * (EGG_REPEAT_MULT[k] || 1));
}
function rollKibble(node, firstClear){
  if(!node || node.kind === 'tutorial') return 0;
  if(firstClear) return KIBBLE_FIRST[node.kind] || KIBBLE_FIRST[baseKind(node.kind || 'skirmish')] || 1;
  return Math.random() < 0.15 ? 1 : 0;
}
function eggNeedsNestNote(){
  try{ if(featureUnlocked('nest')) return ''; }catch(e){ return ''; }
  const sp = FEATURE_SPOTS.find(x=> x.key === 'nest'), n = sp ? sp.mapNumber : 4, m = sp && CONQUEST_MAPS.find(x=> x.id === sp.map);
  void n; void m; return TX('ui.rw4-egg-nest');
}
function nestPackedEggs(n){ return (n || nestState()).eggs.filter(e=> e.placed === false); }
function cssEsc(s){ return (window.CSS && CSS.escape) ? CSS.escape(String(s)) : String(s).replace(/["\\]/g, '\\$&'); }
function pickFoilFinish(pack){
  const f = pack.foilFinishes || PACK_FOIL_FINISHES_DEFAULT;
  const keys = Object.keys(f).filter(k=> (+f[k]||0) > 0);
  if(!keys.length) return 'auto';
  let r = Math.random() * keys.reduce((t,k)=> t + (+f[k]), 0);
  for(const k of keys){ r -= +f[k]; if(r <= 0) return k; }
  return keys[keys.length-1];
}
function packRarityClass(r){ r = r || 'common'; return r === 'starter' ? 'common' : (ROAD_RARITY_ALIAS[r] || r); }
function packCoverCandidates(pack){
  const defs = getCardDefs();
  let ids = [];
  if(pack && Array.isArray(pack.coverPools)) ids = pack.coverPools.flatMap(n=> packCardPool(defs, n));
  else ids = packCardPool(defs, (pack && pack.pool) || 1);
  ids = [...new Set(ids)].filter(id=> defs[id] && defs[id].art);
  if(pack && pack.coverId && defs[pack.coverId] && defs[pack.coverId].art) ids.unshift(pack.coverId);
  ids.sort((a,b)=> (b === (pack && pack.coverId)) - (a === (pack && pack.coverId)) || RARITY_TIER_BANDS.indexOf(defs[b].rarity||'common') - RARITY_TIER_BANDS.indexOf(defs[a].rarity||'common') || a.localeCompare(b));
  return [...new Set(ids)].slice(0, 8);
}
function creditFactionPack(id){
  const fp = FACTION_PACKS[id]; if(!fp || !factionPackPool(fp, 'own').length) return null;
  const roll = rollFactionPackCards(fp); if(!roll.pulls.length) return null;
  const pack = {id:'fp-' + id, name:fp.name, icon:fp.icon, cards:roll.pulls.length, coverPools: fp.own ? [fp.own] : [1], coverId:fp.cover, foilChance:FACTION_PACK_FOIL  , foilFinishes:PACK_FOIL_FINISHES_DEFAULT};
  const foils = rollPackFoils(pack, roll.pulls.length);
  const results = roll.pulls.map((r, i)=>{ const wasNew = !myUnlockedCardIds.has(r.id) && !(myCardCopies[r.id]||[]).length, seenNew = !seenCardIds().has(r.id)  ; const finish = foils[i]; unlockCardForPlayer(r.id, 'factionPack', finish ? {foil:true, finish} : null); return {id:r.id, isNew:wasNew, seenNew, shiny:lastGrantWasShiny, foil:!!finish, finish:finish||null}; });
  results.forEach(r=> rollBonusCopy(r, 'factionPack'));
  try{ queueMultiDeckSwap(results.map(r=> r.id), 'factionPack'); }catch(e){}
  try{ bumpQuestCounter('packsOpened', 1); }catch(e){}
  return {pack, o:{results, leveledId:null, glow: rollPackGlow(results, getCardDefs()), jackpot:false, bonus:false}};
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
function faction2Drawable(st, id, map, owed){ const d = getCardDefs()[id]; if(!d || !isFactionPoolDef(d) || faction2MapOf(id) > map || !factionRarityOpen(d.rarity, {map})) return 0; return Math.max(0, (st.left[id] | 0) - ((owed && owed[id]) | 0)); }
function faction2Draw(st, ids, rnd, map, owed, taken){
  if(map == null) map = trackMapReached(); if(!owed) owed = faction2Owed(st);
  const live = ids.filter(id=> faction2Drawable(st, id, map, owed) > 0); if(!live.length) return null;
  let pool = live; if(REWARD_NEW_FIRST){ const fresh = live.filter(id=> !copiesOwned(id) && !(st.given && st.given[id]) && !(taken || []).includes(id)); if(fresh.length) pool = fresh; }
  const id = factionTrackPick(pool, rnd || Math.random, {map}, x=> faction2Drawable(st, x, map, owed)); if(!id) return null;
  factionTakeOut(st, id); return id;
}
function saveJourneys(o){ try{ localStorage.setItem(JOURNEYS_KEY, JSON.stringify(o)); }catch(e){} }
function releaseHeldPacks(){
  let a = []; try{ a = JSON.parse(localStorage.getItem(HELD_PACKS_KEY) || '[]'); localStorage.removeItem(HELD_PACKS_KEY); }catch(e){}
  (a || []).forEach(ref=>{ try{ if(ref.kind === 'faction') grantFactionPack(ref.id === 'mine' ? myFactionPackId() : ref.id, 1); else if(ref.kind === 'end') grantEndPack(ref.id)  ; else if(ref.kind === 'res3level') res3GrantLevelReward(ref.id, ref.level)  ; else if(ref.kind === 'res4trail') res4TrailGrantPack(ref.id)  ; else grantFreePack(ref.id, 1); }catch(e){} });
  return (a || []).length;
}
function collectionScoreInfo(){
  const c = collectionStats();
  let brambles = 0, bramblesTotal = 0, achv = 0, achvTotal = 0, ready = 0;
  try{ Object.values(CHARACTER_DEFS).forEach(ch=>{ if(!ch) return; bramblesTotal++; if(castleUnlocked(ch)) brambles++; }); }catch(e){}
  try{ achvTotal = ACHIEVEMENT_DEFS.length; achv = ACHIEVEMENT_DEFS.filter(d=> myClaimedAchievements.has(d.id)).length;
    const ctx = achievementContext(); ready = ACHIEVEMENT_DEFS.filter(d=>{ const st = achievementStatus(d, ctx); return st.claimable && !st.claimed; }).length; }catch(e){}
  return {score: c.levelSum, max: c.levelMax, pct: c.levelMax ? Math.round(c.levelSum / c.levelMax * 100) : 0, owned: c.owned, total: c.total, brambles, bramblesTotal, achv, achvTotal, ready};
}
function res3LevelRewardsAt(L){
  L = L | 0; if(L < 1) return []; let row = null;
  RES3_LEVEL_TRACK.forEach(r=>{ if(L >= r.from) row = r; });
  if(!row) return []; const next = RES3_LEVEL_TRACK[RES3_LEVEL_TRACK.indexOf(row) + 1];
  if(next && L >= next.from) return [];
  return (row.give[(L - row.from) % row.give.length] || []).slice();
}
function ui23LevelCardShown(results, L){
  const defs = getCardDefs(), list = results.filter(r=> r && defs[r.id]); if(!list.length) return;
  const wl = document.querySelector('.winloss-overlay');
  if(!wl){ list.forEach(r=>{ try{ showToast('⭐ ' + TX('ui.ui23-level-card', {n: L, name: defs[r.id].name}), 'ok'); }catch(e){} }); return; }
  const tiles = list.map(r=> `<div class="rw-card is-unlock unlocked shown ui23-level-card" data-tip="${escapeAttr(TX('ui.ui23-level-card', {n: L, name: defs[r.id].name}))}">${cardTileHTML(defs[r.id], {inPlay:true, size:'full'})}${ui23CardTagsHTML(!!r.seenNew, !!r.isNew, 'rw-new')}</div>`).join('');
  const fan = wl.querySelector('.rw-unlocks .res3-fan');
  if(fan) fan.insertAdjacentHTML('beforeend', tiles);
  else { const first = wl.querySelector('.rw-sec'); const html = `<div class="rw-sec rw-unlocks"><div class="rw-head">${TX('results.cards-won')}</div><div class="res3-fan">${tiles}</div></div>`; if(first) first.insertAdjacentHTML('beforebegin', html); else list.forEach(r=>{ try{ showToast('⭐ ' + TX('ui.ui23-level-card', {n: L, name: defs[r.id].name}), 'ok'); }catch(e){} }); }
}
function res4TrailTier(pts){ return Math.max(0, Math.min(TRAIL_TIERS, Math.floor((pts || 0) / TRAIL_TIER_COST))); }
async function ui17FullReset(){
  if(!adminAllowed()) return false;
  const adminMode = adminModeEnabled;
  let failed = [];
  try{ await walletIdle(); }catch(e){} const uid = cloudUserId, on = typeof sbClient !== 'undefined' && sbClient && uid && isSignedIn(); cloudSyncSettledUid = null;
  if(on) failed = await ui17CloudReset(sbClient, uid);
  try{ ui17LocalReset(localStorage, sessionStorage, {adminMode, note: failed.length ? 'fail:' + failed.join(', ') : 'ok'}); }catch(e){ console.error('[Bramblewood] full reset', e); }
  location.reload();
  return true;
}
function ui17OpenFullReset(){
  if(!adminAllowed()){ showToast(TX('ui.ui17-fr-admin-only'), 'warn'); return; }
  document.querySelectorAll('.ui17-fr-overlay').forEach(o=> o.remove());
  const ov = document.createElement('div'); ov.className = 'modal-overlay ui17-fr-overlay';
  const items = ['ui.ui17-fr-i-progress', 'ui.ui17-fr-i-tutorials', 'ui.ui17-fr-i-faction', 'ui.ui17-fr-i-cards', 'ui.ui17-fr-i-codex', 'ui.ui17-fr-i-profile', 'ui.ui17-fr-i-cloud'];
  ov.innerHTML = `<div class="modal ui17-fr-modal" role="alertdialog" aria-modal="true" aria-labelledby="ui17FrTitle" aria-describedby="ui17FrBody">
    <h2 id="ui17FrTitle">🧨 ${escapeHtml(TX('ui.ui17-fr-title'))}</h2>
    <div id="ui17FrBody"><p>${escapeHtml(TX('ui.ui17-fr-body'))}</p><ul class="ui17-fr-list">${items.map(k=> `<li>${escapeHtml(TX(k))}</li>`).join('')}</ul>
    <p class="ui17-fr-keep">${escapeHtml(TX('ui.ui17-fr-keep'))}</p></div>
    <label class="ui17-fr-type">${escapeHtml(TX('ui.ui17-fr-type', {word: 'RESET'}))}<input type="text" id="ui17FrInput" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="10"></label>
    <div class="ui17-fr-acts"><button type="button" class="btn ghost" data-x>${escapeHtml(TX('ui.ui17-fr-cancel'))}</button><button type="button" class="btn danger" id="ui17FrGo" disabled aria-disabled="true">🧨 ${escapeHtml(TX('ui.ui17-fr-go'))}</button></div></div>`;
  document.body.appendChild(ov);
  const inp = ov.querySelector('#ui17FrInput'), go = ov.querySelector('#ui17FrGo');
  const close = ()=> ov.remove();
  ov.querySelectorAll('[data-x]').forEach(b=> b.onclick = close);
  ov.onclick = e=>{ if(e.target === ov) close(); };
  ov.onkeydown = e=>{ if(e.key === 'Escape'){ e.stopPropagation(); close(); } };
  inp.oninput = ()=>{ const ok = inp.value.trim() === 'RESET'; go.disabled = !ok; go.setAttribute('aria-disabled', String(!ok)); };
  inp.onkeydown = e=>{ if(e.key === 'Enter' && !go.disabled) go.click(); };
  go.onclick = async ()=>{ if(inp.value.trim() !== 'RESET') return; go.disabled = true; inp.disabled = true; go.textContent = TX('ui.ui17-fr-working'); await ui17FullReset(); };
  setTimeout(()=> inp.focus(), 30);
  return ov;
}
function relTime(iso){
  if(!iso) return 'a while ago';
  const s = Math.max(0, (Date.now() - new Date(iso).getTime())/1000);
  if(s<90) return 'just now'; if(s<3600) return Math.round(s/60)+'m ago'; if(s<86400) return Math.round(s/3600)+'h ago';
  return Math.round(s/86400)+'d ago';
}
function loadNpcFriends(){ try{ const a = JSON.parse(localStorage.getItem(NPC_FRIENDS_KEY) || '[]'); return Array.isArray(a) ? a.filter(k=> DIALOGUE_SPEAKERS[k]) : []; }catch(e){ return []; } }
function npcFriendRowHTML(k, isFriend){
  const sp = DIALOGUE_SPEAKERS[k] || {}, pick = NPC_FRIEND_PICKS.find(p=> p.who === k) || {};
  return `<div class="fr-row fr-npc" data-npc-row="${k}"><div class="fr-avatar fr-npc-av" aria-hidden="true">${speakerPortraitHTML(sp)}</div>
    <div class="fr-main"><div class="fr-name">${escapeHtml(sp.name || k)}</div><div class="fr-sub">${isFriend ? '🌿 Woodland friend' : escapeHtml(pick.blurb || '')}</div></div>
    <div class="fr-actions">${isFriend ? `<button type="button" class="btn small" data-npc-hi="${k}">👋 Say hi</button>` : `<button type="button" class="btn small primary" data-npc-add="${k}">＋ Befriend</button>`}</div></div>`;
}
async function marketLoad(){
  if(!sbClient){ Market.listings = []; return; }
  Market.loading = true;
  try{
    const own = isSignedIn() ? marketClaimProceeds().then(()=> sbClient.from('market_listings').select('*').eq('seller_id', cloudUserId).order('created_at', {ascending:false}).limit(60)).catch(error=> ({data: null, error})) : null;
    let q = sbClient.from('market_listings').select('*').eq('status','active');
    q = Market.sort==='new' ? q.order('created_at', {ascending:false}) : q.order('price', {ascending: Market.sort!=='dear'});
    const { data, error } = await q.limit(200); if(error) throw error;
    Market.listings = data || []; Market.error = null;
    await Registry.users.get(Market.listings.map(l=>l.seller_id));
    if(own){
      const { data: mine, error: mineErr } = await own;
      Market.mine = mine || []; Market.mineError = !!mineErr; Market.listings = Market.listings.filter(l=> !Market.mine.some(m=> m.id === l.id && m.status !== 'active'));
      marketCopiesBack(Market.mine);
    }
  }catch(err){ Market.listings = []; Market.error = socialErrText(err); }
  Market.loading = false;
}
function ui14GoToMap(){
  if(typeof matchState !== 'undefined' && matchState && !matchState.over) return;
  try{ SoundKit.woodKnock && SoundKit.woodKnock(); }catch(e){}
  if(currentTab === 'play' && playSubTab === 'conquest') return;
  playSubTab = 'conquest'; try{ conquestWorldView = false; }catch(e){}
  if(currentTab !== 'play') switchTab('play'); else renderPlay();
}
function showLoginScreen(){
  const splash = document.getElementById('splashScreen');
  if(!splash) return;
  splash.hidden = false;
  splash.classList.remove('leaving');
  renderEntranceAuth();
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
function caveMaskImage(lamp, pools, pos){
  const L = pos(lamp.x*100, lamp.y*100), r = lamp.r;
  const parts = [`radial-gradient(circle at ${L}, transparent 0, transparent ${(r*.45).toFixed(1)}px, rgba(0,0,0,.58) ${(r*.9).toFixed(1)}px, rgba(0,0,0,.96) ${(r*1.6).toFixed(1)}px, #000 ${(r*2.6).toFixed(1)}px)`];
  pools.forEach(q=> parts.push(`radial-gradient(circle at ${pos(q.x, q.y)}, transparent 0, transparent ${(q.r*.38).toFixed(1)}px, rgba(0,0,0,.62) ${(q.r*.85).toFixed(1)}px, #000 ${(q.r*1.35).toFixed(1)}px)`));
  return parts.join(', ');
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
function flipRevealCard(mountEl, opts){
  if(!mountEl) return null;
  opts = opts || {};
  const durationMs = opts.durationMs || 620;
  mountEl.innerHTML = `<div class="flip3d-stage">${detailCardHTML(null, {tile: opts.frontHTML||'', backHTML: opts.backHTML||'', focus:false, cls:'dc-flow', alias:{spin:'flip3d-inner', face:'flip3d-face', front:'flip3d-front', back:'flip3d-back'}})}</div>`;
  const inner = mountEl.querySelector('.flip3d-inner'); if(inner) inner.style.transitionDuration = durationMs + 'ms';
  let revealed = false;
  return {
    reveal(){
      if(revealed || !inner) return; revealed = true;
      SoundKit.cardFlip();
      inner.classList.add('is-flipped'); dcSetFace(mountEl, 'back');
      setTimeout(()=>{ if(opts.onFlipped) opts.onFlipped(); }, durationMs*0.5);
    },
  };
}
function maybeEmote(uid, kind, opts){
  if(uid==null || !fxAtLeast('low')) return false;
  const bank = EMOTE_BANKS[kind]; if(!bank || !CHATTER_EMOTES[kind]) return false;
  const force = !!(opts && opts.force), now = Date.now(), key = String(uid);
  if(!force){ if(now - (lastSpokeAt.get(key)||0) < SPEECH_COOLDOWN_MS || now - lastEmoteAt < EMOTE_GAP_MS) return false;
    const odds = (EMOTE_CHANCE[kind] || .3) * (kind==='win' || kind==='loss' ? 1 : EMOTE_RARITY); if(Math.random() > odds) return false; }
  const el = (opts && opts.el) || boardCardEl(uid); if(!el || !el.isConnected) return false;
  if(!chatterAllow(chatterSideOf(el), force, false)) return false;
  lastSpokeAt.set(key, now); lastEmoteAt = now;
  showSpeechBubble(el, bank[Math.floor(Math.random()*bank.length)], 'is-emote');
  return true;
}
function maybeBark(uid, kind, opts){
  opts = opts || {};
  const mode = voiceLinesMode(); if(mode === 'off' || uid == null) return false;
  const m = matchState; if(!m) return false;
  if(barkState.match !== m){ barkState.match = m; barkState.roundBy = new Map(); barkState.arrived = new Set(); barkState.killed = new Set(); barkQueue.length = 0; }
  const key = String(uid), c = currentCardByUidSafe(uid), rc = m.replayCards && m.replayCards[uid];
  const defId = (c && c.defId) || (rc && rc.defId) || opts.defId, d = defId != null ? getCardDefs()[defId] : null; if(!d) return false;
  const lines = barkLinesOf(d, kind); if(!lines.length) return false;
  const vip = !!opts.leader || barkIsVip(c || (rc ? Object.assign({uid}, rc) : null), d);
  if((mode === 'leaders' || kind === 'trigger') && !vip) return false;
  let forced = false;
  if(vip && kind === 'play' && !barkState.arrived.has(key)) forced = true;
  if(vip && kind === 'kill' && !barkState.killed.has(key)) forced = true;
  if(vip && kind === 'death') forced = true;
  if(!forced && kind !== 'kill' && kind !== 'death') return false;
  if(kind === 'play') barkState.arrived.add(key);
  if(kind === 'kill') barkState.killed.add(key);
  const round = m.round || 0;
  if(!forced){
    if(barkState.roundBy.get(key) === round) return false;
    if(Math.random() > (BARK_CHANCE[kind] || .3)) return false;
    if(Date.now() < barkBusyUntil) return false;
  }
  barkState.roundBy.set(key, round);
  const text = lines[Math.floor(Math.random()*lines.length)].slice(0, BARK_MAX_LEN);
  return barkShow({uid:key, text, voice:barkVoiceFor(d), forced, kind, at:Date.now(), tries:0});
}
function barkIdleHover(el){
  if(!el || matchState || !el.closest || !el.closest('#codexGrid, #myDeckPool, #dbpPool')) return false;
  const mode = voiceLinesMode(); if(mode === 'off') return false;
  const d = getCardDefs()[el.getAttribute('data-defid')]; const lines = barkLinesOf(d, 'idle'); if(!lines.length) return false;
  if(mode === 'leaders' && !barkIsVip(null, d)) return false;
  const now = Date.now(); if(now < barkBusyUntil || Math.random() > BARK_CHANCE.idle) return false;
  const text = lines[Math.floor(Math.random()*lines.length)].slice(0, BARK_MAX_LEN);
  showSpeechBubble(el, text, 'is-bark' + (/^\s*\*/.test(text) ? ' is-sound' : ''), {hold:BARK_HOLD_S});
  barkBusyUntil = now + BARK_SHOW_MS;
  try{ SoundKit.barkBabble(text, barkVoiceFor(d)); }catch(e){}
  return true;
}
function rankOut(kind, st0, st1, r){
  const RK = BramblewoodRank, small = sh=>{ const lv = rankLv(sh); return lv ? {lv, tier: sh.tier, step: sh.step || null, soft: !!sh.soft, top: !!sh.top} : {lv: 0, n: sh.count, max: sh.need, final: !!sh.final}; };
  const out = {b: small(RK.shown(st0)), a: small(RK.shown(st1)), best: st0.best | 0}; if(r.delta == null || !out.b.lv || !out.a.lv) return out;
  const n = v=> Math.round(Number(v) || 0), d = n(st1.pts) - n(st0.pts), climb = n(r.drift), bonus = n(r.bonus), guard = n(r.delta - (r.elo + r.drift + r.bonus)), res = d - climb - bonus - guard;
  out.d = d; out.why = [[kind === 'expedition' ? 'run' : r.elo >= 0 ? 'win' : 'loss', res], [climb >= 0 ? 'climb' : 'high', climb], ['bonus', bonus], [guard < 0 ? 'cap' : 'guard', guard]].filter((x, i)=> i === 0 || x[1]);
  return out;
}
function expeditionBack(){ const body = document.getElementById('playSubBody'); if(!body) return false;
  if(expView === 'front'){ homeGo('home'); return true; }
  if(expView === 'play' && expMapOpen && (((expeditionLoad().run || {}).pending) || {}).k === 'shop') expMapOpen = false; else { expView = expView === 'card' ? 'profile' : 'front'; expSelect = null; expArmyOpen = false; }
  renderExpeditionSubTab(body); return true; }