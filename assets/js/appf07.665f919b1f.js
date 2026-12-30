
function chargeToText(c){ const cp = chargeParts(c); if(!cp || !cp.act) return ''; const a = cp.act; return [cp.n + ',', a.do, a.amount, a.who, a.sub].filter(x=> x != null && x !== '').join(' '); }
function bloomCopyToText(bc){ bc = bc || {}; const w = (Array.isArray(bc.when) ? bc.when : [bc.when]).filter(Boolean).map(k=> k === 'kill' ? 'Kill' : k === 'poisonkill' ? 'Poison kill'   : k === 'death' ? 'Death'   : (BLOOM_COND_NAMES[k] || k)); const L = Math.max(0, Math.round(Number(bc.lumber) || 0));
  return (w.join(bc.mode === 'or' ? ' or ' : ' & ')) + (L ? ` + ${L} Lumber` : ''); }
function transformPresetName(k){ return k === 'lycanthropy' ? TX('ui.tf-lycanthropy') : (TRANSFORM_GAIN_APP[k] ? TX('ui.tf-' + k) : (k || '')); }
function transformFromVals(v){ if(v && typeof v === 'object' && !Array.isArray(v)) return (v.gain || TRANSFORM_GAIN_APP[v.name]) ? v : null;
  const [name, cond, g] = Array.isArray(v) ? v : ['', '', v], gain = parseGrantText(g); if(!Object.keys(gain).length && !TRANSFORM_GAIN_APP[name]) return null;
  const nm = TRANSFORM_PRESETS_APP[name] ? name : '', c = String(cond || '').toLowerCase().replace(/\s+/g, '') || (nm ? TRANSFORM_PRESETS_APP[nm] : 'night');
  const out = {when: [c]}; if(Object.keys(gain).length) out.gain = gain; if(nm) out.name = nm; return out; }
function grantBraceText(g){ g = g || {}; const st = (g.attack || g.health) ? [`+${Number(g.attack)||0}/+${Number(g.health)||0}`] : [];
  return '{' + st.concat(Object.entries(g).filter(([k])=> k !== 'attack' && k !== 'health').map(([k, v])=>{ const pd = PASSIVE_DEFS.find(p=> p.key===k); return `${pd ? pd.label : k}${v === true ? '' : ' ' + v}`; })).join(', ') + '}'; }
function eng23CrepText(v){ const [da, dh, na, nh] = eng23CrepVals(v);
  if(da === na && dh === nh) return TX('ui.sk-crepuscular', {a: da, h: dh});
  if(!(da || dh)) return TX('ui.eng23-crep-night-only', {a: na, h: nh});
  return TX('ui.eng23-crep-parts', {da, dh, na, nh}); }
function CHAIN_BREAK_OPTIONS(){
  return [
    {value:'damage', label:'Takes more than N damage in one hit'},
    {value:'enemySpawn', label:'Opponent plays any new card'},
  ];
}
function en8Mystery(def, k){ return !!(def && Array.isArray(def.mysterySkills) && def.mysterySkills.includes(k)) && (!SKILL_REVEAL_MAP[k] || skillHiddenNow(k)); }
function eng27UnfortifyText(v){ const p = eng27UnfortifyParts(v); return [p.vulnerable ? TX('ui.eng27-fp-vulnerable', {n: p.vulnerable}) : '', p.health ? TX('ui.eng27-fp-minus-health', {n: p.health}) : ''].filter(Boolean).join(', '); }
function eng50GrantText(t){ const k = t && t.skill; if(!k) return ''; const p = PASSIVE_DEFS.find(x=> x.key === k), v = t[k];
  return ((p && p.label) || k) + (typeof v === 'number' && v > 0 && !(p && p.kind === 'boolean') ? ' ' + v : ''); }
function roadStepCap(n, up, side){ return ROAD_RARITY_STEPS[Math.min(roadRarityStep(roadSkirmishCap(n, side)) + up, roadRarityStep(roadRevealedCap(n)))]; }
function syncLateSkillDefs(){ PASSIVE_DEFS.forEach(p=>{ if(p && p.key && !SKILL_DEFS.some(s=> s.key === p.key)) SKILL_DEFS.push(passiveToSkillDef(p)); }); }
function skillTextVars(p, v, e){
  const vars = {}, T0 = TX, root = typeof window !== 'undefined' ? window : globalThis;
  root.TX = (k, o)=>{ if(o) Object.keys(o).forEach(x=>{ if(!(x in vars)) vars[x] = o[x]; }); return T0(k, o); };
  try{ skillText(p, v, e || {}); }catch(_){} finally{ root.TX = T0; }
  if(vars.n == null) vars.n = numOr(v, p.defaultValue != null ? p.defaultValue : 1);
  return vars;
}
function skillLongText(p, v, e){
  if(!p) return '';
  if(v === undefined || (v === true && p.kind === 'number')) v = p.kind === 'number' ? (p.defaultValue != null ? p.defaultValue : 1) : true;
  if(skTextHas('ui.sklong-' + p.key)) return TX('ui.sklong-' + p.key, skillTextVars(p, v, e));
  let t = ''; try{ t = skillText(p, v, e || {}); }catch(_){}
  if(p.codexNote) t += ' ' + p.codexNote;
  const cx = typeof SKILL_CODEX_NOTE !== 'undefined' && SKILL_CODEX_NOTE[p.key]; if(cx) t += ' ' + cx();
  return t;
}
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
function cheat2Seal(key, text){ const st = cheat2State(), h = cheat2Hash(text), a = Array.isArray(st.seal[key]) ? st.seal[key] : [];
  st.seal[key] = [h].concat(a.filter(x=> x !== h)).slice(0, 6); cheat2Put(st); }
function cheat2OnCopiesSave(copies, text){
  cheat2SealCheck();
  const big = Object.keys(copies || {}).filter(id=> Array.isArray(copies[id]) && copies[id].length > CHEAT2_COPIES_MAX);
  if(big.length && !cheat2AdminOn()) cheat2Flag('copies-impossible', {ids: big.slice(0, 10)});
  if(text != null) cheat2Seal(CHEAT2_SEALED[1], text);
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
function easterEggSeen(id){ try{ return !!((myUnlockedCardIds && myUnlockedCardIds.has(id)) || (myCardCopies[id]||[]).length || seenCardIds().has(id)); }catch(e){ return false; } }
function packExtrasList(t){
  try{ if(typeof getShopPacks === 'function'){ const p = getShopPacks().find(x=> (+x.pool || 1) === t && Array.isArray(x.extras)); if(p) return p.extras.filter(x=> typeof x === 'string' && x); } }catch(e){}
  const l = (PACK_EXTRAS_BASE || {})[String(t)]; return Array.isArray(l) ? l.filter(x=> typeof x === 'string' && x) : [];
}
function rw3List(k){ return [...new Set([].concat((rw3State.r || {})[k] || [], (rw3State.f || {})[k] || []))]; }
function mapBandStyle(n){ n = Math.max(0, n|0); const t = n <= 20 ? n/20 : Math.min(1, (n - 21)/19); const mix = Math.round(30 + 58*t);
  return `--band:${mapBandColour(n)}; --band-mix:${mix}%;${t > 0.72 ? ' --band-fg:#fbf3e4;' : ''}`; }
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
function net1OvrPlan(cache, list, build, now){
  if(!cache || cache.build !== build || !cache.rows || typeof cache.rows !== 'object' || !(now - (Number(cache.at) || 0) < NET1_OVR_CACHE_MAX_MS) || !Array.isArray(list)) return null;
  const keep = [], fetch = [];
  list.forEach(r=>{ const c = r && cache.rows[r.id]; if(c && c.updated_at === r.updated_at) keep.push(c); else if(r && typeof r.id === 'string') fetch.push(r.id); });
  return fetch.length > NET1_OVR_DELTA_MAX ? null : {keep, fetch};
}
function sandGustPlan(rand, G){
  G = G || SAND_GUST; const r = (a, b)=> a + rand() * (b - a);
  return {gap: r(G.gapMin, G.gapMax), dur: r(G.durMin, G.durMax), gain: r(G.gainMin, G.gainMax), rate: r(G.rateMin, G.rateMax), freq: r(1500, 2600), pan: r(-0.6, 0.6)};
}
function ambienceKindForMatch(m){
  const mapId = (m && m.conquestNode && m.conquestNode.mapId) || 'm1';
  const k = (typeof BramblewoodShaders!=='undefined' && BramblewoodShaders.MAP_KIND) ? BramblewoodShaders.MAP_KIND[mapId] : 0;
  return k == null ? 0 : k;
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
function cardSeriesOf(d){
  if(!d) return '';
  if(d.series != null && d.series !== '') return /^\d+$/.test(String(d.series)) ? 'series' + d.series : String(d.series);
  if(isFactionPoolDef(d)) return 'factions';
  if(d.token || d.hero || d.test || d.cardType === 'materia' || isEasterEgg(d) || isUnattainable(d)) return '';
  return cardObtainMap(d) <= 40 ? 'series0' : '';
}
function fxAtLeast(l){ return FX_ORDER.indexOf(fxLevel()) >= FX_ORDER.indexOf(l); }
function mapCanvasGap(){ const n = performance.now(); if(n - mapGapAt > 250){ mapGapAt = n; try{ mapGapW = innerWidth; }catch(e){} } try{ return (mapGapW < 768 || FX_ORDER.indexOf(fxLevelShown()) < 3) ? 48 : 32; }catch(e){ return 32; } }
function svgPieChart(title, counts){
  const entries = Object.entries(counts).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]);
  const total = entries.reduce((s,[,v])=>s+v,0) || 1;
  const R=58, CX=64, CY=64;
  const palette = ['#6366f1','#22d3ee','#f97316','#eab308','#dc2626','#16a34a','#a855f7','#ec4899','#14b8a6','#64748b','#84cc16','#f43f5e'];
  let angle = -90;
  const toXY = a=>{ const rad=(a*Math.PI)/180; return [CX+R*Math.cos(rad), CY+R*Math.sin(rad)]; };
  const slices = entries.map(([label,count],i)=>{
    const frac = count/total;
    const start = angle, end = angle + frac*360; angle = end;
    const [x1,y1] = toXY(start), [x2,y2] = toXY(end);
    const largeArc = (end-start)>180 ? 1 : 0;
    const color = palette[i%palette.length];
    const path = frac>=0.999
      ? `M ${CX-R} ${CY} A ${R} ${R} 0 1 1 ${CX+R} ${CY} A ${R} ${R} 0 1 1 ${CX-R} ${CY} Z`
      : `M ${CX} ${CY} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${R} ${R} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
    return {path, color, label, count, pct:(frac*100).toFixed(1)};
  });
  const svg = `<svg class="pie-svg" viewBox="-6 -4 140 142" width="150" height="152" role="img" aria-label="${escapeAttr(title)}"><defs><filter id="pieShadow" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="4" stdDeviation="3.5" flood-color="#000" flood-opacity=".38"/></filter><radialGradient id="pieSheen" cx="38%" cy="28%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".55" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></radialGradient></defs><g filter="url(#pieShadow)">${slices.map(s=>`<path class="pie-slice" d="${s.path}" fill="${s.color}" stroke="var(--surface)" stroke-width="1"><title>${escapeHtml(s.label)}: ${s.count} (${s.pct}%)</title></path>`).join('')}</g><circle cx="${CX}" cy="${CY}" r="${R}" fill="url(#pieSheen)" pointer-events="none"/></svg>`;
  const legend = slices.map(s=>`<div class="pie-legend-row"><span class="pie-swatch" style="background:${s.color}"></span>${escapeHtml(s.label)} — ${s.count} (${s.pct}%)</div>`).join('');
  return `<div class="pie-card"><h4>${escapeHtml(title)}</h4><div class="pie-flex">${svg}<div class="pie-legend">${legend}</div></div></div>`;
}
function setCodexLevelMode(m){ const v = m === 'best' ? 'best' : 'base'; try{ localStorage.setItem(CODEX_LEVEL_KEY, v); }catch(e){} return v; }
function wireCodexIconBar(body){
  const $ = id=> document.getElementById(id), lab = id=>{ const e = $(id); return e && e.closest('label'); };
  const n = ()=> codexNavIds.length;
  requestAnimationFrame(()=>{ const l = document.querySelector('.cx-ladder'); if(l) l.classList.toggle('has-more', l.scrollWidth > l.clientWidth + 2); });
  wireIconBar(body, {
    sort: ()=> filterSheet({title: TX('ui.uiux1b-sort'), n: n(), sections: [{nodes: [$('cxSort'), $('cxSortDir')]}]}),
    filters: ()=> { try{ track('filter_used', {screen: 'codex'}); }catch(e){} filterSheet({title: TX('ui.uiux1b-filters'), n: n(), onClear: codexClearFilters, sections: [
      {nodes: [$('cxArch'), $('cxAnimal'), $('cxPhylum'), $('cxRarity'), $('cxSeries'), $('cxSub'), $('cxMechLine')]},
      {nodes: [document.querySelector('#cxKindRow .ux-kind-chips')], cls: 'fs-kinds'}, {nodes: [$('cxSkillBtn'), $('cxSkillPanel')]}]}); },
    overflow: ()=> filterSheet({title: TX('ui.uiux1a-more'), n: n(), sections: [{nodes: [document.querySelector('#cxKindRow .ux-cx-level'), $('cxSeparate'), $('cxGroupBy'), lab('cxShowUnseen'), lab('cxFlatById'), $('cxViewMode'), lab('cxShowTest')]}]})
  });
  body.querySelectorAll('[data-rung]').forEach(b=> b.addEventListener('click', ()=>{
    codexFilter.rarity = codexFilter.rarity === b.dataset.rung ? '' : b.dataset.rung; const sel = $('cxRarity'); if(sel){ sel.value = codexFilter.rarity; u4MarkSelect(sel); }
    codexFilterBadge(); renderCodexGrid(); }));
}
function codexKindRowHTML(){
  const k = codexFilter.kind || '', lv = codexLevelMode();
  const chip = (key, icon, label)=> `<button type="button" class="chip ux-kind ${k === key ? 'on' : ''}" data-cxkind="${key}" aria-pressed="${k === key}">${icon} ${escapeHtml(label)} <b class="ux-kind-n" data-kn="${key || 'all'}"></b></button>`;
  return `<div class="ux-cx-kinds" id="cxKindRow"><div class="ux-kind-chips" role="group" aria-label="${escapeAttr(TX('ui.ux-kind-label'))}">${chip('', '🗂️', TX('ui.ux-kind-all'))}${CODEX_KINDS.map(x=> chip(x.key, x.icon, x.label())).join('')}</div>
    <span class="ux-cx-level" role="group" aria-label="${escapeAttr(TX('ui.ux-level-label'))}" title="${escapeAttr(TX('ui.ux-level-tip'))}"><button type="button" class="chip ux-lv ${lv === 'base' ? 'on' : ''}" data-cxlevel="base" aria-pressed="${lv === 'base'}" aria-label="${escapeAttr(TX('ui.ux-level-base'))}">🌱 <span class="ux-lv-t">${escapeHtml(TX('ui.ux-level-base'))}</span></button><button type="button" class="chip ux-lv ${lv === 'best' ? 'on' : ''}" data-cxlevel="best" aria-pressed="${lv === 'best'}" aria-label="${escapeAttr(TX('ui.ux-level-best'))}">⭐ <span class="ux-lv-t">${escapeHtml(TX('ui.ux-level-best'))}</span></button></span></div>`;
}
function codexSkillUI(){
  const want = codexSkillsChosen(), btn = document.getElementById('cxSkillBtn'), act = document.getElementById('cxSkillActive'), panel = document.getElementById('cxSkillPanel');
  if(btn){ const b = btn.querySelector('.cx-fcount'); if(b){ b.textContent = want.length; b.hidden = !want.length; } btn.classList.toggle('primary', !!want.length); }
  if(panel && panel.dataset.built){ const on = new Set(want); panel.querySelectorAll('[data-cxskill]').forEach(c=> c.setAttribute('aria-pressed', on.has(c.dataset.cxskill))); const cl = panel.querySelector('[data-cxskillclear]'); if(cl) cl.disabled = !want.length; }
  if(act){ act.hidden = !want.length;
    act.innerHTML = want.length ? `<span>${escapeHtml(TX('ui.codex-skill-active'))}</span>${want.map(k=> `<button type="button" class="chip cx-sk-chip is-on" data-cxskilloff="${escapeAttr(k)}" aria-label="${escapeAttr(TX('ui.codex-skill-remove'))}: ${escapeAttr(skillPickName(k))}">${skillPickIcon(k)} ${escapeHtml(skillPickName(k))} <i aria-hidden="true">✕</i></button>`).join('')}<button type="button" class="btn small ghost" data-cxskillclear>${escapeHtml(TX('ui.codex-skill-clear'))}</button>` : ''; }
  codexFilterBadge();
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
function nmWaitEm(w){ w = w | 0; return w <= 0 ? 0 : w > 4 ? 2.1 : Math.round((.9 * w + .35) * 100) / 100; }
function liveArmorOf(c){ const m = matchState; try{ return m && m.engine && m.engine.armorNow && c ? m.engine.armorNow(c, m.players) : null; }catch(e){ return null; } }
function eng28PipTip(k, v, e, num){ const p = skillDefOf(k); if(!p || !p.label) return ''; try{ return p.label + (num !== '' ? ' ' + num : '') + ': ' + skillText(p, v, e); }catch(_){ return p.label; } }
function bookTurn(dir){
  const S = codexBookState, book = document.getElementById('bkBook'); if(!S || !book || !S.pages) return;
  if(dir === 'first' || dir === 'last'){ bookGo(dir === 'first' ? 0 : S.pages.length - 1); return; }
  dir = +dir; const next = skillBookPage + dir * S.L.pages; if(next < 0 || next >= S.pages.length) return;
  codexLeafTurn(book, dir, ()=>{ skillBookPage = next; bookDraw(); });
}
function referenceHTML(){
  return `
  ${skillsByMapHTML()}
  <div class="panel"><h2>📚 Ability &amp; Trigger Reference</h2><p class="panel-sub">Every keyword, preset, trigger, and action the card editor can use — kept in sync automatically, since the editor reads from this same list.</p></div>
  <!-- 2026-09-30: Rarity picked up a real gameplay effect alongside its cosmetic tile-ring color
       -- a per-card copy limit in a built deck (see RARITY_MAX_COPIES/maxCopiesForRarity). This
       panel's copy used to say "purely cosmetic... doesn't affect gameplay," which is no longer
       true, so it's rewritten here and each entry now shows its actual cap. Starter/Quest/
       Quest-Unique are called out as aliasing their base tier's limit rather than getting their
       own row, matching how maxCopiesForRarity treats them. -->
  <div class="panel"><h3 class="ref-heading">Rarity</h3><p class="panel-sub">Sets the ring color around a card's tile everywhere it's shown (Codex, hand, board), AND caps how many copies of that card can go in one built deck — shown below each tier. Starter aliases Common's cap, Quest aliases Uncommon's, Quest-Unique aliases Unique's.</p>
    <div class="ref-grid">${RARITY_DEFS.filter(r=> !r.derived  ).map(r=>{ const [a,b]=rarityStops(r.key); const cap=maxCopiesForRarity(r.key); return `<div class="ref-card" style="display:flex; align-items:center; gap:10px;"><span style="flex-shrink:0; width:20px; height:20px; border-radius:50%; background:linear-gradient(135deg, ${a}, ${b}); border:1px solid var(--surface-border);"></span><b style="margin:0; flex:1;">${r.label}</b><span class="panel-sub" style="margin:0;">max ${cap}/deck</span></div>`; }).join('')}
  </div></div>
  <!-- Splash Effect (2026-09-19, open-items #107): its own reference panel now that it's an
       independent field from Rarity rather than a slot inside it — see the SPLASH_EFFECT_DEFS/
       fSplashEffect comments for the full split-out writeup. -->
  <div class="panel"><h3 class="ref-heading">Splash Effect</h3><p class="panel-sub">An independent print-variant layered on top of a card's Rarity — a card can be both Rare and Foil, for example. Also purely cosmetic.</p>
    <div class="ref-grid">${SPLASH_EFFECT_DEFS.filter(s=>s.key!=='none').map(s=>{ const [a,b]=s.gradient; return `<div class="ref-card" style="display:flex; align-items:center; gap:10px;"><span style="flex-shrink:0; width:20px; height:20px; border-radius:50%; background:linear-gradient(135deg, ${a}, ${b}); border:1px solid var(--surface-border);"></span><b style="margin:0;">${s.label}</b></div>`; }).join('')}
  </div></div>
  <!-- 2026-09-22, explicit correction ("On Death: Spawn is NOT a passive ability... the only
       thing I imagine that is not really passive is Rally, Expose, Paralyse, Reload... etc."):
       every SKILL_DEFS/PASSIVE_DEFS entry already carries its own category:'evergreen'|'passive'
       tag (evergreen = a bundled trigger+action shorthand the generic Custom Triggers system could
       build by hand; passive = a modifier woven directly into core combat math with no generic-
       trigger equivalent) -- but this single shared heading used to lump BOTH categories under one
       "Passive abilities" label regardless of tag, which is exactly what made an evergreen skill
       like On Death: Spawn read as "passive" here. Split into two panels driven by that same
       category field instead of re-tagging entries individually. -->
  <div class="panel"><h3 class="ref-heading">Elemental Damage Types</h3><p class="panel-sub">A card's Element (set on the main form) drives its Resist/Weakness math — and each of the five below has its own signature status, one clean skill per element, all still fully independent "+ Add Skill" entries (nothing here is automatic; a Cold card doesn't get Frozen for free, it has to carry the Freeze skill too). Poison and Decay are the two exceptions — see the two cards after this list for what makes them different.</p><div class="ref-grid">${ELEMENTAL_STATUS_MAP.map(e=>`<div class="ref-card"><span class="kind">${e.dmgType}</span><b>${e.icon} ${e.statusLabel}</b><p>${e.desc}</p></div>`).join('')}
    <div class="ref-card"><span class="kind">venomous (element)</span><b>☠ Damage → Poison stacks</b><p>Unlike the other four, a Venomous-element attack is automatic and deterministic, not a chance roll: its ENTIRE damage number converts into Poison stacks on the target instead of landing as HP loss that instant — the stacks tick for real damage at the start of the next round instead (see the Venomous passive skill below for a card that stacks extra Poison on top of this). A hit that reaches the bramble instead of a card always deals its normal, unconverted damage.</p></div>
    <div class="ref-card"><span class="kind">decay (element)</span><b>🦠 Damage + Attack drain</b><p>A Decay-element attack deals its normal HP damage AND reduces the target's own Attack by that same amount (floored at 0) — both happen on every landed hit, automatically. Like Venomous, a hit that reaches the bramble instead of a card deals normal, unconverted damage.</p></div>
  </div></div>
  <div class="panel"><h3 class="ref-heading">Evergreen abilities (the "+ Add Skill" list)</h3><p class="panel-sub">A bundled trigger + action shorthand — the same thing you could build by hand with Custom Triggers, just packaged as one named skill with fewer clicks.</p><div class="ref-grid">${SKILL_DEFS.filter(p=>p.category==='evergreen' && !p.retired).map(p=>`<div class="ref-card"><span class="kind">Evergreen</span><b>${p.label}</b><p>${p.desc(p.kind==='number'?'N':(p.kind==='twoNumber'?['N','N']:(p.kind==='cardCount'?['','N']:'N')))}</p>${p.longDesc ? `<p class="ref-long">${p.longDesc}</p>` : ''}</div>`).join('')}
  </div></div>
  <div class="panel"><h3 class="ref-heading">Passive abilities (the "+ Add Skill" list)</h3><p class="panel-sub">A modifier woven directly into core combat math — always active while the card is in play, with no generic Custom Trigger equivalent.</p><div class="ref-grid">${SKILL_DEFS.filter(p=>p.category!=='evergreen' && !p.retired).map(p=>`<div class="ref-card"><span class="kind">Skill</span><b>${p.label}</b><p>${p.desc(p.kind==='number'?'N':(p.kind==='twoNumber'?['N','N']:(p.kind==='cardCount'?['','N']:'N')))}</p>${p.longDesc ? `<p class="ref-long">${p.longDesc}</p>` : ''}</div>`).join('')}
    <div class="ref-card"><span class="kind">Passive</span><b>Lumber Given (Bounty)</b><p>Its owner gains this much Lumber when it is played, and the opponent gains the same when it dies. Set on the main form.</p></div>
  </div></div>
  <div class="panel"><h3 class="ref-heading">Resistance &amp; Weaknesses</h3><p class="panel-sub">Its own dedicated area on the card form (2026-09-16) — a Resistance box and a Weakness box, side by side, separate from the "+ Add Skill" list. Each can hold any number of match-keys: a damage type, an archetype/type-tag the attacker belongs to, or another ability the attacker has.</p><div class="ref-grid">
    <div class="ref-card"><span class="kind">Resistance</span><b>Resistance</b><p>Takes half damage (min 1) from anything matching an entry in this box.</p></div>
    <div class="ref-card"><span class="kind">Weakness</span><b>Weakness</b><p>Takes DOUBLE damage from anything matching an entry in this box — the mirror of Resistance, same matching rules. Putting the same match-key in both boxes multiplies out to a net 1x (self-cancelling).</p></div>
  </div></div>
  <div class="panel"><h3 class="ref-heading">Triggers — the "On" half of a custom trigger</h3><div class="ref-grid">${TRIGGER_DEFS.filter(t=> !t.retired).map(t=>`<div class="ref-card"><span class="kind">Trigger</span><b>${trigLeadIcon({on: t.key})} ${t.label}</b><p>Fires ${t.desc}.</p></div>`).join('')}</div></div>
  <div class="panel"><h3 class="ref-heading">Actions — the "Do" half of a custom trigger</h3><div class="ref-grid">${[{label:TX('ui.act-gain'), desc:TX('ui.act-gain-desc')}, {label:TX('ui.act-grant'), desc:TX('ui.act-grant-desc')}, ...ACTION_DEFS.filter(a=> !a.retired && !GRANT_ACTS[a.key])].map(a=>`<div class="ref-card"><span class="kind">Action</span><b>${a.label}</b><p>${a.desc}</p></div>`).join('')}</div></div>
  <div class="panel"><h3 class="ref-heading">New zones &amp; resources</h3><div class="ref-grid">
    <div class="ref-card"><span class="kind">Zone</span><b>🌫 Removal Zone</b><p>Cards here can't be drawn again. Each card sent here gives its owner 1 Echo 🕯️; a Remember card here returns to the board once you have enough Echoes.</p></div>
    <div class="ref-card"><span class="kind">Resource</span><b>🕊️ Grace</b><p>A second currency. On Emerge/Ready → Gain Grace generates it; Grace Cost spends it.</p></div>
    <div class="ref-card mech-devilry-swatch"><span class="kind">Resource</span><b>😈 Devilry — ★ Dark Points</b><p>A third currency, mirroring Grace exactly. Its abilities show in a dark, blood-red box. 😈 marks the Devilry archetype itself; ★ is the resource symbol — you'll see it on any card with a "Gain Dark Points" ability, and in the HUD. Discarding a Devilry-line card (imps, demons, and other Devilry units) grants a bonus +1 Dark Point on top of its normal discard yield.</p></div>
    <div class="ref-card"><span class="kind">Resource</span><b>🪨 Stone</b><p>Dormant for now — discarding a card no longer grants it (see Lumber). Only a card's own "Gain stone" custom trigger can produce any; the HUD pill only appears while one is in play.</p></div>
    <div class="ref-card"><span class="kind">Resource</span><b>🪵 Lumber</b><p>Earned by pitching ANY card from hand (Structure or not) — the basic discard resource. Also the fuel the Refine action consumes.</p></div>
    <div class="ref-card"><span class="kind">Resource</span><b>✨ Elemental Energy</b><p>The advanced resource — not pitchable directly. Only the Refine action produces it, by consuming 1 Lumber per proc (pair Refine with the Every Turn trigger).</p></div>
    <div class="ref-card"><span class="kind">Metadata</span><b>Archetype</b><p>Optionally Grace (Ecclesia), Exile (Scrapper), or Devilry — unlocks that line's cost field and color treatment.</p></div>
    <div class="ref-card"><span class="kind">Metadata</span><b>Type Tags</b><p>Freeform-ish labels (animal type, geography, and Structure) — shown on hover, matched by name-based synergy triggers. A card with no "Structure" tag is a Unit.</p></div>
  </div></div>
  `;
}
function neCodexCopiesHTML(defId){
  const d = getCardDefs()[defId]; if(!d) return ''; try{ if(copyModelOn()) copyModelSync(defId); }catch(e){}
  const a = (myCardCopies[defId] || []).filter(Boolean); if(!a.length) return '';
  const groups = new Map(); copyOrder(defId).forEach(i=>{ const c = (myCardCopies[defId] || [])[i]; if(!c) return; const t = forgeCopyTreatment(c); if(!groups.has(t)) groups.set(t, []); groups.get(t).push(c); });
  const plain = TX('ui.nf-copy-plain'), keys = [...groups.keys()].sort((x, y)=> (x === plain ? -1 : y === plain ? 1 : x.localeCompare(y)));
  const tile = c=>{ const L = copyLevel(defId, c), cls = [copyFinishClass(d, c), c.shiny ? 'is-shiny' : ''].filter(Boolean).join(' ');
    return `<button type="button" class="ne-cx-copy" data-ne-cx-copy="${escapeAttr(c.uid || '')}" aria-label="${escapeAttr(forgeCopyTreatment(c) + ': ' + TX('ui.nf-copy-level', {n: L}))}" style="${c.shiny ? lookStyle(defId, 'shiny') : ''}"><span class="ne-cx-tile">${cardTileHTML(d, {inPlay:true, extraClass: cls})}</span><b class="ne-cx-lv">${escapeHtml(TX('ui.nf-copy-level', {n: L}))}</b></button>`; };
  return `<div class="ne-cx-copies"><h3>${escapeHtml(TX('ui.ne-cx-copies', {n: a.length}))} </h3>${keys.map(k=> `<div class="ne-cx-group"><small class="ne-cx-g">${escapeHtml(k)} ×${groups.get(k).length}</small><div class="ne-cx-row">${groups.get(k).map(tile).join('')}</div></div>`).join('')}</div>`;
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
function applyLevelStatsEditor(){ return ensureGroup("admin").then(()=> applyLevelStatsEditor.apply(this, arguments)); }
function inferMechanicLine(c){
  if(c.mechanicLine) return c.mechanicLine;
  if(c.graceCost || c.prayerReq) return 'grace';
  if(c.exileCost) return 'exile';
  if(c.devilryCost) return 'devilry';
  return 'none';
}
function skillRowHTML(){ return ensureGroup("admin").then(()=> skillRowHTML.apply(this, arguments)); }
function achvRewardKinds(def){ return Object.keys(def.reward).concat(ui36AchvCardCount(def) ? ['cards'] : [], cos2AchvChipsHTML(def.id) ? ['cosmetics'] : []); }
function achvRewardName(kind){ return kind === 'cards' || kind === 'cosmetics' ? TX('ui.achv2-' + kind) : _t((CURRENCY_META[kind] || {}).label || kind); }
function net1CardSent(){ if(!net1CardSentMap || net1CardSentUid !== cloudUserId){ net1CardSentMap = new Map(); net1CardSentUid = cloudUserId; } return net1CardSentMap; }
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
function cloudPushRating(){
  if(!sbClient || !isSignedIn() || !cloudSyncSettled()) return;
  return sbClient.from('profiles').update({ rating: myRating }).eq('id', cloudUserId).then(()=>{}, ()=>{});
}
function loadRatingLocal(){
  try{ const raw = localStorage.getItem('bramblewood_arena_rating'); if(raw) return Number(raw)||RANK_MEAN; }catch(e){}
  return RANK_MEAN;
}
function staminaCost(where){ const P = STAMINA_PLACES[where], k = placeStamina(where); return P && P.costs[k] ? P.costs[k] : null; }
function energyUpgradesBought(){ try{ return Math.max(0, Math.min(ENERGY_UPGRADE_MAX, parseInt(localStorage.getItem(ENERGY_UPGRADES_KEY)||'0', 10) || 0)); }catch(e){ return 0; } }
function useEnergyCapsule(){ if(energyCapsules() < 1) return false; addEnergyCapsules(-1); const st = settleEnergy(); st.current += ENERGY_CAPSULE_AMOUNT; saveEnergyState(st); return true; }
function closeEnergyPanel(){ const p = document.getElementById('energyPanel'); if(p) p.remove(); document.removeEventListener('pointerdown', closeEnergyPanelOutside, true); }
function msUntilNextEnergyTick(){
  const s = settleEnergy();
  if(s.current >= energyMax()) return null;
  return Math.max(0, ENERGY_REGEN_MS - (Date.now() - s.lastRegenAt));
}
function cardMaxLevel(d){ if(!d) return 10; if(d.id === 'hero') return 100; if(d.isCastle || (d.archetypes||[]).includes('Castle')) return 20; return RARITY_MAX_LEVEL[d.rarity||'common'] || 10; }
function isBaseSourceCard(id){ const d = copyBaseDef(id); try{ return !!d && cardSourceOf(d).kind === 'base'; }catch(e){ return false; } }
function materializeCopies(id, n){
  const a = myCardCopies[id] = myCardCopies[id] || []; if(a.length >= n) return false;
  while(a.length < n) a.push({foil:false, m:1, uid: newCopyUid(), level: copyBaseLevelOf(id)});
  copyModelSync(id); saveCardCopies(); return true;
}
function duplicateValue(defId){ const full = forgeSpentOn(defId, 10), n = DUPLICATE_DIVISOR[cardRarityTier(forgeBaseDef(defId))] || 18.75; return {dust: Math.round(full.dust / n), gold: Math.round(full.gold / n)}; }
function applyForgeTierEdits(ed){
  ed = ed || {};
  FORGE_TIERS.forEach((t, i)=>{ const d = FORGE_TIERS_DEFAULT[i], e = ed[t.tier] || {}; if(!d.cost) return; const num = (v, dv)=> (v != null && v !== '' && isFinite(+v)) ? Math.max(0, Math.round(+v)) : dv;
    t.cost = {gold: num(e.gold, d.cost.gold), dust: num(e.dust, d.cost.dust)}; t.strange = num(e.strange, d.strange || 0); t.map = num(e.map, d.map); });
}
function saveMyLeader(){ if(deckDraftActive()) return markDeckDirty(); try{ if(myLeaderId) localStorage.setItem('bramblewood_arena_leader', myLeaderId); else localStorage.removeItem('bramblewood_arena_leader'); }catch(e){} if(typeof syncActiveDeckFromGlobals==='function') syncActiveDeckFromGlobals(); }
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
function heroNextRarity(L){ const n = HERO_RARITY_STEPS.find(([at])=> at > L); return n ? {level:n[0], rarity:n[1]} : null; }
function saveMateria(){ try{ localStorage.setItem('bramblewood_materia_v1', JSON.stringify(myMateria)); }catch(e){} }
function socketApplyProblem(id, uid, kind){
  const d = getCardDefs()[id]; if(!d || !cardHasSocket(d)) return 'no-socket';
  const c = socketCopyOf(id, uid); if(!c || !c.uid) return 'no-copy';
  if(!ENCHANTS[kind]) return 'no-gem';
  socketsNormalize(id); if(gemParts(copySocketGem(id, c.uid)).length >= socketSlotsOf(d)) return 'full';
  if((materiaStore()[kind]||0) < 1) return 'no-gem';
  if(!canAffordCost(socketCost(d, 'apply'))) return 'short';
  return null;
}
function encodeDeckCode(d){
  const payload = { n: (d.name||'Deck').slice(0,40), c: d.characterId||'castle', l: d.leaderId||null, d: Object.assign({}, d.counts||{}) };
  return DECK_CODE_PREFIX + b64EncodeUnicode(JSON.stringify(payload));
}
function liveKnownDeck(deck){ const defs = getCardDefs(), out = {}; Object.keys(deck || {}).forEach(id=>{ const n = Math.min(DECK_SIZE, Math.floor(Number(deck[id]) || 0)); if(Object.prototype.hasOwnProperty.call(defs, id) && n > 0) out[id] = n; }); return out; }
async function liveDisputeCheck(m){
  if(matchState !== m || m.over || m.liveReported || m.liveDisputeAt || !sbClient) return;
  if(!document.hidden) try{
    const { data, error } = await sbClient.from('live_matches').select('status, reports').eq('id', m.liveMatchId).maybeSingle();
    if(!error && data && data.status !== 'active') return;
    if(!error && data && data.reports && data.reports[m.liveOpponentId] && matchState === m && !m.over && !m.liveReported){
      m.liveDisputeAt = Date.now();
      if(m.liveRole === 'peer') sendLiveIntent({type: 'sync', fromSeat: m.liveMySeat});
      setTimeout(()=> liveDispute(m), LIVE_DISPUTE_GRACE_MS); return; }
  }catch(e){}
  setTimeout(()=> liveDisputeCheck(m), LIVE_DISPUTE_POLL_MS);
}
function loadAsyncGhosts(){ try{ return JSON.parse(localStorage.getItem(ASYNC_GHOSTS_KEY)||'[]') || []; }catch(e){ return []; } }
function dialogueReadMs(text){ return Math.round(Math.min(DIALOGUE_READ_MAX_MS, Math.max(1800, 1000 + String(text||'').length * 55)) * dialogueSpeedMul()); }
function storyStageLines(lines){ const defs = getCardDefs(); return lines.map(l=>{ const sp = speakerFor(l.who), d = sp.card && defs[sp.card];
  return {who: DIALOGUE_SPEAKERS[l.who] ? l.who : (sp.card || String(l.who || '')), card: sp.card, name: sp.name, text: l.text, mood: l.mood, src: sp.art || (d && d.art) || ''}; }); }
function storyBossStage(mapId, nodeKey, node, opts){
  if(!opts || !opts.stage || opts.skipEnergyCost || !storyBossPending(mapId, node) || !window.StoryUI || !StoryUI.stage) return false;
  if(StoryUI.staging()) return true;
  if(!(node.tower && towerFloorCleared(node)) && currentEnergy() < fightEnergyCost(mapId, node)) return false;
  const id = storyFightScriptId(mapId, node), script = id && dialogueScript(id); if(!script || storyStageRun(script).length < script.lines.length) return false;
  storyStagePlay(script, id).then(n=>{ if(n < 0 || (matchState && !matchState.over)) return;
    setDialogueFlag('boss:' + mapId + ':' + nodeKey, true);
    if(!startConquestMatch(mapId, nodeKey, Object.assign({}, opts, {stage: false}))) setDialogueFlag('boss:' + mapId + ':' + nodeKey, false); });
  return true;
}
function s1lEnderDone(map){ const e = mapEnderNodeOf(map.id); return !!(e && (loadConquestProgress().completed || []).includes(conquestNodeId(map.id, e.key))); }
function storyTwoArrive(map){
  const n = storyTwoDown ? 0 : storyTwoDue(); if(!n) return false; s1lRun = true;
  const ok = ()=> currentTab === 'play' && playSubTab === 'conquest' && conquestSelectedMap === map.id && !s1lBusy() && !storyTwoHold();
  (async ()=>{ try{ await ensureGroup('story2').catch(()=>{ storyTwoDown = true; }); if(storyTwoDown) return; await sleep(1200);
      if(await s1lWhenFree(map, storyTwoHold) && await BramblewoodStory2.play(n, ok)) setDialogueFlag('s2:' + n, true); }catch(e){} finally{ s1lRun = false; if(storyTwoDown) storyGuideArrive(map); } })();
  return true;
}
function msToLocalMidnight(){ const n = new Date(), m = new Date(n); m.setHours(24, 0, 0, 0); return m - n; }
function saveWandererState(w){ try{ localStorage.setItem(WANDERER_KEY, JSON.stringify(w)); }catch(e){} }
function wandererMysteryLineHTML(){ return `❓ Mystery Boosters: <b>${mysteryPacksLeft()} of ${MYSTERY_PER_VISIT}</b> left this visit`; }
function shieldMapOf(node){ let no = fightMapNumber(node);   const m = node && node.floor > 1 ? mapOfNode(node) : null; if(m && m.endless && !m.tower) no += (node.floor - 1) * ENDLESS_FLOOR_CURVE.floorMaps; return no; }
function wetMap(mid){ const b = MAP_BIOME_OF[mid] || (()=>{ const m = CONQUEST_MAPS.find(x=> x.id === mid); return m && m.parent ? MAP_BIOME_OF[m.parent] : null; })(); return b === 'beach' || b === 'water' || b === 'reef'; }
function slipPctOf(v){ return Math.min(100, v === true ? 50 : (Number(v) > 0 ? Number(v) : (v ? 50 : 0))); }
function boonDefOf(id){ try{ return (typeof SELFISH_BOONS !== 'undefined' && SELFISH_BOONS[id]) || null; }catch(e){ return null; } }
function gainTableAt(pts, L){ L = Number(L) || 0; if(L <= pts[0][1]) return 0;
  for(let i = 1; i < pts.length; i++) if(L <= pts[i][1]) return pts[i-1][0] + (L - pts[i-1][1]) / (pts[i][1] - pts[i-1][1]) * (pts[i][0] - pts[i-1][0]);
  return pts[pts.length - 1][0]; }
function pl2SaveXpPending(){ try{ if(pl1XpPending) localStorage.setItem(PL2_XP_KEY, JSON.stringify(pl1XpPending)); else localStorage.removeItem(PL2_XP_KEY); }catch(e){} }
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
function skirmishKitLeftToday(){
  if(!featureUnlockedSafe('fieldkit')) return 0;
  const o = loadItems(); return o.winDay === itemDay() ? Math.max(0, SKIRMISH_KIT_PER_DAY - (o.winCount||0)) : SKIRMISH_KIT_PER_DAY;
}
function grantBossKitItem(){
  if(!featureUnlockedSafe('fieldkit')) return null;
  const o = loadItems(), pool = Object.keys(ITEM_DEFS).filter(id=> (o.counts[id]||0) < ITEM_CAP); if(!pool.length) return null;
  const tot = pool.reduce((t, id)=> t + (SKIRMISH_KIT_WEIGHT[id] || 1), 0); let x = Math.random() * tot, pick = pool[pool.length - 1];
  for(const id of pool){ x -= (SKIRMISH_KIT_WEIGHT[id] || 1); if(x < 0){ pick = id; break; } }
  o.counts[pick] = (o.counts[pick]||0) + 1; saveItems(o);
  return {id: pick, boss: true};
}
function errandsBoardHTML(){
  if(!errandsOpen()) return '';
  const e = loadErrands(), defs = getCardDefs(), seenQ = questSeenSet();
  const portrait = sp=> sp.art ? `<img src="${escapeAttr(sp.art)}" alt="" loading="lazy" decoding="async">` : `<span>${sp.icon||'📌'}</span>`;
  const rwChips = t=>{ const rw = errandReward(t); return `<span class="er-rw-chip" title="Dust">✨ ${rw.dust}</span><span class="er-rw-chip" title="Maple Leaves">${(CURRENCY_META.gold||{}).glyph||'🍁'} ${rw.gold}</span><span class="er-rw-chip" title="Experience">⭐ 20</span>${t.shard ? `<span class="er-rw-chip" title="Iron Shard">${(defs['iron-shard']||{}).icon||'🔩'} Iron Shard</span>` : ''}`; };
  const day = at=>{ try{ return new Date(at).toLocaleDateString(undefined, {day:'numeric', month:'short'}); }catch(_){ return ''; } };
  const writ = (t, who, cls, status, inner, foot, qid, claimId)=>{ const sp = DIALOGUE_SPEAKERS[who] || {};
    return `<article class="er-writ ${cls}" data-qid="${escapeAttr(qid || '')}" ${claimId ? `data-errand-claim="${escapeAttr(claimId)}" role="button" tabindex="0" aria-label="Claim reward"` : ''}>
      <header class="er-band"><span class="er-kind">📜 Quest</span>${qid ? questNewTag(qid, seenQ) : ''}<span class="er-status">${status}</span></header>
      <div class="er-top"><span class="er-portrait" aria-hidden="true">${portrait(sp)}</span>
        <div class="er-titles"><h3 class="er-title">${escapeHtml(t.title || t.label || '')}</h3><div class="er-by">Asked by <b>${escapeHtml(sp.name || who || '')}</b></div></div></div>
      <blockquote class="er-ask">“${escapeHtml(t.ask || '')}”</blockquote>
      ${inner}
      <div class="er-reward"><span class="er-k">Reward</span><span class="er-rw-chips">${rwChips(t)}</span></div>
      <footer class="er-foot">${foot}</footer>
    </article>`; };
  const act = e.active.map(x=>{ const t = ERRAND_TEMPLATES.find(z=> z.id===x.tid) || {mu:0.05, label:x.label}, v = errandProgress(x), done = v >= x.goal;
    const inner = `<div class="er-task"><span class="er-k">Task</span><span class="er-task-l">${escapeHtml(x.label)}</span></div>
      <div class="er-prog" role="progressbar" aria-valuemin="0" aria-valuemax="${x.goal}" aria-valuenow="${v}" aria-label="${escapeAttr(x.label)}"><span class="er-bar"><span style="width:${Math.round(v/x.goal*100)}%"></span></span><b>${v}<small>/${x.goal}</small></b></div>`;
    const foot = done ? `<span class="er-meta">Taken ${escapeHtml(day(x.at))}</span><span class="er-claimhint" aria-hidden="true">🎁 Claim</span>`
      : `<span class="er-meta">Taken ${escapeHtml(day(x.at))}</span><button type="button" class="er-drop" data-errand-drop="${x.id}" title="Give up this quest">✕ Drop</button>`;
    return writ(t, x.who, done ? 'is-ready' : '', done ? 'Done: claim it' : '', inner, foot, 'er:' + x.id, done ? x.id : ''); }).join('');
  const offers = e.offers.map(o=>{ const t = ERRAND_TEMPLATES.find(z=> z.id===o.tid); if(!t) return '';
    const inner = `<div class="er-task"><span class="er-k">Task</span><span class="er-task-l">${escapeHtml(t.label)}</span></div>`;
    const full = e.active.length >= ERRANDS_MAX;
    const foot = `<span class="er-meta">${full ? `You have ${ERRANDS_MAX} quests already` : 'Open until midnight'}</span><span class="er-acts"><button type="button" class="er-drop" data-errand-skip="${t.id}">Not now</button><button type="button" class="er-seal is-take" data-errand-take="${t.id}" ${full ? 'disabled title="Finish or drop one first"' : ''}>📌 Take it</button></span>`;
    return writ(t, t.who, 'is-offer', 'Offered', inner, foot, 'eo:' + t.id, ''); }).join('');
  return `<section class="qn-board qn-errands er-board" id="qnErrands">
    <div class="qn-sign"><b>Quests</b><span>${e.active.length}/${ERRANDS_MAX} taken${e.done ? ` · ${e.done} done` : ''}</span></div>
    ${act ? `<div class="er-writs">${act}</div>` : ''}
    ${offers ? `<div class="er-sub">Offered on the road</div><div class="er-writs">${offers}</div>` : ''}
    ${!act && !offers ? '<p class="er-empty">No quests yet. Folk on the road ask for favours after a fight now and then: say yes, and their writ goes up here.</p>' : ''}
  </section>`;
}
function profileMedalsHTML(){ return `<div class="panel pf-medals"><h3>🏅 Medals</h3><div class="qn-medals pf-medal-case">${medalsGridHTML()}</div></div>`; }
function noticesClearableFirst(root){
  clearInterval(noticeShakeT);
  const hot = [...root.querySelectorAll('.qn-note.is-ready, .er-writ.is-ready')];
  hot.reverse().forEach(n=>{ n.classList.add('is-clearable'); n.parentElement.prepend(n); });
  if(!hot.length || reducedMotion()) return;
  const shake = ()=>{ if(!root.isConnected || root.hidden){ clearInterval(noticeShakeT); return; }
    root.querySelectorAll('.is-clearable').forEach(n=>{ n.classList.remove('is-shaking'); void n.offsetWidth; n.classList.add('is-shaking'); }); };
  shake(); noticeShakeT = setInterval(shake, 8000);
}
function openQuestsModal(focus){
  const overlay = document.getElementById('authGateOverlay'); if(!overlay) return;
  const prevScroll = overlay.querySelector('.quests-modal') ? overlay.querySelector('.quests-modal').scrollTop : 0;
  const opening = overlay.hidden || !overlay.querySelector('.quests-modal');
  if(focus === 'errands' || focus === 'notices' || focus === 'scales') noticesSubTab = focus;
  overlay.innerHTML = questsModalHTML(); overlay.hidden = false; noticesClearableFirst(overlay);
  if(opening) questBoardEntrance(overlay.querySelector('.quests-modal'));
  fxHook('questBoardOpen', overlay.querySelector('.quests-modal'), opening);
  overlay.querySelector('.quests-modal').scrollTop = prevScroll;
  const close = ()=>{ overlay.hidden = true; overlay.innerHTML = ''; if(questsKeyHandler){ document.removeEventListener('keydown', questsKeyHandler); questsKeyHandler = null; } };
  if(questsKeyHandler) document.removeEventListener('keydown', questsKeyHandler);
  questsKeyHandler = e=>{ if(e.key==='Escape') close(); };
  document.addEventListener('keydown', questsKeyHandler);
  document.getElementById('qsClose').onclick = close;
  overlay.onclick = e=>{ if(e.target===overlay) close(); };
  overlay.querySelectorAll('[data-claim-id]').forEach(b=> b.addEventListener('click', ()=>{ const r = b.getBoundingClientRect(), k = b.dataset.claimKind, id = b.dataset.claimId; const res = claimQuest(k, id); openQuestsModal();
    if(!dopa2NoticeSeal(k, id, r, res)) questRewardFlight(r, res); }));
  overlay.querySelectorAll('[data-qid]').forEach(n=>{ const seen = ()=>{ questMarkSeen(n.dataset.qid); const t = n.querySelector('.qn-new'); if(t) t.remove(); };
    n.addEventListener('mouseenter', seen); n.addEventListener('click', seen, true); n.addEventListener('focus', seen); });
  overlay.querySelectorAll('[data-claim-id][role="button"], [data-errand-claim][role="button"]').forEach(n=> n.addEventListener('keydown', e=>{ if((e.key === 'Enter' || e.key === ' ') && e.target === n){ e.preventDefault(); n.click(); } }));
  overlay.querySelectorAll('[data-swap-id]').forEach(b=> b.addEventListener('click', ()=>{ const old = b.closest('.qn-note'), ghost = questNoteGhost(old);
    if(!swapDailyNotice(b.dataset.swapId)){ if(ghost) ghost.remove(); return; }
    openQuestsModal(); if(ghost) questNoteFall(ghost); }));
  overlay.querySelectorAll('[data-errand-claim]').forEach(b=> b.addEventListener('click', ()=>{ const r = b.getBoundingClientRect(); const rw = claimErrand(b.dataset.errandClaim); if(rw){ openQuestsModal(); rewardRush(r, rw, {xp:20}); } else denyShake(b); }));
  overlay.querySelectorAll('[data-errand-take]').forEach(b=> b.addEventListener('click', ()=>{ if(acceptErrand(b.dataset.errandTake)) openQuestsModal(); else denyShake(b); }));
  overlay.querySelectorAll('[data-errand-skip]').forEach(b=> b.addEventListener('click', ()=>{ dismissErrandOffer(b.dataset.errandSkip); openQuestsModal(); }));
  overlay.querySelectorAll('[data-errand-drop]').forEach(b=> b.addEventListener('click', ()=>{ if(b.dataset.armed){ abandonErrand(b.dataset.errandDrop); openQuestsModal(); } else { b.dataset.armed = '1'; b.textContent = 'Drop it?'; } }));
  overlay.querySelectorAll('[data-scale-claim]').forEach(b=> b.addEventListener('click', ()=>{ const res = claimScaleTrailFinale(); if(!res){ denyShake(b); return; } openQuestsModal(); showScaleTrailReward(res); }));
  overlay.querySelectorAll('[data-qn-tab]').forEach(b=> b.addEventListener('click', ()=>{ if(noticesSubTab === b.dataset.qnTab) return; noticesSubTab = b.dataset.qnTab; try{ SoundKit.pageTurn && SoundKit.pageTurn(); }catch(_){}
    openQuestsModal(); const m = overlay.querySelector('.quests-modal'); if(m) m.scrollTop = 0; const t = overlay.querySelector(`[data-qn-tab="${noticesSubTab}"]`); if(t) t.focus(); }));
  overlay.querySelectorAll('[data-qn-go]').forEach(b=> b.addEventListener('click', ()=>{ let t = overlay.querySelector(b.dataset.qnGo);
    if(!t && noticesSubTab !== 'notices'){ noticesSubTab = 'notices'; openQuestsModal(); t = overlay.querySelector(b.dataset.qnGo); }
    if(!t) return;
    try{ t.scrollIntoView({block:'start', behavior: reducedMotion() ? 'auto' : 'smooth'}); }catch(_){} t.classList.remove('qn-flash'); void t.offsetWidth; t.classList.add('qn-flash'); }));
}
function loadAbRun(){ try{ return JSON.parse(localStorage.getItem(AB_RUN_KEY)||'null'); }catch(e){ return null; } }
function abDisplayDef(run, id){
  const base = getCardDefs()[AutoB.baseId(id)]; if(!base) return null;
  const side = AutoB.sideDefs(getCardDefs(), 'view', run.patches);
  return side.extra[side.idFor(AutoB.baseId(id))] || base;
}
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
function resumeDerivedDefs(snap){
  matchDefsOverlay = Object.assign({}, snap.defsOverlay); Object.keys(matchDefsOverlay).forEach(id=>{ matchDefsOverlay[id] = eng35ExpandDef(matchDefsOverlay[id]); });
  const found = snap.conquestNode && findConquestNode(snap.conquestNode.mapId, snap.conquestNode.nodeId), node = found && found.node;
  if(node) matchLeaderGrantMap = prepareLeaderGrants(node);
  invalidateCardDefs(); let defs = getCardDefs(), n = 0;
  const ids = new Set((JSON.stringify(snap.players || {}).match(/"[a-z0-9][\w-]*(?:@lv\d+|~[\w-]+)"/g) || []).map(s=> s.slice(1, -1)));
  ids.forEach(id=>{ if(defs[id]) return; const root = id.split(/[~@]/)[0]; let mm, d = null;
    try{ if((mm = /^(.+)@lv(\d+)$/.exec(id)) && node){ levelledEnemyDeck(Object.assign({}, node, {cardLevels: {[mm[1]]: +mm[2]}}), {[mm[1]]: 1}); d = matchDefsOverlay[id]; }
      else if((mm = /^(.+)~cp(\d+)(?:g(.+))?$/.exec(id))) d = copyDefAt(mm[1], +mm[2], mm[3] == null ? undefined : mm[3] === 'x' ? null : mm[3]); }catch(e){}
    if(!d && defs[root]) d = Object.assign({}, defs[root], {id, derivedFrom: root, locked: false});
    if(d){ matchDefsOverlay[id] = d; n++; } });
  invalidateCardDefs(); defs = getCardDefs();
  Object.values(matchDefsOverlay).forEach(d=>{ if(d && d.art == null && defs[d.derivedFrom]) d.art = defs[d.derivedFrom].art; });
  return n;
}
function arenaDataReady(){ try{ return typeof CARD_DEFS_BASELINE !== 'undefined' && Object.keys(CARD_DEFS_BASELINE).length > 0 && typeof todaysArenaRuleset === 'function'; }catch(e){ return false; } }
function ambushLocksNode(map, node){ return false; }
function designedNodeBase(mapId, key){
  const b = (CONQUEST_MAPS_BASELINE.find(m=> m.id === mapId) || C13_ADMIN_BASE.find(m=> m.id === mapId)   || {nodes:[]}).nodes.find(n=> n.key === key);
  if(b){ const j = JUMPER_SKIRMISHES.find(x=> x.map === mapId && x.before === key);
    if(!j) return b; const c = JSON.parse(JSON.stringify(b)); c.requires = jumperBeforeLinks(c.requires, j); return c; }
  const s = secretEntryOf(mapId, key); if(!s) return {};
  return Object.assign(JSON.parse(JSON.stringify(s.e.node)), {requires: secretDesignedLinks(mapId, key)});
}
function hiddenJustRevealed(key){ const st = hiddenState(); return !!st.found[key] && !st.popped[key]; }
function emojiFacing(emoji, movingLeft){ const right = EMOJI_FACES_RIGHT.has(String(emoji||'').trim()); return (movingLeft === right) ? -1 : 1; }
function mfxGeo(canvas){
  const layout = document.getElementById('conquestLayout'); if(!layout || !canvas || !canvas.isConnected) return null;
  const L = layout.getBoundingClientRect(), C = canvas.getBoundingClientRect(); if(!(L.width > 0) || !(C.width > 0)) return null;
  const s = Math.max(L.width / 256, L.height / 144), dw = 256 * s, dh = 144 * s, ox = L.left + (L.width - dw) / 2, oy = L.top + (L.height - dh) / 2;
  return {L, C, s, dw, dh, ax: ox - C.left, ay: oy - C.top, lx: L.left - C.left, ly: L.top - C.top,
    key: [L.left, L.top, L.width, L.height, C.left, C.top, C.width, C.height].map(v=> Math.round(v)).join(',')};
}
function bal24Mark(key){ return ((BAL24_PRO_MARKS && BAL24_PRO_MARKS.marks) || {})[key] || null; }
function bal24WinLineHTML(key, weak){ const m = adminModeEnabled ? bal24Mark(key) : null; if(!m || m.win == null) return '';
  const b = (BAL24_PRO_MARKS.rule || {}).band || [0.15, 0.30], inBand = m.win >= b[0] && m.win <= b[1], lo = Math.round(b[0] * 100), hi = Math.round(b[1] * 100);
  return `<p class="panel-sub bal24-winline" data-band="${inBand ? 'in' : 'out'}"><b>${escapeHtml(TX(weak ? 'ui.bal24-wpro-win' : 'ui.bal24-pro-win', {pct: Math.round(m.win * 100)}))}</b> <span class="bal24-band">${escapeHtml(TX(inBand ? 'ui.bal24-band-in' : 'ui.bal24-band-out', {lo, hi}))}</span>${m.flag ? ' ' + bal24PillHTML(key) : ''}${bal24RefLineHTML(key, weak, m)}</p>`; }
function ref6LabelHTML(mapId, node){
  const R = REF6_LABELS, f = adminModeEnabled && node && R && R.fights ? R.fights[mapId + ':' + node.key] : null; if(!f || f[0] == null) return '';
  const pc = x=> Math.round(x), more = [f[3] != null ? TX('ui.ref6-mapref', {pct: pc(f[3])}) : '', f[4] != null ? TX('ui.ref6-ref2', {pct: pc(f[4])}) : ''].filter(Boolean);
  const tip = TX('ui.ref6-tip', {tag: R.tag, date: String(R.generated || '').slice(0, 10), k: R.players, g: f[5] != null ? f[5] : '?', n: R.games, m: R.refGames});
  return `<p class="panel-sub ref6-label" data-ref6-mean="${pc(f[0])}" title="${escapeAttr(tip)}"><b>${escapeHtml(TX('ui.ref6-label', {k: R.players, pct: pc(f[0]), lo: pc(f[1]), hi: pc(f[2])}))}</b>${more.map(t=> ` · <span style="white-space:nowrap">${escapeHtml(t)}</span>`).join('')  }</p>`;
}
function drawSkirmEnemy(mapId, entry, rnd){
  rnd = rnd || Math.random; const list = (entry && entry.decks) || []; if(!list.length) return null;
  const d = list[Math.floor(rnd() * list.length)], deck = Object.assign({}, d.deck || {}); let special = null;
  try{
    const defs = getCardDefs(), cap = Math.max(1, ((PRO_SKIRMISHES && PRO_SKIRMISHES.rule) || {}).maxCopies || 4);
    const pool = (mpEntry(mpTopOf(mapId)).special || []).filter(id=> defs[id] && (deck[id] || 0) < cap && !(defs[id].effects && defs[id].effects.leader));
    if(pool.length && !(entry && entry.weak) && rnd() < SKIRM_SPECIAL_ODDS){
      const copies = Object.keys(deck).flatMap(id=> Array(deck[id] | 0).fill(id));
      if(copies.length){ const out = copies[Math.floor(rnd() * copies.length)], sp = pool[Math.floor(rnd() * pool.length)];
        deck[out]--; if(deck[out] <= 0) delete deck[out]; deck[sp] = (deck[sp] || 0) + 1; special = sp; } }
  }catch(e){}
  return {id: d.id, deck, special};
}
function saveRefPlayPrefs(p){ try{ localStorage.setItem(REF_PLAY_KEY, JSON.stringify({on: !!p.on, set: p.set || refDefaultSet(), v: 2})); }catch(e){} }
function findXrefFight(key){
  for(const id of Object.keys(proMapEntries())){ if(xrefKeyOf(id) !== key) continue;
    const ent = proMapEntries()[id], vs = xrefVsFor(id), e = proEntriesOf(ent).find(x=> x.id === vs), map = CONQUEST_MAPS.find(m=> m.id === id); if(!e || !map) return null;
    const ck = id + ':REF:' + e.id; let n = PRO_NODE_CACHE.get(ck);
    if(!n){ const pn = proNodeOf(id, e, ent); n = Object.assign({}, pn, {key, name: key + ' vs ' + e.id, icon: '🎯', xref: true, xrefVs: e.id, rules: Object.assign({}, pn.rules), deck: Object.assign({}, pn.deck), leaders: (pn.leaders || []).slice()});
      NODE_MAP_HINT.set(n, id); PRO_NODE_CACHE.set(ck, n); }
    return {map, node: n, entry: e, xref: true}; }
  return null;
}
function proLinkFor(key){ try{ return location.origin + location.pathname + '#pro=' + encodeURIComponent(key); }catch(e){ return '#pro=' + key; } }
function worldRevealed(){
  if(!loadTutorial2Done() && !(typeof conquestLayoutEdit !== 'undefined' && conquestLayoutEdit)) return false;
  if(adminModeEnabled) return true;
  try{ if(localStorage.getItem('bramblewood_world_open_v1') === '1') return true; }catch(e){}
  try{ const p = loadConquestProgress(); if(conquestMapCleared('m1')) return true;
    return p.completed.some(id=> !['m1','mq','mf','mtut'].includes(String(id).split(':')[0])); }catch(e){ return true; }
}
async function setDecorGate(map, lkey, fromKey){
  const o = Object.assign({}, (mapLayoutOf(map.id)||{})[lkey] || {});
  const spot = lkey.startsWith('~spot:') ? FEATURE_SPOTS.find(sp=> '~spot:' + sp.key === lkey) : null;
  const cur = lkey.startsWith('~spot:') ? (spot ? spotAfter(spot) : null) : decorAfter(map.id, lkey, null);
  o.after = cur === fromKey ? '' : fromKey;
  if(!mapLayoutOverrides[map.id]) mapLayoutOverrides[map.id] = JSON.parse(JSON.stringify(mapLayoutFileOf(map.id) || {}));
  mapLayoutOverrides[map.id][lkey] = o;
  const published = await publishMapLayout(map.id);
  const n = map.nodes.find(x=> x.key === fromKey);
  showToast(o.after ? TX('toast.it-now-appears-after', {v1: n ? n.name : fromKey, v2: published ? ' · published' : ''}) : TX('toast.it-s-always-there-now', {v1: published ? ' · published' : ''}), 'ok');
}
function mapLayoutToolbarHTML(map){
  const custom = !!mapLayoutOverrides[map.id];
  if(conquestLinkEdit) return `<div class="map-layout-bar conquest-scrim editing"><span class="ml-note"><b>🔗 Editing links.</b> Click a skirmish, then the one it should unlock (or a map tile it should reveal). Click a linked pair again to unlink.</span>
    <span class="ml-group"><button type="button" class="btn small primary" id="mlLinksDone">Done</button></span></div>`;
  if(!conquestLayoutEdit){
    const nEdits = mapEditList(map).length;
    return `<div class="map-layout-bar conquest-scrim"><button type="button" class="btn small" id="mlEdit" title="Move the skirmishes">📐 Layout</button><button type="button" class="btn small" id="mlLinks" title="Choose which skirmish unlocks which">🔗 Links</button><button type="button" class="btn small" id="mlNewSkirmish" title="Add a skirmish">➕ Skirmishes</button><button type="button" class="btn small" id="mlMapCards" title="${escapeAttr(TX('ui.mp-btn-tip'))}">🃏 ${escapeHtml(TX('ui.mp-title'))}</button>${typeof ui29OpenPackEditor === 'function' ? `<button type="button" class="btn small" id="mlPacks" title="${escapeAttr(TX('ui.ui29-btn-tip'))}">${escapeHtml(TX('ui.ui29-btn'))}</button>` : ''  }<button type="button" class="btn small" id="mlClearMap" title="Count every fight on this map as cleared (S rank), with its card rewards">✅ Clear map</button><button type="button" class="btn small ghost" id="mlUnclearMap" title="Set every fight on this map back to not cleared">↩ Unclear map</button><button type="button" class="btn small" id="mlPlayers" title="${escapeAttr(TX('ui.adminu1-sub'))}">👥 ${escapeHtml(TX('ui.adminu1-title'))}</button><!-- 2026-10-29 (package UI3, S8): the player list from the map's admin bar too -->
      ${nEdits ? `<button type="button" class="btn small" id="mlEdits" title="Every change to this map, with Revert">📝 Edits (${nEdits})</button>` : ''}
      <span class="ml-note">${custom ? 'Custom layout' : 'Auto layout'} · Admin</span></div>`;
  }
  const g = (v,l)=> `<button type="button" class="btn small ${mapLayoutGrid===v?'primary':'ghost'}" data-mlgrid="${v}">${l}</button>`;
  return `<div class="map-layout-bar conquest-scrim editing">
    <span class="ml-note"><b>Editing layout.</b> Drag skirmishes to move them. Arrow keys nudge the focused one.</span>
    <span class="ml-group">Grid ${g(0,'Off')}${g(2.5,'Fine')}${g(5,'Medium')}${g(10,'Coarse')}</span>
    <span class="ml-group"><button type="button" class="btn small ghost" id="mlReset" title="Drop the custom positions and go back to the generated trail">↺ Auto layout</button>
    <button type="button" class="btn small ghost" id="mlCancel">Cancel</button>
    <button type="button" class="btn small primary" id="mlSave">💾 Save${cloudCardAdmin?' & publish':''}</button></span>
  </div>`;
}
function mapRoadGeom(map, positions, j, i){
  const A = positions[j], B = positions[i], dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1;
  const blocked = positions.some((P, k)=>{ if(k===i || k===j || (map.nodes[k] && map.nodes[k].ambush)) return false; const t = ((P.x-A.x)*dx + (P.y-A.y)*dy) / (L*L); if(t < 0.08 || t > 0.92) return false; return Math.abs((P.x-A.x)*dy - (P.y-A.y)*dx) / L < 4.5; });
  if(!blocked) return {blocked: false, cx: (A.x+B.x)/2, cy: (A.y+B.y)/2};
  const nx = -dy / L, ny = dx / L, bow = Math.min(18, 6 + L*0.18);
  return {blocked: true, cx: (A.x+B.x)/2 + nx*bow*(ny > 0 ? -1 : 1), cy: (A.y+B.y)/2 + ny*bow*(ny > 0 ? -1 : 1)};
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
function tutPairCentred(map, pos){
  const idx = map.nodes.map((n, i)=> n.kind === 'tutorial' ? i : -1).filter(i=> i >= 0 && pos[i]);
  if(!idx.length) return pos;
  const out = pos.slice();
  idx.forEach(i=>{ out[i] = {x: map.nodes[i].stage === 2 ? 64 : 36, y: 52}; });
  return out;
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
function saveDungeonTickets(s){ try{ localStorage.setItem(DUNGEON_TICKETS_KEY, JSON.stringify(s)); }catch(e){} }
function dungeonTicketsLeft(){ return loadDungeonTickets().n; }
function premiumFromProfile(row){ if(!row || typeof row !== 'object') return false; if(row.premium === true) return true; const v = Number(row.lifetime_spend_usd); return isFinite(v) && v > PREMIUM_SPEND_USD; }
async function refreshPremiumFlag(){
  try{ cloudPremium = false; if(typeof sbClient === 'undefined' || !sbClient || !cloudUserId) return; const { data, error } = await (typeof cloudOwnProfile === 'function' ? cloudOwnProfile() : sbClient.from('profiles').select('*').eq('id', cloudUserId).maybeSingle()); if(!error) cloudPremium = premiumFromProfile(data); }catch(e){}
}
function isPremiumPlayer(){
  if((typeof adminModeEnabled !== 'undefined' && adminModeEnabled) || (typeof adminAllowed === 'function' && adminAllowed())) return true;
  try{ return cloudPremium === true; }catch(e){ return false; }
}
function pl2OpenCoopPop(id){
  id = id || 'hollow';
  document.querySelectorAll('.pl2-coop-pop').forEach(x=> x.remove());
  const w = document.createElement('div'); w.className = 'pl2-coop-pop'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', gdThemedName(id));
  w.innerHTML = `<div class="pl2-coop-back" data-pl2-coop-close></div><div class="panel dungeons-panel pl2-coop-box"><button type="button" class="pl2-coop-x" data-pl2-coop-close aria-label="✕">✕</button><div class="dg-list">${groupDungeonCardHTML(id)}</div></div>`;
  document.body.appendChild(w);
  w.addEventListener('click', e=>{ if(e.target.closest('[data-pl2-coop-close]') || e.target.closest('[data-gd-open]')) setTimeout(()=> w.remove(), 0); });
}
function gdCost(){ return CoopM ? CoopM.ENERGY_COST : 5; }
function gdFillCpuSeats(start){
  try{ (start && start.seats || []).forEach(x=>{ if(x && x.cpu && !(x.deck && Object.keys(x.deck).length)){ const d = gdFillerDeck(start.seed, x.seat | 0); if(d && Object.keys(d).length){ x.deck = d; x.filler = true; } } }); }catch(e){}
}
function gdCodeValid(v){ return /^[A-Z0-9]{4,6}$/.test(String(v || '')); }
function gdCpuDelay(T, seat){ const first = !T || (T.round | 0) <= 1, ms = Math.round(first ? 500 + Math.random() * 1000 : 500 + Math.random() * 2500); try{ (GD.cpuDrawn = GD.cpuDrawn || []).push({round: T ? T.round : 0, seat, ms}); if(GD.cpuDrawn.length > 60) GD.cpuDrawn.shift(); }catch(e){} return ms; }
function gdPayLineHTML(){ return `<span class="mp1-gd-pay">💰 ${escapeHtml(TX(gdFullPaysLeft() > 0 ? 'ui.mp1-gd-pay-full' : 'ui.mp1-gd-pay-used'))}</span>`; }
function gdInvite(id, name){
  if(!sbClient || !id) return;
  try{ const ch = sbClient.channel('bw-coop-inv-' + id); ch.subscribe(st=>{ if(st !== 'SUBSCRIBED') return; ch.send({type: 'broadcast', event: 'invite', payload: {code: GD.code, from: cloudUserId, name: gdMyName()}}); setTimeout(()=>{ try{ sbClient.removeChannel(ch); }catch(e){} }, 4000); });
    showToast(TX('ui.ar3-invite-sent', {v1: name}), 'ok'); }catch(e){}
}
function gdDecorateBoard(m){
  const S = GD.s; if(!m || !m.coop || !S) return;
  const range = m._slotRange || 0, defs = getCardDefs();
  Object.values(S.pending).forEach(p=>{ if(p.kind !== 'play' || p.row == null) return;
    const rowEl = p.row ? document.querySelector(`#battlefieldInner .reserve-row[data-respid="1"][data-resrow="${p.row}"]`) : document.getElementById('rowMine'); if(!rowEl) return;
    const cells = rowEl.querySelectorAll(':scope > .board-card'), el = cells[p.slot + range]; if(!el || el.dataset.uid) return;
    const hc = m.players[1].hand.find(h=> h.uid === p.uid), d = hc && defs[hc.defId]; if(!d) return;
    el.className = 'board-card coop-pending'; el.removeAttribute('data-slot'); el.innerHTML = `<span class="coop-ghost">${cardIcoHTML(d)}</span><span class="coop-lock" aria-hidden="true">🔒</span>`; el.title = TX('ui.coop2-pending'); });
  const front = document.getElementById('rowMine'); if(front) front.dataset.coopOwner = gdRowLabel(m, 0);
}
function tierNum(n){ return n > 40 ? 3 : n >= 21 ? 2 : 1; }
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
function strictlyDominates(d, o){
  if(!d || !o || d.id === o.id) return false;
  const c = x=> +x.cost || 0, w = x=> +x.wait || 0, a = x=> +x.attack || 0, h = x=> +x.health || 0;
  if(c(d) > c(o) || w(d) > w(o) || a(d) < a(o) || h(d) < h(o) || cardSkillCount(d) < cardSkillCount(o)) return false;
  return c(d) < c(o) || w(d) < w(o) || a(d) > a(o) || h(d) > h(o);
}
function swapStrength(d){
  if(!d) return 0; const cfg = {skills: SB_DEFAULT_SKILLS, halfMiss: SB_HALF_MISS, missMult: 1.5};
  const A = +d.attack || 0, H = +d.health || 0, S = sbSkillCost(d.effects, cfg), m = sbMissMult(d, cfg), BB = typeof BramblewoodBudget !== 'undefined' ? BramblewoodBudget : null;
  return BB && BB.capScores ? BB.capScores(A, H, S, d.effects || {}, null, {m}).x1 : Math.round(((2 * A + H) * m + S) * 100) / 100;
}
function dominatedDeckCard(id){
  const defs = getCardDefs(), d = defs[id]; if(!swapEligibleDef(d)) return null;
  const ids = Object.keys(myDeckCounts || {}).filter(k=> myDeckCounts[k] > 0 && k !== id && swapEligibleDef(defs[k]) && swapOutAllowed(k, id) && (swapMuchBetterOn() || strictlyDominates(d, defs[k])) && swapClearlyBetter(d, defs[k]));
  const pw = x=> (x.attack||0) + (x.health||0);
  return ids.sort((a, b)=> pw(defs[a]) - pw(defs[b]) || (defs[b].cost||0) - (defs[a].cost||0) || a.localeCompare(b))[0] || null;
}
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
function applyCloudRaidDef(id, r){
  if(r.deleted || !r.data || !r.data.def) delete raidDefEdits[id]; else raidDefEdits[id] = r.data.def;
  try{ localStorage.setItem(RAID_DEFS_KEY, JSON.stringify(raidDefEdits)); }catch(e){}
  try{ if(playSubTab==='raid' && document.getElementById('playSubBody') && !matchState) renderRaidSubTab(document.getElementById('playSubBody')); }catch(e){}
}
function raidCardIds(def){ const defs = getCardDefs(); return Object.keys(defs).filter(id=>{ const s = (defs[id] || {}).source; return s && s.kind === 'raid' && s.id === def.id && !isEasterEgg(defs[id]); }); }
function raidFieldCardsHTML(rules){
  const rows = fieldConditionRows(rules || {}); if(!rows.length) return '<p class="panel-sub">No field effects.</p>';
  return rows.map((row, i)=>{ const hidden = fieldRowHidden(row.key);
    const def = {id:'__fieldcond', name: row.name.replace(/ · .*$/, ''), icon: row.icon, art: hidden ? '' : fieldArtOf(fieldArtKeyOfRow(row, rules)), rarity:'common', field:{label:'🌿 <span class="fl-w">Environment</span>', title: hidden ? '?' : row.text}};
    const card = matchFieldTileHTML(def, `field-cond env-card biome-${fieldEnvBiome(row.key)}`, `tabindex="0" role="img" style="--i:${i}" title="${escapeAttr(row.name + ': ' + (hidden ? fieldRowQTip(row) : row.text))}" aria-label="${escapeAttr('Environment: ' + row.name + '. ' + (hidden ? fieldRowQTip(row) : row.text))}"`,
      `<div class="env-line">${hidden ? '?' : escapeHtml(row.short || '')}</div><div class="env-ribbon" aria-hidden="true">Environment</div>`);
    return `<figure class="ar2-rule">${card}<figcaption><b>${row.icon} ${escapeHtml(row.name)}</b><span>${hidden ? (fieldRowGateTip(row) ? `<i>? ${escapeHtml(fieldRowGateTip(row))}</i>` : '<i>? You learn what it does the first time it happens in a fight.</i>') : keywordizeHTML(escapeHtml(row.text))}</span></figcaption></figure>`; }).join('');
}
function wireRaidHub(body){
  (body || document).querySelectorAll('[data-raid-open]').forEach(b=> b.addEventListener('click', ()=>{ selectedRaidId = b.dataset.raidOpen; raidView = 'raid'; renderRaidSubTab(document.getElementById('playSubBody')); try{ window.scrollTo({top: 0}); }catch(e){} }));
  (body || document).querySelectorAll('.raid-hub [data-raid-claim]').forEach(b=> b.addEventListener('click', ()=>{
    const def = liveRaidDefs().find(d=> d.id === b.dataset.raidId) || activeRaidDef(); if(!def) return;
    claimRaidReward(def, raidClaimsFor(def)[+b.dataset.raidClaim]); renderRaidSubTab(document.getElementById('playSubBody')); }));
}
async function liveFetchRaidAllies(def, cycle){
  const key = def.id+':'+cycle, cur = raidAllyCache[key];
  if(cur && Date.now() - cur.at < 2*60*1000) return cur.rows;
  if(!sbClient || LiveData.available===false) return [];
  try{
    const { data, error } = await sbClient.from('raid_week_attempts').select('owner_id, display_name, deck, fought_at').like('boss_id', def.id+':%').eq('cycle', cycle).order('fought_at', {ascending:false}).limit(60);
    if(error){ if(liveTableMissing(error)) LiveData.available = false; return []; }
    raidAllyCache[key] = {at: Date.now(), rows: data || []};
    return raidAllyCache[key].rows;
  }catch(e){ return []; }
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
function raidReplayReserveDrop(m, side, uid){
  const pid = side === 'A' ? 1 : 2, rows = m && m.replayReserve && m.replayReserve[pid]; if(!rows) return false;
  let hit = false; rows.forEach(o=> Object.keys(o).forEach(sl=>{ if(String(o[sl]) === String(uid)){ delete o[sl]; hit = true; } }));
  if(hit && typeof document !== 'undefined'){ const el = boardCardEl(uid); if(el && el.closest('.reserve-row')){ const e = document.createElement('div'); e.className = 'board-card empty-slot'; e.setAttribute('aria-hidden', 'true'); el.replaceWith(e); } }
  return hit;
}
function raidSmackTarget(m, round, i, a){ return raidSmackKind(round, a) === 'column' ? {kind:'column', col: raidPickColumn(m, round, i)} : {kind:'row', row: raidSmackRow(m, round, i)}; }
function raidFightRank(m){
  if(!m || !m.players || m.endReason === 'forfeit') return null;
  const hq = m.players[1].hq; if(!(hq.hp > 0)) return null;
  const base = rankForHqFraction(hq.maxHp > 0 ? Math.max(0, hq.hp) / hq.maxHp : 0);
  if(base !== 'S' || hq.hp < hq.maxHp) return base;
  let lost = 0; Object.values(m.stats || {}).forEach(st=>{ if(st && st.side === 'A') lost += (st.deaths || 0); });
  return lost === 0 ? 'SSS' : 'SS';
}
function raidRankBadgeHTML(rank, won){
  if(!rank) return '';
  const tip = won ? TX('results.raid-rank-won-tip') : TX('results.raid-rank-tip');
  return `<span class="conquest-rank-badge rank-${escapeAttr(rank)} raid-rank${won ? ' is-emblem' : ''}" title="${escapeAttr(tip)}">${won ? '<i class="raid-rank-crest" aria-hidden="true">✦</i>' : ''}${escapeHtml(TX('results.raid-rank', {rank}))}</span>`;
}
function raidTotalRankBadgeHTML(total, opts){
  opts = opts || {}; if(!RaidM || !RaidM.raidTotalRank) return '';
  const t = Math.max(0, Math.round(Number(total) || 0)), rank = RaidM.raidTotalRank(t), next = RaidM.raidTotalRankNext(t);
  if(!rank && !opts.none) return '';
  const fmt = n=> Math.round(n).toLocaleString(raidLocale());
  const tip = TX('ui.raid-total-rank-tip', {n: fmt(t), next: next ? TX('ui.raid-total-rank-next', {n: fmt(next.need), nextRank: next.rank}) : TX('ui.raid-total-rank-top')});
  const cls = rank ? 'rank-' + rank + (/^U+$/.test(rank) ? ' is-u' : '') : 'is-none';
  return `<span class="conquest-rank-badge raid-total-rank ${escapeAttr(cls)}" title="${escapeAttr(tip)}">${escapeHtml(rank ? TX('ui.raid-total-rank', {raidRank: rank}) : TX('ui.raid-total-rank-none'))}</span>`;
}
function raidReplayPart(m){
  if(!m || m.mode !== 'raidOffline' || !m.raidDef || m.raidPart == null) return null;
  const id = m.raidDef.id, part = m.raidPart, old = m.raidDef;
  return ()=>{ let def = null; try{ def = liveRaidDefs().find(d=> d.id === id) || null; }catch(e){} startRaidPartMatch(def || old, part); };
}
function loadTutorialDone(){ try{ return localStorage.getItem('bramblewood_arena_tutorial_done')==='1'; }catch(e){ return false; } }
function loadTutorial2Done(){ try{ return localStorage.getItem(TUTORIAL2_KEY) === '1'; }catch(e){ return false; } }
function loadTutorialStage(){
  try{ const n = parseInt(localStorage.getItem('bramblewood_arena_tutorial_stage')||'1', 10); if(n>=1 && n<=TUTORIAL_STAGE_COUNT) return n; }catch(e){}
  return 1;
}
function saveTutorialRivalHpFields(){ return ensureGroup("admin").then(()=> saveTutorialRivalHpFields.apply(this, arguments)); }
function tutorialPlainDeckStripped(deck, st){
  const keep = new Set(tutorialKeepSkills(st)), defs = getCardDefs(), out = {};
  Object.entries(deck||{}).forEach(([id, n])=>{
    const d = defs[id];
    const eff = d && d.effects ? d.effects : {}, drop = Object.keys(eff).filter(k=> !keep.has(k));
    if(!d || !drop.length){ out[id] = (out[id]||0) + n; return; }
    const did = id + '~tut' + st, kept = {}; Object.keys(eff).forEach(k=>{ if(keep.has(k)) kept[k] = eff[k]; });
    matchDefsOverlay[did] = Object.assign({}, d, {id: did, derivedFrom: id, effects: kept, locked: false});
    out[did] = (out[did]||0) + n;
  });
  return out;
}
function popTutorialRewardStep(open, onFail){
  tutorialRewardPopPending = true;
  const go = ()=>{ tutorialRewardPopPending = false; try{ open(); }catch(e){ console.error('[Bramblewood] tutorial reward window', e); if(onFail) try{ onFail(); }catch(_){} } };
  setTimeout(go, reducedMotion() ? 150 : 750);
}
function levelledEnemyDeck(node, deck){
  if(typeof fitEnemyDeckRankCaps === 'function') deck = fitEnemyDeckRankCaps(node, deck);
  const road =roadEnemyLevelExact(node), set = (node && node.cardLevels) || {};
  const early = nodeEnemyLevelOverride(node) == null ? earlyEnemyLevel(node) : null;
  const lv = Object.assign({}, road || early != null ? Object.fromEntries(Object.keys(deck||{}).map(id=> [id, road])) : {}, set);
  if(!Object.keys(lv).length || !deck) return deck;
  const out = {}, base = Object.assign({}, CARD_DEFS_BASELINE, liveCards);
  const boss = bosslvl1Boss(node);
  const parts = []; { const mixed = {}; Object.keys(deck).forEach(id=>{ if(set[id] != null && set[id] !== '') parts.push([id, deck[id], set[id]]); else if(boss && boss.ids.includes(id)) levelMixDeck({[id]: deck[id]}, boss.level).forEach(p=> parts.push(p)); else mixed[id] = deck[id]; });
    if(road || early != null) levelMixDeck(mixed, road).forEach(p=> parts.push(p)); else Object.entries(mixed).forEach(([id, n])=> parts.push([id, n, null])); }
  parts.forEach(([id, n, L])=>{
    const b = base[id];
    if(L == null || L === '' || !b || (b.attack==null && b.health==null)){ out[id] = (out[id]||0) + n; return; }
    const lvl = Math.max(0, Math.min((node && node.levelCap) || LIMIT_BREAK_LEVEL, Math.round(Number(L)||0))), did = id + '@lv' + lvl;
    const st = statsBeyondLevel(b, early != null ? lvl : Math.max(cardBaseLevel(b), lvl));
    matchDefsOverlay[did] = Object.assign({}, b, {id: did, derivedFrom: id, attack: st.attack, health: st.health, level: lvl, baseLevel: cardBaseLevel(b), locked: false});
    if(b.levelSkills || b.levelBonus || lvl < 1) matchDefsOverlay[did].effects = effectsAtLevel(b, lvl, b.levelSkills ? null : matchDefsOverlay[did].effects);
    out[did] = (out[did]||0) + n;
  });
  invalidateCardDefs();
  return out;
}
function vis4MapCardTilesHTML(ids, defs, opts){
  defs = defs || getCardDefs(); const packs = !!(opts && opts.packs);
  { const base = {}, lv = typeof mapui2Show !== 'undefined' ? mapui2Show : null; ids.forEach(id=>{ const b = eng23MapDef(id, defs, lv); if(b) base[id] = b; }); defs = Object.assign({}, defs, base); }
  const big = !!(opts && opts.large);
  return ids.slice().sort((a, b)=> roadRarityStep(defs[a].rarity) - roadRarityStep(defs[b].rarity) || String(defs[a].name).localeCompare(String(defs[b].name))).map(id=>{ const d = defs[id];
    if(!adminModeEnabled && isCardHiddenForPlayer(d)) return big ? `<span class="vis4-mc-card is-mystery is-large" role="img" aria-label="A mystery card"><span class="cnp-rw-back bw-back bk-unit">❓</span></span>`
      : `<span class="vis4-mc-card is-chip is-mystery" role="img" aria-label="A mystery card">${cardChipHTML(d, {mystery:true})}</span>`;
    const pt = packs && !big ? basicPackTierOf(d) : 0, tag = pt ? `<small class="pk1-mc-pack" title="${escapeAttr(packTierName(pt) || TX('ui.rw5-where-pack-later'))}">📦 ${escapeHtml(TX('ui.pk1-in-pack', {n: pt}))}</small>` : '';
    return `<span class="vis4-mc-card${big ? ' is-large' : ' is-chip'}${tag ? ' has-pk1-tag' : ''}" role="img" tabindex="0" data-zoom="${escapeAttr(id)}" data-zoom-base="1"${opts && opts.why ? ` data-zoom-why="${escapeAttr(opts.why)}"` : ''} aria-label="${escapeAttr(d.name)}">${big ? cardTileHTML(d, {inPlay:true, size:'full'}) : cardChipHTML(d, {noDefid:true})}${tag}${opts && opts.power && typeof ui28PowerBadgeHTML === 'function' ? ui28PowerBadgeHTML(id)   : ''}</span>`; }).join('');
}
function ui13IsBaby(id, defs){ const d = (defs || getCardDefs())[id]; return cardKindOf(d) === 'baby'; }
function ux8CardSkillKeys(d){
  const base = ui18CardSkillKeys(d), ls = (d && d.levelSkills) || {}, first = new Map(), fk = k=> typeof eng35FusedKey === 'function' ? eng35FusedKey(k) : k;
  Object.keys(ls).map(Number).sort((a, b)=> a - b).forEach(L=>{ const o = ls[L] || ls[String(L)] || {}; Object.keys(o).forEach(k=>{ if(skillValOn(o[k]) && !first.has(fk(k))) first.set(fk(k), L); }); });
  return base.map(x=> ({key: x.key, lvl: first.has(x.key) ? first.get(x.key) : x.lvl}));
}
function ui32PowerMarkHTML(b0){
  const r = ui32PowerChange(b0); if(!r) return '';
  return `<b class="ui32-edit ${r.up && r.down ? 'is-mix' : r.up ? 'is-up' : 'is-down'}" title="${escapeAttr(r.tip)}" aria-label="${escapeAttr(r.tip)}">${escapeHtml(r.mark)}</b>`;
}
function ui22McTile(id, defs, role, label, fight){
  return ui39PlainTileHTML(id, defs, '', {cls: `ui40-tile ui22-rwt is-${role}`, pills: `<b class="ui47-used ui22-fight" title="${escapeAttr(fight.name)}" aria-label="${escapeAttr(fight.code + ' ' + fight.name)}" data-ui22-fight="${escapeAttr(fight.code)}">${escapeHtml(fight.code)}</b><b class="ui22-pill ui47-role is-${role}" data-ui22-role="${role}">${escapeHtml(label)}</b>`});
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
function ui29ShelfEditHTML(p){ return adminModeEnabled && p && p.id ? `<span class="ui29-shelf-edit" role="button" tabindex="0" data-ui29-open="${escapeAttr(p.id)}" title="${escapeAttr(TX('ui.ui29-edit-tip'))}" aria-label="${escapeAttr(TX('ui.ui29-edit-tip') + ': ' + p.name)}">${escapeHtml(TX('ui.ui29-edit'))}</span>` : ''; }
function cardCheckPool(upTo){
  const defs = getCardDefs();
  return Object.keys(defs).filter(id=>{ const d = defs[id]; if(!d || d.token || d.test || d.hero || d.cardType === 'materia' || d.cardType === 'spell' || isHofVariant(d) || d.derivedFrom) return false;
    const src = cardSourceOf(d);
    if(src.kind === 'base' || d.rarity === 'starter' || d.basic) return true;
    if(src.kind === 'map'){ const n = mapNumberOf(src.id); return n != null && n <= upTo; }
    if(src.kind === 'pack' && (parseInt(src.tier, 10)||1) === 11) return true;
    if(src.kind === 'pack' && Number(src.tier) !== 99){ if(isUnattainable(d)) return false;   const n = cardObtainMap(d); return n != null && n <= upTo; }
    return false; }).sort((a, b)=> (defs[a].name||a).localeCompare(defs[b].name||b));
}
function sbEffectsOf(){ return ensureGroup("admin").then(()=> sbEffectsOf.apply(this, arguments)); }
function sandboxClearBoard(){
  const m = matchState; if(!m || m.mode!=='sandbox' || m.resolving || m.over) return;
  if(!confirm('Clear every card off both boards? Bramble health and the battle log stay as they are.')) return;
  [1,2].forEach(pid=>{ m.players[pid].row = {left:[], center:[], right:[]}; });
  lastBoardSig = {1:null, 2:null};
  renderBoard(); renderHUD();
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
function stopTestKit(){
  if(testKit){ testKit.token++; testKit.busy = false; }
  testKitDefsOverlay = null;
  const root = document.getElementById('view-play'); if(root) root.classList.remove('testkit-mode');
}
function testKitRequestReset(reason){
  const m = matchState; if(!m || !m.testKit) return;
  testKitSavePrefs();
  if(testKit.busy || m.resolving){ testKit.pendingReset = reason; testKitRefreshStatus(); return; }
  testKitBuildField(reason);
}
function fxlBaseDef(role){
  const mine = role === 'subject' || role === 'ally' || role === 'ally2';
  const base = {subject:{name:'Specimen', icon:'🔬', attack:3, health:20}, ally:{name:'Sparring Partner', icon:'🪵', attack:2, health:20}, ally2:{name:'Second Partner', icon:'🪵', attack:2, health:20},
    foe:{name:'Training Dummy', icon:'🎯', attack:5, health:20}, foe2:{name:'Training Dummy', icon:'🎯', attack:5, health:20}, foe3:{name:'Training Dummy', icon:'🎯', attack:5, health:20}}[role];
  return Object.assign({id:FXL_IDS[role], cost:0, wait:0, rarity:'common', dmgType:'physical', effects:{}, archetypes:[mine ? FXL_MY_TYPE : FXL_FOE_TYPE], token:true, test:true, flavor:'A stand-in from the Effects library.'}, base);
}
function fxlRealSkillValue(sd){
  const defs = getCardDefs(), seen = {};
  const probe = {}; try{ sd.apply(probe, sd.kind === 'boolean' ? true : sd.kind === 'twoNumber' ? [2, 2] : sd.kind === 'types' ? ['X'] : sd.kind === 'grant' ? 'evasive' : sd.kind === 'grant2' ? ['evasive', 'armor 2'] : sd.kind === 'transform' ? ['', 'night', 'regen 2'] : sd.kind === 'ritual' ? [1, 1, 1] : 2, 2); }catch(e){}
  const keys = [...new Set([sd.key, ...Object.keys(probe), sd.numberKey].filter(Boolean))];
  Object.keys(defs).forEach(id=>{ const d = defs[id]; if(!d || !d.effects || String(id).startsWith('__')) return; let v; try{ v = sd.get(d.effects); }catch(e){} if(v === undefined || v === false || v === 0) return;
    const raw = {}; keys.forEach(k=>{ if(d.effects[k] !== undefined) raw[k] = d.effects[k]; }); const sig = JSON.stringify(raw); seen[sig] = seen[sig] || {raw, n:0, from:d.name}; seen[sig].n++; });
  const best = Object.values(seen).sort((a, b)=> b.n - a.n)[0];
  return best ? {raw: JSON.parse(JSON.stringify(best.raw)), from: best.from} : null;
}
function fxlScenario(entry){
  const sc = {mine:[{role:'subject', slot:0}, {role:'ally', slot:-1}], foes:[{role:'foe', slot:0}, {role:'foe2', slot:1}], defOver:{}, rules:null, pre:0, steps:null, withhold:null, wait:{}, status:{}, notes:[], subjectFx:{}};
  const setRoleDef = (role, over)=>{ sc.defOver[role] = Object.assign({}, sc.defOver[role] || {}, over, {effects: Object.assign({}, (sc.defOver[role]||{}).effects || {}, (over && over.effects) || {})}); };
  const useUnits = u=>{ if(!u) return; ['mine', 'foes'].forEach(side=>{ if(u[side]){ sc[side] = u[side].map(x=> ({role:x.role, slot:x.slot})); u[side].forEach(x=>{ if(x.def) setRoleDef(x.role, x.def); }); } }); };
  if(entry.sd){
    const sk = fxlSkillEffects(entry.sd); if(sk.unsupported){ sc.unsupported = sk.unsupported; return sc; }
    sc.subjectFx = sk.e; if(sk.from) sc.notes.push(`Its value is taken from ${sk.from}.`);
    const hm = FXL_SKILL_SETUPS[entry.key];
    if(hm && hm.unsupported){ sc.unsupported = hm.unsupported; return sc; }
    if(hm){ sc.hand = true; if(hm.lumber) sc.lumber = hm.lumber;   if(hm.hqHurt) sc.hqHurt = hm.hqHurt;   if(hm.foeFx) ['foe', 'foe2', 'foe3'].forEach(r=> setRoleDef(r, {effects: hm.foeFx})); if(hm.foeDef) setRoleDef('foe', hm.foeDef); if(hm.status) sc.status = JSON.parse(JSON.stringify(hm.status)); if(hm.foeLumber) sc.foeLumber = hm.foeLumber; if(hm.res) sc.res = Object.assign({}, hm.res); if(hm.helperFx) sc.helperFx = Object.assign({}, hm.helperFx); if(hm.rainy) sc.rainy = true; if(hm.mine) useUnits({mine:hm.mine}); if(hm.foes) useUnits({foes:hm.foes}); if(hm.rules) sc.rules = Object.assign({}, hm.rules); if(hm.pre) sc.pre = hm.pre; if(hm.steps) sc.steps = hm.steps.slice(); if(hm.startTide) sc.startTide = true; if(hm.withhold) sc.withhold = hm.withhold; if(hm.wait) sc.wait = Object.assign({}, hm.wait); if(hm.note) sc.notes.push(hm.note); }
    if(!sc.steps){ const how = fxlProbeTiming(sc); sc.steps = how.steps; if(how.note) sc.notes.push(how.note); }
  } else if(entry.group === 'on'){
    const hm = FXL_TRIGGER_SETUPS[entry.key] || {}; sc.hand = true;
    sc.triggers = [hm.t ? Object.assign({}, hm.t) : {on: entry.key, do:'damage', amount:3, dmgType:'physical', who:'enemy', sub:'random'}];
    sc.notes.push(hm.t ? 'The Specimen carries "' + triggerPreviewText(hm.t).replace(/\.$/, '') + '".' : 'The Specimen carries "' + entry.name + ': deal 3 damage to a random enemy".');
    if(hm.status) sc.status = JSON.parse(JSON.stringify(hm.status));
    if(hm.subjectFx) Object.assign(sc.subjectFx, hm.subjectFx);
    if(hm.foes) useUnits({foes:hm.foes});
    if(hm.foeDef) setRoleDef('foe', hm.foeDef);
    if(hm.withhold){ sc.withhold = hm.withhold; sc.steps = [{spawn: hm.withhold}]; }
    if(hm.wait) sc.wait = Object.assign({}, hm.wait);
    if(hm.steps) sc.steps = hm.steps.slice();
    if(hm.fire){ sc.steps = [{fire: entry.key}]; sc.notes.push('Fired by hand: ' + hm.why); }
    if(!sc.steps) sc.steps = ['round'];
    if(hm.note) sc.notes.push(hm.note);
  } else if(entry.group === 'do'){
    const hm = FXL_ACTION_SETUPS[entry.key] || {t:{}}; sc.hand = true;
    sc.triggers = [Object.assign({on: hm.on || 'onSpawn', do: entry.key}, hm.t || {})];
    if(hm.withhold || !hm.on){ sc.withhold = hm.withhold || 'subject'; }
    sc.steps = hm.steps ? hm.steps.slice() : [{spawn: sc.withhold}];
    if(hm.wait) sc.wait = Object.assign({}, hm.wait);
    if(hm.status) sc.status = JSON.parse(JSON.stringify(hm.status));
    if(hm.lumber) sc.lumber = hm.lumber; if(hm.decks) sc.decks = true; if(hm.hqHurt) sc.hqHurt = hm.hqHurt;
    sc.notes.push(`The Specimen carries "${(TRIGGER_DEFS.find(t=> t.key === (hm.on || 'onSpawn'))||{}).label || hm.on}: ${entry.name}".`);
    if(hm.note) sc.notes.push(hm.note);
  } else if(entry.field){
    const f = entry.field; sc.hand = true;
    if(f.unsupported){ sc.unsupported = f.unsupported; return sc; }
    sc.rules = JSON.parse(JSON.stringify(f.rules || {}));
    useUnits(f.units); if(f.pre) sc.pre = f.pre; sc.steps = (f.steps || ['round']).slice(); sc.rainy = !!f.rainy; if(f.decks) sc.decks = true; if(f.startTide) sc.startTide = true;
    if(f.drawHand){ sc.decks = true; sc.drawHand = f.drawHand; }
    if(f.withhold) sc.withhold = f.withhold;
    if(f.myTypes){ ['subject', 'ally', 'ally2'].forEach(r=> setRoleDef(r, {archetypes: f.myTypes.slice()})); }
    if(f.note) sc.notes.push(f.note);
  }
  return sc;
}
function fxlNewEngine(sc, defs, rng){
  const all = Object.assign({}, getCardDefs(), defs);
  const E = makeSimEngine(all, rng, {recordEvents:true, rules: sc.rules || undefined, battleMode:'open'});
  if(sc.startTide && E.startTide) E.startTide();
  const deck = sc.decks ? {[FXL_IDS.ally2]: 6} : {}, foeDeck = sc.decks ? {[FXL_IDS.foe3]: 6} : {};
  const P = {1: E.newPlayer(1, deck, TESTKIT_WALL), 2: E.newPlayer(2, foeDeck, TESTKIT_WALL)};
  if(sc.drawHand) try{ E.draw(P[1], sc.drawHand, 'A', {}, null); }catch(e){}
  return {E, P, all};
}
function fxlHqFill(P, sc){ [1, 2].forEach(pid=>{ const hq = P[pid].hq; hq.hp = (pid === 1 && sc && sc.hqHurt > 0) ? Math.max(1, Math.min(hq.hp, hq.maxHp)) : hq.maxHp; }); }
function fxlBuildStage(){
  const entry = fxlEntry(); fxLib.sc = fxlPrepare(entry); const sc = fxLib.sc; fxLib.played = false;
  fxlSweep();
  matchDefsOverlay = fxlDefs(sc, false); invalidateCardDefs();
  const {E, P} = fxlNewEngine(sc, matchDefsOverlay, Math.random), so = id=> id===1?'A':'B', stats = {};
  const rs = sc.rules && Object.keys(sc.rules).length ? {id:'fxlib', name: entry.name, icon: entry.icon, text: entry.field ? entry.field.text() : '', rules: sc.rules} : null;
  storyBeforeFight();
  matchState = {engine:E, players:P, sideOf:so, stats, over:false, winner:0, selectedUid:null, log:[], round:1, resolving:false, mode:'sandbox', fxLib:true,
    active:1, turnDone:{1:false,2:false}, awaitingPass:false, deckTotals:{1:0,2:0}, speedMult:fxLib.speed, leaderDefId:null, leaderUid:null, battleMode:'open', arenaRuleset: rs, rainy: !!sc.rainy};
  lastBoardSig = {1:null, 2:null}; knownBoardUids = new Set();
  fxLib.roles = sc.unsupported ? {} : fxlPopulate(E, P, so, stats, sc, []);
  for(let i = 0; i < (sc.pre||0); i++){ matchState.round++; E.roundStart(P, matchState.round, so, stats, []); }
  fxlHqFill(P, sc);
  fxlRenderInfo(); fxlRenderLog(null); fxlRenderControls();
}
function fxlRenderControls(){
  if(!fxLib || !fxLib.ui) return;
  const off = !fxLib.sc || fxLib.sc.unsupported;
  fxLib.ui.controls.innerHTML = `<button type="button" class="btn primary" id="fxlPlay" ${fxLib.busy || off ? 'disabled' : ''}>${fxLib.busy ? '⏳ Playing…' : '▶ Play'}</button>
    <button type="button" class="btn" id="fxlReset" ${fxLib.busy ? 'disabled' : ''}>↻ Reset</button>
    <div class="tk-speed" role="radiogroup" aria-label="Speed">${[0.5, 1].map(s=> `<button type="button" class="tk-speed-btn ${fxLib.speed === s ? 'is-on' : ''}" role="radio" aria-checked="${fxLib.speed === s}" data-fxlspeed="${s}">${s}×</button>`).join('')}</div>
    ${fxLib.pending ? '<span class="panel-sub">Switching after this play…</span>' : ''}`;
}
function applyCloudPackSet(r){
  const localAt = packsetState.localAt || 0, cloudAt = Date.parse(r.updated_at || '') || 0;
  if(localAt && localAt > cloudAt){ setTimeout(()=>{ if(cloudCardAdmin) packsetPublish(); }, 4000); return; }
  const d = (!r.deleted && r.data) || {}, o = x=> (x && typeof x === 'object' && !Array.isArray(x)) ? x : {};
  packsetState = {yes: packsetArr(d.yes), no: packsetArr(d.no), map: o(d.map), tyes: o(d.tyes), cuts: o(d.cuts), tiers: o(d.tiers), localAt: 0};
  packsetSave(); packIndexReset(); try{ if(packsetLive) packsetLive.draw(); }catch(e){}
}
function adminu1Sorted(rows, key, dir){
  const c = ADMINU1_COLS.find(x=> x.k === key) || ADMINU1_COLS[5];
  return rows.slice().sort((a, b)=>{ const x = c.v(a), y = c.v(b);
    if(x == null && y == null) return 0; if(x == null) return 1; if(y == null) return -1;
    return (x < y ? -1 : x > y ? 1 : 0) * dir; });
}
function adminu1ErrorText(err){
  const s = String((err && (err.message || err.code)) || err || '');
  if(/PGRST202|42883|does not exist|not find the function|schema cache/i.test(s) || (err && err.code === 'PGRST202')) return TX('ui.adminu1-missing');
  if(/42501|not allowed|permission denied/i.test(s)) return TX('ui.adminu1-denied');
  return TX('ui.adminu1-error', {msg: s || '?'});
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
function lookModeOk(m){ return !!m && !m.fxLib && !['tutorial', 'sandbox', 'replay'].includes(m.mode); }
function setDeckCopyPicks(id, uids){ const all = deckLooksAll(); const p = all['~picks'] = (all['~picks'] && typeof all['~picks'] === 'object') ? all['~picks'] : {};
  if(uids && uids.length) p[id] = uids.slice(); else delete p[id]; if(!Object.keys(p).length) delete all['~picks']; }
function neFanClose(){ if(!neFanState) return; clearTimeout(neFanState.t); const f = neFanState.el; neFanState = null; if(f){ f.classList.add('is-out'); setTimeout(()=> f.remove(), reducedMotion() ? 0 : 140); } }
function deckSwapCornerHTML(id, d){ return swapEligibleDef(d) && id !== myLeaderId ? `<button type="button" class="dchip-swap" data-swap="${id}" aria-label="${escapeAttr(TX('ui.deck2-suggest-for', {name: d.name}))}" title="${escapeAttr(TX('ui.deck2-suggest-for', {name: d.name}))}">⇄</button>` : ''; }
function envCardHTML(row, i, artKey){
  const def = {id:'__fieldcond', name: row.name.replace(/ · .*$/, ''), icon: row.icon, art: fieldArtOf(artKey), rarity:'common', field:{label:'🌿 <span class="fl-w">Environment</span>', title: row.text}};
  return matchFieldTileHTML(def, `field-cond env-card biome-${fieldEnvBiome(String(row.key).replace(/^field:/, ''))}`, `tabindex="0" role="img" style="--i:${i}" title="${escapeAttr(row.name + ': ' + row.text)}" aria-label="${escapeAttr('Environment: ' + row.name + '. ' + row.text)}"`,
    `<div class="env-line">${escapeHtml(row.short || '')}</div><div class="env-ribbon" aria-hidden="true">Environment</div>`);
}
function wireHudChrome(){
  wireSettingsButton('Hud');
  const d = document.getElementById('acceptDrawHudBtn'); if(d) d.onclick = acceptDrawOffer;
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
function clearPlacementPreview(opts){
  if(!placementPreview) return;
  const {row, ghostEl} = placementPreview;
  placementPreview = null;
  if(!ghostEl || !ghostEl.parentElement) return;
  const doFlip = !(opts&&opts.instant) && hasGsap() && typeof Flip!=='undefined';
  let flipState = null;
  if(doFlip) flipState = Flip.getState(row.querySelectorAll('.board-card[data-flip-id]'), {props:'opacity'});
  ghostEl.remove();
  if(doFlip) Flip.from(flipState, {duration:.22, ease:'power2.out'});
}
function ffBtnLabel(mult){ const m = (!mult || mult <= 0) ? 1 : mult, n = m >= 3 ? 3 : m >= 1.5 ? 2 : 1;
  return `<span class="ff-arrows">${(m < 1 ? '▷' : '▶').repeat(n)}</span><span class="ff-n">${m}×</span>`; }
function ffBtnTitle(mult){
  return TX('ui.tip1-speed'); }
function cancelBattlefieldRecenter(){
  if(battlefieldPanRecenterTimer){ clearTimeout(battlefieldPanRecenterTimer); battlefieldPanRecenterTimer = null; }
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
function rzActive(m){ return !!(m && !m.over && (m.raidFull || m.coop) && matchState === m && document.getElementById('battlefieldInner') && document.getElementById('battlefieldEl')); }
function rt1Lift(el, n){
  if(!el || !fxAtLeast('med') || reducedMotion()) return; const t = el.querySelector('.card-tile') || el, r = t.getBoundingClientRect(); if(!r.width) return;
  const box = document.createElement('div'); box.className = 'rt1-lift'; box.setAttribute('aria-hidden', 'true');
  box.style.cssText = `left:${r.left}px; top:${r.top}px; width:${r.width}px; height:${r.height}px;`;
  box.innerHTML = '<i class="rt1-veil"></i>' + rt1Corners(n || 1).map(p=> `<b class="rt1-flare" style="left:${p[0].toFixed(1)}%; top:${p[1].toFixed(1)}%"></b>`).join(''); document.body.appendChild(box);
  try{ (SoundKit.riteLift || SoundKit.grace)(); }catch(e){}
  const end = ()=> box.remove(); try{ const a = box.querySelector('.rt1-veil').animate([{opacity: 1}, {opacity: 0}], {duration: 600, easing: 'ease-out', fill: 'forwards'}); a.onfinish = end; }catch(e){} setTimeout(end, 1000); }
function vis3ShieldAmount(c){ return c ? Math.max(0, (Number(c.shield) || 0) + (Number(c.tempHp) || 0) + (Number(c.tempHpR) || 0)) : 0; }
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
  const pools = [...bf.querySelectorAll('.board-card .unit-light')].map(sp=>{ const card = sp.closest('.board-card'); const t = card && (card.querySelector('.card-tile') || card); if(!t) return '';
    const b = t.getBoundingClientRect(); if(!b.width) return '';
    const x = ((b.left + b.width/2) - r.left) / zoom, y = ((b.top + b.height/2) - r.top) / zoom, k = (sp.classList.contains('ul-leader') || sp.classList.contains('ul-foelit')) ? 'leader' : 'aura';
    const rad = Math.round((k === 'leader' ? 0.85 : 2.05) * b.width / zoom), core = k === 'leader' ? 0.62 : 0.36;
    return `radial-gradient(circle ${rad}px at ${x.toFixed(0)}px ${y.toFixed(0)}px, rgba(0,0,0,${core}) 0, rgba(0,0,0,${(core + 1) / 2}) 45%, #000 100%)`; }).filter(Boolean);
  if(pools.length) bf.style.setProperty('--unit-lights', pools.join(', ')); else bf.style.removeProperty('--unit-lights');
}
function markBeaten(ids){ const b = beatenCards(); let ch = false; (ids||[]).forEach(id=>{ if(id && !b.has(id)){ b.add(id); ch = true; } }); if(ch) try{ localStorage.setItem(BEATEN_KEY, JSON.stringify([...b])); }catch(e){} }
function noteAutoS(nid){ const s = autoSNodes(); if(s.has(nid)) return; s.add(nid); try{ localStorage.setItem(AUTO_S_KEY, JSON.stringify([...s])); }catch(e){} }
function battle1CanFinish(m){ return !!(m && !m.over && !m.coop && !m.testKit && !m.fxLib && !['liveRanked', 'pc', 'sandbox', 'tutorial'].includes(m.mode) && !(m.leaderDefId && m.leaderUid == null && !m.caged)
  && [1, 2].every(p=> m.players[p] && !m.players[p].hand.length && !m.players[p].deck.length)); }
function vfxgDesperado(c, d){ if(!c || c.cageOf || !(c.hp > 0)) return false; d = d || (getCardDefs()[c.defId] || {}); return !!((d.effects || {}).desperado && isLowHp(c)); }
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
  if(hpText) hpText.innerHTML = `<i class="sg">❤</i>${Math.max(0,hp)}`;
  updateCastleCracks(el, hp, hq.maxHp);
  updateHpRibbon(side, hp);
  castleShieldSync(side, hpOverride!==undefined && m.displayHqShield ? m.displayHqShield[side] : undefined);
}
function pl2WrapNum(el){
  const sp = el.querySelector('.amend-up, .amend-down'); if(sp){ sp.classList.add('pl2-num'); return sp; }
  const tn = [...el.childNodes].reverse().find(n=> n.nodeType === 3 && /\d/.test(n.nodeValue)); if(!tn) return null;
  const s = document.createElement('span'); s.className = 'pl2-num'; s.textContent = tn.nodeValue; el.replaceChild(s, tn); return s;
}
function pl2InspireSpent(ev){
  try{ const m = matchState, rc = m && m.replayCards && m.replayCards[ev.attUid]; if(!rc || !(rc.inspired > 0 || rc.inspTokens > 0)) return;
    eng21InspNumFx(ev.attUid, 'spend'); rc.inspired = Math.max(0, (rc.inspired||0) - (ev.amount||0)); rc.inspTokens = Math.max(0, (rc.inspTokens||0) - (ev.tokens||0)); updateCardAtkDisplay(ev.attUid);   try{ updateCardStatusDisplay(ev.attUid); }catch(e){} }catch(e){}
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
function bleedOutVfx(el, ms, tone){
  if(!el || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return false;
  el.style.setProperty('--bleed-ms', ms + 'ms');
  el.style.setProperty('--bleed-c', DEATH_TONES[tone] || DEATH_TONES.bleed);
  const w = document.createElement('span'); w.className = 'bleed-wash'; w.setAttribute('aria-hidden', 'true');
  if(tone === 'poison'){ for(let i = 0; i < 8; i++){ const b = document.createElement('b'); b.className = 'poison-bub'; b.style.left = (10 + i*11 + Math.random()*6) + '%';
    b.style.setProperty('--pb-s', (0.7 + Math.random()*0.7).toFixed(2)); b.style.animationDelay = Math.round(ms*(0.05 + i*0.07) + Math.random()*60) + 'ms'; w.appendChild(b); } }
  else for(let i = 0; i < 4; i++){ const dr = document.createElement('i'); dr.style.left = (18 + i*21 + Math.random()*8) + '%'; dr.style.animationDelay = Math.round(ms*(0.25 + i*0.11)) + 'ms'; w.appendChild(dr); }
  const tile = el.querySelector('.card-tile');
  if(tile){ const tint = document.createElement('span'); tint.className = 'bleed-tint'; tint.setAttribute('aria-hidden', 'true'); tile.appendChild(tint); }
  el.appendChild(w);
  el.classList.add('bleeding', 'bleed-' + (tone || 'bleed'));
  return true;
}
function enemyLeaderLandMs(){ try{ const mult = (matchState && matchState.speedMult) || 1, handDur = Math.max(0.12, entranceCardTweenDur(mult)*0.62); return Math.round(Math.max(.12, handDur*0.82)*1000); }catch(e){ return 380; } }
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
function glideBoardCardsBatch(rowIds, fromRects){
  if(!hasGsap()) return;
  const els = [];
  rowIds.forEach(id=>{ const row = document.getElementById(id); if(!row) return;
    row.querySelectorAll('.board-card[data-uid]').forEach(el=>{ const f = fromRects.get(el.getAttribute('data-uid')); if(f && !el.classList.contains('is-entering')) els.push([el, f]); }); });
  if(!els.length) return;
  const tos = els.map(([el])=> el.getBoundingClientRect());
  els.forEach(([el])=>{ try{ gsap.getProperty(el, 'x'); }catch(e){} });
  els.forEach(([el, from], i)=> glideBoardCardFrom(el, from, tos[i]));
}
async function roundEndSettle(m){
  const t0 = performance.now(), cap = Math.round(ROUND_END_SETTLE_MS / Math.max(0.25, m.speedMult || 1));
  while(matchState === m && performance.now() - t0 < cap && document.querySelector('.dmg-float')) await sleep(60);
  try{ roundEndClear(); }catch(e){}
  const pause = roundEndPauseMs(m); if(pause > 0 && matchState === m) await sleep(pause);
}
function skyPhaseLayers(bf, sky, pe, elapsed){
  const ease = SKY_PHASE_EASE, anim = (el, kf, o)=>{ try{ return el.animate(kf, Object.assign({fill:'forwards', easing:ease}, o)); }catch(e){ return null; } };
  bf.querySelectorAll(':scope > .sky-fx.sky-out, :scope > .sky-fx.sky-creep, :scope > .sky-fx.sky-sweep').forEach(x=>{ if(x !== sky) x.remove(); });
  sky.className = pe.from + ' sky-out'; sky.style.transition = 'none';
  const a0 = anim(sky, [{opacity:1, offset:0, easing:'linear'}, {opacity:1, offset:.25, easing:ease}, {opacity:0, offset:1}], {duration:SKY_PHASE_MS, delay:-elapsed, easing:'linear'}); if(a0) a0.onfinish = ()=> sky.remove(); else sky.remove();
  const nw = document.createElement('div'); nw.setAttribute('aria-hidden', 'true'); nw.className = pe.to; nw.style.transition = 'none'; sky.after(nw);
  const a1 = anim(nw, [{opacity:0, offset:0, easing:ease}, {opacity:1, offset:.8}, {opacity:1, offset:1}], {duration:SKY_PHASE_MS, delay:-elapsed, easing:'linear'}); if(a1) a1.onfinish = ()=>{ try{ nw.style.opacity = '1'; a1.cancel(); }catch(e){} nw.style.transition = ''; };
  const C = SKY_CREEP_BV, total = C.ms + C.tail;
  if(elapsed < total){
    const cr = document.createElement('div'); cr.setAttribute('aria-hidden', 'true'); cr.className = pe.to + ' sky-creep'; nw.after(cr);
    const f = C.ms / total;
    anim(cr, [{maskPosition:'76% 0', webkitMaskPosition:'76% 0'}, {maskPosition:'0% 0', webkitMaskPosition:'0% 0'}], {duration:C.ms, delay:-elapsed, easing:ease});
    const a2 = anim(cr, [{opacity:0, offset:0}, {opacity:C.peak, offset:.3}, {opacity:C.peak, offset:f}, {opacity:0, offset:1}], {duration:total, delay:-elapsed, easing:'linear'});
    if(a2) a2.onfinish = ()=> cr.remove(); else cr.remove();
  }
  return nw;
}
function mistLines(m){ return [MISTY_TEXT].concat(mistHidesMoon(m) ? [MISTY_MOON_TEXT] : []); }
function tideLiftCards(bf, kind){
  const cards = [...bf.querySelectorAll(TIDE_BOARD_CARDS)].filter(c=> !c.classList.contains('is-flying') && c.querySelector('.card-tile'));
  if(!cards.length) return;
  const bl = bf.getBoundingClientRect().left, rs = cards.map(c=> c.getBoundingClientRect()), w = rs[0].width || 100;
  const cols = rs.map(r=> Math.max(0, Math.round((r.left - bl) / w))), c0 = Math.min(...cols), cls = kind === 'ebb' ? 'tide-lift-ebb' : 'tide-lift';
  cards.forEach((c, i)=>{ c.classList.remove('tide-lift', 'tide-lift-ebb'); c.style.setProperty('--tl-d', (.25 + (cols[i] - c0)*.1).toFixed(2) + 's'); c.classList.add(cls); });
  const last = .25 + (Math.max(...cols) - c0)*.1;
  setTimeout(()=> cards.forEach(c=> c.classList.remove(cls)), Math.round((last + 1)*1000));
}
async function showFightSign(){
  const battlefield = document.querySelector('.battlefield');
  if(!battlefield) return;
  const el = document.createElement('div');
  el.className = 'fight-sign';
  el.textContent = 'FIGHT!';
  battlefield.appendChild(el);
  const mult = (matchState && matchState.speedMult) || 1;
  const ms = Math.max(220, Math.round(560/mult));
  await sleep(ms);
  el.classList.add('fight-sign-out');
  setTimeout(()=> el.remove(), 220);
}
function tutLeaderWaitEl(){ const c = tutLeaderCard(matchState); const b = c && boardCardEl(c.uid); return (b && b.querySelector('.wait-ring, .waitbadge, [class*="wait"]')) || b || null; }
function pitchLessonCostly(m){ const me = pitchLessonMine(m); return coachHandEl(d=> (d.cost||0) > (me.lumber||0)); }
function dropCoachPhantom(){ if(coachPhantom){ try{ removeDragGhost(coachPhantom); }catch(e){ coachPhantom.remove(); } coachPhantom = null; } }
function cos2Art(id){ const [cat, slug] = String(id).split(':'), a = COS2_ART[cat], i = a ? a.indexOf(slug) - 1 : -1; if(cat === 'card-back' && COS.item(id)) return cos2GlyphHTML(COS.item(id)); if(i < 0) return '';
  return `<i class="cos2-art" aria-hidden="true" style="background-image:url(art/expedition/${a[0]}.webp);background-size:${100 * (a.length - 1)}% 100%;background-position:${a.length > 2 ? 100 * i / (a.length - 2) : 0}% 0"></i>`; }
function p3Slug(it){ return it ? it.id.split(':')[1] : ''; }
function deckNameFromCounts(counts, rnd){
  const defs = getCardDefs(); const ids = Object.keys(counts||{}).filter(id=> defs[id]).sort((a,b)=> (counts[b]-counts[a]) || ((defs[b].attack||0)+(defs[b].health||0)) - ((defs[a].attack||0)+(defs[a].health||0)));
  const head = ids[0] ? defs[ids[0]].name.split(' ').slice(-1)[0] : 'Grove';
  return `${head} ${VS_DECK_STYLES[Math.floor((rnd||Math.random)()*VS_DECK_STYLES.length)]}`;
}
function forkLaterLine(ev){ return !!(ev && ev.forkSwing != null && matchState && matchState._forkLunge === ev.forkSwing); }
function res3BabyCardDef(type){
  const bi = babyRewardInfo(type), egg = getCardDefs()[res3EggCardId(bi.type) || ''] || {};
  return Object.assign({}, egg, {id: 'res3-baby-' + bi.type, name: TX('results.res3-baby-name', {type: bi.name}), icon: bi.icon, art: (getCardDefs()[NEST_BABY_ART[bi.type]] || {}).art || null  , artUrl: null, image: null, effects: {}, rarity: 'rare'});
}
function nextBattleButtonHTML(m){
  if(m.openedMap && m.winner === 1) return `<button class="btn primary big" id="wlNextMapBtn">${TX('results.next', {name: escapeHtml(CONQUEST_MAPS.find(x=> x.id === m.openedMap).name)}).replace(/\s*⚔️/, '')}</button>`;
  const nb = m.nextBattle; if(!nb || m.winner!==1) return '';
  const e = fightEnergyCost(nb.mapId, nb.node);
  if(m.mode==='tutorial') return '';
  if(isDailyDungeonMap(CONQUEST_MAPS.find(x=> x.id === nb.mapId)) && dungeonTicketsLeft() <= 0) return `<button class="btn primary big is-nokeys" id="wlNextBattleBtn" data-energy-cost="${e||0}" data-no-keys="1" aria-disabled="true" title="${escapeAttr(dungeonNoKeysText())}">${TX('results.next', {name: escapeHtml(nb.node.name)})}</button>`;
  return `<button class="btn primary big" id="wlNextBattleBtn" data-energy-cost="${e||0}" ${currentEnergy() < (e||0) ? 'aria-disabled="true"' : ''} title="${escapeAttr(nb.node.name + (currentEnergy() < (e||0) ? ` ${TX('results.needs-you-have', {e, currentEnergy: currentEnergy()})}` : ''))}">${TX('results.next', {name: escapeHtml(nb.node.name)})}</button>`;
}
function loot1Eligible(m){ if(!m || m.mode !== 'conquest' || !m.conquestNode || m.adminTest || m.towerReplay || m.rewardDuplicate || m.coop || m.raidFull) return false; const n = chest1NodeOf(m); return !(n && n.kind === 'tutorial'); }
function handFlightSec(leader){
  const mult = (matchState && matchState.speedMult) || 1, hd = Math.max(0.12, entranceCardTweenDur(mult)*0.62);
  const lowFx = (typeof fxLevel === 'function' && fxLevel() === 'low') ? 0.6 : 1;
  return (leader ? Math.max(.3, hd*1.25) : Math.max(.12, hd*.82)) * lowFx;
}
function hitExplosionVfx(uid, dmgType, attDefId){
  const el = boardCardEl(uid); if(!el) return;
  const burst = document.createElement('div');
  const elemGlyph = ELEMENTAL_BURST_GLYPH[dmgType];
  let fencer = false; try{ const ad = attDefId && getCardDefs()[attDefId]; fencer = !!(ad && ad.effects && ad.effects.fencing); }catch(e){}
  burst.className = 'fx-burst hit-burst' + (elemGlyph ? ` fx-burst-elemental fx-burst-${dmgType}` : '');
  burst.textContent = elemGlyph || (fencer ? '🤺' : '💥');
  burst.style.left = (25 + Math.random()*50).toFixed(1)+'%';
  burst.style.top = (25 + Math.random()*50).toFixed(1)+'%';
  el.appendChild(burst);
  setTimeout(()=> burst.remove(), 500);
}
function pl2BrambleChips(tile, opts){
  if(!tile || !tile.isConnected || reducedMotion() || (typeof fxAtLeast === 'function' && !fxAtLeast('med'))) return;
  const r = tile.getBoundingClientRect(); if(!r.width) return; opts = opts || {};
  const n = opts.n || 5, inward = opts.dir === 'in';
  for(let i = 0; i < n; i++){
    const c = document.createElement('span'); c.className = 'pl2-chip'; c.setAttribute('aria-hidden', 'true');
    const s = 4 + Math.random() * 5; c.style.width = s.toFixed(1) + 'px'; c.style.height = (s * .75).toFixed(1) + 'px';
    c.style.background = PL2_CHIP_COLOURS[i % PL2_CHIP_COLOURS.length];
    const x0 = r.left + r.width * (.2 + .6 * Math.random()), y0 = r.top + r.height * (inward ? .55 : .18);
    const ang = (-90 + (Math.random() * 2 - 1) * 70) * Math.PI / 180, d = (inward ? 34 : 28) + Math.random() * 30;
    const dx = Math.cos(ang) * d, dy = Math.sin(ang) * d, rot = (Math.random() * 2 - 1) * 300;
    c.style.left = x0.toFixed(1) + 'px'; c.style.top = y0.toFixed(1) + 'px'; document.body.appendChild(c);
    const far = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${rot.toFixed(0)}deg)`, fall = `translate(${(dx * 1.25).toFixed(1)}px, ${(dy + 38).toFixed(1)}px) rotate(${(rot * 1.4).toFixed(0)}deg)`;
    const kf = inward ? [{transform: far, opacity: 0}, {transform: far, opacity: 1, offset: .2}, {transform: 'translate(0,0) rotate(0deg)', opacity: 1, offset: .85}, {transform: 'translate(0,2px) rotate(0deg)', opacity: 0}]
      : [{transform: 'translate(0,0) rotate(0deg)', opacity: 1}, {transform: far, opacity: 1, offset: .45}, {transform: fall, opacity: 0}];
    const a = c.animate ? c.animate(kf, {duration: (inward ? 560 : 520) + Math.random() * 160, delay: i * 25, easing: inward ? 'cubic-bezier(.4,0,.6,1)' : 'cubic-bezier(.2,.7,.5,1)', fill: 'both'}) : null;
    if(a) a.onfinish = ()=> c.remove(); else setTimeout(()=> c.remove(), 700);
  }
}
function uip1Bones(d){ return !!d && (d.subtype === 'undead' || (d.species || []).includes('Undead')); }
function spiteBristleVfx(el){ fx7Run(el, 900, (add, r)=>{ add('rim', '--c:#8c1c1c;', [{opacity:0}, {opacity:.9, offset:.2}, {opacity:0}], {still:true, ms:600, peak:.8});
  for(let i = 0; i < 8; i++){ const a = i*45 + 22, rad = a/57.3, R = Math.min(r.width, r.height)*.5, x = r.width/2 + Math.sin(rad)*R*.9 - 4, y = r.height/2 - Math.cos(rad)*R*.95 - 17;
    const f = (d, sy, op)=> ({transform:`rotate(${a}deg) translateY(${-d}px) scaleY(${sy})`, opacity:op});
    add('thorn', `left:${x}px; top:${y}px;`, [f(0, .2, 0), Object.assign(f(7, 1, 1), {offset:.25, easing:'ease-out'}), Object.assign(f(7, 1, 1), {offset:.6}), f(0, .2, 0)], {ms:680, delay:(i % 2)*40, ease:'linear'}); } }); }
function fx9CamHost(cam, h, r){
  try{ Object.assign(h.style, {position:'absolute', left:'0px', top:'0px', transformOrigin:'0 0'}); cam.appendChild(h);
    const o = h.getBoundingClientRect(), e = o.width / r.width; if(!(e > .05 && e < 20)){ h.remove(); return false; }
    Object.assign(h.style, {left:((r.left - o.left) / e).toFixed(1) + 'px', top:((r.top - o.top) / e).toFixed(1) + 'px', scale:(1 / e).toFixed(4)}); h.classList.add('fx9-cam'); return true;
  }catch(e){ try{ h.remove(); }catch(_){} return false; }
}
function washSplashVfx(el){
  if(!el || reducedMotion() || !fxAtLeast('low')) return;
  const r = el.getBoundingClientRect(), g = document.createElement('div');
  g.className = 'lava-geyser is-water is-splash'; g.setAttribute('aria-hidden', 'true');
  g.style.left = (r.left + r.width / 2) + 'px'; g.style.top = (r.bottom - 8) + 'px'; g.style.setProperty('--h', Math.round(r.height * .35) + 'px');
  g.innerHTML = '<i class="lg-col"></i>' + Array.from({length: 10}, (_, k)=> `<b style="--x:${Math.round((Math.random() - .5) * r.width * 1.3)}px; --y:${-Math.round(r.height * (.25 + Math.random() * .4))}px; --d:${(k * 0.03).toFixed(2)}s"></b>`).join('');
  document.body.appendChild(g); setTimeout(()=> g.remove(), 1200);
}
function cometRainVfx(){
  cometSeq = 0;
  const bf = document.getElementById('battlefieldEl'); if(!bf || reducedMotion() || !fxAtLeast('low')) return;
  bf.classList.remove('comet-sky'); void bf.offsetWidth; bf.classList.add('comet-sky'); setTimeout(()=> bf.classList.remove('comet-sky'), 2600);
}
function dmgGlyph(dmgType){
  switch(dmgType){
    case 'cold': return '❄';
    case 'heat': return '🔥';
    case 'acid': return '🧪';
    case 'poison': return '☠';
    case 'decay': return '🦠';
    case 'magic': return '🪄';
    case 'water': return '💧';
    case 'shock': return '⚡';
    case 'stone': return '🪨';
    case 'metal': return '⚙️';
    default: return '➶';
  }
}
function missCallout(el, reason){
  const st = MISS_STYLES[reason] || MISS_STYLES.evasive;
  const f = document.createElement('div');
  f.className = 'miss-float miss-'+(MISS_STYLES[reason] ? reason : 'evasive');
  f.textContent = st.icon+' '+st.text;
  el.appendChild(f);
  if(!hasGsap()){ setTimeout(()=> f.remove(), 1300); return; }
  gsap.set(f, {position:'absolute', left:'50%', top:'24%', xPercent:-50, x:0, y:0, opacity:0, scale:.7, rotation:0});
  const tl = gsap.timeline({onComplete:()=> f.remove()});
  tl.to(f, {opacity:1, scale:1, duration:.14, ease:'back.out(2.4)'});
  if(reason==='swift'){
    tl.to(f, {x:-30, duration:.09, ease:'power2.out'})
      .to(f, {x:30, duration:.12, ease:'power2.inOut'})
      .to(f, {x:0, duration:.1, ease:'power2.out'})
      .to(f, {opacity:0, duration:.3, ease:'power1.in'}, '+=0.45');
  } else if(reason==='flying'){
    tl.to(f, {y:-54, x:22, duration:1.0, ease:'power1.out'})
      .to(f, {rotation:9, duration:.08, yoyo:true, repeat:9, ease:'sine.inOut'}, '<')
      .to(f, {opacity:0, duration:.55, ease:'power1.in'}, '<0.45');
  } else {
    tl.to(f, {y:-34, duration:1.0, ease:'power1.out'})
      .to(f, {x:7, duration:.17, yoyo:true, repeat:5, ease:'sine.inOut'}, '<')
      .to(f, {opacity:0, duration:.4, ease:'power1.in'}, '<0.6');
  }
}
function dmgFloatParts(dmg, dmgType, crit, mods, blocked, glyph){
  const t = dmgType === 'fire' ? 'heat' : dmgType;
  const g = glyph != null ? glyph : dnTypeGlyphAny(t), di = DMG_ICON[t], mk = dnModKey(mods, blocked, dmg);
  const zero = blocked && !(dmg > 0), critOn = !!crit && !zero, critEl = critOn && !!g;
  const pre = critEl ? (DMG_CRIT_FIST_ON_ELEMENT ? DN_CRIT_MARK : '') + g : (critOn ? DN_CRIT_MARK : '') + g;
  const cls = zero ? 'blocked' : critOn ? 'crit' + (di ? ' ' + di[1] : '') : (di ? di[1] : '');
  return {text: (pre ? pre + ' ' : '') + String(dmg || 0), cls, post: mk ? DN_MOD_GLYPH[mk] : '', mod: mk, critEl: critEl ? {glyph: g, cls: di ? di[1] : (t || '')} : null};
}
function cleaveSwingStart(ev, isMine){
  const att = boardCardEl(ev.attUid), A = animMs(), step = (matchState && matchState._cl && matchState._cl.step) || Math.round(200 / ((matchState && matchState.speedMult) || 1));
  if(att && window.SkillFX && SkillFX.cleaveSwing && hasGsap() && !reducedMotion() && fxAtLeast('low') && ev._cleaveSlots){
    attackingUids.add(String(ev.attUid)); att.classList.add('is-attacking');
    SkillFX.cleaveSwing(att, ev._cleaveSlots, {windup:A.windup, step});
    setTimeout(()=>{ attackingUids.delete(String(ev.attUid)); att.classList.remove('is-attacking'); }, A.windup + step*2 + 450);
  } else animateAttacker(ev.attUid, isMine, {sweep:true});
  try{ if(att) setTimeout(()=> floatText(att, '🪓 Cleave!', 'quick'), Math.round(A.windup*0.4)); setTimeout(()=>{ try{ SoundKit.sweepTone(); }catch(e){} }, Math.max(0, A.windup - 80)); }catch(e){}
}
function castleShotKind(ev){ return (ev && ev.targetUid != null && castleShotKinds.get(String(ev.targetUid))) || null; }
function envCardsFire(events, m){
  if(!m || matchState !== m) return; const r = matchFieldRules(m) || {}, keys = new Set();
  (events || []).forEach(ev=>{ const k = fieldTickRowKey(ev, r); if(k && !(ev.type === 'tide' && vfx5TideSame(m, ev))) keys.add(k); });
  if(!keys.size) return;
  const hold = Math.max(700, upkeepHoldMs(events, m) || 0), back = Math.max(380, hold - ENV_FIRE_BACK_MS);
  const cards = [];
  keys.forEach(k=>{ const c = document.querySelector('#fieldCondCard .env-card[data-fieldhover="cond:' + k + '"]'); if(c) cards.push(c); });
  if(['heatwave', 'rain', 'frost', 'fog'].some(k=> keys.has(k))){ const w = document.querySelector('.field-weather.env-card'); if(w) cards.push(w); }
  cards.forEach(c=>{ c.classList.remove('is-firing', 'is-firing-out'); c.querySelectorAll('.env-shine').forEach(x=> x.remove()); void c.offsetWidth; c.classList.add('is-firing');
    const sh = document.createElement('i'); sh.className = 'env-shine'; sh.setAttribute('aria-hidden', 'true'); c.appendChild(sh);
    setTimeout(()=>{ c.classList.add('is-firing-out'); c.classList.remove('is-firing'); sh.remove(); setTimeout(()=> c.classList.remove('is-firing-out'), 340); }, back); });
}
function lightningBoltOf(ev){
  if(!ev || !matchState) return null;
  if(ev._bolt !== undefined) return ev._bolt;
  if(!(ev.type==='hit' || ev.type==='hitHQ' || ev.type==='evaded') || !ev.ranged || ev.quake){ ev._bolt = null; return null; }
  const el = u=> u == null ? null : boardCardEl(u);
  const tgt = ev.type==='hitHQ' ? hqTileEl(ev.targetSide) : el(ev.targetUid);
  const src = el(ev.attUid) || hqTileEl(ev.side);
  const pb = matchState.pendingBolt, ps = matchState.pendingStrike;
  const strikeMore = kind=> !!(ps && ps.kind === kind && String(ps.attUid) === String(ev.attUid) && (ev.jump||0) < (ps.n||0) - 1);
  let chain, cls = '', sky = false, more = false, kind;
  if(ev.electricity){ kind = 'electricity'; cls = 'sfx-bolt-electric';
    chain = ev.viaUid != null && String(ev.viaUid) !== String(ev.targetUid) ? [src, el(ev.viaUid), tgt] : electricChain(ev); }
  else if(ev.chainLightning){ kind = 'chainLightning'; chain = ev.jump ? [el(ev.viaUid), tgt] : [src, el(ev.viaUid), tgt]; more = strikeMore('chainLightning'); }
  else if(ev.dragonLightning){ kind = 'dragonLightning'; cls = 'sfx-bolt-red'; chain = ev.jump ? [el(ev.viaUid), tgt] : [src, tgt]; more = strikeMore('dragonLightning'); }
  else if(ev.skyBolt){ kind = 'sky'; sky = true; chain = [tgt]; }
  else if(ev.positionBeam){ kind = 'beam'; cls = 'sfx-bolt-beam'; chain = [src, tgt]; }
  else if(pb && pb.element === 'shock' && String(pb.uid) === String(ev.attUid)){ kind = 'shockBolt'; chain = [src, tgt]; }
  else if(ev.dmgType === 'shock'){ kind = 'shock'; chain = [src, tgt]; }
  else { ev._bolt = null; return null; }
  chain = chain.filter(Boolean);
  const jumps = sky ? 1 : Math.max(1, chain.length - 1);
  ev._bolt = {kind, chain, cls, sky, more, ms: (jumps - 1)*152 + 70};
  return ev._bolt;
}
function positionBeamVfx(ev){
  if(!ev || ev.type !== 'positionBeam' || !hasGsap() || reducedMotion() || !fxAtLeast('med')) return 0;
  const el = boardCardEl(ev.uid), tile = el && el.querySelector('.card-tile'); if(!tile) return 0;
  const lane = POSITION_BEAM_AIM_MS[ev.lane] ? ev.lane : 'centre';
  const mult = (matchState && matchState.speedMult) || 1, s = 1/Math.max(0.5, mult);
  const r = el.getBoundingClientRect(), cx = r.left + r.width/2, cy = r.top + r.height/2;
  const pts = (ev.targetUids || []).map(u=> boardCardEl(u)).filter(Boolean); if(ev.hq){ const h = hqTileEl(ev.targetSide); if(h) pts.push(h); }
  let dx = 0, dy = 0; pts.forEach(p=>{ const q = p.getBoundingClientRect(); dx += (q.left + q.width/2 - cx)/pts.length; dy += (q.top + q.height/2 - cy)/pts.length; });
  const fw = Math.abs(dy) > 4 ? Math.sign(dy) : (ev.side === 'A' ? -1 : 1);
  const sx = Math.abs(dx) > 4 ? Math.sign(dx) : (Math.sign(-(ev.col || 0)) || 1);
  const nHit = Math.max(1, (ev.targetUids || []).length + (ev.hq ? 1 : 0)), hold = Math.min(7.2, 0.2 + 0.64*nHit)*s;
  const uid = String(ev.uid), out = Math.min(4, Math.abs(ev.col || 0));
  gsap.killTweensOf(tile, 'y,x,rotation,scale,scaleX,scaleY');
  attackingUids.add(uid); el.classList.add('is-attacking');
  const tl = gsap.timeline({onComplete:()=>{ attackingUids.delete(uid); el.classList.remove('is-attacking'); }});
  ev._pbTl = tl;
  if(lane === 'centre'){
    tl.to(tile, {y:-fw*18, scaleY:1.13, scaleX:.95, rotation:-5, duration:.34*s, ease:'power2.out'})
      .to(tile, {y:fw*14, scaleY:.93, scaleX:1.05, rotation:3, duration:.28*s, ease:'power3.in'})
      .to(tile, {y:-fw*3, scaleY:1.03, scaleX:.98, rotation:0, duration:.09*s, ease:'power2.out'})
      .to(tile, {y:fw*8, scaleY:.97, scaleX:1.02, duration:hold, ease:'sine.out'});
  } else if(lane === 'side'){
    const rot = sx*(15 + 3*out);
    tl.to(tile, {rotation:rot*1.15, x:sx*9, y:-9, scaleX:1.06, scaleY:1.06, duration:.34*s, ease:'power2.out'})
      .to(tile, {rotation:rot, x:sx*7, y:-7, duration:.18*s, ease:'sine.inOut'})
      .to(tile, {x:sx*2, y:-11, scaleX:1.1, scaleY:1.1, duration:.08*s, ease:'power2.out'})
      .to(tile, {rotation:rot - sx*4, x:sx*6, y:-8, scaleX:1.06, scaleY:1.06, duration:hold/2, ease:'sine.inOut'})
      .to(tile, {rotation:rot + sx*3, x:sx*8, y:-7, duration:hold/2, ease:'sine.inOut'});
  } else {
    tl.to(tile, {rotation:-sx*9, x:-sx*5, scaleX:.97, scaleY:.97, duration:.2*s, ease:'power2.out'})
      .to(tile, {rotation:sx*62, x:sx*14, y:-8, scaleX:1.08, scaleY:1.08, duration:.56*s, ease:'back.out(1.4)'})
      .to(tile, {x:sx*10, scaleX:1.12, scaleY:1.12, duration:.08*s, ease:'power2.out'})
      .to(tile, {rotation:sx*74, x:sx*20, scaleX:1.08, scaleY:1.08, duration:hold, ease:'sine.inOut'});
  }
  tl.to(tile, {rotation:0, x:0, y:0, scaleX:1, scaleY:1, duration:.45*s, ease:lane === 'edge' ? 'power2.inOut' : 'back.out(1.6)', clearProps:'transform'});
  try{ SoundKit.beamTurn && SoundKit.beamTurn(); }catch(e){}
  ev._pbMs = POSITION_BEAM_AIM_MS[lane];
  return ev._pbMs;
}
function eqSyncHolding(){ if(eqHoldQueued) return; eqHoldQueued = true; requestAnimationFrame(()=>{ eqHoldQueued = false; document.body.classList.toggle('eq-hz-holding', eqHeldHazardUid() != null); }); }
function eq2HpParts(c, d){ const base = Math.max(1, c.baseHp != null ? c.baseHp : ((d && d.health) || 1)), hp = Math.max(0, c.hp || 0), max = Math.max(1, c.maxHp || hp);
  const bonus = Math.max(0, max - base), temp = Math.max(0, (c.tempHpR || 0) + (c.tempHp || 0)); return {base, hp, max, bonus, temp, total: max + temp}; }
function eq2SyncHolding(){ if(eq2HoldQueued) return; eq2HoldQueued = true; requestAnimationFrame(()=>{ eq2HoldQueued = false; const uid = eq2HeldParasiteUid(), on = uid != null;
  document.body.classList.toggle('eq2-para-holding', on);
  if(on){ const m = matchState, ok = new Set((m.engine.parasiteTargets(m.players, viewerHandPid(m)) || []).map(c=> String(c.uid)));
    document.querySelectorAll('.eq2-para-drop').forEach(x=> x.classList.toggle('is-ok', ok.has(String(x.getAttribute('data-parauid'))))); } }); }
function giVfx(ev){
  if(!ev || !matchState) return; const m = matchState;
  const fl = (el, txt, cls)=>{ if(el) try{ floatText(el, txt, cls); }catch(e){} };
  const snd = k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} };
  const rcOf = u=> m.replayCards && u != null ? m.replayCards[u] : null;
  const refresh = u=>{ try{ updateCardStatusDisplay(u); }catch(e){} };
  if(ev.type === 'statusFx' && ev.kind === 'detonate'){ const rc = rcOf(ev.targetUid), u = ev.targetUid, ticks = Array.isArray(ev.ticks) ? ev.ticks : [ev.amount || 0];
    if(rc){ rc.hp = Math.max(0, (rc.hp || 0) - (ev.amount || 0)); rc.poison = ev.left != null ? ev.left : 0; }
    try{ updateCardHpDisplay(u); }catch(e){} snd('boom');
    ticks.forEach((d, i)=> setTimeout(()=>{ fl(boardCardEl(u), `🎆 ${d}`, 'poison'); try{ if(i) SoundKit.bubble(); }catch(e){} }, i * ((()=>{ try{ return reducedMotion(); }catch(e){ return true; } })() ? 0 : 240)));
    refresh(u); return; }
  if(ev.type === 'statusFx' && ev.kind === 'wetChain'){ const uids = ev.uids || [], dm = ev.dmgs || [];
    uids.forEach((u, i)=>{ const rc = rcOf(u); if(rc) rc.hp = Math.max(0, (rc.hp || 0) - (dm[i] || 0)); try{ updateCardHpDisplay(u); }catch(e){} fl(boardCardEl(u), `${ev.arc && !ev.wet ? '⚡' : '⚡💧'} ${dm[i] || 0}`, 'debuff'); });
    try{ const from = boardCardEl(ev.fromUid), to = uids.map(boardCardEl).filter(Boolean); if(window.FX && FX.V && FX.V.owns && FX.V.owns(ev)){   }
      else if(from && to.length && !reducedMotion() && window.SkillFX && SkillFX.lightning) SkillFX.lightning(from, to, {}); else SoundKit.shockTone && SoundKit.shockTone(); }catch(e){}
    return; }
  if(ev.type === 'statusFx' && ev.kind === 'warningColours'){ (ev.uids || []).forEach(u=> fl(boardCardEl(u), '⚠️', 'debuff')); snd('poisonApply'); return; }
  if(ev.type === 'statusFx' && ev.kind === 'wcAvoid'){ fl(boardCardEl(ev.attUid), '⚠️', 'faded'); return; }
  if(ev.type === 'statusFx' && ev.kind === 'proliferate'){ const rc = rcOf(ev.targetUid); if(rc) rc.poison = ev.total != null ? ev.total : (rc.poison||0) + 1; fl(boardCardEl(ev.targetUid), '🧫 +1☠', 'poison'); snd('poisonApply'); refresh(ev.targetUid); return; }
  if(ev.type === 'statusFx' && ev.kind === 'brittle'){ const rc = rcOf(ev.targetUid); if(rc) rc.brittle = Math.max(rc.brittle||0, ev.amount||1); fl(boardCardEl(ev.targetUid), TX('ui.float-brittle'), 'debuff'); snd('freezeChime'); refresh(ev.targetUid); return; }
  if(ev.type === 'statusEnd' && ev.status === 'brittle'){ const rc = rcOf(ev.uid); if(rc) rc.brittle = 0; refresh(ev.uid); return; }
  if(ev.type === 'fieldBreak'){ fl(boardCardEl(ev.uid), TX('ui.float-field-break'), 'quick'); snd(SoundKit.fieldSnap ? 'fieldSnap' : 'swipeTone'); return; }
  if(ev.type === 'fieldTick' && ev.field === 'sporeCloud'){ snd('sleepTone'); return; }
  if(ev.type === 'statusFx' && ev.field === 'sporeCloud' && ev.kind === 'sleep'){ try{ sporePuffVfx(boardCardEl(ev.targetUid)); }catch(e){} }
  if(ev.type === 'fieldTick' && ev.field === 'thunderstorm'){ snd('boom'); const bf = document.getElementById('battlefieldEl'); if(bf && !reducedMotion() && fxAtLeast('low')){ bf.classList.remove('erupt-rumble'); void bf.offsetWidth; bf.classList.add('erupt-rumble'); setTimeout(()=> bf.classList.remove('erupt-rumble'), 700); } return; }
  if(ev.type === 'fieldTick' && ev.field === 'tangledRoots'){ snd('curse'); return; }
  if(ev.type === 'fieldTick' && ev.field === 'graspingBriars'){ snd('curse'); return; }
  if(ev.type === 'fieldTick' && ev.field === 'quicksand'){ snd('thud'); return; }
  if(ev.type === 'fieldTick' && ev.field === 'quicksandSink'){ const el = boardCardEl(ev.uid), rc = rcOf(ev.uid); if(rc) rc.hp = 0; fl(el, TX('ui.qs-float'), 'debuff');
    if(el && !reducedMotion()){ el.classList.remove('qs-sink'); void el.offsetWidth; el.classList.add('qs-sink'); } try{ updateCardHpDisplay(ev.uid); }catch(e){} return; }
  if(ev.type === 'statusFx' && ev.kind === 'sunder'){ fl(boardCardEl(ev.targetUid), '🪓', 'debuff'); snd('konk'); return; }
  if(ev.type === 'statusFx' && ev.kind === 'dismantle'){ fl(boardCardEl(ev.attUid), ev.ok ? '🧰✓' : '🧰✗', ev.ok ? 'buff' : 'faded'); return; }
}
function s17LogText(ev, nm){
  if(ev.type === 'reflectShot') return {cls:'', text: ev.fireball ? `🪞 ${nm(ev.defId)} reflects the fireball back!` : ev.castle ? `🪞 ${nm(ev.defId)} reflects the shot into the bramble!` : `🪞 ${nm(ev.defId)} reflects the shot at ${nm(ev.targetDefId)}!`};
  if(ev.type === 'bloodlustLeap') return {cls:'', text:`🩸 ${nm(ev.defId)} smells blood and leaps ${ev.to > ev.from ? 'right' : 'left'} to face ${nm(ev.targetDefId)}!`};
  if(ev.type === 'sentry') return {cls:'', text:`🗼 ${nm(ev.defId)} is on watch: it strikes ${nm(ev.targetDefId)} as it comes in.`};
  if(ev.type === 'vanguard') return {cls:'', text:`🎖️ Vanguard: ${nm(ev.defId)} moves to the front of ${ev.side === 'A' ? 'your' : "the enemy's"} hand${ev.discardDefId ? ` (${nm(ev.discardDefId)} is discarded)` : ''}.`};
  if(ev.type === 'statusFx'){
    if(ev.kind === 'pinDown') return {cls:'', text:'📌 ' + TX('ui.e14-log-pinned', {att: nm(ev.attDefId), name: nm(ev.targetDefId)})};
    if(ev.kind === 'lasso') return {cls:'', text:'➰ ' + TX('ui.eng15-log-lassoed', {att: nm(ev.attDefId), name: nm(ev.targetDefId)})};
    if(ev.kind === 'webbed') return {cls:'', text:`🕸️ ${nm(ev.attDefId)} webs ${nm(ev.targetDefId)}: it can't dodge or move for ${ev.amount} round${ev.amount === 1 ? '' : 's'}.`};
    if(ev.kind === 'carrion') return {cls:'heal', text:`🦴 ${nm(ev.attDefId)} feeds on the fallen: +${ev.amount}.`};
    if(ev.kind === 'vanguard') return {cls:'', text:`🎖️ ${nm(ev.attDefId)} leads the way as the first card played: +${ev.amount}/+${ev.amount}.`};
  }
  if(ev.type === 'statusEnd' && ev.status === 'webbed') return {cls:'', text:`🕸️ ${nm(ev.defId)} breaks free of the web.`};
  if(ev.type === 'statusEnd' && ev.status === 'pinDown') return {cls:'', text:'📌 ' + TX('ui.e14-log-pinned-end', {name: nm(ev.defId)})};
  if(ev.type === 'statusEnd' && ev.status === 'lassoed') return {cls:'', text:'➰ ' + TX('ui.eng15-log-lassoed-end', {name: nm(ev.defId)})};
  return null;
}
function en2Ctr(el){ const r = el.getBoundingClientRect(); return {x:r.left + r.width/2, y:r.top + r.height/2, w:r.width, h:r.height}; }
function en2PatchInFlight(){ try{ if(window.SkillFX && SkillFX.boomerangInFlight && !SkillFX.__en2){ const inF = SkillFX.boomerangInFlight; SkillFX.boomerangInFlight = key=> (key != null && (EN2_BOOM_FLIGHTS[String(key)] || 0) > Date.now()) || inF(key); SkillFX.__en2 = true; } }catch(e){} }
function en4LogText(ev, nm){
  if(!ev) return null;
  if(ev.type === 'statusFx' && ev.kind === 'hemorrhage') return {cls:'bleed', text:TX('ui.en4-log-hemorrhage', {att: nm(ev.attDefId), name: nm(ev.targetDefId), from: ev.from||0, n: ev.total||0})};
  if(ev.type === 'statusFx' && ev.kind === 'greaterPoison') return {cls:'poison', text: ev.converted > 0 ? TX('ui.en4-log-greater-poison-conv', {att: nm(ev.attDefId), name: nm(ev.targetDefId), c: ev.converted, n: ev.total||0}) : TX('ui.en4-log-greater-poison', {att: nm(ev.attDefId), name: nm(ev.targetDefId), a: ev.amount||1, n: ev.total||0})};
  if(ev.type === 'greaterPoisonTick') return {cls:'poison', text:TX('ui.en4-log-gp-tick', {name: nm(ev.defId), d: dnLogNum(ev.dmg, ev)})};
  if(ev.type === 'shoreUp') return {cls:'', text:TX('ui.en4-log-shore-up', {name: nm(ev.defId)})};
  return null;
}
function en4GreaterPoisonTickVfx(ev){
  const m = matchState, rc = m.replayCards && m.replayCards[ev.uid]; if(rc) rc.hp = Math.max(0, rc.hp - (ev.dmg||0)); m.lastHurtBy = m.lastHurtBy || {}; m.lastHurtBy[ev.uid] = 'poison';
  const el = boardCardEl(ev.uid); try{ SoundKit.bubble(); }catch(e){}
  if(el){ try{ shakeEl(el); tintPulse(el, 'en4-gp-pulse'); dnFloat(el, ev.dmg, {type:'poison', mods: ev.mods, cls:'poison-tick'}); }catch(e){} }
  try{ updateCardHpDisplay(ev.uid); }catch(e){}
  if(ev.decay){ const u = ev.uid; setTimeout(()=>{ const rc2 = m.replayCards && m.replayCards[u]; if(rc2) rc2.gpoison = Math.max(0, (rc2.gpoison||0) - 1); const e2 = boardCardEl(u);
    if(e2) try{ floatText(e2, '💀−1', 'faded'); }catch(e){} try{ updateCardStatusDisplay(u); }catch(e){} }, EN3_STACK_DROP_MS()); }
}
function en5Vfx(ev){
  if(!ev || !matchState) return;
  if(ev.type === 'breachHQ') en5BreachVfx(ev);
  if(ev.type === 'evaded' && ev.reason === 'canopyCover') en5CanopyVfx(ev);
  if(ev.type === 'statusFx' && ev.kind === 'stateSkill') en5StateVfx(ev);
  if(ev.type === 'statusFx' && ev.kind === 'ctxSkill'){ const rc = matchState.replayCards && matchState.replayCards[ev.targetUid]; if(rc) rc.ctxOn = ev.ctxOn || '';
    const el = boardCardEl(ev.targetUid), on = String(ev.ctxOn || '').split(','); if(el) ['loyal', 'usurper', 'liege'].forEach(k=> el.querySelectorAll(`[data-sk="${k}"]`).forEach(x=>{ x.classList.toggle('zeit-live', on.includes(k)); if(k === 'usurper') x.classList.toggle('ab-sk', on.includes(k)); })); }
}
function fx1206Squash(pip, sp){ if(pip && pip.animate) try{ pip.animate([{scale:'1'}, {scale:'1.6 .7', offset:.22}, {scale:'.8 1.35', offset:.48}, {scale:'1.15 .92', offset:.74}, {scale:'1'}], {duration:440/(sp || 1), easing:'cubic-bezier(.5,1.75,.75,1.25)'}); }catch(e){} }
function vfx7LooksFor(m){
  const ids = [];
  try{ const rows = fieldConditionRows(matchFieldRules(m)); rows.forEach(r=>{ const id = r.as || (r.key === 'tunnelWind' ? 'tunnelWind' : r.key === 'stalactites' ? 'caveIn'   : null); if(id && VFX7_LOOKS[id] && !ids.includes(id)) ids.push(id); }); }catch(e){}
  try{ const mid = m.conquestNode && m.conquestNode.mapId, cm = mid && (typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : []).find(x=> x.id === mid), a = cm && !cm.sub && VFX7_MAPS[mid]; if(a) ids.unshift(a); }catch(e){}
  return ids;
}
function vfxdIdle(kind, el){
  const ico = el && el.querySelector && el.querySelector('.ico'); if(!ico || !VFXD_WAIT[kind] || ico.querySelector('.vfxd-host')) return 0;
  const h = document.createElement('i'); h.className = 'vfxd-host'; h.setAttribute('aria-hidden', 'true'); ico.appendChild(h);
  const art = ico.querySelector('img, .ico-emoji-fallback'), R = (a, b)=> a + (b - a)*Math.random(); let end = 0;
  const P = (cls, x, y, kf, ms, d, c)=>{ const e = document.createElement('i'); e.className = 'vfxd-p vfxd-' + cls; e.style.left = x.toFixed(1) + '%'; e.style.top = y.toFixed(1) + '%'; if(c) e.style.setProperty('--c', c); h.appendChild(e);
    end = Math.max(end, ms + d); const done = ()=>{ e.remove(); if(!h.childElementCount) h.remove(); }; try{ const a = e.animate(kf, {duration:ms, delay:d, easing:'ease-out', fill:'both'}); a.onfinish = a.oncancel = done; }catch(err){ done(); } };
  const A = (kf, ms)=>{ end = Math.max(end, ms); if(art) try{ art.animate(kf, {duration:ms, easing:'ease-in-out'}); }catch(err){} };
  if(kind === 'sea') for(let i = 0; i < vfxcK(4); i++){ const w = R(-3, 3).toFixed(1);
    P('bub', R(34, 66), 84, [{transform:'translate(0, 0) scale(.5)', opacity:0}, {transform:`translate(${w}cqw, -18cqh) scale(1)`, opacity:.95, offset:.2}, {transform:`translate(${-w}cqw, -50cqh) scale(1.1)`, opacity:.85, offset:.7}, {transform:`translate(${w/2}cqw, -70cqh) scale(1.25)`, opacity:0}], R(1500, 2100), i*260); }
  else if(kind === 'bird'){
    A([{scale:'1 1', translate:'0 0'}, {scale:'1.04 1.03', translate:'0 -1px', offset:.18}, {scale:'.985 1.01', translate:'0 0', offset:.32}, {scale:'1.035 1.025', translate:'0 -1px', offset:.48}, {scale:'.995 1', translate:'0 0', offset:.7}, {scale:'1 1', translate:'0 0'}], 900);
    for(let i = 0; i < vfxcK(3); i++){ const s = i % 2 ? 1 : -1; P('down', 50 + s*R(16, 24), R(36, 54), [{transform:'translate(0, 0) rotate(0deg)', opacity:0}, {transform:`translate(${s*6}cqw, -4cqh) rotate(${s*40}deg)`, opacity:1, offset:.25}, {transform:`translate(${s*14}cqw, 12cqh) rotate(${-s*20}deg)`, opacity:0}], 1100, 160 + i*140); } }
  else if(kind === 'lizard'){
    A([{translate:'0 0', rotate:'0deg'}, {translate:'0 -1px', rotate:'-.5deg', offset:.1}, {translate:'0 0', rotate:'0deg', offset:.2}, {translate:'0 -1px', rotate:'.5deg', offset:.32}, {translate:'0 0', rotate:'0deg', offset:.44}, {translate:'0 0', rotate:'-1.4deg', offset:.6}, {translate:'0 0', rotate:'1deg', offset:.72}, {translate:'0 0', rotate:'0deg'}], 1100);
    for(let i = 0; i < vfxcK(4); i++) P('grain', R(70, 80), 76, [{transform:'translate(0, 0)', opacity:0}, {transform:`translate(${6 + i*3}cqw, ${-8 - i*2}cqh)`, opacity:1, offset:.35}, {transform:`translate(${12 + i*4}cqw, 4cqh)`, opacity:0}], 460, 640 + i*40, '#e8c98e'); }
  else if(kind === 'swamp'){
    P('lid', 0, 0, [{transform:'scaleY(0)', opacity:0}, {transform:'scaleY(1)', opacity:.8, offset:.3}, {transform:'scaleY(1)', opacity:.8, offset:.45}, {transform:'scaleY(0)', opacity:0}], 1000, 0);
    for(let i = 0; i < vfxcK(2); i++) P('ripple', 50, 76, [{transform:'translate(-50%, -50%) scale(.3)', opacity:0}, {transform:'translate(-50%, -50%) scale(.8)', opacity:.85, offset:.2}, {transform:'translate(-50%, -50%) scale(1.8)', opacity:0}], 1300, 700 + i*380); }
  setTimeout(()=> h.remove(), end*3 + 3000);
  return end;
}
function vfxdOre(ev){
  const m = matchState; if(!m) return 0; const st = m._vfxd || (m._vfxd = {next:new Map(), ore:new Map()}); let n = 0;
  document.querySelectorAll((trSideMine(ev.side) ? '#rowMine' : '#rowEnemy') + ' .board-card[data-uid]').forEach(c=>{ if(!((vfxcDef(c.getAttribute('data-defid')) || {}).effects || {}).heavyMetal) return;
    const u = c.getAttribute('data-uid'), k = Math.min(5, (st.ore.get(u) || 0) + 1); st.ore.set(u, k); n += vfxdGlints(c, k); });
  return n;
}
function av1CineSeen(){ try{ const a = JSON.parse(localStorage.getItem(AV1_CINE_SEEN_KEY) || '[]'); return new Set(Array.isArray(a) ? a : []); }catch(e){ return new Set(); } }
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
function forgeAnvilCopyUid(id){
  const a = myCardCopies[id] || []; let c = null;
  try{ c = forgeMode === 'refine' ? a[forgeRefineIdx(id)] : copyByUid(id, forgeUid(id)); }catch(e){ c = null; }
  return c ? c.uid : null;
}
function forgeReady(id){ const L = getCardLevel(id); if(PROMOTION_PAGE_LIVE && promotionTargets(id).length && L >= Math.max(1, Number((getCardDefs()[id]||{}).promoteAt)||3) && myCurrencies.gold >= PROMOTE_COST.gold && myCurrencies.dust >= PROMOTE_COST.dust) return true; if(L < 10 && L >= playerLevelCap(id)) return false;   return L < 10 ? canAffordLevelUp(L, id) : (limitBreakState(id).ok || (nextPrestigeTier(id) ? canAffordPrestige(id) : false)); }
function scaleTrailTabShown(){ try{ return scalesFound().length > 0 || (typeof adminModeEnabled !== 'undefined' && !!adminModeEnabled); }catch(e){ return false; } }
function skirmishDropRoll(node, mapId, rng){ const no = mapNumberOf(mapId), rr = skirmishDropRarityRoll(no, rng), id = skirmishDropPick(node, rr.rar, rng, no != null && typeof packTierOfMapNumber === 'function' ? packTierOfMapNumber(no) : null); return {id, base: rr.base, rar: rr.rar}; }
function raidCardRevealed(id, d){ return !!d && (adminModeEnabled || (!isCardHiddenForPlayer(d) && codexRevealedForPlayer(id, d))); }
function cobbleSay(key){ try{ playDialogue('forge_cobble_' + key, {force:true}); }catch(e){} }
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
function useRaidTicketItem(){
  if(raidTicketsHeld() < 1) return false;
  settleRaidPoints(); if(raidBonusTickets() > 0) addRaidBonusTickets(-1); else addRaidTicketItems(-1);
  myCurrencies.raidPoints = (Number(myCurrencies.raidPoints) || 0) + 1;
  if(myCurrencies.raidPoints >= RAID_POINTS_MAX) myCurrencies.raidPointsUpdatedAt = new Date().toISOString();
  saveCurrencies();
  return true;
}
function itemBlockReason(id, m){
  if(!m || !m.players) return 'used';
  if(kitSpent(m)) return TX('toast.kit-limit', {max: kitUsesMax(m)});
  if(!(itemCount(id) > 0)) return 'none';
  if(m.resolving) return TX('toast.wait-for-the-round-to-finish');
  const me = m.players[1], E = m.engine;
  if(id === 'draught' && me.hq.hp >= me.hq.maxHp) return TX('toast.your-castle-is-already-at-full');
  if(id === 'scoutmap' && (!me.deck || !me.deck.length)) return TX('toast.your-deck-is-empty');
  if(id === 'firepot' && !E.allBoardCards(m.players[2]).some(c=> c.hp > 0 && !c.cageOf)) return TX('toast.there-is-nothing-to-throw-it');
  if(id === 'honeycake' && !E.allBoardCards(me).some(c=> c.hp > 0 && c.hp < c.maxHp)) return TX('toast.none-of-your-units-is-hurt');
  if(id === 'whetstone' && !E.allBoardCards(me).some(c=> c.hp > 0 && !c.cageOf)) return TX('toast.you-have-no-units-on-the');
  if(id === 'caltrops' && !E.allBoardCards(m.players[2]).some(c=> c.hp > 0 && (c.wait||0) > 0)) return TX('toast.no-enemy-unit-is-still-waiting');
  return '';
}
function renderInventory(){
  const root = document.querySelector('.inv-bag'); if(!root) return;
  const invSeen = loadInvSeen(); let invSeenChanged = false;
  const shown = (items, sk)=>{ const r = invVisible(items.map(it=> Object.assign({}, it, {key: sk + ':' + it.key})), invSeen); if(r.changed) invSeenChanged = true; return r.list; };
  const defs = getCardDefs(), n = nestState(), st = materiaStore();
  const go = (key, label)=> `<button type="button" class="btn small primary" data-inv-go="${key}">${label}</button>`, line = t=> `<p>${escapeHtml(t)}</p>`;
  const belts = [];
  if(featureUnlockedSafe('fieldkit')){
    const ic = loadItems().counts, left = skirmishKitLeftToday();
    const use = line(TX('ui.uiswarm1-inv-use')) + line(TX('ui.eb-kit-src', {pct: Math.round(KIT_DROP_PER_ENERGY * 100), n: SKIRMISH_KIT_PER_DAY}) + ' ' + (left ? TX('ui.eb-kit-left', {n: left}) : TX('ui.eb-kit-done')));
    belts.push(['🎒 Field kit', shown(Object.entries(ITEM_DEFS).map(([id, d])=> ({key:id, icon:d.icon, count:ic[id]||0, of:ITEM_CAP, name:d.name, html: line(d.desc) + use})), 'kit')]);
  }
  const cap = shown([{key:'capsule', icon:'🔋', count:energyCapsules(), name:'Energy capsule', html: line(TX('results.eb-capsule-tip', {n: ENERGY_CAPSULE_AMOUNT}))}], 'en');
  const tk = shown([{key:'rename', icon:RENAME_TICKET.icon, count:renameTickets(), name:RENAME_TICKET.name, html: line(RENAME_TICKET.desc)},
    {key:'raid', icon:raidTicketItemIcon(), count:raidTicketItems(), name:raidTicketItemName(), html: line(TX('ui.raid-ticket-item-desc', {cap: RAID_POINTS_MAX})) + raidTicketUseBtnHTML('primary')},
    {key:'raidbonus', icon:raidBonusTicketIcon(), count:raidBonusTickets(), name:raidBonusTicketName(), html: line(TX('ui.tu2-bonus-ticket-desc')) + raidTicketUseBtnHTML('primary')}], 'tk');
  belts.push(['🎫 Tickets', cap.concat(tk)]);
  const mat = shown(['iron-shard','river-pearl','tempering-stone','ember-core','dragon-scale','abyssal-ink','strange-materia'].filter(id=> defs[id]).map(id=> ({key:id, icon:defs[id].icon, count:ownedCount(id), name:defs[id].name, html: go('smith', '⚒️ Blacksmith')})), 'mat');
  const cry = shown(MATERIA_KINDS.map(k=> ({key:k.id, icon:k.icon, count:st[k.id]||0, name:k.name + ' crystal', html: line('for Enchanting') + go('enchant', '💎 Enchant')})), 'cry');
  belts.push(['💠 Materia', mat.concat(cry)]);
  const nest = featureUnlockedSafe('nest') ? go('nest', '🪺 Nest') : line(eggNeedsNestNote());
  belts.push(['🪺 In the Nest', Object.keys(NEST_TYPES).map(t=> ({key:'egg:' + t, icon:NEST_TYPES[t].icon, count:n.eggs.filter(e=> e.kind !== 'nurture' && nestItemType(e)===t).length, name:NEST_TYPES[t].name, html: line('eggs & babies') + nest})).filter(it=> it.count)]);
  const items = belts.flatMap(b=> b[1]);
  const pouch = it=> `<button type="button" class="inv-slot ${it.count ? '' : 'is-empty'} ${it.isNew ? 'is-new' : ''}" data-inv="${it.key}" aria-pressed="false" title="${escapeAttr(it.name)}" aria-label="${escapeAttr(it.name + ': ' + it.count + (it.isNew ? ', new' : ''))}"><span class="inv-slot-ico" aria-hidden="true">${it.icon}</span><b class="inv-slot-n" aria-hidden="true">${it.count}</b>${it.isNew ? '<span class="inv-new" aria-hidden="true">New!</span>' : ''}</button>`;
  const coins = Object.keys(CURRENCY_META).filter(currencyShown  ).map(k=> `<span class="inv-cell" data-cur-kind="${k}" title="${escapeAttr(CURRENCY_META[k].label)}" aria-label="${escapeAttr(CURRENCY_META[k].label)}">${CURRENCY_META[k].glyph} <b class="inv-n">${myCurrencies[k]||0}</b></span>`).join('');
  root.innerHTML = `<div class="inv-win" aria-live="polite"></div>
    ${belts.filter(b=> b[1].length).map(b=> `<div class="inv-belt" role="group" aria-label="${escapeAttr(b[0])}">${b[1].map(pouch).join('')}</div>`).join('') || '<p class="inv-none">Nothing in the kit yet. Win a Conquest fight to find one.</p>'}
    <div class="inv-coins">${coins}</div>`;
  if(invSeenChanged) saveInvSeen(invSeen);
  const win = root.querySelector('.inv-win');
  const open = key=>{ const it = items.find(x=> x.key === key); invSel = it ? key : null;
    root.querySelectorAll('[data-inv]').forEach(b=> b.setAttribute('aria-pressed', String(b.dataset.inv === invSel)));
    win.innerHTML = it ? `<div class="inv-flap"><span class="inv-flap-ico" aria-hidden="true">${it.icon}</span><h3>${escapeHtml(it.name)}</h3><b>${it.count}${it.of ? ' / ' + it.of : ''}</b>${it.html}</div>` : '<span class="inv-kit-pack" aria-hidden="true"></span>';
    win.querySelectorAll('[data-inv-go]').forEach(b=> b.onclick = ()=>{ const g = b.dataset.invGo;
      if(g==='smith' || g==='enchant'){ forgeMode = g; codexSubTab = 'forge'; switchTab('codex'); } else switchTab(g); }); };
  root.querySelectorAll('[data-inv]').forEach(b=> b.onclick = ()=> open(b.dataset.inv));
  open(invSel);
}
function wildpathCost(n){ return n.capstone ? 25 : n.y >= 380 ? 5 : n.y >= 290 ? 10 : n.y >= 200 ? 15 : 20; }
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
function settleWeeklyBeer(){ try{ if(!featureUnlockedSafe('tavern')) return 0; const wk = weekKey(); if(localStorage.getItem(BEER_WEEK_KEY) === wk) return 0; localStorage.setItem(BEER_WEEK_KEY, wk); return grantBeer(1); }catch(e){ return 0; } }
function tavernRecruit(id){
  if(!tavernOffers().includes(id)) return 'gone'; if((myCurrencies.beer||0) < 1) return 'beer'; if(!tavernCanRecruit(id)) return 'cost';
  const c = tavernRecruitCost(id);
  myCurrencies.beer -= 1; myCurrencies.dust -= (c.dust||0); myCurrencies.gold -= (c.gold||0); saveCurrencies();
  Object.entries(c.mats||{}).forEach(([m, n])=> spendCopies(m, n));
  unlockCardForPlayer(id, 'tavern'); tavernMarkTaken(id);
  return 'ok';
}
function markDeckDirty(){ if(!deckDirty){ deckDirty = true; } refreshDeckSaveBar(); }
function deckSaveBarHTML(){ return `<div class="deck-savebar ${deckDirty?'is-dirty':''}" id="deckSaveBar" role="status"><span class="dsb-state">${deckDirty?'Unsaved changes':'All changes saved'}</span><button type="button" class="btn small ghost" id="deckDiscardBtn" ${deckDirty?'':'disabled'}>Discard</button><button type="button" class="btn small primary" id="deckSaveBtn" ${deckDirty?'':'disabled'}>💾 Save deck</button></div>`; }
function discardDeckDraft(){
  const id = activeDeckId;
  deckDraftOn = false; deckDirty = false;
  try{ switchActiveDeck(id); } finally { deckDraftOn = !!deckEditingId; }
}
function renderDeckSection(){ renderDeckSectionInner();
  try{ const root = document.getElementById('view-deck'); if(root && !deckEditingId && featureUnlockedSafe('tavern')){
    root.insertAdjacentHTML('beforeend', `<button type="button" class="camp-tavern-door" id="campTavernBtn">🍺 The Tavern <span aria-hidden="true">›</span></button>`);
    const b = root.querySelector('#campTavernBtn'); if(b) b.onclick = ()=> openTavern(); } }catch(e){} }
function renderDeckListTab(body){
  body.innerHTML = `<div class="dl-page">
      <div class="dl-head"><h2>${escapeHtml(TX('ui.deck2-my-decks'))}</h2><button type="button" class="btn small" id="importDeckCodeBtn">📥 Import Deck Code</button></div>
      <div class="dl-list" id="deckMenuGrid"></div>
    </div>`;
  const grid = document.getElementById('deckMenuGrid');
  grid.innerHTML = myDecks.slice().sort((a, b)=> (b.id === mainDeckId) - (a.id === mainDeckId)).map(dlTileHTML).join('')
    + neEmptySlotsHTML() + deckSlotPanelHTML('camp');
  wireDeckSlots(body, ()=> renderDeckSection());
  wireDeckRows(grid);
  grid.querySelectorAll('[data-ne-slot]').forEach(b=> b.addEventListener('click', e=>{ if(deckSlotDenied(e.currentTarget)) return; deckHeroView = false; const d = createNewDeck(); deckEditingId = d.id; deckShowList = false; renderDeckSection(); }));
  document.getElementById('importDeckCodeBtn').addEventListener('click', ()=> importDeckCodeFlow(document.getElementById('importDeckCodeBtn')));
}
function advancedPackOf(p){
  const n = p.cards||PACK_DEFAULT_CARDS, foil = Math.min(0.9, (+p.foilChance||0.02) * 10);
  const cc = p.collectorCost || {gold: Math.round((p.cost.gold||0) * 6), gems: Math.round((p.cost.gems||0) * 6)};
  return Object.assign({}, p, {id: p.id + '-adv', baseId: p.id, advanced:true, name: TX('ui.rw5-collector-pack', {name: p.name})  , cards: RES3_COLLECTOR_CARDS, mainCards: RES3_COLLECTOR_CARDS, mainFoilChance: foil,
    cost: {gold: cc.gold || 0, gems: cc.gems || 0}, newGuaranteed: p.newGuaranteed, comingSoon:false});
}
function renderShopShelves(grid, signedIn){
  const rows = shelfRows(), all = rows.flatMap(r=> r.items);
  const keyOf = it=> it.bread ? 'bread:1' : it.ticket ? 'ticket:1' : it.raidTicket ? 'raidticket:1'   : it.kit ? 'kit:' + it.kit.id : it.pack.id + ':' + it.qty;
  if(!shopSelected || !all.some(it=> keyOf(it)===shopSelected)){ const first = all.find(it=> it.pack && packOnSale(it.pack)) || all[0]; shopSelected = first ? keyOf(first) : null; }
  let propN = 0; const prop = ()=> `<span class="shelf-prop" aria-hidden="true">${SHELF_PROPS[(propN++ * 5 + rows.length) % SHELF_PROPS.length]}</span>`;
  const itemHTML = (it, i)=>{
    if(it.ticket) return shopTicketShelfHTML(i, shopSelected);
    if(it.raidTicket) return shopRaidTicketShelfHTML(i, shopSelected);
    if(it.kit){ const K = it.kit, sold = shopKitSold(K.day), full = shopKitFull(K.id), k = 'kit:' + K.id, tilt = ((i*37) % 7) - 3;
      return `<button type="button" class="shelf-item is-kit ${sold||full?'is-off':''} ${k===shopSelected?'is-selected':''}" data-shelfitem="${k}" aria-pressed="${k===shopSelected}" aria-label="${escapeAttr(K.def.name + (sold ? ', sold out' : ''))}"><span class="shelf-kit" aria-hidden="true"><span class="sk-ico">${K.def.icon}</span><span class="sk-today">Today</span></span><span class="shelf-tape" style="--tilt:${tilt}deg">${escapeHtml(K.def.name)}</span><span class="shelf-tag">${sold ? 'Sold out' : full ? 'Pack full' : shelfPriceHTML({gold:K.price, gems:0})}</span></button>`; }
    if(it.bread){ const sold = shopBreadSold(), k = 'bread:1', tilt = ((i*37) % 7) - 3;
      return `<button type="button" class="shelf-item is-bread ${sold?'is-off':''} ${k===shopSelected?'is-selected':''}" data-shelfitem="${k}" aria-pressed="${k===shopSelected}" aria-label="A loaf of bread"><span class="shelf-loaf" aria-hidden="true">🍞</span><span class="shelf-tape" style="--tilt:${tilt}deg">Bread</span><span class="shelf-tag">${sold ? 'Sold out' : shelfPriceHTML({gold:1, gems:0})}</span></button>`; }
    const st = shelfStatus(it.pack), k = keyOf(it), tilt = ((i*37) % 7) - 3;
    return `<button type="button" class="shelf-item ${it.qty>=50?'is-crate':it.qty>1?'is-bundle':''} ${st?'is-off':''} ${k===shopSelected?'is-selected':''}" data-shelfitem="${k}" aria-pressed="${k===shopSelected}" aria-label="${escapeAttr(it.pack.name + (it.qty>1 ? ' ×' + it.qty : '') + (st ? ' — ' + st.tape : ''))}">
      ${shelfGoodsHTML(it.pack, it.qty)}
      <span class="shelf-tape" style="--tilt:${tilt}deg">${it.pack.id === 'world1' && !st ? '⭐ ' : ''}${escapeHtml(it.qty>1 ? it.pack.name + ' ×' + it.qty : it.pack.name)}</span>
      <span class="shelf-tag">${st ? escapeHtml(st.tape) : shelfPriceHTML(shelfPrice(it.pack, it.qty))}</span>${it.qty === 1 && typeof ui29ShelfEditHTML === 'function' ? ui29ShelfEditHTML(it.pack) : ''  }
    </button>`;
  };
  const rowHTML = (r, ri)=>{
    if(r.kind==='stepped'){
      const half = Math.ceil(r.items.length/2), a = r.items.slice(0, half), b = r.items.slice(half);
      return `<div class="shelf-row is-stepped"><div class="shelf-step"><div class="shelf-items">${a.map((it, i)=> itemHTML(it, i + ri*10)).join('')}${prop()}</div><div class="shelf-plank"></div></div>
        <div class="shelf-step is-high"><div class="shelf-items">${prop()}${b.map((it, i)=> itemHTML(it, i + half + ri*10)).join('')}</div><div class="shelf-plank"></div></div></div>`;
    }
    const items = r.items.map((it, i)=> itemHTML(it, i + ri*10));
    const narrow = window.matchMedia && matchMedia('(max-width:560px)').matches;
    if(!narrow){ if(items.length < 5) items.splice(Math.min(1, items.length), 0, prop()); items.push(prop()); }
    return `<div class="shelf-row is-${r.kind}"><div class="shelf-items">${items.join('')}</div><div class="shelf-plank"></div></div>`;
  };
  grid.className = 'shop-pack-grid shelf-shop';
  grid.innerHTML = `<div class="shelf-wall" tabindex="-1">${rows.map(rowHTML).join('')}<div class="shelf-hover" role="tooltip" hidden></div></div>
    <div class="shop-stall"><span class="shop-keeper" aria-hidden="true">${pixelSpriteSVG('mouse')}</span><div class="shop-counter" id="shopCounter" aria-live="polite"></div></div>`; 
  const wall = grid.querySelector('.shelf-wall'), hover = grid.querySelector('.shelf-hover');
  const find = k=> all.find(it=> keyOf(it)===k);
  const breadHTML = ()=> `<b class="sd-name">Bread</b><span class="sd-line">A warm loaf from the baker next door. It does nothing at all.</span><span class="sd-price">${shelfPriceHTML({gold:1, gems:0})}</span>${shopBreadSold() ? '<span class="sd-why">Sold out. The baker only makes one.</span>' : ''}`;
  const showHover = btn=>{
    const it = find(btn.dataset.shelfitem); if(!it) return;
    hover.innerHTML = it.bread ? breadHTML() : it.ticket ? shopTicketDetailHTML() : it.raidTicket ? shopRaidTicketDetailHTML()   : it.kit ? kitHTML(it.kit) : shelfDetailHTML(it.pack, it.qty); hover.hidden = false;
    const wr = wall.getBoundingClientRect(), br = btn.getBoundingClientRect();
    const x = Math.max(8, Math.min(wr.width - hover.offsetWidth - 8, br.left - wr.left + br.width/2 - hover.offsetWidth/2));
    const above = br.top - wr.top + wall.scrollTop - hover.offsetHeight - 10;
    hover.style.left = x + 'px'; hover.style.top = (above < wall.scrollTop + 4 ? br.bottom - wr.top + wall.scrollTop + 8 : above) + 'px';
  };
  const hideHover = ()=>{ hover.hidden = true; };
  const kitHTML = K=> `<b class="sd-name">${K.def.icon} ${escapeHtml(K.def.name)}</b><span class="sd-line">🎒 Field kit item: ${escapeHtml(K.def.desc)} ${escapeHtml(TX('ui.kit-shop-rule', {max: KIT_USES_PER_FIGHT}))  }</span><span class="sd-line">You carry ${itemCount(K.id)} of ${ITEM_CAP}.</span><span class="sd-price">${shelfPriceHTML({gold:K.price, gems:0})}</span>${shopKitSold(K.day) ? '<span class="sd-why">Sold out. The cart only brings one a day, and not every day.</span>' : shopKitFull(K.id) ? `<span class="sd-why">Your pack already holds ${ITEM_CAP}, the most it carries.</span>` : '<span class="sd-why">In stock today only.</span>'}${K.adminOnly ? '<span class="sd-why">🚨 Admin preview: not on sale to players today.</span>' : ''}`;
  const renderCounter = ()=>{
    const el = grid.querySelector('#shopCounter'), it = find(shopSelected);
    if(!el || !it) return;
    if(it.ticket){ shopTicketCounter(el); return; }
    if(it.raidTicket){ shopRaidTicketCounter(el); return; }
    if(it.kit){ const K = it.kit, sold = shopKitSold(K.day), full = shopKitFull(K.id), afford = (myCurrencies.gold||0) >= K.price;
      el.innerHTML = `<div class="counter-goods"><span class="shelf-kit is-big" aria-hidden="true"><span class="sk-ico">${K.def.icon}</span></span></div><div class="counter-info">${kitHTML(K)}</div><div class="counter-act">${sold || full ? '' : `<button class="btn primary" id="shopBuyKit" ${afford?'':'aria-disabled="true"'}>${afford ? 'Buy' : `Need ${K.price - (myCurrencies.gold||0)} more 🍁`}</button>`}</div>`;
      const kb = el.querySelector('#shopBuyKit'); if(kb) kb.onclick = ()=>{
        if(shopKitSold(K.day) || shopKitFull(K.id) || (myCurrencies.gold||0) < K.price){ denyShake(kb); try{ SoundKit.deny && SoundKit.deny(); }catch(e){} return; }
        myCurrencies.gold -= K.price; saveCurrencies();
        const o = loadItems(); o.counts[K.id] = Math.min(ITEM_CAP, (o.counts[K.id]||0) + 1); saveItems(o);
        try{ localStorage.setItem(SHOP_KIT_KEY, String(K.day)); }catch(e){}
        try{ SoundKit.shelfPick(); SoundKit.gold && SoundKit.gold(); }catch(e){}
        showToast(TX('toast.packed-use-it-from-the-in', {icon: K.def.icon, name: K.def.name}), 'ok');
        renderShop(); };
      return; }
    if(it.bread){ const sold = shopBreadSold(), afford = (myCurrencies.gold||0) >= 1;
      el.innerHTML = `<div class="counter-goods"><span class="shelf-loaf is-big" aria-hidden="true">🍞</span></div><div class="counter-info">${breadHTML()}</div><div class="counter-act">${sold ? '' : `<button class="btn primary" id="shopBuyBread" ${afford?'':'disabled'}>${afford ? 'Buy' : 'Need 1 🍁'}</button>`}</div>`;
      const bb = el.querySelector('#shopBuyBread'); if(bb) bb.onclick = ()=>{ if(shopBreadSold() || (myCurrencies.gold||0) < 1){ denyShake(bb); return; } myCurrencies.gold -= 1; saveCurrencies(); try{ localStorage.setItem(SHOP_BREAD_KEY, '1'); }catch(e){} try{ SoundKit.shelfPick(); }catch(e){} showToast(TX('toast.you-bought-the-bread-it-smells'), 'ok'); renderShop(); };
      return; }
    const consolidated = it.qty === 1 && shelfRows().every(r=> r.items.every(x=> x.bread || x.qty === 1)) && shopPacksAll().filter(p=> packOnSale(p)).length >= 2 && shopBundlesOpen();
    const opts = consolidated ? packQtyOptions(it.pack) : [it.qty];
    if(!opts.includes(shopQty[it.pack.id])) shopQty[it.pack.id] = 1;
    const st = shelfStatus(it.pack), qty = consolidated ? shopQty[it.pack.id] : it.qty, afford = canAffordPacks(it.pack, qty);
    const short = ()=>{ const c = shelfPrice(it.pack, qty); const g = Math.max(0, c.gold-(myCurrencies.gold||0)), m = Math.max(0, c.gems-(myCurrencies.gems||0)); return 'Need ' + [g?`${g} more 🍁`:'', m?`${m} more 🍂`:''].filter(Boolean).join(' + '); };
    const label = `<span>${qty > 1 ? `Open ${qty} packs` : 'Open'}</span> <span class="btn-price">${shelfPriceHTML(shelfPrice(it.pack, qty))}</span>`;
    el.innerHTML = `<div class="counter-goods">${shelfGoodsHTML(it.pack, qty)}</div>
      <div class="counter-info">${shelfDetailHTML(it.pack, qty)}</div>
      <div class="counter-act">${!st && opts.length > 1 ? `<div class="pack-qty" role="group" aria-label="How many packs">${opts.map(q=> `<button type="button" class="pq-opt${q===qty?' is-on':''}" data-pq="${q}" aria-pressed="${q===qty}">×${q}</button>`).join('')}</div>` : ''}${st ? '' : `<button class="btn primary" data-buypack="${it.pack.id}" ${qty>1?`data-qty="${qty}"`:''} ${(signedIn && !afford)?'disabled':''}>${signedIn ? (afford ? label : short()) : '🔒 Sign in to open'}</button>`}</div>`;
    el.querySelectorAll('[data-pq]').forEach(b=> b.onclick = ()=>{ shopQty[it.pack.id] = +b.dataset.pq; try{ SoundKit.shelfPick && SoundKit.shelfPick(); }catch(e){} renderCounter(); });
    el.querySelectorAll('[data-buypack]').forEach(btn=> btn.addEventListener('click', ()=> requireSignIn('to buy packs', ()=> buyPack(btn.getAttribute('data-buypack'), btn, +(btn.dataset.qty||1)))));
  };
  grid.querySelectorAll('[data-shelfitem]').forEach(btn=>{
    btn.addEventListener('pointerenter', e=>{ if(e.pointerType !== 'touch') showHover(btn); });
    btn.addEventListener('pointerleave', hideHover);
    btn.addEventListener('focus', ()=> showHover(btn)); btn.addEventListener('blur', hideHover);
    btn.addEventListener('click', ()=>{
      shopSelected = btn.dataset.shelfitem;
      grid.querySelectorAll('[data-shelfitem]').forEach(b=>{ const on = b===btn; b.classList.toggle('is-selected', on); b.setAttribute('aria-pressed', on); });
      renderCounter(); try{ SoundKit.shelfPick(); }catch(e){}
      const c = grid.querySelector('#shopCounter'); if(c){ c.classList.remove('is-new'); void c.offsetWidth; c.classList.add('is-new');
        shopCounterIntoView(c); }
    });
  });
  wall.addEventListener('scroll', hideHover, {passive:true});
  renderCounter();
}
function marketStreetHTML(){
  const house = (x, w, h, wall, roof, o)=> `<div class="ms-house" style="left:${x}%; width:${w}px; height:${h}px; --wall:${wall}; --roof:${roof};">
      <i class="ms-roof"></i>${o.chimney ? '<i class="ms-chimney"><b></b><b></b></i>' : ''}
      ${(o.wins||[]).map(([l, t])=> `<i class="ms-win" style="left:${l}%; top:${t}%;"></i>`).join('')}
      <i class="ms-door${o.ajar ? ' is-ajar' : ''}" style="left:${o.door}%"><b></b></i>${o.sign ? `<i class="ms-sign" style="left:${o.door + 30}%"><span>${o.sign}</span></i>` : ''}</div>`;
  const lanterns = Array.from({length:14}, (_, k)=> `<i class="ms-lantern" style="left:${3 + k*7}%; --d:${(k*0.37 % 1.6).toFixed(2)}s; --h:${18 + (k*13 % 22)}px"></i>`).join('');
  return `<div class="ms-sky"></div><div class="ms-row">
      ${house(0, 150, 300, '#7a5a3c', '#4b3a5c', {door:30, wins:[[18, 22], [62, 22]], chimney:true, sign:'🧵'})}
      ${house(9, 120, 250, '#8c6a46', '#5a3b2a', {door:24, wins:[[58, 30]], ajar:true})}
      ${house(77, 140, 280, '#6e5236', '#37506a', {door:56, wins:[[16, 24], [16, 54]], chimney:true, sign:'🍄'})}
      ${house(88, 160, 320, '#856345', '#5c2f2f', {door:28, wins:[[60, 20], [60, 50]]})}
    </div>
    <div class="ms-stall is-l"><i class="ms-awn"></i><i class="ms-counter"><span>🍎</span><span>🧀</span><span>🫐</span></i><span class="ms-folk is-mouse">${pixelSpriteSVG('mouse')}</span></div>
    <div class="ms-stall is-r"><i class="ms-awn"></i><i class="ms-counter"><span>🕯️</span><span>🧶</span><span>🪶</span></i><span class="ms-folk is-hog">${pixelSpriteSVG('hedgehog')}</span></div>
    <span class="ms-folk is-door">${pixelSpriteSVG('hedgehog')}</span>
    <i class="ms-crate" style="left:2%"></i><i class="ms-barrel" style="left:7%"></i><i class="ms-crate is-small" style="right:3%"></i><i class="ms-barrel" style="right:8%"></i>
    <div class="ms-string">${lanterns}</div><div class="ms-cobbles"></div>`;
}
function saveNestState(n){ try{ localStorage.setItem(NEST_KEY, JSON.stringify(n)); }catch(e){} }
function nurseMasteryParts(id){
  const d = getCardDefs()[id]; if(!d) return null; const e = d.effects || {};
  const rarity = sbRarityRank(d.rarity || 'common');
  const level = d.hero ? Math.floor((Number(d.heroLevel)||1) / 10) : (typeof getCardLevel === 'function' ? getCardLevel(id) : 0);
  const leader = e.leader ? 1 : 0, nursing = e.nursing ? 5 : 0, base = rarity + level + leader + nursing, bonus = base >= 10 ? 3 : 0;
  return {rarity, level, leader, nursing, base, bonus, total: base + bonus};
}
function eggKindForNode(node){
  const defs = getCardDefs(), tally = {};
  Object.entries((node && node.deck) || {}).forEach(([id, k])=>{ const d = defs[id]; if(d) Object.keys(EGG_KINDS).forEach(t=>{ if(t!=='woodland' && NEST_TYPES[t] && NEST_TYPES[t].test(d)) tally[t] = (tally[t]||0) + k; }); });
  return Object.keys(tally).sort((a,b)=> tally[b]-tally[a])[0] || 'woodland';
}
function nestSpeciesCounts(){ try{ return JSON.parse(localStorage.getItem(NEST_SPECIES_KEY) || '{}') || {}; }catch(e){ return {}; } }
function rollBabyRescue(node){
  if(!node || !node.deck || node.kind==='tutorial' || Math.random() >= 0.06) return null;
  const defs = getCardDefs(), tally = {};
  Object.entries(node.deck).forEach(([id, k])=>{ const d = defs[id]; if(!d) return; Object.keys(NEST_TYPES).forEach(t=>{ if(t !== 'woodland' && NEST_TYPES[t].test(d)) tally[t] = (tally[t]||0) + k; }); });
  const type = Object.keys(tally).sort((a,b)=> tally[b] - tally[a])[0] || 'woodland';
  rescueBaby(type, node.key); return type;
}
function canAffordPacks(pack, qty){ const c = qty > 1 ? packSetCost(pack, qty) : {gold:(pack.cost.gold||0), gems:(pack.cost.gems||0)}; return (myCurrencies.gold||0) >= c.gold && (myCurrencies.gems||0) >= c.gems; }
function faction2TrackNext(){ let st = null; try{ st = loadFactionPool(); }catch(e){} const e = faction2TrackAhead(faction2Reached(st))[0]; return e ? {id: e.id, step: e.step, copies: faction2Copies(getCardDefs()[e.id])} : null; }
function grantOne(id, why){ const before = copiesOwned(id); unlockCardForPlayer(id, why); return copiesOwned(id) > before || (loadPitchHeld()||[]).some(h=> h.id === id); }
function itemRewardTokens(node){ return ((node && node.rewardTokens) || []).filter(t=> REWARD_TOKENS[t] && REWARD_TOKENS[t].item); }
function rewardPackInfo(ref){
  if(!ref) return null;
  if(ref.kind === 'faction'){
    const pick = loadFactionChoice() || 'both';
    const id = ref.id !== 'mine' ? ref.id : pick === 'hummingbirds' ? 'hummingbird' : pick === 'otters' ? 'otter' : null;
    const fp = id && FACTION_PACKS[id];
    if(fp) return {id:'fp-' + fp.id, name:fp.name, icon:fp.icon, tint:fp.tint, cards: FACTION_PACK_OWN + FACTION_PACK_GENERAL, kind:'faction'};
    return {id:'fp-both', name:'Faction Pack', icon:'🦦🌺', tint:'#7a4f7a', cards: FACTION_PACK_OWN + FACTION_PACK_GENERAL, kind:'faction'};
  }
  const p = getShopPacks().find(x=> x.id === ref.id); if(!p) return null;
  if(ref.kind === 'end') return {id:p.id, name: p.name  , icon:p.icon || '🎁', tint: PACK_TINT[p.id], cards: MAP_END_PACK_CARDS, kind:'free'};
  return {id:p.id, name: 'Free ' + p.name, icon:p.icon || '🎁', tint: PACK_TINT[p.id], cards:p.cards || PACK_DEFAULT_CARDS, kind:'free'};
}
async function ensureGuildSkillsForRaid(){
  if(!GuildM || !sbClient || !cloudUserId) return false;
  if(guildSkills.status === 'loading' || (guildSkills.status !== 'idle' && Date.now() - guildSkills.at < GUILD_SKILLS_STALE_MS)) return false;
  const before = guildBrambleHpPct();
  try{
    const { data, error } = await sbClient.from('guild_members').select('guild_id').eq('profile_id', cloudUserId).maybeSingle();
    if(error) return false;
    if(!data){ resetGuildSkills(); return guildBrambleHpPct() !== before; }
    await loadGuildSkills(data.guild_id);
  }catch(e){ return false; }
  return guildBrambleHpPct() !== before;
}
function guildShopPanelHTML(){
  const owner = ownsGuild(), full = shopTicketFull(), price = RENAME_TICKET_PRICE, afford = (myCurrencies.gold||0) >= price;
  return `<div class="panel rw5-guild-shop" id="guildShopPanel"><h2>🛒 ${escapeHtml(TX('ui.rw5-guild-shop'))}</h2><p class="panel-sub">${escapeHtml(TX(owner ? 'ui.rw5-guild-shop-sub' : 'ui.rw5-guild-shop-member'))}</p>
    <div class="rw5-gs-row"><span class="rw5-gs-ico" aria-hidden="true">${RENAME_TICKET.icon}</span><span class="rw5-gs-text"><b>${escapeHtml(RENAME_TICKET.name)}</b><small>${escapeHtml(TX('ui.rename-ticket-shop-line'))} ${escapeHtml(TX('ui.rename-ticket-you-carry', {n: renameTickets(), cap: RENAME_TICKET_CAP}))}</small></span>
      <span class="shelf-tag">${shelfPriceHTML({gold:price, gems:0})}</span>
      ${owner ? (full ? `<span class="sd-why">${escapeHtml(TX('ui.rename-ticket-full', {cap: RENAME_TICKET_CAP}))}</span>` : `<button type="button" class="btn primary small" id="guildShopBuyTicket" ${afford ? '' : 'aria-disabled="true"'}>${afford ? escapeHtml(TX('ui.rw5-buy')) : escapeHtml(TX('ui.rw5-need-leaves', {n: price - (myCurrencies.gold||0)}))}</button>`) : ''}</div></div>`;
}
function wireGuildShop(root){
  const b = root && root.querySelector('#guildShopBuyTicket'); if(!b) return;
  b.onclick = ()=>{
    if(!ownsGuild() || shopTicketFull() || (myCurrencies.gold||0) < RENAME_TICKET_PRICE){ denyShake(b); try{ SoundKit.deny && SoundKit.deny(); }catch(e){} return; }
    myCurrencies.gold -= RENAME_TICKET_PRICE; saveCurrencies(); addRenameTickets(1);
    try{ SoundKit.shelfPick(); SoundKit.gold && SoundKit.gold(); }catch(e){}
    showToast(TX('toast.rename-ticket-bought', {n: renameTickets()}), 'ok'); renderGuild(); };
}
function wireCollectionScoreBar(root){ const b = root.querySelector('[data-goachv]'); if(b) b.addEventListener('click', ()=> switchTab('achievements')); }
function res4TrailDaysLeft(now){ now = now || new Date(); const next = new Date(now.getFullYear(), now.getMonth() + 1, 1); return Math.max(1, Math.ceil((next - now) / 86400000)); }
function res4PackTierId(){ let reach = 0; try{ reach = playerMapReach(); }catch(e){} return mapEndPackId(Math.max(0, Math.min(reach, 999))); }
function res4TrailEarn(st, n, why, vars){
  if(!(n > 0)) return; const before = res4TrailTier(st.pts);
  st.pts += n; st.log = [{n, why, vars: vars || null, t: Date.now()}].concat(st.log || []).slice(0, 8); res4TrailSave(st);
  const after = res4TrailTier(st.pts);
  if(after > before) setTimeout(()=>{ try{ showToast('🚐 ' + TX('ui.res4-tr-reached', {n: after}), 'ok'); }catch(e){} }, 900);
  try{ res4TrailRefreshBadges(); }catch(e){}
}
function priceHTML(price, cur){ const c = CURRENCY_META[cur] || {}; return `<span class="mk-price" title="${escapeAttr(c.label||cur)}">${c.glyph||''} ${price}</span>`; }
function marketEscrowOf(row){ const e = row && row.escrow; return e && typeof e === 'object' && typeof e.u === 'string' && /^[\w-]{1,40}$/.test(e.u) ? e : null; }
function marketCopiesBack(rows){
  const ids = (rows || []).filter(l=> l && l.status === 'expired' && marketEscrowOf(l) && !marketBackSeen.has(l.id)).map(l=>{ marketBackSeen.add(l.id); return l.card_id; });
  if(ids.length) try{ sync2ReadBeforeSpend(Array.from(new Set(ids))); }catch(e){}
}
function marketMineHTML(){
  if(!isSignedIn()) return '<p class="fr-empty">Sign in to see your listings.</p>';
  if(Market.error || Market.mineError) return netErrorHTML(Market.error || TX('net.market-mine-failed'), 'marketMine', marketRetry);
  const mine = Market.mine||[];
  if(!mine.length) return '<p class="fr-empty">You haven’t listed anything yet.</p>';
  const label = {active:'For sale', sold:'Sold', cancelled:'Cancelled', expired: TX('ui.secrev3-expired')  };
  return mine.map(l=>{ const d = Registry.card(l.card_id) || {name:l.card_id, icon:'❔'};
    return `<div class="fr-row"><div class="fr-avatar">${cardIcoHTML(d)}</div><div class="fr-main"><div class="fr-name">${escapeHtml(d.name)}${l.foil?' ✨':''}</div><div class="fr-sub">${label[l.status]||l.status} · ${priceHTML(l.price, l.currency)}${l.status==='sold'?' · '+relTime(l.sold_at):''}</div></div>
      <div class="fr-actions">${l.status==='active'?`<button type="button" class="btn small" data-mk-cancel="${l.id}">Cancel</button>`:''}</div></div>`; }).join('');
}
async function setGameLanguage(code){
  if(!I18nM) return;
  const got = await I18nM.set(code);
  document.querySelectorAll('select.lang-select').forEach(s=> s.value = got);
  try{ if(!matchState) switchTab(currentTab); else I18nM.translateNow(); }catch(e){}
  if(got !== code) showToast(TX('toast.that-language-isn-t-available-yet'));
}
function placeSwap(kind, skin, swap, opts){
  const P = window.BramblewoodPlaces;
  if(placeCoverPending){ placeCoverPending.swap = swap; return; }
  placeCoverPending = {swap};
  const started = P && P.cover && P.cover(kind, skin, ()=>{ const sw = placeCoverPending.swap; placeCoverPending = null; sw(); try{ if(kind === 'shop') P.enter('shop', document.getElementById('view-shop'), {from: 'shop-switch', covered: true}); }catch(e){} }, opts);
  if(!started){ const sw = placeCoverPending.swap; placeCoverPending = null; sw(); }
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
function mapBlotsOut(map){ try{ return !!map && (isCaveMap(map) || subMapIsDark(map)); }catch(e){ return false; } }
function worldRaining(at){ const h = Math.floor((at || Date.now())/3600000); let x = Math.imul(h ^ 0x9e3779b9, 0x85ebca6b) >>> 0; x = (x ^ (x >>> 13)) >>> 0; x = Math.imul(x, 0xc2b2ae35) >>> 0; x = (x ^ (x >>> 16)) >>> 0; return (x % 100) < 10; }
function bubbleFollowTick(){
  const live = [];
  bubbleFollowers.forEach(f=>{ if(f.b.isConnected) live.push(f); else bubbleFollowers.delete(f); });
  live.forEach(bubbleFollowRead); live.forEach(bubbleFollowWrite);
  if(!bubbleFollowers.size){ bubbleFollowOn = false; if(hasGsap()) gsap.ticker.remove(bubbleFollowTick); return; }
  if(!hasGsap()) requestAnimationFrame(bubbleFollowTick);
}
async function rankCall(fn, args){
  try{ const {data, error} = await Promise.race([sbClient.rpc(fn, args), new Promise(r=> setTimeout(r, 15000, {error: {message: 'timeout'}}))]); if(!error) return data || {}; if(rpcMissing(error)) rankMissing = true; return {err: error}; }
  catch(e){ return {err: e}; }
}
function rankMoment(o){
  const a = o && o.a, b = o && o.b; if(!a || !a.lv) return; const step = x=> x.lv * 20 + (x.step || 0); if(b.lv && step(a) <= step(b)) return;
  const as = x=> ({tierIndex: Math.max(0, x.lv - 1), sub: x.step || 0, subs: 10, tier: x.lv ? rankText(x).replace(/ \d+$/, '') : '?', label: rankText(x)});
  dopaRankNote(as(b), as(a), a.lv > Math.max(o.best, b.lv));
}
function expWhoText(f){ return TX('ui.ex-who-' + (/^skill:/.test(f) ? f.slice(6) : f)); }