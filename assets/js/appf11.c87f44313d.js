
function parseChargeText(v){ const m = String(v||'').trim().match(/^(\d+)\s*[,:\-]?\s*(.*)$/); if(!m) return null; const toks = m[2].split(/[\s,]+/).filter(Boolean); if(!toks.length) return null;
  const ad = (typeof ACTION_DEFS !== 'undefined' ? ACTION_DEFS : []).find(a=> a.key.toLowerCase() === toks[0].toLowerCase() || String(a.label||'').toLowerCase() === toks[0].toLowerCase()); if(!ad) return null;
  const act = {do: ad.key}; toks.slice(1).forEach(t=>{ const lt = t.toLowerCase(); if(/^-?\d+$/.test(t)) act.amount = Number(t); else if(['self','ally','enemy','kin','any'].includes(lt)) act.who = lt;   else if(['adjacent','random','furthest','all'].includes(lt)) act.sub = lt; else if(['attack','health'].includes(lt)) act.amount = lt; });
  return {n: Math.max(1, Number(m[1])||1), do: act}; }
function i18nHtmlText(seg){
  try{
    const I = window.BramblewoodI18n; if(!seg || !I || !I.translate || I.current() === 'en' || !/\p{L}{2}/u.test(seg)) return seg;
    const raw = seg.replace(/&(amp|lt|gt|quot|#39|#x27|nbsp);/g, (m, e)=> ({amp:'&', lt:'<', gt:'>', quot:'"', '#39':"'", '#x27':"'", nbsp:'\u00a0'})[e]);
    const t = I.translate(raw);
    return t == null ? seg : t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }catch(e){ return seg; }
}
function eng27UnfortifyText(v){ const p = eng27UnfortifyParts(v); return [p.vulnerable ? TX('ui.eng27-fp-vulnerable', {n: p.vulnerable}) : '', p.health ? TX('ui.eng27-fp-minus-health', {n: p.health}) : ''].filter(Boolean).join(', '); }
function e22ResOf(e){ const r = e && typeof e.deliveryRes === 'string' ? e.deliveryRes.toLowerCase().replace(/s$/, '') : 'lumber'; return E22_RES.includes(r) ? r : 'lumber'; }
function proLateSideLevel(mapId){
  const m = CONQUEST_MAPS.find(x=> x.id === mapId); if(!m || !m.sub) return null; const own = mapNumberOf(mapId), open = mapUnlockNumberOf(mapId); if(!(open > own)) return null;
  const main = mainConquestMaps().find(x=> mapNumberOf(x.id) === open); if(!main) return null; const fights = roadCurveFights(main); if(!fights.length) return null;
  let t = 0; fights.forEach(n=>{ try{ t += roadEnemyLevelExact(n) || 0; }catch(e){} }); return Math.round(t / fights.length * 100) / 100; }
function liegeOfApp(e){ const g = e && e.liegeGrant; return g && typeof g === 'object' && Object.keys(g).length ? g : LIEGE_DEFAULT_APP; }
function eng25TribeOf(v){ return typeof v === 'string' && v.trim() ? v.trim() : 'Bee'; }
function roadNever(r){ return ROAD_NEVER.includes(ROAD_RARITY_STEPS[roadRarityStep(r)]); }
function editionCapReached(counts, id, defs){
  const d = defs[id]; if(!d) return false;
  if(d.effects && d.effects.dictator) return true;
  const root = editionRootId(d);
  const base = defs[root] || d;
  let together = 0;
  Object.keys(counts||{}).forEach(k=>{ if(defs[k] && editionRootId(defs[k])===root) together += counts[k]||0; });
  if(together >= maxCopiesForRarity(base.rarity)) return true;
  return (counts[id]||0) >= maxCopiesForRarity(d.rarity);
}
function speciesLine(def){
  const sp = (def && def.species) || []; if(!sp.length) return '';
  const ph = [...new Set(sp.map(speciesPhylum))];
  const aq = TAXO && sp.some(x=> TAXO.ancestors(x).has('aquatic')) ? ' · 🌊 Aquatic' : '';
  const shown = sp.map(x=> TAXO ? TAXO.name(x) : x);
  return `🧬 ${shown.join(' & ')}${ph.length && !(ph.length===1 && ph[0]===sp[0]) ? ' · ' + ph.join(' & ') : ''}${aq}`;
}
function swarmSkillText(v, n){ return Array.isArray(v) && v.length && String(v[0]).startsWith('skill:') ? TX('ui.swarm-skill', {n: n || 1, skill: v.map(swarmWhat).join(' / ')}) : ''; }
function syncLateSkillDefs(){ const have = new Set(SKILL_DEFS.map(s=> s.key));   PASSIVE_DEFS.forEach(p=>{ if(p && p.key && !have.has(p.key)){ have.add(p.key); SKILL_DEFS.push(passiveToSkillDef(p)); } }); }
function sknew1LogText(ev, nm){
  if(!ev || ev.type !== 'statusFx') return null;
  if(ev.kind === 'haste') return {cls:'', text:TX('ui.sknew1-log-haste', {att: nm(ev.attDefId), name: nm(ev.targetDefId), n: ev.amount||1})};
  if(ev.kind === 'temper' || ev.kind === 'sharpen') return {cls:'', text:TX('ui.sknew1-log-' + ev.kind, {att: nm(ev.attDefId), name: nm(ev.targetDefId), n: ev.total||ev.amount||1})};
  if(ev.kind === 'endurance') return {cls:'heal', text:TX('ui.sknew1-log-endurance', {name: nm(ev.targetDefId)})};
  if(ev.kind === 'hibernateWake') return {cls:'heal', text:TX('ui.sknew1-log-hib-wake', {name: nm(ev.targetDefId)})};
  return null; }
function skillNewKey(){ try{ const st = skillRevealState(); const f = (st.fresh || [])[0]; return f && !SKILL_NEW_SKIP.has(f.k) && !hiddenSkillSet().has(f.k) ? f.k : ''; }catch(e){ return ''; } }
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
function darkMissLine(liveCard){
  const m = typeof matchState !== 'undefined' ? matchState : null; if(!liveCard || !m || m.over || !m.engine || !m.engine.darkMissOf || !m.players) return '';
  const lc = currentCardByUidSafe(liveCard.uid) || liveCard; let pid = null;
  [1, 2].forEach(p=>{ const pl = m.players[p]; if(pl && pl.row && [...pl.row.left, ...pl.row.center, ...pl.row.right].some(c=> c && c.uid === lc.uid)) pid = p; });
  if(pid == null) return '';
  const x = m.engine.darkMissOf(lc, pid, m.players); if(!(x > 0)) return '';
  return x >= 1 ? TX('ui.dark-miss-all') : TX('ui.dark-miss-share', {share: x >= 0.5 ? '1/2' : '1/4'});
}
function effectiveCardDefsForHash(){
  const out = Object.assign({}, CARD_DEFS_BASELINE, liveCards);
  try{ if(typeof matchState!=='undefined' && matchState && matchState.engine && matchState.engine.derivedDefs) Object.assign(out, matchState.engine.derivedDefs); }catch(e){}
  Object.keys(liveDeletes).forEach(id=>{ delete out[id]; });
  return out;
}
function cheat2Put(st){ const ls = cheat2Ls(); try{ if(ls) ls.setItem(CHEAT2_KEY, JSON.stringify(st)); }catch(e){} }
async function checkGameVersion(force){
  if(typeof location === 'undefined' || !/^https?:/.test(location.protocol) || BUILD_ID.startsWith('__') || BW.packed  ) return null;
  if(_baselineHash === null && IntegrityM && IntegrityM.cardDataHashAsync){ try{ const h = await IntegrityM.cardDataHashAsync(CARD_DEFS_BASELINE); if(_baselineHash === null) _baselineHash = h; }catch(e){} }
  if(!cardDataIntact()){
    versionBanner('bad', 'This copy of the game’s card data is damaged. Reload to get a clean copy.', 'Reload', bwCleanReload);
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
  if(v.sw === false) bwSwOff();
  if(v.build !== BUILD_ID){
    try{ if(navigator.serviceWorker) navigator.serviceWorker.getRegistration().then(r=> r && r.update()).catch(()=>{}); }catch(e){}
    if(ui27UpdateSettled(v.build)) return 'stale-stamp';
    versionBanner('update', 'A new version of Bramblewood is out.', 'Update', ()=> ui27GoUpdate(v.build));
    return 'outdated';
  }
  if(v.cardHash && v.cardHash !== baselineCardHash()){
    versionBanner('bad', 'The card data for this version doesn’t check out. Reload, and tell us if this keeps happening.', 'Reload', bwCleanReload);
    try{ if(typeof cheat2Flag === 'function') cheat2Flag('card-hash', {where: 'version.json'}); }catch(e){}
    return 'corrupt';
  }
  return 'ok';
}
function ui27GoUpdate(serverBuild){
  const r = ui27UpdateRec(), tries = r && r.to === serverBuild ? (r.tries | 0) + 1 : 1;
  try{ sessionStorage.removeItem(VERSION_SEEN_KEY); sessionStorage.setItem(UI27_UPDATE_KEY, JSON.stringify({to: serverBuild, from: BUILD_ID, at: Date.now(), tries})); }catch(e){}
  const u = new URL(location.href); u.searchParams.set('v', serverBuild);
  let went = false; const go = ()=>{ if(went) return; went = true; try{ location.replace(u.toString()); }catch(e){ location.reload(); } };
  try{ fetch(location.pathname, {cache: 'reload', credentials: 'same-origin'}).then(go, go); setTimeout(go, 2500); }catch(e){ go(); }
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
function _cardDefsExpire(){
  let live = false; try{ live = !!(matchState && !matchState.over); }catch(e){}
  if(live && _cardDefsCache){ setTimeout(_cardDefsExpire, 1000); return; }
  _cardDefsCache = null; _cardDefsTick = false;
}
function ui23NoNumbers(a, b){ const A = String(a || '').split(/(\d+)/), B = String(b || '').split(/(\d+)/); if(A.length !== B.length) return String(a || '').replace(/\d+/g, 'N');
  return A.map((t, i)=> i % 2 && t !== B[i] ? 'N' : t).join(''); }
function cardSourceOf(d){
  if(d && d.source && d.source.kind) return d.source;
  if(TUTORIAL_REWARD_IDS.includes(d.id)) return {kind:'base', auto:true, tutorialReward:true};
  const rawLocked = !!((liveCards[d.id] || CARD_DEFS_BASELINE[d.id] || d).locked);
  if(d.rarity==='starter' || d.basic || d.id==='wandering-traveller' || !rawLocked) return {kind:'base', auto:true};
  return {kind:'unsorted', auto:true};
}
function easterEggSeen(id){ try{ return !!((myUnlockedCardIds && myUnlockedCardIds.has(id)) || (myCardCopies[id]||[]).length || seenCardIds().has(id)); }catch(e){ return false; } }
function rw3IsBaby(d){ if(!d || d.kind !== 'baby' || d.token || isEasterEgg(d) || rw3IsReward(d)) return false; const k = cardSourceOf(d).kind; return k === 'pack' || k === 'base' || k === 'unsorted'; }
function phylumOf(d){ const sp = (d && d.species) || []; const ph = [...new Set(sp.map(speciesPhylum))]; return ph.join(' & ') || ''; }
function codexSeparateAllowed(){ return adminModeEnabled || playerMapReach() >= 10; }
function mapBandOf(num){
  const band = (key, order, label, n, to)=> ({key, order, label, tip:TX('ui.cx-sec-maps-tip', {n, to})});
  if(num < 0) return {key:'band-base', order:[0,-1,0,''], label:TX('ui.cx-sec-base'), tip:TX('ui.codex-base-tip')};
  if(num <= 5) return band('band-0', [0,0,0,''], TX('ui.cx-sec-season-1'), 0, 5);
  if(num <= 10) return band('band-6', [1,6,0,''], TX('ui.cx-sec-season-2'), 6, 10);
  if(num <= 15) return band('band-11', [1,11,0,''], TX('ui.cx-sec-season-3'), 11, 15);
  if(num <= 20) return band('band-16', [1,16,0,''], TX('ui.cx-sec-season-4'), 16, 20);
  if(num <= 40) return band('band-21', [1,21,0,''], TX('ui.cx-sec-maps', {n: 21, to: 40}), 21, 40);
  const lo = 41 + Math.floor((num - 41)/10)*10;
  return band('band-' + lo, [1,lo,0,''], TX('ui.cx-sec-maps', {n: lo, to: lo + 9}), lo, lo + 9);
}
function menuMusicVolume(){ return musicLevel(CALM_MUSIC_KEY, 0.6); }
function ambienceKindForMatch(m){
  const mapId = (m && m.conquestNode && m.conquestNode.mapId) || 'm1';
  const k = (typeof BramblewoodShaders!=='undefined' && BramblewoodShaders.MAP_KIND) ? BramblewoodShaders.MAP_KIND[mapId] : 0;
  return k == null ? 0 : k;
}
function sk1LogText(ev, nm){
  if(ev && ev.type === 'feed') return {cls:'', text:TX('ui.eng23-log-feed', {name: nm(ev.eatenDefId), n: ev.repair||0, a: ev.attack||0, left: ev.left||0})};
  if(ev && ev.type === 'statusFx' && ev.kind === 'aimedBolt') return {cls:'', text: ev.castle ? TX('ui.eng23-log-bolt-bramble', {n: ev.amount||0}) : TX('ui.eng23-log-bolt', {name: nm(ev.targetDefId), n: ev.amount||0})};
  if(ev && ev.type === 'statusFx' && ev.kind === 'skitter') return {cls:'', text:TX('ui.eng23-log-skitter', {name: nm(ev.attDefId)})};
  if(ev && ev.type === 'statusFx' && ev.kind === 'grantFastForward') return {cls:'', text:TX('ui.eng23-log-ff', {name: nm(ev.targetDefId), n: ev.amount||1})};
  if(ev && ev.type === 'statusFx' && ev.kind === 'prepare') return {cls:'', text:TX('ui.eng1202-log-prepare', {att: nm(ev.attDefId), name: nm(ev.targetDefId), n: ev.amount||1})};
  if(ev && ev.type === 'statusFx' && ev.kind === 'miasma') return {cls:'poison', text:TX('ui.engsk1208-log-miasma', {att: nm(ev.attDefId), name: nm(ev.targetDefId), n: ev.amount||1})};
  if(!ev || ev.type !== 'statusFx') return null;
  const s = n=> n === 1 ? '' : 's';
  if(ev.kind === 'spellward' || ev.kind === 'spellshield') return {cls:'', text:TX('ui.log-spellward', {att: nm(ev.attDefId), name: nm(ev.targetDefId)})};
  if(ev.kind === 'expose') return {cls:'', text:TX('ui.log-expose-rounds', {att: nm(ev.attDefId), name: nm(ev.targetDefId), n: ev.amount||1, s: s(ev.amount||1)})};
  if(ev.kind === 'exploit') return {cls:'', text:TX('ui.log-exploit', {att: nm(ev.attDefId), name: nm(ev.targetDefId), n: ev.amount||1, s: s(ev.amount||1)})};
  if(ev.kind === 'exploitHit') return {cls:'', text:TX('ui.log-exploit-hit', {name: nm(ev.targetDefId), b: ev.bonus||1, n: ev.amount||0})};
  if(ev.kind === 'exploitFade') return {cls:'', text:TX('ui.log-exploit-fade', {name: nm(ev.targetDefId)})};
  if(ev.kind === 'rend') return {cls:'', text:TX('ui.log-brittle', {att: nm(ev.attDefId), name: nm(ev.targetDefId), n: ev.amount||1})};
  if(ev.kind === 'vulnHit') return {cls:'', text:TX('ui.log-vuln-hit', {name: nm(ev.targetDefId), n: ev.amount||0})};
  if(ev.kind === 'enfeeble') return {cls:'', text:TX('ui.log-enfeeble', {att: nm(ev.attDefId), name: nm(ev.targetDefId), n: ev.amount||1})};
  if(ev.kind === 'feebleHit') return {cls:'', text:TX('ui.log-feeble-hit', {name: nm(ev.targetDefId), n: ev.amount||0})};
  if(ev.kind === 'scared') return {cls:'', text:TX('ui.skin3-log-scared', {att: nm(ev.attDefId), name: nm(ev.targetDefId), n: ev.amount||1})};
  if(ev.kind === 'harden' || ev.kind === 'embolden') return {cls:'', text:TX('ui.focus2-log-' + ev.kind, {att: nm(ev.attDefId), name: nm(ev.targetDefId), n: ev.amount||1})};
  if(ev.kind === 'grant') return {cls:'gold', text:TX('ui.log-grant', {att: nm(ev.attDefId), name: nm(ev.targetDefId), skill: (ev.skills || []).map(k=> (PASSIVE_DEFS.find(p=> p.key === k) || {}).label || k).join(', ')})};
  if(ev.kind === 'poisonPulse') return {cls:'poison', text:TX('ui.log-poison-pulse', {att: nm(ev.attDefId), name: nm(ev.targetDefId)})};
  if(ev.kind === 'punish') return {cls:'', text:TX('ui.log-punish', {att: nm(ev.attDefId), name: nm(ev.targetDefId), dmg: ev.dmg||0})};
  if(ev.kind === 'sk1Aura'){ if(ev.atk > 0) return {cls:'', text:TX('ui.log-formation', {name: nm(ev.targetDefId), n: ev.atk})};
    if(ev.atk < 0) return {cls:'', text:TX('ui.log-isolation', {name: nm(ev.targetDefId), n: -ev.atk})}; return {cls:'', text:TX('ui.log-aura-off', {name: nm(ev.targetDefId)})}; }
  return null;
}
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
function toggleCodexStats(){ codexStatsOpen = !codexStatsOpen; refreshCodexStats(); }
function codexKindRowHTML(){
  const k = codexFilter.kind || '', lv = codexLevelMode();
  const chip = (key, icon, label)=> `<button type="button" class="chip ux-kind ${k === key ? 'on' : ''}" data-cxkind="${key}" aria-pressed="${k === key}">${icon} ${escapeHtml(label)} <b class="ux-kind-n" data-kn="${key || 'all'}"></b></button>`;
  return `<div class="ux-cx-kinds" id="cxKindRow"><div class="ux-kind-chips" role="group" aria-label="${escapeAttr(TX('ui.ux-kind-label'))}">${chip('', '🗂️', TX('ui.ux-kind-all'))}${CODEX_KINDS.map(x=> chip(x.key, x.icon, x.label())).join('')}</div>
    <span class="ux-cx-level" role="group" aria-label="${escapeAttr(TX('ui.ux-level-label'))}" title="${escapeAttr(TX('ui.ux-level-tip'))}"><button type="button" class="chip ux-lv ${lv === 'base' ? 'on' : ''}" data-cxlevel="base" aria-pressed="${lv === 'base'}" aria-label="${escapeAttr(TX('ui.ux-level-base'))}">🌱 <span class="ux-lv-t">${escapeHtml(TX('ui.ux-level-base'))}</span></button><button type="button" class="chip ux-lv ${lv === 'best' ? 'on' : ''}" data-cxlevel="best" aria-pressed="${lv === 'best'}" aria-label="${escapeAttr(TX('ui.ux-level-best'))}">⭐ <span class="ux-lv-t">${escapeHtml(TX('ui.ux-level-best'))}</span></button></span></div>`;
}
function codexWireGridClick(gridEl){
  if(gridEl._cxClick) return; gridEl._cxClick = true;
  gridEl.addEventListener('click', e=>{ if(Date.now() - codexSwipedAt < 400) return; const t = e.target && e.target.closest && e.target.closest('.card-tile'); if(t && gridEl.contains(t)) openCardDetail(t.getAttribute('data-defid'), {codex:true}); });
}
function albumTurn(dir){
  const S = codexAlbumState; if(!S || !S.gridEl.isConnected) return;
  if(dir === 'first' || dir === 'last'){ albumGo(dir === 'first' ? 0 : S.pages.length - 1); return; }
  dir = +dir; const next = codexPage + dir * S.L.pages; if(next < 0 || next >= S.pages.length) return;
  codexLeafTurn(S.gridEl, dir, ()=>{ codexPage = next; albumDraw(); codexKeepInView(S.gridEl); });
}
function bwArtFail(img){
  const f = img.nextElementSibling; img.style.display = 'none'; img.style.visibility = ''; if(f) f.style.display = 'flex';
  if(!img.isConnected) return; const n = +img.dataset.artTry || 0; img.dataset.artTry = n + 1; bwArtRetry.add(img);
  if(n < 3) setTimeout(bwArtRetryAll, 2000 * Math.pow(3, n));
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
function nmFitScale(name){ const w = nmWidthEm(name); return w <= NM_ROOM_EM ? 1 : Math.max(NM_MIN_SCALE, Math.round(NM_ROOM_EM / w * 100) / 100); }
function nmWaitEm(w){ w = w | 0; return w <= 0 ? 0 : w > 4 ? 2.1 : Math.round((.9 * w + .35) * 100) / 100; }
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
function eng28DeckLeaderLive(bopts){ try{ const lv = bopts && bopts.live; if(!lv || lv.uid == null) return false;
  const c = (typeof liveEngineCardByUid === 'function' && liveEngineCardByUid(lv.uid)) || lv; return boardIsLeader(c); }catch(e){ return false; } }
function escapeHtml(s){ return (s==null || s===false ? '' : String(s)).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function skillIntroMaps(keys){
  const defs = getCardDefs(), want = new Map(), out = {};
  keys.forEach(k=>{ const sd = SKILL_DEFS.find(x=> x.key === k) || PASSIVE_DEFS.find(x=> x.key === k); if(sd) want.set(k, sd); });
  for(const m of CONQUEST_MAPS){ if(m.reserved) continue;
    for(const n of m.nodes) for(const id of Object.keys(n.deck || {})){ const d = defs[id]; if(!d || !d.effects) continue;
      want.forEach((sd, k)=>{ if(out[k]) return; let v; try{ v = sd.get ? sd.get(d.effects) : d.effects[k]; }catch(e){} if(v !== undefined && v !== null && v !== false && v !== 0) out[k] = m; }); }
    if(Object.keys(out).length === want.size) break; }
  return out;
}
function bookKindOf(e){
  if(e.ch !== 'sk' || e.hint) return null;
  try{ const groups = ['damage', 'heal', 'status', 'defense', 'summon', 'movement', 'cards', 'resources', 'daynight', 'tide'].map(skillAggregateOf).filter(Boolean), keys = skillFamilyKeys(e.key);
    const named = groups.find(a=> a.re.test(e.name)); if(named) return named;
    const M = skillAggregateMembers(); return groups.find(a=> keys.some(k=> M[a.id].skills.has(k))) || null; }catch(_){ return null; }
}
function renderSkillBook(body){
  body.innerHTML = `<div class="bk${adminModeEnabled ? ' is-admin' : ''}${adminModeEnabled && skillMapsShown ? ' has-skm' : ''}" id="bkWrap">
    <div class="bk-bar">
      <div class="sk-filter bk-filter"><input data-text-filter type="search" id="skFilterInput" placeholder="${escapeAttr(TX('ui.book-filter'))}" aria-label="${escapeAttr(TX('ui.book-filter'))}" autocomplete="off" value="${escapeAttr(skillCodexQuery)}"><small id="skFilterCount" aria-live="polite"></small></div>
      <div class="bk-pager" id="bkPager"></div><div class="bk-az" id="bkAz"></div></div>${adminModeEnabled ? `<button type="button" class="btn small bk-maps-toggle${skillMapsShown ? ' is-on' : ''}" id="bkMapsBtn" aria-pressed="${skillMapsShown}" title="${escapeAttr(TX('ui.ui52-skill-maps-tip'))}" aria-label="${escapeAttr(TX('ui.ui52-skill-maps-tip'))}">🗺️</button>` : ''}
    ${adminModeEnabled ? `<div class="bk-skm-row"${skillMapsShown ? '' : ' hidden'}><button type="button" class="btn small" id="bkSkMapBtn" title="${escapeAttr(TX('ui.skmap1-btn'))}" aria-label="${escapeAttr(TX('ui.skmap1-btn'))}">📋</button></div>` : ''}<div class="bk-book" id="bkBook"></div></div>`; 
  const all = skillBookEntries();
  codexBookState = {all, entries:null, pages:null, items:null, L:null};
  { const mb = body.querySelector('#bkMapsBtn'); if(mb) mb.addEventListener('click', ()=>{ skillMapsShown = !skillMapsShown; mb.classList.toggle('is-on', skillMapsShown); mb.setAttribute('aria-pressed', skillMapsShown); const sr = body.querySelector('.bk-skm-row'); if(sr) sr.hidden = !skillMapsShown; document.getElementById('bkWrap').classList.toggle('has-skm', skillMapsShown); bookBuild(true); }); }
  { const sb = body.querySelector('#bkSkMapBtn'); if(sb) sb.addEventListener('click', openSkillsByMap); }
  const inp = body.querySelector('#skFilterInput'); let t = null;
  inp.addEventListener('input', ()=>{ clearTimeout(t); t = setTimeout(()=>{ skillCodexQuery = inp.value; uiStickySave('skills', {q: inp.value}); skillBookPage = 0; bookBuild(); }, 120); });
  codexWireSwipe(document.getElementById('bkBook'));
  bookBuild(true);
}
function mcxScrollHTML(m, S, open){
  const num = mapNumberOf(m.id), f = mcxFights(m, S.pr);
  return `<article class="mx-scroll map-theme-${escapeAttr(m.id)}${open ? ' is-open' : ''}" data-mxs="m:${escapeAttr(m.id)}"><button type="button" class="mx-roll" aria-expanded="${!!open}">
    <span class="mx-thumb" aria-hidden="true">${m.icon}</span><span class="mx-t"><b>${escapeHtml(m.name)}</b><small>${escapeHtml(m.sub ? TX('ui.ui54-side') : TX('ui.pg-map-n', {n: num ?? '?'}))} · ${escapeHtml(TX('ui.ui54-cleared', {n: f.done, total: f.n}))}</small></span><i class="mx-rod" aria-hidden="true"></i></button>
    <div class="mx-fold"><div class="mx-in">${open ? mcxMapBody(m, S) : ''}</div></div></article>`;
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
function deletedTileHTML(t){
  const d = t.deletedSnapshot;
  const when = t.deletedAt ? new Date(t.deletedAt).toLocaleString() : '';
  return `<div class="card-tile" style="cursor:default;">
    <div class="ico">${d.icon||'❔'}</div>
    ${nmHTML(d.name||t.id)}
    <div class="stats"><span class="atk${(Number(d.attack)||0) <= 0 ? ' is-atk-zero' : ''}"><i class="sg">⚔</i>${d.attack||0}</span><span class="hp"><i class="sg">❤</i>${d.health||1}</span></div>
    <div style="font-size:10px; color:var(--ink-muted); text-align:center; margin-top:4px;">${when}</div>
    <button class="btn small primary" style="width:100%; margin-top:6px;" data-restore="${t.id}">♻ Restore</button>
  </div>`;
}
function noteSpawnOrigins(events){
  try{ (events || []).forEach(ev=>{
    if(!ev) return;
    const uids = ev.type === 'play' ? ((ev.leader || ev.reserve || ev.uid == null) ? [] : [ev.uid]) : ev.type === 'spawn' && ev.cause !== 'shieldCall' ? (ev.placements ? ev.placements.map(p=> p.uid) : (ev.uids || [])) : [];
    const fresh = uids.filter(u=> u != null && !pendingEntranceOrigins.has(String(u)));
    if(!fresh.length) return;
    const o = spawnerOrigin(ev); if(o) fresh.forEach(u=> pendingEntranceOrigins.set(String(u), Object.assign({}, o, {rotate: Math.random()*16 - 8})));
  }); }catch(e){}
}
function card2MaxLevel(id){
  const b = copyBaseDef(id); if(!b) return 0;
  if(adminModeEnabled) return cardMaxLevel(b) === 10 ? LIMIT_BREAK_LEVEL : cardMaxLevel(b);
  if(b.token) return cardBaseLevel(b);
  return (myCardCopies[id] || []).filter(Boolean).reduce((m, c)=> Math.max(m, copyLevel(id, c)), getCardLevel(id));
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
function ceBindMapChips(box){ if(box && !box._ceBound){ box._ceBound = 1; box.addEventListener('click', e=>{ const b = e.target.closest('[data-ui52-map]'); if(b) pk1OpenMapCards(b.dataset.ui52Map); }); } }
function inferMechanicLine(c){
  if(c.mechanicLine) return c.mechanicLine;
  if(c.graceCost || c.prayerReq) return 'grace';
  if(c.exileCost) return 'exile';
  if(c.devilryCost) return 'devilry';
  return 'none';
}
function activePlayerId(m){ return (m && (m.mode==='pc' || m.mode==='liveRanked')) ? (m.active||1) : 1; }
function ui12WhenCloudSettles(fn){ if(!ui12CloudLoading()){ fn(); return; } const t0 = Date.now(); const iv = setInterval(()=>{ if(!ui12CloudLoading() || Date.now() - t0 > 30000){ clearInterval(iv); try{ fn(); }catch(e){ console.error(e); } } }, 150); }
function setCloudPill(ok, label){ refreshAccountUI(); }
function showNameLenMsg(input, msgEl, onSubmit){
  if(!input || !msgEl) return;
  const v = String(input.value || '').trim(), ok = nameLongEnough(v);
  if(ok || (!onSubmit && msgEl.hidden)){ msgEl.hidden = true; input.removeAttribute('aria-invalid'); input.classList.remove('name-too-short'); return; }
  msgEl.textContent = v ? `Names need at least ${NAME_MIN_LEN} characters (${Array.from(v).length} so far).` : `Pick a name of at least ${NAME_MIN_LEN} characters.`;
  msgEl.hidden = false; input.setAttribute('aria-invalid', 'true'); input.classList.add('name-too-short');
  if(onSubmit && !(input._bwShookAt && Date.now() - input._bwShookAt < 200)){ input._bwShookAt = Date.now(); input.classList.remove('name-shake'); void input.offsetWidth; input.classList.add('name-shake'); try{ SoundKit.deny && SoundKit.deny(); }catch(e){} }
}
function resetCloudIdentity(){
  cloudUserId = null; cloudIsAnonymous = true; cloudUserEmail = null; cloudUserLabel = null; cloudUserAvatar = null;
  cloudSessionUser = null;
  if(typeof socialTeardown==='function') socialTeardown();
  cloudCardAdmin = false; try{ syncAdminModeToAccount(); }catch(e){}
  try{ cloudPremium = false; }catch(e){}
  if(typeof matchHistoryList!=='undefined') matchHistoryList = null;
  setCloudPill(true, 'Playing as guest — progress saved on this device');
}
async function walletSettle(cur, uid, load){
  if(!walletMine(cur, uid, load) && walletRec(uid)){ const { data, error } = await walletAsk(uid); if(error || !data || uid !== cloudUserId) return null; cur = data; }
  if(walletMine(cur, uid, load)){ walletKnow(cur, uid); return true; }
  walletTake(cur, uid); return false;
}
function walletTake(cur, uid){
  myCurrencies = {gold:Number(cur.gold)||0, gems:Number(cur.gems)||0, dust:Number(cur.dust)||0, metal:Number(cur.metal)||0,
    raidPoints: cur.raid_points!=null ? Number(cur.raid_points) : 3, raidPointsUpdatedAt: cur.raid_points_updated_at || null,
    kroon: Number((myCurrencies && myCurrencies.kroon) || 0), laurels: Number((myCurrencies && myCurrencies.laurels) || 0),
    kibble: Number((myCurrencies && myCurrencies.kibble) || 0), food: Number((myCurrencies && myCurrencies.food) || 0), beer: Number((myCurrencies && myCurrencies.beer) || 0),
    raidShards: cur.raid_shards && typeof cur.raid_shards === 'object' && (Object.keys(cur.raid_shards).length || walletRec(uid)) ? raidShardsClean(cur.raid_shards) : raidShardsClean(myCurrencies && myCurrencies.raidShards),
    blossoms: cur.blossoms != null ? Math.max(0, Number(cur.blossoms)||0) : Math.max(0, Number((myCurrencies && myCurrencies.blossoms) || 0))};
  walletSeenAt = Date.now(); walletPut({uid, at: cur.updated_at, b: walletRow(cur), s: [], t: null}); saveCurrencies(true);
}
function walletGranted(kind, n){ const v = walletAny(); if(v && kind in WALLET_CAP){ v.g = v.g || {}; v.g[kind] = (Number(v.g[kind]) || 0) + n; walletPut(v); } }
function net1Serial(key, job){
  const s = NET1_SERIAL[key] || (NET1_SERIAL[key] = {flight: null, queued: null});
  if(s.queued) return s.queued;
  const p = (s.flight || Promise.resolve()).then(()=>{ s.queued = null; return job(); });
  s.queued = p;
  const tail = p.then(()=>{}, ()=>{}).then(()=>{ if(s.flight === tail) s.flight = null; });
  s.flight = tail;
  return p;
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
function closeAuthGateModal(){
  const overlay = document.getElementById('authGateOverlay');
  if(!overlay) return;
  overlay.hidden = true;
  overlay.innerHTML = '';
  authGatePendingAction = null;
}
function rankForRating(rating){
  const r = Number(rating); const zz = isFinite(r) ? (r - RANK_MEAN) / RANK_SD : 0;
  let tierIdx = RANK_Z_EDGES.findIndex(e=> zz < e);
  if(tierIdx === -1) tierIdx = RANK_Z_EDGES.length;
  const bandWidth = 0.75;
  const lo = tierIdx===0 ? RANK_Z_EDGES[0]-bandWidth : RANK_Z_EDGES[tierIdx-1];
  const hi = tierIdx===RANK_Z_EDGES.length ? RANK_Z_EDGES[RANK_Z_EDGES.length-1]+bandWidth : RANK_Z_EDGES[tierIdx];
  const frac = Math.min(0.999, Math.max(0, (zz-lo)/(hi-lo)));
  const sub = Math.min(5, Math.floor(frac*5)+1);
  const tier = RANK_TIERS[tierIdx];
  return {tier, tierIndex:tierIdx, sub, label:`${tier} ${sub}`};
}
function blossomsOpen(){ try{ return res3ForgeTabOpen('castles'); }catch(e){ return true; } }
function staminaCost(where){ const P = STAMINA_PLACES[where], k = placeStamina(where); return P && P.costs[k] ? P.costs[k] : null; }
function energyUpgradesBought(){ try{ return Math.max(0, Math.min(ENERGY_UPGRADE_MAX, parseInt(localStorage.getItem(ENERGY_UPGRADES_KEY)||'0', 10) || 0)); }catch(e){ return 0; } }
function spendEnergy(cost){
  if(ui17InfiniteEnergy()){ try{ refreshEnergyHud(); }catch(e){} return true; }
  const s = settleEnergy();
  if(s.current < cost) return false;
  s.current -= cost;
  saveEnergyState(s);
  refreshEnergyHud();
  try{ fxHook('energySpend', cost); }catch(e){}
  return true;
}
function playAgainEnergyAttrs(m){
  if(!m || m.mode !== 'conquest' || !m.conquestNode || m.proFight || (m.refDeck && refPlayActive())) return '';
  const f = findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId); if(!f) return '';
  const c = fightEnergyCost(f.map, f.node), short = currentEnergy() < c;
  if(!m.adminTest && isDailyDungeonMap(f.map) && dungeonTicketsLeft() <= 0) return `data-energy-cost="${c}" data-no-keys="1" aria-disabled="true" title="${escapeAttr(dungeonNoKeysText())}"`;
  return `data-energy-cost="${c}" ${short ? 'aria-disabled="true"' : ''} title="${escapeAttr(short ? `Needs ${c}⚡; you have ${currentEnergy()}⚡.` : `Fight ${f.node.name} again · ${c}⚡`)}"`;
}
function storeRaidTicketBox(b){
  const changed = b.n !== myCurrencies.raidPoints || (b.n < RAID_POINTS_MAX && new Date(b.at).toISOString() !== myCurrencies.raidPointsUpdatedAt);
  myCurrencies.raidPoints = b.n; myCurrencies.raidPointsUpdatedAt = new Date(b.at).toISOString();
  try{ localStorage.setItem(RAID_TICKET_CYCLE_KEY, String(b.cycle)); }catch(e){}
  if(changed) saveCurrencies();
}
function cardMaxLevel(d){ if(!d) return 10; if(d.id === 'hero') return 100; if(d.isCastle || (d.archetypes||[]).includes('Castle')) return 20; return RARITY_MAX_LEVEL[d.rarity||'common'] || 10; }
function saveCardPrestige(){ try{ invalidateCardDefs(); }catch(e){} try{ localStorage.setItem('bramblewood_arena_prestige', JSON.stringify(myCardPrestige)); }catch(e){} }
function rarityLessonPick(){
  const defs = getCardDefs(); let n = 0, best = null, bestI = -1;
  const floor = RARITY_TIER_BANDS.indexOf('veryrare');
  myUnlockedCardIds.forEach(id=>{ const d = defs[id]; if(!d || d.token || d.test || d.hero || d.cardType === 'materia') return; n++;
    const i = RARITY_TIER_BANDS.indexOf(d.rarity || 'common'); if(i >= floor && i > bestI){ best = d; bestI = i; } });
  return n > RARITY_LESSON_MIN_CARDS && best ? best : null;
}
function isBaseSourceCard(id){ const d = copyBaseDef(id); try{ return !!d && cardSourceOf(d).kind === 'base'; }catch(e){ return false; } }
function grandfatherBaseCopies(){
  try{ if(localStorage.getItem(PG_BASE_COPIES_KEY)) return; }catch(e){ return; }
  try{ if(typeof loadTutorialDone === 'function' && loadTutorialDone()){
      const need = {}; [].concat(myDecks || [], [{counts: myDeckCounts}]).forEach(d=> Object.entries((d && d.counts) || {}).forEach(([id, n])=>{ need[id] = Math.max(need[id] || 0, n | 0); }));
      Object.keys(need).forEach(id=>{ if(id !== HERO_ID && isBaseSourceCard(id) && (myCardCopies[id] || []).length < need[id]) materializeCopies(id, need[id]); }); }
    localStorage.setItem(PG_BASE_COPIES_KEY, '1'); }catch(e){}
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
  try{ invalidateCardDefs(true); }catch(e){}
  return out;
}
function isQuestOrBaseCard(d){ if(!d) return false; const r = d.rarity || ''; return r === 'starter' || r === 'quest' || r === 'questunique' || d.basic || cardSourceOf(d).kind === 'base' || (d.source && (d.source.kind==='quest' || d.source.kind==='map')); }
function duplicateValue(defId){ const full = forgeSpentOn(defId, 10), n = DUPLICATE_DIVISOR[cardRarityTier(forgeBaseDef(defId))] || 18.75; return {dust: Math.round(full.dust / n), gold: Math.round(full.gold / n)}; }
function spareCopyIndex(id, uid){ if(!copyModelOn()) return -1; copyModelSync(id); const s = copySpareIdx(id, uid ? copyIndexByUid(id, uid) : -1); return s.length ? s[0] : -1; }
function spendForgeCredit(defId, used, uid){
  const c = forgeCreditOf(defId); myForgeCredit[defId] = {dust: Math.max(0, c.dust - (used.dust||0)), gold: Math.max(0, c.gold - (used.gold||0))}; if(!myForgeCredit[defId].dust && !myForgeCredit[defId].gold) delete myForgeCredit[defId]; saveForgeCredit(); }
function deckMiniChartsHTML(counts){
  const defs = getCardDefs(), XS = ['0','1','2','3','4+'], bin = v=> Math.min(4, Math.max(0, v|0));
  const cost = [0,0,0,0,0], wait = [0,0,0,0,0], atkSum = [0,0,0,0,0];
  Object.entries(counts||{}).forEach(([id, n])=>{ const d = defs[id]; if(!d || !(n>0)) return; cost[bin(d.cost||0)] += n; wait[bin(d.wait||0)] += n; atkSum[bin(d.wait||0)] += (d.attack||0)*n; });
  const avgAtk = atkSum.map((a, i)=> wait[i] ? a / wait[i] : 0);
  const W = 170, H = 74, P = {l:16, r:6, t:8, b:16}, iw = W - P.l - P.r, ih = H - P.t - P.b;
  const x = i=> P.l + (i + 0.5) * iw / XS.length, y = (v, max)=> P.t + ih - (max ? v / max : 0) * ih;
  const axis = XS.map((t, i)=> `<text x="${x(i)}" y="${H-4}" text-anchor="middle">${t}</text>`).join('') + `<line x1="${P.l}" x2="${W-P.r}" y1="${P.t+ih}" y2="${P.t+ih}" class="ax"/>`;
  const m1 = Math.max(1, ...cost, ...wait);
  const line = (vals, cls)=> `<polyline class="${cls}" points="${vals.map((v, i)=> `${x(i).toFixed(1)},${y(v, m1).toFixed(1)}`).join(' ')}"/>` + vals.map((v, i)=> `<circle class="${cls}" cx="${x(i).toFixed(1)}" cy="${y(v, m1).toFixed(1)}" r="2.6"><title>${v} card${v===1?'':'s'}</title></circle>`).join('');
  const m2 = Math.max(1, ...avgAtk), bw = iw / XS.length * 0.56;
  const bars = avgAtk.map((v, i)=> `<rect class="atk" x="${(x(i) - bw/2).toFixed(1)}" y="${y(v, m2).toFixed(1)}" width="${bw.toFixed(1)}" height="${(P.t + ih - y(v, m2)).toFixed(1)}" rx="2"><title>Wait ${XS[i]}: ${wait[i]} card${wait[i]===1?'':'s'}, avg attack ${v.toFixed(1)}</title></rect>`).join('');
  return `<figure class="dt-chart"><figcaption><i class="sw cost"></i>Cost <i class="sw wait"></i>Wait <small>cards per value</small></figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Cards by cost and by wait">${axis}${line(cost, 'cost')}${line(wait, 'wait')}</svg></figure>
    <figure class="dt-chart"><figcaption><i class="sw atk"></i>Attack by Wait <small>average</small></figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Average attack at each wait">${axis}${bars}</svg></figure>`;
}
function deckHeroBannerHTML(){
  const defs = getCardDefs();
  const castle = CHARACTER_DEFS[myCharacterId] || Object.values(CHARACTER_DEFS)[0];
  const leader = myLeaderId && defs[myLeaderId];
  const active = (myDecks||[]).find(d=> d.id===activeDeckId) || {};
  const d = {counts: myDeckCounts||{}, characterId: myCharacterId, leaderId: myLeaderId};
  const sig = deckSignature(d), total = deckTotal(d.counts), lvl = mainDeckLevel(d.counts, myLeaderId);
  const castleTile = matchCastleTileHTML(castle, castle ? castle.health : 30, castle ? castle.health : 30, 'preview', '');
  const leaderTile = leader ? cardTileHTML(leader, {inPlay:true, size:'full'  }) : `<span class="dt-empty-leader">👑<small>Tap to choose</small></span>`;
  const hero = (d.counts[HERO_ID] > 0 && typeof myHero !== 'undefined' && myHero) ? myHero : null;
  const info = `${total}/${DECK_SIZE} cards · Battle rating ${lvl} · ${castle ? escapeAttr(castle.name) : 'Bramble'} ${castle ? castle.health : 30} HP${leader ? ' · Leader ' + escapeAttr(leader.name) : ''}`;
  return `<div class="deck-top${deckStatsOn ? ' is-stats' : ''}" id="deckHeroBanner">
    <div class="dt-smear" aria-hidden="true"><div class="l">${castleTile}</div>${leader ? `<div class="r">${cardTileHTML(leader, {inPlay:true})}</div>` : ''}</div>
    <div class="dt-pair">
      <button type="button" class="dt-slot" data-loadout="castle" title="${escapeAttr((castle ? castle.name : 'Bramble') + ' · ' + (castle ? castle.health : 30) + ' HP — choose your bramble')}"><span class="dt-tile">${castleTile}</span><span class="dt-cap"><b>${escapeHtml(castle ? castle.name : '—')}</b></span><span class="dt-change">Change</span></button>
      <button type="button" class="dt-slot" data-loadout="leader" title="${escapeAttr(leader ? leader.name + ' — choose your leader' : 'Choose your leader')}"><span class="dt-tile">${leaderTile}</span><span class="dt-cap"><b>${leader ? escapeHtml(leader.name) : 'No leader'}</b></span><span class="dt-change">${leader ? 'Change' : 'Choose'}</span></button>
    </div>
    <div class="dt-info">
      <h2 class="dt-name" tabindex="0" role="button" title="Rename this deck" aria-label="Deck name: ${escapeAttr(active.name || 'My deck')}. Click to rename" data-rename-deck="${escapeAttr(active.id || '')}">${escapeHtml(active.name || 'My deck')}<span class="dt-edit" aria-hidden="true">✎</span></h2>
      <div class="dt-name-row"><button type="button" class="dt-info-tip dt-stats-btn" data-deck-stats aria-pressed="${deckStatsOn}">📊 ${escapeHtml(TX('ui.deck2-stats'))}</button>${total!==DECK_SIZE ? `<span class="dt-short">⚠ ${total}/${DECK_SIZE} cards</span>` : ''}</div>
      ${deckStatsOn ? `<div class="dt-stats-sec"><div class="dt-name-row"><button type="button" class="dt-info-tip" title="${info}" aria-label="Deck details: ${info}" data-deckinfo="${info}">ℹ️ Details</button></div>
      <div class="ds-arch">${sig.archetypes.length ? sig.archetypes.map(a=> `<span class="ds-arch-chip">${escapeHtml(a)}</span>`).join('') : '<span class="ds-arch-chip is-mixed">Mixed</span>'}</div>
      <div class="dt-stats">
        <span><b>${sig.avgAtk}</b><small>⚔ avg attack</small></span>
        <span><b>${sig.avgHp}</b><small>❤ avg health</small></span>
        <span><b>${sig.avgCost}</b><small>🪵 avg cost</small></span>
      </div>
      <details class="dt-charts-fold" open><summary>📊 ${escapeHtml(TX('ui.rel2-charts'))}</summary><div class="dt-charts">${deckMiniChartsHTML(d.counts)}</div></details>${''  }</div>` : ''}
      ${hero ? `<div class="dt-hero">🦸 <b>${escapeHtml(hero.name)}</b> rides with this deck · Lv ${heroLevelOf(hero).level}</div>` : ''}
    </div>
  </div>`;
}
function wireBramblesTab(body){
  if(!body) return;
  const save = ()=>{ uiStickySave('brambles', brambleFilter); renderBrambleGrid(); };
  const s = body.querySelector('#brSearch'); if(s){ let t = null; s.addEventListener('input', ()=>{ brambleFilter.q = s.value; clearTimeout(t); t = setTimeout(save, 100); }); }
  [['brFx', 'fx'], ['brOwn', 'own'], ['brSort', 'sort']].forEach(([id, k])=>{ const el = body.querySelector('#' + id); if(el) el.addEventListener('change', ()=>{ brambleFilter[k] = el.value; save(); }); });
  body.querySelectorAll('[data-brorigin]').forEach(b=> b.addEventListener('click', ()=>{ brambleFilter.origin = b.dataset.brorigin;
    body.querySelectorAll('[data-brorigin]').forEach(x=>{ const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); save(); }));
  u4WireToggles(body.querySelector('.ux2-br-bar'));
  renderBrambleGrid();
}
function saveMyDeck(){ if(deckDraftActive()) return markDeckDirty(); try{ localStorage.setItem('bramblewood_arena_deck', JSON.stringify(myDeckCounts)); }catch(e){} try{ saveDeckLooks(); }catch(e){}   if(typeof syncActiveDeckFromGlobals==='function') syncActiveDeckFromGlobals(); }
function nextDeckSlotStep(){ const n = deckSlotsOwned(); return DECK_SLOT_STEPS.find(s=> s.slot === n + 1) || null; }
function heroSkillValue(L){ return 1 + Math.floor(L/25); }
function socketRankOf(d){ const r = (d && d.rarity) || 'common'; let rank = r; try{ rank = rarityPartsOf(r).rank || r; }catch(e){} return rank; }
function socketGemOfCopy(id, c){ return c && c.uid ? copySocketGem(id, c.uid) : null; }
function decodeDeckCode(str){
  const raw = (str||'').trim();
  if(!raw) return {ok:false, reason:'Empty code.'};
  if(!raw.startsWith(DECK_CODE_PREFIX)) return {ok:false, reason:'Not a Bramblewood deck code (missing the "'+DECK_CODE_PREFIX+'" prefix).'};
  let payload;
  try{ payload = JSON.parse(b64DecodeUnicode(raw.slice(DECK_CODE_PREFIX.length))); }
  catch(e){ return {ok:false, reason:'Could not read that code — it looks corrupted or truncated.'}; }
  if(!payload || typeof payload!=='object') return {ok:false, reason:'Could not read that code — it looks corrupted or truncated.'};
  const warnings = [];
  const defs = getCardDefs();
  const characterId = (payload.c && CHARACTER_DEFS[payload.c]) ? payload.c : (warnings.push('Unknown bramble — defaulted to the starting bramble.'), 'castle');
  let leaderId = null;
  if(payload.l){
    if(defs[payload.l]) leaderId = payload.l;
    else warnings.push('The Leader card in this code no longer exists — imported with no Leader.');
  }
  const counts = {};
  let droppedCards = 0;
  Object.keys(payload.d||{}).forEach(id=>{
    const n = Math.max(0, Math.min(60, Math.round(Number(payload.d[id])||0)));
    if(n<=0) return;
    if(!defs[id]){ droppedCards++; return; }
    counts[id] = n;
  });
  if(droppedCards>0) warnings.push(`${droppedCards} card${droppedCards===1?'':'s'} in this code no longer exist${droppedCards===1?'s':''} and were skipped.`);
  const name = (typeof payload.n==='string' && payload.n.trim()) ? payload.n.trim().slice(0,40) : 'Imported Deck';
  return {ok:true, deck:{name, characterId, leaderId, counts}, warnings};
}
function saveDungeonRun(run){ try{ localStorage.setItem(DUNGEON_RUN_KEY, JSON.stringify(run)); }catch(e){} }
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
function liveMatchChannel(matchId){
  if(!sbClient) return null;
  const ch = sbClient.channel('live-match-'+matchId, {config:{broadcast:{self:false}}});
  ch.on('broadcast', {event:'intent'}, ({payload})=>{ replayLiveIntent(netClean(payload)); });
  ch.on('broadcast', {event:'state'}, ({payload})=>{ applyLiveStateSnapshot(netClean(payload)); });
  ch.on('broadcast', {event:'abandon'}, ()=>{ handlePeerAbandoned(); });
  ch.on('broadcast', {event:'look'}, ({payload})=>{ p3RivalLookIn(payload); });
  ch.subscribe(st=>{ if(st === 'SUBSCRIBED') p3SendLook(ch, false); });
  return ch;
}
function sendLiveIntent(intent){
  if(!liveMatchSub) return;
  liveMatchSub.send({type:'broadcast', event:'intent', payload: intent});
}
function liveReportCancel(){ if(liveReportTimer){ clearTimeout(liveReportTimer); liveReportTimer = null; } }
function liveDisputeSend(m){
  m.liveReported = true; liveReportCancel();
  return sbClient.rpc('dispute_live_match', {p_match_id: m.liveMatchId}).then(r=> r.error && rpcMissing(r.error)
    ? sbClient.rpc('report_live_match_result_v2', {p_match_id: m.liveMatchId, p_winner_id: null}) : r)
    .then(r=> r && !r.error ? r.data : null, ()=> null);
}
function loadAsyncGhosts(){ try{ return JSON.parse(localStorage.getItem(ASYNC_GHOSTS_KEY)||'[]') || []; }catch(e){ return []; } }
function liveTableMissing(error){ return !!error && (/does not exist|schema cache|relation/i.test(error.message||'') || error.code==='42P01' || error.code==='PGRST205'); }
function sf1Saves(d){ try{ const o = JSON.parse((d && d[SF1_SAVES]) || '{}'); return o && typeof o === 'object' ? o : {}; }catch(e){ return {}; } }
function sf1Last(last, row){ const at = sf1Saves(row)[sf1Device()]; return (sf1Open(last).find(q=> Date.parse(q.at) === at)) || last; }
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
}
function playFactionWarning(text){ const id = 'warn:' + text.slice(0, 24); DIALOGUES[id] = {lines:[{who:factionVoice(), text}]}; return playDialogue(id); }
function s1lTx(k){ return TX('ui.s1l-' + k); }
function s1lEnderDone(map){ const e = mapEnderNodeOf(map.id); return !!(e && (loadConquestProgress().completed || []).includes(conquestNodeId(map.id, e.key))); }
function storyTwoArrive(map){
  const n = storyTwoDown ? 0 : storyTwoDue(); if(!n) return false; s1lRun = true;
  const ok = ()=> currentTab === 'play' && playSubTab === 'conquest' && conquestSelectedMap === map.id && !s1lBusy() && !storyTwoHold();
  (async ()=>{ try{ await ensureGroup('story2').catch(()=>{ storyTwoDown = true; }); if(storyTwoDown) return; await sleep(1200);
      if(await s1lWhenFree(map, storyTwoHold) && await BramblewoodStory2.play(n, ok)) setDialogueFlag('s2:' + n, true); }catch(e){} finally{ s1lRun = false; if(storyTwoDown) storyGuideArrive(map); } })();
  return true;
}
function mapTileBlocked(el, needs){
  if(needs && needs === 'quests' && !noticeBoardUnlocked()){ lockedTileTap(el, TX('ui.map-locked-for-now')); return true; }
  if(npcDialogueActive()){ lockedTileTap(el, null); return true; }
  return false;
}
function fix3SpotAgain(b){
  const now = Date.now(), again = !!(b._fix3At && now - b._fix3At < FIX3_AGAIN_MS); b._fix3At = now;
  if(!again) return false;
  const sp = FEATURE_SPOTS.find(x=> x.key === b.dataset.spot); if(!sp || !featureUnlocked(sp.key) || (sp.needs && !featureUnlocked(sp.needs))) return false;
  b._fix3At = 0; try{ sp.go(); }catch(e){ return false; } return true;
}
function wandererMysteryLineHTML(){ return `❓ Mystery Boosters: <b>${mysteryPacksLeft()} of ${MYSTERY_PER_VISIT}</b> left this visit`; }
function cpuAiLevelOfMatch(m){ if(!m) return 1; if(m.aiLevel != null) return m.aiLevel; if(m.mode === 'tutorial') return 0;
  if(m.conquestNode){ try{ const f = findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId); if(f && f.node) return cpuAiLevelForNode(m.conquestNode.mapId, f.node); }catch(e){} }
  return 1; }
function ruleShieldOf(node){ return Math.max(0, Math.round(shieldMapOf(node) * shieldRuleMult(node && node.kind))); }
function baseBrambleHp(node){
  const m = mapOfNode(node); if(!m || m.sub || mapNumberOf(m.id) !== 0 || !node) return null;
  const k = baseKind(node.kind || 'skirmish'); if(k === 'tutorial') return null;
  if(k === 'skirmish'){ const sk = m.nodes.filter(n=> baseKind(n.kind || 'skirmish') === 'skirmish'), i = Math.max(0, sk.findIndex(n=> n === node || n.key === node.key)); return BASE_BRAMBLE_HP.skirmish[Math.min(i, BASE_BRAMBLE_HP.skirmish.length - 1)]; }
  return k === 'elite' ? BASE_BRAMBLE_HP.elite : BASE_BRAMBLE_HP.boss;
}
function skirmishCardScore(d){ return ((d.attack||0)*1.6 + (d.health||0)*0.6 + Object.keys(d.effects||{}).length*2) / (1 + (d.cost||0)*0.9 + (d.devilryCost||0)*1.2 + (d.prayerReq||0)*0.4 + (d.wait||0)*0.5) * ((d.effects||{}).ritual ? 0.35 : 1); }
function fkIcon(id){ return (FIELD_KIND_LOOK[id] || ['🌿'])[0]; }
function boonCountOf(deck, id){ try{ return boonDefOf(id) ? selfishBoonCount(getCardDefs(), deck || {}, id) : null; }catch(e){ return null; } }
function fieldRowGateTip(row){ try{ return row && fieldRowGated(row.key) ? revealGateTip(FIELD2[row.key].revealAfter) : ''; }catch(e){ return ''; } }
function gainOfLevel(L){ return gainTableAt(FORGE_MEAN_GAIN, L); }
function levelForGain(g){
  if(!(g > 0)) return 1;
  const pts = FORGE_MEAN_GAIN;
  for(let i = 1; i < pts.length; i++) if(g <= pts[i][0]) return pts[i-1][1] + (g - pts[i-1][0]) / (pts[i][0] - pts[i-1][0]) * (pts[i][1] - pts[i-1][1]);
  return 11;
}
function bwCardNotesApply(notes){ Object.keys(notes || {}).forEach(id=>{ const d = CARD_DEFS_BASELINE[id]; if(d && d.creatorNote == null) d.creatorNote = notes[id]; }); invalidateCardDefs(); }
function refMultiLabel(i, n, name){
  const nm = refDeckName(name); if(nm) return typeof TX === 'function' ? TX('ui.bal13-ref-deck', {i, n, name: nm}) : 'Reference ' + i + ' of ' + n + ': ' + nm;
  return typeof TX === 'function' ? TX('ui.ref5-deck', {i, n}) : 'Reference ' + i + ' of ' + n; }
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
function edEditCardBtnHTML(id){ return `<button type="button" class="ed-edit-card" data-ed-edit="${escapeAttr(id)}" title="${escapeAttr(TX('ui.ed-edit-card-tip'))}" aria-label="${escapeAttr(TX('ui.ed-edit-card'))}">✏️</button>`; }
function edOpenCardEditor(){ return ensureGroup("admin").then(()=> edOpenCardEditor.apply(this, arguments)); }
function nodeEnemyLevelOverride(node){
  const v = node && node.enemyLevel; if(v === '' || v == null || !isFinite(Number(v))) return null;
  return Math.max(0, Math.min((node && node.levelCap) || 20, Math.round(Number(v) * 100) / 100));
}
function saveQuestState(q){ try{ localStorage.setItem(QUESTS_KEY, JSON.stringify(q)); }catch(e){} }
function steamUnlock(id){
  try{
    const steam = typeof window !== 'undefined' && window.bwDesktop && window.bwDesktop.steam;
    if(!steam || typeof steam.unlock !== 'function' || steamAchTried.has(id) || !STEAM_ACHIEVEMENTS.some(a=> a.id === id)) return;
    if(typeof adminModeEnabled !== 'undefined' && adminModeEnabled) return;
    const done = ()=>{ try{ const d = JSON.parse(localStorage.getItem(STEAM_ACH_KEY) || '[]'); return Array.isArray(d) ? d : []; }catch(e){ return []; } };
    if(done().includes(id)) return;
    steamAchTried.add(id);
    Promise.resolve(steam.unlock(id)).then(ok=>{ if(!ok) return; const d = done(); if(!d.includes(id)){ d.push(id); try{ localStorage.setItem(STEAM_ACH_KEY, JSON.stringify(d)); }catch(e){} } }).catch(()=>{});
  }catch(e){}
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
function loadAbRun(){ try{ return JSON.parse(localStorage.getItem(AB_RUN_KEY)||'null'); }catch(e){ return null; } }
function abDisplayDef(run, id){
  const base = getCardDefs()[AutoB.baseId(id)]; if(!base) return null;
  const side = AutoB.sideDefs(getCardDefs(), 'view', run.patches);
  return side.extra[side.idFor(AutoB.baseId(id))] || base;
}
function renderAbResult(body, run){
  const {res, opp, hpBefore} = abLastFight;
  const defs = getCardDefs();
  const won = res.winner===1, draw = res.winner===0;
  const me = {name:(myProfile && myProfile.name) || 'You', avatar: loadAvatar()};
  const bar = (hp, max, cls)=> `<div class="ab-castle-bar ${cls}"><div class="ab-castle-fill" style="width:100%" data-to="${Math.round(Math.max(0,hp)/max*100)}"></div><span>${Math.max(0,hp)} / ${max}</span></div>`;
  body.innerHTML = `<div class="panel ab-panel ab-center ab-result">
    <div class="ab-vs"><div class="ab-vs-side">${avatarHTML(me.avatar, 64)}<div>${escapeHtml(me.name)}</div>${bar(res.hp[0], res.maxHp[0], 'mine')}</div>
      <div class="ab-vs-mid">${TX('results.vs')}</div>
      <div class="ab-vs-side">${avatarHTML(opp.avatar || {character:'mouse', color:'night'}, 64)}<div>${escapeHtml(opp.name)}</div>${bar(res.hp[1], res.maxHp[1], 'theirs')}</div></div>
    <h2 class="ab-outcome ${won?'win':draw?'draw':'loss'}">${won?'Victory!':draw?'Draw':'Defeat'}</h2>
    <p class="ab-final">${TX('results.rounds', {rounds: res.rounds, v2: res.mvp && defs[res.mvp] ? ` ${TX('results.mvp-damage', {v1: defs[res.mvp].icon, v2: escapeHtml(defs[res.mvp].name), mvpDamage: res.mvpDamage})}` : '', v3: !won && !draw ? ` · −${hpBefore - run.hp} ❤️` : ''})}</p>
    ${abStatusBarHTML(run)}
    <div class="ab-actions">${res.frames && res.frames.length ? ('<button class="btn big" id="abWatchBtn">' + TX('results.watch-the-fight') + '</button>') : ''}<button class="btn primary big" id="abContinueBtn">${TX('results.continue')}</button></div></div>`;
  const wb = document.getElementById('abWatchBtn'); if(wb) wb.onclick = ()=> openFightReplay(res, {me: me.name, opp: opp.name});
  if(hasGsap()) body.querySelectorAll('.ab-castle-fill').forEach(el=> gsap.to(el, {width: el.dataset.to + '%', duration: 1.1, delay: .3, ease:'power2.out'}));
  else body.querySelectorAll('.ab-castle-fill').forEach(el=> el.style.width = el.dataset.to + '%');
  document.getElementById('abContinueBtn').onclick = ()=>{ abLastFight = null; run.phase = abNextPhaseAfterResult(run); saveAbRun(run); renderAutobattleSubTab(body); };
}
function pvpTicketsLeft(){ return Math.max(0, loadPvpTickets().count); }
function raidResumeWire(m){
  if(!m.raidFull) return; m.raidRand = seededRng(((m.raidSeed >>> 0) ^ 0x5A1DF00D ^ Math.imul(m.round | 0, 0x9E3779B1)) >>> 0);
  const part = ((m.raidDef || {}).parts || []).find(p=> p.id === m.raidPart), cfg = part && TrenchM ? TrenchM.trenchConfig(m.raidDef, part, null) : null;
  if(cfg && cfg.shieldWhileEntities && (cfg.entities || []).length) m.players[2].onHqHit = ()=> m.engine.allBoardCards(m.players[2]).some(c=> c.hp > 0 && /^raid-ent-/.test(c.defId)) ? 0 : undefined;
}
function resumeDerivedDefs(snap){
  matchDefsOverlay = Object.assign({}, snap.defsOverlay); Object.keys(matchDefsOverlay).forEach(id=>{ matchDefsOverlay[id] = eng35ExpandDef(matchDefsOverlay[id]); });
  const found = snap.conquestNode && findConquestNode(snap.conquestNode.mapId, snap.conquestNode.nodeId), node = found && found.node;
  if(node) matchLeaderGrantMap = prepareLeaderGrants(node);
  invalidateCardDefs(true); let defs = getCardDefs(), n = 0;
  const ids = new Set((JSON.stringify(snap.players || {}).match(/"[a-z0-9][\w-]*(?:@lv\d+|~[\w-]+)"/g) || []).map(s=> s.slice(1, -1)));
  ids.forEach(id=>{ if(defs[id]) return; const root = id.split(/[~@]/)[0]; let mm, d = null;
    try{ if((mm = /^(.+)@lv(\d+)$/.exec(id)) && node){ levelledEnemyDeck(Object.assign({}, node, {cardLevels: {[mm[1]]: +mm[2]}}), {[mm[1]]: 1}); d = matchDefsOverlay[id]; }
      else if((mm = /^(.+)~cp(\d+)(?:g(.+))?$/.exec(id))) d = copyDefAt(mm[1], +mm[2], mm[3] == null ? undefined : mm[3] === 'x' ? null : mm[3]); }catch(e){}
    if(!d && defs[root]) d = Object.assign({}, defs[root], {id, derivedFrom: root, locked: false});
    if(d){ matchDefsOverlay[id] = d; n++; } });
  invalidateCardDefs(true); defs = getCardDefs();
  Object.values(matchDefsOverlay).forEach(d=>{ if(d && d.art == null && defs[d.derivedFrom]) d.art = defs[d.derivedFrom].art; });
  return n;
}
function endlessDungeon(cfg){
  const n = cfg.floors || 50, nodes = [], fk = f=> `${cfg.keyNo != null ? cfg.keyNo : cfg.mapNumber}-${cfg.code}-${f}`;
  for(let f = 1; f <= n; f++){
    const th = cfg.themeOf ? cfg.themeOf(f) : null;
    const boss = f % 10 === 0, deck = th ? Object.assign({}, (boss && th.bossDeck) || th.deck) : Object.assign({}, cfg.deck, boss ? cfg.bossAdds : {});
    const thRules = th ? ((boss && th.bossRules) || th.rules) : null;
    nodes.push({key:fk(f), kind: boss ? 'miniboss' : 'skirmish', name: boss ? `${cfg.bossName}, floor ${f}` : `${th ? th.name : cfg.name}, floor ${f}`,
      icon: boss ? cfg.bossIcon : (th ? th.icon : cfg.icon), deck, hqHp: Math.round((cfg.baseHq||40) + f*3 + (boss ? 20 : 0)), floor: f, code: `${cfg.codeNo || cfg.mapNumber}-${cfg.code}-${f}`,
      ...(th ? {theme: th.key} : {}), ...(thRules ? {rules: Object.assign({}, thRules)} : {}), dungeonId: cfg.id,
      flavor: boss ? cfg.bossFlavor : cfg.flavor, requires: f === 1 ? [] : [fk(f-1)],
      rewards:{first:{gold: 15 + f*3 + (boss ? 40 : 0), dust: 4 + f + (boss ? 20 : 0)}},
      fixedPos: cfg.axis === 'x' ? {x: +(4 + (f - 1) * (94 / (n - 1))).toFixed(2), y: [50, 34, 50, 66][f % 4]}
        : {x: [50, 66, 50, 34][f % 4], y: +(98 - (f - 1) * (96 / (n - 1))).toFixed(2)}});
  }
  return {id: cfg.id, sub: true, parent: cfg.parent, endless: true, axis: cfg.axis === 'x' ? 'x' : 'y', entry: cfg.entry, name: cfg.name, icon: cfg.icon, blurb: cfg.blurb, sequential: true, nodes,
    preview: !!cfg.preview, ...(cfg.mapField ? {mapField: cfg.mapField} : {})};
}
function seededUnit(key){ return hashStr(String(key)) / 4294967296; }
function towerDeckBR(deck, levels, defs){
  defs = defs || CARD_DEFS_BASELINE; const n = Object.values(deck).reduce((a, b)=> a + b, 0) || 1;
  let t = 0; Object.entries(deck).forEach(([id, k])=>{ const d = defs[id]; if(d) t += k * ratingWeightOf(d) * ratingLevelFactor(levels[id], TOWER_LEVEL_CAP); });
  return Math.round(t * DECK_SIZE / n);
}
function ambushLocksNode(map, node){ return false; }
function secretCurrentLinks(mapId, key){ const p = cleanSecretPatch(((nodeEdits[mapId]||{}).patches||{})[key]); return Array.isArray(p.requires) ? p.requires.slice() : secretDesignedLinks(mapId, key); }
function designedNodeBase(mapId, key){
  const b = (CONQUEST_MAPS_BASELINE.find(m=> m.id === mapId) || C13_ADMIN_BASE.find(m=> m.id === mapId)   || {nodes:[]}).nodes.find(n=> n.key === key);
  if(b){ const j = JUMPER_SKIRMISHES.find(x=> x.map === mapId && x.before === key);
    if(!j) return b; const c = JSON.parse(JSON.stringify(b)); c.requires = jumperBeforeLinks(c.requires, j); return c; }
  const s = secretEntryOf(mapId, key); if(!s) return {};
  return Object.assign(JSON.parse(JSON.stringify(s.e.node)), {requires: secretDesignedLinks(mapId, key)});
}
function rankAtLeast(have, need){
  if(!need) return true;
  if(!have) return false;
  return RANK_ORDER.indexOf(have) >= RANK_ORDER.indexOf(need);
}
function mapGateNext(map){ const mains = mainConquestMaps(), i = mains.indexOf(map); return i < 0 || map.endless || conquestLayoutEdit ? null : mains.slice(i + 1).find(m=> !m.reserved && !m.preview) || null; }
function mapPaidNote(m){ const r = m.conquestRewardEarned || {};
  try{ localStorage.setItem(MAP_PAID_KEY, JSON.stringify({map: m.openedMap, xp: m.xpBefore == null ? 0 : loadXp().xp - m.xpBefore, gold: r.gold || 0, gems: m.conquestGemsEarned || 0})); }catch(e){} }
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
function xrefPanelHTML(map, node){
  const cur = skirmYou(), ids = refSetIds(), f = findProFight(node.key), dr = f && f.entry ? skirmDrawFor(map, f.entry, node) : null;
  const defs = getCardDefs(), en = dr && dr.enemy, yo = dr && dr.you;
  const sp = en && en.special && defs[en.special] ? ` · ${escapeHtml(TX('ui.ui12-skirm-special', {name: defs[en.special].name}))}` : '';
  const pickHTML = adminModeEnabled ? ` <select data-skirm-you aria-label="${escapeAttr(TX('ui.pref-xref-you'))}"><option value="my" ${cur === 'my' ? 'selected' : ''}>${escapeHtml(TX('ui.ui10-my-deck'))}</option>${ids.map(sid=> `<option value="${escapeAttr(sid)}" ${sid === cur ? 'selected' : ''}>${escapeHtml(refSetLabelTX(sid))}</option>`).join('')}</select>` : '';
  return `<div class="pref-xref skirm-you ui12-skirm" style="margin:6px 0;">
    <p class="panel-sub skirm-enemy ui12-skirm-row" data-skirm-side="enemy">${escapeHtml(TX('ui.pref-xref-vs'))} ${en ? `<b class="ui12-skirm-id">${escapeHtml(en.id)}</b> ${skirmRankHTML(en.rank, en.of)}` : ''} <span>${escapeHtml(TX(node.weak ? 'ui.bal11-wk-enemy' : 'ui.ui10-skirm-enemy'))}</span>${sp}</p>
    <p class="panel-sub ui12-skirm-row" data-skirm-side="you"><label>${escapeHtml(TX('ui.pref-xref-you'))}${pickHTML}</label> ${yo ? `<b class="ui12-skirm-id">${escapeHtml(yo.label)}</b> ${skirmRankHTML(yo.rank, yo.of)}` : ''}</p>
    ${bal24WinLineHTML(node.key, node.weak)  }
  </div>`; 
}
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
function dungeonKeyRingHTML(){
  try{ if(!dailyDungeonsOpen()) return ''; }catch(e){ return ''; }
  const cap = dungeonKeyCap(), next = dungeonKeyCapNext(), c = canRaiseDungeonKeyCap();
  return `<div class="forge-upgrade forge-keyring" role="group" aria-label="${escapeAttr(TX('ui.keyring-title'))}">
    <div class="fu-now" title="${escapeAttr(TX('ui.keyring-tip'))}"><b>${escapeHtml(TX('ui.keyring-title'))}</b> <small>${escapeHtml(TX('ui.keyring-holds', {cap}))}</small></div>
    ${next ? `<div class="fu-next"><span>${escapeHtml(TX('ui.keyring-next', {cap: next.cap}))}</span>
      <button type="button" class="btn small primary" id="forgeKeyCapBtn" ${c.ok ? '' : 'aria-disabled="true"'}>${escapeHtml(TX('ui.keyring-btn'))}${btnCostHTML(next.cost, next.strange ? [{icon:'🔮', need:next.strange, have:ownedCount('strange-materia'), label:strangeMateriaSourceText()}] : [])}</button></div>`
      : `<div class="fu-next"><span>${escapeHtml(TX('ui.keyring-max', {cap}))}</span></div>`}
  </div>`;
}
function dungeonWeekIndex(t){ return Math.floor((dungeonDayIndex(t) + 3) / 7); }
function premiumFromProfile(row){ if(!row || typeof row !== 'object') return false; if(row.premium === true) return true; const v = Number(row.lifetime_spend_usd); return isFinite(v) && v > PREMIUM_SPEND_USD; }
function dungeonSweepableFloor(map, node){ return !!(map && node && isDailyDungeonMap(map) && node.floor > 0 && node.floor <= dungeonBestFloor(map.id)); }
function dungeonBestFloor(mapId){ const s = loadDungeonTickets(), map = CONQUEST_MAPS.find(m=> m.id === mapId);
  return Math.max((s.best && s.best[mapId]) | 0, map ? dungeonFloorProgress(map).done : 0); }
function dungeonKeyBadge(n){
  n = Math.max(0, Math.round(Number(n) || 0));
  return {n, text: String(n), empty: n <= 0, tip: `${dungeonTabLabel()} · ${n > 0 ? TX('ui.dungeon-keys-count', {n, cap: dungeonKeyCap()}) : dungeonNoKeysText()}`};
}
function gdOpenTypes(){ return CoopM ? Object.keys(CoopM.DUNGEONS).filter(id=> gdPlayerOpen(id)) : []; }
function gdCost(){ return CoopM ? CoopM.ENERGY_COST : 5; }
function gdCodeValid(v){ return /^[A-Z0-9]{4,6}$/.test(String(v || '')); }
function gdCpuDelay(T, seat){ const first = !T || (T.round | 0) <= 1, ms = Math.round(first ? 500 + Math.random() * 1000 : 500 + Math.random() * 2500); try{ (GD.cpuDrawn = GD.cpuDrawn || []).push({round: T ? T.round : 0, seat, ms}); if(GD.cpuDrawn.length > 60) GD.cpuDrawn.shift(); }catch(e){} return ms; }
function gdShow(){
  let ov = document.getElementById('gdOverlay');
  if(!ov){ ov = document.createElement('div'); ov.id = 'gdOverlay'; ov.className = 'gd-overlay'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); document.body.appendChild(ov); gdWireOverlay(ov); }
  if(GD.phase === 'fight'){ gdHide(); return; }
  ov.hidden = false; document.body.classList.add('gd-open');
  gdRender();
}
function gdInvite(id, name){
  if(!sbClient || !id) return;
  try{ const ch = sbClient.channel('bw-coop-inv-' + id); ch.subscribe(st=>{ if(st !== 'SUBSCRIBED') return; ch.send({type: 'broadcast', event: 'invite', payload: {code: GD.code, from: cloudUserId, name: gdMyName()}}); setTimeout(()=>{ try{ sbClient.removeChannel(ch); }catch(e){} }, 4000); });
    showToast(TX('ui.ar3-invite-sent', {v1: name}), 'ok'); }catch(e){}
}
function gdRewardsShow(){
  const fe = GD.floorEnd, S = GD.s; if(!fe || !S) return; gdRewardsClose();
  const p = fe.pay || {}, won = fe.result === 'won', total = gdPartCount(GD.typeId), nextIdx = (fe.idx | 0) + 1, more = won && nextIdx < total;
  if(!fe.chest1){ fe.chest1 = true; const loot = chest1Items({gold: p.gold, dust: p.dust, cards: p.card ? [p.card] : [], egg: p.egg}); loot.slots = true;
    loot.moment = won && !more;
    if(loot.length){ chest1Play(loot).then(()=>{ if(GD.floorEnd === fe && GD.s) gdRewardsShow(); }); return; } }
  const title = won ? TX('ui.dungeon1-run-cleared', {name: gdThemedName(GD.typeId)}) : fe.reason === 'time' ? TX('ui.ar3-floor-time') : TX('ui.ar3-floor-lost');
  const rank = p.rank ? `<span class="rank-hex rw-mini gd-rank dg2-award rank-${escapeAttr(p.rank)}" aria-label="${escapeAttr(TX('ui.coop2-rank-aria', {rank: p.rank}))}"><i></i><b>${escapeHtml(p.rank)}</b></span>` : '';
  let rewards = '';
  try{ rewards = rewardsPanelHTML({conquestRewardEarned: {gold: p.gold || 0, dust: p.dust || 0}, rewardCardIds: p.card ? [p.card] : [], discoveredThisMatch: [], conquestEggDrop: p.egg || null, conquestRankEarned: p.rank || null}); }catch(e){ rewards = ''; }
  const next = more && S.isHost ? `<button type="button" class="btn primary big" data-gd-rw="next">⬇️ ${escapeHtml(TX('ui.ar3-continue'))} · ${escapeHtml(gdFloorName(nextIdx))}</button>` : '';
  const ov = document.createElement('div'); ov.className = 'pass-overlay winloss-overlay gd-rw-overlay'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', title);
  ov.innerHTML = `<div class="pass-card winloss-card ${won ? 'is-glory' : 'is-fallen'}">
    ${won ? '<div class="wl-rays-clip" aria-hidden="true"><div class="wl-rays"></div></div>' : ''}
    <div class="pass-ico" aria-hidden="true">${won ? '🏆' : '🌊'}</div>
    <h2 class="wl-title">${escapeHtml(title)} ${rank}</h2>
    <p class="winloss-reason">${escapeHtml(TX('ui.ar3-floor', {n: (fe.idx | 0) + 1, total}))} · ${escapeHtml(gdFloorName(fe.idx | 0))} · ${escapeHtml(TX('ui.coop2-dealt', {n: p.dealt || 0}))}</p>${dungeon1PayLineHTML(p)}
    ${rewards}
    ${more && !S.isHost ? `<p class="gd-note">${escapeHtml(TX('ui.ar3-wait-host-next'))}</p>` : ''}
    <div class="winloss-actions">${next}<button type="button" class="btn ${next ? '' : 'primary'} big" data-gd-rw="collect">${escapeHtml(TX('results.raid-claim-collect'))}</button></div></div>`;
  document.body.appendChild(ov);
  ov.addEventListener('click', e=>{ const b = e.target.closest('[data-gd-rw]'); if(!b) return; const a = b.dataset.gdRw; gdRewardsClose(); if(a === 'next' && GD.s) GD.s.nextFloor(); });
  try{ wireWinLossRewardAnim(); }catch(e){}
  setTimeout(()=>{ try{ (ov.querySelector('[data-gd-rw="next"]') || ov.querySelector('[data-gd-rw]')).focus(); }catch(e){} }, 60);
}
function freeRetry(mapOrId, node){ const id = conquestNodeId(mapOrId && mapOrId.id || mapOrId, node.key); return freeRetryLost().includes(id) && mapsPassed() < 1 && !loadConquestProgress().completed.includes(id); }
function markCardRewardsClaimed(nid){ const s0 = cardRewardsClaimed(); s0.add(nid); try{ localStorage.setItem(CARD_REWARD_CLAIMED_KEY, JSON.stringify([...s0])); }catch(e){} }
function swapRarityIndex(r){ const i = RARITY_TIER_BANDS.indexOf(r === 'basic' ? 'starter' : (r || 'common')); return i < 0 ? 1 : i; }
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
function queueMultiDeckSwap(ids, source){
  try{
    ids = (ids || []).filter(Boolean); if(ids.length < 2 || SWAP_SKIP_SOURCES.has(source) || adminModeEnabled) return;
    pendingDeckSwap = (pendingDeckSwap || []).filter(x=> typeof x === 'object' && (x.forced || x.multi) || !ids.includes(typeof x === 'string' ? x : x.id));
    pendingDeckSwap.push({multi: ids.slice(), id: ids[0], source});
  }catch(e){}
}
function multiSwapCandidates(inId, deckLeft, defs){
  const dIn = defs[inId]; if(!swapEligibleDef(dIn)) return [];
  const pw = k=> (defs[k].attack||0) + (defs[k].health||0);
  return Object.keys(deckLeft).filter(k=> deckLeft[k] > 0 && defs[k] && swapEligibleDef(defs[k]) && swapOutAllowed(k, inId) && (swapMuchBetterOn() ? swapClearlyBetter(dIn, defs[k], {anyCost:true}) : (swapClearlyBetter(dIn, defs[k], {anyCost:true}) || swapStrength(dIn) > swapStrength(defs[k]))))
    .sort((a, b)=> (swapClearlyBetter(dIn, defs[b]) ? 1 : 0) - (swapClearlyBetter(dIn, defs[a]) ? 1 : 0) || pw(a) - pw(b) || (defs[a].cost||0) - (defs[b].cost||0) || a.localeCompare(b));
}
function dockKicker(map, node){ const stops = map.nodes.filter(n=> n.kind !== 'tutorial' && !(n.chance > 0) && !n.secret && !n.ambush), i = stops.indexOf(node); return i < 0 ? '' : TX('ui.uiux1d2-fightn', {n: i + 1, m: stops.length}); }
async function adminRestartRaid(def){
  const now = Date.now(), cycle = RaidM.cycleOf(now);
  let live = false;
  if(typeof sbClient !== 'undefined' && sbClient && cloudCardAdmin){
    try{ const { error } = await sbClient.rpc('admin_restart_raid', {p_raid_id: def.id, p_instance: null}); live = !error; }catch(e){ live = false; } }
  if(live){ delete liveRaidRestarts[def.id + ':' + cycle]; try{ await liveRefreshRaidRestarts(def.id, cycle); }catch(e){} }
  else { const l = loadRaidLocalRestarts().filter(r=> r.cycle >= cycle - 1); l.push({raidId: def.id, cycle, instance: null, at: now}); try{ localStorage.setItem(RAID_RESTARTS_KEY, JSON.stringify(l.slice(-50))); }catch(e){} }
  return {live, at: now};
}
async function checkRaidFalls(){
  try{ if(typeof sbClient === 'undefined' || !sbClient || LiveData.available === false) return false;
    const live = liveRaidDefs(); if(!live.length) return true; const hardest = live[live.length - 1]; let all = true;
    for(const def of live){ const cycle = RaidM.cycleOf(Date.now()), inst = myRaidInstance(def, cycle);
      if(!(await liveRefreshRaidParts(def.id, cycle)) || !(liveRaidParts[def.id + ':' + cycle] || {}).full) all = false;
      const st = currentRaidStateFor(def); if(!st.defeated) continue;
      const key = 'raidFall:' + def.id + ':' + cycle + (st.gen ? ':g' + st.gen : '') + (inst > 1 ? ':i' + inst : ''); if(loadDialogueFlags()[key]) continue;
      setDialogueFlag(key, true);
      const rows = ((liveRaidParts[def.id + ':' + cycle] || {}).rows || []).slice().sort((a, b)=> (b.at||0) - (a.at||0)), last = rows[0];
      const fresh = last && Date.now() - (last.at||0) < NET1_WORLD_MS + 60e3;
      showToast(TX('toast.has-fallen', {name: def.name, v2: last && last.name ? ` The last blow: ${last.name}.` : ''}), 'ok');
      if(fresh && def === hardest){ grantCurrency('dust', econPay('raids', 'dust', 5)); grantCurrency('gold', econPay('raids', 'gold', 4));   setTimeout(()=> showToast(TX('toast.for-being-there-when-it-fell'), 'ok'), 2600); }
    } return all; }catch(e){ return false; }
}
function raidClaimsFor(def){
  const now = Date.now(), cyc = RaidM.cycleOf(now), me = myGhostOwnerId();
  let claimed = {}; try{ claimed = JSON.parse(localStorage.getItem(RAID_CLAIMS_KEY)||'{}') || {}; }catch(e){}
  const out = [];
  [cyc, cyc-1].forEach(c=>{
    const inst = myRaidInstance(def, c), cur = currentRaidAttempts(def, c, inst);
    const read = raidRowsRead(def, c); if(c < cyc && read === 'wait') return;
    const atts = read === 'yes' ? cur : cur.concat(raidOwnAttempts(def, c).filter(a=> a.pushed && (a.instance || 1) === inst));
    RaidM.raidGenerations(def, atts, now, {cycle: c, restarts: raidRestartsFor(def, c, inst)}).forEach(g=>{
      const key = raidClaimKey(def, c, g.gen, inst); if(claimed[key]) return;
      const st = RaidM.generationState(def, atts, g, c, now);
      const rw = RaidM.raidReward(def, st, me, {over: g.over || g.end <= now});
      if(rw){ out.push({key, cycle:c, reward: rw, mine: st.contributors[me] || 0}); Object.assign(out[out.length - 1], {gen: g.gen, instance: inst, rank: raidBestRankOf(def, c, g)}); }
    });
  });
  return out;
}
function raidClaimTierLabel(t){ return t === 'top1' ? TX('ui.i2-top-n', {n: 1}) : t === 'top10' ? TX('ui.i2-top-n', {n: 10}) : t === 'top50' ? TX('ui.i2-top-n', {n: 50})   : TX('results.raid-tier-participant'); }
function wireRaidHub(body){
  (body || document).querySelectorAll('[data-raid-open]').forEach(b=> b.addEventListener('click', ()=>{ selectedRaidId = b.dataset.raidOpen; raidView = 'raid'; renderRaidSubTab(document.getElementById('playSubBody')); try{ window.scrollTo({top: 0}); }catch(e){} }));
  (body || document).querySelectorAll('.raid-hub [data-raid-claim]').forEach(b=> b.addEventListener('click', ()=>{
    const def = liveRaidDefs().find(d=> d.id === b.dataset.raidId) || activeRaidDef(); if(!def) return;
    claimRaidReward(def, raidClaimsFor(def)[+b.dataset.raidClaim]); renderRaidSubTab(document.getElementById('playSubBody')); }));
}
function raidSmackTarget(m, round, i, a){ return raidSmackKind(round, a) === 'column' ? {kind:'column', col: raidPickColumn(m, round, i)} : {kind:'row', row: raidSmackRow(m, round, i)}; }
function raidRankBadgeHTML(rank, won){
  if(!rank) return '';
  const tip = won ? TX('results.raid-rank-won-tip') : TX('results.raid-rank-tip');
  return `<span class="conquest-rank-badge rank-${escapeAttr(rank)} raid-rank${won ? ' is-emblem' : ''}" title="${escapeAttr(tip)}">${won ? '<i class="raid-rank-crest" aria-hidden="true">✦</i>' : ''}${escapeHtml(TX('results.raid-rank', {rank}))}</span>`;
}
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
function tutorialFactionRewards(stage, forGrant){
  if(!TUTORIAL_FACTION_REWARDS) return null;
  let o = {}; try{ o = JSON.parse(localStorage.getItem(TUT_FACTION_RW_KEY) || '{}') || {}; }catch(e){ o = {}; }
  const defs = getCardDefs(); if(Array.isArray(o[stage])) return o[stage].filter(id=> defs[id]);
  if(forGrant === 'peek' || !loadFactionChoice() || (typeof matchState !== 'undefined' && matchState && matchState.adminTest)) return [];
  if(forGrant !== true && (stage === 2 ? loadTutorial2Done() : loadTutorialDone())) return [];
  const st = loadFactionPool(), ids = faction2TrackStep(st, stage === 2 ? 'T2' : 'T1');
  while(ids.length < TUTORIAL_FACTION_REWARDS[stage - 1]){ const id = faction2OwnDraw(st, null, ids); if(!id) break; ids.push(id); }
  saveFactionPool(st); o[stage] = ids;
  try{ localStorage.setItem(TUT_FACTION_RW_KEY, JSON.stringify(o)); }catch(e){} return ids;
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
function tutRewardOverlay(cls){
  const ov = document.createElement('div'); ov.className = 'modal-overlay starter-step tut-reward ' + (cls || '');
  if(!reducedMotion()) ov.classList.add('is-popping');
  return ov;
}
function rel3PaintMoment(){
  const el = document.querySelector('.is-first-deck .tr-moment'); if(!el || !rel3Moment.xp) return;
  el.innerHTML = `<span class="trm is-xp">✨ ${escapeHtml(TX('ui.rel3-xp', {n: rel3Moment.xp}))}</span>` + (rel3Moment.lvl ? `<span class="trm is-lvl">⭐ ${escapeHtml(TX('ui.rel3-level', {n: rel3Moment.lvl}))}</span>` : '') + `<small class="trm-note">${escapeHtml(TX('ui.uxf-xp-note'))}</small>`;
  if(rel3Moment.lvl) el.dataset.up = '1';
  try{ document.dispatchEvent(new CustomEvent('bw-moment', {detail: {kind: 'tutorial-xp', xp: rel3Moment.xp, level: rel3Moment.lvl, up: !!rel3Moment.lvl}})); }catch(e){}
}
function openStarterDeckStep(pick, onDone){
  const defs = getCardDefs(), counts = Object.assign({}, starterDeckParts(pick).all);
  const rewards = grantTutorialSeriesRewardsPreview(pick).filter(id=> defs[id]);
  rewards.forEach(id=> counts[id] = (counts[id]||0) + 1);
  const ids = Object.keys(counts).filter(id=> defs[id]).sort((a,b)=> (rewards.includes(b) - rewards.includes(a)) || (defs[a].cost||0)-(defs[b].cost||0) || defs[a].name.localeCompare(defs[b].name));
  const ov = tutRewardOverlay('is-first-deck');
  ov.innerHTML = `<div class="modal starter-modal" role="dialog" aria-modal="true" aria-label="Your starter deck">
    <div class="tr-rays" aria-hidden="true"></div>
    <p class="tr-kicker">Tutorial complete</p>
    <h2>🃏 Your first deck</h2>
    <p class="panel-sub">${escapeHtml(TX('ui.rel3-deck-line', {n: deckTotal(counts)}))}</p>
    <div class="ss-grid">${ids.map((id, i)=> `<div class="ss-card is-dealt${rewards.includes(id) ? ' is-reward' : ''}" style="--i:${i}"><span class="ss-face">${cardTileHTML(defs[id], {inPlay:true})}${counts[id]>1?`<b class="dm-x">×${counts[id]}</b>`:''}</span><span class="ss-name">${escapeHtml(defs[id].name)}</span>${rewards.includes(id) ? '<span class="ss-gift" title="Tutorial reward">🎁</span>' : ''}</div>`).join('')}</div>
    <div class="tr-moment" data-moment="tutorial-xp" aria-live="polite"></div>
    <div class="ss-foot"><div class="ss-deckbox" aria-hidden="true">🌰<small>Deck</small><b class="ss-count"></b></div>
      <button type="button" class="btn primary big" id="ssAdd">🌰 ${escapeHtml(TX('ui.uxf-take-deck'))}</button></div>
  </div>`;
  document.body.appendChild(ov);
  rel3PaintMoment();
  const btn = ov.querySelector('#ssAdd'), box = ov.querySelector('.ss-deckbox'), countEl = ov.querySelector('.ss-count');
  setTimeout(()=> btn.focus(), 40);
  btn.onclick = ()=>{
    btn.disabled = true; ov.classList.remove('is-popping');
    const tiles = [...ov.querySelectorAll('.ss-card')], total = deckTotal(counts), br = box.getBoundingClientRect();
    let added = 0;
    const finish = ()=>{ try{ SoundKit.unlockChime && SoundKit.unlockChime(); }catch(e){}
      btn.textContent = '✓ Deck ready'; rel3Moment.xp = 0; rel3Moment.lvl = 0; setTimeout(()=> tutRewardClose(ov, onDone), 700); };
    if(!hasGsap() || reducedMotion()){ finish(); return; }
    tiles.forEach((t, i)=>{
      const id = ids[i];
      ssFlyTile(t, br, {scale:.25, opacity:0, duration:.45, delay:i*0.05, ease:'power2.in',
        onComplete:()=>{ added += counts[id] || 1; box.classList.remove('is-bump'); void box.offsetWidth; box.classList.add('is-bump'); try{ SoundKit.draw && SoundKit.draw(); }catch(e){} if(i === tiles.length - 1) finish(); }});
    });
  };
}
function isTutorialCopySource(source){ return source === 'tutorialReward' || source === 'tutorialBonus' || source === 'starterDeck'; }
function battleModePickerHTML(nid){
  const cur = conquestBattleModePick[nid] || CONQUEST_DEFAULT_MODE;
  return `<div class="battle-mode-picker" role="radiogroup" aria-label="Battle type">
    <div class="bmp-label">Battle type</div>
    <div class="bmp-options">${Registry.battleModes().map(v=>
      `<button type="button" class="btn small ${v.id===cur?'primary':'ghost'}" role="radio" aria-checked="${v.id===cur}" data-battlemode="${v.id}">${v.icon} ${v.label}</button>`).join('')}</div>
    <div class="bmp-blurb">${(Registry.battleMode(cur)||{}).blurb||''}</div>
  </div>`;
}
async function handInFight(m){
  if(!m || !m.fightSession || m.fightHandedIn) return;
  m.fightHandedIn = true;
  try{
    const result = {v:1, winner: m.winner, round: m.round, hp: {1: m.players[1].hq.hp, 2: m.players[2].hq.hp}, rank: m.conquestRankEarned || null, firstClear: !!m.fightFirstClear, cardsHash: currentCardDataHash(), seed: currentMatchSeed};
    let rec = null; try{ if(typeof cheat2FightRecord === 'function') rec = cheat2FightRecord(m); }catch(e){}
    const { data, error } = await sbClient.rpc('submit_fight', {p_session: m.fightSession, p_transcript: rec ? {v:1, actions: m.transcript || [], rec} : {v:1, actions: m.transcript || []}, p_result: result});
    m.fightHandIn = error ? 'error' : data;
  }catch(e){ m.fightHandIn = 'error'; }
  if(m.fightReward && !m.fightReward.settled){
    if(/accepted|already handed in/.test(m.fightHandIn)) await settleFightReward(m); else fightRewardPayLocal(m);
  }
}
function dungeonConfig(node){
  const d = Object.assign({}, DUNGEON_DEFAULTS, (node && node.dungeon) || {});
  const sc = skirmishCastle(node);
  if(d.shieldLast == null) d.shieldLast = sc.shield; if(d.shieldFirst == null) d.shieldFirst = Math.round(sc.shield * 0.25);
  d.rounds = Math.max(2, Math.min(8, d.rounds|0)); d.full = sc.hp;
  return d;
}
function legacyCardGain(b, L){ const base = cardBaseLevel(b), cum = l=>{ let g = 0; for(let x = base + 1; x <= l; x++) g += LEGACY_STEP[x] || 0; return g; };
  const steps = [0, 1, 3, 6, 9, 10, 11]; if(L >= 11) return cum(11); let i = 0; while(i < steps.length - 1 && steps[i + 1] <= L) i++;
  const a = steps[i], c = steps[i + 1], f = (L - a) / (c - a); return cum(a) + f * (cum(c) - cum(a)); }
function expeditionUpdate(fn){
  const R = BramblewoodRogue, s = expeditionLoad(), out = fn(s); if(!out) return out;
  if(s.run && s.run.over && !s.run.counted) expeditionCount(s);
  try{ localStorage.setItem(R.KEY, JSON.stringify(s)); }catch(e){}
  return out;
}
function expeditionRng(rg){ let cur = null; const rnd = ()=>{ rg.rn = (rg.rn || 0) + 1; return cur(); };
  rnd.round = (r, skip)=>{ cur = seededRng(hashStr(rg.seed + ':' + r)); rg.rn = 0; for(let i = 0; i < (skip | 0); i++) rnd(); }; rnd.round(0); return rnd; }
function ui19McSkillRows(ids, defs){
  const by = new Map(), keysOf = typeof ux8CardSkillKeys === 'function' ? ux8CardSkillKeys : ui18CardSkillKeys;
  [...new Set(ids)].forEach(id=>{ const d = defs[id]; if(!d) return;
    keysOf(d).forEach(({key, lvl})=>{ let r = by.get(key); if(!r){ r = {key, ids: [], lvl, fx: lvl > 0 ? (((d.levelSkills || {})[lvl]) || {}) : (d.effects || {})}; by.set(key, r); } r.ids.push(id); }); });
  return [...by.values()];
}
function ui28PowerOf(id){
  try{ const cp = (typeof CARD_POWER !== 'undefined') ? CARD_POWER : null; if(!cp || !cp.wr || !id || !Object.prototype.hasOwnProperty.call(cp.wr, id)) return null;
    const wr = Number(cp.wr[id]); if(!Number.isFinite(wr)) return null;
    const rel = v=>{ const n = Math.round(v - 50); return n === 0 ? 0 : n; }, a = cp.advRate || cp.adv;
    const adv = a && typeof a === 'object' && Object.prototype.hasOwnProperty.call(a, id) && a[id] != null && Number.isFinite(Number(a[id])) ? rel(Number(a[id])) : null;
    return {n: rel(wr), adv, date: cp.date || ''};
  }catch(e){ return null; }
}
function ui32PowerChange(b0){
  try{ const cp = (typeof CARD_POWER !== 'undefined') ? CARD_POWER : null, id = b0 && b0.id, fp = cp && cp.fp && id && cp.fp[id]; if(!fp) return null;
    const cur = ui32DefAtLevel(b0, fp[3]); if(!cur) return null;
    const A = Number(fp[0]) || 0, H = Number(fp[1]) || 0, cA = Number(cur.attack) || 0, cH = Number(cur.health) || 0, was = ui32FxMap(fp[2]), now = ui32FxMap(cur.effects);
    const hasTrig = !!(cur.effects && Array.isArray(cur.effects.triggers) && cur.effects.triggers.length);
    let up = false, down = false;
    const dA = cA - A, dH = cH - H; if(dA > 0 || dH > 0) up = true; if(dA < 0 || dH < 0) down = true;
    Object.keys(now).forEach(k=>{ if(!(k in was) || now[k] > was[k]) up = true; else if(now[k] < was[k]) down = true; });
    Object.keys(was).forEach(k=>{ if(!(k in now)) down = true; });
    if(hasTrig !== !!fp[4]){ if(hasTrig) up = true; else down = true; }
    if(!up && !down) return null;
    const skillsSame = !Object.keys(now).some(k=> !(k in was) || now[k] !== was[k]) && !Object.keys(was).some(k=> !(k in now)) && hasTrig === !!fp[4];
    const smallUp = skillsSame && ((dA === 1 && dH === 0) || (dA === 0 && dH >= 1 && dH <= 2)), smallDown = skillsSame && ((dA === -1 && dH === 0) || (dA === 0 && dH <= -1 && dH >= -2));
    const mark = up && down ? '~' : up ? (smallUp ? '^' : '^^') : (smallDown ? 'v' : 'vv');
    const trig = on=> on ? ' + ' + TX('ui.ui32-triggers') : '';
    const tip = TX('ui.ui32-edited', {was: A + '/' + H + ' ' + ui32SkillText(was) + trig(!!fp[4]), now: cA + '/' + cH + ' ' + ui32SkillText(now) + trig(hasTrig)});
    return {mark, tip, up, down};
  }catch(e){ return null; }
}
function ui32PowerMarkHTML(b0){
  const r = ui32PowerChange(b0); if(!r) return '';
  return `<b class="ui32-edit ${r.up && r.down ? 'is-mix' : r.up ? 'is-up' : 'is-down'}" title="${escapeAttr(r.tip)}" aria-label="${escapeAttr(r.tip)}">${escapeHtml(r.mark)}</b>`;
}
function ui28SkillHiddenOnMap(key, d, n){
  if(n == null) return false;
  try{ const sr = (typeof SKILL_REVEAL !== 'undefined' && SKILL_REVEAL) ? SKILL_REVEAL[key] : null; if(sr != null && Number(sr) > n) return true;
    const ra = typeof cardRevealAfter === 'function' ? cardRevealAfter(d) : null;
    if(ra){ if(ra.mapNum != null && Number(ra.mapNum) > n) return true; if(ra.map){ const k = mapNumberOf(ra.map); if(k != null && k >= n) return true; } } }catch(e){}
  return false;
}
function eng35ShapeText(v){
  if(v == null) return '';
  if(typeof v !== 'object') return String(v);
  if(Array.isArray(v)) return '[' + v.join(', ') + ']';
  return Object.keys(v).map(f=> f + ' ' + (f === 'gives' ? eng35GivesText(v[f]) : eng35ShapeText(v[f]))).join(' · ');
}
function ui34StatusId(key){ return typeof key === 'string' && key.indexOf('status:') === 0 ? key.slice(7) : null; }
function rw3NodeIds(mapId, nodeKey){ if(!rw3Keys().length) return []; const defs = getCardDefs(), at = mapId + ':' + nodeKey; return rw3AllIds().filter(id=> defs[id] && !isEasterEgg(defs[id]) && rw3NodeOf(id) === at); }
function rw3CodeOf(id){ const at = rw3NodeOf(id), i = at.indexOf(':'); return i < 0 ? '' : skirmishCode(at.slice(0, i), at.slice(i + 1)); }
function rw3Toggle(key, id, on, free){
  const st = rw3State, drop = f=>{ const o = {}; Object.keys(st[f] || {}).forEach(k=>{ const l = st[f][k].filter(x=> x !== id); if(l.length) o[k] = l; }); st[f] = o; };
  if(on && !free && ((st.r || {})[key] || []).filter(x=> x !== id).length >= RW3_MAX){ showToast(TX('ui.rw3-max', {n: RW3_MAX}), 'warn'); return false; }
  drop('r'); drop('f');
  if(on){ const f = free ? 'f' : 'r'; st[f][key] = (st[f][key] || []).concat(id); } else if(st.node){ st.node = Object.assign({}, st.node); delete st.node[id]; }
  rw3Commit(); return true;
}
function ui44IsSub(id){ const m = id ? mpMapById(id) : null; return !!(m && m.sub && !m.reserved && !m.endless && !m.tower && m.id !== 'mtut'); }
function ui29Lists(){
  const out = [], seen = new Set(); let packs = []; try{ packs = shopPacksAll(); }catch(e){}
  packs.forEach(p=>{ if(!p || !p.id || seen.has(p.id)) return; seen.add(p.id); out.push({key: p.id, plan: p.baseId || p.id, kind: 'shop', name: p.name, icon: p.icon || '📦', pool: +p.pool || 1, adv: !!p.advanced}); });
  if(!packs.some(p=> (+p.pool || 1) === 4)) out.push({key: 'pack4', plan: 'pack4', kind: 'unsold', name: TX('ui.ui29-pack4'), icon: '📦', pool: 4});
  UI29_OTHER.forEach(([k, ic])=> out.push({key: k, plan: k, kind: k === 'starter' || k === 'base' ? k : 'faction', name: ui29OtherName(k), icon: ic}));
  return out;
}
function ui29ShelfEditHTML(p){ return adminModeEnabled && p && p.id ? `<span class="ui29-shelf-edit" role="button" tabindex="0" data-ui29-open="${escapeAttr(p.id)}" title="${escapeAttr(TX('ui.ui29-edit-tip'))}" aria-label="${escapeAttr(TX('ui.ui29-edit-tip') + ': ' + p.name)}">${escapeHtml(TX('ui.ui29-edit'))}</span>` : ''; }
function sbShieldH(){ return ensureGroup("admin").then(()=> sbShieldH.apply(this, arguments)); }
function ceSkillWarnHTML(){ return ensureGroup("admin").then(()=> ceSkillWarnHTML.apply(this, arguments)); }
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
function testKitLoadPrefs(){
  const s = testKitDefaultState();
  try{ const p = JSON.parse(localStorage.getItem(TESTKIT_PREFS_KEY)||'null'); if(p && typeof p==='object') ['sel','attack','health','dmgType','skills','extraEffects','others','speed','triggers'].forEach(k=>{ if(p[k]!==undefined) s[k]=p[k]; }); }catch(e){}
  if(!TESTKIT_SPEEDS.includes(s.speed)) s.speed = 1;
  return s;
}
function testKitCaptureForRerender(m){
  if(!m || !m.testKit) return {};
  const panel = document.getElementById('testKitPanel');
  const a = document.activeElement;
  const focus = (a && panel && panel.contains(a) && a.id) ? {id:a.id, start:a.selectionStart, end:a.selectionEnd} : null;
  return {panel, focus, scroll: panel ? panel.scrollTop : 0, logScroll: (document.getElementById('battleLog')||{}).scrollTop||0};
}
function wireTestKitExtras(){
  const on = (id, f)=>{ const el = document.getElementById(id); if(el) el.onclick = f; };
  on('tkTourPrev', ()=> testKitTourGo(-1)); on('tkTourNext', ()=> testKitTourGo(1));
  document.querySelectorAll('#tkManual [data-tkact]').forEach(b=> b.onclick = ()=> testKitManual(b.dataset.tkact, Number(b.dataset.n)||0));
  document.querySelectorAll('#tkManual [data-tktarget]').forEach(b=> b.onclick = ()=>{ testKit.manualTarget = b.dataset.tktarget; document.querySelectorAll('#tkManual [data-tktarget]').forEach(x=>{ x.classList.toggle('is-on', x===b); x.setAttribute('aria-checked', x===b); }); });
  { const h = document.getElementById('tkHook'); if(h) h.onchange = ()=>{ testKit.hook = h.value; }; }
  on('tkAddTrig', ()=>{ testKit.triggers = [...(testKit.triggers||[]), {on:'onAttacked', do:'heal', amount:2, who:'self'}]; testKitRerenderPanel(); testKitSkillsChanged(); });
  on('tkClearTrigs', ()=>{ testKit.triggers = []; testKitRerenderPanel(); testKitSkillsChanged(); });
  const box = document.getElementById('tkTrigs'); if(!box) return;
  box.addEventListener('change', e=>{
    const wrap = e.target.closest('.tk-trig'); if(!wrap) return;
    const i = Number(wrap.dataset.tki), row = wrap.querySelector('.trigger-row'); if(!row) return;
    let t; try{ t = readTriggerRow(row); }catch(err){ return; }
    const fam = TRIGGER_FAMILIES.find(f=> f.familyKey===t.on); if(fam) t.on = fam.subs[0].key;
    if(e.target.matches('[data-t="do"], [data-t="doWhat"]')){ const keep = {on:t.on, do:t.do}; if(GRANT_ACTS[t.do]) keep.who = t.who; if(t.filterArchetype) keep.filterArchetype = t.filterArchetype; Object.keys(TRIG_PARAMS[t.on] || {}).forEach(f=>{ if(t[f]) keep[f] = t[f]; }); if(t.whileWaiting) keep.whileWaiting = true; t = keep; }
    testKit.triggers[i] = t; testKitRerenderPanel(); testKitSkillsChanged();
  });
  box.addEventListener('click', e=>{ const rm = e.target.closest('[data-rm]'); if(!rm) return; e.preventDefault(); const wrap = rm.closest('.tk-trig'); if(!wrap) return; testKit.triggers.splice(Number(wrap.dataset.tki), 1); testKitRerenderPanel(); testKitSkillsChanged(); });
}
function fxlBaseDef(role){
  const mine = role === 'subject' || role === 'ally' || role === 'ally2';
  const base = {subject:{name:'Specimen', icon:'🔬', attack:3, health:20}, ally:{name:'Sparring Partner', icon:'🪵', attack:2, health:20}, ally2:{name:'Second Partner', icon:'🪵', attack:2, health:20},
    foe:{name:'Training Dummy', icon:'🎯', attack:5, health:20}, foe2:{name:'Training Dummy', icon:'🎯', attack:5, health:20}, foe3:{name:'Training Dummy', icon:'🎯', attack:5, health:20}}[role];
  return Object.assign({id:FXL_IDS[role], cost:0, wait:0, rarity:'common', dmgType:'physical', effects:{}, archetypes:[mine ? FXL_MY_TYPE : FXL_FOE_TYPE], token:true, test:true, flavor:'A stand-in from the Effects library.'}, base);
}
function fxlEntries(){
  if(fxLib && fxLib.entries) return fxLib.entries;
  const out = [];
  Registry.skills().filter(sd=> !sd.retired).forEach(sd=> out.push({id:'skill:' + sd.key, group: sd.category === 'evergreen' ? 'evergreen' : 'passive', icon: SKILL_ICON[sd.key] || '✨', iconHTML: SKILL_ICON_HTML[sd.key] || '', name: sd.label || sd.key, key: sd.key, sd}));
  TRIGGER_DEFS.filter(t=> !t.retired).forEach(t=> out.push({id:'on:' + t.key, group:'on', icon:'🎬', name:t.label, key:t.key, desc:t.desc}));
  out.push({id:'on:onDeathKiller', group:'on', icon:'🎬', name:'On Perish → the killer', key:'onDeathKiller', desc:'An On Perish action aimed at the unit whose hit killed it (Who: Killer). Nothing happens if it died some other way.'});
  ACTION_DEFS.filter(a=> !a.retired).forEach(a=> out.push({id:'do:' + a.key, group:'do', icon:'⚙️', name:a.label, key:a.key, desc:a.desc}));
  FXL_FIELDS.forEach(f=> out.push({id:'field:' + f.key, group:'field', icon:f.icon, name:f.name, key:f.key, field:f}));
  if(fxLib) fxLib.entries = out;
  return out;
}
function fxlHqFill(P, sc){ [1, 2].forEach(pid=>{ const hq = P[pid].hq; hq.hp = (pid === 1 && sc && sc.hqHurt > 0) ? Math.max(1, Math.min(hq.hp, hq.maxHp)) : hq.maxHp; }); }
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
function adminPoolGridHTML(){
  const ids = adminPoolCardIds(); if(!ids.length) return `<p class="panel-sub">${escapeHtml(TX('ui.admin-pool-none'))}</p>`;
  const maps = typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : [], groups = [];
  ids.forEach(id=>{ const m = POOL_CARD_DEFS[id].poolMap; let g = groups[groups.length - 1]; if(!g || g.m !== m){ g = {m, ids:[]}; groups.push(g); } g.ids.push(id); });
  return groups.map(g=>{ const mp = maps.find(x=> x.id === g.m), n = mapNumberOf(g.m);
    const head = `${mp ? escapeHtml(mp.icon || '') + ' ' : ''}${n == null ? '' : escapeHtml(TX('ui.admin-pool-map', {n})) + ' · '}${escapeHtml(mp ? mp.name : (g.m || '?'))} <small>(${g.ids.length})</small>`;
    return `<h4 class="admin-pool-head">${head}</h4><div class="grid-view admin-manage-grid">${g.ids.map(id=>{ const d = POOL_CARD_DEFS[id];
      return `<div class="admin-pool-wrap" title="${escapeAttr(d.creatorNote || '')}"><span class="admin-pool-tag">${escapeHtml(TX('ui.admin-pool-tag'))}${d.poolSlot ? ' · ' + escapeHtml(d.poolSlot === 'pack' ? TX('ui.admin-pool-slot-pack') : TX('ui.admin-pool-slot-skirmish')) : ''}</span>${cardTileHTML(d, {extraClass:'admin-manage-tile is-pool-card'})}</div>`; }).join('')}</div>`; }).join('');
}
function adminManageCardsGridHTML(){
  const defs = getCardDefs();
  const q = adminCardSearch.trim().toLowerCase();
  if(adminPoolOnly) return adminPoolGridHTML();
  if(adminArtRejectedOnly) return adminArtRejectedGridHTML();
  if(!q) return '<p class="panel-sub">Type a card name above to find it, or use Create a Card.</p>';
  const matches = Object.keys(defs).filter(id=>defs[id].name.toLowerCase().includes(q)).sort((a,b)=>defs[a].name.localeCompare(defs[b].name)).slice(0,60);
  if(!matches.length) return '<p class="panel-sub">No cards match that search.</p>';
  return `<div class="grid-view admin-manage-grid">${matches.map(id=>cardTileHTML(defs[id],{extraClass:'admin-manage-tile'})).join('')}</div>`;
}
function packsetArr(a){ return [...new Set((Array.isArray(a) ? a : []).filter(x=> typeof x === 'string' && x))]; }
function adminu1ErrorText(err){
  const s = String((err && (err.message || err.code)) || err || '');
  if(/PGRST202|42883|does not exist|not find the function|schema cache/i.test(s) || (err && err.code === 'PGRST202')) return TX('ui.adminu1-missing');
  if(/42501|not allowed|permission denied/i.test(s)) return TX('ui.adminu1-denied');
  return TX('ui.adminu1-error', {msg: s || '?'});
}
async function openAdminUserList(){
  if(!adminAllowed() || !adminModeEnabled) return null;
  document.querySelectorAll('.adminu1-overlay').forEach(o=> o.remove());
  const ov = document.createElement('div'); ov.className = 'modal-overlay adminu1-overlay';
  ov.innerHTML = `<div class="modal adminu1-modal" role="dialog" aria-modal="true" aria-label="${escapeAttr(TX('ui.adminu1-title'))}">
    <div class="modal-head-row"><h2>👥 ${escapeHtml(TX('ui.adminu1-title'))}</h2><button type="button" class="modal-close-btn" data-x aria-label="${escapeAttr(TX('ui.adminu1-close'))}">✕</button></div>
    <section class="ui17-ov" aria-label="${escapeAttr(TX('ui.ui17-ov-title'))}"></section>
    <p class="panel-sub">${escapeHtml(TX('ui.adminu1-sub'))}</p>
    <div class="adminu1-bar"><input data-text-filter autocomplete="off" type="search" class="adminu1-search" placeholder="${escapeAttr(TX('ui.adminu1-search'))}" aria-label="${escapeAttr(TX('ui.adminu1-search'))}" autocomplete="off"><span class="adminu1-count" aria-live="polite"></span><button type="button" class="btn small ghost" data-refresh>↻ ${escapeHtml(TX('ui.adminu1-refresh'))}</button></div>
    <div class="adminu1-body"></div></div>`;
  document.body.appendChild(ov);
  const body = ov.querySelector('.adminu1-body'), search = ov.querySelector('.adminu1-search'), count = ov.querySelector('.adminu1-count');
  ui17StartOverview(ov);
  let rows = [], sortKey = 'seen', dir = -1;
  const close = ()=> ov.remove();
  ov.querySelectorAll('[data-x]').forEach(b=> b.onclick = close);
  ov.onclick = e=>{ if(e.target === ov) close(); };
  ov.onkeydown = e=>{ if(e.key === 'Escape'){ e.stopPropagation(); close(); } };
  const say = txt=>{ body.innerHTML = `<p class="panel-sub adminu1-msg">${escapeHtml(txt)}</p>`; count.textContent = ''; };
  const draw = ()=>{
    const q = search.value.trim().toLowerCase();
    const shown = adminu1Sorted(rows.filter(r=> !q || (r.display_name||'').toLowerCase().includes(q)), sortKey, dir);
    count.textContent = TX('ui.adminu1-count', {shown: shown.length, total: rows.length});
    body.innerHTML = `<div class="adminu1-scroll"><table class="admin-pl adminu1-table"><thead><tr>${ADMINU1_COLS.map(c=> `<th><button type="button" class="adminu1-sort" data-k="${c.k}" aria-sort="${c.k === sortKey ? (dir > 0 ? 'ascending' : 'descending') : 'none'}">${escapeHtml(TX(c.t))}${c.k === sortKey ? (dir > 0 ? ' ▲' : ' ▼') : ''}</button></th>`).join('')}</tr></thead><tbody>
      ${shown.map(r=> `<tr>${ADMINU1_COLS.map(c=> `<td class="adminu1-c-${c.k}">${c.h(r)}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${ADMINU1_COLS.length}" class="adminu1-none">${escapeHtml(TX('ui.adminu1-none'))}</td></tr>`}</tbody></table></div>`;
    body.querySelectorAll('.adminu1-sort').forEach(b=> b.onclick = ()=>{ const k = b.dataset.k; if(k === sortKey) dir = -dir; else { sortKey = k; dir = (k === 'name' ? 1 : -1); } draw(); });
  };
  const load = async ()=>{
    if(!sbClient || !isSignedIn()){ say(TX('ui.adminu1-signin')); return; }
    say(TX('ui.adminu1-loading'));
    let data = null, err = null;
    try{ const r = await sbClient.rpc('admin_user_list'); data = r.data; err = r.error; }catch(e){ err = e; }
    if(err){ say(adminu1ErrorText(err)); return; }
    rows = Array.isArray(data) ? data : []; draw();
  };
  search.oninput = ()=>{ if(rows.length || body.querySelector('table')) draw(); };
  ov.querySelector('[data-refresh]').onclick = load;
  setTimeout(()=> search.focus(), 30);
  await load();
  return ov;
}
function raidAttemptRowHTML(a){
  const who = a.profile_id ? 'a player' : 'a placeholder deck';
  const resultCls = a.result==='win' ? 'raid-attempt-win' : 'raid-attempt-loss';
  const when = a.fought_at ? new Date(a.fought_at).toLocaleString() : '';
  const boss = (cloudRaidBosses||[]).find(b=>b.id===a.boss_id);
  return `<div class="raid-attempt-row ${resultCls}">
    <span class="raid-attempt-result">${a.result==='win'?'🏆':'💀'}</span>
    <span class="raid-attempt-desc">${who} fought <b>${boss?escapeHtml(boss.name):escapeHtml(a.boss_id)}</b> — ${a.result==='win'?'won':'lost'}${a.rounds?` in ${a.rounds} rounds`:''}</span>
    <span class="raid-attempt-when">${when}</span>
  </div>`;
}
function saveDeckLooks(){ try{ localStorage.setItem(DECK_LOOKS_KEY, JSON.stringify(deckLooksAll())); }catch(e){} }
function setDeckCopyPicks(id, uids){ const all = deckLooksAll(); const p = all['~picks'] = (all['~picks'] && typeof all['~picks'] === 'object') ? all['~picks'] : {};
  if(uids && uids.length) p[id] = uids.slice(); else delete p[id]; if(!Object.keys(p).length) delete all['~picks']; }
function deckSwapCornerHTML(id, d){ return swapEligibleDef(d) && id !== myLeaderId ? `<button type="button" class="dchip-swap" data-swap="${id}" aria-label="${escapeAttr(TX('ui.deck2-suggest-for', {name: d.name}))}" title="${escapeAttr(TX('ui.deck2-suggest-for', {name: d.name}))}">⇄</button>` : ''; }
function portentRuleset(p){
  const rules = {}; let battleMode = 'open';
  p.effects.forEach(f=>{ if(f.rules) Object.assign(rules, f.rules); if(f.terrain) rules.terrain = f.terrain; if(f.battleMode) battleMode = f.battleMode; });
  const name = (p.holiday ? p.holiday + ': ' : p.strange ? 'Strange day: ' : '') + p.effects.map(f=> f.name).join(' · ');
  return {id:'daily-' + p.day, icon: p.effects.map(f=> f.icon).join(''), name, text: p.effects.map(f=> f.text.replace(/\.?$/, '.')).join(' ') + ' Whoever plays second starts with +1 Shield on its bramble.',
    rules, secondDraw:1, battleMode, portent: p};
}
function envCardHTML(row, i, artKey){
  const def = {id:'__fieldcond', name: row.name.replace(/ · .*$/, ''), icon: row.icon, art: fieldArtOf(artKey), rarity:'common', field:{label:'🌿 <span class="fl-w">Environment</span>', title: row.text}};
  return matchFieldTileHTML(def, `field-cond env-card biome-${fieldEnvBiome(String(row.key).replace(/^field:/, ''))}`, `tabindex="0" role="img" style="--i:${i}" title="${escapeAttr(row.name + ': ' + row.text)}" aria-label="${escapeAttr('Environment: ' + row.name + '. ' + row.text)}"`,
    `<div class="env-line">${escapeHtml(row.short || '')}</div><div class="env-ribbon" aria-hidden="true">Environment</div>`);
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
function clearAutoSkipTimer(){
  const m = matchState;
  if(m && m.autoSkipTimer){ clearTimeout(m.autoSkipTimer); m.autoSkipTimer = null; }
}
function entranceCardTweenDur(mult){
  mult = mult || 1;
  if(sharpBoard()) return Math.max(0.2, (380/mult)/1000);
  return Math.max(0.16, (420*1.5/mult)/1000);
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
function rzActive(m){ return !!(m && !m.over && (m.raidFull || m.coop) && matchState === m && document.getElementById('battlefieldInner') && document.getElementById('battlefieldEl')); }
function noteShinySpawn(m, ev){
  if(!m || ev.kind === 'muster') return;
  const src = ev.nearUid != null ? ev.nearUid : ev.fromUid;
  if(src == null) return;
  const mine = ev.side === (localPid(m)===1 ? 'A' : 'B');
  const rc = m.replayCards && m.replayCards[src];
  const srcShiny = (m.shinyUids && m.shinyUids.has(src)) || (mine && rc && isShinyUnit(m, {uid:src, defId:rc.defId}, localPid(m)));
  if(!srcShiny) return;
  m.shinyUids = m.shinyUids || new Set();
  (ev.uids || (ev.placements||[]).map(p=> p.uid)).forEach(u=> m.shinyUids.add(u));
}
function fogPopHTML(boardEl){
  const m = matchState, d0 = getCardDefs()[boardEl.getAttribute('data-defid')], uid = Number(boardEl.getAttribute('data-uid'));
  if(!d0) return '';
  const c = liveCardFromHoverEl(boardEl), peek = m && m._fogPeek && m._fogPeek.get(uid);
  const numOf = sel=>{ const t = String(((boardEl.querySelector(sel) || {}).textContent) || '').replace(/[^\d]/g, ''); return t === '' ? '?' : t; };
  const shownAtk = numOf('.stats .atk'), shownHp = numOf('.stats .hp');
  const showAtk = peek && peek.kind === 'atk', showHp = peek && peek.kind === 'hp', skillName = peek && peek.kind === 'skill' ? ((PASSIVE_DEFS.find(p=> p.key === peek.skill) || {}).label || peek.skill) : '';
  const vis = Object.assign({}, d0, {locked:false, field:null, effects:{}, _hiddenSkills:1, _revealGated:true, wait:0,
    attack: showAtk ? shownAtk : '?', health: showHp ? shownHp : '?'});
  const row = (k, v)=> `<li><b>${escapeHtml(TX(k))}</b> <span>${escapeHtml(v)}</span></li>`;
  return `<div class="card-pop-visual fog-pop-visual">${cardTileHTML(vis, {extraClass:'card-pop-visual-tile fog-pop-tile'})}</div>
    <div class="tagrow"><span class="tag fog-tag">🌫️ ${escapeHtml(TX('ui.fog-hidden'))}</span></div>
    <ul class="fog-pop-rows">${row('ui.fog-row-atk', showAtk ? shownAtk : '?')}${row('ui.fog-row-hp', showHp ? shownHp : '?')}${row('ui.fog-row-wait', '?')}${row('ui.fog-row-skills', skillName ? skillName + ', ?' : '?')}</ul>
    <div class="flavor">${escapeHtml(peek ? TX('ui.fog-glimpse') : TX('ui.fog-hidden-tip'))}</div>`;
}
function trSideMine(side){ try{ return !!matchState && side === matchState.sideOf(viewerHandPid(matchState)); }catch(e){ return true; } }
function trCrownSprite(r){ const sp = document.createElement('div'); sp.className = 'crown-fly'; sp.textContent = '👑'; sp.setAttribute('aria-hidden', 'true');
  sp.style.left = (r.left + r.width / 2) + 'px'; sp.style.top = (r.top + 2) + 'px'; document.body.appendChild(sp); return sp; }
function trTransformVfx(ev){
  const m = matchState, rc = m && m.replayCards && m.replayCards[ev.attUid]; if(rc) rc.transformed = true;
  const el = boardCardEl(ev.attUid), nm = ev.name; if(!el || !nm || !TRANSFORM_ICON[nm] || nm === 'lycanthropy') return;
  el.classList.add('tf-on', 'tf-' + nm); if(nm === 'gilded' && !el.querySelector(':scope > .tf-sheen')) el.insertAdjacentHTML('beforeend', TR_SHEEN); el.classList.remove('tf-burst'); void el.offsetWidth; el.classList.add('tf-burst'); setTimeout(()=> el.classList.remove('tf-burst'), 1300);
  setTimeout(()=>{ try{ const e2 = boardCardEl(ev.attUid); if(e2) floatText(e2, TRANSFORM_ICON[nm] + ' ' + transformPresetName(nm), 'quick'); }catch(e){} }, 650);
  try{ SoundKit.growthSwell(); }catch(e){}
  if(nm === 'gilded' && !reducedMotion() && fxAtLeast('low') && hasGsap()){ const r = el.getBoundingClientRect();
    for(let i = 0; i < 9; i++){ const f = document.createElement('div'); f.className = 'gild-leaf'; f.setAttribute('aria-hidden', 'true'); f.style.left = (r.left + r.width * (0.15 + 0.7 * Math.random())) + 'px'; f.style.top = (r.top - 6) + 'px'; document.body.appendChild(f);
      gsap.to(f, {y: r.height * (0.5 + 0.5 * Math.random()), x: (Math.random() - .5) * 30, rotation: (Math.random() - .5) * 540, opacity: 0, duration: 1 + Math.random() * .6, delay: i * .05, ease: 'power1.in', onComplete:()=> f.remove()}); } }
}
function eng19HandHeld(m, uid){ return !!(m && m.resolving && m._eng19HandHold && m._eng19HandHold.has(uid)); }
function en20CandleVfx(el){
  if(!el || !hasGsap() || reducedMotion() || !fxAtLeast('low')) return;
  try{ const b = el.getBoundingClientRect(); if(!b.width) return;
    const w = Math.max(26, Math.min(46, b.width * 0.38)), h = w * 1.8, c = document.createElement('div'); c.className = 'en20-candle'; c.setAttribute('aria-hidden', 'true');
    c.style.cssText = `position:fixed; left:0; top:0; width:${w}px; height:${h}px; pointer-events:none; z-index:62; filter:drop-shadow(0 0 10px rgba(255,190,90,.75));`;
    c.innerHTML = EN20_CANDLE_SVG; document.body.appendChild(c);
    gsap.set(c, {x: b.left + b.width/2 - w/2, y: b.top - h*0.55, opacity:0, scale:.6, transformOrigin:'50% 100%'});
    const fl = c.querySelector('.en20-flame'); if(fl) gsap.set(fl, {transformOrigin:'50% 90%', scale:0});
    const tl = gsap.timeline({onComplete: ()=> c.remove()});
    tl.to(c, {opacity:1, scale:1, y:'-=10', duration:.35, ease:'back.out(1.6)'});
    if(fl) tl.to(fl, {scale:1, duration:.25, ease:'power2.out'}).to(fl, {scaleY:1.18, scaleX:.9, duration:.12, yoyo:true, repeat:5, ease:'sine.inOut'});
    tl.to(c, {opacity:0, y:'-=14', duration:.45, ease:'power1.in'}, '+=.15');
    gsap.fromTo(el, {filter:'brightness(1) sepia(0)'}, {filter:'brightness(1.25) sepia(.35)', duration:.4, yoyo:true, repeat:1, ease:'sine.inOut', clearProps:'filter'});
  }catch(e){} }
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
async function dbgRowContext(j){
  const head = {kind: 'debug-game', v: 1, game: j.game, build: j.build, node: j.node, seed: j.seed, mode: j.mode, at: j.at};
  let log = j.log, cut = 0;
  for(let i = 0; i < 12; i++){
    const body = JSON.stringify(Object.assign({}, j, {log, trimmed: cut || undefined}));
    const ctx = typeof CompressionStream === 'function' ? Object.assign({}, head, {z: await dbgGzip(body), trimmed: cut || undefined}) : Object.assign({}, head, {j: JSON.parse(body)});
    if(JSON.stringify(ctx).length <= DBGJ_ROW_MAX) return ctx;
    const keep = Math.floor(log.length / 2); if(keep < 20) break; cut = j.log.length - keep - 10; log = j.log.slice(0, 10).concat(j.log.slice(-keep));
  }
  return Object.assign({}, head, {j: {log: j.log.slice(-20)}, trimmed: j.log.length - 20});
}
function zonePeekGroup(list){ const order = [], cnt = new Map(); list.slice().reverse().forEach(e=>{ const id = e && (e.defId || e); if(!id) return; if(!cnt.has(id)){ cnt.set(id, 0); order.push(id); } cnt.set(id, cnt.get(id) + 1); }); return order.map(id=> zonePeekMiniHTML(id, cnt.get(id))).join(''); }
function displayHqDamage(mm, side, dmg){
  if(!mm || !mm.displayHqHp){ updateHqHpDisplay(side); return; }
  let left = Math.max(0, dmg||0);
  if(mm.displayHqShield && mm.displayHqShield[side] > 0 && left > 0){ const soak = Math.min(mm.displayHqShield[side], left); mm.displayHqShield[side] -= soak; left -= soak; }
  mm.displayHqHp[side] = Math.max(0, mm.displayHqHp[side] - left);
  updateHqHpDisplay(side, mm.displayHqHp[side]);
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
function playChainBreakFlourish(uid){
  const el = boardCardEl(uid); if(!el) return;
  const chainEl = el.querySelector('.chain-overlay'); if(!chainEl){ el.classList.remove('is-chained'); return; }
  chainEl.classList.add('chain-breaking');
  setTimeout(()=>{ chainEl.remove(); el.classList.remove('is-chained'); }, 520);
}
function impactDust(el){
  if(!el || !hasGsap() || !fxAtLeast('low')) return;
  const r = el.getBoundingClientRect();
  const d = document.createElement('span'); d.className = 'impact-dust'; d.setAttribute('aria-hidden','true');
  d.style.cssText = `left:${r.left + r.width/2}px; top:${r.bottom - 6}px; width:${r.width*1.1}px;`;
  document.body.appendChild(fxShown(d));
  gsap.fromTo(d, {scaleX:.4, opacity:.75}, {scaleX:1.5, opacity:0, duration:.55, ease:'power2.out', onComplete:()=> d.remove()});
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
function matchFieldTileHTML(def, cls, attrs, badges){
  const html = cardTileHTML(def, {inPlay:true, size:'compact'  , extraClass:'match-field-tile ' + cls, extraAttrs: attrs});
  return badges ? html.replace(/<\/div>\s*$/, badges + '</div>') : html;
}
function icePulseVfx(uid){
  const el = boardCardEl(uid); if(!el) return;
  const tile = el.querySelector('.card-tile') || el;
  try{ floatText(el, '❄ +1 Wait', 'debuff'); }catch(e){}
  if(reducedMotion() || !fxAtLeast('low')) return;
  const p = document.createElement('span'); p.className = 'ice-pulse'; p.setAttribute('aria-hidden','true');
  tile.appendChild(p);
  setTimeout(()=> p.remove(), 900);
}
function resetTutorials(all){
  if(all) coachSeen.clear(); else basicTutorialTipIds().forEach(id=> coachSeen.delete(id));
  try{ localStorage.setItem(COACH_SEEN_KEY, JSON.stringify([...coachSeen])); }catch(e){}
  try{ const f = loadDialogueFlags(); Object.keys(f).forEach(k=>{ if(all ? /^lesson:/.test(k) : k === LUMBER_LESSON_FLAG) f[k] = false; });
   localStorage.setItem(DIALOGUE_FLAGS_KEY, JSON.stringify(f)); }catch(e){}
  if(all) try{ localStorage.removeItem(LUMBER_NUDGE_KEY); }catch(e){}
}
function coachHighlightTile(){
  const m = typeof matchState !== 'undefined' ? matchState : null;
  return (m && m._tutHlUid != null && !m._tutHlDone && document.querySelector(`#handStrip .card-tile[data-handuid="${m._tutHlUid}"]`)) || document.querySelector('#handStrip .card-tile.tut-highlight') || null;
}
function cos2Ctx(){
  const cleared = {}, mc = n=> n < 0 ? false : (n in cleared ? cleared[n] : (cleared[n] = conquestMapCleared(mapIdAt(n))));
  return {mapCleared: mc, achievement: id=> myClaimedAchievements.has(id), achievementClaimed: id=> myClaimedAchievements.has(id),
    rankAtLeast: rankAtLeastName,
    bossBeaten: n=> cos2MapFights(n, ['boss', 'finalboss']) > 0, skirmishWins: n=> cos2MapFights(n, ['skirmish']), level: (()=>{ try{ return playerLevelInfo().level; }catch(e){ return 0; } })()};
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
function pickNextBattle(m, newFights){
  if(newFights && newFights.length) return newFights[0];
  const mapId = m.conquestNode && m.conquestNode.mapId; if(!mapId) return null;
  const map = CONQUEST_MAPS.find(x=>x.id===mapId); const p = loadConquestProgress();
  for(let i=0;i<map.nodes.length;i++){ const n = map.nodes[i]; if(n.kind==='tutorial') continue; if(isNodeVisible(map, n, i, p) && !p.completed.includes(conquestNodeId(map.id, n.key))) return {mapId, key:n.key, node:n}; }
  return null;
}
function defeatQuoteHTML(m){
  const i = Math.abs(((currentMatchSeed||0) ^ ((m && m.round)||0) * 2654435761) >>> 0) % DEFEAT_QUOTES.length;
  const [q, who] = DEFEAT_QUOTES[i];
  return `<figure class="wl-quote"><blockquote>“${escapeHtml(q)}”</blockquote><figcaption>— ${escapeHtml(who)}</figcaption></figure>`;
}
function gloryBadgesHTML(m){
  if(!m.conquestRankEarned || m.winner!==1) return '';
  const reward = m.conquestRewardEarned;
  return `<div class="wl-glory">
    <span class="rank-hex wl-rank rank-${m.conquestRankEarned}" title="${escapeAttr(rankExplain(m.conquestRankEarned, m))}" aria-label="${escapeAttr(TX('results.rank', {conquestRankEarned: m.conquestRankEarned}))}"><i aria-hidden="true"></i><b>${m.conquestRankEarned}</b></span>
    ${reward && reward.isFirstClear ? `<span class="wl-firstclear" title="${escapeAttr(TX('results.first-time-clearing-this-fight-a'))}"><span>${TX('results.first-clear')}</span></span>` : ''}
  </div>`;
}
function isEggRewardCard(d){ return !!(d && d.hatchInto && (/^egg-/.test(d.id || '') || (d.source && d.source.egg))); }
function eggCardRewardNote(){
  let where = '';
  try{ if(!featureUnlocked('nest')){ const sp = FEATURE_SPOTS.find(x=> x.key === 'nest'), mp = sp && CONQUEST_MAPS.find(x=> x.id === sp.map);
    where = ' ' + TX('results.egg-nest-on-map', {n: sp ? sp.mapNumber : 4, where: mp ? ` (${mp.name})` : ''}); } }catch(e){}
  return TX('results.egg-card-hatch') + where;
}
function res3MapBannerHTML(mapId, opened){
  const map = CONQUEST_MAPS.find(x=> x.id === mapId); if(!map) return '';
  const n = (map.nodes || []).filter(x=> x.kind !== 'tutorial' && x.kind !== 'raidboss' && !x.hidden).length, num = (()=>{ try{ return mapNumberOf(mapId); }catch(e){ return null; } })();
  return `<div class="res3-map-banner map-theme-${escapeAttr(mapId)}${MAP_ART_IDS.has(mapId) ? ' has-art' : ''}" tabindex="0" data-tip="${escapeAttr(TX('results.new-conquest-region', {blurb: map.blurb || ''}))}"><span class="res3-mb-kicker">${escapeHtml(TX('results.res3-new-map'))}${num != null ? ` · ${escapeHtml(TX('results.res3-map-n', {n: num}))}` : ''}</span><b class="res3-mb-name">${map.icon ? `<span aria-hidden="true">${map.icon}</span> ` : ''}${escapeHtml(map.name)}</b><span class="res3-mb-fights">${escapeHtml(TX('results.res3-map-fights', {n: Math.max(n, opened || 0)}))}</span></div>`;
}
function liveResultHTML(m){
  if(m.mode!=='liveRanked') return '';
  const note = m.liveResultNote === 'waiting' ? 'results.secdb1-waiting' : m.liveResultNote === 'disputed' ? 'results.secdb1-disputed' : null;
  return `<div class="winloss-conquest-rewards live-result">${m.liveRankAfter ? `
      <span class="hud-pill" role="status">${escapeHtml(TX('ui.rank2-live'))}</span>
      ${m.liveOpponentName ? `<span class="hud-pill" title="${escapeAttr(TX('results.who-you-played'))}">${TX('results.vs-2', {liveOpponentName: escapeAttr(m.liveOpponentName)})}</span>` : ''}` : note ? `
      <span class="hud-pill" role="status">${TX(note)}</span>` : `
      <span class="hud-pill" role="status">${escapeHtml(TX('ui.rank2-live'))}</span>`}
    </div>`;
}
function lockShards(lock){
  const r = lock.getBoundingClientRect();
  const x0 = r.left + r.width/2, y0 = r.top + r.height/2;
  ['🔒','✨','✨','·','✨'].forEach((g, i)=>{
    const p = document.createElement('span'); p.className = 'lock-shard'; p.textContent = g; p.setAttribute('aria-hidden','true'); document.body.appendChild(p);
    const ang = (i/5)*Math.PI*2 + Math.random()*.5, d = 30 + Math.random()*30, sc = i ? .7 : .55, rot = (Math.random()*2-1)*180;
    if(!p.animate){ p.remove(); return; }
    p.animate([{transform:`translate(${x0.toFixed(1)}px, ${y0.toFixed(1)}px) scale(${sc})`, opacity:1},
      {transform:`translate(${(x0 + Math.cos(ang)*d).toFixed(1)}px, ${(y0 + Math.sin(ang)*d + 30).toFixed(1)}px) rotate(${rot.toFixed(1)}deg) scale(${sc})`, opacity:0}],
      {duration:750, easing:'cubic-bezier(.33,1,.68,1)', fill:'forwards'}).onfinish = ()=> p.remove();
  });
}
function chest4Face(kind, id){
  if(kind === 'currency') return (CURRENCY_META[id] || {}).glyph || '';
  if(kind === 'egg') return escapeHtml((EGG_KINDS[id] || {}).icon || '🥚');
  const d = getCardDefs()[id]; if(!d) return '';
  return d.art ? `<img src="${escapeAttr(d.art)}" alt="" draggable="false" decoding="async" data-ico="${escapeAttr(d.icon || (kind === 'materia' ? '💠' : '🃏'))}" onerror="this.replaceWith(this.dataset.ico)">` : escapeHtml(d.icon || (kind === 'materia' ? '💠' : '🃏'));
}
function chest1Items(r){
  r = r || {}; const out = [], defs = getCardDefs();
  Object.keys(CHEST1_CUR_RARITY).forEach(k=>{ const n = Math.round(+r[k] || 0); if(n <= 0) return; const meta = CURRENCY_META[k] || {};
    out.push(chest1Item(chest4Face('currency', k), CHEST1_CUR_RARITY[k], n, (k === 'blossoms' ? TX('ui.econ1-blossoms') : _t(meta.label || k)) + ' +' + n)); });
  (r.cards || []).forEach(id=>{ const d = defs[id]; if(d) out.push(chest1Item(chest4Face('card', id), d.rarity, 0, d.name, id)); });
  Object.entries(r.materia || {}).forEach(([id, n])=>{ const d = defs[id]; n = Math.round(+n || 0); if(d && n > 0) out.push(chest1Item(chest4Face('materia', id), d.rarity, n, d.name + ' +' + n)); });
  if(r.egg) out.push(chest1Item(chest4Face('egg', r.egg), 'epic', 0, TX('ui.rw4-got-egg')));
  return out;
}
function chest1Play(items){
  const slots = !!(items && items.slots), moment = !!(items && items.moment); items = (items || []).filter(Boolean); const V = window.FX && window.FX.V;
  if(!items.length || !V || typeof V.chestOpen !== 'function' || fxLevel() === 'none') return Promise.resolve(false);
  const level = reducedMotion() ? 'reduced' : fxAtLeast('high') ? 'high' : fxAtLeast('med') ? 'med' : 'low';
  let unInert = null;
  const play = slots && typeof V.chestSlots === 'function' ? V.chestSlots : V.chestOpen;
  const kinds = {wood: TX('ui.chest3-wood'), iron: TX('ui.chest3-iron'), gilded: TX('ui.chest3-gilded'), bramble: TX('ui.chest3-bramble')};
  const ladder = ROAD_RARITY_STEPS.map(k=>{ const d = rarityDef(k); return {name: _t(d.label), color: d.color}; });
  return play(items, {level, moment, labels: {aria: TX('ui.ar3-chest'), skip: TX('results.tap-to-skip'), collect: TX('results.raid-claim-collect'), kinds, ladder}, onMount: root=>{ unInert = bwInertOthers(root); }})
    .then(r=> !!(r && r.shown), ()=> false).finally(()=>{ if(unInert) unInert(); });
}
function chest1ItemsOfMatch(m){ const r = m.conquestRewardEarned || {}, n = chest1NodeOf(m);
  const out = chest1Items({gold: r.gold, dust: r.dust, gems: m.conquestGemsEarned, blossoms: m.conquestBlossomsEarned, metal: m.conquestMetalEarned, food: m.conquestFoodEarned, cards: [...new Set(m.rewardCardIds || m.conquestCardsEarned || [])], materia: m.conquestMateriaEarned, egg: m.conquestEggDrop}); out.slots = true;
  out.moment = !!(n && (/boss$/.test(n.kind || '') || n.kind === 'dungeon')); return out; }
function loot1Eligible(m){ if(!m || m.mode !== 'conquest' || !m.conquestNode || m.adminTest || m.towerReplay || m.rewardDuplicate || m.coop || m.raidFull) return false; const n = chest1NodeOf(m); return !(n && n.kind === 'tutorial'); }
function replayGuardSnap(c){ c = c || {}; return {shield:c.shield||0, tempHp:c.tempHp||0, shellUntil:c.shellUntil, shellArmor:c.shellArmor||0, thornsBonus:c.thornsBonus||0, smoke:c.smoke||0, exposed:c.exposed||0}; }
function logChipify(row, text, ev){
  try{
    const defs = getCardDefs(), ids = [...new Set(LOG_CHIP_KEYS.map(k=> ev && ev[k]).filter(id=> typeof id === 'string' && defs[id] && defs[id].name))];
    if(!ids.length) return;
    const hits = [];
    ids.sort((a, b)=> defs[b].name.length - defs[a].name.length).forEach(id=>{ const nm = defs[id].name, ic = defs[id].icon ? defs[id].icon + ' ' : '';
      for(let i = text.indexOf(nm); i >= 0; i = text.indexOf(nm, i + nm.length)){ const pre = ic && text.slice(Math.max(0, i - ic.length), i) === ic ? ic : '', s = i - pre.length;
        if(!hits.some(h=> s < h[1] && i + nm.length > h[0])) hits.push([s, i + nm.length, id, pre]); } });
    if(!hits.length) return;
    hits.sort((a, b)=> a[0] - b[0]); row.textContent = ''; let at = 0;
    hits.forEach(([a, b, id, pre])=>{ if(a > at) row.appendChild(document.createTextNode(text.slice(at, a))); const c = cardChipEl(defs[id], {extraClass:'is-inline'});
      if(c && pre){ const h = document.createElement('span'); h.className = 'cc-pre'; h.textContent = pre; c.insertBefore(h, c.querySelector('.cc-nm')); }
      row.appendChild(c || document.createTextNode(text.slice(a, b))); at = b; });
    if(at < text.length) row.appendChild(document.createTextNode(text.slice(at)));
  }catch(e){ row.textContent = text; }
}
function playRowsOf(cfg){ const v = cfg && cfg.playRows; return PLAY_ROWS.includes(v) ? v : PLAY_ROWS_DEFAULT; }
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
function flashHqDamage(el){
  if(!el) return;
  el.classList.add('hq-hit-flash');
  setTimeout(()=> el.classList.remove('hq-hit-flash'), 420);
}
function bloomCopyVfx(srcUid, copyUid){
  if(!fxAtLeast('low') || ui27Away()) return;
  setTimeout(()=>{ const el = boardCardEl(copyUid), src = boardCardEl(srcUid); if(!el) return;
    const r = el.getBoundingClientRect(), d = (getCardDefs()[(currentCardByUidSafe(copyUid) || {}).defId] || getCardDefs()[(src && src.dataset && src.dataset.defId) || ''] || {});
    const kind = d.subtype === 'fungus' ? 'spore' : d.animal === 'algae' ? 'algae' : 'petal', glyphs = kind === 'spore' ? ['🍄', '·', '•', '✨'] : kind === 'algae' ? ['🌿', '🫧', '·', '✨'] : ['🌸', '🌸', '🌼', '✨'];
    el.classList.add('is-blooming'); setTimeout(()=> el.classList.remove('is-blooming'), 1300);
    if(reducedMotion() || !el.animate){ el.animate && el.animate([{opacity: 0}, {opacity: 1}], {duration: 400}); return; }
    el.animate([{clipPath: 'circle(6% at 50% 55%)', filter: 'brightness(1.9) saturate(1.7)', opacity: .6}, {clipPath: 'circle(48% at 50% 55%)', filter: 'brightness(1.35) saturate(1.3)', opacity: 1, offset: .55}, {clipPath: 'circle(80% at 50% 55%)', filter: 'none', opacity: 1}], {duration: 900, easing: 'cubic-bezier(.2,.7,.3,1)'});
    const host = fxHostAt(el, 1600, r); host.classList.add('bloom-host');
    const ring = document.createElement('span'); ring.className = 'bloom-ring'; host.appendChild(ring);
    ring.animate([{transform: 'translate(-50%, -50%) scale(.2)', opacity: .95}, {transform: 'translate(-50%, -50%) scale(1.25)', opacity: 0}], {duration: 900, easing: 'ease-out', fill: 'forwards'});
    const sr = src ? src.getBoundingClientRect() : r, sx = sr.left + sr.width / 2 - r.left, sy = sr.top + sr.height / 2 - r.top;
    for(let i = 0; i < 10; i++){ const p = document.createElement('span'); p.className = 'bloom-petal'; p.textContent = glyphs[i % glyphs.length]; host.appendChild(p);
      const ex = r.width * (.15 + .7 * ((i * 37) % 10) / 10), ey = r.height * (.2 + .6 * ((i * 53) % 10) / 10), lift = 18 + (i % 4) * 8;
      p.animate([{transform: `translate(${sx}px, ${sy}px) scale(.5) rotate(0deg)`, opacity: 0}, {transform: `translate(${(sx + ex) / 2}px, ${(sy + ey) / 2 - lift}px) scale(1) rotate(${i % 2 ? 90 : -90}deg)`, opacity: 1, offset: .45},
        {transform: `translate(${ex}px, ${ey}px) scale(.6) rotate(${i % 2 ? 160 : -160}deg)`, opacity: 0}], {duration: 850 + (i % 3) * 120, delay: i * 25, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards'}); }
  }, 70); }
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
function spiteBristleVfx(el){ fx7Run(el, 900, (add, r)=>{ add('rim', '--c:#8c1c1c;', [{opacity:0}, {opacity:.9, offset:.2}, {opacity:0}], {still:true, ms:600, peak:.8});
  for(let i = 0; i < 8; i++){ const a = i*45 + 22, rad = a/57.3, R = Math.min(r.width, r.height)*.5, x = r.width/2 + Math.sin(rad)*R*.9 - 4, y = r.height/2 - Math.cos(rad)*R*.95 - 17;
    const f = (d, sy, op)=> ({transform:`rotate(${a}deg) translateY(${-d}px) scaleY(${sy})`, opacity:op});
    add('thorn', `left:${x}px; top:${y}px;`, [f(0, .2, 0), Object.assign(f(7, 1, 1), {offset:.25, easing:'ease-out'}), Object.assign(f(7, 1, 1), {offset:.6}), f(0, .2, 0)], {ms:680, delay:(i % 2)*40, ease:'linear'}); } }); }
function cometRainVfx(){
  cometSeq = 0;
  const bf = document.getElementById('battlefieldEl'); if(!bf || reducedMotion() || !fxAtLeast('low')) return;
  bf.classList.remove('comet-sky'); void bf.offsetWidth; bf.classList.add('comet-sky'); setTimeout(()=> bf.classList.remove('comet-sky'), 2600);
}
function cometStrikeVfx(ev){
  if(!boardCardEl(ev.uid)) return;
  const k = cometSeq++; afterSettle(ev.uid, (el1, r, row0)=> cometFall(ev, k, fxHostAt(el1 || row0, 2600, r), r));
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
function bnHost(){
  const bf = document.getElementById('battlefieldEl'); if(!bf) return null;
  let h = bf.querySelector(':scope > .bn-host');
  if(!h){ h = document.createElement('div'); h.className = 'bn-host'; h.id = 'battleNoticeHost'; h.setAttribute('role', 'status'); h.setAttribute('aria-live', 'polite'); bf.appendChild(h); }
  if(BN.cur && BN.cur.el.parentNode !== h) h.appendChild(BN.cur.el);
  return h;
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
function bossGimmickDefOf(id){ try{ return (typeof BOSS_GIMMICKS !== 'undefined' && BOSS_GIMMICKS[id]) || null; }catch(e){ return null; } }
function hideUpkeepChip(){ document.querySelectorAll('#upkeepChip, .upkeep-chip').forEach(e=> e.remove()); }
function fix3WrapSproutPop(){ try{ const C = window.FX && FX.C; if(!C || !C.sproutPop || C._fix3Sprout) return !!(C && C._fix3Sprout); const o = C.sproutPop;
  C.sproutPop = function(el, opts){ const p = el && el.isConnected ? fix3StandIn(el) : null; return o.call(this, p || el, opts); }; C._fix3Sprout = true; return true; }catch(e){ return false; } }
function boardSweepVfx(kind, fromSide){
  if(!hasGsap() || reducedMotion() || fxLevel() === 'none') return;
  const bf = document.querySelector('.battlefield') || document.getElementById('battlefieldEl'); if(!bf) return;
  const r = bf.getBoundingClientRect(); if(!(r.width > 0)) return;
  const d = document.createElement('div'); d.className = 'bw-sweep bw-sweep-' + kind; d.setAttribute('aria-hidden', 'true');
  Object.assign(d.style, {left:r.left + 'px', top:r.top + 'px', width:r.width + 'px', height:r.height + 'px'});
  document.body.appendChild(d);
  const band = document.createElement('div'); band.className = 'bw-sweep-band'; d.appendChild(band);
  const vertical = kind === 'avalanche', down = fromSide !== 'B';
  if(vertical) gsap.fromTo(band, {yPercent: down ? -120 : 120, opacity:.95}, {yPercent: down ? 120 : -120, duration:.75, ease:'power2.in', onComplete:()=> d.remove()});
  else gsap.fromTo(band, {xPercent: fromSide === 'B' ? 120 : -120, opacity:.95}, {xPercent: fromSide === 'B' ? -120 : 120, duration:.7, ease:'power1.inOut', onComplete:()=> d.remove()});
  setTimeout(()=>{ try{ d.remove(); }catch(e){} }, 1600);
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
function eighthPassVfx(ev){
  const F = window.SkillFX; if(!F || !F.swoop || !ev || !matchState || reducedMotion() || !fxAtLeast('med')) return;
  const defs = getCardDefs(), el = uid=> uid == null ? null : boardCardEl(uid), fxOf = id=> ((defs[id]||{}).effects)||{};
  const degFrom = (from, to)=>{ if(!from || !to) return -90; const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(); return Math.atan2((a.top + a.height/2) - (b.top + b.height/2), (a.left + a.width/2) - (b.left + b.width/2))*57.3; };
  const at = (ms, fn)=> setTimeout(()=>{ try{ fn(); }catch(e){} }, Math.max(0, ms|0));
  const myPill = id=> document.getElementById(id) || document.getElementById('fieldResMine');
  if(ev.type === 'hit' && !ev.quake){
    const ae = fxOf(ev.attDefId), te = fxOf(ev.targetDefId), a = el(ev.attUid), t = el(ev.targetUid), hitMs = eighthHitAtMs(ev);
    if(ev.attUid != null && ev.targetUid != null) (matchState._lastHitOf = matchState._lastHitOf || {})[ev.attUid] = ev.targetUid;
    if(a && t && ev.fork && ev.forkSwing == null && skillFxOnce('fork' + ev.attUid + ':' + ev.targetUid)) at(hitMs - 140, ()=>{ const a2 = el(ev.attUid), t2 = el(ev.targetUid); if(t2){ if(ev.prong === 'bulldoze') F.bulldozeShove(t2, {fromAbove: ev.targetSide === 'B'});   else F.forkProngs(a2, [t2], {kind: ev.prong}); } });
    if(t && ev.pierced) at(hitMs, ()=>{ const t2 = el(ev.targetUid); if(t2) F.pierceThrough(t2, {from: degFrom(el(ev.attUid), t2)}); });
    else if(t && (ev.armorBlocked || (Number(te.armor) > 0 && (ev.dmg||0) >= 0)) && (ev.armorBlocked || skillFxOnce('armor' + ev.targetUid)))
      at(hitMs, ()=>{ const t2 = el(ev.targetUid); if(t2) F.armorBlock(t2, {from: degFrom(el(ev.attUid), t2), partial: !ev.armorBlocked}); });
  }
  if(ev.type === 'hitHQ' && !ev.source){ const ae = fxOf(ev.attDefId);
    if(ae.stealth && skillFxOnce('stealth' + ev.attUid)){ const a = el(ev.attUid), c = hqTileEl(ev.targetSide); if(a) F.stealthSlip(a, c); } }
  if(ev.type === 'pierceHQ'){ const c = hqTileEl(ev.targetSide); if(c) F.pierceThrough(c, {from: ev.targetSide === 'B' ? 90 : -90}); }
  if(ev.type === 'kingSlayer') at(150, ()=>{ const t = el(ev.targetUid); if(t) F.crownCrack(t); });
  if(ev.type === 'reflect'){ const d = el(ev.fromUid), a = el(ev.targetUid); if(d) F.mirrorFlash(d, a); }
  if(ev.type === 'sap' && skillFxOnce('sap' + ev.attUid)){ const to = el(ev.attUid), from = el(matchState._lastHitOf && matchState._lastHitOf[ev.attUid]); if(to && from) F.lifeDrain(from, to); }
  if(ev.type === 'heal' && ev.attUid != null && ev.attUid !== ev.targetUid && fxOf(ev.attDefId).bloom && skillFxOnce('bloom' + ev.attUid)){ const t = el(ev.targetUid); if(t) F.bloomPollen(el(ev.attUid), t); }
  if(ev.type === 'revive'){ const t = el(ev.uid); if(t) F.reviveRise(t); }
  if(ev.type === 'render'){ const t = el(ev.targetUid); if(t) at(animMs().windup, ()=> F.curseDrain(t)); }
  if(ev.type === 'curseTick' && skillFxOnce('curse' + ev.uid)){ const t = el(ev.uid); if(t) F.curseDrain(t); }
  if(ev.type === 'frenzy' && !(ev.desperado && window.FX && FX.V && FX.V.lastStand)   && !(ev.coffee && window.FX && FX.V && FX.V.coffeeJolt)   && skillFxOnce('frenzy' + ev.attUid)){ const t = el(ev.attUid); if(t) F.rageFlare(t); }
  if(ev.type === 'gash' && F.bleedDrip && !(window.FX && FX.V && FX.V.owns && FX.V.owns(ev))){ const t = el(ev.targetUid); if(t) F.bleedDrip(t); }
  if(ev.type === 'spawn' && ev.cause !== 'shieldCall' && ev.kind !== 'bloom'   && ev.kind !== 'bulwark'   && ev.kind !== 'brood'   && ev.kind !== 'muster'   && !(ev.fossil && fx1206Draws())   && !(window.FX && FX.C && FX.C.ownsSpawn && FX.C.ownsSpawn(ev)) && !(window.FX && FX.V && FX.V.owns && FX.V.owns(ev))  ){ const uids = (ev.uids || (ev.placements||[]).map(p=> p.uid) || []).slice(0, 4);
    const m5 = matchState, popped = m5 ? (m5._fix3Popped || (m5._fix3Popped = new Set())) : new Set(), fresh = uids.filter(u=> !popped.has(u));
    fresh.forEach(u=> popped.add(u));
    at(140, ()=> fresh.forEach((u, i)=> at(i*60, ()=>{ const t = el(u); if(t) fix3PortalOver(F, t); }))); }
  if(ev.type === 'lumber' && ev.uid != null && (ev.amount||0) > 0 && !(ev.cause === 'forestry' && window.FX && FX.H && FX.H.forestryLog)   && skillFxOnce('loot' + ev.uid)){
    const src = el(ev.uid), dest = ev.side === 'A' ? myPill('hudLumberPill') : hqTileEl(ev.side);
    const arc = ()=> F.lootArc(src, dest, {glyph:'🪵', n: Math.min(4, ev.amount)}); if(src && dest){ if(ev.cause === 'delivery') at(Math.round(380 / Math.min(3, matchState.speedMult || 1)), arc); else arc(); } }
  if(ev.type === 'play' && !ev.reserve && (Number(fxOf(ev.defId).prayer) > 0)) at(500, ()=>{ const t = el(ev.uid); if(t) F.prayerLight(t); });
  if(ev.type === 'tide' && ev.tide !== 'ebb' && !ev.moonpull && skillFxOnce('swimTide')){
    const sw = Object.keys(matchState.replayCards || {}).filter(u=>{ const rc = matchState.replayCards[u]; return rc && rc.hp > 0 && fxOf(rc.defId).swimmer; }).slice(0, 6);
    sw.forEach((u, i)=> at(350 + i*70, ()=>{ const x = el(u); if(x) F.splash(x); })); }
  if(ev.type === 'grace' && ev.uid != null && skillFxOnce('grace' + ev.uid)){ const t = el(ev.uid); if(t) F.prayerLight(t); }
  if(ev.type === 'namedBuff' && !(ev.broodkeeper && window.FX && FX.V && FX.V.broodTend)   && (ev.amount||0) + (ev.amount2||0) > 0 && (ev.amount > 0 || fxAtLeast('med'))){ const t = el(ev.targetUid); if(t) F.espritAura(t); }
  if(ev.type === 'statusFx'){
    const t = el(ev.targetUid), self = el(ev.attUid), k = ev.kind;
    if(STATUS_ORBIT[k] && t) F.stunStars(t, {glyph: STATUS_ORBIT[k]});
    else if(k === 'freeze' && t){ if(!ui31WasFrozen(ev, matchState && matchState.replayCards && matchState.replayCards[ev.targetUid], t)) F.freezeEncase(t); }
    else if((k === 'sleep' || k === 'coffeeCrash') && t) F.sleepZzz(t);
    else if(k === 'paralyze' && t) F.paralyzeSpark(t);
    else if((k === 'corrode' || k === 'ichor') && t) F.acidCorrode(t);
    else if(k === 'armorShred' && t) F.armorBlock(t, {shatter:true, partial:true});
    else if((k === 'daunt' || k === 'cower') && t && skillFxOnce('fear' + ev.targetUid)) F.fearShiver(t);
    else if(k === 'debuffAttack' && t) F.curseDrain(t);
    else if(k === 'expose' && t) F.targetMark(t);
    else if(k === 'blind' && t) F.blindInk(t);
    else if((k === 'scar' || k === 'wound') && t && skillFxOnce(k + ev.targetUid)) F.scarMark(t, {fromLeft: self ? self.getBoundingClientRect().left < t.getBoundingClientRect().left : true});
    else if(k === 'addWait' && t) F.clockTick(t, {dir:1});
    else if(k === 'coffee' && t) F.clockTick(t, {dir:-1});
    else if(k === 'counter' && self && t) F.parry(self, t);
    else if(k === 'tailwind' && t) F.gust(t, {dir: ev.side === 'A' ? 1 : -1});
    else if(k === 'swimmer' && t) F.splash(t);
    else if((k === 'esprit' || k === 'grit') && self && skillFxOnce(k + ev.attUid)) F.espritAura(self);
    else if(k === 'berserk' && self) F.rageFlare(self);
  }
}
function vis3CentrePips(root){
  const apply = img=>{ const o = vis3PipOffset(img); if(o !== undefined) img.style.translate = o ? `${(-o[0] * 100).toFixed(1)}% ${(-o[1] * 100).toFixed(1)}%` : ''; };
  try{ (root || document).querySelectorAll('.badges .abadge img').forEach(img=>{ if(img.complete) apply(img); else img.addEventListener('load', ()=> apply(img), {once: true}); }); }catch(e){}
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
function eq2Snap(c){ c = c || {}; const p = c.parasite; return {diveAloft: c.diveAloft != null ? c.diveAloft : null, diveMode: c.diveMode || null  , equipment: c.equipment || null, equipOn: !!c.equipOn, equipDur: c.equipDur != null ? c.equipDur : null, equipLives: c.equipLives != null ? c.equipLives : null  , tempHpR: c.tempHpR || 0, baseHp: c.baseHp != null ? c.baseHp : null,
  parasite: p ? {uid: p.uid, defId: p.defId, atk: p.atk || 0, hp: p.hp || 0, maxHp: p.maxHp || 0, wait: p.wait || 0} : null}; }
function en7Tile(el){ return el ? el.querySelector('.card-tile') : null; }
function tf20Ring(el, color, delay){
  if(!el || !vfx7Draws()) return 0;
  vfx7Later(el, r=>{ const x = r.left + r.width/2, y = r.bottom - r.height*.12, sp = vfx7Speed();
    fx1206Node('fx1206-ring', x, y, [{transform:'scale(.3, .12)', opacity:0}, {transform:'scale(1, .38)', opacity:.9, offset:.25}, {transform:'scale(2.2, .8)', opacity:0}], 620/sp, (delay || 0)/sp).style.setProperty('--c', color); });
  return 1;
}
function en5Vfx(ev){
  if(!ev || !matchState) return;
  if(ev.type === 'breachHQ') en5BreachVfx(ev);
  if(ev.type === 'evaded' && ev.reason === 'canopyCover') en5CanopyVfx(ev);
  if(ev.type === 'statusFx' && ev.kind === 'stateSkill') en5StateVfx(ev);
  if(ev.type === 'statusFx' && ev.kind === 'ctxSkill'){ const rc = matchState.replayCards && matchState.replayCards[ev.targetUid]; if(rc) rc.ctxOn = ev.ctxOn || '';
    const el = boardCardEl(ev.targetUid), on = String(ev.ctxOn || '').split(','); if(el) ['loyal', 'usurper', 'liege'].forEach(k=> el.querySelectorAll(`[data-sk="${k}"]`).forEach(x=>{ x.classList.toggle('zeit-live', on.includes(k)); if(k === 'usurper') x.classList.toggle('ab-sk', on.includes(k)); })); }
}
function fx1206Pip(el, kind){ if(!el || !el.querySelector) return null; for(const k of FX1206[kind].sk){ const p = el.querySelector(k[0] === '.' ? k : `[data-sk="${k}"]`); if(p) return p.closest('.abadge') || p; } return null; }
function vfx7Draws(){ return fxAtLeast('med') && !reducedMotion() && !!document.body.animate && !document.hidden; }
function vfx1207Round(ev){
  const m = matchState; if(!ev || ev.type !== 'roundStart' || !m || m.testKit || m.over || !vfx7Draws()) return;
  const ids = m._vfx7 || (m._vfx7 = vfx7LooksFor(m)); if(!ids.length) return;
  const isMap = i=> /^map\d+$/.test(i), atmo = isMap(ids[0]) ? [ids[0]] : [], fields = ids.filter(i=> !isMap(i)), k = Math.max(0, (ev.round || 1) - 1), pick = [];
  for(let j = 0; j < Math.min(2, fields.length); j++) pick.push(fields[(k*2 + j) % fields.length]);
  const run = atmo.concat(pick.filter((v, i, a)=> a.indexOf(v) === i)), sp = Math.max(1, m.speedMult || 1);
  run.forEach((id, i)=> fx1206Later(()=>{ if(matchState !== m || !vfx7Draws()) return; const bf = document.getElementById('battlefieldEl'), r = bf && bf.getBoundingClientRect(); if(r && r.width) vfx7Burst(id, r, {level:fxLevel(), speed:sp, salt:ev.round | 0}); }, 250 + i*350/sp));
}
function vfx7Speed(){ return Math.max(1, (matchState && matchState.speedMult) || 1); }
function cd1FinaleHold(m){ const h = m && m._cd1Hold; if(!h) return Promise.resolve(); m._cd1Hold = null; return Promise.race([h, sleep(1500)]); }
function vfxcSkillVfx(ev){
  if(!ev || !vfx7Draws()) return; const fx = id=> (vfxcDef(id) || {}).effects || {}, T = ev.type;
  if(T === 'overwhelmHQ') vfxcLook('stampede', boardCardEl(ev.attUid), hqTileEl(ev.targetSide));
  else if(T === 'statusFx'){ if(ev.kind === 'momentum' || ev.kind === 'recoil' || ev.kind === 'bulwark') vfxcLook(ev.kind, boardCardEl(ev.attUid)); else if(ev.kind === 'shed' && ev.molt) vfxcLook('molting', boardCardEl(ev.attUid)); }
  else if(T === 'fieldTick' && ev.field === 'landslide') (ev.uids || []).slice(0, 3).forEach(u=> vfxcLook('landslide', boardCardEl(u)));
  else if(T === 'blindMiss'){ const e = fx(ev.attDefId); if(e.sunshy) vfxcLook('sunshy', boardCardEl(ev.attUid)); else if(e.purblind) vfxcLook('purblind', boardCardEl(ev.attUid)); }
  else if(T === 'play'){ const e = fx(ev.defId); if(e.pack || e.packLeader){ const mates = vfxcPackmates(ev.uid, ev.side), me = boardCardEl(ev.uid); if(me){ fx1206Later(()=>{ const m2 = mates.slice(0, e.packLeader ? 3 : 1); if(!m2.length) vfxcLook(e.packLeader ? 'packLeader' : 'pack', boardCardEl(ev.uid)); m2.forEach(o=> vfxcLook(e.packLeader ? 'packLeader' : 'pack', boardCardEl(ev.uid), o)); }, 450/vfx7Speed()); } } }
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
function vfxdStreak(el, impact){
  if(!el || !vfx7Draws()) return 0; const sp = vfx7Speed(), fall = Math.max(160, Math.min(impact || 380/sp, 380/sp)), t0 = Math.max(0, (impact || 0) - fall);
  vfx7Later(el, r=>{ const bf = document.getElementById('battlefieldEl'), top = bf ? bf.getBoundingClientRect().top : r.top - 240, x = r.left + r.width/2, y = r.top + r.height*.45, H = Math.max(40, y - top), L = Math.min(90, H*.5);
    const e = fx1206Node('vfxd-streak', x, y - L/2, [{transform:`translateY(${(-H).toFixed(0)}px)`, opacity:0}, {transform:`translateY(${(-H*.9).toFixed(0)}px)`, opacity:1, offset:.1, easing:'ease-in'}, {transform:'translateY(0)', opacity:1, offset:.9}, {transform:'translateY(0) scaleY(.15)', opacity:0}], fall/.9, t0, '', 'linear');
    e.style.height = L.toFixed(0) + 'px'; });
  return 1;
}
function av1CineSeen(){ try{ const a = JSON.parse(localStorage.getItem(AV1_CINE_SEEN_KEY) || '[]'); return new Set(Array.isArray(a) ? a : []); }catch(e){ return new Set(); } }
function recentOpponentsPanelHTML(){
  const list = loadRecentOpponents(), defs = getCardDefs();
  return `<div class="panel recent-opps"><h2>🕑 Decks you've fought recently</h2>
    <p class="panel-sub">Pick one to see how your active deck does against it over 1,000 simulated games — or load it into Deck B and tweak.</p>
    ${list.length ? `<div class="ro-list">${list.map((o,i)=>{ const top = Object.keys(o.deck).sort((a,b)=> o.deck[b]-o.deck[a]).slice(0,4).map(id=> defs[id] ? defs[id].icon : '').join('');
      return `<div class="ro-row"><span class="ro-res ${o.result||''}">${o.result==='win'?'W':o.result==='loss'?'L':'D'}</span>
        <span class="ro-name"><b>${escapeHtml(o.name||'Opponent')}</b><span class="ro-meta">${RECENT_OPP_MODE_LABEL[o.mode]||o.mode} · ${deckTotal(o.deck)} cards · ${top}</span></span>
        <button type="button" class="btn small primary" data-ro-sim="${i}">▶ Simulate vs my deck</button>
        <button type="button" class="btn small" data-ro-load="${i}">Load as Deck B</button></div>`; }).join('')}</div>`
      : `<div class="empty-hint">No fights yet — play a match and the opponent's deck shows up here.</div>`}
  </div>`;
}
function effectiveScoreColor(score){
  const clamp01 = x=> Math.max(0, Math.min(1, x));
  const lerp = (a,b,t)=> Math.round(a+(b-a)*t);
  const mix = (c1,c2,t)=> `rgb(${lerp(c1[0],c2[0],t)},${lerp(c1[1],c2[1],t)},${lerp(c1[2],c2[2],t)})`;
  const PINK=[219,39,119], GREEN=[22,163,74], RED=[220,38,38], BLACK=[23,23,23];
  if(score<25) return mix(PINK, GREEN, clamp01(score/25));
  if(score<=100) return mix(GREEN, RED, clamp01((score-25)/75));
  return mix(RED, BLACK, clamp01((score-100)/899));
}
function statSpan(text, cls){ return `<span class="${cls}">${text}</span>`; }
function forgeCountBadgeHTML(id){
  const n = ((typeof myCardCopies !== 'undefined' && myCardCopies[id]) || []).length; if(!n) return '';
  const tip = TX('ui.ux-copy-count-tip', {n, list: forgeCopyBreakdown(id)});
  return `<span class="ux-copy-count${n > 1 ? ' is-many' : ''}" data-ux-count="${escapeAttr(id)}" tabindex="0" role="note" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">×${n}</span>`;
}
function forgeReady(id){ const L = getCardLevel(id); if(PROMOTION_PAGE_LIVE && promotionTargets(id).length && L >= Math.max(1, Number((getCardDefs()[id]||{}).promoteAt)||3) && myCurrencies.gold >= PROMOTE_COST.gold && myCurrencies.dust >= PROMOTE_COST.dust) return true; if(L < 10 && L >= playerLevelCap(id)) return false;   return L < 10 ? canAffordLevelUp(L, id) : (limitBreakState(id).ok || (nextPrestigeTier(id) ? canAffordPrestige(id) : false)); }
function scaleTrailFinaleSoon(){
  if(scaleTrailFinaleTimer || typeof document === 'undefined') return;
  const tick = ()=>{ scaleTrailFinaleTimer = null; if(!scaleTrailClaimable()) return;
    if(!scaleTrailScreenFree()){ scaleTrailFinaleTimer = setTimeout(tick, 1000); return; }
    playDialogue('scale_trail_finale', {expand:true, force:true, onDone: ()=>{ const res = claimScaleTrailFinale(); if(res) showScaleTrailReward(res); }}); };
  scaleTrailFinaleTimer = setTimeout(tick, 2500);
}
function scaleTrailTabShown(){ try{ return scalesFound().length > 0 || (typeof adminModeEnabled !== 'undefined' && !!adminModeEnabled); }catch(e){ return false; } }
function scaleTrailJournalHTML(){
  const f = loadDialogueFlags(), defs = getCardDefs(), total = DRAGON_SCALE_NODES.length;
  const found = DRAGON_SCALE_NODES.filter(n=> f[scaleFlagKey(n)]).length, done = found >= total, rewarded = !!f[SCALE_TRAIL_DONE_FLAG];
  const rw = SCALE_TRAIL_FINALE_REWARD || {}, rd = rw.card ? defs[rw.card] : null;
  const mapName = id=>{ const m = (typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : []).find(x=> x.id === id); return m ? m.name : ''; };
  const rows = DRAGON_SCALE_NODES.map((n, i)=>{
    if(f[scaleFlagKey(n)]){ let where = mapName(n.map); try{ const fn = findConquestNode(n.map, n.key); if(fn) where = `${skirmishCode(n.map, n.key)} ${fn.node.name} · ${fn.map.name}`; }catch(e){}
      return `<li class="st-entry is-found"><span class="st-ico" aria-hidden="true">🐉</span><div class="st-body"><b class="st-where">${escapeHtml(where)}</b><p class="st-line">${escapeHtml(n.line)}</p></div></li>`; }
    return `<li class="st-entry"><span class="st-ico" aria-hidden="true">❔</span><div class="st-body"><b class="st-where">Scale ${i + 1}: not found yet</b><p class="st-hint">${escapeHtml(n.hint || mapName(n.map))}</p></div></li>`;
  }).join('');
  const chip = !done ? '<span class="er-rw-chip" title="Find all eight to learn what it is">❔ Something old and warm</span>'
    : `<span class="er-rw-chip">${rd ? `${rd.icon || '🎁'} ${escapeHtml(rd.name)}` : '🎁 A reward'}</span>`;
  const when = rewarded ? (()=>{ try{ return new Date(f[SCALE_TRAIL_DONE_FLAG]).toLocaleDateString(undefined, {day:'numeric', month:'short'}); }catch(e){ return ''; } })() : '';
  const foot = rewarded ? `<span class="er-meta">Finished${when ? ' ' + escapeHtml(when) : ''}. The dragons are only sleeping.</span>`
    : done ? '<span class="er-meta">All eight found</span><button type="button" class="er-seal" data-scale-claim="1">🎁 Claim reward</button>'
    : `<span class="er-meta">${TX('ui.rw-scale-meta', {emblem: rankEmblemHTML('S', 'rw-mini rw-inline')})}</span>`;
  return `<p class="qn-sub">${TX('ui.rw-scale-sub', {emblem: rankEmblemHTML('S', 'rw-mini rw-inline')})}</p>
    <div class="qn-cork er-cork"><section class="qn-board er-board st-board">
      <article class="er-writ st-writ ${done && !rewarded ? 'is-ready' : ''} ${rewarded ? 'is-done' : ''}">
        <header class="er-band"><span class="er-kind">🐉 Hidden trail</span><span class="er-status">${rewarded ? 'Complete' : done ? 'Done: claim it' : 'In progress'}</span></header>
        <div class="er-top"><span class="er-portrait" aria-hidden="true"><span>🐉</span></span>
          <div class="er-titles"><h3 class="er-title">The Scale Trail</h3><div class="er-by">Eight scales, one dragon</div></div></div>
        <div class="er-prog" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${found}" aria-label="Dragon Scales found"><span class="er-bar"><span style="width:${Math.round(found/total*100)}%"></span></span><b>${found}<small>/${total}</small></b></div>
        <ol class="st-list">${rows}</ol>
        <div class="er-reward"><span class="er-k">Reward</span><span class="er-rw-chips">${chip}</span></div>
        <footer class="er-foot">${foot}</footer>
      </article>
    </section></div>`;
}
function canCraftCard(id){ return !craftNeedsHeld(id); }
function ticketedDungeonDropChance(kind){ return Math.min(DROP_CHANCE_CAP, Math.round(DROP_CHANCE_PER_ENERGY * fightDropEnergy(kind) * 10000) / 10000); }
function res3ForgeLockedTabHTML(k){ const m = FORGE_MODES[k] || {}; return `<button type="button" role="tab" class="chip forge-mode res3-forge-locked" aria-disabled="true" aria-selected="false" aria-label="${escapeAttr(TX('ui.res3-forge-locked'))}" title="${escapeAttr(TX('ui.res3-forge-locked'))}">${m.icon || ''} <b aria-hidden="true">?</b> <span aria-hidden="true">🔒</span></button>`; }
function btnCostHTML(cost, extra){
  cost = cost || {}; const defs = getCardDefs(), parts = [];
  const part = (glyph, need, have, label)=>{ if(!need) return; const short = have < need; parts.push(`<span class="bc ${short ? 'is-short' : ''}" title="${escapeAttr(label)}: need ${need}, you have ${have}">${glyph} ${need}</span>`); };
  part(CURRENCY_META.blossoms.glyph, cost.blossoms, myCurrencies.blossoms||0, TX('ui.econ1-blossoms'));
  part(mapleLeafIconHTML(), cost.gold, myCurrencies.gold||0, 'Maple Leaves');
  part('✨', cost.dust, myCurrencies.dust||0, 'Magic Dust');
  part('🦴', cost.kibble, myCurrencies.kibble||0, 'Kibble');
  part('🍂', cost.gems, myCurrencies.gems||0, 'Gold Leaves');
  part(CURRENCY_META.metal.glyph, cost.metal, myCurrencies.metal||0, TX('ui.econ3-metal'));
  Object.entries(cost.mats||{}).forEach(([id, n])=>{ if(defs[id]) part(defs[id].icon, n, ownedCount(id), defs[id].name); });
  (extra||[]).forEach(x=> part(x.icon, x.need, x.have, x.label));
  return parts.length ? `<span class="btn-cost"><span class="bc-sep" aria-hidden="true">·</span>${parts.join('')}</span>` : '';
}
function refineAnvilHTML(id, sel){
  const i = forgeRefineIdx(id), copy = (myCardCopies[id]||[])[i], r = copyRefineRank(copy), next = REFINE_LADDER[r+1];
  const nowCls = copyFinishClass(sel, copy) + (copy && copy.shiny ? ' is-shiny' : '');
  const ladder = REFINE_LADDER.map((st, k)=> `<span class="rf-step ${k<=r?'on':''} ${k===r+1?'next':''}" title="${escapeAttr(st.label)}">${escapeHtml(st.label)}</span>`).join('<i aria-hidden="true">›</i>');
  return `
    <div class="anvil-stage refine-stage" id="anvilStage">
      <div class="forge-glow" aria-hidden="true"></div>
      ${''  }
      <div class="forge-preview-wrap">${cardTileHTML(sel, {size:'full', extraClass:'forge-preview ' + nowCls})}</div>
      ${next ? `<span class="rf-arrow" aria-hidden="true">→</span><div class="forge-preview-wrap rf-next">${cardTileHTML(sel, {size:'full', extraClass:'forge-preview ' + copyFinishClass(sel, {foil:true, finish:next.key}) + (copy && copy.shiny ? ' is-shiny' : '')})}</div>` : ''}
    </div>
    <h3 class="forge-name">${escapeHtml(sel.name)}${copy && copy.shiny ? ' <span class="forge-prestige-tag">✦ Shiny</span>' : ''}</h3>
    ${forgeCopyPickerHTML(id)}
    <div class="rf-ladder" aria-label="Finish ladder">${ladder}</div>
    <p class="forge-note">${(myCardCopies[id]||[]).length > 1 ? escapeHtml(TX('ui.fg-finish-this-copy', {n:(myCardCopies[id]||[]).length})) : escapeHtml(TX('ui.fg-finish-only-copy'))} ${copy && copy.shiny ? 'It stays Shiny.' : ''}</p>
    ${next ? `
      ${refineStepOpen(next) ? '' : `<p class="forge-note">${escapeHtml(TX('ui.finish11-locked', {finish: _t(next.label), n: next.map}))}</p>`}
      <button type="button" class="btn primary forge-act" id="forgeRefineBtn" ${canAffordCost(next.cost) && refineStepOpen(next) ? '' : 'aria-disabled="true"'}>✨ <span class="fg-refine-verb">${escapeHtml(TX('ui.fg-refine-name'))}</span> → <span>${escapeHtml(_t(next.label))}</span>${btnCostHTML(next.cost)}</button>
    ` : `<p class="forge-note forge-done">The finest finish there is. 🏆</p>`}`;
}
function cobbleSay(key){ try{ playDialogue('forge_cobble_' + key, {force:true}); }catch(e){} }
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
function homeTrayHTML(places){
  const sp = {arena: 'arena', raid: 'raid', dungeon: 'dungeon', camp: 'nest', shop: 'market', forge: 'forge'};
  return `<nav class="hv2-tray" aria-label="${escapeAttr(TX('ui.uiux1c-places'))}">${places.map(p=> `<button type="button" class="hv2-place" ${p.id ? `id="${p.id}"` : `data-hometab="${p.tab}"`} aria-label="${escapeAttr(p.label)}" title="${escapeAttr(p.label)}">${areaSpriteHTML(sp[p.art], p.ico)}</button>`).join('')}<button type="button" class="hv2-place hv2-more" id="homeMoreBtn" aria-label="${escapeAttr(TX('ui.uiux1a-more'))}" title="${escapeAttr(TX('ui.uiux1a-more'))}"><span aria-hidden="true">⋯</span></button></nav>`;
}
function homeVillageHTML(rejoin){
  const nf = homeNextFight(), n = nf && nf.node, p = loadConquestProgress(); let face = '⚔️', cost = 0, can = true, act;
  if(nf){ cost = n.virtual || n.pro ? 0 : fightEnergyCost(nf.map, n); can = currentEnergy() >= cost; face = n.icon || face;
    try{ const id = conquestDeckRevealed(nf.map, n, p) || leadersShownFor(n, nf.map.id).length ? skirmishLeadersOf(n, nf.map.id)[0] || nodeShowcaseId(n) : null, d = id && getCardDefs()[id]; if(d && d.art) face = cardIcoHTML(d); }catch(e){} }
  if(rejoin) act = `<button type="button" class="vl-go" id="homeRejoinBtn">${escapeHtml(_t('Continue'))} ▶️</button>`;
  else if(nf) act = `<button type="button" class="vl-go" id="homeFightBtn" data-energy-cost="${cost}"${can ? '' : ' aria-disabled="true"'} aria-label="${escapeAttr(_t('Fight') + ' · ' + cost + '⚡')}">${escapeHtml(_t('Fight'))} ⚔️ <span>${cost}⚡</span></button>`;
  else act = `<button type="button" class="vl-go" data-hometab="play">${escapeHtml(_t('Play'))} ⚔️</button>`;
  const small = rejoin ? '' : nf ? TX('ui.vl-at', {n: mapNumberOf(nf.map.id), i: nf.done + 1, m: nf.map.nodes.filter(x=> x.kind !== 'tutorial').length}) : '', name = rejoin || (nf ? n.name : TX('ui.vl-road'));
  return `<div class="vl"><div class="vl-view"><div class="vl-world"></div></div><button type="button" class="vl-plate" id="vlAge" aria-haspopup="dialog">${escapeHtml(TX('ui.vl-age-' + villageStage()))}</button>
    <section class="vl-dock" aria-label="${escapeAttr(TX('ui.uiux1c-next'))}"><span class="vl-foe" aria-hidden="true">${face}</span><p>${small ? `<small>${escapeHtml(small)}</small>` : ''}<b>${escapeHtml(name || '')}</b></p>${act}</section></div>`;
}
function loadItems(){
  let o = null; try{ o = JSON.parse(localStorage.getItem(ITEMS_KEY)||'null'); }catch(e){}
  if(!o || typeof o !== 'object') o = {counts:{}, day:null};
  o.counts = o.counts || {};
  if(featureUnlockedSafe('fieldkit') && o.day == null){ Object.entries(ITEM_REFILL).forEach(([id, n])=>{ o.counts[id] = Math.min(ITEM_CAP, (o.counts[id]||0) + 2*n); }); o.day = 'starter'; saveItems(o); }
  return o;
}
function raidTicketAffordable(){ return (myCurrencies.gold||0) >= RAID_TICKET_ITEM_COST.gold && (myCurrencies.gems||0) >= RAID_TICKET_ITEM_COST.gems; }
function raidTicketItemIcon(){ return '<span class="rk-tk-ico">🎫<i aria-hidden="true">🐙</i></span>'; }
function raidTicketItems(){ try{ return Math.max(0, Math.floor(Number(localStorage.getItem(RAID_TICKET_ITEM_KEY)) || 0)); }catch(e){ return 0; } }
function useRaidTicketItem(){
  if(raidTicketsHeld() < 1) return false;
  settleRaidPoints(); if(raidBonusTickets() > 0) addRaidBonusTickets(-1); else addRaidTicketItems(-1);
  myCurrencies.raidPoints = (Number(myCurrencies.raidPoints) || 0) + 1;
  if(myCurrencies.raidPoints >= RAID_POINTS_MAX) myCurrencies.raidPointsUpdatedAt = new Date().toISOString();
  saveCurrencies();
  return true;
}
function shopRaidTicketSoldDay(){ try{ return Number(localStorage.getItem(RAID_TICKET_SHOP_KEY)); }catch(e){ return NaN; } }
function useItem(id){
  const m = matchState; if(!itemsUsableIn(m)) return false;
  const why = itemBlockReason(id, m);
  if(why){ if(why !== 'none' && why !== 'used'){ battleToast(why, 'warn'); try{ SoundKit.deny(); }catch(e){} } return false; }
  const o = loadItems();
  const me = m.players[1], E = m.engine, d = ITEM_DEFS[id];
  const packBtn = document.getElementById('hudPackBtn'), from = packBtn ? packBtn.getBoundingClientRect() : null;
  const r = {n:0, k:0, dead:0}; let targetUids = [], targetEls = [], deaths = [];
  if(id === 'draught'){ r.old = me.hq.hp; const h = Math.min(5, me.hq.maxHp - me.hq.hp); me.hq.hp += h; r.n = h; if(m.displayHqHp) m.displayHqHp.A = me.hq.hp; }
  else if(id === 'kindling'){ if(E.addLumber) E.addLumber(me, 1); else me.lumber = (me.lumber||0) + 1; r.n = 1; }
  else if(id === 'scoutmap'){ const h0 = me.hand.length; E.draw(me, 2, 'A', m.stats, []); r.n = Math.max(0, me.hand.length - h0); }
  else if(id === 'firepot'){ const foes = E.allBoardCards(m.players[2]).filter(c=> c.hp > 0 && !c.cageOf);
    targetUids = foes.map(t=> t.uid); r.k = foes.length;
    r.hit = {}; foes.forEach(t=>{ const d = E.damageCardFlat(t, 3, 'heat'); r.hit[t.uid] = {d, mods: E.hitModsFor ? E.hitModsFor(t.uid) : null}; });
    E.removeDeadCards(m.players, m.sideOf, {}, m.stats, deaths); r.dead = deaths.filter(ev=> ev.type === 'death').length; }
  else if(id === 'honeycake'){ const mine = E.allBoardCards(me).filter(c=> c.hp > 0 && c.hp < c.maxHp);
    r.per = {}; mine.forEach(c=>{ const h = Math.min(2, c.maxHp - c.hp); c.hp += h; r.n += h; r.per[c.uid] = h; }); targetUids = mine.map(c=> c.uid); r.k = mine.length; }
  else if(id === 'whetstone'){ const mine = E.allBoardCards(me).filter(c=> c.hp > 0 && !c.cageOf); mine.forEach(c=>{ c.inspired = (c.inspired||0) + 1; }); targetUids = mine.map(c=> c.uid); r.k = mine.length; }
  else if(id === 'caltrops'){ const w = E.allBoardCards(m.players[2]).filter(c=> c.hp > 0 && (c.wait||0) > 0); w.forEach(c=>{ c.wait += 1; }); targetUids = w.map(c=> c.uid); r.k = w.length; }
  o.counts[id] -= 1; saveItems(o); m.itemsUsed = kitUsesUsed(m) + 1;
  if(kitSpent(m)){ m.kitSpentAt = Date.now(); setTimeout(()=>{ if(matchState === m){ try{ document.getElementById('packPop')?.remove(); renderHUD(); }catch(e){} } }, KIT_FADE_MS + 60); }
  try{ SoundKit.pickup(); }catch(e){}
  try{ renderHUD(); }catch(e){}
  if(id === 'draught') try{ updateHqHpDisplay('A', r.old); }catch(e){}
  const pb = document.getElementById('hudPackBtn'); if(pb && !kitSpent(m)){ pb.classList.remove('is-bump');   void pb.offsetWidth; pb.classList.add('is-bump'); setTimeout(()=> pb.classList.remove('is-bump'), 520); }
  if(targetUids.length) targetEls = targetUids.map(u=> boardCardEl(u)).filter(Boolean);
  else if(id === 'draught') targetEls = [hqTileEl('A')].filter(Boolean);
  else if(id === 'kindling') targetEls = [document.getElementById('hudLumberPill') || hqTileEl('A')].filter(Boolean);
  else if(id === 'scoutmap') targetEls = [document.getElementById('handStrip')].filter(Boolean);
  const targets = targetEls.map(el=> ({el, rect: el.getBoundingClientRect(), uid: el.dataset ? el.dataset.uid : null}));
  const land = ()=>{ if(matchState !== m) return; itemLanded(m, id, r, targets, deaths); };
  const flyMs = itemFlight(id, from, targets.map(t=> t.rect));
  if(flyMs > 0) setTimeout(land, flyMs); else land();
  return true;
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
function wildpathsOpen(){
  try{ const m20 = mainConquestMaps()[WILDPATH_FROM_MAP - 1]; if(!m20) return false; const key = mapRewardNodeKey(m20);
    return !!key && (loadConquestProgress().completed || []).includes(conquestNodeId(m20.id, key)); }catch(e){ return false; }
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
function grantBeer(n){ const have = myCurrencies.beer||0, add = Math.max(0, Math.min(n, BEER_CAP - have)); if(add > 0){ myCurrencies.beer = have + add; saveCurrencies(); } return add; }
function settleWeeklyBeer(){ try{ if(!featureUnlockedSafe('tavern')) return 0; const wk = weekKey(); if(localStorage.getItem(BEER_WEEK_KEY) === wk) return 0; localStorage.setItem(BEER_WEEK_KEY, wk); return grantBeer(1); }catch(e){ return 0; } }
function tavernWeek(){ const wk = weekKey(); let st = null; try{ st = JSON.parse(localStorage.getItem(TAVERN_WEEK_KEY) || 'null'); }catch(e){}
  if(!st || st.wk !== wk || !Array.isArray(st.ids)) st = {wk, ids:[], taken:[]};
  if(st.ids.length < 3){
    const weight = id=> (myCardCopies[id]||[]).length ? TAVERN_OWNED_WEIGHT : 1;
    const draw = tavernRecruitPool().filter(id=> !st.ids.includes(id)).map(id=> [-Math.log(((hashStr(wk + ':' + id) >>> 0) % 1000003 + 1) / 1000004) / weight(id), id]).sort((a, b)=> a[0] - b[0]);
    const add = draw.slice(0, 3 - st.ids.length).map(x=> x[1]);
    if(add.length){ st.ids = st.ids.concat(add); try{ localStorage.setItem(TAVERN_WEEK_KEY, JSON.stringify(st)); }catch(e){} }
  }
  return st;
}
function markDeckDirty(){ if(!deckDirty){ deckDirty = true; } refreshDeckSaveBar(); }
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
function bwAsk(text, okLabel){ const t = String(text), i = t.search(/[?.!]\s/); return bwConfirm({title: i < 0 ? t : t.slice(0, i + 1), body: i < 0 ? '' : t.slice(i + 2), okLabel, centre: true}); }
function bwSheetClose(){ if(bwSheetCur) bwSheetCur(); }
function bwCopy(text, okText){ const bad = ()=> bwTextDialog({title: TX('ui.modesweep1-copy-title'), value: text, readonly: true}); try{ navigator.clipboard.writeText(text).then(()=> showToast(okText, 'ok'), bad); }catch(e){ bad(); } }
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
function shopCurrencyRowInnerHTML(){
  return ['gold','gems'].map(k=> currencyPillHTML(k, 'forge-cur-'+k)).join('');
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
function backBtnHTML(id, label){ return `<button type="button" class="pb-back" id="${id}" title="${escapeAttr(label)}" aria-label="${escapeAttr(label)}">${PB_BACK_SVG}</button>`; } function handVarSet(k, v){ if(handVars[k] === v) return false; handVars[k] = v; document.querySelectorAll('.bottom-play-row').forEach(r=> r.style.setProperty(k, v)); return true; }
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
function saveNestState(n){ try{ localStorage.setItem(NEST_KEY, JSON.stringify(n)); }catch(e){} }
function nurseMasteryParts(id){
  const d = getCardDefs()[id]; if(!d) return null; const e = d.effects || {};
  const rarity = sbRarityRank(d.rarity || 'common');
  const level = d.hero ? Math.floor((Number(d.heroLevel)||1) / 10) : (typeof getCardLevel === 'function' ? getCardLevel(id) : 0);
  const leader = e.leader ? 1 : 0, nursing = e.nursing ? 5 : 0, base = rarity + level + leader + nursing, bonus = base >= 10 ? 3 : 0;
  return {rarity, level, leader, nursing, base, bonus, total: base + bonus};
}
function nurseEligible(id){ const d = getCardDefs()[id]; if(!d || d.token || d.test) return false; return id === 'wandering-traveller' || RARITY_TIER_BANDS.indexOf(d.rarity||'common') >= RARITY_TIER_BANDS.indexOf('unique'); }
function eggKindForNode(node){
  const defs = getCardDefs(), tally = {};
  Object.entries((node && node.deck) || {}).forEach(([id, k])=>{ const d = defs[id]; if(d) Object.keys(EGG_KINDS).forEach(t=>{ if(t!=='woodland' && NEST_TYPES[t] && NEST_TYPES[t].test(d)) tally[t] = (tally[t]||0) + k; }); });
  return Object.keys(tally).sort((a,b)=> tally[b]-tally[a])[0] || 'woodland';
}
function grantEggCardFor(kind){ const id = 'egg-' + (EGG_KINDS[kind] ? kind : 'woodland'); try{ if(!getCardDefs()[id] || myUnlockedCardIds.has(id)) return false; unlockCardForPlayer(id, 'nest'); try{ showToast(TX('toast.new-card-it-cracks-open-on', {v1: getCardDefs()[id].name, v2: eggKindLabel(getCardDefs()[id])}), 'ok'); }catch(e){} return true; }catch(e){ return false; } }
function nurtureShortfall(id){ const c = nurtureCostFor(id), names = {kibble:'Kibble', dust:'Dust', gold:'Maple Leaves'};
  return Object.keys(c).filter(k=> (myCurrencies[k]||0) < c[k]).map(k=> `${c[k] - (myCurrencies[k]||0)} more ${names[k]}`); }
function renderNest(){
  const root = document.getElementById('view-nest');
  const defs = getCardDefs();
  if(nestTab === 'recruits'){ nestTab = 'eggs'; nestOpenYoungOnce = true; }
  if(nestTab !== 'upgrades') nestTab = 'eggs';
  const ground = NEST_GROUNDS[nestState().ground] ? nestState().ground : 'meadow', art = g=> `url(${artUrl('battlefields/' + NEST_GROUNDS[g][0])})`;
  root.style.setProperty('--ground', art(ground));
  root.innerHTML = `<div class="panel"><h2 class="sr-only">🪺 The Nest</h2>
      <div class="nest-top">${neWalletHTML(['gold', 'dust', 'kibble'])}<div class="nest-grounds">${Object.keys(NEST_GROUNDS).map(g=> `<button type="button" data-ground="${g}" aria-pressed="${g === ground}" aria-label="${escapeAttr(TX(NEST_GROUNDS[g][1]))}" title="${escapeAttr(TX(NEST_GROUNDS[g][1]))}" style="background-image:${art(g)}"></button>`).join('')}</div></div>
      ${facilityTabsHTML('nest', nestTab, [['eggs', '🪺 ' + TX('ui.ne-nest-tab-hatchery')], ['upgrades', '⬆️ ' + TX('ui.upgrades-tab')]])  }
      ${nestTab === 'upgrades' ? `<div class="facility-upgrades" id="nestUpgradesTab">${staminaPanelHTML('nest')  }${nestBuildRowHTML()}</div>` : nestKeeperHTML()}
      <!-- 2026-10-12 (user: "The disenchant extras button shouldnt exist anywhere but the forge"): moved to the Forge. -->
    </div>
    <div class="grid-view" id="nestGrid" hidden></div>`;
  root.querySelectorAll('[data-ground]').forEach(b=> b.onclick = ()=>{ const s = nestState(); s.ground = b.dataset.ground; saveNestState(s); renderNest(); });
  if(nestTab === 'upgrades'){ wireStamina(root, renderNest); root.querySelectorAll('[data-nest-build]').forEach(b=> b.onclick = ()=>{ const r = buildNextNest();
    if(r === 'ok'){ try{ SoundKit.unlockChime && SoundKit.unlockChime(); }catch(e){} renderNest(); showToast(TX('toast.a-new-nest-is-built', {open: nestSlotsOpen()}), 'ok'); }
    else { denyShake(b); showToast(TX('toast.not-enough-to-build-this-nest'), 'warn'); } }); return; }
  wireStamina(root, renderNest);
  { const nb = root.querySelector('#nestNurseBtn'); if(nb) nb.onclick = openNursePicker; }
  root.querySelectorAll('[data-nest-empty]').forEach(b=> b.onclick = ()=> openNestPicker(+b.dataset.nestEmpty));
  root.querySelectorAll('[data-nest-locked]').forEach(b=> b.onclick = ()=> nestLockedPing(b));
  if(nestOpenYoungOnce){ nestOpenYoungOnce = false; setTimeout(()=> openNestPicker(null, 'young'), 120); }
  root.querySelectorAll('[data-nest-build]').forEach(b=> b.onclick = ()=>{ const r = buildNextNest();
    if(r === 'ok'){ try{ SoundKit.unlockChime && SoundKit.unlockChime(); }catch(e){} renderNest(); showToast(TX('toast.a-new-nest-is-built', {open: nestSlotsOpen()}), 'ok'); }
    else { denyShake(b); showToast(TX('toast.not-enough-to-build-this-nest'), 'warn'); } });
  root.querySelectorAll('[data-nurture]').forEach(b=> b.onclick = ()=>{ if(b.getAttribute('aria-disabled')==='true'){ denyShake(b); return; }
    const id = finishNurture(b.dataset.nurture); if(!id) return; renderNest(); try{ SoundKit.unlockChime && SoundKit.unlockChime(); }catch(e){}
    const d = getCardDefs()[id] || {}; showToast(TX('toast.grew-to-level-1', {v1: d.name || 'Your card'}), 'ok'); });
  if(nestNurturePrefill) setTimeout(openNestPicker, 200);
  root.querySelectorAll('[data-egg]').forEach(b=> b.onclick = ()=>{ if(b.getAttribute('aria-disabled')==='true'){ denyShake(b); return; }
    const egg = nestState().eggs.find(e=> e.id === b.dataset.egg), icon = egg ? (egg.kind === 'baby' ? (NEST_TYPES[nestItemType(egg)]||{}).icon : (EGG_KINDS[egg.kind]||{}).icon) : '🥚';
    const pic = egg ? nestPicHTML(nestPicDef(egg), '') : '', id = hatchEgg(b.dataset.egg); if(id){ renderNest(); hatchRevealVfx(id, pic || escapeHtml(icon || '🥚')); } });
}
function packPoolOf(d){ const src = cardSourceOf(d); if(src.kind==='pack' && !isBasicPackSource(src)) return parseInt(src.tier, 10) || 1; return basicPackTierOf(d); }
function loadFactionPacks(){ const out = {}; try{ const o = JSON.parse(localStorage.getItem(FACTION_PACKS_KEY) || '{}'); Object.keys(FACTION_PACKS).forEach(k=> out[k] = Math.max(0, (o[k]|0))); }catch(e){ Object.keys(FACTION_PACKS).forEach(k=> out[k] = 0); } return out; }
function grantTrackCards(why, extraPool){
  const out = [];
  [extraPool || factionTrackPool(), baseTrackPool()].forEach(pool=>{ const id = trackPick(pool); if(!id) return; const before = copiesOwned(id); unlockCardForPlayer(id, why || 'progressTrack'); if(copiesOwned(id) > before) out.push(id); });
  return out;
}
function factionRarityKey(r){ r = r || 'common'; if(r === 'starter') return 'common'; if(FACTION_RARITY_GATES[r] && r !== 'high') return r; return roadRarityStep(r) >= roadRarityStep('unique') ? 'high' : (FACTION_RARITY_GATES[ROAD_RARITY_ALIAS[r]] ? ROAD_RARITY_ALIAS[r] : 'common'); }
function factionTrackPick(ids, rnd, ctx, weightOf){
  rnd = rnd || Math.random; const defs = getCardDefs();
  let pool = ids.filter(id=> defs[id] && !isEquipmentDef(defs[id]) && !isEasterEgg(defs[id]) && factionRarityOpen(defs[id].rarity, ctx));
  if(!pool.length) return null;
  const map = ctx && ctx.map != null ? ctx.map : trackMapReached();
  if(map <= PLAIN_REWARDS_UPTO_MAP){ const plain = pool.filter(id=> isPlainCard(defs[id])); if(plain.length) pool = plain; }
  const own = id=> ctx && ctx.owned ? (ctx.owned[id] || 0) : copiesOwned(id);
  const w = id=> (FACTION_RARITY_WEIGHT[factionRarityKey(defs[id].rarity)] || 1) * (own(id) ? 1 : FACTION_NEW_CARD_WEIGHT) * Math.max(0, weightOf ? +weightOf(id) || 0 : 1);
  const tot = pool.reduce((t, id)=> t + w(id), 0); if(!(tot > 0)) return null;
  let r = rnd() * tot; for(const id of pool){ r -= w(id); if(r <= 0) return id; } return pool[pool.length - 1];
}
function factionMilestone(node){ return !!(node && node.ender && (FACTION_REWARD_TRACK.milestone | 0) > 0); }
function faction2TrackAt(step, choice){
  choice = choice || faction2Choice(); const out = [];
  FACTION2_TRACK.otters.forEach(([k], p)=>{ if(String(k) !== String(step)) return;
    const side = choice === 'both' ? (p % 2 ? 'hummingbirds' : 'otters') : choice, e = (FACTION2_TRACK[side] || [])[choice === 'both' ? Math.floor(p / 2) : p]; if(e) out.push({side, id: e[1], step: k}); });
  return out;
}
function faction2Reached(st){
  let hi = -1, tut = 0;
  try{ const p = loadConquestProgress(); mainConquestMaps().forEach((m, i)=>{ const k = mapRewardNodeKey(m); if(k && (p.completed || []).includes(conquestNodeId(m.id, k))) hi = Math.max(hi, i); }); }catch(e){}
  if(st && st.trackTo != null) hi = st.trackTo;
  try{ const o = JSON.parse(localStorage.getItem(TUT_FACTION_RW_KEY) || '{}') || {}; tut = (hi >= 0 || loadTutorial2Done() || Array.isArray(o[2])) ? 2 : (loadTutorialDone() || Array.isArray(o[1])) ? 1 : 0; }catch(e){}
  return {tut, hi};
}
function faction2TrackAhead(r, choice){ r = r || faction2Reached(); const out = []; FACTION2_TRACK.otters.forEach(([step])=>{ if(!faction2StepDone(step, r)) out.push(...faction2TrackAt(step, choice)); }); return out; }
function factionTier(st){ st = st || loadFactionPool(); let t = 0; FACTION_TIER_AT.forEach(n=>{ if(st.collected >= n) t++; }); return t; }
function faction2OwnDraw(st, rnd, taken){ return faction2Draw(st, [].concat(...faction2OwnSides().map(faction2SideIds)), rnd, null, null, taken); }
function itemRewardTokens(node){ return ((node && node.rewardTokens) || []).filter(t=> REWARD_TOKENS[t] && REWARD_TOKENS[t].item); }
function grantItemRewardTokens(node){ const out = []; itemRewardTokens(node).forEach(t=>{ try{ REWARD_TOKENS[t].run(); out.push(t); }catch(e){} }); return out; }
function advanceJourney(mapId, nodeKey){
  if(!journeysOpen()) return null;
  const k = journeyStepFor(mapId, nodeKey); if(!k) return null;
  const j = SUBFACTION_JOURNEYS[k], st = loadJourneys(), n = (st[k]|0) + 1; st[k] = n; saveJourneys(st);
  const cards = grantTrackCards('journey', subfactionTrackPool(k));
  const done = n >= j.steps.length; if(done && j.ends) collectSubfaction(k);
  return {journey:k, step:n, done, cards};
}
function deckBaseCardIds(){ const defs = getCardDefs(); return Object.keys(myDeckCounts||{}).filter(id=> (myDeckCounts[id]|0) > 0 && isBaseCardDef(forgeBaseDef(id) || defs[id])); }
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
function res4TrailPayChallenges(st, q){
  q = q || loadQuestState();
  (st.ch || []).forEach(id=>{ const c = TRAIL_CHALLENGES.find(x=> x.id === id); if(!c || st.chPaid.includes(id) || res4TrailChallengeProgress(c, q) < c.goal) return;
    st.chPaid.push(id); res4TrailEarn(st, TRAIL_CH_POINTS, 'ui.res4-why-ch', {name: res4TrailChallengeLabel(c)}); });
}
function profileHeroHTML(){
  const av = loadAvatar(), L = playerLevelInfo();
  const name = myProfile ? myProfile.name : 'Guest';
  return `<section class="pf-hero" ${ui16LookAttrs(av)  }>${cos2DecoHTML(av)  }
    <button type="button" class="pf-avatar-btn" id="pfAvatarBtn" title="${escapeAttr(TX('ui.ui16-edit-card'))}" aria-label="${escapeAttr(TX('ui.ui16-edit-card'))} (${escapeAttr(avatarTitleLabel(av))})">
      <span class="pf-title">${escapeHtml(avatarTitleLabel(av))}</span>
      <span class="pf-avatar">${avatarHTML(av, 104)}</span>
      <span class="pf-edit" aria-hidden="true">✏️</span>
    </button>
    <div class="pf-who">
      <h2 class="pf-name ui16-name">${ui16NameHTML(av, name)}</h2>
      ${cloudCardAdmin ? '<span class="admin-badge">🛡 Admin</span>' : ''}
    </div>
    <div class="pf-rank" title="${escapeAttr(_t('Ranking'))}">
      <span class="conquest-rank-badge">🏅 ${escapeHtml(rankLabel('collection'))}</span>
    </div>
    ${cos2StripHTML()  }
  </section>`;
}
async function ui17CloudReset(client, uid){
  const failed = [];
  if(!client || !uid) return failed;
  const run = async (label, q)=>{ try{ const r = await q; if(r && r.error) failed.push(label); }catch(e){ failed.push(label); } };
  const now = new Date().toISOString();
  await Promise.all([
    run('player_card_unlocks', client.from('player_card_unlocks').delete().eq('profile_id', uid)),
    run('player_decks', client.from('player_decks').delete().eq('profile_id', uid)),
    run('match_history', client.from('match_history').delete().eq('profile_id', uid)),
    run('player_currencies', client.from('player_currencies').update(Object.assign({}, UI17_NEW_CURRENCIES, {raid_points_updated_at: now, updated_at: now})).eq('profile_id', uid)),
    run('profiles', client.from('profiles').update({display_name: 'Woodland Warrior'}).eq('id', uid)),
    run('player_progress', client.from('player_progress').update({data: {bw_progress_shrink_ok: '1'}, updated_at: now}).eq('profile_id', uid)),
  ]);
  try{ await client.from('player_currencies').update({raid_shards: {}}).eq('profile_id', uid); }catch(e){}
  try{ await client.from('player_currencies').update({blossoms: 0}).eq('profile_id', uid); }catch(e){}
  return failed;
}
function friendsListHTML(){
  if(Social.listError) return netErrorHTML(TX('net.friends-list-failed'), 'friendsList', ()=>{ socialRefresh(); });
  const b = socialBuckets();
  const sec = (title, items, kind, empty)=> items.length || empty ? `<section class="fr-section"><h3>${title}${items.length?` <span class="fr-count">${items.length}</span>`:''}</h3>${items.length ? items.map(i=>friendRowHTML(i, kind)).join('') : `<p class="fr-empty">${empty}</p>`}</section>` : '';
  return sec('Requests', b.incoming, 'incoming', '')
    + sec('Friends', b.friends, 'friend', 'No friends yet — share your friend code or search for a player above.')
    + sec('Sent', b.outgoing, 'outgoing', '')
    + sec('Blocked', b.blocked, 'blocked', '');
}
function priceHTML(price, cur){ const c = CURRENCY_META[cur] || {}; return `<span class="mk-price" title="${escapeAttr(c.label||cur)}">${c.glyph||''} ${price}</span>`; }
function marketEscrowOf(row){ const e = row && row.escrow; return e && typeof e === 'object' && typeof e.u === 'string' && /^[\w-]{1,40}$/.test(e.u) ? e : null; }
function marketCopiesBack(rows){
  const ids = (rows || []).filter(l=> l && l.status === 'expired' && marketEscrowOf(l) && !marketBackSeen.has(l.id)).map(l=>{ marketBackSeen.add(l.id); return l.card_id; });
  if(ids.length) try{ sync2ReadBeforeSpend(Array.from(new Set(ids))); }catch(e){}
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
async function setGameLanguage(code){
  if(!I18nM) return;
  const got = await I18nM.set(code);
  document.querySelectorAll('select.lang-select').forEach(s=> s.value = got);
  try{ if(!matchState) switchTab(currentTab); else I18nM.translateNow(); }catch(e){}
  if(got !== code) showToast(TX('toast.that-language-isn-t-available-yet'));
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
  clearTimeout(atmoWait);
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
  let paused = false;
  const run = cv._run = {};
  const nap = ()=>{ atmoWait = setTimeout(()=> frame(performance.now()), 250); };
  const LIST_TABS = {deck:1, codex:1, shop:1, nest:1, profile:1};
  const frame = t=>{
    if(document.body.dataset.atmo !== id || cv._run !== run) return;
    if(LIST_TABS[document.body.dataset.tab]){ if(!cv._listCleared){ ctx.clearRect(0,0,VW,VH); cv._listCleared = true; } return nap(); } cv._listCleared = false;
    const inFight = typeof matchState !== 'undefined' && matchState && !matchState.over;
    if(inFight){ if(!paused){ ctx.clearRect(0,0,VW,VH); paused = true; document.body.classList.add('in-fight'); } return nap(); }
    if(paused){ paused = false; document.body.classList.remove('in-fight'); }
    if(!fxAtLeast('med')){ if(!cv._fxCleared){ ctx.clearRect(0,0,VW,VH); cv._fxCleared = true; } return nap(); } cv._fxCleared = false;
    if(document.hidden) return nap();
    if(document.body.dataset.tab === 'play' && mapCovered()){ if(!cv._coverCleared){ ctx.clearRect(0,0,VW,VH); cv._coverCleared = true; } return nap(); } cv._coverCleared = false;
    bwDrawSoon(frame);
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
  bwDrawSoon(frame);
}
function mountSceneShader(host, opts){
  if(!host || !shadersEnabled() || host.querySelector(':scope > .bw-shader')) return null;
  const img = splashArtURL(); if(!img || img.indexOf('__SPLASH') >= 0) return null;
  return ShaderM.mount(host, Object.assign({preset:'scene', image: img, prepend: true, depth: null}, opts||{}));
}
function syncCaveScreen(){
  const canvas = document.getElementById('conquestCanvas');
  const on = !!(canvas && canvas.isConnected && canvas.querySelector(':scope > .cave-dark') && typeof currentTab !== 'undefined' && currentTab === 'play' && !matchState);
  if(!on) caveScreenOff();
  return on;
}
function battleWeatherKind(m){
  if(typeof loadAtmosphere==='function' && loadAtmosphere()==='rain') return 11;
  const override = loadBattlefieldBgOverride();
  const mapId = (override && override!=='auto' && override!=='calm') ? override : (m && m.conquestNode && m.conquestNode.mapId) || 'm1';
  const k = ShaderM.MAP_KIND[mapId];
  if(matchIsRainy(m)) return 11;
  return k == null ? 0 : k;
}
function lightningStrike(m){
  if(m !== matchState || !m || m.over || document.hidden) return;
  { const k = battleWeatherKind(m); if(k !== 10 && k !== 11) return; }
  const bf = document.getElementById('battlefieldEl'); if(!bf) return;
  const reduce = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || !fxAtLeast('med');
  const p = emptyFieldPoint(bf);
  if(!p){ try{ Ambience.thunder(0.4 + Math.random()*0.4); }catch(e){} return; }
  const fx = (p.x - p.b.left)/p.b.width, fy = (p.y - p.b.top)/p.b.height;
  if(!reduce){
    const top = -24, lx = p.x - p.b.left, ly = p.y - p.b.top;
    let pts = [], x = lx + (Math.random()*80 - 40), y = top;
    const steps = 9; for(let i = 0; i <= steps; i++){ const k = i/steps; pts.push(`${(x + (lx - x)*k + (i && i < steps ? (Math.random()*36 - 18) : 0)).toFixed(1)},${(y + (ly - y)*k).toFixed(1)}`); }
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'bf-bolt'); svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = `<polyline points="${pts.join(' ')}" class="bolt-glow"/><polyline points="${pts.join(' ')}" class="bolt-core"/>`;
    bf.appendChild(svg); setTimeout(()=> svg.remove(), 520);
    const hit = document.createElement('div'); hit.className = 'bf-bolt-hit'; hit.setAttribute('aria-hidden','true');
    hit.style.left = lx + 'px'; hit.style.top = ly + 'px'; bf.appendChild(hit); setTimeout(()=> hit.remove(), 1400);
    bf.querySelectorAll('.board-card:not(.slot-target):not(.empty-slot):not(.center-slot-empty) .card-tile').forEach(t=>{
      const r = t.getBoundingClientRect(); if(!r.width) return;
      const dx = (r.left + r.width/2) - p.x, dy = (r.top + r.height/2) - p.y, dist = Math.hypot(dx, dy);
      const strength = Math.max(0, 1 - dist / (p.b.width*1.0)); if(strength < 0.05) return;
      const angle = Math.atan2(dx, -dy) * 180/Math.PI;
      const lit = document.createElement('span'); lit.className = 'bolt-lit'; lit.setAttribute('aria-hidden','true');
      lit.style.setProperty('--ba', angle.toFixed(0) + 'deg'); lit.style.setProperty('--bs', strength.toFixed(2));
      t.appendChild(lit); setTimeout(()=> lit.remove(), 900);
    });
  }
  try{ if(battleWeather && battleWeather.flash){ battleWeather.flash(fx, fy, [0.85, 0.9, 1], reduce ? 0.4 : 1, 0.55, 800); if(battleWeather.wave && !reduce) battleWeather.wave(fx, fy, [0.8, 0.88, 1], 0.7, 700); } }catch(e){}
  try{ Ambience.thunder(0.6 + Math.random()*0.4); }catch(e){}
}
function barkDrain(){
  if(Date.now() < barkBusyUntil || !barkQueue.length) return;
  const item = barkQueue.shift(); if(Date.now() - item.at > 4000) return barkDrain();
  barkShow(item);
}
function mountDragGhost(ghost, srcEl){
  const chain = []; let a = srcEl && srcEl.parentElement;
  while(a && a !== document.body && a !== document.documentElement){ chain.unshift(a); a = a.parentElement; }
  let top = null, cur = null;
  chain.forEach(anc=>{ const w = document.createElement(anc.tagName === 'BUTTON' ? 'div' : anc.tagName.toLowerCase() === 'section' ? 'div' : 'div');
    w.className = anc.className && typeof anc.className === 'string' ? anc.className : '';
    const st = anc.getAttribute('style'); if(st) w.setAttribute('style', st);
    w.style.display = 'contents'; w.setAttribute('aria-hidden', 'true'); w.classList.add('drag-ghost-host');
    if(cur) cur.appendChild(w); else top = w; cur = w; });
  if(cur){ cur.appendChild(ghost); document.body.appendChild(top); ghost.__host = top; }
  else document.body.appendChild(ghost);
  return ghost;
}
function rankLoad(){ let raw = null; try{ raw = localStorage.getItem(RANK_KEY); }catch(e){} return rankParse(raw); }
function rankOpen(kind, id, opponent, wins){
  const ref = rankRef(id), was = rankLoad().open[kind]; if(!ref || was && was.ref === ref && was.how === 'open') return Promise.resolve();
  return rankStarts[ref] || (rankStarts[ref] = rankLine(kind, ()=> rankOpenNow(kind, ref, opponent, wins).catch(()=>{}).then(()=>{ delete rankStarts[ref]; rankEnded.delete(ref); })));
}
function rankWaitOnce(kind){
  if(rankWaitT || rankWaited) return;
  rankWaitT = setTimeout(()=>{ rankWaitT = null; rankWaited = true; if(!sbClient && isSignedIn()) rankHomeErr[kind] = true; if(currentTab === 'ranking') renderRanking(); }, 2500);
}
function villageAges(){ const now = villageStage();
  bwSheet({title: TX('ui.vl-grows'), body: `<p class="panel-sub">${escapeHtml(TX('ui.vl-grows-sub'))}</p><ol class="vl-ages">${VL_AGES.map((n, i)=>{ if(i > now + 1) return ''; return `<li class="${i === now ? 'is-now' : i > now ? 'is-next' : ''}"${i === now ? ' aria-current="step"' : ''}><span aria-hidden="true">${i > now ? '🔒' : '🏘️'}</span><span><b>${escapeHtml(TX('ui.vl-age-' + i))}</b><small>${escapeHtml(TX('ui.vl-age-line-' + i))}</small></span>${i > now ? `<em>${escapeHtml(TX('ui.vl-after', {n}))}</em>` : ''}</li>`; }).join('')}</ol>`}); }