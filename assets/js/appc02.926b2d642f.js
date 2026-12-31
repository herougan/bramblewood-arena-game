
function skillIconFor(k, d){ if(d && Array.isArray(d.mysterySkills) && d.mysterySkills.includes(k)) return '❓';   if(k === 'transform'){ const tf = d && d.effects && d.effects.transform; if(tf && TRANSFORM_ICON[tf.name]) return TRANSFORM_ICON[tf.name]; }
  return (k === 'fork' && isCrabDef(d)) ? '🦞' : (SKILL_ICON[k] || ''); }
function ritualFromVals(v){ const a = Array.isArray(v) ? v : [v, v, v], out = {}; RITUAL_CONDS.forEach((c, i)=>{ const n = Math.max(0, Math.round(Number(a[i])||0)); if(n) out[c.k] = n; }); return Object.keys(out).length ? out : null; }
function ritualShapeHTML(corners, opts){ opts = opts || {}; const n = corners.length, W = opts.w || 120, H = opts.h || 104, cx = W / 2, R = opts.r || Math.min(W, H) * 0.36, cy = n === 3 ? H * 0.58 : H / 2;
  const pts = corners.map((_, i)=>{ const t = -Math.PI / 2 + i * 2 * Math.PI / Math.max(1, n); return [cx + (n === 2 ? (i ? 1 : -1) * R : R * Math.cos(t)), n === 2 ? cy : cy + R * Math.sin(t)]; });
  const shape = n >= 3 ? `<polygon points="${pts.map(p=> p.map(x=> x.toFixed(1)).join(',')).join(' ')}"/>` : n === 2 ? `<line x1="${pts[0][0]}" y1="${cy}" x2="${pts[1][0]}" y2="${cy}"/>` : '';
  return `<span class="ritual-shape${opts.cls ? ' ' + opts.cls : ''}" style="width:${W}px; height:${H}px" role="group" aria-label="${escapeAttr(opts.label || 'Ritual')}"><svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${shape}</svg>${corners.map((c, i)=> `<span class="rs-pt" style="left:${pts[i][0].toFixed(1)}px; top:${pts[i][1].toFixed(1)}px">${c.html}</span>`).join('')}</span>`; }
function bloomToText(bw){ return bloomLabel(bw).replace(/^Bloom \(|\)/g, '').replace(':', ''); }
function eng23CrepApply(e, vals){ const [da, dh, na, nh] = eng23CrepVals(vals); if(!(da || dh || na || nh)) return;
  delete e.crepuscularDay; delete e.crepuscularNight; delete e.crepuscularHp;
  if(da === na && dh === nh){ e.crepuscular = da; if(dh > 0) e.crepuscularHp = dh; return; }
  e.crepuscular = true; if(da === 1 && dh === 0 && na === 0 && nh === 1) return;
  if(da || dh) e.crepuscularDay = [da, dh]; if(na || nh) e.crepuscularNight = [na, nh]; }
function trigStatusName(k){ return TX('ui.eng36-st-' + ({poison:'venom', fragile:'brittle'}[k] || k)); }
function eng27GrantN(g){ return Math.max(1, Math.round(Number(g && g.n) || 2)); }
function bloom2HugeLockFx(ev, el){ try{ if(el) floatText(el, (ev.gorge ? '🍗 ' : '🦣 ') + TX('ui.bloom2-huge-pill'), 'faded');
  const m = matchState; if(m && ev.side === (viewerHandPid(m) === 2 ? 'B' : 'A')) battleToast(TX(ev.gorge ? 'ui.sknew1-toast-gorge' : 'ui.bloom2-toast-huge'), 'warn'); }catch(e){} }
function sk1MigrateSiege(c){
  const e = c && c.effects; if(!e || e.demolisher == null) return c;
  const ne = Object.assign({}, e), d = numOr(e.demolisher, 2), s = e.siege ? numOr(e.siege, 2) : 0; delete ne.demolisher; if(d > 0 || s > 0) ne.siege = Math.max(d, s);
  return Object.assign({}, c, {effects: ne});
}
function roadRarityOk(rarity, n, kind, mapId){ const cap = roadRarityCap(n, kind, mapId); return !cap || roadRarityStep(rarity) <= roadRarityStep(cap); }
function rarityRevealedForPlayer(r, reach){
  const k = ROAD_RARITY_STEPS[roadRarityStep(r)], at = RARITY_INTRO[k] || 0;
  if(reach == null){ try{ reach = trackMapReached(); }catch(e){ reach = 0; } }
  const side = Object.keys(SIDE_RARITY_INTRO).find(id=> SIDE_RARITY_INTRO[id] === k);
  if(roadNever(r)) return false;
  if(side){ if(reach >= (ROAD_MAIN_FROM[k] || ROAD_EPIC_HEROIC_FROM)) return true; try{ return typeof conquestMapCleared === 'function' && conquestMapCleared(side); }catch(e){ return false; } }
  return reach >= at;
}
function deckRankLimitText(b){ return b.rank === 'legendary' ? TX('ui.dr-limit-legendary', {n: b.cap}) : b.rank === 'mythic' ? TX('ui.dr-limit-mythic', {n: b.cap}) : TX('ui.dr-limit-rank', {n: b.cap, rank: _t(deckRankLabel(b.rank))}); }
function splashEffectDef(key){ return SPLASH_EFFECT_DEFS.find(s=>s.key===key) || SPLASH_EFFECT_DEFS[0]; }
function kwGlossOf(key){
  if(_kwG.has(key)) return _kwG.get(key);
  const kw = keywordRegistry().list.find(x=> x.key === key); let g = null;
  if(kw && kw.gloss) g = {name: kw.gloss.name, c: kw.gloss.c || kw.c, text: kw.gloss.text};
  else if(kw && key.indexOf('res:') === 0 && KW_RES_TIP[key.slice(4)]) g = {name: key.slice(4), c: kw.c, text: TX(KW_RES_TIP[key.slice(4)])};
  _kwG.set(key, g); return g;
}
function sleepSkillText(v){ const c = Array.isArray(v) ? Number(v[0])||0 : 0, d = Array.isArray(v) ? Math.max(1, Number(v[1])||1) : 1, s = d === 1 ? '' : 's';
  return !c ? procSkillText('put the target to Sleep')(v) : c >= 100 ? TX('ui.sk-sleep-sure', {n: d, s, m: d + 1}) : TX('ui.sk-sleep-chance', {c, n: d, s, m: d + 1}); }
function sknew1Vfx(ev){
  if(!ev || !matchState || ev.type !== 'statusFx') return; const m = matchState, rc = m.replayCards && ev.targetUid != null ? m.replayCards[ev.targetUid] : null, el = boardCardEl(ev.targetUid);
  const fl = (txt, cls)=>{ if(el) try{ floatText(el, txt, cls); }catch(e){} }, snd = k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} }, refresh = ()=>{ try{ updateCardStatusDisplay(ev.targetUid); }catch(e){} };
  if(ev.dart){ const from = boardCardEl(ev.attUid); if(from && el) try{ spawnProjectile(from, el, '🎯'); }catch(e){} }
  if(ev.kind === 'haste'){ if(rc) rc.hastened = ev.total != null ? ev.total : Math.min(3, (rc.hastened||0) + (ev.amount||1)); fl(`🥾 +${ev.amount||1}`, 'quick'); snd('rallyTone'); refresh(); return; }
  if(ev.kind === 'temper'){ if(rc) rc.tempered = ev.total||0; if(ev.amount > 0) fl(`🛡️ +${ev.amount}`, 'buff'); snd('shieldTone'); refresh(); return; }
  if(ev.kind === 'sharpen'){ if(rc){ rc.sharp = ev.total||0; rc.atk = (rc.atk||0) + (ev.amount||0); } if(ev.amount > 0) fl(`⚔️ +${ev.amount}`, 'buff'); snd('rallyTone'); refresh(); return; }
  if(ev.kind === 'endurance'){ if(rc) rc.hp = 1; fl('❤️‍🩹 1', 'heal'); snd('healTone'); refresh(); return; }
  if(ev.kind === 'hibernateWake'){ if(rc){ rc.hibernating = false; rc.asleep = 0; if(ev.atk != null) rc.atk = ev.atk; if(ev.maxHp != null) rc.maxHp = ev.maxHp; if(ev.hp != null) rc.hp = ev.hp; } if(el) el.classList.remove('en6-hib-pulse'); fl(`🛌 +${ev.amount||1}/+${ev.amount||1}`, 'heal'); snd('healTone'); refresh(); return; }
}
function pounceWords(v){ const m = pounceMode(v); return m === 'attack' ? '&lt;Att&gt;' : m === 'health' ? '&lt;Hp&gt;' : String(numOr(Array.isArray(v) ? v[1] : v, 1)); }
function skillHiddenNow(key){ try{ if((matchState && matchState.mode === 'rogue') || document.body.classList.contains('play-ex')  ) return false; }catch(e){}   if(key && !TUT12_SHOWN.has(key) && revealTut12()) return true;   return hiddenSkillSet().has(key); }
function skillQChipHTML(){ return `<span class="skill-q" title="${escapeAttr(SKILL_Q_TIP)}" aria-label="${escapeAttr(SKILL_Q_TIP)}">?</span>`; }
function ui23DarkBlindPip(c){ try{ const m = matchState; if(!c || !m || m.over || !m.engine || !m.engine.darkMissOf || !m.players) return '';
  let pid = null; [1, 2].forEach(p=>{ const pl = m.players[p]; if(pl && pl.row && [...pl.row.left, ...pl.row.center, ...pl.row.right].some(x=> x && x.uid === c.uid)) pid = p; }); if(pid == null) return '';
  const x = m.engine.darkMissOf(c, pid, m.players); if(!(x > 0)) return '';
  const tip = x >= 1 ? TX('ui.dark-miss-all') : TX('ui.dark-miss-share', {share: x >= 0.5 ? '1/2' : '1/4'});
  return `<span class="abadge blind ui23-darkblind" title="${escapeAttr(tip)}">${iconHTML('blind-now', '🕶️')}</span>`; }catch(e){ return ''; } }
function cheat2Build(){ try{ return (typeof BUILD_ID !== 'undefined' && !String(BUILD_ID).startsWith('__')) ? BUILD_ID : 'dev'; }catch(e){ return 'dev'; } }
function standardPoolIds(){
  const defs = buildStandardDefs();
  return Object.keys(defs).filter(id=>{ const d = defs[id]; return !d.token && !d.test && !d.hero && !d.hallOfFame && d.cardType!=='materia' && !(SPELLS_SHELVED && d.cardType==='spell') && !/^dev|^event/.test(d.rarity||''); });
}
function cardMapUsage(){
  if(_mapUsageCache) return _mapUsageCache;
  const use = {};
  (typeof CONQUEST_MAPS!=='undefined' ? CONQUEST_MAPS : []).forEach(map=> (map.nodes||[]).forEach(n=> Object.keys(n.deck||{}).forEach(id=>{ if(!use[id]) use[id] = map.id; })));
  return (_mapUsageCache = use);
}
function mysteryEggPick(rng){ rng = rng || Math.random; const defs = getCardDefs(), ids = EASTER_EGG_IDS.filter(id=> defs[id]); return ids.length ? ids[Math.floor(rng() * ids.length)] : null; }
function rw3MapOf(id){ return rw3Keys().find(k=> rw3List(k).includes(id)) || ''; }
function codexSectionOf(d){
  const src = packViewSourceOf(d);
  const split = baseGameBeaten();
  const mapTier = idx=> idx < BASE_GAME_MAPS ? 1 : 2 + Math.floor((idx - BASE_GAME_MAPS)/10);
  if(src.kind==='materia') return {key:'materia', order:[9990,0,0,''], label:TX('ui.cx-sec-materia'), tip:TX('ui.cx-sec-materia-tip')};
  if(src.kind==='smith') return codexSmithSection();
  if(src.kind==='starpath') return c18StarPathSection();
  if(!split && (src.kind==='base' || src.kind==='map' || src.kind==='pack')) return {key:'1-0', order:[1,0,0,''], label:codexTierName(1), tier:1};
  if(src.kind==='base') return {key:'1-0', order:[1,0,0,''], label:codexTierName(1), tip:TX('ui.cx-sec-maps-tip', {n: 1, to: BASE_GAME_MAPS}), tier:1};
  if(src.kind==='map'){
    const idx = Math.max(0, mainConquestMaps().findIndex(m=> m.id===src.id || m.id===(CONQUEST_MAPS.find(x=> x.id===src.id)||{}).parent));
    const tier = mapTier(idx);
    return {key:`${tier}-0`, order:[tier,0,0,''], label:codexTierName(tier), tip: tier===1 ? TX('ui.cx-sec-maps-tip', {n: 1, to: BASE_GAME_MAPS}) : TX('ui.cx-sec-maps-tip', {n: BASE_GAME_MAPS + (tier-2)*10 + 1, to: BASE_GAME_MAPS + (tier-1)*10}), tier};
  }
  if(src.kind==='pack'){
    const tier = Math.max(1, Number(src.tier)||1);
    return {key:`${tier}-1`, order:[tier,1,0,''], label:TX('ui.cx-sec-packs'), tip:codexTierName(tier), tier};
  }
  if(src.kind==='event'){
    const theme = (src.theme||'Event').trim(), name = (src.name||'').trim();
    return {key:`ev-${theme}`, order:[9998,0,0,theme.toLowerCase()], label:theme, tip:TX('ui.cx-sec-events'), event:true, eventName:name};
  }
  return {key:'unsorted', order:[9997,0,0,''], label: adminModeEnabled ? 'Unassigned' : TX('ui.cx-sec-other'), tip: adminModeEnabled ? 'Not obtainable yet: set where to get it in the card’s detail view' : ''};
}
function codexSmithSection(){ return {key:'smith', order:[9991,0,0,''], label:TX('ui.cx-sec-smith'), tip:TX('ui.cx-sec-smith-tip')}; }
function phylaUnlocked(){
  if(adminModeEnabled) return true;
  try{ const sp = FEATURE_SPOTS.find(x=> x.key==='codex'), n = sp ? mapNumberOf(sp.map) : null; return n != null && playerMapReach() >= n + 5; }catch(e){ return false; }
}
function easterEggSectionOf(){ return {key:'easteregg', order:[9989,0,0,''], label:TX('ui.cx-sec-eggs'), tip:TX('ui.cx-sec-eggs-tip')}; }
function cardPowerScore(d){
  const e = d.effects || {};
  const skills = Object.keys(e).filter(k=> k!=='triggers' && e[k]).length + (Array.isArray(e.triggers) ? e.triggers.length : 0);
  return (Number(d.attack)||0) + (Number(d.health)||0)/3 + skills*1.5 - (Number(d.wait)||0)*0.5;
}
function nowIso(){ return new Date().toISOString(); }
function cloudCardData(r){ const d = cloudCardData0(r); if(d && d.source && d.source.kind === 'map' && typeof d.source.node === 'string'){ const k = migrateNodeKey(d.source.id, d.source.node); if(k !== d.source.node) return Object.assign({}, d, {source: Object.assign({}, d.source, {node: k})}); } return d; }
function cloudCardData0(r){ return keepNewBaselineFields(r && r.id, dropCataphractOnReady(r && r.id, cloudCardData00(r))); }
function keepNewBaselineFields(id, d){
  const base = id && CARD_DEFS_BASELINE[id]; if(!d || !base) return d;
  const add = BASELINE_ONLY_FIELDS.filter(k=> base[k] != null && d[k] == null); if(!add.length) return d;
  const out = Object.assign({}, d); add.forEach(k=> out[k] = base[k]); return out;
}
function cloudCardData00(r){
  const d0 = r && r.data; if(!d0 || !d0.__patch) return migrateWorthyToBounty(dropStaleArtPath(r && r.id, d0));
  const d = d0;
  const base = CARD_DEFS_BASELINE[r.id]; if(!base) return null;
  const out = Object.assign({}, base);
  Object.keys(d).forEach(k=>{ if(k !== '__patch' && k !== '__ledger') out[k] = d[k]; });
  return migrateWorthyToBounty(out);
}
async function pollCloudOverrides(){
  if(!sbClient || document.hidden || (ovrListed && !cloudOverridesSince)) return;
  if(Date.now() - net1OvrPolledAt < SAVEFAST1_OVR_GAP_MS) return;
  if(!ovrListed){ net1OvrPolledAt = Date.now(); return loadCloudCardOverrides(); }
  if(!cloudCardAdmin && Date.now() - net1OvrPolledAt < NET1_OVR_POLL_PLAYER_MS - 30e3) return;
  net1OvrPolledAt = Date.now();
  try{
    let { data, error } = await sbClient.from('card_overrides').select(NET1_OVR_COLS).gt('updated_at', cloudOverridesSince);
    if(error || !Array.isArray(data) || !data.length) return;
    data = await net1OvrSnaps(data);
    net1OvrCacheWrite(data, 0, true);
    let cards = false, cfg = false;
    data.forEach(r=>{
      if(r.updated_at > cloudOverridesSince) cloudOverridesSince = r.updated_at;
      const kind = applyOverrideRow(r); if(kind === 'cfg') cfg = true; else if(kind) cards = true;
    });
    if(cards) onCardsChanged();
    if(cfg && currentTab==='play' && !matchState && playSubTab==='conquest' && !conquestLayoutEdit && !conquestLinkEdit){
      const body = document.getElementById('playSubBody'); if(body) renderConquestSubTab(body);
    }
  }catch(e){}
}
function applyCloudCfgRow(r){
  const mn = /^__cfg:map-nodes:(.+)$/.exec(r.id);
  if(mn){ applyCloudNodeEdits(mn[1], r); return; }
  const mpm = /^__cfg:map-pools:(.+)$/.exec(r.id);
  if(mpm){ applyCloudMapPools(mpm[1], r); return; }
  if(r.id === '__cfg:map-focus'){ mapFocusCfg = (r.deleted || !r.data) ? null : (r.data.focus || null); return; }
  const cw = /^__cfg:card-wants:(.+)$/.exec(r.id);
  if(cw){ try{ ar1ApplyRow(cw[1], r); }catch(e){} return; }
  const mpk = /^__cfg:map-picks:(.+)$/.exec(r.id);
  if(mpk){ try{ applyCloudMapPicks(mpk[1], r); }catch(e){} return; }
  const mr = /^__cfg:raid:(.+)$/.exec(r.id);
  if(mr){ applyCloudRaidDef(mr[1], r); return; }
  if(r.id==='__cfg:tutorial'){ applyCloudTutorialCfg(r); return; }
  if(r.id==='__cfg:dialogues'){ dialogueEdits = (r.deleted || !r.data) ? {} : (r.data.edits || {}); saveDialogueEdits(); return; }
  if(r.id==='__cfg:shop-packs'){ applyCloudShopPacks(r); return; }
  if(r.id==='__cfg:reward3'){ applyCloudReward3(r); return; }
  if(r.id==='__cfg:pack-set'){ applyCloudPackSet(r); return; }
  if(r.id==='__cfg:forge-tiers'){ applyCloudForgeTiers(r); return; }
  const m = /^__cfg:map-layout:(.+)$/.exec(r.id);
  if(!m) return;
  if(r.deleted || !r.data || !r.data.positions) delete mapLayoutOverrides[m[1]];
  else mapLayoutOverrides[m[1]] = migrateLayoutPositions(m[1], r.data.positions);
  persistMapLayouts();
  try{ if(document.getElementById('conquestCanvas') && !conquestLayoutEdit) renderPlay(); }catch(e){}
}
function sk1StatusBadges(c, badges){
  if(c.ffCounters > 0) badges.push(`<span class="abadge ff-tokens" data-ff="${c.ffCounters}" title="${escapeAttr(TX('ui.eng23-ff-tip', {n: c.ffCounters}))}">⏩${c.ffCounters}</span>`);
  if(c.exploit > 0) badges.push(`<span class="abadge exploit" title="${escapeAttr(TX('ui.exploit-tip', {n: c.exploit, s: c.exploit === 1 ? '' : 's'}))}">🩻${c.exploit}</span>`);
  if(c.vulnerable > 0) badges.push(`<span class="abadge exploit vulnerable" title="${escapeAttr(TX('ui.vulnerable-tip', {n: c.vulnerable, s: c.vulnerable === 1 ? '' : 's'}))}">💔${c.vulnerable}</span>`);
  if(c.feeble > 0) badges.push(`<span class="abadge exploit feeble" title="${escapeAttr(TX('ui.feeble-tip', {n: c.feeble, s: c.feeble === 1 ? '' : 's'}))}">🪶${c.feeble}</span>`);
  if(c.scared > 0) badges.push(`<span class="abadge exploit scared" title="${escapeAttr(TX('ui.skin3-scared-tip', {n: c.scared}))}">😱${c.scared}</span>`);
  if(c.hardened > 0) badges.push(`<span class="abadge hardened" title="${escapeAttr(TX('ui.focus2-hardened-tip', {n: c.hardened}))}">🗻${c.hardened}</span>`);
  if(c.emboldened > 0) badges.push(`<span class="abadge emboldened" title="${escapeAttr(TX('ui.focus2-emboldened-tip', {n: c.emboldened}))}">💪${c.emboldened}</span>`);
  const a = c.sk1Atk || 0; if(a > 0) badges.push(`<span class="abadge formation" title="${escapeAttr(TX('ui.aura-formation-tip', {n: a}))}">🔗+${a}</span>`);
  else if(a < 0) badges.push(`<span class="abadge isolation" title="${escapeAttr(TX('ui.aura-isolation-tip', {n: -a}))}">🏝️${a}</span>`);
}
function liveStatusGlossHTML(c){
  if(!c) return '';
  const rows = [];
  LIVE_STATUS_ROWS.forEach(([f, k, name, text, showN])=>{
    const v = c[f]; if(!(v === true || Number(v) > 0)) return;
    const n = v === true ? 0 : Number(v) || 0, kw = k ? STATUS_KEYWORDS.find(x=> x.k === k) : null;
    const head = `${name}${showN && n ? ' ' + n : ''}`;
    const rounds = !showN && n > 0 && LIVE_STATUS_ROUNDS.has(f) ? ` <small>(${n} round${n === 1 ? '' : 's'})</small>` : '';
    let t = ''; try{ t = text(n, c); }catch(e){ t = kw ? kw.text : ''; }
    rows.push(`<div>${kw && kw.c ? `<b class="kw" style="--kw:${kw.c}">${head}</b>` : `<b class="kw kw-term">${head}</b>`}${rounds}: ${escapeHtml(t)}</div>`);
  });
  { const dn = (c.daunts || []).reduce((t, x)=> t + (x.n || 0), 0); if(dn > 0) rows.push(`<div><b class="kw kw-term">Daunted ${dn}</b>: deals ${dn} less Attack until the end of next round.</div>`); }
  if(c.amoreWith != null) rows.push(c.amoreBroken ? `<div><b class="kw" style="--kw:#8a5a3b">Heartbroken</b>: its partner died. It keeps +0/+3; Regenerate 3 is gone.</div>` : `<div><b class="kw" style="--kw:#d6457a">In love</b>: +0/+3 and Regenerate 3 while its partner lives.</div>`);
  try{ ui32CounterRows(c).forEach(r=> rows.push(r)); }catch(e){}
  return rows.length ? `<div class="kw-gloss live-status-gloss" role="note" aria-label="Its statuses right now">${rows.join('')}</div>` : '';
}
function eng28LaterSkillsHTML(d){
  try{ const tip = TX('ui.lvl11-grows');
    const rows = lvl11LaterRows(d); if(!rows.length) return '';
    const say = TX('ui.bt3-learns-level', {n: Math.min(...rows.map(x=> x.lvl))}), t =   adminModeEnabled ? `${tip} (${rows.map(x=> `${(skillDefOf(x.key) || {}).label || x.key}, ${TX('ui.codex-skill-lvl', {n: x.lvl})}`).join('; ')})` : tip;
    return `<div class="eng28-later-row"><span class="skill-q eng28-later" title="${escapeAttr(t)}" aria-label="${escapeAttr(say)}">?</span><span class="uiq1-q-text">${escapeHtml(say)}</span></div>`;
  }catch(e){ return ''; }
}
function liveCardFromHoverEl(el){
  const m = matchState; if(!m) return null;
  const uidEl = el.closest('[data-uid]'); if(!uidEl) return null;
  const uid = Number(uidEl.getAttribute('data-uid'));
  for(const pid of [1,2]){
    const pl = m.players[pid]; if(!pl) continue;
    for(const side of ['left','center','right']){
      const found = (pl.row[side]||[]).find(c=>c.uid===uid);
      if(found) return found;
    }
  }
  return null;
}
function uiStickyNoText(o){ const out = Object.assign({}, o || {}); UI_STICKY_TEXT_KEYS.forEach(k=> delete out[k]); return out; }
function stickyControls(page, ids){
  const saved = uiSticky(page);
  ids.forEach(id=>{ const el = document.getElementById(id); if(!el || el.matches(TEXT_FILTER_SEL)) return;
    const v = saved[id];
    if(v != null){ if(el.type === 'checkbox') el.checked = !!v; else if(el.tagName === 'SELECT'){ if([...el.options].some(o=> o.value === String(v))) el.value = String(v); } else el.value = String(v); }
    const save = ()=> uiStickySave(page, {[id]: el.type === 'checkbox' ? el.checked : el.value});
    el.addEventListener('input', save); el.addEventListener('change', save); });
}
function cardKindOf(d){ if(!d) return 'base'; if(d.kind === 'baby') return 'baby'; return isFactionPoolDef(d) ? 'faction' : 'base'; }
function subfactionOf(d){ return d && d.subfaction && SUBFACTIONS[d.subfaction] ? d.subfaction : ''; }
function cardKindChipHTML(d){ const k = cardKindOf(d); return `<span class="cd-chip cd-kind kind-${k}" title="${escapeAttr(cardKindTip(k))}">${CARD_KIND_ICON[k]} ${escapeHtml(cardKindLabel(k))}</span>`; }
function advancementKey(d){
  const src = packViewSourceOf(d) || {}  , pad = n=> String(Math.max(0, Math.min(9999, n|0))).padStart(4, '0');
  if(src.kind==='base') return '0';
  if(src.kind==='map'){ const m = CONQUEST_MAPS.find(x=> x.id===src.id), num = mapNumberOf(src.id) ?? 999; const ni = m ? m.nodes.findIndex(n=> n.key===src.node) : 999;
    return '1' + pad(num) + (m && m.sub ? '1' : '0') + pad(ni < 0 ? 999 : ni); }
  if(src.kind==='pack'){ const t = Number(src.tier) || 1; return (t === 99 ? '3' : '2') + pad(t); }
  if(src.kind==='event') return '4' + String(src.name || src.theme || '').toLowerCase();
  return '9';
}
function codexStatsHTML(defs){
  const list = Object.values(defs);
  const n = list.length || 1;
  if(!codexStatsOpen) return codexStatsBoxHTML(n, '');
  const mechArchCounts = {};
  list.forEach(d=>{ const label = MECH_LINE_LABEL[inferMechanicLine(d)] || 'None'; mechArchCounts[label] = (mechArchCounts[label]||0)+1; });
  const animalCounts = {};
  list.forEach(d=>{
    const match = archetypesOf(d).find(t=>ANIMAL_TYPE_ARCHETYPES.includes(t));
    const label = match || 'None (no broad animal type)';
    animalCounts[label] = (animalCounts[label]||0)+1;
  });
  const geoCounts = {};
  list.forEach(d=>{
    const match = archetypesOf(d).find(t=>GEO_TYPE_ARCHETYPES.includes(t));
    const label = match || 'None (no geographical type)';
    geoCounts[label] = (geoCounts[label]||0)+1;
  });
  const waitCounts = {};
  list.forEach(d=>{ const w = d.wait||0; const label = w>=4 ? '4+' : String(w); waitCounts[label]=(waitCounts[label]||0)+1; });
  const atkBucket = v=> v<=2?'0–2' : v<=5?'3–5' : v<=8?'6–8' : v<=12?'9–12' : '13+';
  const atkCounts = {}; list.forEach(d=>{ const b=atkBucket(d.attack||0); atkCounts[b]=(atkCounts[b]||0)+1; });
  const costCounts = {}; list.forEach(d=>{ const c=d.cost||0; const label = c>=5?'5+':String(c); costCounts[label]=(costCounts[label]||0)+1; });
  const goldBucket = v=> v<=0?'0 (none)' : v<=2?'1–2' : v<=5?'3–5' : '6+';
  const goldCounts = {}; list.forEach(d=>{ const g=(d.effects&&d.effects.bounty)||0; const b=goldBucket(g); goldCounts[b]=(goldCounts[b]||0)+1; });
  const ratioBucket = v=> v<0.25?'<0.25' : v<0.5?'0.25–0.5' : v<1?'0.5–1' : v<1.5?'1–1.5' : '1.5+';
  const ratioCounts = {}; list.forEach(d=>{ const r=(d.attack||0)/Math.max(1,d.health||1); const b=ratioBucket(r); ratioCounts[b]=(ratioCounts[b]||0)+1; });
  const skillCounts = {};
  list.forEach(d=>{
    const eff = d.effects||{};
    SKILL_DEFS.forEach(s=>{
      const v = s.get(eff);
      const has = Array.isArray(v) ? v.length>0 : (v!==undefined && v!==null && v!==false && v!=='');
      if(has) skillCounts[s.label] = (skillCounts[s.label]||0)+1;
    });
    if(Array.isArray(eff.triggers) && eff.triggers.length) skillCounts['Custom Trigger(s)'] = (skillCounts['Custom Trigger(s)']||0)+1;
  });
  const skillEntries = Object.entries(skillCounts).sort((a,b)=>b[1]-a[1]);
  const topSkills = {}; let otherTotal=0;
  skillEntries.forEach(([k,v],i)=>{ if(i<11) topSkills[k]=v; else otherTotal+=v; });
  if(otherTotal>0) topSkills['Other (long tail)'] = otherTotal;
  const rarityCounts = {}; list.forEach(d=>{ const r = (RARITY_DEFS.find(x=> x.key===(d.rarity||'common'))||{label:d.rarity||'Common'}).label; rarityCounts[r]=(rarityCounts[r]||0)+1; });
  const hpBucket = v=> v<=3?'1–3' : v<=6?'4–6' : v<=10?'7–10' : v<=20?'11–20' : '21+';
  const hpCounts = {}; list.forEach(d=>{ const b=hpBucket(d.health||0); hpCounts[b]=(hpCounts[b]||0)+1; });
  const PEOPLE_LABEL = {legion:'Rivergate Legion', tribes:'Sunfeathers', road:'Road-folk', beast:'Beasts', hive:'The Hive', deep:'The Deep', folk:'Woodland folk'};
  const peopleCounts = {}; list.forEach(d=>{ const ps = [...peopleOfCard(d)]; const label = PEOPLE_LABEL[ps[0]] || 'Woodland folk'; peopleCounts[label]=(peopleCounts[label]||0)+1; });
  const SOURCE_LABEL = {base:'Starter / base', map:'Conquest maps', pack:'Card packs', event:'Events', unsorted:'Not obtainable yet'};
  const sourceCounts = {}; list.forEach(d=>{ const k = (cardSourceOf(d)||{}).kind || 'unsorted'; const label = SOURCE_LABEL[k] || k; sourceCounts[label]=(sourceCounts[label]||0)+1; });
  const CHARTS = [
    ['rarity','Rarity', rarityCounts], ['people','People', peopleCounts], ['source','Where to get them', sourceCounts],
    ['attack','Attack', atkCounts], ['health','Health', hpCounts], ['cost','Cost', costCounts], ['wait','Wait Time', waitCounts],
    ['ratio','Attack / Health Ratio', ratioCounts], ['skills','Skills / Passive Abilities', topSkills],
    ['animal','Type — Animal (broad classes)', animalCounts], ['geo','Type — Geographical', geoCounts],
    ['arch','Archetype (Ecclesia / Scrapper / Devilry)', mechArchCounts], ['bounty','Lumber Given (Reward) on Kill', goldCounts],
  ];
  const avg = k=> (list.reduce((t,d)=> t + (d[k]||0), 0) / n).toFixed(1);
  const pctOf = f=> Math.round(list.filter(f).length / n * 100) + '%';
  const facts = [['Cards', list.length], ['Avg attack', avg('attack')], ['Avg health', avg('health')], ['Avg cost', avg('cost')],
    ['Flying', pctOf(d=> (d.effects||{}).flying)], ['With abilities', pctOf(d=> Object.keys(d.effects||{}).some(k=> k!=='triggers') || ((d.effects||{}).triggers||[]).length)],
    ['Unlocked by you', pctOf(d=> !d.locked && !isCardHiddenForPlayer(d))]];
  const pick = CHARTS.find(c=> c[0]===codexStatsChart) || CHARTS[0];
  return codexStatsBoxHTML(n, `<div class="cx-facts">${facts.map(([k,v])=> `<div class="cx-fact"><b>${v}</b><span>${k}</span></div>`).join('')}</div>
      <label class="cx-chart-pick">Chart <select onchange="setCodexStatsChart(this.value)" aria-label="Choose a chart">${CHARTS.map(c=> `<option value="${c[0]}" ${c===pick?'selected':''}>${escapeHtml(c[1])}</option>`).join('')}</select></label>
      <div class="pie-one">${svgPieChart(pick[1], pick[2])}</div>`);
}
function codexCardKind(d){
  if(!d) return 'creature';
  if(d.cardType === 'equipment') return 'equipment';
  if(d.cardType === 'spell' || d.field) return 'spell';
  if(d.isCastle || (d.archetypes || []).includes('Castle')) return 'bramble';
  if(isStructure(d)) return 'structure';
  return 'creature';
}
function codexClearFilters(){
  Object.assign(codexFilter, {archetype:'', animal:'', phylum:'', rarity:'', series:'', sub:'', mechLine:'', kind:'', skills:[]});
  ['cxArch', 'cxAnimal', 'cxPhylum', 'cxRarity', 'cxSeries', 'cxSub', 'cxMechLine'].forEach(id=>{ const e = document.getElementById(id); if(e){ e.value = ''; u4MarkSelect(e); } });
  document.querySelectorAll('[data-cxkind]').forEach(x=>{ const on = x.dataset.cxkind === ''; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
  try{ codexSkillUI(); }catch(e){}
  codexFilterBadge(); renderCodexGrid();
}
function renderCodexGrid(keepPage){
  if(keepPage !== true) codexPage = 0;
  saveCodexFilters();
  const defs = getCardDefs();
  let ids = Object.keys(defs);
  ids = ids.filter(id=> !!defs[id].test === !!codexFilter.showTest);
  if(codexFilter.q){ const q = codexFilter.q.toLowerCase(); ids = ids.filter(id=> defs[id].name.toLowerCase().includes(q) || (defs[id].animal || '').includes(q)); }
  if(codexFilter.archetype) ids = ids.filter(id=> taxIsA(defs[id], codexFilter.archetype));
  if(codexFilter.mechLine) ids = ids.filter(id=> inferMechanicLine(defs[id])===codexFilter.mechLine);
  if(codexFilter.phylum && phylaUnlocked()) ids = ids.filter(id=> phylumOf(defs[id]).split(' & ').includes(codexFilter.phylum));
  if(codexFilter.animal) ids = ids.filter(id=> animalGroupOf(defs[id].animal) === codexFilter.animal);
  if(codexFilter.rarity) ids = ids.filter(id=> (defs[id].rarity || 'common') === codexFilter.rarity);
  if(codexFilter.sub) ids = ids.filter(id=> defs[id].subfaction === codexFilter.sub);
  if(codexFilter.series) ids = ids.filter(id=> cardSeriesOf(defs[id]) === codexFilter.series);
  { const want = codexSkillsChosen(); if(want.length){ ids = ids.filter(id=> want.every(k=> ui18CardMatchesPick(defs[id], k))); } }
  const keyMemo = new Map(), memoKey = (kind, id, f)=>{ const k = kind + id; let v = keyMemo.get(k); if(v === undefined){ v = f(defs[id]); keyMemo.set(k, v); } return v; };
  const numCmp = cfSortFn(codexFilter.sort, codexFilter.dir === 'asc' ? 'asc' : 'desc', defs);
  function cmp(a,b){
    const A=defs[a], B=defs[b];
    let base;
    if(codexFilter.sort==='name') base = A.name.localeCompare(B.name);
    else if(codexFilter.sort==='phylum') base = (memoKey('p', a, phylumOf)||'~').localeCompare(memoKey('p', b, phylumOf)||'~') || ((A.species||[])[0]||'').localeCompare((B.species||[])[0]||'') || A.name.localeCompare(B.name);
    else if(codexFilter.sort==='advance') base = memoKey('a', b, advancementKey).localeCompare(memoKey('a', a, advancementKey)) || B.name.localeCompare(A.name);
    else return numCmp(a, b);
    return codexFilter.dir==='asc' ? -base : base;
  }
  const visMemo = new Map();
  const codexVisible = id=>{ let v = visMemo.get(id); if(v === undefined){ v = defs[id].cardType !== 'materia' && !(SPELLS_SHELVED && defs[id].cardType === 'spell') && (isEasterEgg(defs[id]) ? (easterEggsShown() || easterEggOwned(id)) : ((adminModeEnabled && codexShowUnseen) || (!isCardHiddenForPlayer(defs[id]) && codexRevealedForPlayer(id, defs[id])))); visMemo.set(id, v); } return v; };
  if(codexFilter.q || codexSkillsChosen().length) ids = ids.filter(id=> !easterEggMasked(defs[id]));
  ids = ids.filter(id=> !isHofVariant(defs[id]) && codexVisible(id));
  const eggsOnly = !adminModeEnabled && !Object.keys(defs).some(id=> !defs[id].test && !isHofVariant(defs[id]) && !isEasterEgg(defs[id]) && codexVisible(id));
  if(eggsOnly) ids = ids.filter(id=> !easterEggMasked(defs[id]));
  { let nb = 0; try{ nb = Object.keys(CHARACTER_DEFS).length; }catch(e){}
    codexKindRowUpdate(codexKindCounts(ids, defs, nb), ids.length);
    if(codexFilter.kind && codexFilter.kind !== 'bramble') ids = ids.filter(id=> codexCardKind(defs[id]) === codexFilter.kind); }
  const totalVisible = Object.keys(defs).filter(id=> !defs[id].test && !isHofVariant(defs[id]) && codexVisible(id) && !(eggsOnly && easterEggMasked(defs[id]))).length;
  const unlockedCount = ids.filter(id=>!defs[id].locked).length;
  document.getElementById('codexResultCount').textContent = `${ids.length} of ${totalVisible} cards (${unlockedCount} unlocked)`;
  codexLadderUpdate(defs, Object.keys(defs), codexVisible); filterSheetSync(ids.length);
  const view = !(codexGrouped() && codexSeparateAllowed()) ? 'all' : adminModeEnabled ? (codexFilter.groupBy || 'advance') : 'bands';
  const groups = new Map();
  ids.forEach(id=>{
    const sec = codexViewSectionOf(defs[id], view);
    if(!sec) return;
    if(!groups.has(sec.key)) groups.set(sec.key, {sec, ids:[]});
    groups.get(sec.key).ids.push(id);
  });
  if(view==='skirmish' && adminModeEnabled && !codexFilter.q){
    CONQUEST_MAPS.forEach((map, mi)=> map.nodes.forEach((node, ni)=>{
      if(node.virtual || !node.deck) return;
      const key = `sk-${map.id}-${node.key}`;
      if(!groups.has(key)) groups.set(key, {sec:{key, order:[mi,ni,0,''], label:conquestNodeLabel(map.id, node.key), mapId:map.id, nodeKey:node.key}, ids:[]});
    }));
  }
  if(codexFlatById){ groups.clear(); groups.set('all-by-id', {sec:{key:'all-by-id', order:[0], label:'All cards by number', bare:true}, ids:ids.slice()}); }
  const ordered = [...groups.values()].sort((a,b)=> cmpOrder(a.sec.order, b.sec.order));
  let tileEnv = ''; try{ tileEnv = (adminModeEnabled ? 'A' : '-') + EmojiStyle.active() + '|' + ((window.BramblewoodI18n && window.BramblewoodI18n.current()) || 'en') + '|' + [...hiddenSkillSet()].join(',') + '|'; }catch(e){ tileEnv = String(Math.random()); }
  const tileFor = id=>{
    const d = codexShownDef(id, defs[id]);
    const owned = (myCardCopies[id]||[]).length > 0;
    let sig = ''; try{ const ra = cardRevealAfter(d); sig = tileEnv + (owned ? 'o' : '-') + (liveCards[id] ? 'e' : '-') + (ra ? (revealAfterMet(ra) ? 'R' : 'r') : '-') + '|' + ui18LateSkillFlags(id, d) + '|' + JSON.stringify(d); }catch(e){ sig = ''; }
    if(easterEggMasked(d) && easterEggsShown()){ let mh = `<div class="cx-tile-wrap cx-unowned cx-ee-mask" title="${escapeAttr(TX('ui.ee-mask-tip'))}">${cardTileHTML(easterEggMaskDef(d), {lazyArt:true, extraClass:'ee-masked', size:'full'})}</div>`; try{ mh = EmojiStyle.htmlBlock(mh); }catch(e){} return mh; }
    const hit = sig && codexTileCache.get(id);
    if(hit && hit.sig === sig) return hit.html;
    const tags = [];
    if(adminModeEnabled && isEasterEgg(d)) tags.push(`<span class="cx-tag cx-tag-unob cx-tag-sym" title="${escapeAttr(TX('ui.ee-admin-tip'))}" aria-label="${escapeAttr(TX('ui.ee-tag'))}">🥚<span class="cx-tag-words"> ${escapeHtml(TX('ui.ee-tag'))}</span></span>`);
    else if(adminModeEnabled && isUnattainable(d)) tags.push('<span class="cx-tag cx-tag-unob cx-tag-sym" title="Not obtainable yet: the card editor\'s Obtainable box" aria-label="Not obtainable">🚫<span class="cx-tag-words"> Not obtainable</span></span>');
    const lateFlags = ui18LateSkillFlags(id, d);
    const src = d.source && d.source.kind==='event' && d.source.name ? `<span class="cx-tag cx-tag-event">${escapeHtml(d.source.name)}</span>` : '';
    let html = `<div class="cx-tile-wrap${owned ? '' : ' cx-unowned'}${d.locked ? ' cx-locked' : ''}">${cardTileHTML(d, {editable:true, lazyArt:true, extraClass:'cx-editable' + (owned ? p3TileCls(id, 'tile') : '')  , size:'full'  })}${d.locked ? '<span class="cx-lock" aria-label="Locked">🔒</span>' : ''}${tags.join('')}${src}${lateFlags}</div>`;
    try{ html = EmojiStyle.htmlBlock(html); }catch(e){}
    if(sig) codexTileCache.set(id, {sig, html});
    return html;
  };
  { const gEl = document.getElementById('codexGrid'), album = codexViewMode === 'album';
    gEl.classList.toggle('grid-view', !album); gEl.classList.toggle('al-host', album);
    if(album){
      const sortG = g=> g.ids.slice().sort(codexFlatById ? ((x, y)=> (Number(defs[x].numericId)||1e9) - (Number(defs[y].numericId)||1e9) || x.localeCompare(y)) : cmp);
      const gIds = {}; ordered.forEach(g=>{ gIds[g.sec.key] = g.ids; });
      { const al = ordered.map(g=> ({sec:g.sec, ids:sortG(g), all:g.ids})); codexNavIds = al.flatMap(g=> g.ids);   codexDrawAlbum(gEl, al, tileFor, gIds, keepPage === true); }
      return;
    }
    codexTurnFn = null; codexAlbumState = null; }
  const pages = [];
  { let cur = [], n = 0;
    ordered.forEach(g=>{
      const sorted = g.ids.slice().sort(codexFlatById ? ((x, y)=> (Number(defs[x].numericId)||1e9) - (Number(defs[y].numericId)||1e9) || x.localeCompare(y)) : cmp);
      if(g.sec.bare || sorted.length > CODEX_PAGE_SIZE){ for(let i = 0; i < sorted.length; i += CODEX_PAGE_SIZE){ if(cur.length){ pages.push(cur); cur = []; n = 0; } pages.push([{sec:g.sec, ids:sorted.slice(i, i + CODEX_PAGE_SIZE), all:g.ids, cont:i > 0}]); } if(!sorted.length) cur.push({sec:g.sec, ids:[], all:g.ids}); return; }
      if(cur.length && n + sorted.length > CODEX_PAGE_SIZE){ pages.push(cur); cur = []; n = 0; }
      cur.push({sec:g.sec, ids:sorted, all:g.ids}); n += sorted.length; });
    if(cur.length) pages.push(cur); }
  if(codexPage >= pages.length) codexPage = Math.max(0, pages.length - 1);
  codexNavIds = pages.flat().flatMap(g=> g.ids || []);
  const {first: firstN, step: stepN} = codexChunkSizes(document.getElementById('codexGrid'));
  const items = [];
  (pages[codexPage] || []).forEach(({sec, ids:gIds, all, cont})=>{
    const un = all.filter(id=>!defs[id].locked);
    const editBtn = adminModeEnabled && sec.nodeKey ? `<button type="button" class="btn small ghost cx-edit-rewards" data-map="${escapeAttr(sec.mapId)}" data-node="${escapeAttr(sec.nodeKey)}">✏️ Edit rewards</button>` : '';
    const getAll = adminModeEnabled && all.length ? `<button type="button" class="btn small ghost cx-get-all" data-getall="${escapeAttr(sec.key)}" title="Admin: add one copy of every card in this section to your collection">🎁 Get all</button>` : '';
    if(!sec.bare){ const head = `<div class="cx-section-head${sec.event?' cx-section-event':''}"><span${sec.tip ? ` title="${escapeAttr(sec.tip)}"` : ''  }>${escapeHtml(sec.label)}${cont ? ' (cont.)' : ''}</span><span class="cx-section-right">${all.length ? `<span class="cx-section-count">${un.length}/${all.length} unlocked</span>` : '<span class="cx-section-count">No reward cards yet</span>'}${editBtn}${getAll}</span></div>`; items.push({tiles:0, html:()=> head}); }
    gIds.forEach(id=> items.push({tiles:1, html:()=> tileFor(id)}));
  });
  const chunks = [];
  { let cur = [], n = 0, lim = firstN;
    items.forEach(it=>{ if(it.tiles && n >= lim){ chunks.push(cur); cur = []; n = 0; lim = stepN; } cur.push(it); n += it.tiles; });
    if(cur.length) chunks.push(cur); }
  const chunkHTML = c=> c.map(it=> it.html()).join('');
  const pagerHTML = (where)=> pages.length > 1 ? `<div class="cx-pager cx-pager-${where}" role="navigation" aria-label="Codex pages${where === 'top' ? ' (top)' : ''}"><button type="button" class="btn small" data-cxpage="${codexPage - 1}" ${codexPage === 0 ? 'disabled' : ''}>‹ Back</button>${pages.map((_, i)=> `<button type="button" class="btn small ${i === codexPage ? 'primary' : 'ghost'}" data-cxpage="${i}" aria-current="${i === codexPage ? 'page' : 'false'}">${i + 1}</button>`).join('')}<button type="button" class="btn small" data-cxpage="${codexPage + 1}" ${codexPage >= pages.length - 1 ? 'disabled' : ''}>Next ›</button></div>` : '';
  let html = '';
  if(items.length) html = pagerHTML('top') + chunkHTML(chunks[0]) + (chunks.length > 1 ? '<div class="cx-more" aria-hidden="true"></div>' : '') + pagerHTML('bottom');
  const groupIds = {}; ordered.forEach(g=>{ groupIds[g.sec.key] = g.ids; });
  const hints = {
    skirmish: 'Cards here are granted the first time a player clears that node. Edit a node with ✏️ Edit rewards, or set a card’s source in its detail view.',
    pack: 'Shop packs can only unlock cards placed in a pack. Set a card’s source to Pack in its detail view.',
    event: 'Event cards are grouped by theme. There’s no live event system yet, so these aren’t obtainable until one exists.',
    unassigned: 'These locked cards can’t be obtained anywhere yet. Open one to choose where it comes from.',
  };
  const hint = adminModeEnabled && hints[view] ? `<div class="cx-view-hint">${hints[view]}</div>` : '';
  const gridEl = document.getElementById('codexGrid');
  if(gridEl._cxMore){ try{ gridEl._cxMore(); }catch(e){} gridEl._cxMore = null; }
  gridEl.innerHTML = hint + (html ? html : `<div class="cx-view-hint">No cards in this view yet.</div>`);
  const tok = gridEl._cxTok = (gridEl._cxTok || 0) + 1;
  codexWireGridClick(gridEl);
  wireCodexGrid(groupIds);
  if(chunks.length > 1) codexDrawRest(gridEl, tok, chunks.slice(1).map(c=> ()=> chunkHTML(c)), groupIds, Math.ceil(12 / stepN));
}
function codexSkillsChosen(){ return Array.isArray(codexFilter.skills) ? codexFilter.skills.filter(k=> typeof k === 'string') : []; }
function ui18SeenSkillKeys(){ try{
  const now = Date.now(), q = (adminModeEnabled ? 'A' : '-') + seenCardIds().size + ':' + coachSeen.size + ':' + Object.keys(myCardCopies || {}).length + ':' + Object.keys(liveCards || {}).length;
  if(ui18SeenMemo && ui18SeenMemo.q === q && now - ui18SeenMemo.at < 400) return ui18SeenMemo.set;
  const set = new Set(skillBookKeys()); ui18SeenMemo = {q, at: now, set}; return set; }catch(e){ return new Set(); } }
function ui18MysteryCount(){ try{ if(adminModeEnabled) return 0; const defs = getCardDefs(), seen = ui18SeenSkillKeys(); let n = 0;
  Object.keys(defs).forEach(id=>{ const d = defs[id]; if(!d || d.test || d.token || easterEggMasked(d)) return; if(ui18CardHasMystery(d, seen)) n++; }); return n; }catch(e){ return 0; } }
function codexSetSkills(list){ codexFilter.skills = [...new Set(list)]; codexSkillUI(); renderCodexGrid(); }
function wireCodexSkillFilter(){
  const btn = document.getElementById('cxSkillBtn'), panel = document.getElementById('cxSkillPanel'), act = document.getElementById('cxSkillActive');
  if(btn && panel) btn.addEventListener('click', ()=>{
    if(!panel.dataset.built){ panel.innerHTML = codexSkillPanelHTML(); panel.dataset.built = '1'; }
    panel.hidden = !panel.hidden; btn.setAttribute('aria-expanded', !panel.hidden); });
  const onClick = e=>{ const t = e.target && e.target.closest ? e.target : null; if(!t) return;
    const chip = t.closest('[data-cxskill]'), off = t.closest('[data-cxskilloff]'), clr = t.closest('[data-cxskillclear]');
    if(chip){ const k = chip.dataset.cxskill, cur = codexSkillsChosen(); codexSetSkills(cur.includes(k) ? cur.filter(x=> x !== k) : cur.concat(k)); }
    else if(off) codexSetSkills(codexSkillsChosen().filter(x=> x !== off.dataset.cxskilloff));
    else if(clr) codexSetSkills([]); };
  if(panel) panel.addEventListener('click', onClick); if(act) act.addEventListener('click', onClick);
  codexSkillUI();
}
function skillAggregateMembers(){
  if(skillAggMemo) return skillAggMemo;
  const text = p=>{ let t = (p.label || '') + ' ' + p.key.replace(/([A-Z])/g, ' $1'); try{ t += ' ' + skillText(p, p.kind === 'number' ? 1 : p.kind === 'twoNumber' ? [1, 1] : true, {}); }catch(e){ try{ t += ' ' + p.desc(1); }catch(_){} } return t.replace(/<[^>]*>/g, ' '); };
  const all = PASSIVE_DEFS.concat(SKILL_DEFS.filter(s=> !PASSIVE_DEFS.some(p=> p.key === s.key))).filter(p=> p && p.key && p.label && !p.reserved);
  const out = {}; SKILL_AGGREGATES.forEach(a=> out[a.id] = {skills:new Set(), actions:new Set()});
  all.forEach(p=>{ const t = text(p); SKILL_AGGREGATES.forEach(a=>{ if(a.re.test(t)) out[a.id].skills.add(p.key); }); });
  (typeof ACTION_DEFS !== 'undefined' ? ACTION_DEFS : []).forEach(x=>{ if(!x || !x.key || x.key === 'gain') return; const t = (x.label || '') + ' ' + x.key + ' ' + (typeof x.desc === 'string' ? x.desc : '');
    SKILL_AGGREGATES.forEach(a=>{ if(a.re.test(t)) out[a.id].actions.add(x.key); }); });
  skillAggMemo = out; return out;
}
function skillAggregateOf(id){ return SKILL_AGGREGATES.find(a=> a.id === id) || null; }
function skillPickIcon(k){ if(k === UI18_MYSTERY) return '?'; if(String(k).startsWith('agg:')){ const a = skillAggregateOf(k.slice(4)); return a ? a.icon : '✨'; } return SKILL_ICON[skillFamilyId(k)] || '✨'; }
function codexEdgeTabsHTML(first, per, total){
  const atStart = first <= 0, atEnd = first + per >= total;
  const tab = (turn, cls, glyph, label, off)=> `<button type="button" class="pg-tab ${cls}" data-turn="${turn}" ${off ? 'disabled' : ''} aria-label="${escapeAttr(label)}" title="${escapeAttr(label)}"><span aria-hidden="true">${glyph}</span></button>`;
  const grp = 'role="group" aria-label="' + escapeAttr(TX('ui.codex-page-nav')) + '"';
  return `<div class="pg-edge pg-edge-l" ${grp}><div class="pg-edge-in">${tab(-1, 'pg-corner pg-prev', '‹', TX('ui.codex-prev-page'), atStart)}${tab('first', 'pg-corner pg-first', '«', TX('ui.codex-first-page'), atStart)}</div></div>`
    + `<div class="pg-edge pg-edge-r" ${grp}><div class="pg-edge-in">${tab(1, 'pg-corner pg-next', '›', TX('ui.codex-next-page'), atEnd)}${tab('last', 'pg-corner pg-last', '»', TX('ui.codex-last-page'), atEnd)}</div></div>`;
}
function art19Cls(id, m){
  try{ art19Css(); }catch(e){}
  id = ART19_REUSE[id] || id;
  const fr = ART19_FRAME[id] ? ' bff bff-' + ART19_FRAME[id] : '';
  if(!ART19_BF.has(id)) return sceneCls(id) + fr;
  const n = 1 + (ART19_BF_ALT[id] || 0);
  if(n > 1 && m && !m.bf19v) m.bf19v = 1 + Math.floor(performance.now()) % n;
  const v = n > 1 && m ? m.bf19v : 1;
  return ' bf19 bf19-' + id + (v > 1 ? '-' + v : '') + (ART_V['grounds/' + id] || TENT_FLOOR.has(id) ? ' bfg bfg-' + id : '') + fr;
}
function paintArmorRow(tile, html){ const st = tile && tile.querySelector(':scope > .stats'); if(!st) return; const old = st.querySelector('.armor-row'); if((old ? old.outerHTML : '') === html) return; if(old) old.remove(); if(html) st.insertAdjacentHTML('beforeend', html); }
function ui3SightBlindNow(e, lv){
  try{ const m = (typeof matchState !== 'undefined') ? matchState : null; if(!m || m.over || !m.engine || !dayNightOn(m)) return false;
    const ph = m.engine.getPhase(); if(!((ph === 'day' && e.sunshy) || (ph === 'night' && e.nightblind))) return false;
    if(e.trueStrike) return false;
    const pl = lv && m.players[lv.pid]; if(!pl) return true;
    const defs = getCardDefs(), lit = [].concat(pl.row.left || [], pl.row.center || [], pl.row.right || []).some(c=> c && c.hp > 0 && defs[c.defId] && defs[c.defId].effects && (defs[c.defId].effects.illuminate || defs[c.defId].effects.lantern));
    return !lit;
  }catch(err){ return false; }
}
function pips3Hazard(m){ try{ const r = matchFieldRules(m) || {}, f = String(r.field || ''), eng = m.engine, hz = ['hail', 'freezing', 'wildfire', 'lavaSpout', 'eruption', 'volcano', 'landslide', 'icefall', 'ashRain', 'quicksand', 'terrain', 'frostbite', 'hotMap', 'coldMap'];
  if(f === 'frozen' || f === 'heatwave' || hz.some(k=> r[k])) return true; if(eng && eng.getField){ const g = eng.getField(); if(g && (g.id === 'frozen' || g.id === 'heatwave')) return true; }
  return matchHasDefWhere(m, '_hasHazard', e=> e.landslide || e.earthquake || e.avalanche || e.scorchedGround); }catch(e){ return true; } }
function skmapParse(s, sep){ const o = {}; s.split(' | ').forEach(p=>{ const m = /^(\d+) ?(.*)$/.exec(p.trim()); if(m) o[m[1]] = m[2].split(sep).map(x=> x.trim()).filter(Boolean); }); return o; }
function skmapHTML(){
  const rows = skmapRows(), past = SKMAP_PAST.map(p=> ({label: p[0], by: skmapParse(p[1], ',')})), picks = rows.map(r=> mapFocusKeys(r.n));
  const nm = k=> codexSkillName(k), low = s=> String(s).toLowerCase();
  let nPicks = 0, nNew = 0;
  const body = rows.map(r=>{
    const have = new Set(Object.keys(r.skills).map(k=> low(nm(k)))); nNew += r.isNew.size;
    const keys = Object.keys(r.skills).sort((a, b)=> r.skills[b] - r.skills[a] || nm(a).localeCompare(nm(b)));
    const fk = new Set(mapFocusKeys(r.n));
    const chips = keys.map(k=> `<span class="skm-chip${fk.has(k) ? ' is-focus' : ''}${r.isNew.has(k) ? ' is-new' : ''}"${r.isNew.has(k) ? ` title="${escapeAttr(TX('ui.skmap1-new-tip'))}"` : ''}>${escapeHtml(nm(k))} ×${r.skills[k]}</span>`).join('');
    const pastHTML = past.map(p=> { const l = p.by[r.n] || []; return l.length ? `<div class="skm-src"><b>${escapeHtml(p.label)}</b>${l.map(x=> { const hit = x.split('/').some(y=> have.has(low(y.trim()))); return `<span class="skm-chip skm-past${hit ? ' is-hit' : ''}">${hit ? '✓ ' : ''}${escapeHtml(x)}</span>`; }).join('')}</div>` : ''; }).join('');
    const pk = picks[r.n] || []; nPicks += pk.length;
    const pickHTML = pk.length ? pk.map(k=> { const on = r.skills[k] != null, fresh = r.isNew.has(k), bad = !on ? TX('ui.skmap1-gone') : !fresh ? TX('ui.skmap1-old') : '';
      return `<span class="skm-chip skm-pick${bad ? ' is-bad' : ''}"${bad ? ` title="${escapeAttr(bad)}"` : ''}>${escapeHtml(nm(k))}</span>`; }).join('') : `<span class="skm-none">${escapeHtml(TX('ui.skmap1-none'))}</span>`;
    return `<section class="skm-row" data-skm-map="${r.n}"><h3>${escapeHtml(TX('ui.skmap1-head', {n: r.n, name: r.name, cards: r.cards}))}</h3>
      <div class="skm-part"><h4>${escapeHtml(TX('ui.skmap1-cards'))}</h4><div class="skm-chips">${chips || '—'}</div></div>
      <div class="skm-part"><h4>${escapeHtml(TX('ui.skmap1-past'))}</h4>${pastHTML || '—'}</div>
      <div class="skm-part"><h4>${escapeHtml(TX('ui.skmap1-picks'))}</h4><div class="skm-chips">${pickHTML}</div></div></section>`; }).join('');
  return `<div class="modal skm-modal" role="dialog" aria-modal="true" aria-labelledby="skmTitle"><div class="modal-head-row"><h2 id="skmTitle">🗺️ ${escapeHtml(TX('ui.skmap1-btn'))}</h2><button type="button" class="modal-close-btn" id="skmClose" aria-label="${escapeAttr(TX('ui.skmap1-close'))}">✕</button></div>
    <p class="panel-sub" id="skmTotals">${escapeHtml(TX('ui.skmap1-totals', {picks: nPicks, maps: rows.length, fresh: nNew}))}</p><div class="skm-body">${body}</div></div>`;
}
function openSkillDetails(key){
  const S = skillDetails(key); if(!S) return;
  if(!cxSideWide()){
    bwSheet({title: S.e.name, body: skillDetailsHTML(S), onOpen: ov=>{
      ov.classList.add('sd-ov'); ov.querySelector('.bws-head h2').innerHTML = skillNameHTML(S.e.key, S.e.name);
      skillDetailsWire(ov);
      try{ wireCardTileFlourish(ov); }catch(_){}
    }});
    return;
  }
  bwSheetClose();
  const fresh = !cxSide;
  if(fresh){
    document.querySelectorAll('.cx-side').forEach(x=> x.remove());
    const el = document.createElement('aside'); el.className = 'cx-side sd-ov'; document.body.appendChild(el);
    skillDetailsWire(el); cxSide = {el};
  }
  cxSide.key = S.e.key;
  const el = cxSide.el; el.setAttribute('aria-label', S.e.name);
  el.innerHTML = `<header class="bws-head"><h2>${skillNameHTML(S.e.key, S.e.name)}</h2><button type="button" class="modal-close-btn" data-cxclose aria-label="${escapeAttr(_t('Close'))}">✕</button></header><div class="cx-side-body">${skillDetailsHTML(S)}</div>`;
  try{ wireCardTileFlourish(el); }catch(_){}
  if(fresh){ void el.offsetWidth; document.documentElement.classList.add('cx-side-open'); cxSideRelayout(); }
  el.querySelector('[data-cxclose]').focus({preventScroll: true});
  cxSideMark();
}
function bookSpreadHTML(pages, first, per, tabs){
  const S = codexBookState, sides = per === 2 ? ['left', 'right'] : ['single'];
  const page = (pg, i, side)=>{
    if(!pg) return `<section class="bk-page pg-${side} is-blank" aria-hidden="true"></section>`;
    let head = '', inner = '';
    if(pg.none) inner = `<p class="bk-intro">${escapeHtml(skillCodexQuery.trim() ? TX('ui.book-no-match') : TX('ui.book-empty'))}</p>`;
    else if(pg.items){ const it0 = S.items[pg.items[0]], ch = BOOK_CHAPTERS.find(c=> c.ch === it0.ch); head = ch ? ch.title() : ''; inner = pg.items.map(i=> S.items[i].html).join(''); }
    return `<section class="bk-page pg-${side}" aria-label="${escapeAttr(TX('ui.codex-page-of', {n: i + 1, total: S && S.pages ? S.pages.length : 1}))}"><header class="bk-run">${escapeHtml(head)}</header><div class="bk-body">${inner}</div><footer class="bk-foot">${pg.blank ? '' : i + 1}</footer></section>`;
  };
  const shown = []; for(let k = 0; k < sides.length; k++) shown.push(pages[first + k]);
  return `<div class="bk-spread pg-book bk-${per === 2 ? 'two' : 'one'}">${shown.map((pg, k)=> page(pg, first + k, sides[k])).join(per === 2 ? '<div class="bk-spine" aria-hidden="true"></div>' : '')}${tabs && S && S.pages ? codexEdgeTabsHTML(first, per, S.pages.length) : ''  }</div>`;
}
function mcxFirstMaps(){
  if(mcxFirstMemo) return mcxFirstMemo; const out = new Map();
  mainConquestMaps().forEach(m=>{ const n = mapNumberOf(m.id); if(n == null) return; try{ mpEntry(m.id).cards.forEach(id=>{ if(!out.has(id) || out.get(id) > n) out.set(id, n); }); }catch(e){} });
  return (mcxFirstMemo = out);
}
function mcxFights(m, pr){ const f = m.nodes.filter(n=> n.kind !== 'tutorial'); return {n: f.length, done: f.filter(n=> pr.completed.includes(conquestNodeId(m.id, n.key))).length}; }
function mcxArtClass(id){ const a = MAP_ART_ALIAS[id]; return `map-theme-${id}${a ? ' map-theme-' + a : ''}`; }
function mcxShow(panel, id, dir){
  const S = mcxMaps(); if(!S.mains.some(m=> m.id === id)) return;
  mcxAt = id; const host = panel.querySelector('.mx-one'); host.innerHTML = mcxOneHTML(S);
  mcxStripScroll(host);
  if(dir && panel.classList.contains('mx-anim')){ host.classList.remove('is-fwd', 'is-back'); void host.offsetWidth; host.classList.add(dir > 0 ? 'is-fwd' : 'is-back'); }
  try{ if(dir && typeof SoundKit !== 'undefined' && SoundKit.mapUnroll) SoundKit.mapUnroll(); }catch(e){}
}
function musterFromHand(ev){
  const m = matchState, u = ev && ev.type === 'spawn' && ev.kind === 'muster' ? (ev.uids || [])[0] : null; if(!m || u == null) return false;
  if((ev.side === 'A' ? 1 : 2) === localPid(m)) try{ carryCardLook(m, ev.handUid, u, ev.defId); }catch(e){}
  const t = document.querySelector(`.card-tile[data-handuid="${ev.handUid}"]`), r = t && t.getBoundingClientRect();
  const o = r && r.width ? {x: r.left + r.width/2, y: r.top + r.height/2, kind: 'hand', fromTile: true, w: r.width} : spawnerOrigin({side: ev.side});
  if(o) pendingEntranceOrigins.set(String(u), o);
  if(m.selectedUid === ev.handUid) m.selectedUid = null;
  if(t) t.remove();
  return true;
}
function ui14BroodEggHop(a, b, delayMs){
  const egg = document.createElement('div'); egg.className = 'sfx ui14-brood-egg'; egg.setAttribute('aria-hidden', 'true'); egg.textContent = '🐣'; document.body.appendChild(egg);
  const s = {t: 0}, peak = Math.min(a.y, b.y) - 60, dur = .42;
  gsap.set(egg, {x: a.x, y: a.y, xPercent: -50, yPercent: -50, scale: .5, opacity: 0});
  const tl = gsap.timeline({delay: (delayMs || 0) / 1000, onComplete: ()=> egg.remove()});
  tl.to(egg, {opacity: 1, scale: 1, duration: .08})
    .to(s, {t: 1, duration: dur, ease: 'none', onUpdate: ()=>{ const q = s.t, x = a.x + (b.x - a.x) * q, y = (1-q)*(1-q)*a.y + 2*(1-q)*q*peak + q*q*b.y; gsap.set(egg, {x, y, rotation: (b.x >= a.x ? 1 : -1) * 220 * q}); }}, 0)
    .to(egg, {scaleX: 1.35, scaleY: .7, duration: .07, ease: 'power2.out'}, dur)
    .to(egg, {scaleX: 1, scaleY: 1.1, opacity: 0, duration: .22, ease: 'power1.in'}, dur + .07);
  egg.dataset.landMs = String(Math.round((dur + (delayMs || 0) / 1000) * 1000));
  setTimeout(()=> egg.remove(), 1600 + (delayMs || 0));
  return Math.round(dur * 1000) + (delayMs || 0);
}
function cardStatsLater(fn){ try{ if(typeof requestIdleCallback === 'function'){ requestIdleCallback(()=>{ try{ fn(); }catch(e){} }, {timeout:4000}); return; } }catch(e){} setTimeout(()=>{ try{ fn(); }catch(e){} }, 900); }
function neInspectDetailHTML(d){
  let lines = []; try{ lines = describeEffects(d, null, {terse:true}); }catch(e){}
  const rar = rarityLabelOf(d.rarity || 'common');
  const chips = [`<span class="cd-chip cd-rar rar-${escapeAttr(String(d.rarity || 'common'))}">${escapeHtml(rar)}</span>`, cardSeriesOf(d) === 'series0' ? '' : cardSeriesChipHTML(d)]
    .concat((d.species || []).slice(0, 2).map(sp=> `<span class="cd-chip cd-species">${speciesIcon(sp)} ${escapeHtml(sp)}</span>`)).join('');
  let where = ''; try{ where = cardWhereToGetText(d); }catch(e){}
  let wherePill = ''; try{ const src = packViewSourceOf(d)  , tier = Number(src && src.tier) || 0;
    if(src && src.kind === 'pack' && d.faction !== 'base' && tier >= 1 && tier <= 6){ const nm = typeof packTierName === 'function' ? packTierName(tier) : '';
      wherePill = `<span class="pl2-where-pill" title="${escapeAttr(nm || where)}">📦 ${escapeHtml(TX('ui.pl2-pack-n', {n: tier}))}</span>`; }
    else if(src && src.kind === 'starpath') wherePill = `<span class="pl2-where-pill c18-sp-pill" title="${escapeAttr(where)}">⭐ ${escapeHtml(TX('ui.c18-pill-starpath'))}</span>`;
    else if(where) wherePill = `<span class="pl2-where-pill is-text">${escapeHtml(where)}</span>`; }catch(e){}
  return `<aside class="ci-detail" aria-label="${escapeAttr(d.name || '')}">
    <div class="cd-chips">${chips}</div>
    <div class="cd-abilities"><h3>Abilities</h3>${lines.length ? abilityListHTML(lines) : '<p class="panel-sub">No special abilities — a plain stat card.</p>'}</div>
    ${d.flavor ? `<div class="flavor">${d.flavor}</div>` : ''}
    ${wherePill ? `<div class="pl2-where" aria-label="${escapeAttr(where)}">${wherePill}</div>` : ''}
  </aside>`;
}
function mountDetailView(host, d, st){
  const defId = d.id;
  st.skins = st.skins || (window.UnitFX ? UnitFX.skinsFor(defId) : []);
  if(st.skin === undefined) st.skin = window.UnitFX ? UnitFX.equippedSkin(defId) : null;
  const faceHTML = ()=>{ const skinCls = st.skin && window.UnitFX && UnitFX.SKINS[st.skin] ? ' has-skin ' + (UnitFX.SKINS[st.skin].tileClass || '') : '';
    return cardTileHTML(Object.assign({}, d, {locked:false}), {editable:false, size:'detail', extraClass:'ci-tile dc-tile' + (st.finish ? ' is-holo ' + st.finish + (st.finish === 'holo-cosmos' ? ' holo-starlight' : '') : '') + (st.shiny ? ' is-shiny' : '') + skinCls + (st.theirs ? '' : p3TileCls(defId, 'detail'))  }) + '<span class="ci-sheen" aria-hidden="true"></span>'; };
  host.querySelector('.dc-slot').innerHTML = detailCardHTML(d, {tile: faceHTML(), shadow: true, cls: 'dc-main', alias: {stage: 'ci-stage-in', spin: 'ci-spin', face: 'ci-face', front: 'ci-front', back: 'ci-back'}});
  const ctl = mountDetailCard(host.querySelector('.dc-slot'), {slow: st.slow});
  const front = host.querySelector('.dc-front');
  const redraw = ()=>{ ctl.setFront(faceHTML()); if(st.finish) try{ decorateHolo(front); }catch(e){} };
  if(st.finish) try{ decorateHolo(front); }catch(e){}
  host.querySelectorAll('[data-dc-spin]').forEach(b=> b.addEventListener('click', ()=> ctl.spinOnce()));
  host.querySelectorAll('[data-dc-flip]').forEach(b=> b.addEventListener('click', ()=> ctl.flip(1)));
  host.querySelectorAll('.ci-fin:not(.ci-skin)').forEach(b=> b.addEventListener('click', ()=>{ st.finish = b.dataset.fin || ''; host.querySelectorAll('.ci-fin:not(.ci-skin)').forEach(x=> x.classList.toggle('is-on', x === b)); ctl.show('front'); redraw(); }));
  host.querySelectorAll('.ci-skin').forEach(b=> b.addEventListener('click', ()=>{
    const id = b.dataset.skin || null, msg = host.querySelector('.ci-skin-msg'), k = id && st.skins.find(x=> x.id === id);
    if(k && !k.owned && adminModeEnabled){ UnitFX.grantSkin(id); k.owned = true; b.textContent = EmojiStyle.textOf(b).replace(/ 🔒️?/u, ''); }
    st.skin = id; host.querySelectorAll('.ci-skin').forEach(x=> x.classList.toggle('is-on', x === b)); ctl.show('front'); redraw();
    if(!k || k.owned){ UnitFX.equipSkin(defId, id); if(msg) msg.textContent = id ? `You own ${k.name}: it dresses one copy. Put that copy in your deck at the Camp.` : 'The default look.'; }
    else if(msg) msg.textContent = `Preview only: you don't own ${k.name} yet.`; }));
  const fxb = host.querySelector('.ci-fxbtn');
  if(fxb) fxb.addEventListener('click', ()=>{
    const fx = UnitFX.resolve(Object.assign({}, d), false), sk = st.skin && UnitFX.SKINS[st.skin], tile = front.querySelector('.card-tile');
    const kind = (sk && sk.fx && sk.fx.attack) || fx.attack, hit = (sk && sk.fx && sk.fx.hit) || fx.hit;
    const r = ctl.el.getBoundingClientRect(), tgt = document.createElement('div');
    tgt.style.cssText = `position:fixed; left:${Math.min(innerWidth - 60, r.right + 40)}px; top:${r.top + r.height * 0.3}px; width:40px; height:52px; pointer-events:none;`;
    document.body.appendChild(tgt); setTimeout(()=> tgt.remove(), 1200);
    ctl.show('front');
    if(kind){ UnitFX.attackFx(kind, tile, tgt, 600); if(SoundKit[kind]) SoundKit[kind](600); }
    else if(hit && hit !== 'blunt'){ UnitFX.hitMark(hit, tile); if(SoundKit[hit]) SoundKit[hit](); } });
  return ctl;
}
function openCardInspector(defId, opts){
  opts = opts || {};
  const d = getCardDefs()[defId]; if(!d) return;
  if(!opts.pull && !opts.over && document.getElementById('cardDetailOverlay')){ openCardDetail(defId, {returnFocus: opts.returnFocus}); return; }
  if(cardInspectStop) cardInspectStop();
  const st = {finish: opts.foil ? holoClass(d).replace('is-holo','').trim().split(/\s+/)[0] : '', shiny: !!(opts.pull && opts.pull.shiny)};
  if(opts.pull){ st.finish = opts.pull.foil ? ((copyFinishClass(d, {foil:true, finish: opts.pull.finish}).match(/holo-[a-z]+/) || [''])[0]) : ''; }
  const ov = document.createElement('div');
  ov.className = 'card-inspect ci-split'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true');
  ov.setAttribute('aria-label', 'Inspect: ' + (d.name||''));
  ov.innerHTML = `<button type="button" class="ci-x" aria-label="${'Close'}">✕</button>
    <div class="ci-stage"><div class="dc-slot"></div></div>
    ${detailBarHTML(d, Object.assign(st, {skins: window.UnitFX ? UnitFX.skinsFor(defId) : [], skin: window.UnitFX ? UnitFX.equippedSkin(defId) : null}), {name: true})}${neInspectDetailHTML(d)}`;
  document.body.appendChild(ov);
  const ctl = mountDetailView(ov, d, st);
  neInspectFlyIn(ov, opts.returnFocus);
  const onKey = e=>{
    if(e.key === 'Escape'){ e.stopImmediatePropagation(); e.preventDefault(); close(); }
    else if((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !(e.target && e.target.closest && e.target.closest('.dc-stage'))){ e.preventDefault(); ctl.flip(e.key === 'ArrowLeft' ? -1 : 1); }
  };
  const unInert = bwInertOthers(ov);
  const close = ()=>{
    ctl.destroy(); window.removeEventListener('keydown', onKey, true); unInert(); ov.remove(); cardInspectStop = null;
    if(opts.returnFocus && opts.returnFocus.focus) opts.returnFocus.focus();
  };
  cardInspectStop = close;
  window.addEventListener('keydown', onKey, true);
  ov.querySelector('.ci-x').addEventListener('click', close);
  ov.addEventListener('click', e=>{ if(e.target === ov) close(); });
  ov.querySelector('.ci-x').focus();
}
function codexPlacementHTML(d){
  const raw = rawCardDef(d.id) || d;
  const src = raw.source || {};
  const auto = cardSourceOf(Object.assign({}, raw, {source:null}));
  const autoLabel = auto.kind==='base' ? (auto.tutorialReward ? 'auto: Tutorial reward' : 'auto: Base') : 'not obtainable';
  const mapOpt = m=> `<option value="${escapeAttr(m.id)}" ${src.kind==='map'&&src.id===m.id?'selected':''}>Map ${mapNumberOf(m.id) ?? '?'}${m.sub ? ' (side)' : ''} · ${escapeHtml(m.name)}</option>`;
  const bySeason = {}; CONQUEST_MAPS.forEach(m=>{ const b = mapBandOf(mapNumberOf(m.id) ?? 999); (bySeason[b.label] = bySeason[b.label] || []).push(m); });
  const maps = Object.entries(bySeason).map(([lab, ms])=> `<optgroup label="${escapeAttr(lab)}">${ms.sort((a,b)=> (mapNumberOf(a.id)??999) - (mapNumberOf(b.id)??999)).map(mapOpt).join('')}</optgroup>`).join('');
  return `<div class="panel cd-placement" id="cdPlacement">
    <h4>📂 From <span class="panel-sub-inline">(admin · where players get this card)</span></h4>
    <div class="cdp-row">
      <select id="cdpKind" aria-label="Source type">
        <option value="" ${!src.kind?'selected':''}>Unassigned (${escapeHtml(autoLabel)})</option>
        <option value="base" ${src.kind==='base'?'selected':''}>Tutorial & Base</option>
        <option value="map" ${src.kind==='map'?'selected':''}>Skirmish reward</option>
        <option value="pack" ${src.kind==='pack'?'selected':''}>Pack (Shop)</option>
        <option value="event" ${src.kind==='event'?'selected':''}>Event</option>
        ${src.kind==='starpath' ? `<option value="starpath" selected>Star path (${escapeHtml(c18StarPathName(src.path))}, mark ${escapeHtml(src.node || '?')})</option>` : ''  }
      </select>
      <select id="cdpMap" aria-label="Map" ${src.kind==='map'?'':'hidden'}>${maps}</select>
      <select id="cdpNode" aria-label="Skirmish" ${src.kind==='map'?'':'hidden'}>${nodeOptionsHTML(src.kind==='map' ? src.id : CONQUEST_MAPS[0].id, src.node)}</select>
      <select id="cdpPackTier" aria-label="Which pack pool" ${src.kind==='pack'?'':'hidden'}>${packPoolOptionsHTML(src.kind==='pack' ? (parseInt(src.tier,10)||1) : 1)}</select>
      <input id="cdpEventTheme" type="text" aria-label="Event theme" placeholder="Theme (e.g. Christmas)" value="${src.kind==='event'?escapeAttr(src.theme||''):''}" ${src.kind==='event'?'':'hidden'}>
      <input id="cdpEventName" type="text" aria-label="Event name" placeholder="Event (e.g. Winter Lights 2026)" value="${src.kind==='event'?escapeAttr(src.name||''):''}" ${src.kind==='event'?'':'hidden'}>
    </div>
    <label class="field-checkbox-row"><input type="checkbox" id="cdpHidden" ${raw.hidden === false ? '' : 'checked'}> Hidden — players don’t know it exists until they first see it</label>
    <p class="cdp-obtain ${isUnattainable(d) ? 'is-no' : 'is-yes'}">${isUnattainable(d) ? escapeHtml(cdpNotObtainableText(d)) : `✅ Obtainable: ${escapeHtml(cardWhereToGetText(d))}`}</p>
    <div class="cdp-actions"><button type="button" class="btn small primary" id="cdpSave">Save placement</button><span class="cdp-msg" id="cdpMsg"></span></div>
  </div>`;
}
function recordMatchResult(winner, mode){
  const s = loadMatchStats();
  s.played += 1;
  if(winner===1){
    s.wins += 1;
    s.curStreak = s.curStreakType==='win' ? s.curStreak+1 : 1;
    s.curStreakType = 'win';
    if(s.curStreak > s.bestWinStreak) s.bestWinStreak = s.curStreak;
    if(!mode || mode === 'ai'){ grantCurrency('gold', econPay('quickMatch', 'gold', 10)); grantCurrency('dust', econPay('quickMatch', 'dust', 2)); }
  } else if(winner===2){
    s.losses += 1;
    s.curStreak = s.curStreakType==='loss' ? s.curStreak+1 : 1;
    s.curStreakType = 'loss';
  } else {
    s.draws += 1;
    s.curStreak = 0; s.curStreakType = null;
  }
  saveMatchStats(s);
}
function newAchievementsChipHTML(m){
  try{
    if(!m || !m.over) return '';
    if(m.mode==='tutorial') return '';
    if(!m.newAchv){
      let seen; try{ seen = new Set(JSON.parse(localStorage.getItem(ACHV_ANNOUNCED_KEY) || '[]')); }catch(e){ seen = new Set(); }
      const ctx = achievementContext();
      const ready = ACHIEVEMENT_DEFS.filter(d=> achievementStatus(d, ctx).claimable);
      m.newAchv = ready.filter(d=> !seen.has(d.id));
      ready.forEach(d=> seen.add(d.id)); try{ localStorage.setItem(ACHV_ANNOUNCED_KEY, JSON.stringify([...seen])); }catch(e){}
    }
    if(!m.newAchv.length) return '';
    const names = m.newAchv.slice(0, 2).map(d=> (d.icon ? d.icon + " " : "") + escapeHtml(d.title || d.id)).join(', ') + (m.newAchv.length > 2 ? ` +${m.newAchv.length - 2}` : '');
    return `<div class="winloss-achv" role="status"><span class="wa-ico">🏆</span><span><b>${m.newAchv.length === 1 ? _t('New achievement') : _t('New achievements')}</b> ${names}</span></div>`;
  }catch(e){ return ''; }
}
function claimAchievement(id){
  const def = ACHIEVEMENT_DEFS.find(a=>a.id===id);
  if(!def) return false;
  const ctx = achievementContext();
  const {complete, claimed} = achievementStatus(def, ctx);
  if(!complete || claimed) return false;
  Object.keys(def.reward).forEach(kind=> grantCurrency(kind, def.reward[kind]));
  try{ const fn = achievementFactionCards(id); if(fn){ const got = grantFactionRewardCards(fn); if(got.length){ ui27AchvCardsPending.push(...got); ui36SaveAchvCards(id, got);   } } }catch(e){}
  myClaimedAchievements.add(id);
  saveClaimedAchievements();
  try{ cos2Granted(BramblewoodCosmetics.grantEvent({kind: 'achievement', id})); }catch(e){}
  return true;
}
function ui36SaveAchvCards(id, ids){ try{ const o = ui36AchvCards(); o[id] = (o[id] || []).concat(ids); localStorage.setItem(UI36_CARDS_KEY, JSON.stringify(o)); }catch(e){} }
async function walletRead(){
  const uid = cloudUserId; if(!sbClient || !isSignedIn() || !cloudSyncSettled()) return;
  try{ await walletIdle(); const { data, error } = await walletAsk(uid);
    if(error || !data || uid !== cloudUserId || cloudCurPushInFlight) return;
    await walletSettle(data, uid); }catch(e){}
}
function deckFromRow(r){
  const raw = (r.counts && typeof r.counts === 'object' && !Array.isArray(r.counts)) ? r.counts : {}, counts = {};
  Object.keys(raw).forEach(k=>{ if(k !== DECK_META_KEY && typeof raw[k] === 'number') counts[k] = raw[k]; });
  const meta = raw[DECK_META_KEY] && typeof raw[DECK_META_KEY] === 'object' ? raw[DECK_META_KEY] : null;
  const d = {id: r.id, name: r.name || 'Deck', characterId: r.character_id || null, leaderId: r.leader_id || null,
    counts, updatedAt: Date.parse(r.updated_at) || 0};
  if(r.looks && typeof r.looks === 'object') d.looks = r.looks;
  else if(meta && meta.looks && typeof meta.looks === 'object' && !Array.isArray(meta.looks)) d.looks = meta.looks;
  if(r.deleted_at) d.deletedAt = Date.parse(r.deleted_at) || 1;
  return d;
}
function deckSyncNetError(error){ return !error || error.name === 'TypeError' || /fetch|network|timeout|offline|Load failed/i.test(String(error.message || error)) || error.status === 0; }
function fix3AuthRedirectUrl(){ try{ return location.href.split('#')[0].split('?')[0]; }catch(e){ return undefined; } }
function gsiRandomNonce(){ const a = new Uint8Array(16); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach((_, i)=>{ a[i] = Math.floor(Math.random() * 256); }); return [...a].map(b=> b.toString(16).padStart(2, '0')).join(''); }
function authErrorText(err, mode){
  const raw = ((err && err.message) || '').toLowerCase();
  if(raw.includes('invalid login credentials')) return 'Wrong email or password. If you signed up with Google, use “Sign in with Google” — you can add a password from your Profile afterwards.';
  if(raw.includes('already registered') || raw.includes('already been registered') || raw.includes('already exists')) return 'That email already has an account — use Login (or Sign in with Google if that’s how you signed up).';
  if(raw.includes('email not confirmed')) return 'Check your inbox and confirm your email first, then Login.';
  if(raw.includes('password')) return (err && err.message) || 'Password must be at least 8 characters.';
  return (err && err.message) || (mode==='create' ? 'Could not create your account — try again.' : 'Login failed — try again.');
}
function wireAuthForm(prefix, onSuccess){
  const msgEl = document.getElementById(prefix+'Msg');
  const showMsg = (text, isError)=>{ if(!msgEl) return; msgEl.hidden = false; msgEl.textContent = text; msgEl.classList.toggle('error', !!isError); };
  const formEl = document.getElementById(prefix + 'AuthForm'), gate = formEl && formEl.closest('#authGateOverlay'); let workingOn = false;
  const working = on=>{ if(on === workingOn) return; workingOn = on; if(formEl) formEl.inert = on; if(gate) gate.hidden = on; cloudAuthBusyAdd(on ? 1 : -1);
    if(on && !gate) showMsg(TX('ui.ui12-loading-save'), false); else if(!on && !gate && msgEl && !msgEl.classList.contains('error')) msgEl.hidden = true;
    const sp = document.getElementById('splashScreen'); if(on && gate && (!sp || sp.hidden)) showToast(TX('ui.ui12-loading-save')); };
  const g = document.getElementById(prefix+'GoogleBtn');
  if(g) g.addEventListener('click', async ()=>{ if(g.disabled) return; try{ await cloudSignInWithGoogle(); }catch(err){ showMsg(authErrorText(err), true); } });
  { const host = document.getElementById(prefix + 'GsiHost');
    if(g && host && !g.disabled){ g.hidden = true;
      gsiMountButton(host, ()=>{ working(false); onSuccess('login'); }, err=>{ working(false); showMsg(authErrorText(err), true); }, ()=> working(true)).then(ok=>{
        if(!document.body.contains(g)) return;
        if(ok){ g.classList.remove('gsi-btn'); g.classList.add('auth-other-link'); g.textContent = TX('ui.ui10-other-signin'); g.hidden = false; host.hidden = false; }
        else { host.hidden = true; g.hidden = false; } }); } }
  const vals = ()=> ({email:(document.getElementById(prefix+'Email')||{}).value?.trim()||'', password:(document.getElementById(prefix+'Password')||{}).value||''});
  const form = document.getElementById(prefix+'EmailForm');
  if(form) form.addEventListener('submit', async e=>{
    e.preventDefault();
    const {email, password} = vals();
    if(!email || !password){ showMsg('Enter your email and password.', true); return; }
    if(!(await bwAsk(TX('dialog.logging-in-loads-that-account-s')))) return;
    working(true);
    try{ await cloudSignIn(email, password); matchHistoryList = null; working(false); onSuccess('login'); }
    catch(err){ working(false); showMsg(authErrorText(err,'login'), true); }
  });
  const create = document.getElementById(prefix+'CreateBtn');
  if(create) create.addEventListener('click', async ()=>{
    const {email, password} = vals();
    if(!email || password.length<8){ showMsg('Enter an email and a password of 8+ characters.', true); return; }
    working(true);
    try{
      const data = await cloudLinkEmail(email, password);
      working(false);
      if(data && data.user && Array.isArray(data.user.identities) && data.user.identities.length===0){ showMsg(authErrorText({message:'already registered'}), true); return; }
      if(data && !data.session && data.user && !data.user.email_confirmed_at){ showMsg(TX('ui.fix3-confirm-email'), false); return; }
      onSuccess('create');
    }catch(err){ working(false); showMsg(authErrorText(err,'create'), true); }
  });
}
function wireAuthGateModal(){
  const overlay = document.getElementById('authGateOverlay');
  const closeBtn = document.getElementById('authGateCloseBtn');
  if(closeBtn) closeBtn.addEventListener('click', closeAuthGateModal);
  const laterBtn = document.getElementById('authGateLaterBtn');
  if(laterBtn) laterBtn.addEventListener('click', closeAuthGateModal);
  if(overlay) overlay.addEventListener('click', e=>{ if(e.target===overlay) closeAuthGateModal(); });
  wireAuthForm('authGate', ()=>{
    const fn = authGatePendingAction; authGatePendingAction = null;
    closeAuthGateModal();
    if(fn) fn();
    refreshAuthGateUI(); fix3AfterSignIn(true);
  });
}
function blossomsShown(){ try{ return blossomsOpen() || ((myCurrencies && myCurrencies.blossoms) || 0) > 0; }catch(e){ return false; } }
function blossomWinPay(mapId, node){
  const k = node && node.kind, base = BRAMBLE_WIN_BLOSSOMS[k] || BRAMBLE_WIN_BLOSSOMS[typeof baseKind === 'function' ? baseKind(k) : k] || BRAMBLE_WIN_BLOSSOMS.skirmish;
  let n = 0; try{ n = mapNumberOf(mapId) || 0; }catch(e){}
  return Math.round(base * (1 + BRAMBLE_MAP_STEP * Math.max(0, n)));
}
function staminaAffordable(c){ return !!c && (myCurrencies.dust||0) >= (c.dust||0) && Object.entries(c.mats||{}).every(([id, n])=> ownedCount(id) >= n); }
function energyUpgradeCost(){ return UPGRADE_COSTS.energyUpgradeStep * (energyUpgradesBought() + 1); }
function eng52AtBaseLevel(defs){ const out = Object.assign({}, defs);
  Object.keys(out).forEach(id=>{ const b = out[id]; if(!b) return; const L = cardBaseLevel(b); if(b.levelSkills || L < 1) out[id] = Object.assign({}, b, {effects: effectsAtLevel(b, L)}); });
  return out; }
function lumberDrawNudges(m){
  if(!m || m.over || m.adminTest || m.mode==='sandbox' || !pitchAllowedIn(m) || m.players[1] == null) return;
  const me = m.players[viewerHandPid(m)] || m.players[1], defs = getCardDefs();
  const costly = me.hand.filter(h=> ((defs[h.defId]||{}).cost||0) > (me.lumber||0));
  if(!costly.length) return;
  if(!loadDialogueFlags()[LUMBER_LESSON_FLAG] && !adminModeEnabled){ if(!PITCH_LESSON.every(t=> coachSeen.has(t.id))) return; setDialogueFlag(LUMBER_LESSON_FLAG, true); }
  let n = 0; try{ n = +localStorage.getItem(LUMBER_NUDGE_KEY) || 0; }catch(e){}
  if(n >= 8) return;
  m._lumberNudged = m._lumberNudged || new Set();
  costly.forEach(h=>{ if(m._lumberNudged.has(h.uid)) return; const el = document.querySelector(`#handStrip [data-handuid="${h.uid}"]`); if(!el) return;
    m._lumberNudged.add(h.uid); n++; try{ localStorage.setItem(LUMBER_NUDGE_KEY, String(n)); }catch(e){}
    const tag = document.createElement('span'); tag.className = 'lumber-nudge'; tag.setAttribute('aria-hidden', 'true'); tag.textContent = '🪵 Needs Lumber';
    el.appendChild(tag); setTimeout(()=> tag.remove(), 3600); });
}
function maybeRarityLesson(){
  if(loadDialogueFlags()[RARITY_LESSON_FLAG]) return;
  if(typeof matchState !== 'undefined' && matchState && !matchState.over) return;
  if(typeof currentTab !== 'undefined' && currentTab !== 'codex') return; if(typeof codexSubTab !== 'undefined' && codexSubTab === 'forge') return;
  const d = rarityLessonPick(); if(!d) return;
  setDialogueFlag(RARITY_LESSON_FLAG, true);
  DIALOGUES.lesson_rarity = rarityLessonScript(d);
  try{ playDialogue('lesson_rarity', {force:true}); }catch(e){}
}
function receiveLockedCard(id, source){
  if(!id || myUnlockedCardIds.has(id) || myLockedReceivedCardIds.has(id)) return false;
  noteSighted([id]);
  myLockedReceivedCardIds.add(id);
  saveLockedReceivedCardIds();
  const d = getCardDefs()[id] || {};
  logTxn({action:'receivedLocked', cardId:id, cardName:d.name, icon:d.icon, source: source||'Trade', before:null, after:null});
  return true;
}
function lifetimeDuplicates(id){ return Math.max(myCardDupsLifetime[id]|0, Math.max(0, (myCardCopies[id]||[]).filter(c=> !(c && c.m)).length - 1)); }
function deckCopyLevels(id, n){
  copyModelOn(); copyModelSync(id); const a = myCardCopies[id] || [], o = copyOrder(id), out = [];
  let picks = []; try{ picks = typeof deckCopyPicks === 'function' ? deckCopyPicks(id) : []; }catch(e){ picks = []; }
  if(picks.length){ const uids = deckCopyUidsFor(id, n); uids.forEach(u=>{ const c = a.find(x=> x && x.uid === u); out.push(c ? copyLevel(id, c) : copyBaseLevelOf(id)); });
    while(out.length < n) out.push(copyBaseLevelOf(id)); return out.sort((x, y)=> y - x); }
  for(let k = 0; k < n; k++) out.push(k < o.length ? copyLevel(id, a[o[k]]) : copyBaseLevelOf(id));
  return out;
}
function copyRekey(id, c, u){ const old = c.uid; c.uid = u; if(!old || old === u) return;
  const m = typeof myCardSockets !== 'undefined' && myCardSockets[id]; if(m && m[old] != null && m[u] == null){ m[u] = m[old]; delete m[old]; try{ saveCardSockets(); }catch(e){} }
  try{ const p = typeof deckLooksAll === 'function' && deckLooksAll()['~picks']; if(p && Array.isArray(p[id]) && p[id].includes(old)){ p[id] = p[id].map(x=> x === old ? u : x); saveDeckLooks(); } }catch(e){} }
function canDisenchantCard(d){ if(!d || d.token || d.hero || d.cardType === 'materia') return false; const r = d.rarity || 'common'; return !(cardSourceOf(d).kind === 'base' || isFactionPoolDef(d)   || r === 'starter' || r === 'quest' || r === 'questunique' || isEventCard(d) || (d.source && d.source.kind === 'quest')); }
function disenchantSummary(){
  const defs = getCardDefs(); let copies = 0, dust = 0; const per = [];
  Object.keys(myCardCopies).forEach(id=>{ const idx = disenchantableCopies(id); if(!idx.length) return; const d = defs[id]; const each = idx.reduce((t, i)=> t + disenchantValue(d, myCardCopies[id][i]), 0); copies += idx.length; dust += each; per.push({id, n:idx.length, dust:each}); });
  return {copies, dust, per};
}
function meltCardValue(id, uid){
  const d = getCardDefs()[id]; if(!d || !canDisenchantCard(d) || myCardPrestige[id]) return null;
  const copies = myCardCopies[id] || []; if(!copies.length) return null;
  const base = cardBaseLevel(forgeBaseDef(id));
  if(!copyModelOn()) return null;
  copyModelSync(id);
  const c = copyByUid(id, uid), L = copyLevel(id, c), cr = forgeCreditOf(id), spare = disenchantableCopies(id, c && c.uid);
  const spent = forgeSpentOn(id, L);
  const copiesDust = spare.reduce((t, i)=> t + disenchantValue(d, copies[i]), 0);
  const v = {dust: copiesDust + Math.round((spent.dust + cr.dust) * 0.97), gold: Math.round((spent.gold + cr.gold) * 0.97), copies: spare.length, level: L, base, uid: c && c.uid};
  return (v.dust || v.gold) ? v : null;
}
function playerLevelCap(defId){ const d = forgeBaseDef(defId); return (d && d.kind === 'baby') ? 10   : isBaseLevelCapped(d) ? BASE_CARD_LEVEL_CAP : 10; }
function levelCostMult(defId){
  const d = forgeBaseDef(defId); if(!d) return 1;
  let k = levelCostTierMult(defId);
  if(d.hero) k *= UPGRADE_COSTS.modifiers.hero; else if(isEventCard(d)) k *= UPGRADE_COSTS.modifiers.event; else if(isBaseLevelCapped(d)) k *= (UPGRADE_COSTS.modifiers.base != null ? UPGRADE_COSTS.modifiers.base : 1);   else if(isQuestOrBaseCard(d)) k *= UPGRADE_COSTS.modifiers.questBase;
  return k;
}
function limitBreakDupsNeeded(d){ const r = (d && d.rarity) || 'common'; if(LIMIT_BREAK_DUPS[r] != null) return LIMIT_BREAK_DUPS[r]; const as = (RARITY_DEFS.find(x=> x.key===r) || {}).as; return LIMIT_BREAK_DUPS[as] || 10; }
function limitBreakState(defId, uid){
  const d = forgeBaseDef(defId), L = forgeCopyLevel(defId, uid), dups = lifetimeDuplicates(defId), dupsNeed = limitBreakDupsNeeded(d);
  if(!canLimitBreakDef(d)) return {ok:false, why:'none'};
  const base = {dups, dupsNeed};
  if(L >= LIMIT_BREAK_LEVEL) return Object.assign({ok:false, why:'done'}, base);
  if(levelGateNeed(LIMIT_BREAK_LEVEL)) return Object.assign({ok:false, why:'map', need: levelGateNeed(LIMIT_BREAK_LEVEL)}, base);
  if(L < 10) return Object.assign({ok:false, why:'level'}, base);
  if(dups < dupsNeed) return Object.assign({ok:false, why:'dups'}, base);
  const c = limitBreakCost(defId, uid);
  return Object.assign({ok: (myCurrencies.dust||0) >= c.dust && (myCurrencies.gold||0) >= c.gold, why: 'cost', cost: c}, base);
}
function resetForgeProgress(){
  try{ copyModelOn(); }catch(e){}
  const ids = new Set(Object.keys(myCardLevels || {}).concat(Object.keys(myCardCopies || {})));
  let cards = 0, zero = 0;
  ids.forEach(id=>{ if(id === HERO_ID) return;
    const base = cardBaseLevel(copyBaseDef(id)), a = myCardCopies[id] || [], was = getCardLevel(id);
    const L = a.some(c=> c && (c.tut || c.lv0 || c.hatch)) ? 0 : base;
    a.forEach(c=>{ if(!c || typeof c !== 'object') return; c.level = L; delete c.cr; delete c.free; if(L < base) c.hatch = 1; else delete c.hatch; });
    delete myCardLevels[id];
    if(L < base){ hatchlingIds().add(id); zero++; }
    if(was !== L) cards++; });
  Object.keys(myForgeCredit || {}).forEach(k=> delete myForgeCredit[k]);
  Object.keys(myCardPrestige || {}).forEach(k=> delete myCardPrestige[k]);
  saveCardCopies(); saveCardLevels(); saveForgeCredit(); saveCardPrestige(); saveHatchlings();
  try{ invalidateCardDefs(); }catch(e){}
  return {cards, zero};
}
function forgeTier(){
  let t = 0; try{ t = +localStorage.getItem(FORGE_TIER_KEY) || 0; }catch(e){}
  if(!t){
    let hi = 0; try{ Object.keys(myCardCopies||{}).forEach(id=>{ const L = getCardLevel(id)||0; if(L > hi) hi = L; }); }catch(e){}
    t = (FORGE_TIERS.find(x=> x.cap >= Math.min(10, hi)) || FORGE_TIERS[FORGE_TIERS.length-1]).tier;
    try{ localStorage.setItem(FORGE_TIER_KEY, String(t)); }catch(e){}
  }
  return Math.max(1, Math.min(FORGE_TIERS.length, t));
}
function canUpgradeForge(){
  const next = FORGE_TIERS[forgeTier()]; if(!next) return {ok:false, why:'max'};
  if(!adminModeEnabled && playerMapReach() < next.map) return {ok:false, why:'map', next};
  if((myCurrencies.gold||0) < next.cost.gold || (myCurrencies.dust||0) < next.cost.dust || (myCurrencies.metal||0) < (next.metal||0)) return {ok:false, why:'cost', next};
  if(!adminModeEnabled && next.strange && ownedCount('strange-materia') < next.strange) return {ok:false, why:'strange', next};
  return {ok:true, next};
}
function canLeadDef(d){
  if(!d || d.token || d.test || d.hero || !(!d.cardType || d.cardType === 'unit')) return false;
  if(d.effects && (d.effects.leader || d.effects.dictator)) return true;
  return RARITY_TIER_BANDS.indexOf(d.rarity || 'common') >= RARITY_TIER_BANDS.indexOf('heroic');
}
function ownedDropCastles(){ try{ return new Set(JSON.parse(localStorage.getItem(CASTLES_OWNED_KEY)||'[]')); }catch(e){ return new Set(); } }
function wireDeckTop(){
  { const st = document.querySelector('#deckHeroBanner [data-deck-stats]'); if(st) st.onclick = ()=>{ deckStatsOn = !deckStatsOn; refreshDeckHeroBanner(); const n = document.querySelector('#deckHeroBanner [data-deck-stats]'); if(n) n.focus({preventScroll: true}); }; }
  document.querySelectorAll('#deckHeroBanner [data-loadout]').forEach(b=> b.addEventListener('click', ()=> openLoadoutPicker(b.dataset.loadout)));
  const nm = document.querySelector('#deckHeroBanner [data-rename-deck]');
  if(nm){ nm.addEventListener('click', ()=> startDeckRename(nm, nm.dataset.renameDeck));
    nm.addEventListener('keydown', e=>{ if((e.key==='Enter' || e.key===' ') && !nm.querySelector('input')){ e.preventDefault(); startDeckRename(nm, nm.dataset.renameDeck); } }); }
}
function characterDescHTML(ch){
  const e = ch.effects||{};
  const bits = [];
  if(e.startGold) bits.push(`Start with +${e.startGold} 🪵`);
  if(e.firstUnitAtkBonus) bits.push(`1st unit played: +${e.firstUnitAtkBonus} ⚔`);
  if(e.unitHpBonus) bits.push(`Every unit played: +${e.unitHpBonus} ❤`);
  if(e.unitAtkBonus) bits.push(TX('ui.eng27-unit-atk-desc', {n: e.unitAtkBonus}));
  if(e.flyerAtkBonus) bits.push(`Flying units played: +${e.flyerAtkBonus} ⚔`);
  if(e.habitatBonus && typeof e.habitatBonus === 'object'){ const hb = e.habitatBonus; bits.push(TX('ui.c18-habitat-desc', {kin: [].concat(hb.kin || []).map(k=> _t(k)).join(' / '), a: hb.atk || 0, h: hb.hp || 0})); }
  if(e.leaderBoon){ const b = e.leaderBoon === true ? {atk:2, hp:3} : e.leaderBoon; bits.push(TX('ui.eng26-leader-boon-desc', {a: b.atk||0, h: b.hp||0})); }
  if(e.castleRegen) bits.push(TX('ui.en8-castle-regen', {n: e.castleRegen}));
  if(e.enemyWaitBonus) bits.push(`The enemy's first 3 units arrive with +${e.enemyWaitBonus} ⏳ Wait`);
  if(e.castleBolt) bits.push(`Each round a ballista bolt hits a random enemy unit for ${e.castleBolt}`);
  if(e.aimedBolt) bits.push(TX('ui.eng23-bolt-desc', {n: e.aimedBolt}));
  if(e.feed){ const f = eng23FeedCfgApp(e.feed); bits.push(TX('ui.eng23-feed-desc', {n: f.repair, a: f.attack, k: f.feeds})); }
  if(e.castleLumberEvery) bits.push(`+${Number(e.castleLumberAmount) > 0 ? Math.round(e.castleLumberAmount) : 1} 🪵 every ${e.castleLumberEvery} rounds`);
  if(e.castleThorns) bits.push(`A unit that hits this bramble takes ${e.castleThorns}`);
  if(e.herbRefinery){ const hb = Object.assign({heal:3, damage:2, lumber:1}, typeof e.herbRefinery === 'object' ? e.herbRefinery : {}); bits.push(TX('ui.eng28-herb-line', {heal: hb.heal, n: hb.damage, lumber: hb.lumber})); }
  if(e.castleSpawn){ const sp = e.castleSpawn, d = getCardDefs()[sp.defId]; bits.push(`${(sp.count||1) > 1 ? (sp.count + '× ') : ''}${d ? d.name : sp.defId} join${(sp.count||1) > 1 ? '' : 's'} you on round ${sp.first||2}${sp.every ? ' and every ' + sp.every + ' rounds after' : ''}`); }
  return bits.length ? bits.join(' · ') : 'No passive — a plain, sturdy baseline.';
}
function brambleFxKeys(e){
  const fx = (e && e.ch && e.ch.effects) || {}, out = BRAMBLE_FX.map(x=> x.key).filter(k=> k !== 'smack' && k !== 'sweep' && k !== 'none' && fx[k]);
  ((e && e.attacks) || []).forEach(a=>{ const k = a && a.pattern === 'frontRow' ? 'sweep' : 'smack'; if(!out.includes(k)) out.push(k); });
  return out.length ? out : ['none'];
}
function brambleCounts(list){
  const o = {}, fx = {}; (list || []).forEach(e=>{ (e.origins || []).forEach(k=>{ o[k] = (o[k] || 0) + 1; }); brambleFxKeys(e).forEach(k=>{ fx[k] = (fx[k] || 0) + 1; }); });
  return {origins: o, fx};
}
function brambleRaidEntries(){
  const out = [], byName = new Map();
  let defs = []; try{ defs = liveRaidDefs(); }catch(e){ defs = []; }
  defs.forEach(def=> (def.parts || []).forEach(p=>{ let br = null; try{ br = raidBrambleOf(def, p.id); }catch(e){ br = null; } if(!br) return;
    let atks = []; try{ atks = (TrenchM.trenchConfig(def, p, null) || {}).attacks || []; }catch(e){ atks = (p.trench && p.trench.attacks) || []; }
    let e = byName.get(br.name);
    if(!e){ e = {ch: {id: 'raid-bramble-' + out.length, name: br.name, icon: br.icon, art: br.art, health: 0, rarity: 'mythic', archetypes: ['Castle'], effects: {}}, origins: ['raid'], owned: false, attacks: [], parts: [], raid: def.name || ''}; byName.set(br.name, e); out.push(e); }
    e.ch.health = Math.max(e.ch.health, Number((p.fight || {}).castleHp) || 0); e.parts.push(p.name || p.id);
    atks.forEach(a=>{ if(!e.attacks.some(x=> x.pattern === a.pattern && x.every === a.every && x.dmg === a.dmg && x.name === a.name)) e.attacks.push(a); }); }));
  return out;
}
function deckTotal(counts){ return Object.values(counts||{}).reduce((a,b)=> a + (typeof b === 'number' ? b : 0), 0); }
function wireDeckSlots(root, rerender){ (root || document).querySelectorAll('[data-deck-slot-buy]').forEach(b=> b.onclick = ()=>{ const r = buyDeckSlot();
  if(r === 'ok'){ neSlotJustOpened = Date.now(); setTimeout(()=>{ neSlotJustOpened = 0; }, 1500); showToast(TX('toast.ui4-slot-bought', {n: deckSlotsOwned()}), 'ok'); try{ SoundKit.unlockChime && SoundKit.unlockChime(); }catch(e){} rerender && rerender(); }
  else { denyShake(b); showToast(r === 'locked' ? TX('toast.ui4-slot-locked') : TX('toast.ui4-slot-cost'), 'warn'); } }); }
function saveHero(){ try{ localStorage.setItem(HERO_KEY, JSON.stringify(myHero)); }catch(e){} try{ soonCheckMilestones(); }catch(e){} }
function heroXpMigrate(h){
  if(h && h.xpv !== 2){ const old = heroLevelFromXp(Number(h.xp) || 0); h.lvBase = old.level; h.xpB = old.into; h.xpM = 0; h.xpv = 2; }
  return h;
}
function heroDef(){
  const h = myHero; if(!h) return null;
  const P = HERO_PEOPLES[h.people], L = heroLevelOf(h).level;
  const effects = {};
  Object.values(h.picks).forEach(k=>{
    const sd = heroSkillDef(k); if(!sd) return;
    if(sd.build) Object.assign(effects, sd.build(heroSkillValue(L)));
    else effects[k] = sd.kind==='boolean' ? true : heroSkillValue(L);
  });
  const artDef = CARD_DEFS_BASELINE[P.art] || {};
  return {id:HERO_ID, name: h.name || P.label, icon: P.icon, art: artDef.art || '', hero:true, heroLevel:L,
    attack: P.base.attack + h.alloc.atk, health: P.base.health + h.alloc.hp,
    cost: 1 + (L>=20) + (L>=50) + (L>=80), wait: Math.max(0, 1 - h.alloc.speed),
    rarity: heroRarityForLevel(L), archetypes: P.archetypes.slice(), effects, locked:false,
    flavor: `${P.label} · Level ${L}. Built by your own hand, one battle at a time.`};
}
function materiaBurstVfx(kind){
  if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const btn = document.querySelector('#heroCraftBtn, [data-fmb="craft"]'); if(!btn) return;
  const r = btn.getBoundingClientRect();
  const el = document.createElement('div'); el.className = 'materia-burst mk-' + kind.id; el.setAttribute('aria-hidden', 'true');
  el.style.left = (r.left + r.width/2) + 'px'; el.style.top = (r.top - 8) + 'px';
  el.innerHTML = `<span class="mb-gem">${kind.icon}</span>` + Array.from({length:10}, (_, i)=> `<i style="--a:${i*36}deg; --d:${(i%3)*40}ms"></i>`).join('');
  document.body.appendChild(el); setTimeout(()=> el.remove(), 1400);
}
function gemValid(k){ const p = gemParts(k); return p.length > 0 && p.every(x=> ENCHANTS[x]); }
function gemFuseProblem(kind){ if(!MATERIA_KINDS.some(m=> m.id === kind)) return 'no-gem'; if((materiaStore()[kind]||0) < 2) return 'few'; if(!canAffordCost(GEM_FUSE_COST)) return 'short'; return null; }
function socketGemStats(base, kind){ const e = gemEnchant(kind) || {};
  return {attack: base.attack != null ? base.attack + (e.atk||0) : base.attack, health: base.health != null ? base.health + (e.hp||0) : base.health,
    enchant: kind, socketGem: kind, fx: e.fx ? Object.assign({}, base.fx||{}, e.fx) : base.fx}; }
function socketsNormalize(id){
  const m = myCardSockets[id]; if(!m) return m; const a = myCardCopies[id] || [], have = new Set(a.map(c=> c && c.uid).filter(Boolean));
  let changed = false;
  Object.keys(m).forEach(u=>{ if(!gemValid(m[u])){ delete m[u]; changed = true; } });
  const orphans = Object.keys(m).filter(u=> !have.has(u));
  if(orphans.length && a.length){ const order = copyOrder(id);
    orphans.forEach(u=>{ const i = order.find(k=> a[k] && a[k].uid && !m[a[k].uid]); if(i == null) return; m[a[i].uid] = m[u]; delete m[u]; changed = true; }); }
  if(!Object.keys(m).length){ delete myCardSockets[id]; changed = true; }
  if(changed) saveCardSockets();
  return myCardSockets[id];
}
function socketRemove(id, uid){
  if(socketRemoveProblem(id, uid)) return null;
  const d = getCardDefs()[id], c = socketCopyOf(id, uid), cost = socketCost(d, 'remove'), gems = gemParts(copySocketGem(id, c.uid)), kind = gems.pop();
  if(!socketPay(cost)) return null;
  if(gems.length) myCardSockets[id][c.uid] = gems.join('+'); else delete myCardSockets[id][c.uid]; if(!Object.keys(myCardSockets[id]).length) delete myCardSockets[id]; saveCardSockets();
  if(SOCKET_REMOVE_RETURNS){ const st = materiaStore(); st[kind] = (st[kind]||0) + 1; saveMateria(); }
  invalidateCardDefs();
  return {id, uid: c.uid, kind, cost, returned: SOCKET_REMOVE_RETURNS};
}
function refineCard(id, idx){
  const i = idx != null && idx >= 0 ? idx : bestCopyIndex(id); if(i < 0 || !(myCardCopies[id]||[])[i]) return null;
  const c = myCardCopies[id][i], r = copyRefineRank(c), next = REFINE_LADDER[r+1];
  if(!next || !refineStepOpen(next) || !canAffordCost(next.cost)) return null;
  myCurrencies.dust -= next.cost.dust||0; myCurrencies.gold -= next.cost.gold||0; myCurrencies.gems -= next.cost.gems||0; saveCurrencies();
  c.foil = true; if(next.key === 'auto') delete c.finish; else c.finish = next.key;
  saveCardCopies();
  return next;
}
function deckSignature(d){
  const defs = getCardDefs(), counts = d.counts || {};
  let n = 0, atk = 0, hp = 0, cost = 0; const arch = {};
  Object.entries(counts).forEach(([id, c])=>{
    const x = defs[id]; if(!x || !(c > 0)) return;
    n += c; atk += (x.attack||0)*c; hp += (x.health||0)*c; cost += (x.cost||0)*c;
    (x.archetypes||[]).forEach(a=>{ if(a && a!=='Misc') arch[a] = (arch[a]||0) + c; });
  });
  const archetypes = Object.entries(arch).sort((a,b)=> b[1]-a[1]).filter(([,c])=> c >= Math.max(3, n*0.15)).slice(0,3).map(([a])=> a);
  const fmt = v=> n ? (Math.round(v/n*10)/10).toFixed(1) : '–';
  return {n, archetypes, avgAtk: fmt(atk), avgHp: fmt(hp), avgCost: fmt(cost)};
}
function deckCardsStripHTML(d){
  const defs = getCardDefs(), counts = d.counts || {};
  const ids = Object.keys(counts).filter(id=> defs[id] && counts[id] > 0).sort((a,b)=> (defs[a].cost||0)-(defs[b].cost||0) || (defs[a].name||'').localeCompare(defs[b].name||''));
  if(!ids.length) return '<p class="panel-sub dm-empty">No cards yet. Edit the deck to add some.</p>';
  return `<div class="dm-cards" aria-label="Cards in this deck">${ids.map(id=> cardChipHTML(defs[id], {n: counts[id], extraClass:'dm-card'})).join('')}</div>`;
}
function deckTypeEmojisHTML(d, sig){
  const defs = getCardDefs(), counts = (d && d.counts) || {}; sig = sig || deckSignature(d);
  const icons = (sig.archetypes || []).slice(0, 2).map(a=>{ let best = null, bn = 0;
    Object.entries(counts).forEach(([id, n])=>{ const c = defs[id]; if(c && n > bn && (c.archetypes || []).includes(a) && c.icon){ best = c; bn = n; } });
    return best ? {a, icon: best.icon} : null; }).filter(Boolean);
  return icons.length ? `<div class="dmp-types" aria-hidden="true">${icons.map(x=> `<span class="dmp-type-emo" title="${escapeAttr(x.a)}">${escapeHtml(x.icon)}</span>`).join('')}</div>` : '';
}
function wireDeckListDrop(){
  const listEl = document.getElementById('myDeckList');
  if(!listEl) return;
  listEl.addEventListener('dragover', e=>{ e.preventDefault(); listEl.classList.add('dragover'); });
  listEl.addEventListener('dragleave', ()=> listEl.classList.remove('dragover'));
  listEl.addEventListener('drop', e=>{
    e.preventDefault(); listEl.classList.remove('dragover');
    const defId = e.dataTransfer.getData('text/plain');
    const defs = getCardDefs();
    if(!defId || !defs[defId] || defs[defId].locked) return;
    if(editionCapReached(myDeckCounts, defId, defs) || defId === myLeaderId || (myDeckCounts[defId]||0) >= ownedCopiesOf(defId)){
      denyShake(listEl);
      try{ fxHook('deckFull', listEl); }catch(e){}
      return;
    }
    { const rb = deckRankBlockFor(myDeckCounts, defId, defs, deckLeaderIds());
      if(rb){ denyShake(listEl); floatText(listEl, deckRankLimitText(rb), 'debuff'); try{ fxHook('deckFull', listEl); }catch(e){} return; } }
    myDeckCounts[defId] = (myDeckCounts[defId]||0) + 1;
    saveMyDeck();
    renderMyDeckPanels();
    try{ vis4CapTip(defId, myDeckCounts, '#myDeckList'); }catch(e){}
  });
}
function renderArenaSubTabIfOpen(){
  if(document.getElementById('playSubBody') && playSubTab==='arena' && !matchState) renderArenaSubTab(document.getElementById('playSubBody'));
}
async function replayLiveIntent(intent){
  const m = matchState;
  if(!m || m.mode!=='liveRanked' || m.liveRole!=='host' || !intent) return;
  if(activePlayerId(m) !== intent.fromSeat){ broadcastLiveState(); return; }
  m.liveReplaying = true;
  try{
    if(intent.type==='playCard') await playCardByUid(intent.uid, intent.side, intent.dropPoint, intent.onto != null ? {onto: intent.onto} : intent.parasiteOn != null ? {parasiteOn: intent.parasiteOn} : undefined);
    else if(intent.type==='discardCard') await discardCardByUid(intent.uid);
    else if(intent.type==='skipTurn') await skipTurn();
    else if(intent.type==='summonLeader') await attemptSummonLeader(intent.preferredLane);
  } finally { m.liveReplaying = false; }
  broadcastLiveState();
}
function applyLiveStateSnapshot(snapshot){
  const m = matchState;
  if(!m || m.mode!=='liveRanked' || m.liveRole!=='peer' || !snapshot) return;
  const wasOver = m.over;
  m.players = snapshot.players; m.stats = snapshot.stats || {}; m.log = snapshot.log || [];
  m.round = snapshot.round || m.round; m.active = snapshot.active || m.active;
  m.turnDone = snapshot.turnDone || m.turnDone; m.over = !!snapshot.over; m.winner = snapshot.winner || 0;
  m.deckTotals = snapshot.deckTotals || m.deckTotals;
  if(m.over && !wasOver && !m.liveFriendly) liveReportResult(m);
  lastBoardSig = {1:null, 2:null};
  renderPlay();
}
function loadAsyncRun(){ try{ const r = JSON.parse(localStorage.getItem(ASYNC_RUN_KEY)||'null'); return r && typeof r.wins==='number' ? r : null; }catch(e){ return null; } }
function settleAsyncRunAfterMatch(m){
  if(!Ghosts) return;
  const run = loadAsyncRun() || Ghosts.newAsyncRun(Date.now());
  const won = m.winner===1;
  const stage = (m.asyncStage!=null) ? m.asyncStage : run.wins;
  if(won){
    run.wins++;
    saveAsyncGhosts(Ghosts.recordAsyncGhost(loadAsyncGhosts(), {owner: myGhostOwnerId(), name: (myProfile && myProfile.name) || 'You', avatar: loadAvatar(), deck: Object.assign({}, myDeckCounts), leaders: deckLeaderIds(), stage, at: Date.now(), source:'player'}));
    const g = econPay('ghostRun', 'gold', 12 + stage*6), d = econPay('ghostRun', 'dust', 2 + stage);
    grantCurrency('gold', g); grantCurrency('dust', d);
    m.asyncRewardEarned = {gold:g, dust:d};
  } else run.losses++;
  m.asyncRunAfter = {wins: run.wins, losses: run.losses};
  if(Ghosts.asyncRunOver(run)){
    if(run.wins >= Ghosts.ASYNC.MAX_WINS){ const bg = econPay('ghostRun', 'gold', 150), bmt = econPay('ghostRun', 'metal', 2); grantCurrency('gold', bg); grantCurrency('metal', bmt); m.asyncRewardEarned = Object.assign({gold:0, dust:0}, m.asyncRewardEarned); m.asyncRewardEarned.gold += bg; m.asyncRewardEarned.metal = bmt; }
    m.asyncRunComplete = true;
    saveAsyncRun(null);
  } else saveAsyncRun(run);
}
function livePushGhost(mode, stage, payload){
  if(!liveCanWrite()) return;
  if(payload && payload.deck) payload = Object.assign({}, payload, {deck: publicDeck(payload.deck)});
  sbClient.from('ghost_decks').upsert({owner_id: cloudUserId, mode, stage, display_name: (myProfile && myProfile.name) || 'Player', avatar: loadAvatar(), payload, recorded_at: new Date().toISOString()}, {onConflict:'owner_id,mode,stage'})
    .then(({error})=>{ if(liveTableMissing(error)) LiveData.available = false; }, ()=>{});
}
function progressUnionCloud(cloud){
  let ahead = false;
  Object.keys(PROGRESS_MERGE_KEYS).forEach(k=>{ try{
    const mine = localStorage.getItem(k), theirs = cloud && typeof cloud[k] === 'string' ? cloud[k] : null;
    const m = theirs == null ? mine : PROGRESS_MERGE_KEYS[k](mine, theirs);
    if(m != null && m !== mine){ localStorage.setItem(k, m); expeditionSaveChanged(k); }
    if(m != null && m !== theirs) ahead = true; }catch(e){} });
  try{ myDiscoveredCardIds = new Set(JSON.parse(localStorage.getItem(DISCOVERED_KEY)||'[]')); }catch(e){}
  mySeenCardIds = null;
  return ahead;
}
function speakerPortraitHTML(sp){
  if(sp.art) return `<img class="dlg-portrait" src="${sp.art}" alt="">`;
  const d = sp.card && getCardDefs()[sp.card];
  return d && d.art ? `<img class="dlg-portrait" src="${d.art}" alt="">` : `<span class="dlg-portrait dlg-portrait-ico">${sp.icon||'💬'}</span>`;
}
function afkLineFor(who){ let h = 0; String(who||'').split('').forEach(ch=> h = (h*31 + ch.charCodeAt(0)) >>> 0); return AFK_LINES[h % AFK_LINES.length]; }
function dialogueScript(id){
  const base = DIALOGUES[id]; if(!base) return null; const ed = dialogueEdits[id]; if(!ed) return base;
  return Object.assign({}, base, {lines: base.lines.map((l, i)=>{ const e = ed[i]; if(!e) return l; const o = Object.assign({}, l); if(e.text != null) o.text = e.text; if(e.who) o.who = e.who;
    if(e.options && Array.isArray(o.options)) o.options = o.options.map((op, k)=> e.options[k] != null ? Object.assign({}, op, {label: e.options[k]}) : op); return o; })});
}
function s1lAt(row, map){ const n = map.sub ? null : mapNumberOf(map.id), w = row[3]; return w === 'far' ? S1L_FAR.includes(n) : (Array.isArray(w) ? w : [w]).some(x=> typeof x === 'number' ? x === n : x === map.id); }
function storyGuideEnder(map, node){
  try{ const e = node && mapEnderNodeOf(map.id); if(!e || e.key !== node.key || s1lRun || !loadTutorialDone()) return; if(s1lEnderDone(map) || storyTwoHere(map.id)) return;
    const fl = loadDialogueFlags(), rows = S1L.filter(r=> r[2] === 'end' && s1lAt(r, map) && !fl['s1l:' + r[0]]); if(rows.length) s1lPlay(map, rows); }catch(err){}
}
function s1lBaronScript(){ DIALOGUES.s1l_baron = {scene:'boss', lines:[{who:'thistle-baron', text:s1lTx('bp1'), mood:'shout'}, {who:'thistle-baron', text:s1lTx('bp2')}]}; return 's1l_baron'; }
function storyBaronDue(round, every){ return round >= 2 && (round + 1) % every === 0; }
function storyTwoShelf(body){ if(Object.keys(loadDialogueFlags()).some(k=> /^s2:\d/.test(k))) ensureGroup('story2').then(()=> BramblewoodStory2.shelf(body)).catch(()=>{}); }
function activateSpot(spot, gifts){
  if(spot.needs && !featureUnlocked(spot.needs)) return;
  const first = !featureUnlocked(spot.key);
  if(first){ unlockFeature(spot.key); try{ if(SoundKit.unlock) SoundKit.unlock(); }catch(e){}
    if(spot.key === 'deck') setTimeout(()=>{ try{ const n = releaseHeldPacks(); if(n) fxHook('heldPacks', n); }catch(e){} }, 1200);
    pzCall('waySpot', spot, gifts); return; }
  spot.go();
}
function tutorialLessonOn(){ try{ return !!(coachOpen || tutorialLock || coachShield); }catch(e){ return false; } }
function npcDialogueActive(){ try{ if(tutorialLessonOn()) return false; for(const id of dialoguesPending){ if(!EN5_LESSON_DIALOGUE.test(String(id))) return true; } return false; }catch(e){ return false; } }
function noticeBoardUnlocked(){ try{ return featureUnlocked('quests'); }catch(e){ return true; } }
function lockedTileTap(el, label){
  if(!el) return;
  try{ SoundKit.dullTap(); }catch(e){}
  el.classList.remove('tile-dull-shake'); void el.offsetWidth; el.classList.add('tile-dull-shake'); setTimeout(()=> el.classList.remove('tile-dull-shake'), 420);
  if(label){ el.querySelectorAll('.map-lock-label').forEach(x=> x.remove()); const l = document.createElement('span'); l.className = 'map-lock-label'; l.textContent = label; l.setAttribute('role', 'status'); el.appendChild(l); setTimeout(()=> l.remove(), 1700); }
}
function subMapIris(rect, cx, cy){
  document.querySelectorAll('.submap-iris').forEach(e=> e.remove());
  const w = document.createElement('div'); w.className = 'submap-iris'; w.setAttribute('aria-hidden', 'true');
  w.style.cssText = `left:${rect.left}px; top:${rect.top}px; width:${rect.width}px; height:${rect.height}px;`;
  w.innerHTML = `<span style="left:${cx}px; top:${cy}px;"></span>`;
  document.body.appendChild(w); return w;
}
function fix3QuietTip(el, icon, name, flag){ try{ if(flag) setDialogueFlag(flag, true); }catch(e){} if(el) el.classList.remove('is-new'); try{ fadeNewBang(el); }catch(e){}
  showSpeechBubble(el, `${icon || ''} ${name || ''}`.trim(), 'fix3-quiet-tip', {hold: 2.2}); }
function wandererDealCost(p){ return {gold: Math.round((p.cost.gold||0)*(1 - WANDERER_DISCOUNT)), gems: Math.round((p.cost.gems||0)*(1 - WANDERER_DISCOUNT))}; }
function nodePatchFor(mapId, key){ const e = nodeEdits[mapId] = nodeEdits[mapId] || {}; e.patches = e.patches || {}; e._localAt = Date.now(); return e; }
function nodeCastleId(node){
  if(!node) return null; if(node.characterId) return node.characterId;
  const m = mapOfNode(node); if(!m) return null;
  if(!m.sub && m.id === 'm1') return null;
  const id = (m.sub && MAP_CASTLE[m.id]) || MAP_CASTLE[m.sub ? m.parent : m.id];
  return id && CHARACTER_DEFS[id] ? id : null;
}
function armourLayerNow(layers, left){
  if(!layers || !layers.length) return {k:0, inLayer:left, size:Math.max(1, left)};
  let below = 0;
  for(let k = 0; k < layers.length; k++){ if(left <= below + layers[k]) return {k, inLayer: left - below, size: layers[k]}; below += layers[k]; }
  const k = layers.length - 1; return {k, inLayer: layers[k], size: layers[k]};
}
function earlyHomeBramble(node, ch){
  const m = mapOfNode(node), no = m && !m.sub ? mapNumberOf(m.id) : null; if(!ch || no == null || no > EARLY_BRAMBLE_LAST_MAP) return ch;
  const total = skirmishCastle(node).total;
  if(node.homeBrambleLead != null) return Object.assign({}, ch, {health: total + (Number(node.homeBrambleLead) || 0)});
  const h = earlyBrambleHp(ch.health, total); return h > (Number(ch.health) || 0) ? Object.assign({}, ch, {health: h}) : ch;
}
function brambleEffectText(ch){ try{ const d = document.createElement('div'); d.innerHTML = ch ? characterDescHTML(ch) : ''; return (d.textContent || '').replace(/\s+/g, ' ').trim(); }catch(e){ return ''; } }
function prepareLeaderGrants(node){
  const g = node && (node.leaderGrant || (node.rules && node.rules.leaderGrant)); if(!g || !Object.keys(g).length) return null;
  const defs = getCardDefs(), map = {};
  skirmishLeadersOf(node).forEach(id=>{ const d = defs[id]; if(!d) return; const did = id + '~grant';
    matchDefsOverlay[did] = Object.assign({}, d, {id: did, derivedFrom: id, effects: Object.assign({}, d.effects || {}, g), granted: Object.keys(g), locked: false});
    map[id] = did; });
  return map;
}
function applySkirmishSetup(players, node){
  const sc = skirmishCastle(node);
  players[2].hq.shield = sc.shield; players[2].hq.maxShield = sc.shield; players[2].hq.shieldLayers = sc.layers;
  const defs = getCardDefs();
  const leaders = skirmishLeadersOf(node).map(id=> (matchLeaderGrantMap && matchLeaderGrantMap[id]) || id).filter(id=> defs[id]);
  if(leaders.length) players[2].reserveLeaders = leaders.slice();
  if(node && baseKind(node.kind || '') === 'elite' && node.kind !== 'dungeon') players[2].openingExtra = node.kind === 'miniboss' ? 2 : 1;
}
function skirmishTargetWinRate(mapId, node){
  const rc = roadCurveTarget(mapId, node); if(rc) return rc.t;
  const bk = baseKind(node.kind); if(bk==='elite') return .45; if(bk==='boss' || bk==='finalboss') return .35; if(bk==='raidboss') return .2;
  const map = CONQUEST_MAPS.find(m=> m.id===mapId), sk = map ? map.nodes.filter(n=> n.kind==='skirmish') : [];
  const i = Math.max(0, sk.findIndex(n=> n.key===node.key));
  return .85 - .25 * (i / Math.max(1, sk.length - 1));
}
function maybeTerrainIntro(m){
  if(!m || m._terrainIntro) return; const tr = terrainOfMatch(m); if(!tr) return; m._terrainIntro = true;
  if(!(tr.t ? terrainSummary(tr.t, tr.rules) : Number(tr.rules.eruption) > 0)) return;
  setTimeout(()=>{ const bf = document.getElementById('battlefieldEl'); if(!bf || matchState !== m) return;
    const t = tr.t, er = Number(tr.rules.eruption) || 0;
    const b = document.createElement('div'); b.className = 'terrain-banner biome-' + (t ? t.biome : 'ash'); b.setAttribute('role', 'status');
    b.innerHTML = `<b>${escapeHtml(t ? `${t.icon} ${t.name}` : '🔥 ' + SCORCHED_NAME)}</b><span>${keywordizeHTML(escapeHtml(t ? terrainSummary(t, tr.rules) : scorchedGroundText(er)))}</span>`;
    bf.appendChild(b); try{ fxHook('terrainBanner', b); }catch(e){}
    setTimeout(()=>{ const c = document.getElementById('fieldCondCard'); if(!c || reducedMotion()){ b.classList.add('is-out'); return; }
      const cr = c.getBoundingClientRect(), br = b.getBoundingClientRect(); const dx = (cr.left + cr.width/2) - (br.left + br.width/2), dy = (cr.top + cr.height/2) - (br.top + br.height/2);
      b.style.transition = 'transform .65s cubic-bezier(.5,0,.75,0), opacity .65s ease-in'; b.style.animation = 'none';
      b.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.12)`; b.style.opacity = '0';
      setTimeout(()=>{ const c2 = document.getElementById('fieldCondCard'); if(c2){ c2.classList.remove('is-landing'); void c2.offsetWidth; c2.classList.add('is-landing'); setTimeout(()=> c2.classList.remove('is-landing'), 700); } }, 600); }, 5200);
    setTimeout(()=> b.remove(), 6000); }, 900);
}
function fieldRowGated(key){ try{ const f = FIELD2[key]; return !!(f && f.revealAfter && !revealAfterMet(f.revealAfter)); }catch(e){ return false; } }
function fieldRowState(key){ if(key === 'boon' || /^fk-/.test(key)){ const v = fieldRowsSeen()[key]; return v === fightSerial() && matchState && !matchState.over ? 'new' : 'known'; }   if(fieldRowGated(key)) return 'unknown'; const v = fieldRowsSeen()[key]; return v == null ? 'unknown' : (v === fightSerial() && matchState && !matchState.over ? 'new' : 'known'); }
function scorchedGroundText(){ return TX('ui.fx-scorched'); }
function boonCountLine(st){ return st ? TX(st.on ? 'ui.df3-on' : 'ui.df3-off', {have: st.have, total: st.total, need: st.need}) : ''; }
function boonCountOfMatch(m){ try{ return m && m.engine && m.engine.boonState ? m.engine.boonState(m.players) : null; }catch(e){ return null; } }
function boonShortText(id){ return TX('ui.pl1-boon-' + id) + ' ' + TX('ui.pl1-boon-theirs', {theme: boonTheme(id)}); }
function boonRowWithCount(row, st){ if(!row || !st) return row; row.short = row.selfish ? boonTheme(row.selfish)     : boonCountLine(st); row.boonOn = !!st.on; return row; }
function playReferenceGame(ctx, g, maxMs){
  const engine = makeSimEngine(ctx.defs, seededRng(ctx.seed0 + g * 37), {recordEvents:false, battleMode: ctx.mode, rules: ctx.rules, aiAim:true, aiLevel: ctx.cpu});
  const sideOf = id=> id===1?'A':'B', stats = {};
  const P = {1: engine.newPlayer(1, ctx.mine, ctx.myCastle), 2: engine.newPlayer(2, ctx.enemyDeck, ctx.sc.character)};
  P[1].loopCards = [];
  P[2].loopCards = []; Object.assign(P[2].hq, ctx.setup.hq); if(ctx.setup.hq.shieldLayers) P[2].hq.shieldLayers = ctx.setup.hq.shieldLayers.slice(); if(ctx.setup.reserveLeaders) P[2].reserveLeaders = ctx.setup.reserveLeaders.slice();
  if(ctx.setup.openingExtra) P[2].openingExtra = ctx.setup.openingExtra;
  if(ctx.ref && ctx.ref.leader) dealPlayerLeader(P[1], ctx.ref.leader, ctx.defs);
  if(ctx.node.floor > 1 && !ctx.node.tower) P[2].perks = Object.assign({}, P[2].perks || {}, {floorPct: (ctx.node.floor - 1) * ENDLESS_FLOOR_CURVE.floorPct});
  engine.draw(P[1], 3, 'A', stats, null); engine.draw(P[2], 3, 'B', stats, null);
  const t0 = maxMs ? Date.now() : 0; let r = 1, over = false, lastSig = null, stalled = 0, timedOut = false;
  for(; r <= DRAW_ROUND_CAP && !over; r++){
    engine.setSuddenDeath(r >= SUDDEN_DEATH_ROUND, r >= SUDDEN_DEATH_CASTLE_ROUND ? 2 : 1);
    [1,2].forEach(p=>{ P[p].playedThisTurn = false; P[p].discardUsedThisTurn = false; });
    if(r > 1) engine.roundStart(P, r, sideOf, stats, null);
    engine.setAiLevel(1); engine.aiTakeTurn(P, sideOf, 1, stats, null); engine.setAiLevel(ctx.cpu); engine.aiTakeTurn(P, sideOf, 2, stats, null);
    over = engine.resolveCombat(P, sideOf, stats, null, r % 2 === 0 ? 1 : 2); if(over) break;
    const sig = boardSignature(P); stalled = (sig === lastSig && noActionsLeft(P)) ? stalled + 1 : 0; lastSig = sig; if(stalled >= 2 && r >= STALL_DRAW_FROM_ROUND) break;
    if(maxMs && Date.now() - t0 > maxMs){ timedOut = true; break; }
    engine.draw(P[1], 1, 'A', stats, null); engine.draw(P[2], 1, 'B', stats, null);
  }
  const a = P[1].hq.hp <= 0, b = P[2].hq.hp <= 0;
  return {win: !!(over && b && !a), loss: !!(over && a && !b), rounds: r, hpLeft: Math.max(0, P[1].hq.hp) / P[1].hq.maxHp, timedOut};
}
function refMultiMapNo(mapId, node, r){ const m = mapOfNode(node) || CONQUEST_MAPS.find(x=> x.id === mapId) || null; if(m && m.sub && !m.tower){ const u = mapUnlockNumberOf(m.id); if(u != null) return u; } return r.mapNo; }
function adminArtRejectedGridHTML(){
  const defs = getCardDefs(), ids = artRejectedIds(); if(!ids.length) return `<p class="panel-sub">${escapeHtml(TX('ui.ed-art-filter-none'))}</p>`;
  return `<div class="grid-view admin-manage-grid">${ids.map(id=> `<div class="ed-art-wrap">${cardTileHTML(defs[id], {extraClass:'admin-manage-tile'})}<small class="ed-art-why">🚫 ${escapeHtml(artReviewOf(defs[id]).reason || '-')}</small></div>`).join('')}</div>`;
}
function resolvedMatchIds(){ try{ const a = JSON.parse(localStorage.getItem(RESOLVED_MATCH_KEY) || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } }
function matchAlreadyResolved(uid){ return !!uid && resolvedMatchIds().includes(uid); }
function lockResultButtonsUntilRecorded(m){
  if(matchRewardSettled(m)) return;
  const btns = [...document.querySelectorAll('.winloss-card .winloss-actions button, .winloss-card .wl-corner-btn')]; if(!btns.length) return;
  btns.forEach(b=>{ if(b.dataset.edLocked) return; b.dataset.edLocked = '1'; b.disabled = true; b.setAttribute('aria-busy', 'true'); });
  const card = document.querySelector('.winloss-card'); if(card && !card.querySelector('.ed-saving')) card.querySelector('.winloss-actions') && card.querySelector('.winloss-actions').insertAdjacentHTML('beforebegin', `<p class="ed-saving" role="status">${escapeHtml(TX('results.ed-saving'))}</p>`);
  const guard = e=>{ const t = e.target && e.target.closest && e.target.closest('[data-ed-locked]'); if(t){ e.stopImmediatePropagation(); e.preventDefault(); } };
  if(card) card.addEventListener('click', guard, true);
  const t0 = Date.now(), tick = ()=>{ if(matchState !== m){ if(card) card.removeEventListener('click', guard, true); return; }
    if(matchRewardSettled(m) || Date.now() - t0 > 15000){ btns.forEach(b=>{ if(!b.isConnected) return; b.disabled = false; b.removeAttribute('aria-busy'); delete b.dataset.edLocked; }); if(card) card.removeEventListener('click', guard, true); const s = document.querySelector('.winloss-card .ed-saving'); if(s) s.remove(); try{ refreshEnergyButtons(); }catch(e){} return; }
    btns.forEach(b=>{ if(b.isConnected && b.dataset.edLocked) b.disabled = true; });
    setTimeout(tick, 150); };
  setTimeout(tick, 150);
}
function mpSubsOf(top){ return CONQUEST_MAPS.filter(m=> m.sub && m.parent === top && !m.reserved); }
function rewardXpBarHTML(m){
  if(!resultsShowXpBar(m) || pl1XpOnMap(m)) return '';
  const shown = m.xpShown != null ? m.xpShown : m.xpBefore, spec = xpBarSpec(m.xpBefore, shown);
  const at = xpBarSpec(shown, shown); at.gainText = spec.gainText; at.gainShown = m.xpShown != null;
  return `<div class="wl-xp">${window.FX.F.xpBarHTML(at)}</div>`;
}
function dopa2On(fn){ return dopaFxLevel() !== 'none' && !!(window.FX && FX.V && typeof FX.V[fn] === 'function'); }
function dopa2NoticeSeal(kind, id, r, res){
  if(!res || !dopa2On('sealCrack')) return false;
  const x = kind === 'daily' ? (loadQuestState().dailyList || []).find(n=> n.id === id) : null, rank = x && QUEST_SHOWN_RANKS.has(x.rank) ? x.rank : null;
  const level = dopaFxLevel(), icon = x ? (QUEST_ICON[x.counter] || '📜') : '📜';
  return dopaQueue('claim', ()=>{ const n = document.querySelector(`#authGateOverlay [data-qid="${CSS.escape((kind === 'daily' ? 'd:' : 'w:') + id)}"]`), nr = n && n.getBoundingClientRect();
    const on = nr && nr.width && nr.bottom > 0 && nr.top < innerHeight, at = on ? nr : r;
    return FX.V.sealCrack(at, {level, rank, icon, paper: on ? n : null, sr: res.title, onImpact: ()=> questRewardFlight(at, res)}); });
}
function noteErrandProgress(before, counter){
  try{ if(!errandsOpen()) return; let any = false;
    loadErrands().active.forEach(x=>{ if(x.counter !== counter || !(x.id in before)) return; const v = errandProgress(x); if(v <= before[x.id]) return;
      const t = ERRAND_TEMPLATES.find(z=> z.id === x.tid) || {};
      errandToastPending[x.id] = {title: t.title || x.label, v, g: x.goal}; any = true; });
    if(!any) return;
    clearTimeout(errandToastTimer);
    errandToastTimer = setTimeout(flushErrandToasts, (typeof matchState !== 'undefined' && matchState) ? 1800 : 350);
  }catch(e){}
}
function nextNoticeMs(){ const n = new Date(), h = n.getHours(); const nh = DAILY_QUEST_SLOTS.find(x=> x > h); if(nh == null) return null; const t = new Date(n.getFullYear(), n.getMonth(), n.getDate(), nh); return t - n; }
function visibleQuestTiers(kind, q){
  const claimed = kind==='daily' ? q.claimedDaily : q.claimedWeekly;
  const out = [];
  for(const tier of QUEST_TIERS[kind]){
    out.push(tier);
    if(!tier.quests.every(x=> claimed.includes(x.id))) break;
  }
  return out;
}
function fmtRushNum(n){ return Math.round(n).toLocaleString(); }
function questRewardFlight(fromRect, res){
  if(!res) return;
  const items = Object.entries(res.reward||{}).map(([k, v])=> ({glyph: (CURRENCY_META[k]||{}).glyph || '🎁', text: `+${v}`, label: (CURRENCY_META[k]||{label:k}).label}));
  if(res.xp) items.push({glyph:'⭐', text:`+${res.xp}`, label:'XP'});
  const live = document.createElement('div'); live.className = 'sr-only'; live.setAttribute('role', 'status'); live.textContent = `${res.title} ${items.map(i=> i.text + ' ' + i.label).join(', ')}`; document.body.appendChild(live); setTimeout(()=> live.remove(), 4000);
  try{ SoundKit.rewardClaim(); }catch(e){}
  const cx = fromRect.left + fromRect.width/2, cy = fromRect.top + fromRect.height/2;
  try{ if(window.starFallVfx){ const o = document.createElement('div'); o.style.cssText = `position:fixed; left:${fromRect.left}px; top:${fromRect.top}px; width:${fromRect.width}px; height:${fromRect.height}px; pointer-events:none`; document.body.appendChild(o); starFallVfx.celebrate(o, 5); setTimeout(()=> o.remove(), 2500); } }catch(e){}
  const rib = document.createElement('div'); rib.className = 'qf-ribbon'; rib.textContent = '🏆 ' + res.title; rib.style.left = cx + 'px'; rib.style.top = (cy - 30) + 'px'; document.body.appendChild(rib);
  setTimeout(()=> rib.remove(), 1900);
  rewardRush(fromRect, res.reward || {}, {xp: res.xp});
}
function errandReward(t){ const k = ERRAND_PAY_MULT; return {dust: econScale('errands', 'dust', Math.round(MU(t.mu) * k)), gold: econScale('errands', 'gold', Math.round(MATERIA_UNIT.gold * t.mu * k))}; }
function abandonErrand(id){ const e = loadErrands(); e.active = e.active.filter(x=> x.id !== id); saveErrands(e); }
function questsModalShellHTML(dailyBoard, section, nextMon, now){
  const q = loadQuestState(), erOpen = errandsOpen();
  const stShown = scaleTrailTabShown();
  if(noticesSubTab === 'scales' && !stShown) noticesSubTab = 'notices';
  const onSt = noticesSubTab === 'scales';
  if(noticesSubTab === 'errands' && !erOpen) noticesSubTab = 'notices';
  const onErr = noticesSubTab === 'errands';
  let erBadge = '';
  if(erOpen){ try{ const e = loadErrands(), ready = claimableErrandCount(), n = e.active.length + e.offers.length;
    erBadge = ready ? `<span class="qn-tab-n is-ready" title="${ready} ready to claim">${ready}</span>` : n ? `<span class="qn-tab-n">${n}</span>` : ''; }catch(e){} }
  const tabs = `<div class="qn-tabs" role="tablist" aria-label="Notices">
      <button type="button" role="tab" class="qn-tab ${onErr || onSt ? '' : 'is-on'}" data-qn-tab="notices" aria-selected="${!onErr && !onSt}">📅 Dailies</button>
      ${erOpen ? `<button type="button" role="tab" class="qn-tab ${onErr ? 'is-on' : ''}" data-qn-tab="errands" aria-selected="${onErr}">📜 Quests${erBadge}</button>` : ''}
      ${stShown ? `<button type="button" role="tab" class="qn-tab ${onSt ? 'is-on' : ''}" data-qn-tab="scales" aria-selected="${onSt}" aria-label="Scale Trail">🐉 <span class="st-tab-long">Scale </span>Trail${scaleTrailTabBadge()}</button>` : ''}
    </div>`;
  const body = onSt ? scaleTrailJournalHTML() : onErr
    ? `<div class="qn-cork er-cork">${errandsBoardHTML()}</div>`
    : `${''  }
       <div class="qn-cork">
         ${dailyBoard()}
         ${section('weekly', 'Weekly', nextMon - now)}
         ${journeysHTML()}
       </div>`;
  return `<div class="modal quests-modal qn-modal" role="dialog" aria-labelledby="qsTitle">
    <div class="modal-head-row qn-head"><h2 id="qsTitle">📌 Notices</h2><button class="modal-close-btn" id="qsClose" aria-label="Close">✕</button></div>
    ${tabs}
    ${body}
  </div>`;
}
function questNoteFall(g){
  if(!g || !g.animate){ if(g) g.remove(); return null; }
  const h = g.offsetHeight || 160, side = Math.random() < .5 ? -1 : 1;
  g.classList.add('qn-falling'); g.style.transformOrigin = '50% 4%';
  const a = g.animate([
    {transform:'translate(0, 0) rotate(0deg)', opacity:1, offset:0},
    {transform:`translate(${side*4}px, 2px) rotate(${side*7}deg)`, opacity:1, offset:.18},
    {transform:`translate(${side*-3}px, ${h*.12}px) rotate(${side*-5}deg)`, opacity:1, offset:.34},
    {transform:`translate(${side*26}px, ${h*1.5}px) rotate(${side*24}deg)`, opacity:0, offset:1},
  ], {duration: ECON3_NOTE_FALL_MS, easing:'cubic-bezier(.45,0,.75,.4)', fill:'forwards'});
  const done = ()=>{ try{ g.remove(); }catch(e){} };
  a.onfinish = done; a.oncancel = done;
  const t0 = Date.now(), iv = setInterval(()=>{ if(!g.isConnected){ clearInterval(iv); return; } const st = a.playState;
    if(st === 'finished' || st === 'idle' || (st !== 'paused' && Date.now() - t0 > ECON3_NOTE_FALL_MS + 600)){ clearInterval(iv); done(); } }, 250);
  try{ SoundKit.pageTurn && SoundKit.pageTurn(); }catch(e){}
  return a;
}
function loadAbGhosts(){ try{ return JSON.parse(localStorage.getItem(AB_GHOSTS_KEY)||'[]') || []; }catch(e){ return []; } }
function abCardChip(run, id, n, where){
  const d = abDisplayDef(run, id); if(!d) return '';
  const lvl = (run.levels||{})[AutoB.baseId(id)] || 1;
  const canMove = run.phase==='prep' && (where==='deck' ? AutoB.deckTotal(run.bench||{}) < AutoB.AB.BENCH_SIZE : AutoB.deckTotal(run.deck) < AutoB.AB.DECK_SIZE);
  return `<div class="ab-deck-card ${(run.patches||{})[AutoB.baseId(id)]?'is-boosted':''}">${cardTileHTML(d, {inPlay:true})}<div class="ab-cap"><span class="ab-cap-lvl">Lv ${lvl}</span><span>×${n}</span></div>
    ${run.phase==='prep' ? `<button type="button" class="btn small ab-move" data-move-${where==='deck'?'bench':'deck'}="${escapeAttr(id)}" ${canMove?'':'disabled'} title="${where==='deck'?'Move one copy to the bench':'Move one copy into the deck'}">${where==='deck'?'⬇ Bench':'⬆ Deck'}</button>` : ''}</div>`;
}
function abDeckSummaryHTML(run){
  const ids = Object.keys(run.deck||{}), bench = Object.keys(run.bench||{});
  if(!ids.length && !bench.length) return '';
  return `<div class="ab-deck"><div class="ab-deck-h">Deck · ${AutoB.deckTotal(run.deck)} / ${AutoB.AB.DECK_SIZE} cards <span class="ab-note">+ 2 leaders</span></div>
    <div class="ab-deck-grid">${ids.map(id=> abCardChip(run, id, run.deck[id], 'deck')).join('')}</div>
    <div class="ab-deck-h ab-bench-h">Bench · ${AutoB.deckTotal(run.bench||{})} / ${AutoB.AB.BENCH_SIZE} <span class="ab-note">stored cards don't fight — swap them in between fights</span></div>
    <div class="ab-deck-grid ab-bench">${bench.length ? bench.map(id=> abCardChip(run, id, run.bench[id], 'bench')).join('') : '<div class="ab-note">Empty — duplicates land here when your deck is full.</div>'}</div></div>`;
}
function wireAbDeckMoves(body, run){
  body.querySelectorAll('[data-move-bench]').forEach(b=> b.onclick = ()=>{ AutoB.moveToBench(run, b.dataset.moveBench); saveAbRun(run); renderAutobattleSubTab(body); });
  body.querySelectorAll('[data-move-deck]').forEach(b=> b.onclick = ()=>{ if(!AutoB.moveToDeck(run, b.dataset.moveDeck, getCardDefs())){ const df = getCardDefs(), rb = deckRankBlockFor(Object.assign({}, run.deck), AutoB.baseId(b.dataset.moveDeck), df, [run.leader, run.subLeader].filter(Boolean)); if(rb) showToast(deckRankLimitText(rb), 'warn'); } saveAbRun(run); renderAutobattleSubTab(body); });
}
function abFight(body, run){
  const pool = abPool(run.wins);
  const faced = run.history.map(h=> h.oppOwner).filter(Boolean);
  const opp = AutoB.pickOpponent(pool, AutoB.hashStr(run.id + ':' + run.fights), faced);
  const mySnap = AutoB.snapshotOf(run, myGhostOwnerId(), (myProfile && myProfile.name) || 'You', loadAvatar(), Date.now());
  try{ localStorage.setItem(AB_GHOSTS_KEY, JSON.stringify(AutoB.recordGhost(loadAbGhosts(), mySnap))); }catch(e){}
  livePushGhost('autobattle', run.wins, {castle: mySnap.castle, leader: mySnap.leader, subLeader: mySnap.subLeader, deck: mySnap.deck, patches: mySnap.patches, bench: mySnap.bench||{}});
  const res = AutoB.simulateFight({makeSimEngine, boardSignature, noActionsLeft}, getCardDefs(), CHARACTER_DEFS, run, opp, AutoB.hashStr(run.id + ':fight:' + run.fights));
  const hpBefore = run.hp;
  AutoB.afterFight(run, res, opp.name);
  run.history[run.history.length-1].oppOwner = opp.owner;
  if(res.winner===1){ bumpQuestCounter('wins', 1); awardXp(3); } else awardXp(1);
  { const st = loadLifetimeStats(); if((st.abBestWins||0) < run.wins){ st.abBestWins = run.wins; try{ localStorage.setItem(STATS_KEY, JSON.stringify(st)); }catch(e){} } }
  bumpQuestCounter('unitsDefeated', res.events.filter(e=> e.type==='death' && e.side==='B').length);
  { const st = res.stats, evs = res.events; cardStatsLater(()=> addCardStats(tallyCardStats('A', st, [evs]))); }
  abLastFight = {res, opp, hpBefore};
  recordRecentOpponent({name: opp.name, mode:'autobattle', deck: Object.fromEntries(Object.entries(opp.deck||{}).map(([k,v])=> [AutoB.baseId(k), v])), result: res.winner===1 ? 'win' : (res.winner===2 ? 'loss' : 'draw')});
  run.phase = 'result';
  saveAbRun(run);
  renderAutobattleSubTab(body);
}
function loadPvpTickets(){
  let t = null; try{ t = JSON.parse(localStorage.getItem(PVP_TICKETS_KEY)||'null'); }catch(e){}
  const now = Date.now();
  if(!t || typeof t.count !== 'number'){ t = {count: (t && t.day===localDayKey()) ? Math.max(0, PVP_TICKETS_PER_DAY - (t.used|0)) : PVP_TICKETS_PER_DAY, at: now}; }
  if(t.count >= PVP_TICKETS_PER_DAY) t.at = now;
  else { const k = Math.floor((now - (t.at||now)) / PVP_TICKET_REGEN_MS); if(k > 0){ t.count = Math.min(PVP_TICKETS_PER_DAY, t.count + k); t.at = t.count >= PVP_TICKETS_PER_DAY ? now : (t.at + k * PVP_TICKET_REGEN_MS); } }
  return t;
}
function usePvpTicket(){ const t = loadPvpTickets(); if(t.count <= 0) return false; if(t.count >= PVP_TICKETS_PER_DAY) t.at = Date.now(); t.count--; savePvpTickets(t); bumpQuestCounter('pvpTickets', 1); return true; }
function myPvpDeckLevel(){ return deckPowerLevel(myDeckCounts, myLeaderId) || 1; }
function pickPvpStranger(seed, std){
  let recent = []; try{ recent = JSON.parse(localStorage.getItem(PVP_RECENT_KEY)||'[]'); }catch(e){}
  const lvl = std ? (deckPowerLevel(std, null) || 1) : myPvpDeckLevel();
  const res = Ghosts.matchPvp({rating: rankPoolRating()  , deckLevel: lvl}, pvpCandidates(std ? true : false), seed, recent);
  if(res.opponent){ recent = [res.opponent.owner].concat(recent.filter(o=> o!==res.opponent.owner)).slice(0, 5); try{ localStorage.setItem(PVP_RECENT_KEY, JSON.stringify(recent)); }catch(e){} }
  return res;
}
function saveAndExitAsyncMatch(){ if(matchResultPending(matchState)){ showToast(TX('toast.ed-result-saving')); return; } if(matchState && matchState.resultDecided && !matchState.over){ endMatch(); return; }   SoundKit.stopAll(); saveAsyncMatchState(); matchState = null; renderPlay(); }
function arenaStateHTML(kind){
  if(kind === 'loading') return `<section class="ar3-panel ar3-state is-loading" role="status" aria-live="polite"><div class="ar3-skel" aria-hidden="true"><span></span><span></span></div><div class="ar3-skel-cards" aria-hidden="true"><i></i><i></i><i></i></div><p class="ar3-state-msg">${escapeHtml(TX('ui.ar-loading'))}</p></section>`;
  return `<section class="ar3-panel ar3-state is-error" role="alert"><span class="ar3-state-ico" aria-hidden="true">🏟️</span><h3>${escapeHtml(TX('ui.ar-error'))}</h3><p class="panel-sub">${escapeHtml(TX('ui.ar-error-hint'))}</p><button type="button" class="btn primary" id="arenaRetryBtn">↻ ${escapeHtml(TX('ui.stomp-retry'))}</button></section>`;
}
function arenaFieldShowcaseHTML(rs){
  const rows = arenaAllRows(rs);
  if(!rows.length) return `<p class="ar3-classic">${escapeHtml(TX('ui.ar-classic'))}</p>`;
  return rows.map((row, i)=>{
    const artKey = row.art || fieldArtKeyOfRow(row, (rs && rs.rules) || {});
    const def = {id:'__fieldcond', name: row.name.replace(/ · .*$/, ''), icon: row.icon, art: fieldArtOf(artKey), rarity:'common', field:{label:'🌿 <span class="fl-w">Environment</span>', title: row.text}};
    const card = matchFieldTileHTML(def, `field-cond env-card biome-${fieldEnvBiome(String(row.key).replace(/^field:/, ''))}`, `aria-hidden="true" style="--i:${i}"`, `<div class="env-line">${escapeHtml(row.short || '')}</div><div class="env-ribbon" aria-hidden="true">Environment</div>`);
    return `<div class="ar3-field" tabindex="0" role="button" aria-expanded="false" data-ar3-field aria-label="${escapeAttr(row.name + ': ' + row.text)}" style="--i:${i}">
      ${card}
      <span class="ar3-tip" role="tooltip"><b>${row.icon} ${escapeHtml(row.name)}</b><span class="ar3-tip-t">${keywordizeHTML(escapeHtml(row.text))}</span></span></div>`;
  }).join('');
}
function arenaFormatToggleHTML(std){
  return `<div class="arena-format ar3-format" role="radiogroup" aria-label="Deck format" title="${escapeAttr(std ? 'Every card at Level 1, no foils. Applies to Quick Battle, Pass & Play, Gauntlet and friend invites.' : 'Your own cards, levels and foils.')}">
    <button type="button" class="tk-speed-btn ${std?'':'is-on'}" role="radio" aria-checked="${!std}" data-arena-format="collection">📚 Collection</button>
    <button type="button" class="tk-speed-btn ${std?'is-on':''}" role="radio" aria-checked="${std}" data-arena-format="standard">🃏 Standard</button></div>`;
}
function ambushTheftCap(){ let n = 0; try{ n = Math.max(0, furthestMapReached()); }catch(e){} return Math.min(100, 15 + 5*n); }
function mapsk3OwedOf(p){ const done = new Set(p.completed || []), mq = CONQUEST_MAPS.find(m=> m.id === 'mq'), mb = CONQUEST_MAPS.find(m=> m.id === 'mb'), out = [];
  if(!mq || !mb) return out; const ran = (m, key)=> done.has(conquestNodeId(m.id, key));
  if(ran(mq, mapRewardNodeKey(mq)) && !ran(mb, mapRewardNodeKey(mb))) out.push('pack3');
  if(mq.nodes.some(n=> ran(mq, n.key)) && !mb.nodes.some(n=> ran(mb, n.key))) out.push('egg');
  return out; }
function conquestDeckNeed(node){ const r = node && node.revealDeck; return (r && r !== 'win' && rankAtLeast(r, 'B')) ? r : 'B'; }
function mfxVisual(){ try{ return !reducedMotion() && fxAtLeast('low'); }catch(e){ return false; } }
function wireRewardZoom(root){
  if(!root) return;
  const show = el=>{
    hide();
    const z = document.createElement('div'); z.className = 'cnp-rw-zoom'; z.setAttribute('aria-hidden', 'true');
    if(el.dataset.zoomTip){ const [t1, t2] = el.dataset.zoomTip.split('|'); z.classList.add('cnp-rw-tip'); z.innerHTML = `<b>${escapeHtml(t1||'')}</b>${t2 ? `<small>${escapeHtml(t2)}</small>` : ''}`; }
    else { const d = el.dataset.zoomBase ? eng23MapDef(el.dataset.zoom) : getCardDefs()[el.dataset.zoom]; if(!d) return; z.innerHTML = cardTileHTML(d, {inPlay:true, size:'full'  })
        + cardPopTextHTML(d); z.classList.add('cp-sheet');
      if(el.dataset.zoomWhy) z.insertAdjacentHTML('beforeend', `<span class="cnp-rw-why">${escapeHtml(el.dataset.zoomWhy)}</span>`); }
    if(el.closest && el.closest('.modal-overlay')) z.classList.add('cnp-rw-above');
    document.body.appendChild(z);
    const r = el.getBoundingClientRect(), zw = z.offsetWidth, zh = z.offsetHeight;
    let left = Math.max(8, Math.min(innerWidth - zw - 8, r.left + r.width/2 - zw/2));
    let top = r.top - zh - 10 >= 8 ? r.top - zh - 10 : Math.min(innerHeight - zh - 8, r.bottom + 10);
    if(r.top - zh - 10 < 8 && r.bottom + 10 + zh > innerHeight - 8){
      const right = r.right + 10, leftSide = r.left - zw - 10;
      if(right + zw <= innerWidth - 8) left = right; else if(leftSide >= 8) left = leftSide;
      top = Math.max(8, Math.min(innerHeight - zh - 8, r.top + r.height / 2 - zh / 2)); }
    top = Math.max(8, top);
    z.style.left = left + 'px'; z.style.top = top + 'px';
    requestAnimationFrame(()=> z.classList.add('is-in'));
  };
  const hide = ()=> document.querySelectorAll('.cnp-rw-zoom').forEach(z=> z.remove());
  root.querySelectorAll('[data-zoom], [data-zoom-tip]').forEach(el=>{
    el.addEventListener('pointerenter', ()=> show(el)); el.addEventListener('pointerleave', hide);
    el.addEventListener('focus', ()=> show(el)); el.addEventListener('blur', hide);
  });
}
function mapGatePos(taken, from){
  let at = from, best = -Infinity;
  for(let y = 10; y <= 90; y += 8) for(let x = 10; x <= 90; x += 8){ const s = 4 * Math.min(22, ...taken.map(q=> Math.hypot(x - q.x, (y - q.y) * .8))) - Math.hypot(x - from.x, (y - from.y) * .8); if(s > best){ best = s; at = {x, y}; } }
  return at;
}
function mapGateUnlock(el){
  return el._run || (el._run = (async ()=>{
    const lay = document.getElementById('conquestLayout'), lock = el.querySelector('.mg-lock'), r = el.getBoundingClientRect(), l = lay.getBoundingClientRect(), dark = document.createElement('div'), all = [];
    dark.className = 'mg-dark'; dark.style.setProperty('--x', r.left + r.width / 2 - l.left + 'px'); dark.style.setProperty('--y', r.top + r.height / 2 - l.top + 'px'); lay.appendChild(dark);
    const go = (e, frames, o)=>{ const a = e.animate(frames, Object.assign({fill: 'forwards'}, o)); all.push(a); return a; }, snd = (k, at)=> setTimeout(()=>{ try{ if(el.isConnected) SoundKit[k](); }catch(e){} }, at);
    go(dark, [{opacity: 0}, {opacity: 1, offset: .2}, {opacity: 1, offset: .8}, {opacity: 0}], {duration: 2100});
    go(lock, [{rotate: '0deg'}, {rotate: '-11deg'}, {rotate: '10deg'}, {rotate: '-7deg'}, {rotate: '0deg'}], {duration: 420, delay: 480}); snd('woodKnock', 480);
    go(lock.querySelector('.mgl-shackle'), [{transform: 'none'}, {transform: 'translateY(-6px)', offset: .4}, {transform: 'translateY(-6px) rotate(38deg)'}], {duration: 380, delay: 940, easing: 'cubic-bezier(.3,1.6,.5,1)'}); snd('nodeUnlock', 940);
    go(lock, [{translate: '0 0', opacity: 1}, {translate: '0 34px', opacity: 0}], {duration: 380, delay: 1420, easing: 'ease-in'});
    go(el, [{scale: 1}, {scale: 1.28}, {scale: 1}], {duration: 460, delay: 1420, easing: 'ease-out'}); snd('unlockChime', 1420);
    const skip = e=>{ if(!e.target.closest('.map-gate')) all.forEach(a=>{ try{ a.finish(); }catch(_){} }); };   lay.addEventListener('pointerdown', skip, {once: true, capture: true});
    await Promise.race([Promise.allSettled(all.map(a=> a.finished)), sleep(2600)]);
    lay.removeEventListener('pointerdown', skip, true); dark.remove(); lock.remove(); el.classList.remove('is-opening'); setDialogueFlag('gate:' + el.dataset.gate, true);
  })());
}
function bal24PillHTML(key){ const m = adminModeEnabled ? bal24Mark(key) : null; if(!m || !m.flag) return '';
  const r = BAL24_PRO_MARKS.rule || {}, tip = TX(m.flag === 'weak' ? 'ui.bal24-sk-tip' : 'ui.bal24-wk-tip', {key, decks: (m.flagDecks || []).join(', '), pct: Math.round((m.flagRef != null ? m.flagRef : m.mapRef) * 100), cut: Math.round((m.flag === 'weak' ? r.skEasy : r.wkStrong) * 100)});
  return `<span class="bal24-pill" data-flag="${m.flag}" title="${escapeAttr(tip)}">${escapeHtml(TX(m.flag === 'weak' ? 'ui.bal24-too-weak' : 'ui.bal24-too-strong'))}</span>`; }
function refSetLabelTX(id){ if(!id || id === 'map') return TX('ui.pref-set-map'); const mu = refMultiOf(id); if(mu) return mu.pick == null ? TX('ui.ref5-random') : refMultiLabel(mu.pick, mu.set.n || 0); return (REF_DECK_SETS[id] || {}).label || id; }
function xrefVsFor(entId){ const list = proEntriesOf(proMapEntries()[entId]); let v = null; try{ v = (JSON.parse(localStorage.getItem(XREF_VS_KEY) || '{}') || {})[entId]; }catch(e){}
  return list.some(e=> e.id === v) ? v : ((list[0] || {}).id || null); }
function abandonMapLayoutEdit(){
  if(!conquestLayoutEdit) return;
  if(mapLayoutSnapshotMap){ if(mapLayoutSnapshot) mapLayoutOverrides[mapLayoutSnapshotMap] = mapLayoutSnapshot; else delete mapLayoutOverrides[mapLayoutSnapshotMap]; }
  conquestLayoutEdit = false; mapLayoutSnapshot = null; mapLayoutSnapshotMap = null;
}
function mapPawnRoute(graph, positions, map, fromKey, toKey){
  if(fromKey === toKey) return {path:[fromKey], len:0};
  const len = pts=>{ let s = 0; for(let i = 1; i < pts.length; i++) s += Math.hypot(pts[i].x - pts[i-1].x, pts[i].y - pts[i-1].y); return s; };
  const dist = {[fromKey]:0}, prev = {}, done = new Set();
  for(;;){
    let u = null; Object.keys(dist).forEach(k=>{ if(!done.has(k) && (u === null || dist[k] < dist[u])) u = k; });
    if(u === null) return null; if(u === toKey) break; done.add(u);
    (graph[u] || []).forEach(e=>{ const nd = dist[u] + len(e.pts); if(dist[e.to] == null || nd < dist[e.to]){ dist[e.to] = nd; prev[e.to] = u; } });
  }
  const path = [toKey]; while(path[0] !== fromKey) path.unshift(prev[path[0]]);
  return {path, len: dist[toKey]};
}
function loadDungeonTickets(){
  let s = null; try{ s = JSON.parse(localStorage.getItem(DUNGEON_TICKETS_KEY) || 'null'); }catch(e){}
  const day = dungeonDayIndex(), wk = dungeonWeekIndex();
  if(!s || typeof s.n !== 'number'){ s = {n: dungeonKeyCap(), day, week: wk, best: {}}; saveDungeonTickets(s); return s; }
  let ch = false;
  if(s.runs && typeof s.runs === 'object'){ s.n += Object.keys(s.runs).length; delete s.runs; ch = true; }
  if(!s.best || typeof s.best !== 'object'){ s.best = {}; ch = true; }
  if(s.day < day){ s.n = Math.max(s.n, dungeonKeyCap()); s.day = day; ch = true; }
  if(s.week < wk){ s.n = Math.min(dungeonKeyCap() + 1, s.n + 1); s.week = wk; ch = true; }
  if(ch) saveDungeonTickets(s);
  return s;
}
function dungeonRunOpen(mapId){ return dungeonFloorProgress(CONQUEST_MAPS.find(m=> m.id === mapId) || {nodes:[]}).done > 0; }
function dungeonGoldLeavesFor(mapId, floor, firstClear){
  const map = CONQUEST_MAPS.find(m=> m.id === mapId); if(!isDailyDungeonMap(map) || !(floor > 0)) return 0;
  const dd = DAILY_DUNGEONS.find(x=> x.mapId === mapId);
  return (firstClear ? 10 : 0) + (dd && dd.goldLeavesEveryClear ? econScale('dungeonEvery', 'gems', 20 + floor) : 0);
}
function dungeonGateOk(mapId){ return loadDungeonTickets().n > 0; }
function dungeonSweepBtnHTML(map){
  const node = dungeonSweepNode(map); if(!node) return '';
  if(!isPremiumPlayer()) return `<button type="button" class="btn dg-sweep is-locked" data-dungeon-sweep="${escapeAttr(map.id)}" aria-disabled="true" title="${escapeAttr(TX('ui.dungeon-sweep-locked'))}">${escapeHtml(TX('ui.dungeon-sweep'))} <span class="premium-badge">${escapeHtml(TX('ui.premium-badge'))}</span></button>`;
  if(dungeonTicketsLeft() <= 0) return `<button type="button" class="btn dg-sweep is-nokeys" data-dungeon-sweep="${escapeAttr(map.id)}" data-nokeys="1" aria-disabled="true" title="${escapeAttr(dungeonNoKeysText())}">${escapeHtml(TX('ui.dungeon-sweep'))}</button>`;
  return `<button type="button" class="btn dg-sweep" data-dungeon-sweep="${escapeAttr(map.id)}" aria-haspopup="true" title="${escapeAttr(TX('ui.dungeon-sweep-tip', {floor: node.floor, e: nodeEnergyCost(map, node) || 1}))}">${escapeHtml(TX('ui.dungeon-sweep'))}</button>`;
}
function dungeonStakeKey(mapId){ const s = loadDungeonTickets(); if(s.n <= 0) return false; s.n -= 1; saveDungeonTickets(s); return true; }
function dungeonFloorProgress(map, progress){
  progress = progress || loadConquestProgress();
  const done = map.nodes.filter(n=> progress.completed.includes(conquestNodeId(map.id, n.key))).length;
  return {done, total: map.nodes.length};
}
function dungeonTicketLineHTML(map){
  const s = loadDungeonTickets(), f = dungeonFloorProgress(map), best = dungeonBestFloor(map.id), h = Math.max(1, Math.round(dungeonNextTicketMs() / 3600000));
  return `<p class="dungeon-ticket-line ${s.n > 0 ? '' : 'is-empty'}" title="${escapeAttr(dungeonKeyRuleText())}"><span>${escapeHtml(TX('ui.dungeon-keys-count', {n: s.n, cap: dungeonKeyCap()}))}</span> · ${f.done ? `<span class="dtl-run">${escapeHtml(TX('ui.dungeon-keep-climbing', {floor: f.done + 1}))}</span>` : `<span>${escapeHtml(TX('ui.dungeon-each-floor-key'))}</span>`}${best ? ` · <span>${escapeHtml(TX('ui.dungeon-best-floor', {floor: best}))}</span>` : ''} · <span>${escapeHtml(TX('ui.dungeon-refill-in', {h}))}</span></p>`;
}
function sw2ArenaPane(){ return pl2ArenaPane === 'casual' ? 'casual' : 'modes'; }
function gdThemedName(id){ id = id || 'hollow'; const d = CoopM && CoopM.DUNGEONS[id], k = GD_THEMED_NAME[id] || (d && d.nameKey); return k ? TX(k) : TX('ui.ar-group-name'); }
function gdDefs(){ if(!GD.defs){ GD.defs = Object.assign({}, buildStandardDefs()); GD.defsHash = CoopM.defsHash(GD.defs, Object.keys(GD.defs)); } return GD.defs; }
function gdDefOf(id){ return gdDefs()[id] || (matchState && matchState.coop && matchState.coop.T.defs[id]) || null; }
function gdDeps(){ return {makeSimEngine, defs: gdDefs(), defsHash: GD.defsHash, partyCastle: gdPartyCastle, brambleHp}; }
function groupDungeonCardsHTML(){ const ids = gdOpenTypes(); return (ids.length ? ids : ['hollow']).map(id=> groupDungeonCardHTML(id)).join(''); }
function gdCodeClean(v){ return String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); }
function gdRoomKey(code){ return String(code || '').padEnd(6, '0'); }
function gdLocalTaken(key){ return !!gdLocalCodes()[key]; }
function gdNote(msg){ const e = document.getElementById('gdPrivErr'); if(e){ e.textContent = msg; return; } if(GD.priv){ gdPrivateOpen(GD.priv.typeId, GD.priv.code, msg); return; } showToast(msg, 'warn'); }
function gdLeaveRun(){
  const S = GD.s; if(!S || GD.phase !== 'fight') return gdClose(true);
  S.leave(); gdRunEnded('left'); const won = GD.endInfo && GD.endInfo.cleared > 0;
  if(!won) return gdClose();
  if(matchState && matchState.coop) endMatch({coopKeep: true}); gdShow();
}
function gdPayEnergy(seed){ const was = gdLedger()[seed]; if(was && was.energy != null){ GD.energyPaid = was.energy; return; } GD.energyPaid = spendEnergy(gdCost()) ? gdCost() : 0; gdLedgerSet(seed, {energy: GD.energyPaid}); }
function gdDefsDiffer(){ const st = GD.s.startMsg, was = st && gdLedger()[st.seed >>> 0]; if(was && was.energy && !was.paid){ GD.startSeed = st.seed >>> 0; GD.energyPaid = was.energy; gdEnergyBack(true); } showToast(TX('ui.coop2-defs-differ'), 'warn'); gdClose(true); }
function dungeon1GapMs(ev, nx, current, speed, low){
  if(!raidStrikeEv(ev)) return current;
  const sp = Math.max(0.25, Number(speed) || 1), base = low ? RAID_COLUMN_STAGGER_LOW_MS : RAID_COLUMN_STAGGER_MS;
  const same = raidStrikeEv(nx) && raidStrikerOf(nx) !== raidStrikerOf(ev) && dungeon1StrikeRow(nx) === dungeon1StrikeRow(ev);
  const want = base * (same ? DUNGEON1_PACE.sameRow : DUNGEON1_PACE.nextRow), single = low ? DUNGEON1_PACE.singleBeatLow : DUNGEON1_PACE.singleBeat;
  return Math.max(current, Math.max(18, Math.round(Math.min(want, single) / sp)));
}
function gdMyDone(m){ const S = GD.s; if(!m || !m.coop || !S) return false; return CoopM.seatDone(m.coop.T, m.coop.seat) || Object.values(S.pending).some(p=> p.kind === 'pass' || p.kind === 'play'); }
function gdApply(act, T, S){
  const m = matchState;
  if(!m || !m.coop || m.coop.T !== T) return CoopM.applyHeadless(T, act);
  if(act.kind === 'round') return gdRoundOnPage(m);
  const mine = act.seat === m.coop.seat, events = [];
  try{ const st = S && S.room && S.room.seats[act.seat]; if(st && st.cpu && act.kind !== 'round') (GD.cpuLog = GD.cpuLog || []).push({seat: act.seat, kind: act.kind, round: T.round, ms: Math.round(performance.now() - (GD.turnAt || 0))}); }catch(e){}
  const res = CoopM.applyAct(T, act, events);
  if(!res.ok) return res;
  try{
    if(act.kind === 'play'){
      if(mine && res.uid != null && m.coop.origins[act.uid]){ pendingEntranceOrigins.set(String(res.uid), m.coop.origins[act.uid]); delete m.coop.origins[act.uid]; }
      if(mine && res.uid != null) try{ carryCardLook(m, act.uid, res.uid, res.defId); }catch(e){}
      fightSafe(()=> SoundKit.play());
    }
    events.forEach(ev=> fightSafe(()=>{ pushLog(ev); renderVfxForEvent(ev); }, 'coop event ' + ev.type));
    fightSafe(renderBoard, 'renderBoard'); fightSafe(renderHand, 'renderHand'); fightSafe(renderHUD, 'renderHUD'); fightSafe(updateControlsDisabled);
    if(act.kind === 'play' && !mine && res.uid != null) fightSafe(()=> allyPlayFx(res.uid, {row: act.row || 0, mode: 'coop', name: gdSeatName(act.seat), defId: res.defId}), 'allyPlayFx');
    if(act.kind === 'play' && mine && res.uid != null) setTimeout(()=>{ fightSafe(()=> maybeEmote(res.uid, 'summon')); }, 400);
  }catch(e){ try{ console.error('[coop] apply look', e); }catch(_){} }
  gdRenderCoopBar();
  return res;
}
function gdPayMult(cleared, allHuman){
  const left = gdFullPaysLeft(), mult = (left > 0 ? 1 : GD_REPEAT_PAY_MULT) * (allHuman ? GD_DUO_PAY_MULT : 1);
  if(cleared && left > 0) try{ localStorage.setItem(GD_PAY_DAY_KEY, JSON.stringify({day: localDayKey(), n: GD_FULL_PAY_PER_DAY - left + 1})); }catch(e){}
  return mult;
}
function gdPayFloor(d){
  const m = matchState, T = d && d.T; if(!T) return null;
  const key = GD.startSeed + ':run'; if(GD.paid.some(p=> p.key === key)) return GD.paid.find(p=> p.key === key);
  if((gdLedger()[GD.startSeed] || {}).paid){ const p0 = {key, idx: T.floorIdx, won: false, dealt: 0, gold: 0, dust: 0, rank: null}; GD.paid.push(p0); return p0; } gdLedgerSet(GD.startSeed, {paid: 1});
  const run = CoopM.runPay(T.typeId, T.partLog || []), last = (T.partLog || []).find(r=> r.idx === T.floorIdx) || {};
  const c = gdRoomCounts(), payMult = m && m.adminWin ? 1 : gdPayMult(run.cleared, !!(c && c.size >= 2 && c.humans === c.size));
  const pay = Object.assign({key, idx: T.floorIdx, won: run.cleared, dealt: last.dealt || 0, run, payMult}, econPayAll('coopDungeon', {gold: Math.round(run.gold * payMult), dust: Math.round(run.dust * payMult)}), {rank: last.rank || null});
  if(m && m.adminWin){ pay.gold = pay.dust = 0; pay.admin = true; }
  else { if(pay.gold > 0) grantCurrency('gold', pay.gold); if(pay.dust > 0) grantCurrency('dust', pay.dust);
    const band = run.won ? (run.cleared ? 1 : run.factor / (run.won / run.total)) : 0;
    try{ const pool = CoopM.cardPool(T.typeId, getCardDefs());
      (T.partLog || []).filter(r=> r.won).forEach(r=>{ if(pay.card || !pool.length) return; const chance = (RaidM && RaidM.raidFightDropChance ? RaidM.raidFightDropChance({killed: true, survived: true, rank: r.rank}) : 0) * band;
        if(Math.random() < chance){ const id = pool[Math.floor(Math.random() * pool.length)]; unlockCardForPlayer(id, 'groupDungeon'); pay.card = id; } }); }catch(e){}
    if(run.cleared) try{ const egg = rollEggDrop({kind: 'raidWin', deck: CoopM.floorDef(T.typeId, T.floorIdx).deck}, null, true); if(egg) pay.egg = egg; }catch(e){} }
  GD.paid.push(pay); return pay;
}
function gdRowLabel(m, r){ const s = CoopM.seatOfRow(m.coop.T.typeId, r); return s == null ? '' : (s === m.coop.seat ? TX('ui.coop2-row-yours') : TX('ui.coop2-row-of', {name: gdSeatName(s)})); }
function gdRewardsClose(){ document.querySelectorAll('.gd-rw-overlay').forEach(e=> e.remove()); chest1Stop(); }
function cardRewardsClaimed(){ try{ const raw = localStorage.getItem(CARD_REWARD_CLAIMED_KEY); if(raw) return new Set(JSON.parse(raw)); }catch(e){}
  const s0 = new Set((loadConquestProgress().completed||[])); try{ localStorage.setItem(CARD_REWARD_CLAIMED_KEY, JSON.stringify([...s0])); }catch(e){} return s0; }
function cardRewardIsGot(nid, id){ return cardRewardsClaimed().has(nid) || cardRewardGotIds(nid).includes(id); }
function weakestDeckCard(exceptId, opts){
  const defs = getCardDefs(), ids = Object.keys(myDeckCounts).filter(k=> myDeckCounts[k] > 0 && defs[k] && k !== exceptId && !defs[k].isLeader && (!exceptId || (swapOutAllowed(k, exceptId) && swapClearlyBetter(defs[exceptId], defs[k], opts))));
  const one = d=> (d.attack||0) <= 1 || (d.health||0) <= 1 ? 0 : 1;
  return ids.sort((a, b)=> one(defs[a]) - one(defs[b]) || ((defs[a].attack||0) + (defs[a].health||0)) - ((defs[b].attack||0) + (defs[b].health||0)) || (defs[a].cost||0) - (defs[b].cost||0))[0] || null;
}
function mapBossMarkSeen(seen, id){ try{ seen[id] = 1; localStorage.setItem(MAP_BOSS_SEEN_KEY, JSON.stringify(seen)); }catch(e){} }
function raidRespawnAt(def, state, cycleMs){ if(state && Number(state.respawnAt) > 0) return Number(state.respawnAt); const c = Number(state && state.cycle) || 0; return (c + 1) * (cycleMs || RaidM.CYCLE_MS); }
function settleOfflineRaidAfterMatch(m){
  const dealt = Math.max(0, (m.raidCastleStart||0) - Math.max(0, m.players[2].hq.hp));
  const attempt = {bossId: m.raidBoss.id, cycle: m.raidCycle, owner: myGhostOwnerId(), name: (myProfile && myProfile.name) || 'You', avatar: loadAvatar(), deck: Object.assign({}, myDeckCounts), damage: dealt, won: m.winner===1, at: Date.now(), source:'player'};
  saveRaidAttempts(Ghosts.recordRaidAttempt(loadRaidAttempts(), attempt));
  livePushRaidAttempt(attempt, ok=>{ if(!ok) return; const list = loadRaidAttempts(); const mine = list.find(x=> x.at===attempt.at && x.bossId===attempt.bossId); if(mine){ mine.pushed = true; saveRaidAttempts(list); } const k = attempt.bossId+':'+attempt.cycle; if(LiveData.raid[k]){ LiveData.raid[k].rows.push(Object.assign({}, attempt, {owner: cloudUserId, live:true})); } _raidStateCache = null; });
  _raidStateCache = null;
  const after = currentOfflineRaid();
  m.raidDamageDealt = dealt;
  bumpQuestCounter('raidDamage', dealt);
  m.raidRemainingAfter = after ? after.remaining : 0;
  const strength = m.raidBoss.strength || 1;
  const g = econPay('raids', 'gold', Math.round(dealt/4) + (m.winner===1 ? 20 + strength*8 : 0)), d = econPay('raids', 'dust', 3 * (Math.round(dealt/25) + (m.winner===1 ? 3 + strength : 0)));
  if(g>0) grantCurrency('gold', g);
  if(d>0) grantCurrency('dust', d);
  m.raidRewardEarned = {gold:g, dust:d};
}
function loadRaidPartAttempts(){ try{ return JSON.parse(localStorage.getItem(RAID_PART_ATTEMPTS_KEY)||'[]') || []; }catch(e){ return []; } }
async function liveRefreshRaidRestarts(raidId, cycle){
  if(typeof sbClient === 'undefined' || !sbClient) return false;
  const key = raidId + ':' + cycle, cur = liveRaidRestarts[key];
  if(cur && Date.now() - cur.at < 60*1000) return false;
  liveRaidRestarts[key] = {at: Date.now(), rows: cur ? cur.rows : [], ok: cur ? cur.ok : false};
  try{
    const { data, error } = await sbClient.from('raid_restarts').select('instance, restarted_at').eq('raid_id', raidId).eq('cycle', cycle).limit(200);
    if(error) return false;
    const rows = (data || []).map(r=> ({instance: r.instance == null ? null : (r.instance | 0), at: Date.parse(r.restarted_at) || 0}));
    const changed = JSON.stringify(rows) !== JSON.stringify(cur ? cur.rows : []);
    liveRaidRestarts[key] = {at: Date.now(), rows, ok: true};
    return changed;
  }catch(e){ return false; }
}
function raidRestartsFor(def, cycle, inst){
  const live = (liveRaidRestarts[def.id + ':' + cycle] || {}).rows || [], local = loadRaidLocalRestarts().filter(r=> r.raidId === def.id && r.cycle === cycle);
  return live.concat(local).filter(r=> r.instance == null || (r.instance | 0) === (inst || 1)).map(r=> r.at);
}
function setMyRaidInstance(def, cycle, n){ const m = raidInstanceMap(); m[def.id + ':' + cycle] = Math.max(1, n | 0);
  Object.keys(m).forEach(k=>{ if(+k.split(':').pop() < cycle - 2) delete m[k]; }); try{ localStorage.setItem(RAID_INSTANCE_KEY, JSON.stringify(m)); }catch(e){} }
function raidNoTicketsText(){ const ms = msUntilNextRaidPointTick(); return TX('toast.raid-no-tickets', {span: raidSpanText(ms == null ? 0 : ms)}); }
function raidRowsRead(def, cycle){ const c = liveRaidParts[def.id + ':' + cycle]; if(c && c.full) return 'yes'; return typeof sbClient !== 'undefined' && sbClient && LiveData.available !== false && !(c && c.failed >= RAID_READ_TRIES) ? 'wait' : 'no'; }
function raidStageFieldName(k){ try{ const row = fieldConditionRows({[k]: true})[0]; return row ? String(row.name).replace(/ · .*$/, '') : ''; }catch(e){ return ''; } }
function raidClaimKey(def, c, gen, inst){ return def.id + ':' + c + (gen ? ':g' + gen : '') + (inst > 1 ? ':i' + inst : ''); }
function raidShardName(def){ return (def && def.shardName) || TX('ui.rc-shard-name', {name: String((def && (def.name || def.id)) || '').replace(/^the\s+/i, '')}); }
function grantRaidShards(raidId, n){
  if(!raidId || !(n > 0)) return 0;
  myCurrencies.raidShards = Object.assign({}, myCurrencies.raidShards || {}); myCurrencies.raidShards[raidId] = raidShardsOf(raidId) + Math.round(n);
  saveCurrencies(); return Math.round(n);
}
function raidClaimScreenSpec(def, claim, all, cardsGot, xp, shards){
  const rw = claim.reward, defs = getCardDefs(), name = def.name || '', rewards = [];
  rewards.push({kind:'xp', icon:'⭐', amount:'+' + xp, label:TX('results.raid-claim-xp'), weight:1});
  Object.entries(all).forEach(([k, v])=>{ if(!(v > 0) || !CURRENCY_META[k]) return;
    rewards.push({kind:'currency', id:k, icon:CURRENCY_META[k].glyph, amount:'+' + v.toLocaleString(raidLocale()), label:CURRENCY_META[k].label, weight:RAID_CLAIM_CUR_WEIGHT[k] || 2}); });
  if(shards > 0) rewards.push({kind:'currency', id:'raidShards', icon: raidShardIcon(def), amount:'+' + shards.toLocaleString(raidLocale()), label: raidShardName(def), weight:3});
  (cardsGot || []).forEach(c=>{ const id = typeof c === 'string' ? c : c.id, from = typeof c === 'string' ? 'raid' : c.from, d = defs[id]; if(!d) return;
    const ci = raidRewardCardInfo(id, from) || {};
    rewards.push({kind:'card', id, icon:cardTileHTML(d, {inPlay:true}), amount:'', label: raidRewardFromLabel(from), name: ci.name || d.name || id, rarity: ci.rarity || '', rarityColor: ci.color || '', open: id, tip: ci.tip || '', weight:RAID_CLAIM_CARD_WEIGHT[d.rarity || 'common'] || 3}); });
  if(rw.extra && rw.extra.title) rewards.push({kind:'title', icon:'🏷️', amount:`“${rw.extra.title}”`, label:TX('results.raid-claim-title'), weight:5});
  const kill = rw.kind === 'kill';
  const rk = claim.rank && claim.rank.rank ? {letter: claim.rank.rank, emblem: !!claim.rank.won, label: TX('results.raid-rank', {rank: claim.rank.rank}), tip: claim.rank.won ? TX('results.raid-rank-won-tip') : TX('results.raid-rank-tip')} : null;
  return {kind: kill ? 'kill' : 'compensation', tier: rw.tier, contribution: claim.mine || 0, boss:{name, art: raidBossArt(def), icon: def.icon || '🐙'}, rewards, rank: rk,
    totalRankHTML: `<small class="fix3-rcs-total-lbl">${escapeHtml(TX('ui.fix3-overall-raid-rank'))}</small>${raidTotalRankBadgeHTML(claim.mine || 0, {none: true})}`,
    text:{kicker:TX('results.raid-claim-kicker'), title: kill ? TX('results.raid-claim-fell', {name}) : TX('results.raid-claim-held', {name}),
      sub: kill ? TX('results.raid-claim-sub-kill') : TX('results.raid-claim-sub-comp'), tier: raidClaimTierLabel(rw.tier) + (rw.leading ? ' · ' + TX('results.raid-leading') : rw.strong ? ' · ' + TX('results.raid-strong') : ''), damage:TX('results.raid-claim-damage'),
      collect:TX('results.raid-claim-collect'), skip:TX('results.tap-to-skip')}};
}
function showRaidClaimScreen(spec){
  if(!raidClaimScreenReady()) return Promise.resolve();
  const calm = reducedMotion() || !fxAtLeast('med') || !hasGsap();
  try{ return window.FX.F.raidClaimScreen(spec, {calm, locale: raidLocale(), openCard: openRaidRewardCard, covered: raidRewardCardOpen  , sound:(n, ...a)=>{ try{ if(typeof SoundKit[n] === 'function') SoundKit[n](...a); }catch(e){} }}); }catch(e){ console.warn('raid claim screen', e); return Promise.resolve(); }
}
function raidRewardFromLabel(from){ return from === 'pack' ? TX('results.rc-claim-pack-card') : from === 'faction' ? TX('results.rc-claim-faction-card') : TX('results.raid-claim-card'); }
function raidRewardCardOpen(){ const ov = typeof document !== 'undefined' && document.getElementById('cardDetailOverlay'); return !!(ov && !ov.hidden && ov.classList.contains('rw3-over')); }
function trenchTileHTML(c, defs, extra){
  const d = defs[c.defId] || {name:c.defId, icon:'❔'};
  const pct = Math.max(0, Math.min(100, Math.round(c.hp / Math.max(1, c.maxHp) * 100)));
  return `<div class="tr-card ${c.entity?'is-entity':''} ${extra||''}" data-uid="${c.uid}" title="${escapeAttr(d.name)} — ${c.atk}/${c.hp}${c.wait?` · Wait ${c.wait}`:''}">
    <div class="tr-ico">${cardIcoHTML(d)}</div><div class="tr-stats"><span class="tr-atk">${c.atk}</span><span class="tr-hp">${c.hp}</span></div>
    ${c.wait ? `<span class="tr-wait">${c.wait}</span>` : ''}<span class="tr-hpbar"><span style="width:${pct}%"></span></span></div>`;
}
function startRaidFullBattle(def, partId, f, st){
  if(!deckSizeOkOrWarn()) return;
  { const lc = raidLeaderCapCheck(def, matchLeaderId()); if(!lc.ok){ showToast(lc.text, 'error'); return; } }
  if(!payRaidAttempt(def, partId, st)) return;
  bumpQuestCounter('raidsJoined', 1);
  const rng = nextMatchRng(), raidRand = seededRng((currentMatchSeed ^ 0x5A1DF00D) >>> 0);
  const allies = (m0=> m0)(trenchAllies(def, [], (raidRand()*0xFFFFFFFF)>>>0)).slice(0, 2).map((a, i)=> raidAllyOf(a, i, raidRand));
  const b = buildRaidFullFight(def, partId, f, st, {rng, rand: raidRand, allies, myCastle: myCastleDef(), myDeck: ownedDeckForMatch(myDeckCounts), leaderId: matchLeaderId()});
  matchDefsOverlay = b.overlay;
  const {engine, players, sideOf, stats, cfg, mine} = b, bossHpBonus = b.bossHpBonus;
  storyBeforeFight();
  matchState = {engine, players, sideOf, stats, over:false, winner:0, selectedUid:null, log:[], round:1, resolving:false, battleMode:'open',
    mode:'raidOffline', active:1, turnDone:{1:false,2:false}, awaitingPass:false, deckTotals: b.deckTotals, speedMult:1, raidFull:true,
    raidBoss: {id: def.id+':'+partId, name: `${def.name} — ${f.part.name}`, strength: 6, deck: f.deck}, raidDef: def, raidPart: partId, raidCycle: st.cycle,
    raidCastleStart: cfg.castleHp, raidRoundCap: f.rounds || cfg.rounds, opponentName: f.part.name, leaderDefId: matchLeaderId(), leaderUid: b.leaderUid,
    raidAttacks: cfg.attacks || [], raidPending: {}, raidAllies: allies, raidCastleNames: [mine.name || 'Your bramble'].concat(allies.map(a=> a.castle.name)),
    raidFieldRules: b.raidRules, raidCommonPool: b.commonPool, raidBossUnitId: b.bossUnitId, raidBossHpBonus: bossHpBonus, raidBossRowDecks: b.rowDecks,
    raidStage: f.stage || null, raidStageText: st.stage ? raidStageText(st.stage) : '', raidExtraVolley: f.extraVolley || 0,
    raidSeed: currentMatchSeed, raidRand};
  if(allies.length) matchState._alliesOpening = true;
  (cfg.attacks||[]).forEach((a, i)=>{ if(a.pattern === 'column' && 2 % Math.max(1, a.every||1) === 0) matchState.raidPending[i] = raidSmackTarget(matchState, 2, i, a); });
  lastBoardSig = {1:null, 2:null}; knownBoardUids = new Set();
  const me = {name: (myProfile && myProfile.name) || 'You', deck: (getActiveDeck()||{}).name || 'My Deck', avatar: loadAvatar(), allies};
  const m0 = matchState;
  let bossBR = null, sideBR = null; try{ bossBR = raidBossBR(def, f, b); sideBR = raidSideBR(mainDeckLevel(myDeckCounts, matchLeaderId()), allies); allies.forEach((a, i)=>{ a.level = sideBR.allies[i]; });
    m0.raidBossBR = bossBR; m0.raidSideBR = sideBR; Object.assign(me, {level: sideBR.total, brLabel: TX('ui.raid-br-side'), brTip: TX('ui.raid-br-side-tip')});
    me.raidSide = sideBR; }catch(e){} saveResumeSnapshot();
  const vsBramble = raidBrambleOf(def, f.part && f.part.id);
  showVsScreen(me, Object.assign({name: `${f.part.icon||''} ${f.part.name}`, deck: `${def.name}${f.stage ? ' · ' + String(f.stage).toUpperCase() : ''} · three rows a side · bramble ${cfg.castleHp} · ${f.rounds || cfg.rounds} turns`, avatar: {character:'otter', color:'night', title:'newcomer'}, art: raidBossArt(def),
    bramble: vsBramble ? {name: vsBramble.name, icon: vsBramble.icon, lines: raidBrambleAbilityLines(cfg.attacks), shield: b.raidShield && b.raidShield.shield > 0 ? TX('ui.mx-raid-shield', {n: b.raidShield.shield}) : '', shieldTip: TX('ui.mx-raid-shield-tip')} : null},
    bossBR ? {level: bossBR.total, brLabel: TX('ui.raid-br-boss'), brTip: TX('ui.raid-br-boss-tip')} : {})).then(()=>{ renderPlay(); raidScrollToHand(m0); setTimeout(()=>{ if(matchState === m0) raidAlliesTurn(m0, null, true); }, 700); setTimeout(()=>{ try{ u3TurnFlash(m0); }catch(e){} }, 600);
      setTimeout(()=>{ try{ if(matchState === m0) fxHook('raidEntrance', def); }catch(e){} }, 350); });
}
function raidShieldNow(def, st){ if(!RaidM || !RaidM.raidShield || !def) return 0; let n = 0;
  ((st && st.parts) || []).forEach(ps=>{ if(ps.locked || ps.defeated) return; n = Math.max(n, RaidM.raidShield(raidDefScaled(def), st, ps.id).shield); }); return n; }
function buildRaidFullFight(def, partId, f, st, opts){
  opts = opts || {}; const rand = opts.rand || Math.random, allies = opts.allies || [];
  const cfg = TrenchM.trenchConfig(def, f.part, st.stage);
  cfg.castleHp = brambleHp(f.castleHp || cfg.castleHp);
  const partShare = RaidM.weakenShare ? RaidM.weakenShare(st, partId) : 1;
  const weaken = RaidM.bossWeakening ? RaidM.bossWeakening(def, partShare) : 1, wk = d=> RaidM.weakenCard ? RaidM.weakenCard(d, weaken) : d;
  const bAtk = raidTune(def, 'bossAtkPct'), bHp = raidTune(def, 'bossHpPct');
  const defs = Object.assign({}, getCardDefs()), illusory = (cfg.rules && cfg.rules.illusory) || 0, bossDeck = {};
  Object.keys(cfg.deck).forEach(id=>{ if(!defs[id]) return;
    const nid = id + (cfg.strip ? '~exposed' : illusory ? '~illusory' : '~raid'), src = defs[id];
    defs[nid] = wk(RaidM.stageCard(Object.assign({}, src, {id:nid, attack: Math.max(1, Math.round((src.attack||0) * bAtk)), health: Math.max(1, Math.round((src.health||1) * bHp)), effects: cfg.strip ? {} : illusory ? Object.assign({}, src.effects || {}, {illusory}) : (src.effects || {})}), f));
    bossDeck[nid] = cfg.deck[id]; });
  const entIds = cfg.entities.map((e, i)=>{ const id = 'raid-ent-' + (e.id || i); const fx = {armor: e.armor || 0}; if(illusory) fx.illusory = illusory;
    defs[id] = wk(RaidM.stageCard({id, name: e.name || 'Guard', icon: e.icon || '🦑', attack: e.attack || 0, health: e.health || 20, wait:0, cost:0, token:true, effects:fx, rarity:'common'}, f)); return id; });
  const commonPool = (RaidM.raidCommonPool ? RaidM.raidCommonPool(def, f.part, defs) : []).map(id=>{ const nid = id + '~raid', src = defs[id];
    if(!defs[nid]) defs[nid] = wk(RaidM.stageCard(Object.assign({}, src, {id:nid, attack: Math.max(1, Math.round((src.attack||0) * bAtk)), health: Math.max(1, Math.round((src.health||1) * bHp)), effects: cfg.strip ? {} : (src.effects || {})}), f));
    return nid; });
  let bossUnitId = null; { const ids = Object.keys(bossDeck).filter(id=> defs[id]).sort((a, b)=> ((defs[b].attack||0) + (defs[b].health||0)) - ((defs[a].attack||0) + (defs[a].health||0)));
    if(ids.length){ const src = defs[ids[0]], base = String(ids[0]).replace(/~\w+$/, ''); let r = 1; try{ const ps = st.byId[String(partId)]; if(ps && ps.total) r = Math.max(0, Math.min(1, ps.remaining / ps.total)); }catch(e){}
      bossUnitId = base + '~boss'; defs[bossUnitId] = Object.assign({}, src, {id: bossUnitId, name: raidBossUnitName(base, src.name), attack: (src.attack||0) + 1, health: Math.max(1, Math.round((src.health||1) * (1.5 + 1.5 * r))), bossUnitOf: base, rarity: 'epic'}); } }
  const bossHpBonus = (bossUnitId && RaidM.bossHpBonus) ? RaidM.bossHpBonus(raidDefScaled(def), st, defs[bossUnitId].health).bonus : 0;
  const raidRules = f.fieldRules || raidFieldRulesOf(def, f.part);
  const engine = makeSimEngine(defs, opts.rng || seededRng(1), {recordEvents: opts.recordEvents !== false, aiAim:true, battleMode:'open', reserveRows:2, reserveActs:true, suddenDeathCastles:false, rules: raidRules});
  const sideOf = id=> id===1?'A':'B';
  const mine = opts.myCastle || {}, merged = mergeRaidCastles([mine].concat(allies.map(a=> brambleChar(a.castle))));
  const myHp = guildScaledBramble(Math.max(merged.health || brambleHp(30), brambleHp(cfg.wallHp || 45) * 2), f.castleHpPct) + brambleHp(raidTune(def, 'raiderCastleBonus') || 0);
  const bramble = typeof raidBrambleOf === 'function' ? raidBrambleOf(def, partId) : null;
  const players = {1: engine.newPlayer(1, opts.myDeck || {}, Object.assign({}, merged, {health: myHp})), 2: engine.newPlayer(2, bossDeck, Object.assign({id:'raid-'+def.id+'-'+partId, name: f.part.name, health: cfg.castleHp, effects:{}},
    bramble ? {name: bramble.name, icon: bramble.icon, art: bramble.art || undefined, raidBramble: true, partName: f.part.name} : {}))};
  players[2].loopCards = [];
  const raidShield = (RaidM && RaidM.raidShield) ? RaidM.raidShield(raidDefScaled(def), st, partId) : {max:0, share:1, shield:0};
  { const q = players[2].hq; q.shield = raidShield.shield; q.maxShield = raidShield.shield; q.shieldLayers = raidShield.shield > 0 ? [raidShield.shield] : []; }
  const order = [0, -1, 1, -2, 2, -3, 3], stats = {};
  entIds.forEach((id, i)=> engine.debugSpawnCard(players, sideOf, 2, id, order[i], stats, []));
  const pool = Object.keys(bossDeck).flatMap(id=> Array(Math.max(1, bossDeck[id]|0)).fill(id));
  const take = ()=> pool.length ? pool.splice(Math.floor(rand()*pool.length), 1)[0] : null;
  if(!entIds.length){ [0, -1, 1].forEach(sl=>{ const id = take(); if(id) engine.debugSpawnCard(players, sideOf, 2, id, sl, stats, []); }); }
  const rowDecks = {};
  { const ids = Object.keys(bossDeck), n = ids.reduce((t, id)=> t + Math.max(0, bossDeck[id]|0), 0), size = 20;
    [1, 2].forEach(r=>{ const out = [];
      if(n) ids.forEach(id=>{ const k = Math.max(0, Math.round((bossDeck[id]|0) * size / n)); for(let i = 0; i < k; i++) out.push(id); });
      for(let k = out.length - 1; k > 0; k--){ const j = Math.floor(rand() * (k + 1)); [out[k], out[j]] = [out[j], out[k]]; }
      rowDecks[r] = out; }); }
  if(cfg.shieldWhileEntities && entIds.length) players[2].onHqHit = ()=> engine.allBoardCards(players[2]).some(c=> c.hp > 0 && entIds.includes(c.defId)) ? 0 : undefined;
  const deckTotals = {1: players[1].deck.length, 2: players[2].deck.length};
  engine.draw(players[1], 3, 'A', stats, []); engine.draw(players[2], 3, 'B', stats, []);
  let leaderUid = null;
  try{ const lid = opts.leaderId, E = engine; if(lid && defs[lid]){ const ev = []; E.debugSpawnCard(players, sideOf, 1, lid, 0, stats, ev); const c = E.allBoardCards(players[1]).find(x=> x.defId === lid);
      if(c){ c.isLeader = true; leaderUid = c.uid; } }
    allies.forEach((a, i)=>{ const id = raidAllyLeaderOf(a); if(!id) return; const c = E.fillReserve(players[1], a.row, i === 0 ? -1 : 1, id); if(c){ c.allyOf = a.name; c.allyRow = a.row; c.holdRow = true; c.isLeader = true; a.leaderId = id; } }); }catch(e){}
  const overlay = {}; Object.keys(defs).forEach(id=>{ if(/~(raid|exposed|illusory|boss|cp\d+(?:g[a-z]+)?)$/.test(id) || id.startsWith('raid-ent-')) overlay[id] = defs[id]; });
  return {engine, players, sideOf, stats, deckTotals, cfg, mine, overlay, raidRules, commonPool, bossUnitId, bossHpBonus, leaderUid, rowDecks, weaken, partShare, raidShield};
}
function raidPartBRLine(def, partId, st){
  const r = raidPartBR(def, partId, st); if(!r) return '';
  let mine = 0; try{ mine = mainDeckLevel(myDeckCounts, matchLeaderId()); }catch(e){}
  const side = mine + 2 * r.allyAvg, cls = deckLevelGapClass(r.boss.total, side);
  return `<span class="r2-note r3-br ${cls}" title="${escapeAttr(TX('ui.raid-br-boss-tip') + ' ' + TX('ui.raid-br-side-tip') + ' · ' + deckLevelGapTip(cls))}">⚔ ${escapeHtml(TX('ui.raid-br-line', {boss: r.boss.total.toLocaleString(raidLocale()), side: side.toLocaleString(raidLocale())}))}</span>`;
}
function raidAllyOf(a, i, rand){
  const defs = getCardDefs(), ids = Object.entries(a.deck||{}).filter(([id])=> defs[id]).flatMap(([id, n])=> Array(Math.max(1, n|0)).fill(id)), rnd = rand || Math.random;
  for(let k = ids.length - 1; k > 0; k--){ const j = Math.floor(rnd()*(k + 1)); [ids[k], ids[j]] = [ids[j], ids[k]]; }
  const castles = Object.values(CHARACTER_DEFS).filter(ch=> ch.id !== 'castle' && ch.health), h = [...String(a.name||'')].reduce((t, ch)=> t + ch.charCodeAt(0), 0);
  const castle = castles.length ? castles[(h + i*5) % castles.length] : CHARACTER_DEFS.castle;
  return {name: a.name, level: a.level || 0, real: !!a.real, deck: ids, played: 0, row: i + 1, castle: Object.assign({}, castle)};
}
function mergeRaidCastles(list){
  const first = list.find(Boolean) || {};
  const out = {id: first.id || 'raid-castles', name: (first.name || 'Your bramble') + ' & Co.', icon: first.icon || '🏰', art: first.art, rarity: first.rarity, raidMerged:true, health:0, effects:{}};
  if(!out.art) delete out.art; if(!out.rarity) delete out.rarity;
  list.forEach(c=>{ if(!c) return; out.health += (c.health || c.hp || 30);
    Object.entries(c.effects||{}).forEach(([k, v])=>{ if(typeof v === 'number' && typeof out.effects[k] === 'number') out.effects[k] += v; else if(out.effects[k] === undefined) out.effects[k] = v; }); });
  return out;
}
function raidAlliesTurn(m, events, first){
  if(m && first){ if(m._alliesOpening === false) return; m._alliesOpening = false; }
  if(!m || !m.raidFull || m.over || !(m.raidAllies||[]).length) return;
  const n = Math.max(1, Math.min(m.raidAllies.length, Math.round(raidTune(m.raidDef, 'alliesPerTurn')) || 1));
  for(let k = 0; k < n; k++) raidAllyPlays(m, m.raidAllies[(m.round - 1 + k) % m.raidAllies.length], events);
}
function raidAllyPlays(m, a, events){
  const pl = m.players[1], E = m.engine, defs = getCardDefs();
  if(!a || !Array.isArray(a.deck) || !a.deck.length) return;
  if(a.played >= a.deck.length){ const ids = a.deck.slice(), rnd = m.raidRand || Math.random  ; for(let k = ids.length - 1; k > 0; k--){ const j = Math.floor(rnd()*(k + 1)); [ids[k], ids[j]] = [ids[j], ids[k]]; } a.deck = ids; a.played = 0; a.cycles = (a.cycles || 0) + 1; }
  if(!defs[a.deck[a.played]]) { a.played++; return; }
  let sl = RaidM.allySlot ? RaidM.allySlot(E, pl, a.row) : null, swapped = null;
  if(sl == null && pl.reserve && pl.reserve[a.row - 1]){
    const defWorth = x=>{ const d = defs[x] || {}; return 3 * (Number(d.attack) || 0) + (Number(d.health) || 0); };
    const r = pl.reserve[a.row - 1], worth = c=> defWorth(c.defId) * Math.max(0, Math.min(1, (Number(c.hp) || 0) / Math.max(1, Number(c.maxHp) || Number(c.hp) || 1)));
    const weak = Object.keys(r).map(k=> r[k]).filter(c=> c && c.allyOf === a.name && !c.isLeader && Number.isInteger(c.slot)).sort((x, y)=> worth(x) - worth(y) || x.slot - y.slot)[0];
    let best = -1; for(let k = a.played; k < Math.min(a.deck.length, a.played + 3); k++) if(defs[a.deck[k]] && (best < 0 || defWorth(a.deck[k]) > defWorth(a.deck[best]))) best = k;
    if(weak && best >= 0 && worth(weak) < defWorth(a.deck[best])){ [a.deck[a.played], a.deck[best]] = [a.deck[best], a.deck[a.played]];
      delete r[weak.slot]; sl = weak.slot; swapped = {defId: weak.defId, uid: weak.uid}; } }
  const id = a.deck[a.played];
  const placed = sl == null ? null : E.fillReserve(pl, a.row, sl, id), where = a.row === 1 ? 'middle row' : 'back row';
  if(!placed) return;
  a.played++;
  if(swapped){ a.swaps = (a.swaps || 0) + 1; a.lastSwap = swapped; placed.fix9SwappedFor = swapped.defId; }
  placed.allyOf = a.name; placed.allyRow = a.row; placed.holdRow = true; m.raidAllyNew = placed.uid;
  const ev = {type:'raidAlly', name:a.name, defId:id, where, row:a.row, slot:sl};
  if(events) events.push(ev); else { pushLog(ev); try{ if(typeof document !== 'undefined' && !reserveSlotPut(m, 1, a.row, sl)) renderBoard(); }catch(e){} }
  allyPlayFx(placed.uid, {row: a.row, mode: 'raid', name: a.name, defId: id});
}
function raidSmackRow(m, round, i){ return raidSmackBack(m, round, i) ? (raidSmackRoll(m, round, i, 2) < 0.5 ? 1 : 2) : 0; }
function settleRaidPartAfterMatch(m){
  const def = m.raidDef;
  m.raidCycle = Math.max(m.raidCycle | 0, RaidM.cycleOf(Date.now()));
  const dealt = Math.max(0, (m.raidCastleStart||0) - Math.max(0, m.players[2].hq.hp));
  const overwhelmed = m.players[2].hq.hp <= 0 && m.endReason!=='forfeit';
  m.raidRank = m.raidFull ? raidFightRank(m) : null;
  { const part = (def.parts||[]).find(p=> p.id===m.raidPart), sc = Object.assign({}, def.scoring || {}, (part && part.scoring) || {});
    m.raidBrambleDealt = dealt; m.raidPerHp = sc.perInFightHp || 50; m.raidCap = sc.cap || 5000; m.raidRankMult = (RaidM.raidRankMult ? RaidM.raidRankMult(m.raidRank) : 1); }
  if(m.adminWin){ m.raidAdminTest = true; m.raidDamageDealt = RaidM.contributionFor(def, dealt, overwhelmed, (def.parts||[]).find(p=> p.id===m.raidPart), m.raidRank); m.raidOverwhelmed = overwhelmed;
    try{ m.raidRemainingAfter = Math.round((currentRaidStateFor(def).byId[m.raidPart]||{remaining:0}).remaining); }catch(e){ m.raidRemainingAfter = 0; }
    try{ m.raidTotalAfter = Math.round((currentRaidStateFor(def).contributors || {})[myGhostOwnerId()] || 0); }catch(e){}
    return; }
  const r = recordRaidAttempt(def, m.raidPart, m.raidCycle, dealt, overwhelmed, m.raidRank);
  m.raidRewardEarned = {gold:r.gold, dust:r.dust}; m.raidInk = r.ink; m.raidBelow = r.below; m.raidMinDamage = r.minDamage;
  { const hq = m.players[1].hq, mine = hq.hp > 0 && m.endReason !== 'forfeit';
    const o = {killed: m.winner === 1, survived: m.winner !== 2 && mine, rank: m.raidRank || (mine ? rankForHqFraction(hq.maxHp > 0 ? hq.hp / hq.maxHp : 0) : null)};
    if(o.killed || o.survived){ try{ const cd = raidFightCardDrop(def, o); if(cd) m.raidCardDrop = cd; }catch(e){} } }
  if(m.winner === 1){ try{ const egg = rollEggDrop({kind:'raidWin', deck: (m.raidBoss||{}).deck || {}}, null, true); if(egg) m.raidEggDrop = egg; }catch(e){} }
  m.raidDamageDealt = r.contribution; m.raidOverwhelmed = overwhelmed;
  m.raidRemainingAfter = r.remainingAfter;
  m.raidTotalAfter = r.myTotal;
}
function saveTutorialDone(){ try{ localStorage.setItem('bramblewood_arena_tutorial_done', '1'); }catch(e){} }
function starterDeckTarget(pick){ let r = 0; try{ r = typeof TUTORIAL_FACTION_REWARDS !== 'undefined' && TUTORIAL_FACTION_REWARDS ? TUTORIAL_FACTION_REWARDS[0] + TUTORIAL_FACTION_REWARDS[1]   : tutorialRewardIds().length + tutorialRewards2(pick || 'both').length; }catch(e){} return Math.max(STARTER_SHOWN, DECK_SIZE - r); }
function tutorialRewardIds(forGrant){ if(TUTORIAL_FACTION_REWARDS) return tutorialFactionRewards(1, forGrant);
  const cfg = (typeof tutorialCfg!=='undefined' && tutorialCfg) || STARTER_CFG_DEFAULT; const later = new Set(Object.values(tutorialRewards2Cfg()).flat());
  return (Array.isArray(cfg.rewards) ? cfg.rewards : STARTER_CFG_DEFAULT.rewards).filter(id=> getCardDefs()[id] && !later.has(id) && !TUTORIAL_REWARD_RETIRED.has(id)); }
function tutorialBasicsByWait(pick, wantWait){
  const defs = getCardDefs();
  const forFaction = f => [...basicCardIds(f), ...sharedBasicIds()].filter(id => (defs[id].wait||0)===wantWait);
  if(pick!=='both') return forFaction(pick);
  const o = forFaction('otters'), h = forFaction('hummingbirds');
  return o.slice(0, Math.ceil(o.length/2)).concat(h.slice(0, Math.ceil(h.length/2)));
}
function quitTutorialToHome(){
  const stage = (matchState && matchState.tutorialStage) || loadTutorialStage();
  endMatch();
  switchTab('home');
  showToast(TX('toast.tutorial-paused-tap-start-the-tutorial'));
}
async function publishTutorialCfg(){
  saveTutorialCfg();
  if(!cloudCardAdmin) return false;
  try{ await cloudWriteCardOverride('__cfg:tutorial', {data:{kind:'tutorial', cfg: tutorialCfg}, deleted:false, deleted_snapshot:null}); return true; }catch(e){ return false; }
}
function openTutorialRewardsEditor(mapId, nodeKey, node){
  let overlay = document.getElementById('nodeRewardsOverlay');
  if(!overlay){ overlay = document.createElement('div'); overlay.id = 'nodeRewardsOverlay'; overlay.className = 'modal-overlay'; document.body.appendChild(overlay); }
  const st = node.stage === 2 ? 2 : 1, sides = st === 2 ? ['otters', 'hummingbirds', 'both'] : [null];
  let q = '', side = st === 2 ? (loadFactionChoice() || 'both') : null;
  const listOf = sd=> st === 1 ? (tutorialRewardIds('peek') || []).slice() : (tutorialRewards2Cfg()[sd] || []).filter(id=> getCardDefs()[id]);
  const save = async (sd, ids)=>{ const next = Object.assign({}, tutorialCfg);
    if(st === 1) next.rewards = ids; else next.rewards2 = Object.assign({}, tutorialRewards2Cfg(), {[sd]: ids});
    tutorialCfg = Object.assign({}, TUTORIAL_CFG_DEFAULT, next); const pub = await publishTutorialCfg();
    showToast(pub ? TX('toast.tu2-tut-rewards-published') : TX('toast.tu2-tut-rewards-saved'), 'ok'); };
  const close = ()=>{ overlay.hidden = true; overlay.innerHTML = ''; if(currentTab === 'play' && !matchState) renderPlay(); };
  const render = ()=>{
    const defs = getCardDefs(), cur = listOf(side);
    const matches = q.trim().length < 2 ? [] : Object.keys(defs).filter(id=> !defs[id].test && !defs[id].token && !isEquipmentDef(defs[id]) && !isEasterEgg(defs[id]) && !cur.includes(id) && defs[id].name.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 24);
    overlay.innerHTML = `<div class="modal node-rewards-modal tu2-tut-rewards" role="dialog" aria-label="${escapeAttr(TX('ui.tu2-tut-rw-title', {name: node.name}))}">
      <div class="modal-head-row"><h2>✏️ ${escapeHtml(TX('ui.tu2-tut-rw-title', {name: node.name}))}</h2><button class="modal-close-btn" id="nrClose" aria-label="Close">✕</button></div>
      <p class="panel-sub">${escapeHtml(conquestNodeLabel(mapId, nodeKey))}. ${escapeHtml(st === 1 ? TX('ui.tu2-tut-rw-sub1') : TX('ui.tu2-tut-rw-sub2'))} ${escapeHtml(cloudCardAdmin ? TX('ui.tu2-tut-rw-live') : TX('ui.tu2-tut-rw-local'))}</p>
      ${st === 2 ? `<div class="facility-tabs" role="tablist">${sides.map(sd=> `<button type="button" role="tab" class="chip facility-tab ${sd === side ? 'on' : ''}" data-tu2-side="${sd}" aria-selected="${sd === side}">${escapeHtml(({otters: TX('ui.tu2-tut-rw-side-otters'), hummingbirds: TX('ui.tu2-tut-rw-side-hummingbirds'), both: TX('ui.tu2-tut-rw-side-both')})[sd])}</button>`).join('')}</div>` : ''}
      <div class="nr-current">${cur.length ? cur.map((id, i)=>`<div class="nr-card">${cardTileHTML(defs[id], {inPlay:true})}<button type="button" class="btn small ghost nr-remove" data-i="${i}">Remove</button></div>`).join('') : `<p class="panel-sub">${escapeHtml(TX('ui.tu2-tut-rw-none'))}</p>`}</div>
      <input data-text-filter autocomplete="off" type="text" id="nrSearch" placeholder="Search a card to add…" value="${escapeAttr(q)}">
      <div class="nr-results">${matches.map(id=>`<button type="button" class="nr-result" data-id="${escapeAttr(id)}"><span>${defs[id].icon||''} ${escapeHtml(defs[id].name)}</span></button>`).join('')}</div>
    </div>`;
    overlay.hidden = false;
    overlay.querySelector('#nrClose').onclick = close;
    overlay.querySelectorAll('[data-tu2-side]').forEach(b=> b.onclick = ()=>{ side = b.dataset.tu2Side; render(); });
    const search = overlay.querySelector('#nrSearch');
    search.addEventListener('input', ()=>{ q = search.value; const pos = search.selectionStart; render(); const s2 = overlay.querySelector('#nrSearch'); s2.focus(); s2.setSelectionRange(pos, pos); });
    overlay.querySelectorAll('.nr-result').forEach(b=> b.onclick = async ()=>{ await save(side, listOf(side).concat(b.dataset.id)); q = ''; render(); });
    overlay.querySelectorAll('.nr-remove').forEach(b=> b.onclick = async ()=>{ const a = listOf(side); a.splice(+b.dataset.i, 1); await save(side, a); render(); });
  };
  overlay.onclick = e=>{ if(e.target === overlay) close(); };
  render();
}
function tutorialKeepSkills(st){
  const cfg = tutorialCfg || {}, k = st >= 2 ? cfg.keepSkills2 : cfg.keepSkills1;
  return Array.isArray(k) ? k : (st >= 2 ? ['swarm', 'hiveMind'] : []);
}
function grantTutorialSeriesRewardsPreview(pick){ return tutorialRewardIds(); }
function grantTutorialSeriesRewards(pick){
  const rewardIds = tutorialRewardIds(true);
  rewardIds.forEach(id=> unlockCardForPlayer(id, 'tutorialReward'));
  return rewardIds;
}
function babyCopyLevel0(id){
  try{ if(!copyModelOn()) return; const d = copyBaseDef(id); if(!isBabyLevelDef(d)) return;
    const a = myCardCopies[id] || [], c = a[a.length - 1]; if(!c) return;
    c.level = 0; c.lv0 = 1; if(cardBaseLevel(d) > 0) c.hatch = 1;
    tutorialHatchlingIfAllZero(id); saveCardCopies(); }catch(e){}
}
function recordFightAction(m, a){ dbgJ('act', a);   if(m && Array.isArray(m.transcript) && m.transcript.length < 2000) m.transcript.push(Object.assign({r: m.round||0}, a)); }
function advanceDungeonWave(m, carry){
  const d = m.dungeon, P2 = m.players[2], E = m.engine; if(!d) return;
  d.wave++; d.startRound = m.round + 1;
  const w = d.waves[d.wave];
  P2.hq.maxHp = w.hp + (carry||0); P2.hq.hp = P2.hq.maxHp; P2.hq.shield = w.shield || 0; P2.hq.maxShield = P2.hq.shield;
  { const wd = fitEnemyDeckRankCaps(null, (d.cfg.waveDecks||[])[d.wave]); const ids = []; if(wd) Object.entries(wd).forEach(([id, n])=>{ if(getCardDefs()[id]) for(let i = 0; i < (n|0); i++) ids.push(id); });
    const waveRand = seededRng(((typeof currentMatchSeed === 'number' ? currentMatchSeed : 0) ^ (0x0D0E0A00 + (d.wave|0))) >>> 0);
    if(ids.length){ for(let i = ids.length - 1; i > 0; i--){ const j = Math.floor(waveRand()*(i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
      P2.graveyard = (P2.graveyard||[]).concat(P2.hand.map(h=> ({defId: h.defId}))); P2.hand = []; P2.deck = ids; } }
  const plan = planWaveSummons(P2, d.cfg.setupTurns, d.cfg.pitches, ()=> E.draw(P2, 1, 'B', m.stats, []));
  P2.graveyard = (P2.graveyard||[]).concat(plan.pitchedCards.map(h=> ({defId: h.defId})));
  const defs = getCardDefs();
  const fresh = plan.plays.map(p=>{ const c = E.makeBoardCard(p.card.defId);
    c.wait = Math.max(0, (c.wait||0) - (d.cfg.setupTurns - p.turn));
    if(P2.unitHpBonus){ c.hp += P2.unitHpBonus; c.maxHp += P2.unitHpBonus; }
    if(P2.unitAtkBonus){ c.atk += P2.unitAtkBonus; c.baseAtk += P2.unitAtkBonus; }
    const fx = (defs[c.defId]||{}).effects || {}; if(P2.flyerAtkBonus && fx.flying){ c.atk += P2.flyerAtkBonus; c.baseAtk += P2.flyerAtkBonus; }
    try{ if(E.c18HabitatBonus) E.c18HabitatBonus(P2, c); }catch(e){}
    return c; });
  const oldC = P2.row.center.slice(), oldL = P2.row.left.slice(), oldR = P2.row.right.slice();
  const newC = fresh.length ? [fresh[0]] : oldC.splice(0, 1), newL = [], newR = [];
  fresh.slice(1).forEach((c, i)=> (i % 2 === 0 ? newL : newR).push(c));
  oldC.forEach((c, i)=> (i % 2 === 0 ? newL : newR).push(c));
  P2.row.center = newC; P2.row.left = newL.concat(oldL); P2.row.right = newR.concat(oldR);
  P2.row.center.forEach(c=> c.slot = 0); P2.row.left.forEach((c, i)=> c.slot = -(i + 1)); P2.row.right.forEach((c, i)=> c.slot = i + 1);
  try{ E.syncSlots(P2); }catch(e){}
  E.draw(P2, d.cfg.drawAfter, 'B', m.stats, []);
  d.justSpawned = fresh.map(c=> c.uid);
  d.lastCarry = carry || 0;
}
function legacyLevelForGain(g){ if(!(g > 0)) return 1; const pts = LEGACY_LEVEL_GAIN;
  for(let i = 1; i < pts.length; i++) if(g <= pts[i][0]) return pts[i-1][1] + (g - pts[i-1][0]) / (pts[i][0] - pts[i-1][0]) * (pts[i][1] - pts[i-1][1]); return 11; }
function bosslvl1Exp(L){ let e = 0, l = 0; for(; l + 1 <= L; l++) e += bosslvl1StepDust(l); return e + (L - l) * bosslvl1StepDust(l); }
function fitEnemyDeckRankCaps(node, deck){
  if(!deck || typeof Ghosts === 'undefined' || !Ghosts || !Ghosts.fitDeckToRankCaps) return deck;
  try{ const defs = Object.assign({}, CARD_DEFS_BASELINE, liveCards), leaders = skirmishLeadersOf(node).filter(Boolean);
    if(!BramblewoodBudget.deckRankOver(deck, defs, leaders).length) return deck;
    return Ghosts.fitDeckToRankCaps(defs, deck, leaders).deck;
  }catch(e){ return deck; }
}
function expeditionFightRule(run, snap){
  const p = run && !run.over && run.pending; if(!p || p.k !== 'fight') return null;
  if(!p.live) return 'start';
  return snap && snap.mode === 'rogue' && snap.matchUid === p.live ? 'resume' : 'lost';
}
function expeditionFightLost(runId){ return expeditionUpdate(s=> !!s.run && s.run.id === runId && BramblewoodRogue.fightDone(expeditionCtx(), s.run, false, 0, Date.now())) ? 'lost' : false; }
function expeditionDecideNow(m){
  if(!m || m.mode !== 'rogue' || m.resultDecided) return false;
  const a = m.players[1].hq.hp <= 0, b = m.players[2].hq.hp <= 0; m.winner = m.forcedWinner != null ? m.forcedWinner : (a && b ? 0 : a ? 2 : 1);
  noteMatchResultDecided(m); settleExpeditionFight(m); return true;
}
function expeditionV4Foe(runId){
  const R = BramblewoodRogue;
  expeditionUpdate(s=>{ const r = s.run, p = r && r.pending; if(!r || r.id !== runId || !p || p.k !== 'fight' || p.kind !== 'fight' || p.foe) return false;
    const ctx = expeditionCtx(); return R.setFoe(r, R.pickFoe(r, R.poolFor(ctx, r, [], 'me'))); });
  const run = expeditionLoad().run; return run && run.id === runId && run.pending ? run.pending.foe : null;
}
function expeditionStartV4(runId){
  let run = expeditionLoad().run; if(!run || run.id !== runId) return false;
  if(run.pending.kind === 'fight' && !run.pending.foe){ if(!expeditionV4Foe(runId)) return false; run = expeditionLoad().run; }
  const f = expeditionV4Setup(run); if(!f) return false;
  rankOpen('expedition', run.id, null, run.wins);
  const rogue = {run: run.id, kind: f.kind, seed: f.seed, rules: f.rules, v4: true, dl: [], first: f.first}, rng = expeditionRng(rogue);
  const engine = makeSimEngine(getCardDefs(), rng, {recordEvents: true, battleMode: f.mode, rules: f.rules, aiLevel: f.cpu}), stats = {};
  const players = expeditionV4Deal(engine, f, stats, []); engine.setCoin(f.first); const count = d=> Object.values(d).reduce((a, b)=> a + b, 0);
  rng.round(1); currentMatchSeed = f.seed;
  storyBeforeFight();
  matchState = {engine, players, sideOf: id=> id === 1 ? 'A' : 'B', stats, over: false, winner: 0, selectedUid: null, log: [], round: 1, resolving: false,
    mode: 'rogue', active: 1, turnDone: {1: false, 2: false}, awaitingPass: false, deckTotals: {1: count(f.A.deck), 2: count(f.B.deck)},
    speedMult: 2, aiLevel: f.cpu, battleMode: f.mode, opponentName: f.name, leaderDefId: f.A.leader, leaderUid: null, _rogueRng: rng, rogue,
    conquestNode: f.node && f.mapId ? {mapId: f.mapId, nodeId: f.node.key, kind: f.node.kind, name: f.node.name} : null};
  expeditionWatch(matchState);
  const uid = matchUidOf(matchState);
  if(!expeditionUpdate(s=>{ const p = s.run && s.run.id === run.id && s.run.pending; if(!p || p.k !== 'fight' || p.live) return false;
    p.live = uid; s.run.updatedAt = Math.max(Date.now(), (s.run.updatedAt || 0) + 1); return true; })){ matchState = null; return false; }
  lastBoardSig = {1: null, 2: null}; knownBoardUids = new Set();
  renderPlay();
  if(f.boss) try{ showVersusOpener(CONQUEST_MAPS.find(x=> x.id === f.mapId), f.node, f.castle(f.hpA), f.castle(f.hpB)); }catch(e){}
  return 'started';
}
function cd1BossMap(node){ try{ const all = typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : [], mid = matchState && matchState.conquestNode && matchState.conquestNode.mapId;
  return all.find(m=> (m.nodes || []).includes(node)) || all.find(m=> mid && m.id === mid) || null; }catch(e){ return null; } }
function rvAddedOf(top){ const a = rvSpecialAdd[top]; return Array.isArray(a) ? a.filter(x=> typeof x === 'string') : []; }
function ui19McEarlierSkillKeys(top, defs, ok){
  const n = mapNumberOf(top), keys = new Set(); keys.uses = new Map(); if(n === null) return keys;
  (typeof mainConquestMaps === 'function' ? mainConquestMaps() : []).forEach(mm=>{ const k = mapNumberOf(mm.id); if(k === null || k >= n) return;
    let secs = []; try{ secs = mapPoolSections(mm.id); }catch(e){}
    secs.filter(s=> s.key === 'cards').forEach(s=>{ const ids = (s.ids || []).filter(ok).filter(id=> defs[id]);
      if(typeof ui28SkillMeet !== 'function'){ ids.forEach(id=> ui18CardSkillKeys(defs[id]).forEach(x=> keys.add(x.key))); return; }
      ui19McSkillRows(ids, defs).forEach(r=>{ if(ui28SkillMeet(r, defs, k).met){ keys.add(r.key); if(typeof ui35UseSigs === 'function') r.ids.forEach(id=>{ const u = ui35UseSigs(defs[id]).get(r.key); if(u){ if(!keys.uses.has(r.key)) keys.uses.set(r.key, new Set()); u.forEach(x=> keys.uses.get(r.key).add(x)); } }); } }); }); });
  return keys;
}
function ui28PowerBadgeHTML(id){
  const r = ui28PowerOf(id); if(!r) return '';
  const sg = n=> n > 0 ? '+' + n : String(n), tip = TX('ui.ui24-power', {n: sg(r.n)}) + (r.adv != null ? ' · ' + TX('ui.ui28-power-adv', {n: sg(r.adv)}) : '') + (r.date ? ' · ' + TX('ui.ui24-power-date', {date: r.date}) : '');
  let mk = ''; try{ const b0 = (typeof liveCards !== 'undefined' && liveCards[id]) || CARD_DEFS_BASELINE[id]; mk = ui32PowerMarkHTML(b0); }catch(e){}
  return `<b class="ui28-pow ${r.n > 0 ? 'is-up' : r.n < 0 ? 'is-down' : 'is-zero'}" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">${escapeHtml(sg(r.n))}</b>`.replace(/^(.*)$/, m=> mk ? `<span class="ui32-pw">${m}${mk}</span>` : m);
}
function ui35UseSigs(d){
  const out = new Map(); if(!d || typeof eng35FusedKey !== 'function') return out;
  const add = (k0, v)=>{ if(!skillValOn(v)) return; const f = eng35FusedKey(k0), gk = typeof eng35GivesKeyOf === 'function' ? eng35GivesKeyOf(f) : null; if(f === k0 && !(gk === k0 || (v && typeof v === 'object'))) return; if(!out.has(f)) out.set(f, new Set()); out.get(f).add(k0 + ':' + JSON.stringify(v)); };
  const e = d.effects || {}; Object.keys(e).forEach(k=> add(k, e[k]));
  const ls = d.levelSkills || {}; Object.keys(ls).forEach(L=>{ const o = ls[L] || {}; Object.keys(o).forEach(k=> add(k, o[k])); });
  return out;
}
function ui30McSugg(mapId){
  try{ if(!mapId || (typeof mpIsSub === 'function' && mpIsSub(mapId))) return new Map(); const src = (typeof MAP_INTRO_SUGG !== 'undefined' && MAP_INTRO_SUGG) ? MAP_INTRO_SUGG : {};
    const out = new Map(); (src[mapId] || []).forEach(e=>{ if(e && e.skill && !out.has(e.skill) && (typeof skillDefOf !== 'function' || skillDefOf(e.skill))) out.set(e.skill, e.why || ''); }); return out; }catch(e){ return new Map(); }
}
function ui31GreyQHTML(lvl){
  const tip = lvl > 0 ? TX('ui.eng28-later') + ' (' + TX('ui.codex-skill-lvl', {n: lvl}) + ')' : SKILL_Q_TIP;
  return ` <span class="skill-q${lvl > 0 ? ' eng28-later' : ''} ui31-grey-q" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">?</span>`;
}
function eng35AliasOf(k){ const L = eng35Lib(); return L ? L.aliasOf(k) : null; }
function eng35GivesText(o){
  if(o == null || typeof o !== 'object' || Array.isArray(o)) return Array.isArray(o) ? '[' + o.join(', ') + ']' : String(o);
  const ks = Object.keys(o);
  if(ks.length && ks.every(k=> o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]))) return ks.map(k=> k + ' ' + eng35GivesText(o[k])).join(' · ');
  const parts = []; if('attack' in o || 'health' in o) parts.push('+' + (Number(o.attack) || 0) + '/+' + (Number(o.health) || 0));
  ks.filter(k=> k !== 'attack' && k !== 'health').forEach(k=>{ let lb = k; try{ const p = skillDefOf(k); if(p && p.label) lb = p.label; }catch(e){} parts.push(lb + (o[k] === true ? '' : ' ' + (typeof o[k] === 'object' ? eng35GivesText(o[k]) : o[k]))); });
  return '{' + parts.join(', ') + '}';
}
function eng35DeliveryOf(key){ try{ return typeof skillDeliveryOf === 'function' ? skillDeliveryOf(key) : 'none'; }catch(e){ return 'none'; } }
function eng35TipHide(t){ if(eng35TipEl) eng35TipEl.hidden = true; if(t && t.removeAttribute) t.removeAttribute('aria-describedby'); }
function mapskClash(top){ const own = mapTableSet(top), fit = mapskAff(top), keep = MAPSK_KEEP[top] || [], n = mapNumberOf(top); return new Set((MAPSK_CLASH[MAP_BIOME_OF[top]] || []).filter(k=> !own.has(k) && !fit.has(k) && !keep.includes(k)).concat(n != null && n <= 40 ? Object.keys(MAPSK_DNI) : [])); }
function mapskUnique(key){ const C = SKILL_CLASSES || {}, has = l=> (l || []).some(e=> (e && e.id || e) === key); return has(C.lord) ? 'lord' : has(C.signature) ? 'sig' : ''; }
function ui19McSkillsHTML(top, ids, defs, ok, mapId, otherIds){
  const LV = typeof mapui2LvOf === 'function' ? mapui2LvOf(mapId || top) : null;
  const uniq = [...new Set(ids)], rows = ui19McSkillRows(uniq, defs).map(r=> typeof mapui2AtLevel === 'function' ? mapui2AtLevel(r, defs, LV) : r).filter(r=> r.ids.length), mainKeys = new Set(rows.map(r=> r.key));
  const focus = typeof mapFocusSet === 'function' ? mapFocusSet(mapId || top) : new Set();
  const tbl0 = typeof mapTableSet === 'function' ? mapTableSet(mapId || top) : new Set();
  const uniqO = [...new Set((otherIds || []).filter(id=> !uniq.includes(id)))], rowsO = ui19McSkillRows(uniqO, defs).map(r=> typeof mapui2AtLevel === 'function' ? mapui2AtLevel(r, defs, LV) : r).filter(r=> r.ids.length && !mainKeys.has(r.key) && !focus.has(r.key) && !tbl0.has(r.key)), early = ui19McEarlierSkillKeys(top, defs, ok), kw = (typeof MAP_KEYWORDS !== 'undefined' ? MAP_KEYWORDS : {})[mapId || top];
  const mapN = (()=>{ try{ return mapNumberOf(top); }catch(e){ return null; } })();
  const recs0 = typeof ui24McRecs === 'function' ? ui24McRecs(mapId || top, defs) : [];
  const sugg = typeof ui30McSugg === 'function' && !tbl0.size ? ui30McSugg(mapId || top) : new Map()  , sp = k=> '';
  const flagOf = (arr, isMain)=> arr.map(r=>{ const mt = typeof ui28SkillMeet === 'function' ? ui28SkillMeet(r, defs, mapN, LV) : {met: true, lvl: 0};
    return Object.assign(r, {isNew: isMain && mt.met && !early.has(r.key), p: skillDefOf(r.key), grey: !mt.met, greyLvl: mt.lvl, outside: !isMain, late: !mt.met && mt.lvl > 0, lateBaby: !mt.met && mt.lvl > 0 && r.ids.every(id=> cardKindOf(defs[id]) === 'baby')}); }).filter(r=> r.p).map(r=> Object.assign(r, {isFocus: isMain && focus.has(r.key) && !r.grey})).sort((a, b)=> (ux7Rank(a) - ux7Rank(b)) || (b.ids.length - a.ids.length) || String(a.p.label).localeCompare(String(b.p.label)));
  function ux7Rank(r){ return r.outside ? 0 : r.isNew ? 0 : r.isFocus ? 1 : r.grey ? 3 : 2; }
  const flaggedMain = flagOf(rows, true), flaggedOther = flagOf(rowsO, false), flagged = flaggedMain.concat(flaggedOther);
  const tipA = (key, label, text, ctx, aria)=> typeof eng35TileAttrs === 'function' ? eng35TileAttrs(key, label, text, ctx, aria) : `title="${escapeAttr(label + ': ' + text + (ctx ? ' (' + ctx + ')' : ''))}"`;
  const pill = (cls, key, tipKey, tipArgs)=> ` <i class="ui35-pill is-${cls}" title="${escapeAttr(TX(tipKey, tipArgs))}">${escapeHtml(TX(key))}</i>`;
  const cxo = typeof ui35CodexOf === 'function' ? ui35CodexOf(mapId || top) : null, cx = k=> cxo && cxo.map.has(k) ? pill('cx', 'ui.mapui2-pill-codex', 'ui.ui35-pill-cx' + cxo.map.get(k) + '-tip') : '';
  const sugNew = k=> !early.has(k), sugCls = k=> sugNew(k) ? ' is-sug-new' : '';
  const sugPill = (tip, k)=> typeof ui28SugPillHTML === 'function' ? ui28SugPillHTML(tip, sugNew(k)) : ` <i class="ui28-sug" title="${escapeAttr(tip)}">${escapeHtml(TX('ui.ui28-suggested'))}</i>`;
  const rmTbl = tbl0, rmSp = new Set((((typeof MAP_SPECIAL_SKILL_NAMES !== 'undefined' ? MAP_SPECIAL_SKILL_NAMES : {})[mapNumberOf(mapId || top)]) || []).map(x=> x.toLowerCase()));
  const isRm = r=> !!(rmTbl.size && r.isNew && !r.outside && !rmTbl.has(r.key) && !rmSp.has(String(r.p && r.p.label || '').toLowerCase()));
  try{ mapskPrem = typeof mapskPremiere === 'function' ? mapskPremiere(defs, ok) : null; }catch(e){ mapskPrem = null; }
  flaggedMain.forEach(r=>{ if(!rmTbl.size || mapN == null || r.late || rmTbl.has(r.key) || early.has(r.key) || rmSp.has(String(r.p.label).toLowerCase()) || !(r.isNew || r.grey)) return;
    const gate = typeof SKILL_REVEAL !== 'undefined' ? Number(SKILL_REVEAL[r.key]) : NaN, plan = mapskPrem && mapskPrem.plan.get(r.key);
    r.isNew = true; r.grey = false; r.until = plan > mapN ? plan : gate > mapN ? gate : null; });
  const li = r=>{ const rm = isRm(r), why = r.grey ? (r.greyLvl > 0 ? TX('ui.ui28-grey-lvl', {n: r.greyLvl}) : TX('ui.ui28-grey-hidden')) : '';
    return `<li class="ui19-sk${r.grey ? ' is-grey' : r.isNew ? ' is-new' + (rm ? ' is-focus-remove' : '') : r.outside ? ' is-other' : ' is-carried'}${r.isFocus ? ' is-focus' : ''}${r.late ? ' is-late' : ''}" data-ui19-skill="${escapeAttr(r.key)}" ${tipA(r.key, r.p.label, ui19McSkillText(r), TX('ui.ui19-mc-count', {n: r.ids.length, total: uniq.length}) + (rm ? ' - ' + TX('ui.mc3-on', {cards: r.ids.map(id=> defs[id].name).join(', ')}) : '') + (why ? ' - ' + why : ''))}><span class="ui19-sk-ico" aria-hidden="true">${escapeHtml(SKILL_ICON[r.key] || '•')}</span><span class="ui19-sk-main"><b>${escapeHtml(r.p.label)}</b>${r.grey && typeof ui31GreyQHTML === 'function' ? ui31GreyQHTML(r.greyLvl) : ''}${r.lateBaby ? pill('baby', 'ui.ui13-tag-baby', 'ui.ux8-late-baby-tip') : rm ? ` <i class="ui35-pill is-remove" title="${escapeAttr(TX('ui.ux7-focus-remove-tip'))}">${escapeHtml(TX('ui.ux7-focus-remove'))}</i>` : r.isNew ? ` <i class="ui19-new" title="${escapeAttr(TX('ui.ui19-mc-new-tip'))}">${escapeHtml(TX('ui.ui19-mc-new'))}</i>` : ''}${rm && r.until ? `<small class="mc3-until">${escapeHtml(TX('ui.mc3-until', {n: r.until}))}</small>` : ''}</span></li>`; };
  const focusAdd = [...new Set([...focus, ...(typeof mapTableSet === 'function' ? mapTableSet(mapId || top) : [])])].filter(k=> !mainKeys.has(k) && skillDefOf(k));
  const have = new Set(rows.concat(rowsO).map(r=> r.key).concat(focusAdd)), seenRec = new Set();
  let ctr = []; try{ ctr = typeof ui34CounterRows === 'function' ? ui34CounterRows(flaggedMain, defs, have) : []; }catch(e){ ctr = []; }
  const ctrKeys = new Set(ctr.map(r=> r.key));
  const recs = recs0.filter(r=>{ if(have.has(r.key) || ctrKeys.has(r.key) || seenRec.has(r.key)) return false; seenRec.add(r.key); return true; });
  const rli = r=> `<li class="ui19-sk is-rec${sugCls(r.key)}" data-ui24-rec="${escapeAttr(r.key)}" ${tipA(r.key, r.p.label, ui19McSkillText(r), TX('ui.ui24-rec-tip', {card: r.card}) + (r.why ? ' (' + r.why + ')' : ''), r.p.label + ': ' + TX('ui.ui24-rec-for', {card: r.card}))}><span class="ui19-sk-ico" aria-hidden="true">${escapeHtml(SKILL_ICON[r.key] || '•')}</span><span class="ui19-sk-main"><b>${escapeHtml(r.p.label)}</b>${sugPill(TX('ui.ui24-rec-tip', {card: r.card}) + (r.why ? ' (' + r.why + ')' : ''), r.key)}</span></li>`;
  const kwMissing = kw && !have.has(kw) && !ctrKeys.has(kw) && skillDefOf(kw) ? `<li class="ui19-sk is-sugg${sugCls(kw)}" data-ui19-skill="${escapeAttr(kw)}" ${tipA(kw, skillDefOf(kw).label, ui19McSkillText({key: kw, fx: {[kw]: true}}), TX('ui.ui24-intro-missing'))}><span class="ui19-sk-ico" aria-hidden="true">${escapeHtml(SKILL_ICON[kw] || '•')}</span><span class="ui19-sk-main"><b>${escapeHtml(skillDefOf(kw).label)}</b>${sugPill(TX('ui.ui24-intro-missing'), kw)}</span></li>` : '';
  const suggShown = new Set([...have, ...ctrKeys, ...(kwMissing ? [kw] : []), ...recs.map(r=> r.key)]);
  const suggArr = [], suggTiles = typeof ui30SuggTilesHTML === 'function' ? ui30SuggTilesHTML(sugg, suggShown, early, suggArr) : '';
  const suggMissingN = [...sugg.keys()].filter(k=> !suggShown.has(k) && skillDefOf(k)).length, blueRoom = Math.max(0, 15 - recs.length - (kwMissing ? 1 : 0) - suggMissingN);
  let picks = []; try{ picks = typeof ui34ClaudePicks === 'function' && blueRoom ? ui34ClaudePicks(mapId || top, defs, new Set([...suggShown, ...sugg.keys(), ...(kw ? [kw] : [])]), blueRoom) : []; }catch(e){ picks = []; }
  const pickTiles = picks.map(r=> `<li class="ui19-sk is-rec is-claude-pick${sugCls(r.key)}" data-ui34-pick="${escapeAttr(r.key)}" ${tipA(r.key, r.p.label, ui19McSkillText({key: r.key, fx: {[r.key]: true}}), TX('ui.ui34-pick-tip', {card: r.card, theme: r.theme || '-'}), r.p.label + ': ' + TX('ui.ui24-rec-for', {card: r.card}))}><span class="ui19-sk-ico" aria-hidden="true">${escapeHtml(SKILL_ICON[r.key] || '•')}</span><span class="ui19-sk-main"><b>${escapeHtml(r.p.label)}</b>${sugPill(TX('ui.ui34-pick-tip', {card: r.card, theme: r.theme || '-'}), r.key)}</span></li>`);
  const cxShown = new Set([...suggShown, ...sugg.keys(), ...picks.map(r=> r.key)]);
  const cxKeys = cxo ? [...cxo.map.keys()].filter(k=> !cxShown.has(k)) : [], cxTiles = cxKeys.map(k=>{ const p = skillDefOf(k); let text = ''; try{ text = ui19McSkillText({key: k, fx: {[k]: true}}); }catch(e){}
    const ctx = TX('ui.ui35-codex-ctx'); return `<li class="ui19-sk is-rec ui35-codex-tile" data-ui35-codex="${escapeAttr(k)}" data-ui19-skill="${escapeAttr(k)}" ${typeof eng35TileAttrs === 'function' ? eng35TileAttrs(k, p.label, text, ctx) : `title="${escapeAttr(p.label + (text ? ': ' + text : ''))}"`}><span class="ui19-sk-ico" aria-hidden="true">${escapeHtml((typeof SKILL_ICON !== 'undefined' && SKILL_ICON[k]) || '•')}</span><span class="ui19-sk-main"><b>${escapeHtml(p.label)}</b>${cx(k)}</span></li>`; });
  const addTiles = focusAdd.map(k=>{ const p = skillDefOf(k); let text = ''; try{ text = ui19McSkillText({key: k, fx: {[k]: true}}); }catch(e){}
    return `<li class="ui19-sk${focus.has(k) ? ' is-focus' : ''} is-focus-add" data-ux7-focus-add="${escapeAttr(k)}" data-ui19-skill="${escapeAttr(k)}" ${tipA(k, p.label, text, TX('ui.ux7-focus-add-tip'))}><span class="ui19-sk-ico" aria-hidden="true">${escapeHtml(SKILL_ICON[k] || '•')}</span><span class="ui19-sk-main"><b>${escapeHtml(p.label)}</b> <i class="ui35-pill is-focus" title="${escapeAttr(TX('ui.ux7-focus-add-tip'))}">${escapeHtml(TX('ui.ux7-focus-add'))}</i></span></li>`; });
  const sugSet = new Set([...sugg.keys(), ...recs0.map(r=> r.key), ...(kw ? [kw] : [])]);
  const ctrTiles = ctr.map(r=> typeof ui34CounterTileHTML === 'function' ? ui34CounterTileHTML(r, defs, null, tipA, k=> sugSet.has(k) ? sugPill(TX('ui.ui30-sugg-intro-tip'), k) : '') : '')
  const newN = flaggedMain.filter(r=> r.isNew).length;
  ;
  const T = [], put = (cat, key, html, own)=>{ T.push({cat, key, html, own: own || 0}); }, sc = k=> sugNew(k) ? 1 : 6;
  const xp = (cls, label, tip)=> ` <i class="ui35-pill is-${cls}" title="${escapeAttr(tip)}">${escapeHtml(label)}</i>`;
  flaggedMain.forEach(r=> put(r.late ? 5.5 : r.isNew ? (isRm(r) ? 3 : 0) : 5, r.key, li(r), r.ids.length));
  flaggedOther.forEach(r=> put(r.late ? 5.5 : 5, r.key, li(r), r.ids.length));
  focusAdd.forEach((k, i)=> put(2, k, addTiles[i]));
  const sheetOnly = tbl0.size > 0, ideaFrom = T.length;
  ctr.forEach((r, i)=>{ if(ctrTiles[i]) put(sugSet.has(r.key) ? sc(r.key) : 6, r.key, ctrTiles[i]); });
  if(kwMissing) put(sc(kw), kw, kwMissing);
  suggArr.forEach(e=> put(sc(e.key), e.key, e.html));
  recs.forEach(r=> put(sc(r.key), r.key, rli(r)));
  picks.forEach((r, i)=> put(sc(r.key), r.key, pickTiles[i]));
  cxKeys.forEach((k, i)=> put(6, k, cxTiles[i]));
  const hasMs = typeof mapskDecorate === 'function', dec = hasMs ? mapskDecorate : h=> h, sugLord = hasMs ? mapskSuggestLord(mapN) : new Map(), dniOf = k=> hasMs && mapN != null && mapN <= 40 ? MAPSK_DNI[k] || '' : '';
  sugLord.forEach((e, k)=>{ const p = skillDefOf(k) || {label: e.name || k}; if(!T.some(t=> t.key === k)){ let text = ''; try{ text = skillDefOf(k) ? ui19McSkillText({key: k, fx: {[k]: true}}) : ''; }catch(x){}
    put(1, k, `<li class="ui19-sk is-rec" data-ui19-skill="${escapeAttr(k)}" ${tipA(k, p.label, text || e.why || '', e.why && text ? e.why : '')}><span class="ui19-sk-ico" aria-hidden="true">${escapeHtml(SKILL_ICON[k] || e.mark || '•')}</span><span class="ui19-sk-main"><b>${escapeHtml(p.label)}</b></span></li>`); } });
  if(sheetOnly) T.slice(ideaFrom).forEach(t=> { t.idea = true; });
  const clash = hasMs && typeof mapskClash === 'function' ? mapskClash(top) : new Set();
  T.forEach(t=>{ const dni = dniOf(t.key), u = hasMs ? mapskUnique(t.key) : '', sl = sugLord.has(t.key) ? xp('sug-lord', TX('ui.mapsk-sug-lord'), TX('ui.mapsk-sug-lord')) : '';
    if(dni){ t.cat = 4; t.html = dec(t.html, 'is-dni', xp('dni', TX('ui.mapsk-dni'), TX(dni))); return; }
    if((t.cat === 5 || t.cat === 5.5) && !t.idea && clash.has(t.key)){ t.cat = 4.5; t.html = dec(t.html, 'is-notsug', xp('notsug', TX('ui.em-not'), TX('ui.em-not-tip'))); return; }
    if(t.cat === 1 && !/^<li class="[^"]*is-sug-new/.test(t.html)) t.html = dec(t.html, 'is-sug-new', '');
    if(u || sl){ t.cat = 7; t.html = dec(t.html, 'is-' + (u || 'lord'), sl); } });
  const aff = hasMs ? mapskAff(top) : new Map(), lab = k=>{ try{ return String(skillDefOf(k).label); }catch(e){ return k; } };
  const lr = k=> hasMs ? mapskLordRank(k) : 0;
  T.sort((a, b)=> (a.cat - b.cat) || (a.cat === 7 ? lr(a.key) - lr(b.key) : 0) || ((aff.get(b.key) || 0) - (aff.get(a.key) || 0)) || (b.own - a.own) || lab(a.key).localeCompare(lab(b.key)));
  const legend = [['new', TX('ui.uiq2-leg-new')], ['sugnew', TX('ui.fp1-leg-sug-new')], ['add', TX('ui.mapui2-leg-add')], ['rem', TX('ui.mapui2-leg-rem')], ['sugg', TX('ui.uiq2-leg-sugg')], ['carried', TX('ui.uiq2-leg-carried')], ...(T.some(t=> t.cat === 4.5) ? [['notsug', TX('ui.em-not')]] : [])].filter(([k])=> !sheetOnly || (k !== 'sugnew' && k !== 'sugg'));
  const mainT = T.filter(t=> !t.idea), ideaT = T.filter(t=> t.idea), tileN = mainT.length;
  return `<section class="pk1-mc-sec ui19-mc-skills" id="ui19McSkills"><h3>${escapeHtml(TX('ui.ui19-mc-skills'))} <small>${flagged.length}</small> <small class="ui35-newn${newN ? ' has-new' : ''}" data-ui35-new="${newN}" title="${escapeAttr(TX('ui.ui35-new-count-tip'))}">${escapeHtml(TX('ui.ui35-new-count', {n: newN}))}</small></h3>${tileN ? `<p class="uiq2-legend">${legend.map(([k, t])=> `<span class="is-${k}">${escapeHtml(t)}</span>`).join('')}</p><ul class="ui19-sk-list">${mainT.map(t=> t.html).join('')}</ul>` : `<p class="panel-sub">${escapeHtml(TX('ui.ui19-mc-none'))}</p>`}${ideaT.length ? `<details class="ui19-ideas" id="ui19McIdeas"><summary>${escapeHtml(TX('ui.skalign1-ideas', {n: ideaT.length}))}</summary><ul class="ui19-sk-list">${ideaT.map(t=> t.html).join('')}</ul></details>` : ''}${typeof mapui2BarHTML === 'function' ? mapui2BarHTML(mapId || top) : ''}${typeof ms1SwapsHTML === 'function' ? ms1SwapsHTML(mapId || top, defs) : ''}</section>`;
}
function ui34ClaudePicks(mapId, defs, exclude, room){
  const maps = typeof ui22McMaps === 'function' ? ui22McMaps(mapId).filter(Boolean) : [], cn = (typeof CLAUDE_NEW !== 'undefined' && CLAUDE_NEW) || {}, picks = [], seen = new Set();
  const add = (id, theme)=>{ const d = defs[id]; if(id && !seen.has(id) && d && !d.token && !d.test){ seen.add(id); picks.push({id, d, theme: theme || ''}); } };
  maps.forEach(m=> ((cn.theme5 || {})[m.id] || []).forEach(e=> add(e.id, '')));
  const labels = new Set(maps.map(m=>{ if(!m.sub){ const n = mapNumberOf(m.id); return n == null ? '' : String(n); } const k = ((m.nodes || [])[0] || {}).key || ''; return k.replace(/-[^-]+$/, ''); }).filter(Boolean));
  Object.keys(cn.skillrec || {}).filter(l=> labels.has(l)).forEach(l=> cn.skillrec[l].forEach(e=> add(e.id, '')));
  maps.forEach(m=>{ const e = (cn.content17 || {})[m.id]; ((e && e.groups) || []).slice().sort((a, b)=> (b.current ? 1 : 0) - (a.current ? 1 : 0)).forEach(g=> (g.picks || []).forEach(q=> add(q.id, g.theme))); });
  const by = new Map();
  picks.forEach(pk=> ui18CardSkillKeys(pk.d).forEach(({key})=>{ if(exclude.has(key) || !ui34DefOk(key)) return; let e = by.get(key); if(!e){ e = {key, p: skillDefOf(key), n: 0, card: pk.d.name || pk.id, theme: pk.theme, at: by.size}; by.set(key, e); } e.n++; }));
  return [...by.values()].sort((a, b)=> (b.n - a.n) || (a.at - b.at)).slice(0, Math.max(0, room || 0));
}
function ui22McRewardsHTML(mapId, defs, ok){
  const roleLabel = {reward: TX('ui.ui22-role-reward'), first: TX('ui.ui22-role-first'), challenge: TX('ui.ui22-role-challenge')};
  const fights = [];
  [mpIsSub(mapId) ? mpMapById(mapId) : mpMapById(mpTopOf(mapId))].filter(Boolean).forEach(map=> (map.nodes || []).forEach(node=>{
    const own = nodeRewardCardIds(map.id, node.key).concat(rw3NodeIds(map.id, node.key)).filter(ok), pack = nodeFirstPackCardIds(map.id, node.key).filter(id=> ok(id) && !own.includes(id));
    const items = own.map(id=> ({id, role: cardRewardIsChallenge(map.id, node, id) ? 'challenge' : 'reward'})).concat(pack.map(id=> ({id, role: 'first'})));
    if(items.length) fights.push({code: skirmishCode(map.id, node.key), name: node.name || '', icon: node.icon || '', items});
  }));
  const body = fights.length ? `<div class="vis4-mc-row rv1-row ui40-row ui22-row">${fights.map(f=> f.items.map(x=> ui22McTile(x.id, defs, x.role, roleLabel[x.role], f)).join('')).join('')}</div>` : '';
  return `<section class="pk1-mc-sec rv2-panel ui22-rewards" id="ui22McRewards"><h3>${escapeHtml(TX('ui.ui22-rewards-title'))} <small>${fights.length}</small></h3>${body || `<p class="panel-sub">–</p>`}</section>`;
}
function ui47AdminOf(top){ const l = UI47_ADMIN_ADD[top]; return Array.isArray(l) ? l.filter(x=> typeof x === 'string' && x) : []; }
function rw3Fights(key){ const m = mpMapById(key); return ((m && m.nodes) || []).filter(n=> (n.kind || 'skirmish') === 'skirmish' && !n.tower && !n.virtual); }
function rw3NodeOf(id){
  const k = rw3MapOf(id); if(!k) return ''; const set = (rw3State.node || {})[id]; if(set) return set;
  const fights = rw3Fights(k), list = rw3List(k), i = list.indexOf(id); if(!fights.length) return '';
  return k + ':' + fights[Math.min(fights.length - 1, Math.floor((i + 0.5) * fights.length / Math.max(list.length, 2)))].key;
}
function rw3Publish(){
  clearTimeout(rw3Timer);
  rw3Timer = setTimeout(async ()=>{ let ok = false; try{ ok = (typeof cloudCardAdmin !== 'undefined' && cloudCardAdmin) ? await cloudWriteCardOverride('__cfg:reward3', {data: rw3Row(), deleted: false, deleted_snapshot: null}) : false; }catch(x){ ok = false; }
    ui37Status = {ok, at: Date.now()}; const s = document.getElementById('ui37Status'); if(s) s.textContent = ui37StatusText(); }, 700);
}
function rw3FreeTileHTML(r, defs){
  const d = defs[r.id], s = r.src, pill = (cls, t, tip)=> `<b class="rv2-pill ${cls}"${tip ? ` title="${escapeAttr(tip)}"` : ''}>${t}</b>`;
  const chip = !s ? pill('rw3-none', '⚠ ' + escapeHtml(TX('ui.rw3-no-free'))) : s.general ? pill('rw3-src', '🍼 ' + escapeHtml(TX('ui.rw3-general')), TX('ui.rw3-where-general')) : s.code ? pill('rw3-src', '📍 ' + escapeHtml(s.code), TX('ui.rw3-elsewhere', {code: s.code})) : pill('rw3-src', escapeHtml(s.txt), s.tip || s.txt);
  const add = s ? '' : `<button type="button" class="btn small rw3-add" data-rw3-free="${escapeAttr(r.id)}">➕ ${escapeHtml(TX('ui.rw3-add'))}</button>`;
  return `<div class="ui37-tile ui39-tile rw3-ftile${s ? '' : ' is-noFree'}" data-rw3-fid="${escapeAttr(r.id)}">${ui39PlainTileHTML(r.id, defs, '')}<span class="ui37-pills">${chip}</span>${add}${rw3IsReward(d) || rw3IsBaby(d) ? rw3CtlHTML(RW3_FREE_MAP, r.id, d, true) : ''}</div>`;
}
function rw3FreeHTML(mapId, defs){
  if(!adminModeEnabled || (mapId !== RW3_FREE_MAP && mapId !== 'mtut')) return '';
  const rows = rw3FreeRows(defs).sort((a, b)=> (a.src ? 1 : 0) - (b.src ? 1 : 0) || String(defs[a.id].name).localeCompare(defs[b.id].name)), none = rows.filter(r=> !r.src).length;
  return `<section class="pk1-mc-sec rv2-panel rw3-free" id="rw3Free"><h3>${escapeHtml(TX('ui.rw3-free-title'))} <small>${rows.length}</small>${none ? ` <small class="rw3-none-n">⚠ ${none}</small>` : ''}</h3><div class="vis4-mc-row rv1-row ui40-row">${rows.map(r=> rw3FreeTileHTML(r, defs)).join('')}</div></section>`;
}
function ui37FlagOf(top, id){ const e = ui37Ent(top); return e.yes.includes(id) ? 'yes' : e.no.includes(id) ? 'no' : ui47IsAdminAdded(top, id) ? 'yes' : ''; }
function ui37StatusText(){ return !ui37Status ? '' : ui37Status.ok ? '☁️ ' + TX('ui.ui37-saved-cloud') : '💾 ' + TX('ui.ui37-saved-local'); }
function ui29Sort(ids, defs){ return ids.slice().sort((a, b)=> roadRarityStep(defs[a].rarity) - roadRarityStep(defs[b].rarity) || String(defs[a].name).localeCompare(String(defs[b].name))); }
function ui29MainHTML(l){
  const defs = getCardDefs(), P = ui29Plan(), live = ui29ListCards(l, defs), pr = ui29Proposal(l, live), pk = pr.pk, starterBy = l.kind === 'starter' ? ui29StarterPicks() : null;
  const picks = ui29PicksOf(l.plan), added = picks.added.filter(id=> defs[id] && !live.includes(id)), sug = pr.sug.filter(s=> defs[s.id]);
  const mine = live.length - picks.cut.filter(id=> live.includes(id)).length + picks.accept.filter(id=> sug.some(s=> s.id === id)).length + added.length;
  const zone = (P.zones || []).find(z=> z.pack === l.plan);
  const info = [];
  if((l.kind === 'shop' || l.kind === 'unsold') && l.pool >= 1 && l.pool <= 10) info.push(ui29MapsLine(l.pool));
  if(zone) info.push(`<p class="panel-sub ui29-zone" data-ui29-zone="${escapeAttr(zone.id)}">${escapeHtml(TX('ui.ui29-zone', {id: zone.id, a: zone.maps[0], b: zone.maps[1], name: zone.name}))}${zone.submaps && zone.submaps.length ? ' · ' + escapeHtml(TX('ui.ui29-side-maps', {maps: zone.submaps.join(', ')})) : ''}</p>`);
  if(pk && pk.rule) info.push(`<p class="panel-sub ui29-rule">${escapeHtml(pk.rule)}</p>`);
  if(pk && pk.note) info.push(`<p class="panel-sub ui29-rule">${escapeHtml(pk.note)}</p>`);
  if(!P.packs || !Object.keys(P.packs).length) info.push(`<p class="panel-sub">${escapeHtml(TX('ui.ui29-no-plan'))}</p>`);
  const counts = TX('ui.ui29-counts', {now: live.length, mine, proposed: pk && pk.proposed != null ? pk.proposed : '–'});
  const tiles = live.map(id=> ui29TileHTML(l, id, defs, 'in', pr.out[id], starterBy)).join('');
  const sTiles = sug.map(s=> ui29TileHTML(l, s.id, defs, 'sug', s)).join('');
  const aTiles = added.map(id=> ui29TileHTML(l, id, defs, 'added', null)).join('');
  return `<div class="ui29-head"><h3 id="ui29ListTitle">${escapeHtml(l.icon + ' ' + l.name)}</h3><span class="ui29-counts" id="ui29Counts">${escapeHtml(counts)}</span></div>${info.join('')}
    <section class="pk1-mc-sec rv2-panel ui29-sec" data-ui29-sec="in"><h3>${escapeHtml(TX('ui.ui29-in-list'))} <small>${live.length}</small></h3><div class="vis4-mc-row rv1-row">${tiles || `<span class="panel-sub">${escapeHtml(TX('ui.ui29-empty'))}</span>`}</div></section>
    ${l.kind === 'faction' ? packfac1SkillsHTML(l, live, defs) : ''}
    ${sug.length ? `<section class="pk1-mc-sec rv2-panel ui29-sec ui29-sug-sec" data-ui29-sec="sug"><h3>${escapeHtml(TX('ui.ui28-suggested'))} <small>${sug.length}</small></h3><p class="panel-sub">${escapeHtml(TX('ui.ui29-suggested-sub'))}</p><div class="vis4-mc-row rv1-row">${sTiles}</div></section>` : ''}
    <section class="pk1-mc-sec rv2-panel ui29-sec" data-ui29-sec="special" data-rv-special="1"><h3>${escapeHtml(TX('ui.ui29-special-title'))} <small>${added.length}</small></h3><div class="ui28-sp-add"><button type="button" class="btn small" id="ui29Add" title="${escapeAttr(TX('ui.ui29-add-tip'))}">${escapeHtml(TX('ui.ff9-add-special'))}</button></div><div class="vis4-mc-row rv1-row">${aTiles || `<span class="panel-sub">–</span>`}</div></section>`;
}
function ui29NavHTML(cur){
  const L = ui29Lists(), btn = l=> `<button type="button" class="ui29-nav-btn${l.key === cur ? ' is-on' : ''}" data-ui29-list="${escapeAttr(l.key)}" aria-pressed="${l.key === cur}"><span aria-hidden="true">${escapeHtml(l.icon)}</span> ${escapeHtml(l.name)}</button>`;
  return `<h4>${escapeHtml(TX('ui.ui29-nav-shop'))}</h4>${L.filter(l=> l.kind === 'shop' || l.kind === 'unsold').map(btn).join('')}<h4>${escapeHtml(TX('ui.ui29-nav-other'))}</h4>${L.filter(l=> l.kind !== 'shop' && l.kind !== 'unsold').map(btn).join('')}`;
}
function ui29KeyForMap(mapId){
  try{ const n = mapUnlockNumberOf(mapId), t = packTierOfMapNumber(n); const l = ui29Lists().find(x=> x.kind === 'shop' && !x.adv && x.pool === t) || ui29Lists().find(x=> x.pool === t); return l ? l.key : ''; }catch(e){ return ''; }
}
function sbPriceS(d, cfg){ const T = sbCanon(), e = (d && d.effects) || {};
  if(!T) return {S: sbSkillCost(e, cfg), missing: []};
  sbFbSkills = (cfg && cfg.skills) || null; let r; try{ r = T.cardS(e, d || {}); }finally{ sbFbSkills = null; }
  return {S: r.S, missing: [...new Set(r.missing)]}; }
function sbLoad(){ const def = Object.assign({}, SB_V3_DEFAULTS, {skills:SB_DEFAULT_SKILLS, halfMiss:SB_HALF_MISS});
  let saved = null; try{ saved = JSON.parse(localStorage.getItem(SB_KEY)||'null'); }catch(e){}
  if(!saved){ for(const k of [SB_KEY_V5, SB_KEY_V3, SB_KEY_V2]){ try{ const old = JSON.parse(localStorage.getItem(k)||'null'); if(old){ saved = {}; if(old.skills) saved.skills = old.skills; if(old.halfMiss) saved.halfMiss = old.halfMiss; break; } }catch(e){} } }
  const out = Object.assign(def, saved && typeof saved === 'object' ? saved : {});
  if(Array.isArray(SKILL_COSTS_TABLE.halfMiss)) out.halfMiss = SKILL_COSTS_TABLE.halfMiss.slice();
  return out; }
function sbBudgetAt(d, cfg, lv){
  const g = k=> cfg[k] == null ? SB_V3_DEFAULTS[k] : cfg[k], L = Math.max(0, Number(lv)||0), c = {};
  ['base', 'perRarity', 'perWait', 'perWait2', 'perLumber', 'perLumber2', 'perRitual', 'perMap', 'levelLinDiv', 'levelDiv', 'zeroPenalty', 'scale', 'plainBonus', 'lightBonus', 'fragileUse'  ].forEach(k=> c[k] = g(k));
  let om = 0; try{ om = cardObtainMap(d); }catch(e){}
  return Math.round(BramblewoodBudget.nAt(BramblewoodBudget.baseOf(Object.assign({}, d, {obtainMap: om}), c), L, c) * BramblewoodBudget.nMultOf((d && d.effects) || {}, c) * 100) / 100;
}
function testKitPickFiller(pool){
  if(testKit.others==='dummy' || !pool.length) return TESTKIT_DUMMY_ID;
  return pool[Math.floor(Math.random()*pool.length)];
}
function testKitResetReason(m, beforeSig){
  const mine = testKitAllCards(m,1), theirs = testKitAllCards(m,2);
  const subjectAlive = mine.some(c=> c.uid===testKit.subjectUid);
  const others = mine.filter(c=> c.uid!==testKit.subjectUid).length + theirs.length;
  if(!subjectAlive) return 'Test card died';
  if(others===0) return 'All other cards died';
  if(!theirs.length) return 'Enemy side wiped out';
  testKit.stall = (testKitSig(m)===beforeSig) ? testKit.stall+1 : 0;
  if(testKit.stall>=TESTKIT_STALL_ROUNDS) return 'Stalemate';
  if(testKit.round>=TESTKIT_ROUND_CAP) return `Round cap (${TESTKIT_ROUND_CAP})`;
  return '';
}
function testKitLogDivider(text){ pushLog({type:'tkDivider', text}); }
function fxlRetype(v, to){ const T = fxlKnownTypes(); if(typeof v === 'string') return T.has(v) ? to : v; if(Array.isArray(v)) return v.map(x=> fxlRetype(x, to)); if(v && typeof v === 'object'){ const o = {}; Object.keys(v).forEach(k=> o[k] = fxlRetype(v[k], to)); return o; } return v; }
function fxlSkillEffects(sd){
  const e = {}; let from = null;
  const real = fxlRealSkillValue(sd);
  const chance = (()=>{ try{ return /%/.test(String(sd.desc(50, 1, {}))); }catch(_){ return false; } })();
  if(FXL_CHANCE_TWO.has(sd.key)) sd.apply(e, [100, 2]);
  else if(sd.key === 'explode') sd.apply(e, [1, 5]);
  else if(real){ Object.assign(e, fxlRetype(real.raw, sd.key === 'defiance' ? FXL_FOE_TYPE : FXL_MY_TYPE)); from = real.from; if(chance && sd.kind === 'number') e[sd.key] = 100; }
  else {
    const opts = (()=>{ try{ const o = typeof sd.selectOptions === 'function' ? sd.selectOptions() : sd.selectOptions; return Array.isArray(o) ? o : []; }catch(_){ return []; } })();
    const v = sd.kind === 'boolean' ? true : sd.kind === 'number' ? (chance ? 100 : (FXL_NUMBER_DEFAULTS[sd.key] || 3)) : sd.kind === 'twoNumber' ? [2, 2] : sd.kind === 'select' ? ((opts[0] && opts[0].value) || true)
      : sd.kind === 'grant' ? (sd.key === 'diurnalGrant' ? 'evasive, thorns 1' : sd.key === 'nocturnalGrant' ? 'evasive, regen 2' : 'regen 2, thorns 2') : sd.kind === 'grant2' ? ['+2/+2, evasive', 'armor 2']   : sd.kind === 'transform' ? ['', 'night', 'regen 2, thorns 2'] : sd.kind === 'ritual' ? [1, 1, 1]
      : sd.kind === 'selectNumber' ? [(opts[0] && opts[0].value) || 'damage', 3] : sd.kind === 'text' ? (()=>{ const pd = PASSIVE_DEFS.find(p=> p.key === sd.key); return pd && pd.placeholder ? String(pd.placeholder).split('·')[0].trim() : undefined; })() : sd.kind === 'types' ? [sd.key === 'defiance' ? FXL_FOE_TYPE : FXL_MY_TYPE] : sd.kind === 'cardCount' ? {defId: FXL_IDS.ally2, count: 1} : undefined;
    if(v === undefined) return {e, from, unsupported:`No card uses it yet and its value (${sd.kind}) can't be guessed.`};
    try{ sd.apply(e, v, 2); }catch(err){ return {e, from, unsupported:'Its value could not be applied.'}; }
  }
  if(!Object.keys(e).length) return {e, from, unsupported:'It writes nothing onto a card.'};
  return {e, from};
}
function fxlSig(events){ return events.map(ev=> Object.keys(ev).filter(k=> !/uid|slot/i.test(k) && ev[k] != null && typeof ev[k] !== 'object').sort().map(k=> k + '=' + ev[k]).join(',')).join('|'); }
function fxlPrepare(entry){
  const sc = fxlScenario(entry);
  if(!sc.unsupported && sc.steps && sc.steps[0] && sc.steps[0].spawn === 'subject' && !sc.withhold) sc.withhold = 'subject';
  if(!sc.unsupported && !(entry.field && (!sc.rules || !Object.keys(sc.rules).length || entry.field.visual))){
    const seeds = [4242, 777, 1234]; let same = true;
    for(const s of seeds){ const w = fxlProbe(sc, false, null, s), wo = entry.field ? fxlProbe(Object.assign({}, sc, {rules:null}), false, null, s) : fxlProbe(sc, true, null, s); if(w.error){ sc.unsupported = 'The engine threw: ' + w.error.message; break; } if(w.both !== wo.both){ same = false; break; } }
    if(!sc.unsupported && same) sc.quiet = true;
  }
  return sc;
}
function fxlRequest(fn){ if(!fxLib) return; if(fxLib.busy){ fxLib.pending = fn; fxlRenderControls(); return; } fn(); }
async function fxlRunStep(m, step){
  const E = m.engine, P = m.players, so = m.sideOf, roles = fxLib.roles, sc = fxLib.sc;
  if(step === 'round'){ await resolveRound(); return; }
  if(step.spawn){
    const u = [...sc.mine.map(x=> [1, x]), ...sc.foes.map(x=> [2, x])].find(([, x])=> x.role === step.spawn); if(!u) return;
    const events = [];
    const c = fxlPlace(E, P, so, u[0], step.spawn, u[1].slot, m.stats, events); if(!c) return;
    roles[step.spawn] = c.uid; c.wait = sc.wait[step.spawn] != null ? sc.wait[step.spawn] : 0;
    SoundKit.play();
    renderBoard(); renderHUD();
    await sleep(Math.round(500 / (m.speedMult||1)));
    for(const ev of events){ pushLog(ev); try{ renderVfxForEvent(ev); }catch(e){} await sleep(delayForEvent(ev, null)); }
    renderBoard(); renderHand(); renderHUD();
    await sleep(Math.round(400 / (m.speedMult||1)));
    return;
  }
  await resolveRound({manual:true, run: events=>{
    if(step.kill) E.debugDamage(P, so, roles[step.kill], 99999, m.stats, events);
    else if(step.dmg) E.debugDamage(P, so, roles[step.dmg], step.n || 5, m.stats, events);
    else if(step.heal) E.debugHeal(P, so, roles[step.heal], step.n || 3, m.stats, events);
    else if(step.attack) E.debugAttack(P, so, roles[step.attack], m.stats, events);
    else if(step.fire) E.debugFireTrigger(P, so, roles.subject, step.fire, m.stats, events);
    return false;
  }});
}
function adminu1Level(r){ if(r.tutorial_done === false) return 0; if(r.xp == null || isNaN(Number(r.xp))) return null; try{ return levelFromXp(Number(r.xp)).level; }catch(e){ return null; } }
function adminu1Map(r){
  const ids = Array.isArray(r.maps_cleared) ? r.maps_cleared : []; let best = -1, map = null;
  (typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : []).forEach((m, i)=>{ if(ids.includes(m.id) && i > best){ best = i; map = m; } });
  return {idx: best, label: map ? (map.icon || '') + ' ' + map.name : ''};
}
function ui17StartOverview(ov){
  const box = ov && ov.querySelector('.ui17-ov'); if(!box) return null;
  let busy = false, timer = null;
  const paint = d=>{ box.innerHTML = ui17OverviewHTML(d); const b = box.querySelector('[data-ov-refresh]'); if(b) b.onclick = load; };
  const load = async ()=>{ if(busy || !box.isConnected) return; busy = true;
    try{ paint(await ui17LoadOverview(typeof sbClient !== 'undefined' && sbClient && isSignedIn() ? sbClient : null)); }catch(e){ console.error('[Bramblewood] admin overview', e); }
    busy = false; };
  paint({net: ui17Net()});
  timer = setInterval(()=>{ if(!box.isConnected){ clearInterval(timer); return; } if(!document.hidden) load(); }, UI17_OV_REFRESH_MS);
  load();
  return {load, stop: ()=> clearInterval(timer)};
}
function onlineRaidBossCardHTML(boss){
  const deckLine = boss.stats && boss.stats.deck ? Object.keys(boss.stats.deck).length + ' card types' : '';
  const locked = !isSignedIn();
  const maxHp = (boss.stats&&boss.stats.hqHp) || 200;
  const curHp = boss.current_hp!=null ? boss.current_hp : maxHp;
  const hpPct = Math.max(0, Math.min(100, Math.round((curHp/maxHp)*100)));
  return `<div class="conquest-node kind-raidboss online-raid-node" data-bossid="${escapeHtml(boss.id)}">
    <div class="cn-ico">${raidBossIconHTML(boss, '🐲')}</div>
    <div class="cn-kind">Strength ${boss.strength}</div>
    <div class="cn-name">${escapeHtml(boss.name)}</div>
    <div class="cn-hp">🏰 ${curHp}/${maxHp} HP</div>
    <div class="raid-boss-hp-bar" title="${curHp}/${maxHp} HP remaining"><div class="raid-boss-hp-bar-fill" style="width:${hpPct}%"></div></div>
    <div class="rp-blurb">${escapeHtml(boss.blurb||'')}</div>
    <button class="btn small primary cn-fight" data-bossid="${escapeHtml(boss.id)}">${locked?'🔒 Sign in to fight':`⚔️ Fight (${escapeHtml(rankLabel('collection'))})`}</button>
  </div>`;
}
function ownedCopiesOf(id){
  const d = getCardDefs()[id]; if(!d) return 0; if(id === HERO_ID) return 1;
  const n = (myCardCopies[id]||[]).length; return Math.max(n, ((myUnlockedCardIds && myUnlockedCardIds.has(id)) || id === 'wandering-traveller') ? 1 : 0);
}
function deckCopyLimit(id, defs){
  defs = defs || getCardDefs(); const d = defs[id]; if(!d) return 0;
  return Math.max(0, Math.min(maxCopiesForRarity(((defs[editionRootId(d)] || d).rarity)), maxCopiesForRarity(d.rarity), ownedCopiesOf(id)));
}
function shinyCopiesOwned(id){ return (myCardCopies[id]||[]).filter(c=> c && c.shiny).length; }
function lookLabel(id, key){ if(key === 'shiny') return '✦ Shiny'; const sk = key.slice(5), k = window.UnitFX && UnitFX.SKINS[sk]; return '🎨 ' + ((k && k.name) || 'Alt art'); }
function lookStock(id){
  const total = ownedCopiesOf(id), shiny = Math.min(shinyCopiesOwned(id), total === Infinity ? 99 : total), skins = {};
  skinsOwnedFor(id).forEach(k=> skins[k.id] = 1);
  return {total, shiny, skins, plain: total === Infinity ? Infinity : Math.max(0, total - shiny)};
}
function lookTileClass(id, key){ if(key === 'shiny') return 'is-shiny'; if(key && key.startsWith('skin:')){ const k = window.UnitFX && UnitFX.SKINS[key.slice(5)]; return 'has-skin ' + ((k && k.tileClass) || ''); } return ''; }
function stackHTML(tile, depth, badge, extra, limitChip){
  const d = Math.max(1, Math.min(3, depth));
  return `<div class="pool-stack depth-${d} ${extra||''}">${tile}${badge ? `<b class="ps-count">${badge}</b>` : ''}${limitChip || ''}</div>`;
}
function deckLimitChipHTML(id, used){
  const d = getCardDefs()[id]; if(!d || id === HERO_ID) return '';
  const cap = maxCopiesForRarity(d.rarity), tip = TX('ui.pg-limit-tip', {n: used | 0, cap, rarity: _t(rarityDef(d.rarity || 'common').label), owned: ownedCopiesOf(id)});
  return `<span class="pg-limit ${(used|0) >= cap ? 'is-max' : ''}" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">${used|0}/${cap}</span>`;
}
function neFanRefresh(){
  if(!neFanState || !neFanState.el || !neFanState.el.isConnected){ neFanState = null; return; }
  const host = document.querySelector(`#myDeckPool [data-ne-fan="${cssEsc(neFanState.id)}"]`); if(!host){ neFanClose(); return; }
  neFanState.host = host; neFanState.el.innerHTML = neFanHTML(neFanState.id); try{ decorateHolo(neFanState.el); }catch(e){} neFanPlace(neFanState.el, host);
}
function neWirePoolFan(pool){
  if(!pool) return;
  pool.querySelectorAll('[data-ne-fan]').forEach(host=>{ const id = host.dataset.neFan; let lp = null, sx = 0, sy = 0;
    host.addEventListener('pointerenter', e=>{ if(e.pointerType !== 'mouse') return; if(neFanState && neFanState.id === id){ clearTimeout(neFanState.t); return; }
      clearTimeout(host._neT); host._neT = setTimeout(()=> neFanOpen(id, host), 260); });
    host.addEventListener('pointerleave', e=>{ if(e.pointerType !== 'mouse') return; clearTimeout(host._neT); if(neFanState && neFanState.id === id) neFanLater(); });
    host.addEventListener('pointerdown', e=>{ if(e.pointerType === 'mouse') return; sx = e.clientX; sy = e.clientY; clearTimeout(lp);
      lp = setTimeout(()=>{ lp = null; host._neLP = Date.now(); neFanOpen(id, host); try{ navigator.vibrate && navigator.vibrate(12); }catch(_){} }, 450); });
    host.addEventListener('pointermove', e=>{ if(lp && Math.hypot(e.clientX - sx, e.clientY - sy) > 10){ clearTimeout(lp); lp = null; } });
    ['pointerup', 'pointercancel'].forEach(k=> host.addEventListener(k, ()=>{ clearTimeout(lp); lp = null; }));
    host.addEventListener('click', e=>{ if(Date.now() - (host._neLP || 0) < 700){ e.stopPropagation(); e.preventDefault(); } }, true);
    host.addEventListener('contextmenu', e=>{ if(Date.now() - (host._neLP || 0) < 1500){ e.stopPropagation(); e.preventDefault(); } }, true); });
}
function ui35PoolTileHTML(id, defs){
  const d = defs[id], owned = ownedCopiesOf(id), used = neDeckUsed(id), left = owned === Infinity ? Infinity : Math.max(0, owned - used), full = neDeckFull(id, defs);
  const tip = d.name + (owned === Infinity ? '' : ' \u00b7 ' + TX('ui.ui35-pool-left', {left, owned})) + ' \u00b7 ' + TX('ui.ui35-pool-how');
  return `<button type="button" class="ui35-pool-tile${full ? ' is-spent ne-full' : ''}${(myDeckCounts[id] | 0) > 0 ? ' has-in' : ''}" draggable="true" data-defid="${escapeAttr(id)}" title="${escapeAttr(tip)}" aria-label="${escapeAttr(d.name + (owned === Infinity ? '' : ', ' + TX('ui.ui35-pool-left', {left, owned})))}">${cardChipHTML(d, {noDefid: true})}<b class="ui35-n">\u00d7${left === Infinity ? '\u221e' : left}</b></button>`;
}
function startMatch(mode, opts){
  opts = opts || {};
  if(expeditionGuardStart(()=> startMatch(mode, opts))) return;
  const standard = opts.standard != null ? !!opts.standard : (standardFormatOn() && (mode==='ai' || mode==='pc' || mode==='gauntlet'));
  if(standard){
    const sd = loadStandardDeck();
    if(deckTotal(sd)!==DECK_SIZE){ showToast(TX('toast.your-standard-deck-has-cards-it', {v1: deckTotal(sd), DECK_SIZE}), 'warn'); openStandardDeckBuilder(); return; }
    standardMatchActive = true; _stdDefsCache = null;
    return startMatchInner(mode, opts, sd);
  }
  standardMatchActive = false;
  return startMatchInner(mode, opts, null);
}
function startMatchInner(mode, opts, standardDeck){
  const myDeckCounts = standardDeck || window.__bwMainDeck();
  if(deckTotal(myDeckCounts)!==DECK_SIZE){
    showToast(TX('toast.your-main-deck-has-cards-it-3', {v1: deckTotal(myDeckCounts), DECK_SIZE}), 'warn');
    return;
  }
  if(!deckRankOkOrWarn(myDeckCounts, deckLeaderIds())) return;
  const arenaRuleset = todaysArenaRuleset();
  const arenaMode = opts.caged ? 'open' : (arenaRuleset.battleMode || 'open');
  const myFightDeck = standardDeck ? myDeckCounts : ownedDeckForMatch(myDeckCounts);
  let asyncGhost = null, asyncStage = null;
  if(mode==='pvp'){
    if(!Ghosts) return;
    if(!usePvpTicket()){ if(standardDeck){ standardMatchActive = false; _stdDefsCache = null; } showToast(TX('toast.no-pvp-tickets-left-one-comes', {PVP_TICKETS_PER_DAY}), 'warn'); return; }
    asyncStage = pvpStageForRating(rankPoolRating());
    try{ fxHook('pvpTicketUsed'); }catch(e){}
    try{ dialogueDock(); const dk = document.getElementById('dialogueDock'); if(dk && dk._setCollapsed) dk._setCollapsed(true); }catch(e){}
    setDialogueFlag('rel2_pvp_seen', true);
    asyncGhost = pickPvpStranger(currentMatchSeed, standardDeck || null).opponent;
    if(asyncGhost && !standardDeck) asyncGhost = pvpLevelStranger(asyncGhost, mainDeckLevel(myDeckCounts, matchLeaderId()));
    recordMyPvpDeck(standardDeck || null);
  }
  if(mode==='async' && Ghosts){
    const run = loadAsyncRun() || Ghosts.newAsyncRun(Date.now());
    asyncStage = run.wins;
    asyncGhost = Ghosts.pickOpponent(asyncStagePool(asyncStage), currentMatchSeed, run.faced);
    if(asyncGhost){ run.faced = (run.faced||[]).concat([asyncGhost.owner]); saveAsyncRun(run); }
  }
  const engine = makeSimEngine(getCardDefs(), nextMatchRng(), {recordEvents:true, rules: arenaRuleset.rules, battleMode: arenaMode});
  const sideOf = id=> id===1?'A':'B';
  const myCharacter = myCastleDef();
  const DEFAULT_DECK = {'otter-centurion':3,'bee-knight':5,'bee-drone':3,'dolphin-knight':3,'caustic-scorpion':3,'ent':1,'yeti':1,'scraper-of-skies':1}  ;
  const players = {
    1: engine.newPlayer(1, myFightDeck, myCharacter),
    2: null,
  };
  players[2] = engine.newPlayer(2, (mode==='ai'||mode==='gauntlet') ? randomAiDeck() : (asyncGhost ? asyncGhost.deck : DEFAULT_DECK), brambleChar(CHARACTER_DEFS['castle']));
  if(asyncGhost && Array.isArray(asyncGhost.leaders) && asyncGhost.leaders.length && canLeadDef(getCardDefs()[asyncGhost.leaders[0]])) dealPlayerLeader(players[2], asyncGhost.leaders[0], getCardDefs());
  const deckTotals = {1: players[1].deck.length, 2: players[2].deck.length};
  const stats = {};
  engine.draw(players[1], 3, 'A', stats, []);
  engine.draw(players[2], 3, 'B', stats, []);
  if(arenaRuleset.secondDraw || (arenaRuleset.rules && arenaRuleset.rules.actions > 1)){ const second = mode==='pvp' ? 1 : 2; engine.applySecondPlayerBonus(players[second], second===1 ? 'A' : 'B', stats, []); }
  let caged = null;
  if(opts.caged){
    const myLeader = matchLeaderId() || 'wandering-traveller';
    const enemyCounts = Object.fromEntries(players[2].deck.concat(players[2].hand.map(h=> h.defId)).reduce((mm, id)=> mm.set(id, (mm.get(id)||0)+1), new Map()));
    const A = mainDeckLevel(myDeckCounts, myLeader), B = deckLevelFrom(enemyCounts, id=> cardBaseLevel(CARD_DEFS_BASELINE[id] || getCardDefs()[id]), []);
    const level = Math.max(0, Math.min(10, Math.round((A + B) / 100))), hp = engine.cageHpForLevel(level);
    engine.placeCage(players, id=> id===1?'A':'B', 2, 1, 4, myLeader, hp, []);
    if(mode==='pc') engine.placeCage(players, id=> id===1?'A':'B', 1, 2, -4, 'wandering-traveller', hp, []);
    caged = {level, hp, A, B};
  }
  storyBeforeFight();
  matchState = {engine, players, sideOf, stats, over:false, winner:0, selectedUid:null, log:[], round:1, resolving:false, arenaRuleset, caged, battleMode: arenaMode,
    mode: mode==='pc' ? 'pc' : (mode==='async' ? 'async' : (mode==='pvp' ? 'pvp' : (mode==='gauntlet' ? 'gauntlet' : 'ai'))), active:1, turnDone:{1:false,2:false}, awaitingPass:false, deckTotals, speedMult:1,
    standard: !!standardDeck, leaderDefId: standardDeck ? null : matchLeaderId(), leaderUid: null, asyncGhost, asyncStage, pvpGhost: mode==='pvp' ? asyncGhost : null, pvpStage: mode==='pvp' ? asyncStage : null};
  if(mode==='pvp') rankOpen('collection', matchUidOf(matchState), asyncGhost && asyncGhost.source === 'player' ? asyncGhost.owner : null);
  lastBoardSig = {1:null, 2:null};
  knownBoardUids = new Set();
  if(mode==='async' || mode==='pc' || mode==='ai' || mode==='gauntlet' || mode==='pvp'){
    const r = seededRng(currentMatchSeed ^ 0x5eed);
    const me = {name: (myProfile && myProfile.name) || 'You', deck: (getActiveDeck()||{}).name || 'My Deck', avatar: loadAvatar()};
    if(standardDeck) try{ me.level = deckLevelFrom(standardDeck, id=> cardBaseLevel(CARD_DEFS_BASELINE[id] || getCardDefs()[id]), []); me.deck = 'Standard deck'; }catch(e){}
    const oppDeckCounts = Object.fromEntries(matchState.players[2].deck.concat(matchState.players[2].hand).map(c=> typeof c==='string' ? c : c.defId).reduce((mm,id)=> mm.set(id,(mm.get(id)||0)+1), new Map()));
    const opp = mode==='pc'
      ? {name:'Player 2', deck: deckNameFromCounts(DEFAULT_DECK, r), avatar: randomOpponentAvatar(r)}
      : asyncGhost ? {name: asyncGhost.name, deck: deckNameFromCounts(asyncGhost.deck, r) + (mode==='pvp' && asyncGhost.rating ? ` · ${rankPtsLabel(rankFromRating(asyncGhost.rating))} · Lv ${asyncGhost.deckLevel||'?'}` : ''), avatar: asyncGhost.avatar || randomOpponentAvatar(r)}
      : {name: (mode==='ai'||mode==='gauntlet') ? 'Computer' : VS_OPPONENT_NAMES[Math.floor(r()*VS_OPPONENT_NAMES.length)], deck: deckNameFromCounts((mode==='ai'||mode==='gauntlet') ? oppDeckCounts : DEFAULT_DECK, r), avatar: randomOpponentAvatar(r)};
    if(mode==='pc') me.name = (myProfile && myProfile.name) ? myProfile.name+' (P1)' : 'Player 1';
    matchState.opponentName = opp.name;
    showVsScreen(me, opp).then(()=>{ if(matchState && matchState.mode==='pvp') aiActNow(); renderPlay(); const mm = matchState; if(mm && mm.aiArrivalEvents) waitForBoardEntrances(1400).then(()=> replayAiArrivalEvents(mm)); });
    return;
  }
  renderPlay();
}
async function afterPlayerAction(actingPid, opts){
  const m = matchState; if(!m) return;
  if(m._alliesOpening) try{ raidAlliesTurn(m, null, true); }catch(e){}
  if(m._committing && performance.now() - (m._committingAt||0) < 20000) return;
  const tok = {}; m._committing = tok; m._committingAt = performance.now();
  try{ await afterPlayerActionCore(m, actingPid, opts); }
  catch(e){ try{ console.error('[fight] afterPlayerAction failed', e); }catch(_){} }
  finally{ if(m._committing === tok) m._committing = null; }
}
function u3TurnFlash(m){
  if(!m || m.over || !m.raidRoundCap || matchState !== m) return;
  const off = m.coopRoundOffset | 0  , cap = (m.raidRoundCap|0) - off, n = Math.max(1, Math.min(cap, (m.round || 1) - off)); if(m._u3TurnSeen === n) return;
  const from = m._u3TurnSeen; m._u3TurnSeen = n;
  const pill = document.querySelector('.battlefield .bf-hp[data-hpribbon="B"] .bf-turn-pill.raid-clock'); if(!pill || !pill.getClientRects().length) return;
  const r = pill.getBoundingClientRect();
  document.querySelectorAll('.u3-turn-flash').forEach(e=> e.remove());
  const left = cap - n + 1, warn = left > 3 ? '' : left <= 1 ? TX('ui.u3-last-turn') : TX('ui.u3-turns-left', {n: left});
  const roll = from != null && from !== n && !reducedMotion();
  const el = document.createElement('div'); el.className = 'u3-turn-flash' + (left <= 1 ? ' is-last' : ''); el.setAttribute('role', 'status');
  el.innerHTML = `<span class="u3tf-pill"><span class="u3tf-roll">${roll ? `<span class="u3tf-old">${escapeHtml(TX('ui.u3-turn', {n: from}))}</span>` : ''}<span class="u3tf-new">${escapeHtml(TX('ui.u3-turn', {n}))}</span></span></span>${warn ? `<span class="u3tf-warn">${escapeHtml(warn)}</span>` : ''}`;
  el.style.left = (r.left + r.width/2).toFixed(1) + 'px'; el.style.top = (r.top + r.height/2 - 11).toFixed(1) + 'px';
  document.body.appendChild(el);
  const total = 260 + 420 + U3_TURN_HOLD_MS + 380;
  if(!el.animate){ el.style.opacity = '1'; setTimeout(()=> el.remove(), total); return; }
  const fade = el.animate([{opacity:0}, {opacity:1, offset:260/total}, {opacity:1, offset:(total - 380)/total}, {opacity:0}], {duration:total, easing:'linear', fill:'forwards'});
  fade.onfinish = ()=> el.remove();
  if(roll){ const o = el.querySelector('.u3tf-old'), nw = el.querySelector('.u3tf-new'), pl = el.querySelector('.u3tf-pill');
    o.animate([{transform:'translateY(0)', opacity:1}, {transform:'translateY(0)', opacity:1, offset:.45}, {transform:'translateY(-110%)', opacity:0}], {duration:620, easing:'ease-in', fill:'forwards'});
    nw.animate([{transform:'translateY(110%)', opacity:0}, {transform:'translateY(110%)', opacity:0, offset:.45}, {transform:'translateY(0)', opacity:1}], {duration:620, easing:'cubic-bezier(.2,1.4,.4,1)', fill:'forwards'});
    pl.animate([{transform:'scale(1)'}, {transform:'scale(1)', offset:.55}, {transform:'scale(1.16)', offset:.75}, {transform:'scale(1)'}], {duration:820, easing:'ease-out'}); }
}
function finalTurnPillHTML(m){ const n = Math.max(1, m.round || 1); return `<span class="bf-turn-pill" title="The fight ended on turn ${n}">Turn ${n}</span>`; }
function pl2RibbonFill(rib, f, side, pct, prevPct){
  const m = matchState; m._ribPct = m._ribPct || {};
  const was = f.dataset.pl2pct != null ? Number(f.dataset.pl2pct) : (m._ribPct[side] != null ? m._ribPct[side] : (prevPct != null ? prevPct : (isFinite(parseFloat(f.style.width)) ? parseFloat(f.style.width) : pct)));
  m._ribPct[side] = pct; f.dataset.pl2pct = pct.toFixed(2);
  const track = f.parentElement;
  if(reducedMotion() || Math.abs(was - pct) < .05 || !f.animate){ f.style.width = pct.toFixed(1) + '%'; return; }
  f.style.transition = 'none'; f.style.width = pct.toFixed(1) + '%';
  try{ f.getAnimations().forEach(a=> a.cancel()); }catch(e){}
  const easeMs = ribEaseMs((was - pct) / 100 * ((m.players[side === 'A' ? 1 : 2].hq || {}).maxHp || 0));
  f.animate([{width: was.toFixed(2) + '%'}, {width: pct.toFixed(2) + '%'}], {duration: easeMs, easing: 'cubic-bezier(.22,.8,.3,1)'});
  if(pct < was && track){
    let chip = track.querySelector(':scope > .pl2-hp-chip');
    if(!chip){ chip = document.createElement('span'); chip.className = 'pl2-hp-chip'; chip.setAttribute('aria-hidden', 'true'); track.insertBefore(chip, track.firstChild); }
    const from = chip.getAnimations().length ? Math.max(was, parseFloat(getComputedStyle(chip).width) / Math.max(1, track.clientWidth) * 100) : was;
    chip.getAnimations().forEach(a=> a.cancel());
    chip.animate([{width: from.toFixed(2) + '%', opacity: 1}, {width: from.toFixed(2) + '%', opacity: 1, offset: .22}, {width: pct.toFixed(2) + '%', opacity: .85}], {duration: Math.max(640, easeMs + 220), easing: 'cubic-bezier(.45,0,.3,1)', fill: 'forwards'});
  }
}
function boardOrderOf(m, pid){
  const pl = m.players[pid];
  if(isSlotMatch(m)) return allCardsOnBoard(pl).slice().sort((a,b)=> (a.slot||0)-(b.slot||0)).map(c=> ({uid:c.uid, p:c.slot||0}));
  const list = [...pl.row.left].reverse().concat(pl.row.center, pl.row.right).filter(c=> c.hp>0);
  return list.map((c,k)=> ({uid:c.uid, p:(k+1) - list.length/2}));
}
function facingOf(m, uid){
  for(const pid of [1,2]){
    const mine = boardOrderOf(m, pid), me = mine.find(x=> String(x.uid)===String(uid)); if(!me) continue;
    const foes = boardOrderOf(m, pid===1?2:1).filter(x=> Math.abs(x.p - me.p) < 0.75);
    return {pid, foes: foes.map(x=> x.uid)};
  }
  return null;
}
function allCardsOnBoard(pl){ return [...pl.row.left, ...pl.row.center, ...pl.row.right]; }
function stampedeExpected(atk, hp, armor){ return Math.max(0, (Number(atk)||0) - Math.max(0, Number(armor)||0) - Math.max(0, Number(hp)||0)); }
function facingCardBusy(c){
  const t = c.querySelector('.card-tile');
  return c.matches('.landing-impact, .bee-landing, .is-entering, .entering, .ghost-preview') || c.style.position==='absolute'
    || !!(window.gsap && (gsap.isTweening(c) || (t && gsap.isTweening(t))));
}
function speedLockedHints(){
  if(adminModeEnabled) return [];
  const have = speedSteps();
  return SPEED_GATES.filter(g=> !have.includes(g.speed) && (typeof mapIsCharted !== 'function' || mapIsCharted(g.map)))
    .map(g=> TX('ui.speed-locked', {speed: g.speed, n: g.map}));
}
function mb2FitRaidCards(m, battlefield, inner){
  const app = document.getElementById('appWrap');
  if(!app || !battlefield || !inner || !m || !m.raidFull) return null;
  const phone = mb2IsPhone(), k = phone ? 'phone' : 'pc', win = mb2SpanWindow(m);
  const gap = phone ? 4 : 8, padX = 4;
  const rowsA = MB2_RAID.frontRows + MB2_RAID.reserveRows*MB2_RAID.reserveScale;
  inner.style.transform = '';
  app.classList.remove('battlefield-zoomed');
  let bh = parseFloat(app.style.getPropertyValue('--mb2-bh')) || (phone ? 80 : 90);
  let ch = parseFloat(app.style.getPropertyValue('--mb2-ch')) || (phone ? 81 : 110);
  let rgap = 0, all = false;
  const th = ()=> Math.max(MB2_RAID.topMinH[k], Math.round(ch*MB2_RAID.topScale));
  const write = ()=>{
    app.style.setProperty('--mb2-bh', bh.toFixed(2) + 'px'); app.style.setProperty('--mb2-gap', gap + 'px');
    app.style.setProperty('--mb2-rgap', rgap.toFixed(2) + 'px');
    app.style.setProperty('--mb2-ch', ch.toFixed(2) + 'px'); app.style.setProperty('--mb2-th', th() + 'px');
  };
  for(let pass = 0; pass < 5; pass++){
    write();
    const cs = getComputedStyle(battlefield);
    const availH = battlefield.clientHeight - (parseFloat(cs.paddingTop)||0) - (parseFloat(cs.paddingBottom)||0);
    const availW = inner.clientWidth;
    const fixedH = Math.max(0, inner.offsetHeight - rowsA*bh - 12*rgap);
    const cols = mb2ColumnsFor(m, win, n=> ((availW - padX - (n - 1)*gap) / n) / 0.8);
    const hFromH = (availH - fixedH) / rowsA;
    let nbh = Math.max(MB2_RAID.minH[k], Math.min(MB2_RAID.maxH[k], cols.wV, hFromH));
    nbh = Math.floor(nbh*2)/2;
    all = cols.wN >= nbh - 0.5;
    const spare = Math.max(0, availH - fixedH - rowsA*nbh);
    const nrgap = Math.min(spare/12, nbh*0.22);
    const last = pass >= 4;
    const nch = last ? ch : Math.max(MB2_RAID.handMinH[k], nbh);
    const done = Math.abs(nbh - bh) < 0.6 && Math.abs(nch - ch) < 0.6 && Math.abs(nrgap - rgap) < 0.6;
    bh = nbh; rgap = nrgap; ch = last ? ch : pass < 3 ? (ch + nch)/2 : nch;
    if(done || last) break;
  }
  write();
  const N = 2*Math.max(1, m._slotRange|0) + 1;
  return {win, cols: all ? N : win.hi - win.lo + 1, mid: all ? 0 : (win.lo + win.hi)/2, pitch: bh*0.8 + gap};
}
function rzSaved(){ try{ const k = parseFloat(localStorage.getItem(RZ_SAVE_KEY)); return k >= 0 && k < 0.97 ? k : null; }catch(e){ return null; } }
function rzBackRow(m){ const rs = m && m.coop && m.players && m.players[2].reserve; if(!rs || !rs.length) return 0; const rw = rs[rs.length - 1]; return Object.keys(rw).some(k=> rw[k] && rw[k].hp > 0) ? rs.length : 0; }
function rzWrite(m){
  const inner = document.getElementById('battlefieldInner'), bf = document.getElementById('battlefieldEl'), s = m && m._rz; if(!inner || !bf || !s) return;
  if(Math.abs(s.z - 1) > 0.001){ inner.style.scale = String(s.z.toFixed(4)); inner.style.translate = `${s.tx.toFixed(1)}px ${s.ty.toFixed(1)}px`; } else { inner.style.scale = ''; inner.style.translate = ''; }
  bf.classList.toggle('rz-zoomed', s.z > 1.001);
  const b = bf.querySelector(':scope > .rz-btn'); if(b){ const lo = s.lo || 1, inn = s.z > lo + (s.max - lo) / 2; b.classList.toggle('is-in', inn); b.setAttribute('aria-pressed', inn ? 'true' : 'false'); const t = TX(inn ? 'ui.raid2-zoom-out' : 'ui.raid2-zoom-in'); b.title = t; b.setAttribute('aria-label', t); }
}
function rzWire(bf){
  if(bf.dataset.rzWired) return; bf.dataset.rzWired = '1';
  { const m0 = matchState; if(m0 && m0._rz) m0._rz.gesture = false; }
  const pts = new Map(); let pan = null, pinch = null, moved = false;
  const gz = ()=>{ const m = matchState; return rzActive(m) && m._rz ? {m, s: m._rz, g: rzGeom(m)} : null; };
  const apply = (c, z, focal)=>{
    const {m, s, g} = c; if(!g) return; const O = g.O, nz = Math.max(g.lo, Math.min(g.zmax, z));
    const tx = (focal.x - O.x) - nz * (focal.x - O.x - s.tx) / s.z, ty = (focal.y - O.y) - nz * (focal.y - O.y - s.ty) / s.z;
    const r = rzClamp(g, nz, tx, ty); s.z = r.z; s.tx = r.tx; s.ty = r.ty; s.touched = true; rzWrite(m);
    clearTimeout(rzRemember._t); rzRemember._t = setTimeout(()=> rzRemember(s), 300); };
  bf.addEventListener('wheel', ev=>{
    if(!(ev.ctrlKey || ev.metaKey)) return; const c = gz(); if(!c || !c.g || !rzUsable(c.g)) return;
    ev.preventDefault(); cancelAnimationFrame(rzTween); apply(c, c.s.z * Math.exp(-ev.deltaY * (ev.deltaMode === 1 ? 0.04 : 0.0045)), {x: ev.clientX, y: ev.clientY}); }, {passive: false});
  bf.addEventListener('pointerdown', ev=>{
    if(ev.target.closest && ev.target.closest('.rz-btn')) return; const c = gz(); if(!c || !c.g || !rzUsable(c.g)) return;
    if(!pts.size) moved = false;
    pts.set(ev.pointerId, {x: ev.clientX, y: ev.clientY});
    if(pts.size === 2){ cancelAnimationFrame(rzTween); const [a, b] = [...pts.values()]; pinch = {d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: c.s.z}; pan = null; c.s.gesture = true; moved = true;
      try{ bf.setPointerCapture(ev.pointerId); }catch(e){} }
    else if(pts.size === 1 && c.s.z > 1.02 && !(ev.target.closest && ev.target.closest('[draggable="true"], button, a, input, select, textarea'))) pan = {x: ev.clientX, y: ev.clientY, tx: c.s.tx, ty: c.s.ty, on: false, id: ev.pointerId};
  });
  bf.addEventListener('pointermove', ev=>{
    if(!pts.has(ev.pointerId)) return; pts.set(ev.pointerId, {x: ev.clientX, y: ev.clientY}); const c = gz(); if(!c || !c.g) return;
    if(pinch && pts.size >= 2){ const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y) || 1; apply(c, pinch.z * d / pinch.d, {x: (a.x + b.x) / 2, y: (a.y + b.y) / 2}); ev.preventDefault(); return; }
    if(pan && ev.pointerId === pan.id){ const dx = ev.clientX - pan.x, dy = ev.clientY - pan.y;
      if(!pan.on){ if(Math.hypot(dx, dy) < 8) return; pan.on = true; moved = true; c.s.gesture = true; cancelAnimationFrame(rzTween); c.s.touched = true; try{ bf.setPointerCapture(ev.pointerId); }catch(e){} bf.classList.add('rz-panning'); }
      const r = rzClamp(c.g, c.s.z, pan.tx + dx, pan.ty + dy); c.s.tx = r.tx; c.s.ty = r.ty; rzWrite(c.m); ev.preventDefault(); }
  });
  const up = ev=>{ if(!pts.delete(ev.pointerId)) return; const m = matchState;
    if(pts.size < 2) pinch = null; if(!pts.size){ pan = null; bf.classList.remove('rz-panning'); if(m && m._rz) setTimeout(()=>{ if(m._rz && !pts.size) m._rz.gesture = false; }, 0); }
    else if(pts.size === 1){ const [p] = [...pts.entries()]; const c = gz(); if(c && c.s.z > 1.02){ pan = {x: p[1].x, y: p[1].y, tx: c.s.tx, ty: c.s.ty, on: true, id: p[0]}; } } };
  bf.addEventListener('pointerup', up); bf.addEventListener('pointercancel', up);
  bf.addEventListener('click', ev=>{ if(moved){ moved = false; ev.stopPropagation(); ev.preventDefault(); } }, true);
  if(!rzWired){ rzWired = true; window.addEventListener('resize', ()=>{ clearTimeout(rzSync._t); rzSync._t = setTimeout(()=>{ try{ rzSync(); }catch(e){} }, 220); }); }
}
function rt1Corners(n){ const cy = n === 3 ? 50 : 42, rx = 27, ry = 20;
  return Array.from({length: n}, (_, i)=>{ const t = -Math.PI / 2 + i * 2 * Math.PI / Math.max(1, n); return n === 2 ? [50 + (i ? rx : -rx), cy] : [50 + rx * Math.cos(t), cy + ry * Math.sin(t)]; }); }
function fogCardState(m, c, d, pid){
  const F = m && m._fog; if(!F || !c || pid !== F.foe) return null;
  const now = performance.now(), hidden = F.fogged.has(c.uid);
  const clr = m._fogClear && m._fogClear[c.uid], ent = m._fogEnter && m._fogEnter[c.uid];
  const clearing = !hidden && clr != null && now - clr < FOG_CLEAR_MS ? now - clr : null;
  const entering = hidden && ent != null && now - ent < FOG_CLEAR_MS ? now - ent : null;
  if(!hidden && clearing == null) return null;
  return {hidden, clearing, entering, peek: hidden && F.peekOn ? fogPeekGet(m, c, d) : null, uid: c.uid};
}
function fogPeekGet(m, c, d){
  if(!m._fogPeek) m._fogPeek = new Map();
  if(m._fogPeek.has(c.uid)) return m._fogPeek.get(c.uid);
  const eff = {}; Object.keys((d && d.effects) || {}).forEach(k=>{ if(d.effects[k] && PASSIVE_DEFS.some(p=> p.key === k)) eff[k] = d.effects[k]; });
  let roll = null; try{ roll = fogPeekRoll(currentMatchSeed || 1, c.uid, {effects: eff}); }catch(e){}
  m._fogPeek.set(c.uid, roll); return roll;
}
function fogVeilHTML(f){
  const cls = f.hidden ? (f.entering != null ? ' is-entering' : '') : ' is-clearing', t = f.hidden ? f.entering : f.clearing;
  return `<span class="fog-veil${cls}"${t != null ? ` style="animation-delay:-${Math.round(t)}ms"` : ''} aria-hidden="true"></span>`;
}
function fogScrubCard(el){
  [...el.classList].forEach(k=>{ if(/^(pl1-lethal|is-(poisoned|bled|stunned|chained|frozen|asleep|paralyzed|blind|tipsy|confused|shocked|corroded|staggered|bound|invisible|invincible|toxic|petrified|low-hp|desperado)|has-shield)$/.test(k)) el.classList.remove(k); });
}
function vis3ShieldHTML(c, amt){
  const n = amt != null ? amt : vis3ShieldAmount(c); if(!(n > 0)) return '';
  return `<span class="ab-unit-shield is-live${n === 1 ? ' is-one' : ''}" data-shield="${n}" title="Shield: ${n} temporary Health, spent before its Health">${iconHTML('shield', '💠')}<b class="shield-n">${n}</b></span>`;
}
function boardCardHTML(c, defs, opts){
  opts = opts || {};
  { const disg = changelingDisguiseFor(c, defs, opts.pid); if(disg) c = Object.assign({}, c, {defId: disg, disguised: true}); }
  const shinyU = isShinyUnit(matchState, c, opts.pid);
  const caged = !!c.cageOf; const cagedDef = caged ? (defs[c.cageOf]||{}) : null;
  const d0 = caged ? Object.assign({}, cagedDef, {id: c.cageOf, name: (cagedDef.name||'Leader'), effects:{}, wait:0}) : (defs[c.defId]||{}), d = matchState && opts.pid != null && opts.pid !== viewerHandPid(matchState) ? bt3Foe(d0) : d0;   const raging = (d.effects&&d.effects.rage) && (c.hp/c.maxHp)<0.5;
  const [rA, rB] = rarityStops(d.rarity||'common');
  const fogC = caged ? null : fogCardState(matchState, c, d, opts.pid), fog = fogC && fogC.hidden ? fogC : null;
  const statusClasses = [
    ui7IsHeld(c) ? 'is-held' : '',
    c.poison>0 ? 'is-poisoned' : '', pl1PoisonLethal(c) ? 'pl1-lethal' : '',
    c.bleed>0 ? 'is-bled' : '',
    c.stunned ? 'is-stunned' : '',
    c.chained ? 'is-chained' : '',
    rc1InRitual(c) ? 'is-ritual' : '',
    c.frozen>0 ? 'is-frozen' : '',
    c.frozen>0 && c.permafrost>0 ? 'is-permafrost' : '',
    c.asleep>0 ? 'is-asleep' : '',
    c.paralyzed>0 ? 'is-paralyzed' : '',
    c.blind>0 ? 'is-blind' : '',
    c.tipsy>0 ? 'is-tipsy' : '',
    c.confused>0 ? 'is-confused' : '',
    c.shocked>0 ? 'is-shocked' : '',
    c.corrode>0 ? 'is-corroded' : '',
    c.allyOf ? 'is-ally-card' : '',
    c.staggered>0 ? 'is-staggered' : '',
    d.crystalOf ? 'is-crystal' : '',
    d.relicOf ? 'is-relic' : '',
    c.bound>0 ? 'is-bound' : '', (c.playingDead != null && c.playingDead !== false) ? 'is-playing-dead' : ''  , c.invisible>0 ? 'is-invisible' : '', c.invincible>0 ? 'is-invincible' : '', c.toxin>0 ? 'is-toxic' : '',
    c.diveAloft != null ? eng32DiveCls(c) : '',
    c.petrified ? 'is-petrified' : '',
    c.crowned ? 'is-crowned' : '', (c.transformed && trTfName(d)) ? ('tf-on tf-' + trTfName(d)) : '',
    vis3ShieldAmount(c) > 0 ? 'has-shield' : '',
    isLowHp(c) ? 'is-low-hp' : '',
    vfxgDesperado(c, d) ? 'is-desperado' : '',
    opts.dance ? 'is-dancing' : '',
    opts.scatter ? 'is-scattering' : '',
    boardIsLeader(c) ? 'is-leader' : '',
    (c.phaseAtk || c.phaseHp) ? ('phase-aura ' + ((matchState && matchState.engine && ((matchState.engine.zeitPhase ? matchState.engine.zeitPhase() : matchState.engine.getPhase && matchState.engine.getPhase()) === 'night')  ) ? 'phase-night' : 'phase-day')) : '',
  ].filter(Boolean).join(' ');
  const tideNow = (isTideDefApp(d) && !((d.effects||{}).tideGrant && !(d.effects||{}).supremeTide) && matchState && matchState.engine && matchState.engine.getTide && matchHasTide(matchState)) ? matchState.engine.getTide() : null;
  let effAtk = c.atk + (c.rallyBonus||0) + (c.worshipBonus||0) + (c.phaseAtk||0) + (c.sk1Atk||0)   + pl1AuraAtk(c)   + (c.inspired||0) + (tideNow==='flow' ? 1 : tideNow==='high' ? 2 : 0) + (((d.effects||{}).swarm) ? liveSwarmBonus(c) : 0);
  if(raging) effAtk *= 2;
  const atkLabel = atkLabelHTML(effAtk, d.attack, d);
  const printedAtk = Number(d.attack)||0;
  const atkZero = printedAtk <= 0 && effAtk <= 0;
  const badges = [];
  if(c.playingDead != null && c.playingDead !== false) badges.push(eng33PlayingDeadChip());
  if(c.poison>0) badges.push(ui7PoisonChip(c));
  if(c.bleed>0) badges.push(ui30BleedChip(c));
  if(c.scar>0) badges.push(`<span class="abadge scar">🗡${c.scar}</span>`);
  if(c.exposed>0) badges.push(`<span class="abadge exposed" title="${escapeAttr(exposedTip(c.exposed))}">🎯${c.exposed}</span>`);
  if(c.creativity>0) badges.push(`<span class="abadge creativity" title="${escapeAttr(creativityTip(c.creativity))}">🎨${c.creativity}</span>`);
  if(c.prayerTokens>0) badges.push(`<span class="abadge prayer" title="${escapeAttr(prayerTokenTip(c.prayerTokens))}">📿${c.prayerTokens}</span>`);
  if(c.inspTokens>0) badges.push(eng21InspPip(c));
  if(c.frozen>0 && c.permafrost>0) badges.push(fb2PermafrostChip(c));
  if(c.asleep>0) badges.push(`<span class="abadge sleep">💤${c.asleep}</span>`);
  if(c.paralyzed>0) badges.push(`<span class="abadge paralyze">⚡${c.paralyzed}</span>`);
  if(c.blind>0) badges.push(`<span class="abadge blind" title="${escapeAttr(TX('ui.blind-pill', {n: c.blind}))}">${iconHTML('blind-now', '🕶️')}${c.blind}</span>`);
  else { const db = ui23DarkBlindPip(c); if(db) badges.push(db); }
  if(c.smoke>0) badges.push(`<span class="abadge smoke" title="Smoke: attacks at it miss 1 in 2">🌫️</span>`);
  if(c.tipsy>0) badges.push(`<span class="abadge tipsy" title="Tipsy">🍺</span>`);
  if(c.confused>0) badges.push(`<span class="abadge confused" title="Confused">❓</span>`);
  if(c.shocked>0) badges.push(`<span class="abadge shock">🌩${c.shocked}</span>`);
  if(c.corrode>0) badges.push(`<span class="abadge corrode">🧪${c.corrode}</span>`); w2StatusBadges(c, badges); en20StatusBadges(c, badges);
  eng16DauntPips(c, badges);
  if(c.staggered>0) badges.push(`<span class="abadge stagger">💢${c.staggered}</span>`);
  const abilityBadgeHTML = abilityBadges(d, {live: c});
  const flies = !!((d.effects||{}).flying) && !fog;
  const floats = !flies && isTideDefApp(d) && !caged && !fog;
  if(c.thornsBonus > 0) badges.push(`<span class="abadge durian-thorns" title="Durian: Thorns +${c.thornsBonus} from the durians it ate">🌵+${c.thornsBonus}</span>`);
  if(c.irradiation > 0) badges.push(`<span class="abadge irradiation" title="Irradiated: ${c.irradiation} token${c.irradiation===1?'':'s'}. Each takes 1 Health, Attack or skill point at the next upkeep, then one wears off.">☢️${c.irradiation}</span>`);
  const overlaysHTML = `      ${''  }${c.shellUntil!=null ? `<div class="shell-up" title="${escapeAttr(TX('ui.fix9-shell-tip', {n: c.shellArmor||0}))  }">${'<i></i>'.repeat(Math.max(1, Math.min(6, c.shellArmor||0)))}</div>` : ''}${raging ? `<div class="rage-shield" title="Raging: Attack doubled, and it takes half damage">🛡<small>½</small></div>` : ''}${''  }
      ${c.stunned?`<div class="status-overlay stun-overlay stun-halo">${STUN_HALO_INNER}</div>`:''}
      ${''  }${rc1ChainPipsHTML(c)}
      ${c.frozen>0?FROST_FLAKES_HTML:''}
      ${c.asleep>0?FX9_ZZZ_HTML  :''}
      ${c.paralyzed>0?`<div class="status-overlay paralyze-overlay">⚡</div>`:''}
      ${c.blind>0?`<div class="status-overlay blind-overlay">👁</div>`:''}
      ${c.smoke>0?`<div class="status-overlay smoke-overlay" aria-hidden="true">${SMOKE_BILLOWS_HTML}</div>`:''}
      ${c.shocked>0?`<div class="status-overlay shock-overlay">🌩</div>`:''}
      ${c.staggered>0?`<div class="status-overlay stagger-overlay">💢</div>`:''}
      ${isFieryDef(d)?'<span class="heat-haze" aria-hidden="true"><i></i><i></i></span>':''}
      ${''  }${rt1RiteHTML(c)  }${ritualChipHTML(c, opts.pid)}${caged ? `<div class="cage-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><div class="cage-tag">⛓️ Caged</div>` : ''}`;
  const cageCls = caged ? `is-caged ${c.cageOwner === viewerHandPid(matchState) ? 'is-mine-caged' : ''}` : '';
  const guards = !!((d.effects||{}).guardian) && !fog, winged = !!((d.effects||{}).undead) && !c.revivedOnce && !fog;
  if(guards) ui53PlatesOn();
  const guardHTML = guards ? '<span class="guard-plates" aria-hidden="true"><i class="gp-l"></i><i class="gp-r"></i></span>' : '';
  const lightKind = unitLightKindOf(c, d);
  const lightHTML = lightKind && !fog ? `<span class="unit-light ul-${lightKind}" aria-hidden="true"></span>` : '';
  const angelic = winged && isAngelDef(d);
  const wingHTML = !winged ? '' : angelic ? '<span class="angel-wings" aria-hidden="true"><i class="aw-l"></i><i class="aw-r"></i></span>'
    : `<span class="revive-mark" aria-hidden="true"><i class="rm-ring"></i><i class="rm-feather">${REVIVE_FEATHER_SVG}</i></span>`;
  const statusClassesShown = fog ? statusClasses.split(' ').filter(k=> /^(is-dancing|is-scattering|is-leader)$/.test(k)).join(' ') : statusClasses;
  return withOwnerEdgeInTile(`<div class="board-card ${fog ? fogWrapClasses(fog) : ''} ${cageCls} ${raging && !fog ?'raging':''} ${flies?'is-flying':''} ${floats?'is-floating':''} ${lightHTML?'has-light ':''}${guards?'has-guard ' + fx9GuardCls(c)  :''} ${angelic?'has-wings':winged?'has-revive':''}${statusClassesShown} ${(d.token || c.token || c.bloomCopy || c.undeadToken)?'is-token':''} ${opts.extraClass||''} ${(matchState && matchState.testKit && testKit && c.uid===testKit.subjectUid)?'tk-subject':''}${c.evoStack && c.evoStack.length ? ' has-evo-stack' : ''}" data-defid="${c.defId}" data-uid="${c.uid}" data-flip-id="${c.uid}"${opts.danceStyle||''}>
    ${fog ? '' : evoStackHTML(c, defs)}${fog ? '' : trCrownHTML(c, d)}${leaderMarkHTML(c, d, opts.pid)}${(!fog && c.transformed && trTfName(d) === 'gilded') ? TR_SHEEN : ''}${c.fuse > 0 && !fog ? `<div class="fuse-badge${c.fuse === 1 ? ' is-last' : ''}" title="Dynamite: it blows up in ${c.fuse} round${c.fuse===1?'':'s'}" aria-label="Dynamite fuse ${c.fuse}">🧨${c.fuse}</div>` : ''}<span class="fx-under" aria-hidden="true"></span>${lightHTML}${guardHTML}${wingHTML}${flies?'<span class="fly-shadow" aria-hidden="true"></span><div class="fly-body">':floats?'<span class="fly-shadow is-float" aria-hidden="true"></span><div class="fly-body float-body">':''}${cardTileHTML(fightTreatedDef(d.id ? d : Object.assign({id:c.defId}, d), opts.pid), {inPlay:true, size:'compact'  , fog: fog ? fogTileOpts(fog) : null, extraClass: (shinyU ? 'is-shiny ' : '') + fightTreatmentClass(opts.pid) + (fog || caged || !lookModeOk(matchState) ? '' : p3TileCls(c.defId, 'board', opts.pid))  , live:{
      armor: liveArmorOf(c), waitHTML: c.frozen>0 ? waitBadgeHTML((c.wait||0) + c.frozen, d.wait, c.frozen) : c.wait>0 ? waitBadgeHTML(c.wait, d.wait) : chargeBadgeHTML(c, d), wait: c.wait||0,   uid: c.uid, firedOnce: c.firedOnce || null, stunned: !!c.stunned, frozen: c.frozen||0, asleep: c.asleep||0, speed: c.speed != null ? c.speed : null, _hasteQuick: !!c._hasteQuick, diveAloft: c.diveAloft != null ? c.diveAloft : null  , inBloom: !!c.inBloom, bloomed: !!c.bloomed, bloomCopy: !!c.bloomCopy  , packChain: c.packChain||0, packChainBonus: c.packChainBonus||0, pid: opts.pid, blind: c.blind||0  , shieldAmt: vis3ShieldAmount(c)  , cowering: !!c.cowering  , en5On: c.en5On != null ? c.en5On : (c._en5On || ''), ctxOn: c.ctxOn != null ? c.ctxOn : (c._ctxOn || '')  , atkLabel, atkZero, hp: hpStatHTML(ui23HeartOf(c), c.hp, c.maxHp, ownDefOf(d).health)  , fallbackName: c.defId,
      overlaysHTML: fog ? '' : overlaysHTML,
      bottomHTML: fog ? '' : statusChipsHTML(badges),
    }})}${(flies || floats)?'</div>':''}${fog ? '' : bountyBubbleHTML(c, d, opts.pid)}${(opts.pid===2 && matchState && matchState.newSeenUntil && matchState.newSeenUntil[c.defId] > Date.now()) ? (()=>{ const e = Math.max(0, (Date.now() - (matchState.newSeenUntil[c.defId] - 4500)) / 1000); return `<span class="seen-new" style="animation-delay:${(-e).toFixed(2)}s,${(3.9 - e).toFixed(2)}s" aria-label="First time seen">NEW!</span>`; })() : ''}${(c.phaseAtk || c.phaseHp) && !fog ? `<span class="phase-spores" aria-hidden="true">${'<i></i>'.repeat(7)}</span>` : ''}${fogC ? fogVeilHTML(fogC) : ''}
  </div>`);
}
function ui7PoisonChip(c){ const t = escapeAttr(TX('ui.ui7-poison-tip', {n: c.poison})); return `<span class="abadge poison${ui30TickCls(c.uid, 'poison')}" title="${t}" aria-label="${t}">☠${c.poison}</span>`; }
function en20StatusBadges(c, badges){ if(!c || !badges) return;
  if(c.water > 0){ const t = escapeAttr(TX('ui.eng20-water-tip')); badges.push(`<span class="abadge en20-water" title="${t}" aria-label="${t}">💧</span>`); }
  if(c.burn > 0){ const t = escapeAttr(TX('ui.eng20-burn-tip', {n: c.burn})); badges.push(`<span class="abadge en20-burn" title="${t}" aria-label="${t}">🔥${c.burn}</span>`); } }
function bountyN(e){ e = e || {}; return Math.max(0, Number(e.bounty)||0); }
function unitLightKindOf(c, d){
  const e = (d && d.effects) || {};
  if(Number(e.immolation) > 0) return 'fire';
  if(e.illuminate || e.lantern) return 'aura';
  if(c && (c.isLeader || c.gladiatorLeader || (matchState && c.uid === matchState.leaderUid))) return 'leader';
  return null;
}
function myPidInMatch(m){ return m.mode==='pc' ? (m.active||1) : (m.mode==='liveRanked' ? (m.liveMySeat||1) : 1); }
function unplayableReason(pl, d){
  if(d.cardType==='equipment') return pl.playedThisTurn ? 'Already played this turn' : ((d.cost||0) > (pl.lumber||0) ? `Need ${(d.cost||0) - (pl.lumber||0)} more 🪵 Lumber · drag onto a unit to equip` : '⚒️ Drag onto one of your units to equip it');
  if(d.cardType==='materia') return 'Materia: for crafting only';
  if((pl.skipTurns||0) > 0) return '🔔 Stunned: you skip this turn';
  if(d.darkSummon) return (pl.darkUsed||0) >= 1 && (pl.devilry||0) >= (d.devilryCost||0) ? 'Dark Summon already used this turn' : `Need ${Math.max(0, (d.devilryCost||0) - (pl.devilry||0))} more ★ Darkness`;
  if(pl.playedThisTurn) return pl.hugeLock ? TX('ui.bloom2-why-huge')   : 'Already played this turn';
  const need = [], short = (want, have, glyph, word)=>{ if((want||0) > (have||0)) need.push(`${want - (have||0)} more ${word || glyph}`); };
  { const pr = Math.max(0, pl.pearls||0), gl = Math.max(0, (d.cost||0) - (pl.lumber||0)), gs = Math.max(0, (d.stoneCost||0) - (pl.stone||0));
    if(pr > 0 && gl + gs > 0){ if(gl + gs > pr) need.push(TX('ui.en8-need-pearls', {n: gl + gs - pr})); }
    else { short(d.cost, pl.lumber, '🪵', 'Lumber'); short(d.stoneCost, pl.stone, '🪨', 'Stone'); } }
  short(d.graceCost, pl.grace, '🕊️', 'Grace');
  try{ const pr = matchState.engine.prayerOf(pl); if((d.prayerReq||0) > pr) need.push(`${d.prayerReq - pr} more 🙏 Prayer`); }catch(e){}
  short(d.devilryCost, pl.devilry, '★', 'Darkness ★');
  short(d.metalCost, pl.metal, '🔩', 'Metal');
  short(d.uraniumCost, pl.uranium, '☢️', 'Uranium');
  if(need.length) return `Need ${need.join(' + ')}`;
  if(isEvoluteCardApp(d)) return '🧬 ' + TX('ui.evo-no-base');
  return 'Can’t play this right now';
}
function eng19DrawShown(ev){ const m = matchState; if(!m || !m._eng19HandHold || ev.uid == null || !m._eng19HandHold.has(ev.uid)) return;
  m._eng19HandHold.delete(ev.uid); try{ renderHand(); }catch(e){} }
function rarityStep(r){ const i = DANGER_LADDER.indexOf(r || 'common'); if(i >= 0) return i; const b = RARITY_TIER_BANDS.indexOf(r || 'common'); if(b < 0) return -1; const k = DANGER_LADDER.findIndex(x=> RARITY_TIER_BANDS.indexOf(x) >= b); return k < 0 ? -1 : (RARITY_TIER_BANDS.indexOf(DANGER_LADDER[k]) === b ? k : k - 1); }
async function replayAiArrivalEvents(m){
  const evs = [...((m && m.playerArrivalEvents) || []), ...((m && m.aiArrivalEvents) || [])]; if(!evs.length){ if(m && (m._arrivalHold || m._arrivalShown  )){ clearArrivalHold(m); fightSafe(renderBoard, 'renderBoard'); } return; } m.aiArrivalEvents = null; m.playerArrivalEvents = null;
  settleDeathsEarly(evs);
  let last = null;
  for(const ev of evs){
    if(matchState !== m) return;
    if(av1CineOf(ev)){ const a = av1CinePlay(ev, m); if(a.on){ await a.climax; if(matchState !== m) return; } }
    fightSafe(()=> pushLog(ev)); try{ renderVfxForEvent(ev); }catch(e){}
    await sleep(delayForEvent(ev, last)); last = vfxKindOf(ev);
    if(ev.type==='death' && releaseArrivalHold(m, ev.uid)) fightSafe(()=> renderBoard({collapseLandingUids:[]}), 'renderBoard');
  }
  clearArrivalHold(m);
  fightSafe(renderBoard, 'renderBoard'); fightSafe(renderHUD, 'renderHUD');
}
function showResourceTipAbove(targetEl, defId, cx, cy){
  if(!pitchAllowedIn(typeof matchState!=='undefined' ? matchState : null)){ try{ hideResourceTip(); }catch(e){} return; }
  const tip = document.getElementById('graveyardDragTip');
  if(!tip || !defId || (!targetEl && cx==null)) return;
  const {resource, amount} = pitchYieldOf(defId);
  const meta = PITCH_RESOURCE_META[resource] || PITCH_RESOURCE_META.lumber;
  const spent = pitchSpentNow();
  tip.classList.toggle('is-spent', spent);
  tip.innerHTML = spent ? `<b>+${amount} ${meta.glyph}</b><small>${_t('Already pitched this turn')}</small>` : `<b>+${amount} ${meta.glyph}</b><small>${escapeHtml(RESOURCE_LABEL[resource] || 'Lumber')}</small>`;
  tip.hidden = false;
  positionResourceTipAbove(targetEl, cx, cy);
}
function hideResourceTip(){
  const tip = document.getElementById('graveyardDragTip');
  if(tip) tip.hidden = true;
  const z = document.getElementById('dropDiscard'); if(z) z.classList.remove('pitch-hot');
}
function refreshDiscardZone(){
  const m = matchState; if(!m) return;
  const zone = document.getElementById('dropDiscard'); if(!zone) return;
  const me = m.players[viewerHandPid(m)];
  const hc = m.selectedUid!=null ? me.hand.find(c=>c.uid===m.selectedUid) : null;
  zone.innerHTML = `<span class="dz-ico">💀</span><span>Graveyard</span><span class="dz-sub">${me.graveyard.length} cards</span>`;
  zone.title = discardZoneTitle(hc?hc.defId:null);
  hideResourceTip();
  if(hc) showPitchBadge(hc.defId); else hidePitchBadge();
}
function autoTier(t){ return adminModeEnabled || mapsPassed() >= AUTO_TIERS[t]; }
function autoplayLeaderOff(m, me, lead, ev){
  if(!lead) return; delete me.reserveLeaders; delete me.leaderPlan;
  const pe = (ev || []).find(e=> e && e.type === 'play' && e.leader && e.side === m.sideOf(1)); if(!pe) return;
  m.leaderUid = pe.uid;
  try{ const wrap = document.getElementById('leaderWidgetWrap'); if(wrap){ wrap.innerHTML = leaderWidgetHTML(m); wireLeaderWidget(); } }catch(e){}
  try{ const lu = pe.uid, at = Math.round(animMs().strike || 380); noteMatchFx(at + LEADER_THRONE_WAIT_MS, m); setTimeout(()=> leaderThroneVfx(lu, {defId: m.leaderDefId}), at); }catch(e){}
}
function renderFieldResources(m){
  try{ updateEnemyHandCount(m); }catch(e){}
  const a = document.getElementById('fieldResMine'), b = document.getElementById('fieldResEnemy');
  if(!a || !b){ const bf = document.getElementById('battlefieldEl'); if(bf){ bf.insertAdjacentHTML('beforeend', fieldResourcesHTML(m)); } return; }
  const tmp = document.createElement('div'); tmp.innerHTML = fieldResourcesHTML(m);
  a.innerHTML = tmp.children[0].innerHTML; b.innerHTML = tmp.children[1].innerHTML;
}
function u3ClampOnBar(anchor, f, big){
  try{ const ax = anchor.getBoundingClientRect().left, half = (f.offsetWidth || 0) * (big || 1) / 2 + 6, W = document.documentElement.clientWidth || innerWidth;
    const lo = half - ax, hi = W - half - ax; return Math.round(lo > hi ? lo : Math.min(hi, Math.max(lo, 0))); }catch(e){ return 0; }
}
function hpLabelHTML(c, n, held){ const own = ownDefOf(getCardDefs()[c.defId] || {}).health; return '<i class="sg">❤</i>' + hpStatHTML(n, (c.hp||0) + (held||0), c.maxHp != null ? c.maxHp : own, own != null ? own : c.maxHp); }
function leafPuff(el, glyphsIn){
  if(!el || !hasGsap()) return;
  const r = el.getBoundingClientRect();
  const glyphs = glyphsIn || ['🍂','🍃','🍂','·','·','🍁'];
  const ps = []; for(let i = 0; i < 12; i++){ const p = document.createElement('span'); p.className = 'leaf-puff'; p.textContent = glyphs[i % glyphs.length]; p.setAttribute('aria-hidden','true'); p.style.opacity = '1'; document.body.appendChild(p); ps.push(fxShown(p)); }
  fix3GsapPrime(ps);
  for(let i = 0; i < 12; i++){
    const p = ps[i];
    const x = r.left + r.width*(0.2 + Math.random()*0.6), y = r.top + r.height*(0.55 + Math.random()*0.35);
    gsap.set(p, {x, y, opacity:1, scale:.6 + Math.random()*.5, rotation:Math.random()*360});
    gsap.to(p, {x:`+=${(Math.random()*2 - 1)*60}`, y:`-=${20 + Math.random()*40}`, rotation:`+=${Math.random()*240 - 120}`, duration:.5 + Math.random()*.3, ease:'power2.out'});
    gsap.to(p, {y:`+=${30 + Math.random()*30}`, opacity:0, duration:.6, delay:.45 + Math.random()*.2, ease:'power1.in', onComplete:()=> p.remove()});
  }
}
function deckRiffleFx(deck){
  if(!deck || !deck.isConnected || deck.classList.contains('is-empty') || !hasGsap() || typeof Flip === 'undefined' || !window.ProcFX || !ProcFX.flipShuffle) return false;
  if(!fxAtLeast('med') || reducedMotion()) return false;
  const r = deck.getBoundingClientRect(); if(r.width < 8 || r.height < 8) return false;
  const N = 5, w = r.width, h = r.height, step = Math.min(30, w*0.42), rowW = w + step*(N - 1), cs = getComputedStyle(deck);
  const row = document.createElement('div'); row.className = 'deck-riffle'; row.setAttribute('aria-hidden', 'true');
  row.style.cssText = `left:${(r.left + r.width/2 - rowW/2).toFixed(1)}px; top:${r.top.toFixed(1)}px; width:${rowW.toFixed(1)}px; height:${h.toFixed(1)}px; --ov:${(step - w).toFixed(1)}px;`;
  for(let i = 0; i < N; i++){ const c = document.createElement('div'); c.className = 'deck-riffle-card' + (deck.classList.contains('bw-back') ? ' ' + [...deck.classList].filter(k=> k === 'bw-back' || /^(bk-|p3b)/.test(k)).join(' ') : '');
    c.style.cssText = `width:${w.toFixed(1)}px; height:${h.toFixed(1)}px; background:${cs.background}; border:${cs.border}; border-radius:${cs.borderRadius};`;
    row.appendChild(c); }
  document.body.appendChild(row);
  const cards = [...row.children], mid = (N - 1)/2;
  let gone = false; const cleanup = ()=>{ if(gone) return; gone = true; try{ gsap.killTweensOf(cards); }catch(e){} row.remove(); };
  setTimeout(cleanup, 1600);
  const stackBack = ()=>{
    if(gone) return; const rr = row.getBoundingClientRect(), cx = rr.left + rr.width/2;
    gsap.to(row.children, {x:(i, el)=>{ const b = el.getBoundingClientRect(); return cx - (b.left + b.width/2); }, rotation:0, duration:.16, ease:'power2.in', stagger:.015,
      onComplete:()=>{ cleanup(); if(deck.isConnected) gsap.fromTo(deck, {y:0}, {y:-2, duration:.07, yoyo:true, repeat:1, ease:'power1.out', clearProps:'y'}); }});
  };
  try{ SoundKit.riffle(); }catch(e){}
  gsap.from(cards, {x:(i)=> (mid - i)*step, rotation:(i)=> (i - mid)*-2, duration:.16, ease:'power2.out', onComplete:()=>{
    if(gone) return;
    let tl = null; try{ tl = ProcFX.flipShuffle(row, {onDone: stackBack}); }catch(e){ tl = null; }
    if(tl) tl.timeScale(1.25); else stackBack();
    setTimeout(()=>{ try{ SoundKit.riffle(); }catch(e){} }, 260);
  }});
  return true;
}
function glitchVfx(el){
  const t = el && (el.querySelector('.card-tile') || el); if(!t) return;
  t.querySelectorAll('.shock-arcs').forEach(n=> n.remove());
  const box = document.createElement('div'); box.className = 'shock-arcs'; box.setAttribute('aria-hidden', 'true');
  const n = 3 + Math.floor(Math.random()*2), hues = ['120,220,255', '170,140,255', '235,245,255', '90,200,255'];
  box.innerHTML = Array.from({length:n}, (_, i)=>{
    const x = (12 + Math.random()*76).toFixed(0), y = (10 + Math.random()*80).toFixed(0), rot = (Math.random()*180).toFixed(0);
    const a = (0.14 + Math.random()*0.12).toFixed(2), w = (50 + Math.random()*40).toFixed(0), d = (i*60 + Math.random()*60).toFixed(0);
    return `<i style="--x:${x}%; --y:${y}%; --r:${rot}deg; --a:${a}; --w:${w}%; --c:${hues[i % hues.length]}; animation-delay:${d}ms"></i>`;
  }).join('');
  t.appendChild(box);
  t.classList.remove('shock-jitter'); void t.offsetWidth; t.classList.add('shock-jitter');
  setTimeout(()=>{ box.remove(); t.classList.remove('shock-jitter'); }, 640);
}
function featherBurst(el){
  if(!fxAtLeast('med')) return;
  if(!el || !hasGsap() || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  const r = el.getBoundingClientRect();
  const ps = []; for(let i = 0; i < 5; i++){ const p = document.createElement('span'); p.className = 'feather-puff'; p.textContent = '🪶'; p.setAttribute('aria-hidden','true'); p.style.opacity = '1'; document.body.appendChild(p); ps.push(fxShown(p)); }
  fix3GsapPrime(ps);
  for(let i = 0; i < 5; i++){
    const p = ps[i];
    const x = r.left + r.width*(0.25 + Math.random()*0.5), y = r.top + r.height*(0.3 + Math.random()*0.3), dir = Math.random() < .5 ? -1 : 1;
    gsap.set(p, {x, y, opacity:1, rotation:Math.random()*360, scale:.7 + Math.random()*.4});
    gsap.to(p, {x:`+=${dir*(30 + Math.random()*40)}`, y:`-=${15 + Math.random()*25}`, rotation:`+=${dir*90}`, duration:.35, ease:'power2.out'});
    gsap.to(p, {x:`+=${-dir*(20 + Math.random()*20)}`, y:`+=${55 + Math.random()*35}`, rotation:`+=${-dir*140}`, opacity:0, duration:1.1, delay:.33, ease:'sine.inOut', onComplete:()=> p.remove()});
  }
}
function glideFromRect(el, from){
  if(!el || !from || !el.isConnected || !hasGsap()) return;
  const to = el.getBoundingClientRect();
  let dx = (from.left + from.width/2) - (to.left + to.width/2), dy = (from.top + from.height/2) - (to.top + to.height/2);
  if(Math.abs(dx) < 3 && Math.abs(dy) < 3) return;
  const sc = (el.closest && el.closest('#battlefieldInner') && typeof battlefieldScale === 'number' && battlefieldScale > 0) ? bfEffScale() : 1;
  dx /= sc; dy /= sc;
  gsap.fromTo(el, {x:dx, y:dy}, {x:0, y:0, duration: layoutSec(sharpBoard() ? Math.min(.2, .08 + Math.hypot(dx, dy)/3200) : Math.min(.32, .12 + Math.hypot(dx, dy)/2200))  , ease: sharpBoard() ? 'power3.out' : 'power2.out', clearProps:'x,y'});
}
function roundEndPauseMs(m){ try{ if(!m || m.mode === 'sandbox' || m.testKit) return 0; if(navigator.webdriver && !window.__bwRoundPause) return 0; }catch(e){} return Math.round(ROUND_END_PAUSE_MS / Math.max(0.25, (m && m.speedMult) || 1)); }
function skyShadeOf(m, ph, tone){
  if(tone !== 'night') return '';
  try{ const pm = m.engine.getPhaseMode ? m.engine.getPhaseMode() : 'cycle'; if(pm !== 'cycle' && pm !== 'nightFirst') return '';
    const PL = m.engine.getPhaseLen ? m.engine.getPhaseLen() : 3; if(PL < 2) return '';
    const zs = m.engine.getZeitStart ? m.engine.getZeitStart() : null, rr0 = zs != null ? Math.max(0, (m.round||1) - zs) : Math.max(1, m.round||1) - 1, rip = (rr0 % PL) + 1;
    return rip === 1 ? '1' : rip === PL ? '3' : '2'; }catch(e){ return ''; }
}
function skyStepFamily(t){ return (t === 'dawn' || t === 'day' || t === 'dusk') ? 'day' : t === 'night' ? 'night' : null; }
function liveTideState0(e){
  try{ const m = (typeof matchState !== 'undefined') ? matchState : null; if(!m || !m.engine || !m.engine.getTide || !matchHasTide(m)) return null;
    const t = m.engine.getTide(); if(!t) return null;
    if(e && e.tideGrant && typeof e.tideGrant === 'object' && !e.supremeTide){ const fl = grantText(e.tideGrant.flood) || 'nothing', eb = grantText(e.tideGrant.ebb) || 'nothing';
      return t === 'ebb' ? {k:'ebb', name:'Ebb', bonus:eb} : t === 'high' ? {k:'high', name:'High Tide', bonus: fl + ', ' + eb} : {k:'flow', name:'Flood', bonus:fl}; }
    const tn = typeof eng25TideN === 'function' ? eng25TideN(e) : 1;
    const sw = e && e.swimmer ? (e.swimmer === true ? 'extraAttack' : e.swimmer) : null, up = (t === 'high' ? 2 : 1) * tn;
    const rising = sw === 'extraAttack' ? [`+${up + 1} Attack`] : [`+${up} Attack`].concat(sw === 'quickAttack' ? ['Quick Attack'] : sw === 'evade' ? ['Evasive'] : []);
    if(sw && e.swimmerGrant && typeof e.swimmerGrant === 'object' && Object.keys(e.swimmerGrant).length) rising.push(grantText(e.swimmerGrant));
    if(t === 'ebb') return {k:'ebb', name:'Ebb', bonus:'+' + tn + ' Armor'};
    if(t === 'high') return {k:'high', name:'High Tide', bonus: rising.concat('+' + (2 * tn) + ' Armor').join(', ')};
    return {k:'flow', name:'Flood', bonus: rising.join(', ')};
  }catch(err){ return null; }
}
function tideEvadeLive(m){ try{ return !!(m && m.engine && m.engine.tideEvadeOn && m.engine.tideEvadeOn()); }catch(e){ return false; } }
function mistHidesMoon(m){ try{ return !!(m && matchHasMoonCards(m)); }catch(e){ return false; } }
function refreshBfPills(m){ const el = document.getElementById('bfPills'); if(!el || !m) return; const t = document.createElement('div'); t.innerHTML = bfPillsHTML(m); const n = t.firstElementChild; if(n) el.innerHTML = n.innerHTML; }
function coldWaveVfx(m){
  const bf = document.getElementById('battlefieldEl'); if(!bf || reducedMotion() || !fxAtLeast('low')) return 0;
  const w = document.createElement('div'); w.className = 'cold-wave frost-lv' + frostLevelOf(m); w.setAttribute('aria-hidden', 'true');
  bf.appendChild(w); setTimeout(()=> w.remove(), 900);
  try{ SoundKit.swipeTone && SoundKit.swipeTone(); }catch(e){}
  return 480;
}
function tideWaveVfx(kind){
  const bf = document.getElementById('battlefieldEl'); if(!bf) return;
  const high = kind === 'high';
  try{ if(matchState){ tideSceneSet(matchState, TIDE_SCENE_Y[kind] ? kind : 'flow'); syncTideScene(matchState); } }catch(e){}
  if(high) kind = 'flow';
  if(reducedMotion() || !fxAtLeast('low')) return;
  try{ if(kind === 'flow' && SoundKit.splash) SoundKit.splash(); else if(SoundKit.swipeTone) SoundKit.swipeTone(); }catch(e){}
  if(fxAtLeast('med')) try{ tideLiftCards(bf, kind); }catch(e){}
}
function showDrawOffer(m){
  document.querySelectorAll('.draw-offer').forEach(x=> x.remove());
  const el = document.createElement('div');
  el.className = 'draw-offer'; el.setAttribute('role','dialog'); el.setAttribute('aria-label','Draw offer');
  el.innerHTML = `<div class="do-ico">🤝</div><div class="do-body"><div class="do-title">${escapeHtml(m.opponentName || 'The enemy')} offers a draw</div>
    <div class="do-sub">They've run out of moves. Close this to keep fighting — the offer stays in the ⚙️ menu.</div></div>
    <div class="do-actions"><button type="button" class="btn small ghost" id="doClose">Keep fighting</button><button type="button" class="btn small primary" id="doAccept">Accept draw</button></div>`;
  document.body.appendChild(el);
  el.querySelector('#doClose').onclick = ()=> el.remove();
  el.querySelector('#doAccept').onclick = ()=>{ el.remove(); acceptDrawOffer(); };
}
function toughestEnemyCard(m){
  const r = m.players[2].row, defs = getCardDefs();
  const all = [...r.left, ...r.center, ...r.right].filter(c=> c.hp > 0 && !((defs[c.defId]||{}).archetypes||[]).includes('Structure'));
  const val = c=>{ const d = defs[c.defId] || {}; return (c.atk||0)*1.5 + (c.hp||0) + Object.keys(d.effects||{}).length*2 + (d.cost||0); };
  return all.sort((a, b)=> val(b) - val(a))[0] || null;
}
function pitchLessonSpare(m){
  const me = pitchLessonMine(m), defs = getCardDefs(), costly = me.hand.find(h=> defs[h.defId] && (defs[h.defId].cost||0) > (me.lumber||0));
  const others = me.hand.filter(h=> h !== costly); if(!others.length) return null;
  const pick = others.find(h=> m.engine.canPlay && m.engine.canPlay(me, h.defId, h.uid)) || others[0];
  return document.querySelector(`#handStrip [data-handuid="${pick.uid}"]`) || true;
}
function pitchLessonTip(m){
  if(!m || m.mode==='tutorial' || m.mode==='sandbox' || m.adminTest || !pitchAllowedIn(m)) return null;
  const next = PITCH_LESSON.find(t=> !coachSeen.has(t.id)); if(!next) return null;
  if(activePlayerId(m) !== viewerHandPid(m) || m.awaitingPass) return null;
  const me = pitchLessonMine(m);
  if(next.id === 'pl-need'){
    if(me.discardUsedThisTurn || !me.hand.length) return null;
    if(!pitchLessonCostly(m)) return null;
    if(!m._toldPitch){ m._toldPitch = true; try{ playDialogue(loadFactionChoice() === 'hummingbirds' ? 'pitch_lesson_h' : 'pitch_lesson_o'); }catch(e){} }
  }
  if(next.id === 'pl-do' && me.discardUsedThisTurn){ markCoachSeen('pl-do'); return PITCH_LESSON[2]; }
  if(next.id === 'pl-do' && !me.hand.length) return null;
  if(next.id === 'pl-do' && !pitchLessonSpare(m)){ if(m._plWaitRound === m.round) return null; m._plWaitRound = m.round; return PITCH_WAIT_TIP; }
  return next;
}
function basicTutorialTipIds(){ return GUIDED_STEPS.concat(PITCH_LESSON, TRIGGER_LESSON, [PITCH_WAIT_TIP, PEEK_GATE]).map(t=> t.id).concat(['wait', 'leader', 'handLimit', 'castle-passive', 'tl-when', 'trig-off', 'trig-on']); }
function ui16LookOf(kind, id){ const L = UI16_LOOKS[kind] || []; return L.find(x=> x.id === id) || L[0]; }
function ui16LookPickerHTML(av){
  const row = kind=> `<div class="inv-label">${escapeHtml(TX('ui.ui16-label-' + kind))}</div>
    <div class="ui16-picks" data-ui16-kind="${kind}">${UI16_LOOKS[kind].map(o=>{ const open = ui16LookUnlocked(o), on = ui16LookOf(kind, av[kind]).id === o.id;
      const swatch = kind === 'bg' || kind === 'border' || kind === 'font' ? `<i class="ui16-sw is-${kind}" data-ui16-${kind}="${o.id}" aria-hidden="true">${kind === 'font' ? 'Aa' : ''}</i>` : '';
      return `<button type="button" class="ui16-pick${on ? ' is-on' : ''}" data-ui16-pick="${kind}:${o.id}" ${open ? '' : 'disabled'} aria-pressed="${on}" title="${escapeAttr(open ? ui16LookName(kind, o.id) : '🔒 ' + ui16LookHint(o))}">${swatch}<span>${open ? '' : '🔒 '}${escapeHtml(ui16LookName(kind, o.id))}</span></button>`; }).join('')}</div>`;
  return `<div class="ui16-looks">${row('font')}${row('prefix')}${row('suffix')}</div>`;
}
function cos2HighestMap(){ let h = -1; try{ mainConquestMaps().forEach((m, i)=>{ if(conquestMapCleared(m.id)) h = i; }); }catch(e){} return h; }
function cos2RarColor(r){ const d = RARITY_DEFS.find(x=> x.key === r); return d ? d.color : '#8a8f98'; }
function cos2AchvChipsHTML(achvId){
  return COS.items().filter(it=> it.source.kind === 'achievement' && it.source.achievement === achvId)
    .map(it=> `<span class="hud-pill cos2-achv-chip" style="--cos-r:${cos2RarColor(it.rarity)}" role="img" aria-label="${escapeAttr(_t(it.name))}" title="${escapeAttr(_t(it.name))}">${cos2GlyphHTML(it)}</span>`).join('');
}
function cos2CloseWardrobe(){ const ov = document.getElementById('cos2Overlay'); if(!ov) return; ov.hidden = true; ov.innerHTML = ''; if(currentTab === 'profile') renderProfile(); }
function cos2SetGrad(g){ COS.setProfile({nameGrad: g}); cos2SyncAvatar(); try{ livePushProgress(false); }catch(e){} }
async function showEndSign(m){
  const battlefield = document.querySelector('.battlefield'); if(!battlefield) return;
  const mySeat = m.mode==='liveRanked' ? m.liveMySeat : 1;
  const kind = m.winner===0 ? 'draw' : (m.mode==='pc' ? 'victory' : (m.winner===mySeat ? 'victory' : 'defeat'));
  try{ ui27FlashContext(m, kind); }catch(e){}
  let text = m.mode==='pc' && m.winner!==0 ? `PLAYER ${m.winner} WINS!` : ({victory:'VICTORY!', defeat:'DEFEAT', draw:'DRAW'})[kind];
  if(m.endReason === 'raidTime') text = 'THE TIDE TURNS';
  ['A','B'].forEach(side=>{
    const hq = m.players[side==='A' ? 1 : 2].hq; if(!hq || hq.hp > 0) return;
    if(m._crumbling === side) return;
    const tile = hqTileEl(side); if(!tile) return;
    if(tile.classList.contains('castle-fallen')) return;
    if(!(window.FX && FX.C && FX.C.castleSink) || !fxAtLeast('med') || reducedMotion() || !hasGsap()){ noteCastleGone(side); return; }
    if(window.FX && FX.C && FX.C.castleSink){ try{ FX.C.castleSink(tile, {host: battlefield}).then(()=> noteCastleGone(side)); SoundKit.castleCollapse(); }catch(e){} return; }
    shakeEl(tile);
    const r = tile.getBoundingClientRect(), br = battlefield.getBoundingClientRect();
    for(let i = 0; i < 7; i++){
      const d = document.createElement('span'); d.className = 'castle-dust'; d.setAttribute('aria-hidden','true');
      d.style.left = (r.left - br.left + r.width*(0.1 + i*0.13)) + 'px'; d.style.top = (r.top - br.top + r.height*0.82) + 'px';
      d.style.animationDelay = (i*45) + 'ms'; battlefield.appendChild(d); setTimeout(()=> d.remove(), 1500);
    }
    setTimeout(()=> burnAwayVfx(tile, 1100), 180);
    try{ SoundKit.castleCollapse(); }catch(e){}
  });
  const el = document.createElement('div');
  el.className = 'fight-sign end-sign end-'+kind; el.textContent = text;
  if(kind === 'victory' && flairLairMatch(m)){
    el.classList.add('end-lair'); el.textContent = '';
    const t = document.createElement('span'); t.className = 'fl1-win-title'; t.textContent = TX('ui.fl1-win'); el.appendChild(t);
    const sb = document.createElement('small'); sb.className = 'end-sign-sub fl1-win-sub'; sb.textContent = TX(m.fightFirstClear ? 'ui.fl1-win-first' : 'ui.fl1-win-again'); el.appendChild(sb);
  }
  if(m.endReason === 'raidTime'){ el.classList.add('end-raid-time'); const sub = document.createElement('small'); sub.className = 'end-sign-sub'; sub.textContent = m.coop ? TX('ui.ar3-floor-time') : `The raid ends after ${m.raidRoundCap} turns.`; el.appendChild(sub); }
  battlefield.appendChild(el);
  try{ vfx7End(kind, battlefield, ['A', 'B'].filter(sd=> m.players[sd === 'A' ? 1 : 2].hq && m.players[sd === 'A' ? 1 : 2].hq.hp <= 0).map(hqTileEl)); }catch(e){}
  try{ if(kind==='victory') Songbook.sting('victory'); else if(kind==='defeat') Songbook.sting('defeat'); }catch(e){}
  let tossMs = 0;
  if(m.winner===1 || m.winner===2) try{ tossMs = victoryParade(m.winner===1 ? 'rowMine' : 'rowEnemy') || 0; }catch(e){}
  if(m.winner===1 || m.winner===2) try{ const lose = document.getElementById(m.winner===1 ? 'rowEnemy' : 'rowMine');
    const moved = m.movedUids || new Set(); let n = 0;
    [...(lose ? lose.querySelectorAll('.board-card[data-uid]') : [])].forEach(c=>{ const u = c.getAttribute('data-uid'); if(n >= 3) return;
      if(Math.random() < (moved.has(String(u)) ? .2 : .85)){ const i = n++; setTimeout(()=> maybeEmote(u, 'loss', {el:c, force:true}), 600 + i*260); } }); }catch(e){}
  if(kind==='victory' && hasGsap()){
    const r = battlefield.getBoundingClientRect();
    const frag = document.createDocumentFragment(), leaves = [];
    for(let i=0;i<28;i++){
      const p = document.createElement('span'); p.className = 'end-confetti';
      p.textContent = ['🍂','🍁','✨','⭐','🌰'][i%5];
      p.style.left = '50%'; p.style.top = '50%'; p.style.transform = 'translate(-50%, -50%) scale(.4)';
      frag.appendChild(p);
      const ang = Math.random()*Math.PI*2, dist = 120 + Math.random()*Math.min(r.width, 520)*0.5;
      leaves.push([p, Math.cos(ang)*dist, Math.sin(ang)*dist*0.6 - 40, Math.random()*360-180, 1+Math.random()*.6, 900 + Math.random()*500]);
    }
    battlefield.appendChild(frag);
    leaves.forEach(([p, dx, dy, rot, sc, ms])=>{
      if(!p.animate){ p.remove(); return; }
      const tf = (e, y)=> `translate(-50%, -50%) translate(${(dx*e).toFixed(1)}px, ${(dy*e + y).toFixed(1)}px) rotate(${(rot*e).toFixed(1)}deg) scale(${(.4 + (sc - .4)*e).toFixed(2)})`;
      const total = 950 + 700, e = 1 - Math.pow(1 - Math.min(1, 950 / ms), 2);
      const a = p.animate([
        {offset:0, transform: tf(0, 0), opacity:1, easing:'cubic-bezier(.33,1,.68,1)'},
        {offset: 950 / total, transform: tf(e, 0), opacity:1, easing:'cubic-bezier(.55,.085,.68,.53)'},
        {offset:1, transform: tf(1, 90), opacity:0}], {duration: total, fill:'forwards'});
      a.onfinish = ()=> p.remove();
    });
  }
  const mult = Math.min(2, m.speedMult || 1);
  await sleep(Math.max(Math.round((m.endReason === 'forfeit' ? 1300 : 1400)/mult), tossMs - 300));
  el.classList.add('fight-sign-out');
  await sleep(220); el.remove();
}
function vfxKindOf(ev){
  return ev.type==='statusFx' ? ('statusFx:'+ev.kind) : ev.type;
}
function evNamesUid(e, u){
  if(!e) return false;
  if(String(e.uid) === u || String(e.targetUid) === u || String(e.attUid) === u || String(e.nearUid) === u || String(e.fromUid) === u || String(e.thrownBy) === u) return true;
  if(Array.isArray(e.uids) && e.uids.some(x=> String(x) === u)) return true;
  if(Array.isArray(e.placements) && e.placements.some(p=> p && String(p.uid) === u)) return true;
  return false;
}
function vis4AvalancheBeat(ev, base){
  if(!ev) return base;
  if(ev.type === 'avalanche'){ VIS4_AVA = {att: String(ev.attUid), hits: new Set((ev.hits||[]).map(String))}; return base; }
  if(!VIS4_AVA) return base;
  const same = String(ev.attUid) === VIS4_AVA.att && VIS4_AVA.hits.has(String(ev.targetUid));
  if(same && ((ev.type === 'statusFx' && ev.kind === 'avalancheWait') || ((ev.type === 'hit' || ev.type === 'evaded') && ev.ranged))) return Math.round(base * 0.3);
  if(ev.type !== 'death') VIS4_AVA = null;
  return base;
}
function tallyMatchStat(m, ev){
  if(!m || !ev || (ev.type!=='hit' && ev.type!=='hitHQ')) return;
  if(!m.statTally){ const t = computeMatchStatsFromLog(m.log); m.statTally = {totals: t.totals, perUnitRound: t.perUnitRound}; }
  addMatchStatHit(m.statTally.totals, m.statTally.perUnitRound, ev);
}
function computeMatchStats(m){
  if(m && m.statTally) return JSON.parse(JSON.stringify(m.statTally.totals));
  return computeMatchStatsFromLog(m && m.log).totals;
}
function avatarUnlockIds(){
  try{ return [...Registry.avatarCharacters().filter(c=>c.isUnlocked && c.unlocked).map(c=>'char:'+c.id), ...Registry.avatarTitles().filter(t=>t.isUnlocked && t.unlocked).map(t=>'title:'+t.id)]; }catch(e){ return []; }
}
function eng24DefeatAdviceOk(){ try{ const sp = FEATURE_SPOTS.find(x=> x.key === 'deck'); return tabOpen('deck') || (loadTutorialDone() && spotAvailable(sp, loadConquestProgress())); }catch(e){ return true; } }
function rankLessonHTML(m){
  return '';
  if(!m || m.mode !== 'conquest' || !m.conquestRankEarned || m.adminTest) return '';
  if(m._rankLesson === undefined){
    m._rankLesson = null;
    const r = m.conquestRankEarned, L = /^F+$/.test(r) ? null : RANK_LESSONS[r];
    const flags = loadDialogueFlags();
    if(L && !flags['rankLesson:' + r]){
      m._rankLesson = r;
      const ladder = ['A','S','SS','SSS'], at = ladder.indexOf(r);
      (at >= 0 ? ladder.slice(0, at + 1) : [r]).forEach(x=> setDialogueFlag('rankLesson:' + x, true));
    }
  }
  const r = m._rankLesson; if(!r) return '';
  const L = RANK_LESSONS[r];
  return `<div class="wl-rank-lesson ${L.cheer ? 'is-cheer' : ''}" role="status"><div><b>${L.cheer ? '🎉 ' : ''}${escapeHtml(L.t)}</b><p>${escapeHtml(L.d)}</p></div></div>`;
}
function res3FanHTML(tiles, kind){
  const order = [], by = new Map();
  (tiles || []).forEach(t=>{ if(!by.has(t.key)){ by.set(t.key, []); order.push(t.key); } by.get(t.key).push(t); });
  const groups = order.map(k=>{ const g = by.get(k), n = g.length;
    if(n === 1) return `<div class="res3-g">${g[0].html}</div>`;
    const behind = Math.min(n - 1, 3), copy = g[0].copy || '';
    return `<div class="res3-g is-stack" style="--c:${behind}" role="group" aria-label="${escapeAttr(g[0].name + ' ×' + n)}">${Array.from({length: behind}, (_, i)=> `<div class="res3-copy" style="--k:${behind - i}" aria-hidden="true">${copy}</div>`).join('')}${g[0].html}<b class="res3-n" aria-hidden="true">×${n}</b></div>`; });
  return `<div class="rw-cards res3-fan res3-fan-${kind}" style="--g:${groups.length}">${groups.join('')}</div>`;
}
function rewardCardsReveal(){
  const unlocks = [...document.querySelectorAll('.rw-card.is-unlock')], seen = [...document.querySelectorAll('.rw-card.is-seen')];
  if(!unlocks.length && !seen.length && !document.querySelector('.rw-card.res3-nest-card')) return;
  const rich = hasGsap() && fxAtLeast('low') && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  if(!rich){ unlocks.forEach(c=>{ c.classList.add('unlocked'); if(c.classList.contains('is-first-seen')) c.classList.add('shown'); }); seen.forEach(c=> c.classList.add('shown')); document.querySelectorAll('.rw-card.res3-nest-card').forEach(c=> c.classList.add('res3-popped')); return; }
  const splash = (card, text, cls)=>{
    const sp = document.createElement('span'); sp.className = 'rw-splash ' + cls; sp.innerHTML = `<i></i>${text ? `<b>${text}</b>` : ''}`; card.appendChild(sp);
    gsap.fromTo(sp.querySelector('i'), {scale:.2, opacity:.95}, {scale:2.1, opacity:0, duration:.75, ease:'power2.out'});
    const t = sp.querySelector('b'); if(t) gsap.timeline().fromTo(t, {scale:1.8, opacity:0, rotation:-8}, {scale:1, opacity:1, rotation:-4, duration:.35, ease:'back.out(2.2)'}).to(t, {opacity:0, y:-10, duration:.35, delay:.75});
    setTimeout(()=> sp.remove(), 1700);
  };
  const nCards = unlocks.length + seen.length, pace = nCards >= 3 ? 0.7 : nCards === 2 ? 0.85 : 1;
  let t0 = 0.55 * pace;
  unlocks.forEach((card, i)=>{
    const lock = card.querySelector('.rw-lock'), at = t0 + i*0.9*pace;
    gsap.set(card.querySelector('.card-tile'), {filter:'grayscale(.8) brightness(.7)'});
    const tl = gsap.timeline({delay:at}); tl.timeScale(1/pace);
    tl.add(()=>{ splash(card, 'Card unlocked!', 'is-unlock'); try{ SoundKit.newCard(); }catch(e){} });
    if(lock) tl.to(lock, {rotation:-14, duration:.06, repeat:5, yoyo:true, ease:'sine.inOut'}, .1)
      .add(()=>{ lock.classList.add('broken'); try{ SoundKit.lockBreak && SoundKit.lockBreak(); }catch(e){} lockShards(lock); }, .5);
    tl.to(card.querySelector('.card-tile'), {filter:'grayscale(0) brightness(1.35)', duration:.25, ease:'power2.out'}, .5)
      .to(card.querySelector('.card-tile'), {filter:'grayscale(0) brightness(1)', duration:.4, ease:'power1.out', clearProps:'filter'}, .75)
      .fromTo(card, {scale:1}, {scale:1.08, duration:.18, yoyo:true, repeat:1, ease:'power2.out', clearProps:'scale'}, .5)
      .add(()=>{ card.classList.add('unlocked'); if(card.classList.contains('is-first-seen')) card.classList.add('shown'); }, .8);
  });
  t0 += (unlocks.length*0.9 + (unlocks.length ? 0.3 : 0)) * pace;
  const nests = [...document.querySelectorAll('.rw-card.res3-nest-card')];
  nests.forEach((card, i)=>{
    const at = t0 + i*1.1*pace, rays = document.createElement('span'); rays.className = 'res3-nest-rays'; rays.setAttribute('aria-hidden', 'true'); card.prepend(rays);
    gsap.set(card, {scale:.6, opacity:0, y:14});
    gsap.timeline({delay:at})
      .to(card, {opacity:1, y:0, scale:1.14, duration:.42, ease:'back.out(2.4)'})
      .add(()=>{ card.classList.add('res3-popped'); splash(card, card.classList.contains('is-baby') ? TX('results.res3-baby-pop') : TX('results.res3-egg-pop'), 'is-unlock res3-nest-splash'); try{ SoundKit.unlockChime ? SoundKit.unlockChime() : SoundKit.quick && SoundKit.quick(); }catch(e){} })
      .to(card, {scale:1, duration:.5, ease:'elastic.out(1, .5)', clearProps:'scale,y'});
  });
  t0 += nests.length ? (nests.length*1.1 + 0.2) * pace : 0;
  const sp = pace * 0.65;
  seen.forEach((card, i)=>{
    const at = t0 + i*0.7*sp;
    gsap.timeline({delay:at}).timeScale(1/sp)
      .add(()=>{ splash(card, '', 'is-seen'); card.classList.add('shining'); try{ SoundKit.trigger && SoundKit.trigger(); }catch(e){} })
      .add(()=>{ card.classList.add('shown'); }, .45)
      .add(()=> card.classList.remove('shining'), 1.1);
  });
}
function chest1Item(html, rarity, n, label, card){ return {card: card || '', isNew: !!card && (myCardCopies[card] || []).length <= 1 && !myCardDupsLifetime[card], html, n: n || 0, color: rarityStops(rarity || 'common')[0], tier: chest1Tier(rarity), rank: roadRarityStep(rarity), label: label || ''}; }
function chest1NodeOf(m){ return m.conquestNode && ((findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId) || {}).node || m.conquestNode); }
function sk3Snap(c){ const o = {}; if(c) ['silenced', 'stymied', 'exhaust', 'petrifyLeft', 'grounded', 'stench'].forEach(k=>{ if(c[k] > 0) o[k] = c[k]; }); return o; }
function battleLogSync(log){
  if(!log || !log.clientHeight) return;
  if(battleLogPinned && log._setTop != null && log.scrollTop < log._setTop - 2 && !battleLogAtBottom(log)) battleLogPinned = false;
  else if(!battleLogPinned && battleLogAtBottom(log)) battleLogPinned = true;
  if(!battleLogPinned && log._setTop != null) battleLogScrollTop = log.scrollTop;
}
function animMs(){
  const mult = (matchState && matchState.speedMult) || 1;
  const sd = (ms, floor)=> Math.max(floor||40, Math.round(ms/mult));
  const k2 = typeof ANIM2_NOW !== 'undefined' && ANIM2_NOW ? ANIM2_K : {windup: 1, strike: 1};
  return { windup: sd(390*k2.windup, 50*k2.windup), strike: sd(570*k2.strike, 70*k2.strike), projectile: sd(690,70), impactPad: sd(180,30), death: sd(Math.round((sharpBoard() ? 320 : 480) * (typeof fxStyle === 'function' && fxStyle() === 'minimal' ? 0.6 : 1)),120) };
}
function pushNeighborCards(el, opts){
  opts = opts || {};
  if(!hasGsap() || !el) return;
  const row = el.closest('.board-row'); if(!row) return;
  const cards = [...row.querySelectorAll('.board-card[data-uid]')];
  const idx = cards.indexOf(el);
  const mult = (matchState && matchState.speedMult) || 1;
  const dist = opts.distance || 8;
  const dur = Math.max(.06, (opts.durationMs||220)/mult/1000);
  const shove = (target, dir)=>{
    const shoveUid = target.getAttribute && target.getAttribute('data-uid');
    if(shoveUid && flippingEls.has(shoveUid)) return;
    gsap.killTweensOf(target, 'x');
    if(shoveUid) shovedUids.add(shoveUid);
    gsap.timeline({
      onComplete: ()=>{ if(shoveUid) shovedUids.delete(shoveUid); settleRestPose(target);   },
    })
      .to(target, {x: dir*dist, duration:dur*0.42, ease:'power2.out'})
      .to(target, {x:0, duration:dur*0.7, ease:'back.out(2.4)', clearProps:'x'});
  };
  if(idx>0) shove(cards[idx-1], -1);
  if(idx>=0 && idx<cards.length-1) shove(cards[idx+1], 1);
}
function handFlightProxy(el, uid, origin){
  if(!el || !origin || !hasGsap() || reducedMotion() || playGoTo()) return false;
  const tile = el.querySelector('.card-tile'); if(!tile) return false;
  try{ applySkinClasses(el); }catch(e){}
  const w0 = tile.offsetWidth, h0 = tile.offsetHeight; if(!w0 || !h0) return false;
  const leader = !!origin.leader, fl = handFlightSec(leader);
  const p = tile.cloneNode(true); p.removeAttribute('id'); p.querySelectorAll('[id]').forEach(n=> n.removeAttribute('id'));
  p.classList.remove('holo-active', 'holo-tilt'); p.classList.add('hand-flight-proxy'); p.setAttribute('aria-hidden', 'true');
  [['position','fixed'], ['left','0'], ['top','0'], ['margin','0'], ['width', w0 + 'px'], ['height', h0 + 'px'], ['box-sizing','border-box'], ['pointer-events','none'], ['z-index','1300'], ['transition','none'], ['animation','none']]
    .forEach(([k, v])=> p.style.setProperty(k, v, 'important'));
  document.body.appendChild(fxShown(p));
  let back = null; if(origin.flip){ back = document.createElement('div'); back.className = 'ally-card-back'; back.setAttribute('aria-hidden', 'true'); p.appendChild(back); }
  let trailAt = 0;
  const s0 = origin.w ? Math.max(.4, Math.min(1.6, origin.w / w0)) : .7, r0 = origin.rotate != null ? origin.rotate : (Math.random()*14 - 7);
  const key = String(uid), land = leader ? 1.16 : 1.08;
  let last = tile.getBoundingClientRect(), cur = el;
  handFlightsLive.add(key);
  const st = {k:0};
  const hide = c=>{ if(c && c.style.visibility !== 'hidden') c.style.visibility = 'hidden'; };
  const place = ()=>{
    const c = boardCardEl(uid); if(c && c !== cur){ if(cur) cur.style.visibility = ''; cur = c; } hide(cur);
    const ct = cur && cur.isConnected && cur.querySelector('.card-tile'); if(ct){ const q = ct.getBoundingClientRect(); if(q.width) last = {left:q.left + q.width/2 - q.width*land/2, top:q.top + q.height/2 - q.height*land/2, width:q.width*land, height:q.height*land}; }
    const k = st.k, tx = last.left + last.width/2, ty = last.top + last.height/2, s1 = last.width / w0;
    const x = origin.x + (tx - origin.x)*k, y = origin.y + (ty - origin.y)*k - (leader ? Math.sin(Math.max(0, Math.min(1, k))*Math.PI)*28 : 0);
    gsap.set(p, {x: x - w0/2, y: y - h0/2, scale: s0 + (s1 - s0)*k, rotation: r0*(1 - Math.max(0, Math.min(1, k))), transformOrigin:'50% 50%', opacity: origin.fadeIn ? Math.max(0, Math.min(1, k / origin.fadeIn)) : 1});
    if(back){ const f = Math.max(0, Math.min(1, (k - 0.3) / 0.3)), sc = s0 + (s1 - s0)*k;
      gsap.set(p, {scaleX: sc * Math.max(0.04, Math.abs(Math.cos(f * Math.PI))), scaleY: sc}); back.style.opacity = f < 0.5 ? '1' : '0'; }
    if(origin.trail && k > 0.04 && k < 0.97){ const now = performance.now(); if(now - trailAt > 34){ trailAt = now; allyTrailDot(x, y); } }
  };
  let done = false; const gone = landed=>{ if(done) return; done = true; try{ gsap.killTweensOf(st); }catch(e){} p.remove(); handFlightsLive.delete(key);
    const c = boardCardEl(uid) || cur; if(!c) return; c.style.visibility = '';
    if(!landed || !c.isConnected) return;
    const t = c.querySelector('.card-tile'); if(t){ const sq = gsap.fromTo(t, {scale:land}, {scale:1, duration: leader ? .32 : .2, ease: leader ? 'back.out(5)' : 'back.out(4)', clearProps:'scale'});
      handFlightDue.set(key + ':squash', {due: performance.now() + (leader ? 320 : 200) + 250, land: ()=>{ try{ if(sq.progress() < 1){ sq.progress(1); return true; } }catch(e){} return false; }, squash: true}); }
    try{ playLandingImpact(uid); playHandSummonGlow(uid); if(leader) pushNeighborCards(c, {distance:16, durationMs:300}); if(origin.dust) impactDust(c); }catch(e){} };
  place();
  const tw = gsap.to(st, {k:1, duration:fl, paused:true, ease: leader ? 'back.in(1.6)' : (sharpBoard() ? 'power3.in' : 'power2.in'), onUpdate:place, onComplete:()=>{ place(); gone(true); }});
  handFlightDue.set(key, {due: performance.now() + 1500 + fl*1000 + 250, land: ()=>{ if(done) return; st.k = 1; try{ place(); }catch(e){} gone(true); }});
  armOnFrames(()=>{ if(done) return; try{ tw.play(0); }catch(e){} const f = handFlightDue.get(key); if(f) f.due = performance.now() + fl*1000 + 250; });
  setTimeout(()=>{ handFlightDue.delete(key); gone(false); }, 1500 + fl*1000 + 800);
  return true;
}
function bossRowPlayFx(uid, i){
  const lvl = (typeof fxLevel === 'function') ? fxLevel() : 'high'; if(lvl === 'none' || typeof document === 'undefined') return;
  const el = boardCardEl(uid); if(!el) return;
  if(reducedMotion() || lvl === 'low' || !hasGsap()){ const t = el.querySelector('.card-tile') || el; t.style.transition = 'opacity .22s ease-out'; t.style.opacity = '0';
    requestAnimationFrame(()=> requestAnimationFrame(()=>{ t.style.opacity = ''; setTimeout(()=>{ t.style.transition = ''; }, 260); })); return; }
  const re = document.getElementById('rowEnemy'), r = re ? re.getBoundingClientRect() : null; if(!r) return;
  const tile = el.querySelector('.card-tile'), w = tile ? tile.getBoundingClientRect().width * 0.6 : 0;
  el.style.visibility = 'hidden';
  setTimeout(()=>{ const c = boardCardEl(uid) || el; if(!handFlightProxy(c, uid, {x: r.left + r.width/2 + (i ? 30 : -30), y: Math.max(-60, r.top - 150), kind:'hand', w: w || null, rotate: i ? 8 : -8})) c.style.visibility = ''; }, 90 * (i + 1));
}
function playHandSummonGlow(uid){
  const el = boardCardEl(uid); if(!el) return;
  const ring = document.createElement('div');
  ring.className = 'fx-burst summon-glow-ring';
  el.appendChild(ring);
  setTimeout(()=> ring.remove(), 520);
  ['-16%','116%'].forEach((left, i)=>{
    const spark = document.createElement('div');
    spark.className = 'fx-burst summon-spark';
    spark.textContent = '✨';
    spark.style.left = left;
    spark.style.animationDelay = (i*40)+'ms';
    el.appendChild(spark);
    setTimeout(()=> spark.remove(), 560);
  });
}
function pl2BrambleTile(el){ return el && (el.classList.contains('card-tile') ? el : (el.querySelector('.card-tile') || el)); }
function bugCrawlVfx(el, o){
  o = o || {}; if(!el || !el.isConnected || reducedMotion() || !fxAtLeast('med') || !el.animate) return;
  const r = ui23Rect(el.getBoundingClientRect()); if(!r) return;
  const host = fxHostAt(el, 1100, r), n = Math.min(10, o.n || 9), cx = r.width/2, cy = r.height*.55;
  for(let i = 0; i < n; i++){ const b = document.createElement('i'); b.className = 'fx6-bug'; host.appendChild(b);
    const a = i/n*6.283 + Math.random()*.7, R = r.width*(.38 + Math.random()*.32), x1 = cx + Math.cos(a)*R, y1 = cy + Math.sin(a)*R*.8;
    const a2 = a + (Math.random() - .5)*2.2, L = r.width*(.12 + Math.random()*.16), x2 = x1 + Math.cos(a2)*L, y2 = y1 + Math.sin(a2)*L;
    const a3 = a2 + (Math.random() - .5)*2.2, x3 = x2 + Math.cos(a3)*L*.8, y3 = y2 + Math.sin(a3)*L*.8, deg = v=> Math.round(v*57.3 + 90);
    const f = (x, y, h, op, sc)=> ({transform:`translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${deg(h)}deg) scale(${sc})`, opacity:op});
    b.animate([Object.assign(f(cx, cy, a, 0, .5), {easing:'ease-out'}), Object.assign(f(x1, y1, a, 1, 1), {offset:.28, easing:'linear'}), Object.assign(f(x2, y2, a2, 1, 1), {offset:.58}), Object.assign(f(x3, y3, a3, 0, .9), {offset:1})],
      {duration:900, delay:i*10, fill:'forwards'}); }
}
function hasteStreakVfx(el){ fx7Run(el, 900, (add, r, dir)=>{ add('rim', '--c:#ffe27a;', [{opacity:0}, {opacity:.8, offset:.2}, {opacity:0}], {still:true, ms:550, peak:.6});
  for(let i = 0; i < 6; i++){ const h = r.height*(.3 + (i % 3)*.1), y0 = dir > 0 ? -h : r.height;
    add('streak', `left:${r.width*(.1 + i*.15)}px; top:0; height:${h}px;`, [{transform:`translateY(${y0 + (dir > 0 ? -h*.2 : h*.2)}px)`, opacity:0}, {opacity:.9, offset:.3}, {transform:`translateY(${dir > 0 ? r.height : -h}px)`, opacity:0}], {ms:420, delay:(i*53) % 160, ease:'ease-in'}); } }); }
function fx9GuardUp(c){ return !!c && !(c.wait > 0) && !c.stunned && !(c.frozen > 0) && !(c.asleep > 0) && !(c.playingDead != null && c.playingDead !== false) && !c.petrified && !(c.bound > 0) && !c.chained && !c.hibernating && c.diveAloft == null; }
function fx9GuardSync(el, c){
  if(!el || !c || !el.classList.contains('has-guard')) return; const up = fx9GuardUp(c); fx9GuardMem(c, up);
  if(up === !el.classList.contains('guard-down')) return;
  clearTimeout(el._fx9GpT); el.classList.remove('gp-rise', 'gp-fall'); el.classList.toggle('guard-down', !up);
  if(fxLevel() === 'none') return; void el.offsetWidth; el.classList.add(up ? 'gp-rise' : 'gp-fall'); el._fx9GpT = setTimeout(()=> el.classList.remove('gp-rise', 'gp-fall'), 650);
}
function afterSettle(uid, fn){ const el0 = boardCardEl(uid), r0 = el0 ? ui23Rect(el0.getBoundingClientRect()) : null, row0 = el0;
  setTimeout(()=>{ const el = boardCardEl(uid), r = el && ui23Rect(el.getBoundingClientRect()); if(r) fn(el, r); else if(r0) fn(null, r0, row0); }, 60); }
function ui23Rect(r){ return r && r.width > 0 && r.height > 0 ? r : null; }
function fix3GsapBatch(el, start){
  fix3GsapQueue.push([el, start]); if(fix3GsapQueue.length > 1) return;
  const flush = ()=>{ const q = fix3GsapQueue.splice(0); fix3GsapPrime(q.map(x=> x[0])); q.forEach(([e, fn])=>{ try{ if(e.isConnected) fn(e); }catch(err){} }); };
  if(typeof queueMicrotask === 'function') queueMicrotask(flush); else Promise.resolve().then(flush);
}
function dnFitBatch(el, f, place){
  dnFitQueue.push([el, f, place]); if(dnFitQueue.length > 1) return;
  const flush = ()=>{ const q = dnFitQueue.splice(0), m = q.map(([e, n])=>{ try{ return n.isConnected ? [e.offsetWidth || e.getBoundingClientRect().width, n.offsetWidth] : null; }catch(err){ return null; } });
    q.forEach(([e, n, go], i)=>{ try{ if(m[i]) go(m[i][0], m[i][1]); }catch(err){} }); };
  if(typeof queueMicrotask === 'function') queueMicrotask(flush); else Promise.resolve().then(flush);
}
function battleNoticeClear(){ clearTimeout(BN.t); BN.q = []; BN.cur = null; document.querySelectorAll('.bn-host').forEach(e=> e.remove()); }
function updateEnemyHandCount(m){
  const el = document.getElementById('enemyHandCount'); if(!el || !m || !m.players || !m.players[2]) return;
  const n = (m.players[2].hand || []).length, txt = `${n} 🃏`; if(EmojiStyle.textOf(el) === txt) return;
  el.textContent = txt; el.classList.toggle('is-zero', !n); el.title = `Cards in the enemy's hand: ${n}`; el.setAttribute('aria-label', `Enemy hand: ${n} card${n===1?'':'s'}`);
  el.classList.remove('ehc-bump'); void el.offsetWidth; el.classList.add('ehc-bump');
}
function resourceGainVfx(fromRect, gains){
  if(!fromRect || !gains || !gains.length) return;
  gains.forEach((g, i)=>{
    setTimeout(()=>{
      const pillEl = document.getElementById(g.pillId);
      if(pillEl){
        pillEl.classList.remove('bing'); void pillEl.offsetWidth;
        pillEl.classList.add('bing');
        setTimeout(()=> pillEl.classList.remove('bing'), 400);
        floatText(pillEl, `+${g.amount}`, 'quick');
        flyBetweenRects(fromRect, pillEl.getBoundingClientRect(), g.glyph);
      }
    }, i*100);
  });
}
function deckCardClick(e, id, counts, poolSel, deckListSel, onChange, enforceRarityLimit){
  const remove = !!e.shiftKey;
  if(remove && (counts[id]||0)<=0) return;
  const poolTileEl = document.querySelector(`${poolSel} [data-defid="${id}"]`);
  const chipEl = document.querySelector(`${deckListSel} [data-defid="${id}"]`);
  const deckListEl = document.querySelector(deckListSel);
  if(!remove && enforceRarityLimit){
    if(id === myLeaderId){ const el = poolTileEl || chipEl; denyShake(el); if(el) floatText(el, '👑 Your leader', 'debuff'); return; }
    const owned = ownedCopiesOf(id);
    if(owned !== Infinity && (counts[id]||0) >= owned){ const el = poolTileEl || chipEl; denyShake(el); if(el) floatText(el, _t('You own {n}', {n:owned}), 'debuff'); return; }
    const def = getCardDefs()[id];
    if(def && editionCapReached(counts, id, getCardDefs())){
      const el = poolTileEl || chipEl;
      denyShake(el); if(el) floatText(el, _t('Max {n} per deck', {n:maxCopiesForRarity(def.rarity)}), 'debuff');
      try{ fxHook('deckFull', el); }catch(e){}
      try{ vis4CapTip(id, counts, deckListSel); }catch(e){}
      return;
    }
    { const rb = deckRankBlockFor(counts, id, getCardDefs(), deckLeaderIds());
      if(rb){ const el = poolTileEl || chipEl; denyShake(el); if(el) floatText(el, deckRankLimitText(rb), 'debuff'); try{ fxHook('deckFull', el); }catch(e){} return; } }
  }
  const fromRect = (remove ? chipEl : poolTileEl) ? (remove ? chipEl : poolTileEl).getBoundingClientRect() : null;
  const toRectFallback = remove ? (poolTileEl && poolTileEl.getBoundingClientRect()) : ((chipEl||deckListEl) && (chipEl||deckListEl).getBoundingClientRect());
  counts[id] = Math.max(0, (counts[id]||0) + (remove?-1:1));
  onChange();
  if(fromRect && toRectFallback){
    const defs = getCardDefs();
    flyBetweenRects(fromRect, toRectFallback, (defs[id]&&defs[id].icon)||'🌰');
  }
  try{ fxHook('deckCardMoved', id, remove, poolSel, deckListSel); }catch(e){}
  if(!remove && enforceRarityLimit) try{ vis4CapTip(id, counts, deckListSel); }catch(e){}
}
function vis4CapTip(id, counts, listSel){
  const defs = getCardDefs(), d = defs[id]; if(!d || !counts || !editionCapReached(counts, id, defs)) return;
  const cap = Math.min(maxCopiesForRarity(((defs[editionRootId(d)] || d).rarity)), maxCopiesForRarity(d.rarity));
  const rare = cap < maxCopiesForRarity('common'), key = rare ? 'vis4-cap-rare' : 'vis4-cap';
  if(coachSeen.has(key) || coachOpen) return;
  const find = ()=> document.querySelector(`${listSel} [data-defid="${id}"]`) || document.querySelector(listSel);
  setTimeout(()=>{ const el = find(); if(!el || coachSeen.has(key) || coachOpen) return; markCoachSeen(key);
    showCoachTip({id: key, text: TX(rare ? 'ui.vis4-cap-tip-rare' : 'ui.vis4-cap-tip', {n: cap}), anchor: find}, el); }, 120);
}
function flashShield(el){
  if(!el) return;
  SoundKit.shield();
  const s = document.createElement('div');
  s.className = 'shield-flash';
  s.textContent = '🛡';
  el.appendChild(s);
  setTimeout(()=> s.remove(), 650);
}
function dnCritTint(cls){
  if(!cls) return null; if(cls in dnCritTintCache) return dnCritTintCache[cls];
  let out = null;
  try{ const p = document.createElement('div'); p.className = 'dmg-float ' + cls; p.style.cssText = 'position:fixed; left:-999px; top:-999px; visibility:hidden;';
    document.body.appendChild(p); const cs = getComputedStyle(p), g1 = cs.getPropertyValue('--g1').trim(), g2 = cs.getPropertyValue('--g2').trim(), edge = cs.getPropertyValue('--edge').trim(); p.remove();
    if(g2) out = {g1: dnCritShift(g1 || g2, cls), g2: dnCritShift(g2, cls), edge, glow: g2};   }catch(e){}
  return (dnCritTintCache[cls] = out);
}
function killFeedOf(defId){
  const e = ((getCardDefs()[defId] || {}).effects) || {};
  if(Array.isArray(e.triggers) && e.triggers.some(t=> t && t.on === 'onKill')) return 'trigger';
  return (e.momentum || e.midas || e.slashBurn) ? 'skill' : null;
}
function cleaveSlots(evL, evM, evR){
  const Mel = evM && boardCardEl(evM.targetUid); if(!Mel) return null;
  const c = el=>{ const r = el.getBoundingClientRect(); return {x:r.left + r.width/2, y:r.top + r.height/2, w:r.width, h:r.height}; };
  const mc = c(Mel), row = Mel.parentElement, sib = d=>{ const e = d < 0 ? Mel.previousElementSibling : Mel.nextElementSibling; return e && e.classList.contains('board-card') ? e : null; };
  const side = (ev, d)=>{ const t = ev && ev.targetUid!=null ? boardCardEl(ev.targetUid) : null;
    const el = (t && t.parentElement === row) ? t : sib(d);
    if(el){ const p = c(el); if(p.w > 4 && Math.abs(p.y - mc.y) < mc.h*0.5) return p; }
    return {x:mc.x + d*(mc.w + 8), y:mc.y, w:mc.w, h:mc.h}; };
  return [side(evL, -1), mc, side(evR, 1)];
}
function upkeepHoldMs(events, m){
  let ms = 0;
  (events || []).forEach(ev=>{ if(!ev || ev.type === 'draw') return;
    ms = Math.max(ms, (ev.type === 'hit' || ev.type === 'hitHQ') ? (fightSafe(()=> eighthHitAtMs(ev)) || 600) + 360 : ev.type === 'wave' ? 1250
      : ev.type === 'fieldTick' && ev.field === 'scorched' ? GROUND_BOIL_MS : ev.type === 'fieldTick' && ev.uid != null ? 900 : 650); });
  const mult = (m && m.speedMult) || 1;
  const sweep = (events || []).some(ev=> ev && ev.type === 'fieldTick' && (ev.field === 'wildfireSweep' || ev.field === 'scorchedSweep')) ? scorchSweepMs(m) + Math.round(450 / mult) : 0;
  const gap = fieldGapMaxMs(events, m);
  return ms ? Math.max(sweep, Math.max(120, Math.round(Math.min(1600, ms) / mult)) + gap) : 0;
}
function raidTideEv(ev){ return !!ev && (ev.type === 'tide' || (ev.type === 'fieldTick' && (ev.field === 'crushingDepths' || ev.field === 'crushingHit'))); }
function fieldGapStamp(events, m){
  const seen = {}, mult = Math.max(1, (m && m.speedMult) || 1);
  (events || []).forEach(ev=>{ if(!ev || ev.type !== 'fieldTick' || ev.uid == null || /Sweep$/.test(ev.field || '')) return;
    if(!(Number(ev.dmg) > 0) && !(Number(ev.roll) > 0)) return;
    const k = String(ev.uid), n = seen[k] || 0; seen[k] = n + 1; ev._fxGap = n ? Math.round(n * FIELD_GAP_MS / mult) : 0; });
  return events;
}
function groundBoilVfx(ev){
  const el0 = boardCardEl(ev.uid), r0 = el0 ? el0.getBoundingClientRect() : null; if(!r0) return;
  const still = reducedMotion() || !fxAtLeast('low');
  const host = fxHostAt(el0, GROUND_BOIL_MS + 900, r0);
  if(!still){ const b = document.createElement('div'); b.className = 'ground-boil'; b.setAttribute('aria-hidden', 'true');
    b.innerHTML = '<i class="gb-pool"></i>' + [0, 1, 2, 3, 4, 5].map(k=> '<i class="gb-bub" style="--k:' + k + '"></i>').join('') + '<i class="gb-haze"></i>';
    host.appendChild(b); setTimeout(()=> b.remove(), GROUND_BOIL_MS + 200); }
  try{ SoundKit.fireIgnite ? SoundKit.fireIgnite() : SoundKit.boom && SoundKit.boom(); }catch(e){}
  setTimeout(()=>{ try{ dnFloat(host, ev.dmg, {type:'heat', mods: ev.mods, fit:true}); }catch(e){}
    const el = boardCardEl(ev.uid); if(el){ el.classList.add('erupt-hit'); setTimeout(()=> el.classList.remove('erupt-hit'), 700); try{ updateCardHpDisplay(ev.uid); }catch(e){} } }, still ? 0 : 380);
}
function fix3StandIn(t){ try{ const r = t.getBoundingClientRect(); if(!r.width) return null; const p = document.createElement('div'); p.className = 'fix3-portal-standin'; p.setAttribute('aria-hidden', 'true');
  p.style.cssText = `position:fixed; left:${r.left}px; top:${r.top}px; width:${r.width}px; height:${r.height}px; pointer-events:none; z-index:1;`; document.body.appendChild(p);
  setTimeout(()=> p.remove(), 1600); return p; }catch(e){ return null; } }
function eighthHitAtMs(ev){
  { const lb = lightningBoltOf(ev); if(lb) return lb.ms; }
  const am = animMs(), pa = matchState && matchState.pendingArrow;
  if(ev._cleave) return am.windup;
  { const q = quickImpactMs(ev); if(q != null) return q; }
  { const c = castleShotMs(ev); if(c != null) return c; }
  if(ev.ranged && pa && String(pa.uid) === String(ev.attUid)) return Math.round(am.windup*0.6) + arrowFlightMs();
  return ev.ranged ? am.windup + am.projectile : am.windup + am.impactPad;
}
function w2StatusBadges(c, badges){
  try{ en4StatusBadges(c, badges); }catch(e){}
  try{ en5StatusBadges(c, badges); }catch(e){}
  try{ en6StatusBadges(c, badges); }catch(e){}
  try{ sk3StatusBadges(c, badges); }catch(e){}
  try{ giStatusBadges(c, badges); }catch(e){}
  try{ sk1StatusBadges(c, badges); }catch(e){}
  try{ sknew1StatusBadges(c, badges); }catch(e){}
  try{ sk2StatusBadges(c, badges); }catch(e){}
  if(c.constricted>0){ const t36 = escapeAttr(TX('ui.eng36-constricted-pip')); badges.push(`<span class="abadge constricted" title="${t36}" aria-label="${t36}">🐍</span>`); }
  if(c.bound>0) badges.push(`<span class="abadge bound" title="Bound: can't attack for ${c.bound} more round${c.bound === 1 ? '' : 's'}">🪢${c.bound}</span>`);
  if(c.pinDown>0) badges.push(`<span class="abadge pinned" title="${escapeAttr(TX('ui.e14-stn-pinned') + ': ' + TX('ui.e14-ls-pinned'))}">📌</span>`);
  if(c.lassoed>0) badges.push(`<span class="abadge lassoed" title="${escapeAttr(TX('ui.eng15-stn-lassoed') + ': ' + TX('ui.eng15-ls-lassoed'))}">➰</span>`);
  if(c.webbed>0) badges.push(`<span class="abadge webbed" title="Webbed: can't dodge or move for ${c.webbed} more round${c.webbed === 1 ? '' : 's'}">🕸️${c.webbed}</span>`);
  if(c.toxin>0) badges.push(`<span class="abadge toxin" title="Toxin: ${c.toxin} damage every round; it never wears off and can't be cured">☣️${c.toxin}</span>`);
  if(c.invisible>0) badges.push(`<span class="abadge invisible" title="Invisible: attacks and enemy skills can't find it until it attacks">🫥</span>`);
  if(c.invincible>0) badges.push(`<span class="abadge invincible" title="Invincible: takes no damage this round">🌟</span>`);
  try{ const tn = matchState && matchState.engine && matchState.engine.turnNo ? matchState.engine.turnNo() : null; if(c.frightRound != null && c.frightRound === tn) badges.push(`<span class="abadge frightened" title="Frightened: it won't attack this round (Haunted)">👻</span>`); }catch(e){}
  if(c.consterned > 0) badges.push(`<span class="abadge consterned" title="Consternation: it lost ${c.consterned}/${c.consterned} in the hand, for good">😰</span>`);
}
function vis5HzDisarm(ev, el){
  try{ const m = matchState, k = ev.pid + ':s' + ev.slot, e = m && m.vis5Hz && m.vis5Hz[k]; if(e){ delete e.h[ev.kind]; if(!Object.keys(e.h).length) delete m.vis5Hz[k]; }
    const cell = w2CellEl(ev.pid, ev.slot);
    [el, cell].forEach(host=>{ if(!host) return; host.querySelectorAll('.w2-hazard-mark.' + ev.kind).forEach(x=> x.remove()); if(ev.kind === 'trap') host.querySelectorAll('.vis3-trap-ring').forEach(x=> x.remove()); });
  }catch(e){}
}
function eqLogText(ev, nm){
  switch(ev.type){
    case 'equip': return ev.pending ? {cls:'gold', text: TX('ui.eq-log-equip-pending', {unit: nm(ev.defId), item: nm(ev.equipDefId)})} : null;
    case 'equipReady': return {cls:'gold', text: TX('ui.eq-log-equip-ready', {unit: nm(ev.defId), item: nm(ev.equipDefId), a: ev.attack, h: ev.health})};
    case 'equipLaid': return {cls:'', text: TX('ui.eq-log-laid', {side: sideLabel(ev.side), item: nm(ev.equipDefId)})};
    case 'equipDrop': return {cls:'', text: TX('ui.eq-log-drop', {item: nm(ev.equipDefId), unit: nm(ev.fromDefId)})};
    case 'floorSet': return ev.hidden && tiles1Hidden(ev.side === 'B' ? 2 : 1) ? {cls:'', text:''} : {cls:'', text: ev.rounds == null ? TX('ui.tiles1-log-set-all', {icon: EQ_FLOOR_ICON[ev.kind] || '⚠️', side: sideLabel(ev.side), kind: (EQ_KIND_NAME[ev.kind] || EQ_KIND_NAME.rubble)()}) : TX('ui.eq-log-floor-set', {icon: EQ_FLOOR_ICON[ev.kind] || '⚠️', side: sideLabel(ev.side), kind: (EQ_KIND_NAME[ev.kind] || EQ_KIND_NAME.rubble)(), r: ev.rounds})};
    case 'floorTick': { const icon = EQ_FLOOR_ICON[ev.kind] || '⚠️', unit = nm(ev.defId), kind = (EQ_KIND_NAME[ev.kind] || EQ_KIND_NAME.rubble)();
      if(ev.action === 'status') return {cls:'', text: ev.status === 'wet' ? TX('ui.tiles1-log-wet', {icon, unit, kind}) : TX('ui.tiles1-log-confused', {icon, unit, kind})};
      if(ev.action === 'wait') return {cls:'', text: TX('ui.tiles1-log-wait', {icon, unit, kind, n: ev.wait})};
      return ev.dmg != null ? {cls:'', text: TX('ui.eq-log-tick-dmg', {icon, unit, n: ev.dmg, kind})} : {cls:'poison', text: TX('ui.eq-log-tick-poison', {icon, unit, n: ev.poison || ev.bleed || 0, kind})}; }
    case 'floorSlide': return {cls:'', text: TX('ui.eq-log-slide', {unit: nm(ev.defId)})};
    case 'floorEnd': return {cls:'', text: ev.why === 'wind' ? TX('ui.tiles1-log-wind', {kind: (EQ_KIND_NAME[ev.kind] || EQ_KIND_NAME.rubble)()}) : TX('ui.eq-log-end', {icon: EQ_FLOOR_ICON[ev.kind] || '⚠️', kind: (EQ_KIND_NAME[ev.kind] || EQ_KIND_NAME.rubble)()})};
  }
  return null;
}
function tiles1UnitAt(pid, slot){ const m = matchState, pl = m && m.players && m.players[pid]; if(!pl || !pl.row) return null; return [...pl.row.left, ...pl.row.center, ...pl.row.right].find(c=> c && !c.gap && c.hp > 0 && c.slot === slot) || null; }
function eq2Rc(uid){ const m = matchState; return m && m.replayCards && uid != null ? m.replayCards[uid] : null; }
function en7Rc(uid){ const m = matchState; return m && m.replayCards && uid != null ? m.replayCards[uid] : null; }
function w2BrokeName(k){ if(!k) return ''; if(W2_BROKE_NAME[k]) return W2_BROKE_NAME[k]; const pd = PASSIVE_DEFS.find(p=> p.key === k); return pd ? pd.label : k; }
function field3Vfx(ev){
  if(!ev || ev.type !== 'fieldTick' || !matchState) return; const m = matchState, rc = ev.uid != null && m.replayCards ? m.replayCards[ev.uid] : null;
  if(ev.field === 'funkySpores' && ev.uid == null){ try{ if(fxAtLeast('low')) Songbook.warp(window.FX && FX.V ? FX.V.FUNKY_WARP_MS : 900); }catch(e){} try{ funkyBanner(); }catch(e){} return; }
  if(ev.field === 'funkySpores'){ const el = boardCardEl(ev.uid); if(rc) rc.poison = ev.total != null ? ev.total : (rc.poison||0) + 1;
    if(el) try{ floatText(el, TX('ui.en7-float-poison', {n: 1}), 'poison'); SoundKit.poisonApply(); if(window.FX && FX.V && !reducedMotion()) FX.V.fieldMark(el, {kind:'poison', level: fxAtLeast('med') ? 'high' : 'low'}); }catch(e){}
    try{ updateCardStatusDisplay(ev.uid); }catch(e){} return; }
  if(ev.field === 'icefall'){ try{ SoundKit.iceFall ? SoundKit.iceFall() : SoundKit.freezeChime(); }catch(e){} const cards = (ev.uids || []).map(u=> boardCardEl(u)).filter(Boolean);
    if(cards.length && !reducedMotion() && fxAtLeast('low') && window.FX && FX.A && FX.A.landslide) try{ FX.A.landslide(cards, {host: document.getElementById('battlefieldEl'), ice: true}); }catch(e){} return; }
  if(ev.field === 'icefallHit'){ const el = boardCardEl(ev.uid); if(rc && ev.dmg > 0) rc.hp = Math.max(0, (rc.hp||0) - ev.dmg); try{ updateCardHpDisplay(ev.uid); }catch(e){}
    if(el) try{ dnFloat(el, ev.dmg, {type:'cold', mods: ev.mods}); shakeEl(el); }catch(e){} }
}
function sk2Val(c, k){ if(!c) return 0; if(k in c) return Number(c[k]) || 0; const rc = matchState && matchState.replayCards && matchState.replayCards[c.uid]; return rc ? (Number(rc[k]) || 0) : 0; }
function w2Later(ms, fn){ setTimeout(()=>{ try{ fn(); }catch(e){} }, ms); }
function devilPayLogText(ev, nm){
  const yours = ev.side === 'A' ? 'your' : 'the enemy\'s', mode = matchState && matchState.mode === 'pc';
  const who = mode ? (ev.side === 'A' ? "Player 1's" : "Player 2's") : yours;
  if(ev.type === 'penance') return {cls:'', text:`⛧ Penance: ${nm(ev.defId)} is paid for with ${who} bramble (−${ev.dmg}${ev.dmg < ev.amount ? ` of ${ev.amount}: a bramble never pays below 1` : ''}).`};
  if(ev.type === 'bloodTithe') return {cls:'', text: ev.castle ? `⛧ Blood Tithe: no ally to pay for ${nm(ev.defId)}, so ${who} bramble pays (−${ev.dmg}).` : `⛧ Blood Tithe: ${nm(ev.targetDefId)} pays for ${nm(ev.defId)} in blood (−${ev.dmg}).`};
  if(ev.type === 'ambush') return {cls:'', text:`👀 ${nm(ev.defId)} ambushes ${nm(ev.targetDefId)} as it ${ev.moved ? 'moves in' : 'arrives'} (${ev.amount}).`};
  if(ev.type === 'amore') return {cls:'heal', text:`💕 ${nm(ev.defId)} and ${nm(ev.mateDefId)} fall in love: +0/+${ev.hp} and Regenerate ${ev.regen} each.`};
  if(ev.type === 'amoreBroken') return {cls:'', text:`🤎 ${nm(ev.defId)} is heartbroken: ${nm(ev.deadDefId)} is gone. It keeps +0/+3, but loses Regenerate 3.`};
  if(ev.type === 'lumberBurn') return {cls:'', text:`🔥 ${nm(ev.defId)} burns 1 Lumber (${ev.left} left).`};
  if(ev.type === 'fireHit') return {cls:'', text: ev.castle ? `🔥 ${nm(ev.attDefId)}'s hit burns ${ev.targetSide === 'A' ? 'your' : "the enemy's"} bramble for ${ev.dmg} more.` :`🔥 ${nm(ev.attDefId)}'s hit burns ${nm(ev.targetDefId)} for ${ev.dmg} more fire damage.`};
  return null;
}
function ambushEcho(cardEl){
  if(!cardEl || reducedMotion()) return 0; const lv = fxLevel(); if(lv === 'none') return 0;
  const card = cardEl.closest ? (cardEl.closest('.board-card') || cardEl) : cardEl, cr = card.getBoundingClientRect(); if(!(cr.width > 0)) return 0;
  const pip = card.querySelector('.ab-sk[data-sk="ambush"]'), r = (pip && pip.getBoundingClientRect().width > 0 ? pip : card).getBoundingClientRect(), k = cr.width / (card.offsetWidth || cr.width);
  const n = lv === 'low' ? 2 : 3, ms = lv === 'low' ? 400 : 600, x = (r.left + r.width / 2 - cr.left) / k, y = (r.top + r.height / 2 - cr.top) / k, size = Math.max(14, Math.min(26, r.width)) / k;
  const host = fx9CardHost(card, ms * 2 + 400); if(!host) return 0; let made = 0;
  for(let i = 0; i < n; i++){
    const d = document.createElement('div'); d.className = 'ambush-echo-ring'; d.setAttribute('aria-hidden', 'true');
    Object.assign(d.style, {position:'absolute', left:x + 'px', top:y + 'px', width:size + 'px', height:size + 'px', marginLeft:(-size / 2) + 'px', marginTop:(-size / 2) + 'px', borderRadius:'50%', border:'2px solid #ffe14a', boxShadow:'0 0 6px #ffcf2a', pointerEvents:'none', opacity:0});
    host.appendChild(d); made++;
    try{ const an = d.animate([{opacity:.9, transform:'scale(.6)'}, {opacity:0, transform:'scale(3)'}], {duration:ms, delay:i * Math.round(ms / 5), easing:'ease-out', fill:'both'}); an.onfinish = ()=> d.remove(); }catch(e){ d.remove(); }
  }
  return made;
}
function enemySurrendersNow(m){ const e = m.players[2], me = m.players[1]; return !e.deck.length && !e.hand.some(h=> m.engine.canPlay(e, h.defId, h.uid)) && !w2LiveCreatures(e) && w2LiveCreatures(me); }
function en2Snap(cl, at, tl){ tl.to(cl.top, {rotation:-26, svgOrigin:'12 26', duration:.08, ease:'power2.out'}, at).to(cl.bot, {rotation:22, svgOrigin:'12 26', duration:.08, ease:'power2.out'}, at)
  .to([cl.top, cl.bot], {rotation:0, svgOrigin:'12 26', duration:.07, ease:'power3.in'}, at + .1); }
function en2CrabClack(el){
  if(!el || !hasGsap() || reducedMotion() || !fxAtLeast('low')) return;
  const t = el.querySelector('.card-tile') || el, c = en2Ctr(el), cl = en2Claw(c.x + c.w*.48, c.y - c.h*.08, Math.max(34, c.w*.62), false);
  gsap.set(cl.el, {opacity:0, scale:.6});
  const tl = gsap.timeline({onComplete:()=> cl.el.remove()});
  tl.to(cl.el, {opacity:1, scale:1, duration:.12, ease:'back.out(2)'}, 0);
  [0, .24, .48, .72].forEach((at, i)=>{ const side = i % 2 ? 1 : -1; tl.to(t, {x:side*7, rotation:side*4, duration:.12, ease:'sine.inOut'}, at); en2Snap(cl, at + .04, tl);
    tl.add(()=>{ try{ SoundKit.clang(); }catch(e){} }, at + .12); });
  tl.to(t, {x:0, rotation:0, duration:.16, ease:'sine.out', clearProps:'transform'}, .88).to(cl.el, {opacity:0, scale:.7, duration:.14}, .86);
  floatText(el, '🦀 Clack!', 'quick');
}
function en4ImpactMs(){ const am = animMs(); return am.windup + am.impactPad; }
function en4ShoreUpVfx(ev){
  setTimeout(()=>{ const src = boardCardEl(ev.uid); if(!src) return; try{ floatText(src, TX('ui.en4-float-shore-up'), 'buff'); }catch(e){}
    if(!hasGsap() || reducedMotion() || !fxAtLeast('low')) return; const a = en2Ctr(src);
    (ev.targets || []).forEach((u, i)=>{ const t = boardCardEl(u); if(!t) return; const b = en2Ctr(t), sh = en2Layer('🛡️', 'en4-shore-shield');
      gsap.set(sh, {x:a.x, y:a.y, xPercent:-50, yPercent:-50, scale:.5, opacity:0});
      const mid = {x:(a.x + b.x) / 2, y:Math.min(a.y, b.y) - Math.max(26, a.h * .3)};
      gsap.timeline({delay: i * .06, onComplete:()=>{ sh.remove(); try{ en2Ring(b.x, b.y, 54); }catch(e){} }})
        .to(sh, {opacity:1, scale:.9, duration:.08})
        .to(sh, {keyframes:[{x:mid.x, y:mid.y, duration:.17, ease:'power1.out'}, {x:b.x, y:b.y, duration:.17, ease:'power1.in'}]})
        .to(sh, {scale:1.15, duration:.06}).to(sh, {opacity:0, scale:.8, duration:.16}); }); }, en4ImpactMs());
}
function en4Vfx(ev){
  if(!ev || !matchState) return;
  if(ev.type === 'statusFx' && ev.kind === 'hemorrhage') en4HemorrhageVfx(ev);
  if(ev.type === 'statusFx' && ev.kind === 'greaterPoison') en4GreaterPoisonVfx(ev);
  if(ev.type === 'statusFx' && ev.kind === 'cure' && ev.gpoison > 0){ const rc = matchState.replayCards && matchState.replayCards[ev.targetUid]; if(rc) rc.gpoison = Math.max(0, (rc.gpoison||0) - ev.gpoison); try{ updateCardStatusDisplay(ev.targetUid); }catch(e){} }
  if(ev.type === 'greaterPoisonTick') en4GreaterPoisonTickVfx(ev);
  if(ev.type === 'shoreUp') en4ShoreUpVfx(ev);
}
function en5BreachVfx(ev){
  const m = matchState, side = ev.targetSide;
  setTimeout(()=>{ if(matchState !== m) return; const hq = hqTileEl(side);
    try{ SoundKit.pierceTone && SoundKit.pierceTone(); }catch(e){}
    if(hq){ try{ flashHqDamage(hq); hq.classList.remove('en5-breach-hit'); void hq.offsetWidth; hq.classList.add('en5-breach-hit'); setTimeout(()=> hq.classList.remove('en5-breach-hit'), 600); }catch(e){} }
    { const at = hqRibbonFloatAnchor(side) || hq; if(at) try{ dnFloat(at, ev.dmg, {addCls:'hq-big en5-breach-num', fit:false}); }catch(e){} }
    try{ displayHqDamage(m, side, ev.dmg); }catch(e){}
    const src = boardCardEl(ev.attUid);
    if(src && hq && hasGsap() && !reducedMotion() && fxAtLeast('low')){ const a = en2Ctr(src), b = en2Ctr(hq), chip = en2Layer('🧱', 'en5-breach-chip');
      gsap.set(chip, {x:a.x, y:a.y, xPercent:-50, yPercent:-50, scale:.5, opacity:0});
      gsap.timeline({onComplete:()=>{ chip.remove(); try{ en2Ring(b.x, b.y, 70); }catch(e){} }})
        .to(chip, {opacity:1, scale:1, duration:.08})
        .to(chip, {x:b.x, y:b.y, rotation:200, duration:.32, ease:'power2.in'})
        .to(chip, {scale:1.4, opacity:0, duration:.14}); }
  }, en4ImpactMs());
}
function en5StateVfx(ev){
  const m = matchState, rc = m.replayCards && m.replayCards[ev.targetUid];
  if(rc){ const on = String(rc.en5On || '').split(',').filter(Boolean).filter(k=> k !== ev.name); if(ev.on) on.push(ev.name); rc.en5On = on.join(','); }
  const el = boardCardEl(ev.targetUid); try{ updateCardStatusDisplay(ev.targetUid); }catch(e){}
  if(!el) return; const s = EN5_STATE_KEYS[ev.name] || {ico:'✨'};
  try{ floatText(el, `${s.ico} ${en5StateName(ev.name)}`, ev.on ? 'buff' : 'faded'); }catch(e){}
  if(ev.on){ try{ tintPulse(el, 'en5-state-pulse'); }catch(e){} try{ SoundKit.unlock && SoundKit.unlock(); }catch(e){}
    if(hasGsap() && !reducedMotion() && fxAtLeast('low') && !(window.FX && FX.V && FX.V.owns && FX.V.owns(ev))  ){ const c = en2Ctr(el), ic = en2Layer(s.ico, 'en5-state-ico'); gsap.set(ic, {x:c.x, y:c.y, xPercent:-50, yPercent:-50, scale:.4, opacity:0});
      gsap.timeline({onComplete:()=> ic.remove()}).to(ic, {opacity:1, scale:1.5, duration:.2, ease:'back.out(2)'}).to(ic, {y:c.y - c.h * .45, scale:.8, opacity:0, duration:.5, delay:.15}); try{ en2Ring(c.x, c.y, c.w * 1.2); }catch(e){} } }
}
function en6StatusBadges(c, badges){ if(!c || !c.hibernating) return; badges.push(`<span class="abadge en6-hib" title="${escapeAttr(TX('ui.en6-hib-tip'))}">🛌</span>`); }
function fx10Vfx(ev){
  const F = window.SkillFX, m = matchState; if(!ev || !m || document.hidden) return;
  const el = uid=> uid == null ? null : boardCardEl(uid);
  const go = (fn, uid, cue, pre)=>{ const t0 = performance.now(); requestAnimationFrame(()=>{ if(performance.now() - t0 > 600) return; const e = el(uid), r = e && e.isConnected ? e.getBoundingClientRect() : null;
    if(cue) try{ SoundKit.at(r ? ((r.left + r.width/2)/Math.max(1, innerWidth))*2 - 1 : 0, ()=> SoundKit[cue]()); }catch(err){}
    if(!r || !(r.width > 0) || !F || !F[fn] || !fxAtLeast('low') || matchState !== m) return;
    try{ const x = pre ? pre(e) : null; F[fn](e, Object.assign({host: fxHostAt(e, 1500, r), rect: r, speed: m.speedMult || 1, calm: !fxAtLeast('med') || reducedMotion()}, x)); }catch(err){} }); };
  const box = uid=>{ const e = el(uid), r = e && e.isConnected ? e.getBoundingClientRect() : null; return r && r.width > 0 ? r : null; };
  const t = ev.type, k = ev.kind;
  if(t === 'statusFx' && k === 'avalancheWait') go('snowBury', ev.targetUid, skillFxOnce('fx10snow' + ev.attUid) ? 'snowThump' : null);
  else if(t === 'statusFx' && k === 'en20Ignite') go('igniteFlare', ev.targetUid, 'igniteWhoosh');
  else if(t === 'burnTick') setTimeout(()=> go('burnLick', ev.uid, 'burnCrackle'), 60);
  else if(t === 'skillSpent'){ const sel = (ev.keys || []).map(s=> /^triggers/.test(s) ? '.ab-trig' : /^\w+$/.test(s) ? `[data-sk="${s}"], .ab-${s}` : '').filter(Boolean).join(', ');
    go('spentPuff', ev.uid, 'spentPuff', e=>{ let c = null; try{ c = (sel && e.querySelector(sel)) || e.querySelector('.badges'); }catch(err){} return {chipRect: c ? c.getBoundingClientRect() : null}; }); }
  else if(t === 'spawn' && k === 'brood') (ev.uids || []).slice(0, 3).forEach((u, i)=>{ if(skillFxOnce('fx10brood' + u)) setTimeout(()=> go('broodDrop', u, null, ()=> ({fromRect: box(ev.nearUid)})), 140 + i*60); });
  else if(t === 'statusFx' && k === 'confuse') go('confuseSpin', ev.targetUid);
  else if(t === 'statusFx' && k === 'carrion') go('carrionFeed', ev.targetUid, 'carrionCaw', ()=> ({fromRect: box(ev.fromUid)}));
  else if(ev.cause === 'delivery' && ev.uid != null && /^(lumber|stone|metal|uranium|pearl|grace)$/.test(t)) go('deliveryCrate', ev.uid, 'crateThunk');
  else if(t === 'statusFx' && k === 'skitter') go('skitterDash', ev.attUid, 'skitterPatter');
  else if(t === 'statusFx' && k === 'thanatosis') go('playDead', ev.targetUid, 'playDeadFlop');
}
function fx1206Later(fn, ms){ const run = ()=>{ try{ fn(); }catch(e){} }; if(typeof gsap !== 'undefined') gsap.delayedCall(Math.max(0, ms || 0)/1000, run); else setTimeout(run, Math.max(0, ms || 0)); }
function fx1206Flash(el, kind){ const t = fx1206Pip(el, kind) || (el && el.querySelector && el.querySelector('.badges:not(.only-bounty)')) || el; if(!t || !t.classList) return;
  t.style.setProperty('--f12c', FX1206[kind].c); t.classList.add('fxv-f12-flash'); fx1206Later(()=>{ t.classList.remove('fxv-f12-flash'); t.style.removeProperty('--f12c'); }, 250); }
function fx1206Vfx(ev){
  const m = matchState; if(!ev || !m || FX1206_SEEN.has(ev)) return;
  const T = ev.type, defs = getCardDefs(), fx = d=> (defs[d] && defs[d].effects) || {}, el = u=> u == null ? null : boardCardEl(u), n1 = v=> v === true ? 1 : Number(v) || 0;
  const s = m._fx1206 || (m._fx1206 = {sky:new Map(), ally:null});
  if(T === 'triggerFired'){ s.ally = ev.hook === 'onAllyPlayed' ? String(ev.uid) : null;
    if(ev.action === 'missile' && ev.uid != null && (fx(ev.defId).triggers || []).some(t=> t && t.do === 'missile' && t.on === ev.hook && !t.bramble)) s.sky.set(String(ev.uid), m.round); return; }
  if((T === 'play' || T === 'spawn') && fx(ev.defId).skyfall) (T === 'play' ? [ev.uid] : ev.uids || []).forEach(u=>{ if(u != null) s.sky.set(String(u), m.round); });
  let kind = null;
  if((T === 'hit' || T === 'hitHQ' || T === 'evaded') && ev.ranged && ev.attUid != null && s.sky.get(String(ev.attUid)) === m.round){ const pa = m.pendingArrow, pb = m.pendingBolt;
    if(ev._bolt || (pa && String(pa.uid) === String(ev.attUid)) || (pb && String(pb.uid) === String(ev.attUid))) return;
    s.sky.delete(String(ev.attUid)); kind = 'skyfall';
    if(fx1206Draws()){ const tag = m.pendingBolt = {uid:ev.attUid, element:'skyfall'}; Promise.resolve().then(()=>{ if(m.pendingBolt === tag) m.pendingBolt = null; }); } }
  else if(T === 'equipLaid' && ev.forged && ev.byUid != null) kind = 'forge';
  else if(T === 'spawn' && ev.kind === 'revive' && ev.fossil) kind = 'excavate';
  else if(T === 'namedBuff' && ev.attUid != null && ev.targetUid != null && String(ev.attUid) !== String(ev.targetUid)){ const f = fx(ev.attDefId);
    if(s.ally === String(ev.attUid) && f.kinRally && ev.amount > 0 && ev.amount === ev.amount2) kind = 'kinRally';
    else if((f.armourer && !(ev.amount > 0) && ev.amount2 > 0) || (f.weaponsmith && ev.amount > 0 && !(ev.amount2 > 0))) kind = 'armourer'; }
  else if(T === 'statusFx' && ev.kind === 'grant' && ev.attUid != null && ev.targetUid != null && String(ev.attUid) !== String(ev.targetUid)) kind = 'grant';
  else if(T === 'devilry' && ev.pitch && fx(ev.defId).coreEvil) kind = 'coreEvil';
  else if(T === 'devilry' && !ev.pitch && ev.uid != null && fx(ev.defId).inherentDarkness && Number(ev.amount) === n1(fx(ev.defId).inherentDarkness)) kind = 'darkness';
  else if((T === 'stone' || T === 'metal') && ev.bonus > 0) kind = 'heavyMetal';
  else if(T === 'climb' && ev.uid != null){ const seen = s.climb || (s.climb = new Set()), ck = ev.uid + ':' + m.round; if(seen.has(ck)) return; seen.add(ck); kind = 'climb'; }
  if(!kind) return;
  FX1206_SEEN.add(ev); if(fxLevel() === 'none' || document.hidden) return;
  const k = FX1206[kind], sp = Math.max(1, m.speedMult || 1), rm = reducedMotion(), o = {level:fxLevel(), speed:sp, toAlly: (kind === 'grant' && s.ally !== String(ev.attUid)) || kind === 'armourer'  };
  let cueAt = k.at/sp;
  if(kind === 'skyfall'){ o.impact = eighthHitAtMs(ev); cueAt = Math.max(0, o.impact - Math.max(160, Math.min(o.impact, 380/sp))); }
  fx1206Later(()=>{ if(matchState !== m) return; let a = null, b = null;
    if(kind === 'forge'){ a = el(ev.byUid); b = document.querySelector(`[data-w2cell="${ev.pid}:s${ev.slot}"]`); }
    else if(kind === 'skyfall'){ a = el(ev.attUid); b = T === 'hitHQ' ? hqTileEl(ev.targetSide) : el(ev.targetUid); }
    else if(kind === 'excavate'){ a = el(ev.nearUid); b = (ev.uids || []).map(el).filter(Boolean); }
    else if(kind === 'coreEvil') a = (ev.side === 'A' ? 1 : 2) === viewerHandPid(m) ? document.getElementById('dropDiscard') : fx1206FoeSlot();
    else if(kind === 'darkness' || kind === 'climb') a = el(ev.uid);
    else if(kind === 'heavyMetal'){ b = [...document.querySelectorAll((trSideMine(ev.side) ? '#rowMine' : '#rowEnemy') + ' .board-card[data-uid]')].filter(c=> fx(c.getAttribute('data-defid')).heavyMetal); a = b[0]; }
    else { a = el(ev.attUid); b = el(ev.targetUid); }
    const pt = a && a.isConnected === undefined;
    if(kind === 'excavate' ? !b.length : !(a && (a.isConnected || pt)) || (/^(kinRally|armourer|grant|skyfall)$/.test(kind) && !(b && b.isConnected))) return;
    fx1206Later(()=>{ fx1206Cue(k.cue, pt ? null : a || b[0]); if(rm) fx1206Flash(pt ? document.getElementById('fieldResEnemy') : a || b[0], kind); }, cueAt);
    if(rm) return;
    if(kind === 'excavate') b.forEach((f, i)=> fx1206Later(()=>{ if(f.isConnected) fx1206Look(kind, a, f, Object.assign({noPip: i > 0}, o)); }, i*90/sp));
    else if(kind === 'heavyMetal') b.forEach(c=> fx1206Look(kind, c, null, Object.assign({ore:T}, o)));
    else fx1206Look(kind, a, b, o); }, kind === 'excavate' ? 140/sp : 0);
}
function cd1Finale(ev){
  const m = matchState; if(!cd1Fells(ev) || m._cd1Fin === m.round) return 0; m._cd1Fin = m.round;
  if(cd1Calm() || (ev.boomerang && ui14BoomLethal(ev))) return 0;
  const g = gsap.globalTimeline, S = CD1_SLOW, all = S.stop + S.ms, tok = ++hitStopTok, own = vfx7Draws() ? cd1Vignette(all, ev.targetSide) : []; let slowed = [];
  hitStopUntil = performance.now() + all + 120; g.timeScale(0.06);
  requestAnimationFrame(()=>{ try{ slowed = document.getAnimations().filter(a=> a.playState === 'running' && a.playbackRate === 1 && !own.includes(a) && !(window.CSSAnimation && a instanceof CSSAnimation) && !(window.CSSTransition && a instanceof CSSTransition)); slowed.forEach(a=> a.updatePlaybackRate(S.rate)); }catch(e){} });
  m._cd1Hold = new Promise(res=> setTimeout(()=>{ if(tok === hitStopTok && g.timeScale() === 0.06) g.timeScale(S.rate);
    setTimeout(()=>{ if(tok === hitStopTok && g.timeScale() === S.rate) g.timeScale(1); slowed.forEach(a=>{ try{ if(a.playState === 'running') a.updatePlaybackRate(1); }catch(e){} }); res(); }, S.ms); }, S.stop));
  try{ SoundKit.finalBlow(); }catch(e){} try{ Ambience.duck(0.3, all + 300); }catch(e){}
  return 2;
}
function vfxcCaveEcho(el, crit){
  if(!crit || !el || !vfx7Draws()) return 0; const m = matchState, ids = (m && (m._vfx7 || (m._vfx7 = vfx7LooksFor(m)))) || [];
  if(!(vfxcMapNo() === 33 || ids.includes('echoes') || ids.includes('caveIn'))) return 0;
  vfx7Later(el, r=>{ const [x, y] = vfxcMid(r); vfxcN('fx1206-ring', x, y, [[0, 0, .6, 0], [0, 0, 1.4, .8], [0, 0, 5, 0]], 760/vfx7Speed(), 140/vfx7Speed(), {c:'#c9d4ff'}); }); return 1;
}
function vfxdTick(){
  vfxdT.t = 0; const m = matchState; if(!m || m.over) return;
  vfxdT.t = setTimeout(vfxdTick, 1400 + Math.random()*1800);
  if(!vfxdStill(m) || document.querySelectorAll('.vfxd-host').length >= (fxAtLeast('high') ? 2 : 1)) return;
  const now = performance.now(), nx = (m._vfxd || (m._vfxd = {next:new Map(), ore:new Map()})).next, ready = [];
  document.querySelectorAll('#rowMine .board-card[data-uid], #rowEnemy .board-card[data-uid]').forEach(e=>{ const k = vfxdKind(e.getAttribute('data-defid')), u = e.getAttribute('data-uid'); if(!k) return;
    if(!nx.has(u)) nx.set(u, now + Math.random()*VFXD_WAIT[k][1]); else if(nx.get(u) <= now) ready.push([e, k, u]); });
  if(!ready.length) return; const [e, k, u] = ready[Math.floor(Math.random()*ready.length)], w = VFXD_WAIT[k];
  if(vfxdIdle(k, e)) nx.set(u, now + w[0] + Math.random()*(w[1] - w[0]));
}
function vfxdGlints(el, k){
  if(!el || !vfx7Draws()) return 0;
  vfx7Later(el, r=>{ const sp = vfx7Speed(), z = Math.max(11, r.width*.11); for(let i = 0; i < k; i++){ const last = i === k - 1;
    vfxcN('vfxd-glint', r.right - r.width*.05, r.top + r.height*(.62 - .12*i), [[0, 0, .3, 0, 0], [0, 0, last ? 1.5 : 1, 1, 45], [0, 0, last ? 1.1 : .7, 0, 90]], (last ? 640 : 460)/sp, (200 + i*70)/sp, {w:z, h:z}); } });
  return k;
}
function powerRowsHTML(rows){
  return rows.map(r=>`<tr>
    <td>${r.icon} ${r.name}</td>
    <td>${r.archetypes.map(a=>ARCHETYPE_ICON[a]||'').join(' ')} ${r.archetypes.join(' / ')}</td>
    <td>${r.locked?'🔒 Locked':'🔓 Unlocked'}</td>
    <td style="background:${effectiveScoreColor(r.score)}; color:#fff; font-weight:700; text-align:center; border-radius:6px;">${r.score.toFixed(1)}</td>
    <td>${r.cost}</td>
    <td>${r.lumberGen.toFixed(1)}</td>
    <td>${r.dmgDone.toFixed(1)}</td>
    <td>${r.dmgTaken.toFixed(1)}</td>
    <td>${r.lethalityPct.toFixed(1)}%</td>
    <td>${r.castleDmgT5.toFixed(1)}</td>
  </tr>`).join('');
}
function statColorClassForWinPct(frac){
  const pct = frac*100;
  if(pct>=90 || pct<=10) return 'stat-rainbow';
  if(pct>=75) return 'stat-great';
  if(pct>=60) return 'stat-good';
  if(pct>=52) return 'stat-mild-good';
  if(pct>=48) return 'stat-normal';
  if(pct>=40) return 'stat-mild-bad';
  if(pct>=25) return 'stat-bad';
  return 'stat-terrible';
}
function renderSimResults(){
  const {wins, n, aggregate, cardDefs} = simResults;
  const pctA = (100*wins[1]/n).toFixed(1), pctB = (100*wins[2]/n).toFixed(1), pctD = (100*wins[0]/n).toFixed(1);
  document.getElementById('resultsPanel').hidden = false;
  document.getElementById('winBar').innerHTML = `
    <div style="width:${pctA}%; background:var(--p1);">Deck A ${pctA}%</div>
    <div style="width:${pctB}%; background:var(--p2);">Deck B ${pctB}%</div>
    ${wins[0]?`<div style="width:${pctD}%; background:var(--grave);">Draw ${pctD}%</div>`:''}`;
  document.getElementById('resultsSummary').textContent = `${n.toLocaleString()} games simulated.`;
  const rows = Object.values(aggregate).map(s=>{
    const overallWinPct = s.side==='A' ? wins[1]/n : wins[2]/n;
    const winWhenPlayed = s.gamesWithPlay ? s.gamesWonWithPlay/s.gamesWithPlay : 0;
    const influence = s.gamesWithPlay ? (winWhenPlayed-overallWinPct) : 0;
    return Object.assign({}, s, {winWhenPlayed, influence, name: (cardDefs[s.defId]||{}).name || s.defId, icon:(cardDefs[s.defId]||{}).icon||''});
  }).sort((a,b)=> b.influence-a.influence);
  const cols = [['name','Card'],['side','Side'],['drawn','Drawn'],['played','Played'],['dealt','Dealt'],['taken','Taken'],['faceDamage','Face Dmg'],['kills','Kills'],['deaths','Deaths'],['lumberGenerated','Lumber'],['graceGenerated','Grace'],['exiled','Exiled'],['winWhenPlayed','Win% Played'],['influence','Influence']];
  const table = document.getElementById('resultsTable');
  table.innerHTML = `<thead><tr>${cols.map(([k,l])=>`<th data-sort="${k}">${l}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(simResultsRowHTML).join('')}</tbody>`;
  table.querySelectorAll('th').forEach(th=> th.addEventListener('click', ()=>{
    const key = th.getAttribute('data-sort');
    rows.sort((a,b)=> typeof a[key]==='string' ? String(a[key]).localeCompare(String(b[key])) : (b[key]-a[key]));
    document.getElementById('resultsTable').querySelector('tbody').innerHTML = rows.map(simResultsRowHTML).join('');
  }));
}
function forgeCopyDef(id, sel){ if(!sel || !copyModelOn() || !(myCardCopies[id]||[]).length) return sel; const uid = forgeUid(id), L = forgeCopyLevel(id, uid); let gem; try{ gem = socketGemOfCopy(id, copyByUid(id, uid)); }catch(e){ gem = undefined; } const d = copyDefAt(id, L, gem); return d ? Object.assign({}, d, {id}) : sel; }
function forgeCopyPickerHTML(id){
  if(!copyModelOn()) return ''; const a = myCardCopies[id] || []; if(a.length < 2) return '';
  const groups = forgeCopyGroups(id), cur = forgeAnvilCopyUid(id), g = groups.find(x=> x.uids.includes(cur)) || groups[0];
  if(forgeMode !== 'refine' && forgeMode !== 'upgrade' && forgeMode !== 'enchant') return `<div class="forge-copy-picker ux-fcp" role="group" aria-label="${escapeAttr(TX('ui.nf-copies-title'))}">
    <span class="ux-fcp-k"><b>${escapeHtml(TX('ui.nf-copies-title'))}</b> <b class="ux-fcp-n">×${a.length}</b></span>
    <span class="ux-fcp-cur"><b>${escapeHtml(TX('ui.fg-copies-all-level', {n: g ? g.level : forgeCopyLevel(id, null)}))}</b> <small>${escapeHtml(forgeCopyBreakdown(id))}</small></span>
    <button type="button" class="btn small ux-fcp-open" data-forge-copy-sheet="${escapeAttr(id)}" aria-haspopup="dialog">🃏 ${escapeHtml(TX('ui.ux-copy-change'))}</button></div>`;
  return `<div class="forge-copy-picker ux-fcp" role="group" aria-label="${escapeAttr(TX('ui.nf-copies-title'))}">
    <span class="ux-fcp-k"><b>${escapeHtml(TX('ui.nf-copies-title'))}</b> <b class="ux-fcp-n">×${a.length}</b></span>
    ${g ? `<span class="ux-fcp-cur"><small>${escapeHtml(TX('ui.ux-copy-on-anvil'))}</small> <b>${escapeHtml(TX('ui.nf-copy-level', {n: g.level}))}</b> <small>${escapeHtml(g.label)}</small></span>` : ''}
    <button type="button" class="btn small ux-fcp-open" data-forge-copy-sheet="${escapeAttr(id)}" aria-haspopup="dialog">🃏 ${escapeHtml(TX('ui.ux-copy-change'))}</button></div>`;
}
function forgeSortCmp(defs, rIdx){ const nm = (a, b)=> defs[a].name.localeCompare(defs[b].name);
  return (a, b)=>{ const A = defs[a], B = defs[b];
    switch(forgeSort){
      case 'level': return getCardLevel(b) - getCardLevel(a) || nm(a, b);
      case 'rarity': return rIdx(b) - rIdx(a) || nm(a, b);
      case 'cost': return (A.cost||0) - (B.cost||0) || nm(a, b);
      case 'wait': return (A.wait||0) - (B.wait||0) || (A.cost||0) - (B.cost||0) || nm(a, b);
      case 'attack': return (B.attack||0) - (A.attack||0) || nm(a, b);
      case 'health': return (B.health||0) - (A.health||0) || nm(a, b);
      default: return nm(a, b);
    } }; }
function dressForgePlace(root){
  root.classList.add('forge-scene');
  root.dataset.sign = '⚒️ ' + (window.i18 ? i18('The Forge') : 'The Forge');
  if(!root.querySelector(':scope > .forge-sparks')) root.insertAdjacentHTML('afterbegin', '<div class="forge-sparks" aria-hidden="true">' + Array.from({length:12}, (_, k)=> `<i style="left:${(k*37)%92 + 4}%; animation-delay:${(k*0.53)%4}s; animation-duration:${3 + (k*0.71)%2.5}s"></i>`).join('') + '</div>');
  try{ Ambience.play('forge'); }catch(e){}
  scheduleForgeFlareUp();
  if(!forgeEnteredAt){
    forgeEnteredAt = Date.now();
    if(!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) placeOverlay('forge-flare', '', 900);
  }
}
function claimScaleTrailFinale(){
  if(!scaleTrailClaimable()) return null;
  const r = SCALE_TRAIL_FINALE_REWARD || {}, out = {card:null, currencies:{}};
  if(r.card){ const before = copiesOwned(r.card); unlockCardForPlayer(r.card, 'scaleTrail');
    if(copiesOwned(r.card) <= before){ try{ console.warn('Scale Trail: could not give ' + r.card + ' (is it obtainable?)'); }catch(e){} return null; }
    out.card = r.card; }
  setDialogueFlag(SCALE_TRAIL_DONE_FLAG, Date.now());
  steamUnlock('SCALE_TRAIL_COMPLETE');
  Object.keys(r).forEach(k=>{ if(k !== 'card' && (r[k]|0) > 0 && typeof CURRENCY_META !== 'undefined' && CURRENCY_META[k]){ grantCurrency(k, r[k]|0); out.currencies[k] = r[k]|0; } });
  try{ refreshQuestBadge(); }catch(e){}
  return out;
}
function fuseTargetRarity(r){ const i = FUSE_LADDER.indexOf(r || 'common'); return i >= 0 && i < FUSE_LADDER.length - 1 ? FUSE_LADDER[i + 1] : null; }
function blacksmithHTML(){
  const vis = visibleSmithIdx(); if(vis.length && !vis.includes(smithSel)) smithSel = vis[0];
  const defs = getCardDefs(), r = SMITH_RECIPES[Math.min(smithSel, SMITH_RECIPES.length - 1)], out = vis.length ? defs[r.out] : null;
  const mat = ['iron-shard','river-pearl','tempering-stone','ember-core','dragon-scale'].map(id=> defs[id] ? fgTagHTML(defs[id].icon, ownedCount(id), defs[id].rarity, defs[id].name, '', true) : '').join('');
  const lack = x=> Object.entries(x.needs).map(([id, n])=> ({id, n: n - spendableCount(id)})).filter(q=> q.n > 0);
  const list = vis.length ? vis.filter(i=> defs[SMITH_RECIPES[i].out]).sort((a, b)=> recipeReady(SMITH_RECIPES[b]) - recipeReady(SMITH_RECIPES[a]) || lack(SMITH_RECIPES[a]).length - lack(SMITH_RECIPES[b]).length).map(i=>{ const x = SMITH_RECIPES[i], d = defs[x.out], ok = recipeReady(x), has = ownedCount(x.out);
    return `<button type="button" class="sm-recipe ${i===smithSel ? 'on' : ''} ${ok ? 'is-ready' : ''}" data-smith="${i}" aria-pressed="${i===smithSel}" style="--band:${rarityDef(d.rarity||'common').color}" title="${escapeAttr(rarityDef(d.rarity||'common').label)}"><span class="sm-ico">${d.icon}</span><span><b>${escapeHtml(d.name)}</b><small>${lack(x).map(q=> `${(defs[q.id]||{}).icon || '❔'} −${q.n}`).join(' ')}${has ? ` ×${has}` : ''}</small></span>${ok ? '<i class="sm-dot" title="You can craft this">●</i>' : ''}</button>`; }).join('') : '<p class="panel-sub">No recipes yet. Collect Materia and cards on the road, and recipes that use them appear here.</p>';
  const needs = out ? Object.entries(r.needs).map(([id, n])=>{ const d = defs[id] || {name:id, icon:'❔'}; const have = spendableCount(id);
    return fgTagHTML(d.icon||'', `${Math.min(have, n)}/${n}`, d.rarity, d.name, ` sm-need ${have >= n ? 'ok' : 'short'}" data-defid="${escapeAttr(id)}`, true); }).join('') : '';
  const fz = fuseCandidates();
  return `<section class="smithy" aria-label="Blacksmith">
    <div class="sm-mats fg-tags" aria-label="Your Materia">${mat}<small class="sm-mats-hint">Materia comes from Elite and Boss first clears, the odd repeat win, and high ranks.</small></div>
    <div class="sm-layout">
      <div class="sm-list" role="listbox" aria-label="Recipes">${list}</div>
      <div class="sm-anvil" id="smithAnvil">
        <div class="sm-stage"><div class="sm-sparks" aria-hidden="true"></div>${out ? `<div class="sm-card" id="smithCard">${cardTileHTML(out, {size:'full', extraClass:'forge-preview', inPlay:true})}</div>` : ''}</div>
        <h3 class="forge-name">${out ? escapeHtml(out.name) : ''}</h3>
        <div class="sm-needs">${needs}</div>
        ${out ? `<button type="button" class="btn primary forge-act" id="smithCraftBtn" ${recipeReady(r) ? '' : 'aria-disabled="true"'}${craftNeedsHeld(r.out) ? ` data-needs-held="1" title="${escapeAttr(CRAFT_NEEDS_HELD_TIP)}"` : ''}>⚒️ Craft ${out ? escapeHtml(out.name) : ''}${btnCostHTML(r.cost)}</button>` : ''}
        ${out && craftNeedsHeld(r.out) ? `<p class="forge-note forge-gate">🔒 ${escapeHtml(CRAFT_NEEDS_HELD_TIP)}</p>` : ''}
      </div>
    </div>
    <div class="sm-fuse"><h3>🔥 Fuse</h3><p class="panel-sub">Melt ${FUSE_COPIES} spare copies of a card into one random card a rarity higher (up to Epic). You always keep at least one copy.</p>
      <div class="sm-fuse-list">${fz.length ? fz.slice(0, 18).map(id=> `<button type="button" class="sm-fuse-btn" data-fuse="${escapeAttr(id)}" title="Fuse ${FUSE_COPIES} into a random ${escapeAttr(rarityDef(fuseTargetRarity(defs[id].rarity)).label)}">${defs[id].icon||''} ${escapeHtml(defs[id].name)} <small>×${ownedCount(id)} → ${escapeHtml(rarityDef(fuseTargetRarity(defs[id].rarity)).label)}</small></button>`).join('') : '<small class="panel-sub">Nothing to fuse yet: you need more than 3 copies of a card from a map or a pack.</small>'}</div></div>
  </section>`;
}
function skirmishDropRarityRoll(mapNo, rng){
  rng = rng || Math.random;
  const row = SKIRMISH_DROP_RARITY.find(([from])=> (mapNo || 0) >= from)[1], ladder = RARITY_DEFS.filter(r=> !r.as && r.key !== 'starter').map(r=> r.key);
  let base = row[0][0], r = rng(); for(const [k, p] of row){ if(r < p){ base = k; break; } r -= p; }
  const i0 = ladder.indexOf(base), s = rng(); let i = i0;
  if(s < SKIRMISH_DROP_SHIFT) i = Math.max(0, i0 - 1); else if(s < 2 * SKIRMISH_DROP_SHIFT){ i = i0 + 1; if(rng() < SKIRMISH_DROP_SHIFT) i++; }
  return {base, rar: ladder[Math.min(i, ladder.length - 1)]};
}
function fightDropEnergy(kind){
  kind = kind || 'skirmish'; if(kind === 'tutorial') return 0;
  return ENERGY_COST[kind] != null ? ENERGY_COST[kind] : ENERGY_COST[baseKind(kind)] != null ? ENERGY_COST[baseKind(kind)] : ENERGY_COST.skirmish;
}
function nodeCardDropChance(mapId, node, o){
  if(!node || node.kind === 'tutorial') return 0;
  const kind = node.kind || 'skirmish';
  if(isTicketedDungeonFight(mapId)) return ticketedDungeonDropChance(kind);
  if(baseKind(kind) === 'skirmish'){
    if(node.tower || node.virtual) return skirmishDropApplies(node, mapId) ? fightCardDropChance(kind) : 0;
    const c = fightCardDropChance(kind);
    return o && o.repeat && skirmishOwnDropIds(node, mapId).length ? Math.min(1, Math.round((SKIRMISH_OWN_REPEAT_DROP + (1 - SKIRMISH_OWN_REPEAT_DROP) * c) * 10000) / 10000) : c;
  }
  return fightCardDropChance(kind);
}
function forgeReadyFor(id){
  if(forgeMode==='smith' || forgeMode==='facility' || forgeMode==='raid') return false;
  if(forgeMode==='fuse'){ const d = getCardDefs()[id]; return !!d && fuseAllCountFor(id, maxCopiesForRarity(d.rarity)) > 0; }
  if(forgeMode==='refine'){ const i = bestCopyIndex(id); if(i < 0) return false; const nx = REFINE_LADDER[copyRefineRank(myCardCopies[id][i]) + 1]; return !!(nx && refineStepOpen(nx) && canAffordCost(nx.cost)); }
  if(forgeMode==='enchant'){ const d = getCardDefs()[id]; if(!d || !cardHasSocket(d)) return false; socketsNormalize(id); const st = materiaStore(), m = myCardSockets[id] || {};
    const cap = socketSlotsOf(d); return (myCardCopies[id]||[]).some(c=> c && c.uid && gemParts(m[c.uid]).length < cap) && socketGemChoices().some(k=> (st[k.id]||0) > 0) && canAffordCost(socketCost(d, 'apply')); }
  const L = getCardLevel(id); return L < 10 ? canAffordLevelUp(L, id) : (limitBreakState(id).ok || (nextPrestigeTier(id) ? canAffordPrestige(id) : false));
}
function forgeRaidCostHTML(raid, cost){
  const sh = raidShardsOf(raid.id);
  return btnCostHTML({dust: cost.dust, gold: cost.gold}, [{icon: raidShardIcon(raid), need: cost.shards, have: sh, label: raidShardName(raid)}]);
}
function gemFuseHTML(){ const st = materiaStore();
  return `<div class="c3-fuse"><p class="forge-note"><b>${escapeHtml(TX('ui.c3-fuse-title'))}</b> ${escapeHtml(TX('ui.c3-fuse-how'))}</p><div class="ench-grid">${MATERIA_KINDS.map(m=>{ const into = socketKind(m.id + '2');
    return `<button type="button" class="ench-opt" data-gem-fuse="${m.id}" ${gemFuseProblem(m.id) ? 'aria-disabled="true"' : ''}><span class="eo-ico">${m.icon}${m.icon}</span><b>${escapeHtml(TX('ui.c3-fuse-into', {gem: socketGemName(into.id)}))}</b><small>${escapeHtml(socketGemFx(into.id))}</small><span class="eo-have">${escapeHtml(TX('ui.c3-fuse-have', {n: st[m.id]||0, g: st[into.id]||0}))}</span></button>`; }).join('')}</div>
    <p class="forge-note h1-cost-line">${escapeHtml(TX('ui.c3-fuse-cost'))}${btnCostHTML(GEM_FUSE_COST)}</p></div>`; }
function forgeGemFuse(btn){
  if(forgeBusy) return; const kind = btn.dataset.gemFuse, r = btn.getAttribute('aria-disabled')==='true' ? null : gemFuse(kind);
  if(!r){ denyShake(btn); return; }
  try{ SoundKit.materiaForm(); materiaBurstVfx(socketKind(kind)); }catch(e){}
  renderForge();
  showToast(TX('toast.c3-fused', {gem: socketGemName(r.into)}), 'ok');
}
function fuseSpareCount(id){ try{ if(!copyModelOn() || isFactionPoolDef(getCardDefs()[id])  ) return 0; copyModelSync(id); return copySpareIdx(id).length; }catch(e){ return 0; } }
function fusePreview(id, n){
  const a = (myCardCopies && myCardCopies[id]) || []; if(!a.length) return null;
  const d = getCardDefs()[id] || {}, spares = fuseSpareCount(id), cap = maxCopiesForRarity(d.rarity), extras = Math.min(spares, copiesBeyondCap(a.length, cap));
  const k = Math.max(0, Math.min(spares, n == null ? extras : n | 0)), per = duplicateValue(id), now = forgeCreditOf(id);
  const after = {dust: now.dust + per.dust * k, gold: now.gold + per.gold * k}, L = forgeCopyLevel(id, null);
  const r0 = fuseCreditReach(id, L, now), r1 = fuseCreditReach(id, L, after);
  return {id, level: L, owned: a.length, cap, spares, extras, n: k, per, creditNow: now, creditAfter: after, reachNow: r0.to, paysTo: r1.to, nextPct: r1.pct, keeps: a.length - k};
}
function fuseCreditText(c){ return `✨${c.dust} · 🍁${c.gold}`; }
function fuseReachText(p){
  if(p.level >= 10) return TX('ui.fg-fuse-lb');
  if(p.paysTo > p.level) return TX('ui.fg-fuse-pays', {from: p.level, to: p.paysTo}) + (p.paysTo < 10 && p.nextPct > 0 ? ' · ' + TX('ui.fg-fuse-part', {pct: Math.round(p.nextPct * 100), next: p.paysTo + 1}) : '');
  return TX('ui.fg-fuse-part', {pct: Math.round(p.nextPct * 100), next: p.level + 1});
}
function reinforceList(){ return Object.values(CHARACTER_DEFS).filter(ch=> ch && (castleUnlocked(ch) || adminModeEnabled)); }
function reinforcePickId(list){ list = list || reinforceList(); if(reinforcePick && list.some(ch=> ch.id === reinforcePick)) return reinforcePick; const mine = list.find(ch=> ch.id === myCharacterId); return (mine || list[0] || {}).id || null; }
function reinforceStageAnimation(afterHTML, lvText){
  return new Promise(resolve=>{
    const st = document.getElementById('rfStage'), big = st && st.querySelector('.fg-rf-big');
    const swap = ()=>{ if(big && afterHTML){ big.innerHTML = afterHTML; } const lv = st && st.querySelector('.fg-rf-lv'); if(lv && lvText) lv.textContent = lvText; };
    if(!st || !big || reducedMotion() || !big.animate){ swap(); resolve(); return; }
    const w = big.offsetWidth, h = big.offsetHeight;
    const spots = [[.12, .05], [.88, .08], [.05, .48], [.95, .55], [.3, .96], [.72, .96]];
    spots.forEach(([fx, fy], k)=> setTimeout(()=>{
      const b = document.createElement('i'); b.className = 'fg-rf-stone'; b.style.left = (fx * w) + 'px'; b.style.top = (fy * h) + 'px'; big.appendChild(b);
      b.animate([{transform:'translate(-50%, -220%) rotate(-25deg)', opacity:0}, {transform:'translate(-50%, -50%) rotate(4deg)', opacity:1, offset:.7}, {transform:'translate(-50%, -50%) rotate(0deg)', opacity:1}], {duration: 300, easing:'cubic-bezier(.5,0,.8,.4)', fill:'forwards'})
        .onfinish = ()=>{ big.animate([{transform:'translateY(0)'}, {transform:'translateY(3px)'}, {transform:'translateY(0)'}], {duration: 140});
          const p = document.createElement('i'); p.className = 'fg-rf-dust'; p.style.left = b.style.left; p.style.top = b.style.top; big.appendChild(p);
          p.animate([{transform:'translate(-50%, -50%) scale(.3)', opacity:.9}, {transform:'translate(-50%, -50%) scale(1.8)', opacity:0}], {duration: 520, easing:'ease-out', fill:'forwards'}).onfinish = ()=> p.remove();
          try{ SoundKit.clang && SoundKit.clang(); }catch(e){} };
    }, k * 150));
    setTimeout(()=>{ big.querySelectorAll('.fg-rf-stone').forEach(x=> x.animate([{opacity:1}, {opacity:0}], {duration: 300, fill:'forwards'})); st.classList.add('is-set'); }, spots.length * 150 + 300);
    setTimeout(()=>{ swap(); st.classList.remove('is-set'); resolve(); }, spots.length * 150 + 700);
  });
}
function raidRecipeRows(raid, id){
  const cost = raidRecipeOf(raid, id), sh = raidShardsOf(raid.id);
  return [{kind:'shards', icon: raidShardIcon(raid), name: raidShardName(raid), need: cost.shards, have: sh},
    {kind:'dust', icon:'✨', name: TX('ui.fg-dust'), need: cost.dust, have: myCurrencies.dust || 0},
    {kind:'gold', icon: mapleLeafIconHTML(), name: TX('ui.fg-leaves'), need: cost.gold, have: myCurrencies.gold || 0, html: true}].filter(r=> r.need > 0);
}
function saveItems(o){ try{ localStorage.setItem(ITEMS_KEY, JSON.stringify(o)); }catch(e){} }
function shopTicketShelfHTML(i, selected){
  const k = 'ticket:1', full = shopTicketFull(), tilt = ((i*37) % 7) - 3;
  return `<button type="button" class="shelf-item is-kit ${full?'is-off':''} ${k===selected?'is-selected':''}" data-shelfitem="${k}" aria-pressed="${k===selected}" aria-label="${escapeAttr(RENAME_TICKET.name)}"><span class="shelf-kit" aria-hidden="true"><span class="sk-ico">${RENAME_TICKET.icon}</span></span><span class="shelf-tape" style="--tilt:${tilt}deg">${escapeHtml(RENAME_TICKET.name)}</span><span class="shelf-tag">${full ? escapeHtml(TX('ui.rename-ticket-full-tag')) : shelfPriceHTML({gold:RENAME_TICKET_PRICE, gems:0})}</span></button>`;
}
function addRaidBonusTickets(n){ const v = Math.max(0, raidBonusTickets() + Math.round(Number(n) || 0)); try{ localStorage.setItem(RAID_BONUS_TICKET_KEY, String(v)); }catch(e){} return v; }
function addRaidTicketItems(n){ const v = Math.max(0, raidTicketItems() + Math.round(Number(n) || 0)); try{ localStorage.setItem(RAID_TICKET_ITEM_KEY, String(v)); }catch(e){} return v; }
function shopRaidTicketDayRoll(day){ let h = hashStr('shopraidticket:' + day); h = Math.imul(h ^ (h >>> 16), 0x45d9f3b); h = Math.imul(h ^ (h >>> 16), 0x45d9f3b); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
function shopRaidTicketFull(){ return raidTicketItems() >= RAID_TICKET_ITEM_CAP || shopRaidTicketStock() < 1; }
function applyPerkRanks(rk, engine, pl, stats){
  if(!pl || !rk || !Object.keys(rk).length) return;
  const r = id=> rk[id] || 0, perks = {};
  if(r('r1')){ pl.hq.hp += 2*r('r1'); pl.hq.maxHp += 2*r('r1'); }
  if(r('b1')) pl.lumber = (pl.lumber||0) + r('b1');
  if(r('b2')) engine.draw(pl, 1, 'A', stats, []);
  if(r('r3')) perks.sapMending = true;
  if(r('r6')) perks.ward = true;
  if(r('r7')) perks.heartwood = true;
  if(r('b7')) perks.everbloom = true;
  if(r('r2')) perks.barkSkin = true;
  if(r('r4')) perks.hedgeWall = r('r4');
  if(r('r5')) perks.oldGrowth = true;
  if(r('t1')) perks.briars = r('t1');
  if(r('t2')) perks.lightFeet = true;
  if(r('t5')) perks.fletcher = true;
  if(r('t6')) perks.brambleStorm = true;
  if(r('b5')) perks.pollen = r('b5');
  if(r('t3')) perks.thornbite = true;
  if(r('t4')) perks.weakSpots = r('t4');
  if(r('t7')) perks.crown = true;
  if(r('b4')) perks.secondPitch = true;
  if(r('b6')) perks.echo = true;
  if(Object.keys(perks).length) pl.perks = perks;
}
function wildpathSpent(){ const r = wildpathRanks(); let t = 0; WILDPATH_TREES.forEach(tr=> tr.nodes.forEach(n=>{ t += (r[n.id]||0) * wildpathCost(n); })); return t; }
function wildpathCanLearn(n){ const r = wildpathRanks(); if((r[n.id]||0) >= (n.ranks||1)) return 'max'; if(!(n.req||[]).every(q=> (r[q]||0) > 0) && (n.req||[]).length) return 'locked'; return wildpathAvailable() >= wildpathCost(n) ? 'ok' : 'points'; }
function wildpathLearn(id){ const n = WILDPATH_TREES.flatMap(t=> t.nodes).find(x=> x.id === id); if(!n || wildpathCanLearn(n) !== 'ok') return false; const r = wildpathRanks(); r[id] = (r[id]||0) + 1; try{ localStorage.setItem(WILDPATH_KEY, JSON.stringify(r)); }catch(e){} if(n.card) c18StarPathGrant(n);   return true; }
function wildpathTreeSVG(tree){
  const byId = Object.fromEntries(tree.nodes.map(n=> [n.id, n]));
  const seed = str=> [...str].reduce((a, ch)=> (a*31 + ch.charCodeAt(0)) % 9973, 7);
  const ink = (a, b)=>{ const k = seed(a.id + b.id), mx = (a.x + b.x)/2 + ((k % 41) - 20), my = (a.y + b.y)/2 + ((k % 23) - 11);
    return `M${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`; };
  const links = tree.nodes.flatMap(n=> (n.req||[]).map(r=> byId[r] ? `<path class="wp-ink" d="${ink(byId[r], n)}" style="--len:${Math.round(Math.hypot(n.x - byId[r].x, n.y - byId[r].y) * 1.15)}"/>` : ''));
  const nodes = tree.nodes.map((n, i)=> `<g class="wp-node${n.capstone ? ' is-cap' : ''}${n.card ? ' c18-sp-card-mark' : ''}${i === 0 ? ' is-start' : ''}${wildpathSel === n.id ? ' is-sel' : ''}" data-wp="${n.id}" tabindex="0" role="button" aria-label="${escapeAttr(n.name + ': ' + n.desc)}" transform="translate(${n.x} ${n.y})" style="--i:${i}">
      <circle class="wp-halo" r="${n.capstone ? 26 : 20}"/><circle class="wp-dot" r="${n.capstone ? 19 : 15}"/><text class="wp-ico" text-anchor="middle" dominant-baseline="central">${n.icon}</text>
      ${n.ranks ? `<text class="wp-rank" x="${n.capstone ? 18 : 14}" y="${n.capstone ? -16 : -12}" text-anchor="middle">${wildpathRanks()[n.id]||0}/${n.ranks}</text>` : ''}</g>`);
  return `<svg class="wp-tree-svg" viewBox="0 0 300 430" style="--tint:${tree.tint}" aria-label="${escapeAttr(tree.name)} path">${links.join('')}${nodes.join('')}</svg>`;
}
function tavernRecruitHTML(){
  const offers = tavernOffers(), defs = getCardDefs();
  return `<section class="tavern-recruit" aria-label="Recruit"><h3>🤝 Recruit <small>a card of your own for a Beer and a few resources · new faces every Monday</small></h3>
    ${offers.length ? `<div class="tr-offers">${offers.map(id=>{ const d = defs[id]; const c = tavernRecruitCost(id), ok = tavernCanRecruit(id);
      return `<div class="tr-offer">${cardTileHTML(d, {inPlay:true})}<button type="button" class="btn small primary" data-tv-recruit="${escapeAttr(id)}" ${ok ? '' : 'aria-disabled="true"'}>Recruit${btnCostHTML(c, [{icon:'🍺', need:1, have:myCurrencies.beer||0, label:'Beer'}])}</button></div>`; }).join('')}</div>`
      : '<p class="tr-empty"><b>No one at the bar today.</b><br><small>Cards you meet on the road may turn up here.</small></p>'}</section>`;
}
function commitDeckDraft(){
  deckDraftOn = false;
  try{ saveMyDeck(); saveMyCharacter(); saveMyLeader(); } finally { deckDraftOn = !!deckEditingId; }
  deckDirty = false; refreshDeckSaveBar();
  try{ SoundKit.deckSave(); }catch(e){}
}
function stompStateHTML(kind){
  if(kind === 'loading') return `<section class="panel stomp-state is-loading" role="status" aria-live="polite"><div class="ss-skel" aria-hidden="true"><span class="ss-card"></span><span class="ss-lines"><i></i><i></i><i></i></span></div><p class="ss-msg">${escapeHtml(TX('ui.stomp-loading'))}</p></section>`;
  return `<section class="panel stomp-state is-error" role="alert"><span class="ss-ico" aria-hidden="true">🐾</span><h3>${escapeHtml(TX('ui.stomp-error'))}</h3><p class="panel-sub">${escapeHtml(TX('ui.stomp-error-hint'))}</p><button type="button" class="btn primary" id="stompRetryBtn">↻ ${escapeHtml(TX('ui.stomp-retry'))}</button></section>`;
}
function renderHeroHall(body){
  if(!body) return;
  if(!myHero){
    body.innerHTML = `<section class="panel hero-hall hero-create stomp-stage">
      <div class="stomp-intro"><span class="si-ico" aria-hidden="true">🦸</span><div><h2>🦸 Raise a Hero</h2>
      <p class="panel-sub">Your own card. It levels up from battles and from crafting Materia in the Forge, to Level 100. You spend its stat points and pick its skills.</p></div></div>
      <h3 class="stomp-kicker">${escapeHtml(TX('ui.stomp-choose-people'))}</h3>
      <div class="hero-peoples" role="radiogroup" aria-label="${escapeAttr(TX('ui.stomp-choose-people'))}">${Object.entries(HERO_PEOPLES).map(([k, P])=> `<button type="button" class="hero-people ${k===heroCreatePeople?'on':''}" data-people="${k}" role="radio" aria-checked="${k===heroCreatePeople}">
        <span class="hp-card">${cardTileHTML(heroPreviewDef(k), {extraClass:'is-hero-card'})}</span>
        <span class="hp-text"><b>${P.icon} ${escapeHtml(P.label)}</b><small>${escapeHtml(P.blurb)}</small><small class="hp-base">Starts ⚔${P.base.attack} ❤${P.base.health}</small></span></button>`).join('')}</div>
      <div class="stomp-create-row"><label class="hero-name-row">Name <input id="heroNameInput" maxlength="24" placeholder="${escapeAttr(HERO_PEOPLES[heroCreatePeople].label)}"></label>
      <button type="button" class="btn primary big" id="heroCreateBtn">🦸 Raise my Hero</button></div>
    </section>`;
    body.querySelectorAll('[data-people]').forEach(b=> b.addEventListener('click', ()=>{ heroCreatePeople = b.dataset.people; renderHeroHall(body); }));
    document.getElementById('heroCreateBtn').addEventListener('click', ()=>{
      const name = (document.getElementById('heroNameInput').value || '').trim().slice(0, 24) || HERO_PEOPLES[heroCreatePeople].label;
      myHero = {people: heroCreatePeople, name, xp:0, xpv:2, lvBase:1, xpB:0, xpM:0  , alloc:{atk:0,hp:0,speed:0}, picks:{}, materia:{}, battles:0, wins:0, created: Date.now()};
      saveHero(); showToast(TX('toast.joins-your-cause-add-them-to', {name: escapeHtml(name)}), 'ok');
      heroHallRerender();
    });
    return;
  }
  const h = myHero, P = HERO_PEOPLES[h.people], lv = heroLevelOf(h), L = lv.level, d = heroDef();
  const free = heroPointsFree(h), inDeck = (myDeckCounts && myDeckCounts[HERO_ID] > 0);
  const statRow = (key, label, now, step, note, max)=> `<div class="hero-stat" data-stat="${key}"><span class="hs-label">${label}</span><b class="hs-val">${now}</b>
      <span class="hs-cost">${HERO_COSTS[key]} pts ${note}</span>
      <button type="button" class="btn small" data-hstat="${key}" data-dir="-1" ${h.alloc[key]<=0?'disabled':''} aria-label="Less ${escapeAttr(label)}">−</button>
      <button type="button" class="btn small primary" data-hstat="${key}" data-dir="1" ${free < HERO_COSTS[key] || (max!=null && h.alloc[key]>=max) ?'disabled':''} aria-label="More ${escapeAttr(label)}">+</button></div>`;
  const skIco = k=> `<span class="hk-ico" aria-hidden="true">${(k && skillIconHTML(k)) || '✦'}</span>`;
  const skills = HERO_SKILL_LEVELS.map(at=>{
    const picked = h.picks[at];
    if(picked){ const sd = heroSkillDef(picked); return `<div class="hero-skill is-picked">${skIco(picked)}<span class="hk-lv">Lv ${at}</span><b>${escapeHtml(sd ? sd.label : picked)}</b><small>${escapeHtml(sd && sd.desc ? sd.desc(heroSkillValue(L)) : '')}</small></div>`; }
    if(L < at) return `<div class="hero-skill is-locked"><span class="hk-ico" aria-hidden="true">🔒</span><span class="hk-lv">Lv ${at}</span><small>A new skill at Level ${at}</small></div>`;
    return `<div class="hero-skill is-choose"><span class="hk-ico" aria-hidden="true">✨</span><span class="hk-lv">Lv ${at}</span><b>Pick one</b><div class="hk-choices">${heroSkillOffer(h, at).map(k=>{ const sd = heroSkillDef(k); return `<button type="button" class="btn small" data-hpick="${at}" data-skill="${k}" title="${escapeAttr(sd.desc ? sd.desc(heroSkillValue(L)) : '')}"><span class="hkc-ico" aria-hidden="true">${skillIconHTML(k) || '✦'}</span> ${escapeHtml(sd.label)}</button>`; }).join('')}</div></div>`;
  }).join('');
  const noSkills = !Object.keys(h.picks || {}).length && L < HERO_SKILL_LEVELS[0];
  const mats = materiaStore(), noMats = !MATERIA_KINDS.some(k=> (mats[k.id]||0) > 0);
  body.innerHTML = `<section class="panel hero-hall stomp-stage">
    <div class="hero-top">
      <div class="stomp-plinth"><div class="hero-card-big has-dc">${detailCardHTML(d, {extraClass:'is-hero-card', tileOpts:{size:'detail'}})  }</div></div>
      <div class="hero-info">
        <h2>🦸 ${escapeHtml(d.name)} <small>${escapeHtml(P.label)}</small></h2>
        <div class="hero-level"><b>Level ${L}</b>${L < HERO_MAX_LEVEL ? heroXpBarHTML(h) : '<small>Max level</small>'}</div>
        ${(()=>{ const r = rarityDef(d.rarity), nx = heroNextRarity(L); return `<div class="hero-rarity"><span class="hr-now" style="--hr:${r.color||'#eab308'}">${escapeHtml(_t(r.label))}</span>${nx ? `<small>${escapeHtml(_t('{rarity} at Level {n}', {rarity:_t(rarityDef(nx.rarity).label), n:nx.level}))}</small>` : `<small>${escapeHtml(_t('Top rarity'))}</small>`}</div>`; })()}
        <div class="hero-facts"><span>🪵 Costs ${d.cost}</span><span>⏳ Wait ${d.wait}</span><span>⚔ ${h.battles||0} battles · ${h.wins||0} wins</span></div>
        <div class="hero-deck-row">${inDeck ? '<span class="hero-in-deck">✓ In your active deck</span><button type="button" class="btn small ghost" id="heroDeckBtn">Take out of deck</button>' : '<button type="button" class="btn primary" id="heroDeckBtn">🃏 Add to my deck</button>'}</div>
        <p class="panel-sub hero-howto">XP: win with your Hero in the deck <b>+30</b> (+10 if it took the field), lose or draw <b>+10</b>, craft Materia <b>+${MATERIA_HERO_XP}</b>. Live and online matches don't carry your Hero yet.</p>
        <p class="panel-sub hero-xp-rule">${escapeHtml(TX('ui.sx-xp-rule', {n: Math.round((1 - HERO_XP_EITHER_BATTLE) * 100)}))}</p>${''  }
      </div>
    </div>
  </section>
  <div class="hero-cols">
      <section class="panel hero-block"><h3><span class="hb-ico" aria-hidden="true">🏋️</span>Stat points <span class="hero-free ${free>0?'has':''}">${free} free</span></h3>
        ${statRow('atk', '⚔ Attack', d.attack, 1, '/ +1')}
        ${statRow('hp', '❤ Health', d.health, 1, '/ +1')}
        ${statRow('speed', '⏳ Swiftness', d.wait===0 ? 'Wait 0' : 'Wait 1', 1, '/ Wait −1', 1)}
        <button type="button" class="btn small ghost" id="heroRespecBtn" ${heroPointsSpent(h)?'':'disabled'}>↺ Reset points (free for now)</button>
      </section>
      <section class="panel hero-block"><h3><span class="hb-ico" aria-hidden="true">📘</span>Skills</h3>${noSkills ? `<p class="empty-hint stomp-empty">${escapeHtml(TX('ui.stomp-no-skills', {n: HERO_SKILL_LEVELS[0]}))}</p>` : ''}${skills}</section>
      <section class="panel hero-block"><h3><span class="hb-ico" aria-hidden="true">💎</span>Materia</h3>
        <p class="panel-sub">Craft a crystal from ${MATERIA_DUST_COST} ✨ Dust. Your Hero gains ${MATERIA_HERO_XP} XP each time. Crystals are kept for socketing, coming later.</p>
        <div class="hero-materia">${MATERIA_KINDS.map(k=> `<span class="mk-${k.id} ${(mats[k.id]||0) ? '' : 'is-none'}" title="${escapeAttr(k.name)}">${k.icon} ${mats[k.id]||0}</span>`).join('')}</div>
        ${noMats ? `<p class="empty-hint stomp-empty">${escapeHtml(TX('ui.stomp-no-materia'))}</p>` : ''}
        <button type="button" class="btn primary" id="heroCraftBtn" ${(myCurrencies.dust||0) < MATERIA_DUST_COST ? 'disabled' : ''}>💎 Craft Materia · ${MATERIA_DUST_COST} ✨</button>
        <small class="hero-dust">You have ${myCurrencies.dust||0} ✨</small>
      </section>
  </div>`;
  { const hc = body.querySelector('.hero-card-big.has-dc'); if(hc) mountDetailCard(hc, {}); }
  body.querySelectorAll('[data-hstat]').forEach(b=> b.addEventListener('click', ()=>{
    const k = b.dataset.hstat, dir = +b.dataset.dir;
    if(dir > 0 && heroPointsFree(myHero) < HERO_COSTS[k]) return;
    myHero.alloc[k] = Math.max(0, myHero.alloc[k] + dir); saveHero(); heroHallRerender();
    try{ fxHook('heroStat', k, dir); }catch(e){}
  }));
  body.querySelectorAll('[data-hpick]').forEach(b=> b.addEventListener('click', ()=>{ myHero.picks[b.dataset.hpick] = b.dataset.skill; saveHero(); showToast(TX('toast.learned', {v1: escapeHtml(heroSkillDef(b.dataset.skill).label)}), 'ok'); heroHallRerender(); }));
  body.querySelectorAll('[data-hpick]').forEach(b=> b.addEventListener('click', ()=>{ try{ fxHook('heroSkillPick', b.dataset.hpick); }catch(e){} }));
  const rs = document.getElementById('heroRespecBtn'); if(rs) rs.addEventListener('click', ()=>{ myHero.alloc = {atk:0,hp:0,speed:0}; saveHero(); heroHallRerender(); });
  document.getElementById('heroDeckBtn').addEventListener('click', ()=>{
    if(inDeck){ delete myDeckCounts[HERO_ID]; }
    else { myDeckCounts[HERO_ID] = 1; if(deckTotal(myDeckCounts) > DECK_SIZE){ deckHeroView = false; showToast(TX('toast.your-hero-takes-a-deck-slot', {DECK_SIZE})); } }
    try{ saveMyDeck(); }catch(e){}
    heroHallRerender();
  });
  document.getElementById('heroCraftBtn').addEventListener('click', ()=>{ if(craftMateria()) heroHallRerender(); });
  heroHallLevelFlourish(body);
}
function dlTileHTML(d){
  const defs = getCardDefs(), main = d.id === mainDeckId, total = deckTotal(d.counts||{}), leader = d.leaderId && defs[d.leaderId];
  const ch = CHARACTER_DEFS[d.characterId] || CHARACTER_DEFS.castle, lc = castleLeveled(ch, castleLevelOf(ch.id));
  const cards = [matchCastleTileHTML(lc, lc.health, lc.health, 'preview', '')].concat(dlFourCards(d, defs).map(id=> cardTileHTML(defs[id], {inPlay:true})));
  const four = [0, 1, 2, 3].map(i=> `<span class="dl-c${i ? '' : ' is-bramble'}">${cards[i] || '<i class="dl-blank"></i>'}</span>`).join('');
  const star = TX(main ? 'ui.ui4-main-deck' : 'ui.deck2-make-main');
  return `<div class="dl-row ${main ? 'is-main' : ''}" data-deckrow="${escapeAttr(d.id)}">
    <div class="dl-acts"><button type="button" data-dl-share>📤 ${escapeHtml(TX('ui.deck2-share'))}</button><button type="button" class="dl-del" data-dl-del>🗑 ${escapeHtml(TX('ui.ui51-deck-delete'))}</button></div>
    <div class="dl-face">
      <button type="button" class="dl-open" data-editdeck="${escapeAttr(d.id)}" aria-label="${escapeAttr((main ? TX('ui.ui4-main-deck') + ': ' : '') + TX('ui.deck2-edit') + ' ' + d.name)}">
        <b class="dl-name">${escapeHtml(d.name)}</b>
        <span class="dl-four" aria-hidden="true">${four}</span>
        <span class="dl-meta">${total === DECK_SIZE ? `<span>🃏 ${total}/${DECK_SIZE}</span>` : `<em class="dl-short">🃏 ${total}/${DECK_SIZE}</em>`}<span title="${escapeAttr(TX('ui.deck2-rating'))}">⚔ ${mainDeckLevel(d.counts||{}, d.leaderId)}</span>${deckTypeEmojisHTML(d, deckSignature(d))}</span>
        <span class="dl-lead">${leader ? '👑 ' + escapeHtml(leader.name) : '&nbsp;'}</span>
      </button>
      <button type="button" class="dl-star" data-dl-main aria-pressed="${main}" aria-label="${escapeAttr(star)}" title="${escapeAttr(star)}">${main ? '★' : '☆'}</button>
      <button type="button" class="dl-more" data-dl-more aria-expanded="false" aria-label="${escapeAttr(TX('ui.deck2-more', {name: d.name}))}">⋯</button>
    </div>
  </div>`;
}
function wireDeckRows(grid){
  let shown = null;
  const set = (row, on)=>{ row.classList.toggle('is-open', on); row.dlMore.setAttribute('aria-expanded', on); };
  const open = (row, on)=>{ if(shown && shown !== row) set(shown, false); set(row, on); shown = on ? row : null; };
  grid.querySelectorAll('[data-deckrow]').forEach(row=>{
    const id = row.dataset.deckrow, face = row.querySelector('.dl-face'), deck = ()=> myDecks.find(d=> d.id === id);
    row.dlMore = row.querySelector('[data-dl-more]');
    let x0 = null, y0 = 0, x = 0, y = 0, raf = 0, swiped = false;
    const swipe = ()=>{ cancelAnimationFrame(raf); raf = 0; const dx = x - x0; if(x0 == null || Math.abs(dx) < 30 || Math.abs(dx) < Math.abs(y - y0)) return; swiped = true; x0 = null; open(row, dx < 0); };
    face.addEventListener('pointerdown', e=>{ swiped = false; if(e.pointerType !== 'mouse'){ x = x0 = e.clientX; y = y0 = e.clientY; } });
    face.addEventListener('pointermove', e=>{ if(x0 == null) return; x = e.clientX; y = e.clientY; if(!raf) raf = requestAnimationFrame(swipe); }, {passive: true});
    ['pointerup', 'pointercancel'].forEach(t=> face.addEventListener(t, ()=>{ if(raf) swipe(); x0 = null; }));
    face.addEventListener('click', e=>{ const more = e.target.closest('[data-dl-more]');
      if(swiped){ swiped = false; return; }
      if(more){ open(row, !row.classList.contains('is-open')); return; }
      if(e.target.closest('[data-dl-main]')){ if(id !== mainDeckId){ setMainDeck(id); renderDeckSection(); } return; }
      if(row.classList.contains('is-open')){ open(row, false); return; }
      deckHeroView = false; deckEditingId = id; deckShowList = false; renderDeckSection(); });
    row.addEventListener('keydown', e=>{ if(e.key === 'Escape' && row.classList.contains('is-open')){ open(row, false); row.querySelector('[data-dl-more]').focus(); } });
    row.querySelector('[data-dl-share]').addEventListener('click', e=>{ const d = deck(); if(d) exportDeckCode(d, e.currentTarget); });
    armDeckDelete(row.querySelector('[data-dl-del]'), id, ()=> renderDeckSection());
  });
}
function bwConfirm({title, body, list, okLabel, focusCancel, centre}){
  return new Promise(resolve=>{
    const ov = document.createElement('div'); ov.className = 'modal-overlay bw-text-dialog' + (centre ? ' bw-centre-dialog' : '');
    ov.innerHTML = `<div class="modal" role="alertdialog" aria-modal="true" aria-label="${escapeAttr(title)}">
      <div class="modal-head-row"><h2>${escapeHtml(title)}</h2><button type="button" class="modal-close-btn" data-x aria-label="Close">✕</button></div>
      <p class="panel-sub">${escapeHtml(body||'')}</p>
      ${list && list.length ? `<ul class="bwc-list">${list.map(x=> `<li>${escapeHtml(x)}</li>`).join('')}</ul>` : ''}
      <div class="modal-actions"><button type="button" class="btn ghost" data-x>Cancel</button><button type="button" class="btn primary" data-ok>${escapeHtml(okLabel||'OK')}</button></div></div>`;
    document.body.appendChild(ov);
    let closed = false;
    const done = v=>{ if(closed) return; closed = true; resolve(v);
      if(centre && !reducedMotion()){ ov.classList.add('is-out'); setTimeout(()=> ov.remove(), 260); } else ov.remove(); };
    ov.querySelectorAll('[data-x]').forEach(b=> b.onclick = ()=> done(false));
    ov.onclick = e=>{ if(e.target === ov) done(false); };
    ov.onkeydown = e=>{ if(e.key==='Escape'){ e.stopPropagation(); done(false); } };
    ov.querySelector('[data-ok]').onclick = ()=> done(true);
    setTimeout(()=> ov.querySelector(focusCancel ? '.modal-actions [data-x]' : '[data-ok]').focus(), 30);
  });
}
function world1Open(){ return adminModeEnabled || conquestMapCleared(mapIdAt(WORLD1_FROM_MAP)); }
function packOnSale(p){ if(p && p.id === 'world1') return world1Open() && p.available !== false; if(p && p.id === 'hamper' && world1Open()) return false;   if(p && p.id === MYSTERY_PACK_ID && !p.anytime) return mysteryPacksLeft() > 0; return p && (packMerchant(p) || !(p.comingSoon === undefined ? SHOP_PACKS_COMING_SOON.has(p.id) : p.comingSoon))   && p.available!==false && !packMerchantLocked(p); }
function shopPacksAll(){ const base = getShopPacks(); return base.concat(advancedPacksOpen().map(advancedPackOf)); }
function nurseTimeFactor(){ const n = nestState().nurse; if(!n) return 1; return 1 - Math.min(NURSE_SPEED_CAP, nurseMasteryOf(n) * NURSE_SPEED_PER_POINT); }
function nurseMasteryTip(id){ const p = nurseMasteryParts(id); if(!p) return '';
  return `Nursing mastery ${p.total}: Rarity ${p.rarity} + Level ${p.level}${p.nursing ? ' + Nursing 5' : ''}${p.bonus ? ' + 3 for reaching 10' : ''}. As Nurse master it makes the Nest ${Math.round(Math.min(NURSE_SPEED_CAP, p.total * NURSE_SPEED_PER_POINT) * 100)}% faster.`; }
function nestBuiltCount(n){
  n = n || nestState();
  if(n.built == null){
    let reach = 0; for(let i = 1; i < NEST_LEGACY_MAPS.length && nestLegacyReached(NEST_LEGACY_MAPS[i]); i++) reach = i;
    n.built = Math.max(0, Math.min(reach, nestPlaced(n).length - 1)); saveNestState(n);
  }
  return Math.max(0, Math.min(NEST_UNLOCKS.length - 1, n.built | 0));
}
function buildNextNest(){
  const n = nestState(), nx = nextNestUnlock(n); if(!nx) return 'full'; if(!nx.reached) return 'locked'; if(!nx.affordable) return 'cost';
  myCurrencies.gold = (myCurrencies.gold||0) - (nx.cost.gold||0); myCurrencies.dust = (myCurrencies.dust||0) - (nx.cost.dust||0); saveCurrencies();
  n.built = nestBuiltCount(n) + 1; saveNestState(n); return 'ok';
}
function nestPlaced(n){ return (n || nestState()).eggs.filter(e=> e.placed !== false); }
function nestSlotFor(n, slot){
  const L = nestSlotLayout(n);
  if(slot == null || slot === ''){ const i = L.slots.indexOf(null); return i >= 0 ? {ok:true, slot:i} : {ok:false, why:'full'}; }
  slot = Number(slot); if(!Number.isInteger(slot) || slot < 0 || slot >= NEST_SLOTS) return {ok:false, why:'locked'};
  if(slot >= L.open) return {ok:false, why:'locked'};
  if(L.slots[slot]) return {ok:false, why:'taken'};
  return {ok:true, slot};
}
function nurtureCandidates(){ const defs = getCardDefs(), busy = new Set(nestState().eggs.filter(e=> e.kind === 'nurture').map(e=> e.cardId));
  return Object.keys(defs).filter(id=> defs[id] && !defs[id].token && !defs[id].test && defs[id].cardType !== 'materia' && (myCardCopies[id]||[]).length && nestHasLevel0Copy(id) && !busy.has(id)); }
function nestHasLevel0Copy(id){ if(getCardLevel(id) === 0) return true; if(!copyModelOn()) return false; copyModelSync(id); return (myCardCopies[id]||[]).some(c=> copyLevel(id, c) === 0); }
function startNurture(cardId, slot){ const n = nestState(); const at = nestSlotFor(n, slot); if(!at.ok) return at.why;
  if(!canAffordNurture(cardId)) return 'cost';
  const cost = nurtureCostFor(cardId); Object.keys(cost).forEach(k=> myCurrencies[k] = (myCurrencies[k]||0) - cost[k]); saveCurrencies(); noteNestSpecies(cardId);
  nestPinSlots(n);
  const now = Date.now(); n.eggs.push({id:'nur'+now.toString(36)+Math.floor(Math.random()*1e4), kind:'nurture', cardId, laidAt:now, hatchAt: now + Math.round(NURTURE_HOURS*3600e3*nurseTimeFactor()), placed:true, slot: at.slot}); saveNestState(n); return 'ok'; }
function neWalletHTML(kinds){
  return `<div class="ne-wallet" role="group" aria-label="${escapeAttr(TX('ui.ne-wallet-label'))}"><small class="ne-wallet-k">${escapeHtml(TX('ui.ne-wallet-label'))}</small>${(kinds || []).filter(k=> CURRENCY_META[k]).map(k=> currencyPillHTML(k, 'forge-cur-' + k)).join('')}</div>`;
}
function nestNeedToast(text){
  document.querySelectorAll('.np-need-toast').forEach(t=> t.remove());
  const t = document.createElement('div'); t.className = 'np-need-toast'; t.setAttribute('role', 'status'); t.textContent = text;
  document.body.appendChild(t); setTimeout(()=> t.remove(), 2000);
}
function babyRewardInfo(type){ const t = NEST_TYPES[type] ? type : 'woodland', d = NEST_TYPES[t]; return {type: t, icon: d.icon, name: d.name}; }
function nestPicDef(e){ const defs = getCardDefs(); return e.kind === 'baby' ? defs[NEST_BABY_ART[e.type] || NEST_BABY_ART.woodland] : defs['egg-' + (EGG_KINDS[e.kind] ? e.kind : 'woodland')]; }
function packCardPool(defs, pool, exact, gated){
  defs = defs || getCardDefs();
  if(pool === 97) return [...new Set([1, 2, 3, 4, 5, 98].flatMap(n=> packCardPool(defs, n, exact, gated)))];
  const ok = pool === 'basic' ? new Set(BASIC_PACK_TIERS) : (pool===1 && !exact) ? new Set(BASIC_PACK_POOLS) : null;
  const early = gated && !pitchingUnlocked() && !adminModeEnabled;
  const reach = !gated || adminModeEnabled ? Infinity : (()=>{ try{ return trackMapReached(); }catch(e){ return 0; } })();
  return Object.keys(defs).filter(id=>{ const d = defs[id]; if(d.derivedFrom || /@(lv|p)\d/.test(id)) return false;   if(d.token || d.test || isUnattainable(d) || isEasterEgg(d)   || hofBlocked(d, defs) || (SPELLS_SHELVED && d.cardType === 'spell') || isEquipmentDef(d)) return false; if(early && (d.cost||0) > 0) return false; if(!packCardReached(d, reach)) return false; const n = packPoolOf(d); return n && (!pool || (ok ? ok.has(n) : n === pool)); });
}
function rollPackCards(pack, opts){
  if(Array.isArray(pack.slots)){ const rows = getShopPacks(); return pack.slots.flatMap(([pool, n])=> rollPackCards(Object.assign({}, rows.find(p=> !p.slots && PACK_TIER_POOL[p.id] === pool) || {pool, rarityWeights: pack.rarityWeights}, {cards: n}), opts)); }
  const defs = getCardDefs(), pool = packCardPool(defs, pack.pool||1, false, !!(opts && opts.gated));
  if(!pool.length) return [];
  const weights = Object.assign({}, PACK_RARITY_WEIGHT, pack.rarityWeights||{});
  const recent = {};
  const w = id=>{ const v = weights[defs[id].rarity||'common']; const base = v === undefined ? 4 : Math.max(0, +v||0); return base * Math.pow(0.35, recent[id] || 0); };
  const pickW = list=>{ const tot = list.reduce((t,id)=> t + w(id), 0); if(!(tot > 0)) return list[Math.floor(Math.random()*list.length)]; let r = Math.random()*tot; for(const id of list){ r -= w(id); if(r<=0) return id; } return list[list.length-1]; };
  const shares = packRarityShares(pack, defs);
  const pick = !shares ? pickW : list=>{ const cls = {}; list.forEach(id=>{ const k = packRarityClass(defs[id].rarity); if(shares[k] > 0) (cls[k] = cls[k] || []).push(id); });
    const keys = Object.keys(cls); if(!keys.length) return pickW(list);
    const tot = keys.reduce((t, k)=> t + shares[k], 0); let r = Math.random()*tot, k0 = keys[keys.length - 1]; for(const k of keys){ r -= shares[k]; if(r <= 0){ k0 = k; break; } }
    const sub = cls[k0], tw = sub.reduce((t, id)=> t + Math.pow(0.35, recent[id] || 0), 0); let q = Math.random()*tw; for(const id of sub){ q -= Math.pow(0.35, recent[id] || 0); if(q <= 0) return id; } return sub[sub.length - 1]; };
  const out = [];
  const n = pack.cards||PACK_DEFAULT_CARDS, cap = Math.max(1, Math.ceil(n / Math.max(1, pool.length)));
  let guard = 0;
  while(out.length < n && guard++ < 500){ let left = pool.filter(id=> out.filter(x=> x===id).length < cap); if(!left.length) break;
    if(opts && opts.newFirst){ const fresh = left.filter(id=> !out.includes(id) && !copiesOwned(id) && !myUnlockedCardIds.has(id)); if(fresh.length) left = fresh;
      else {
        const nr = left.filter(id=> !out.includes(id)); if(nr.length) left = nr; const low = Math.min(...left.map(id=> copiesOwned(id))); left = left.filter(id=> copiesOwned(id) === low); } }
    out.push(pick(left)); }
  while(out.length < n) out.push(pick(pool));
  return out.sort(()=> Math.random()-0.5);
}
function rollBonusCopy(r, source){
  const d = r && getCardDefs()[r.id]; if(!d || isFactionPoolDef(d)   || Math.random() >= bonusCopyChance(d.rarity)) return false;
  try{ unlockCardForPlayer(r.id, source, {foil: !!r.foil, finish: r.finish || undefined, shiny: !!r.shiny}); }catch(e){ return false; }
  r.bonusCopy = true; return true;
}
function loadSubfactions(){ try{ return new Set(JSON.parse(localStorage.getItem(SUBFACTIONS_KEY) || '[]')); }catch(e){ return new Set(); } }
function packRevealBusy(){ const ov = document.getElementById('packOpenOverlay'); return packRevealInFlight || !!(ov && !ov.hidden) || packRevealQueue.length > 0; }
function rollFactionPackCards(fp, rnd){
  rnd = rnd || Math.random;
  const defs = getCardDefs(), w = id=> legendaryHeldBack(defs[id]) ? 0 : Math.max(0, +(PACK_RARITY_WEIGHT[defs[id].rarity||'common'] ?? 4)||0);
  const pick = list=>{ const tot = list.reduce((t,id)=> t + w(id), 0); if(!list.length || tot <= 0) return list[0] || null; let r = rnd()*tot; for(const id of list){ r -= w(id); if(r <= 0) return id; } return list[list.length-1]; };
  const out = [], gen = factionPackPool(fp, 'general');
  const basicPick = ()=>{ let g = gen.filter(id=> !out.some(o=> o.id === id)); if(!g.length) g = gen; if(REWARD_NEW_FIRST){ const nw = g.filter(id=> !copiesOwned(id)); if(nw.length) g = nw; } return pick(g); };
  if(fp.kind === 'faction'){
    const st = loadFactionPool(), map = trackMapReached(), owed = faction2Owed(st), got = [];
    const own = faction2SideIds(fp.faction), other = faction2SideIds(fp.faction === 'hummingbirds' ? 'otters' : 'hummingbirds'), ford = faction2SideIds('generic');
    const openPick = ()=>{ for(const l of (rnd() < 0.5 ? [ford, other] : [other, ford])){ const id = faction2Draw(st, l, rnd, map, owed, got); if(id) return id; } return null; };
    const slot = (first, from)=>{ let id = first(), f = from; if(!id && from === 'own'){ id = openPick(); f = 'open'; } if(!id){ id = basicPick(); f = 'general'; } if(id){ got.push(id); out.push({id, from: f}); } };
    for(let i = 0; i < FACTION_PACK_OWN; i++) slot(()=> faction2Draw(st, own, rnd, map, owed, got), 'own');
    for(let i = 0; i < FACTION_PACK_GENERAL; i++) slot(openPick, 'open');
    saveFactionPool(st);
    return {pulls: out, bonus: null};
  }
  const own = factionPackPool(fp, 'own');
  for(let i = 0; i < FACTION_PACK_OWN; i++){ const id = pick(own); if(id) out.push({id, from:'own'}); }
  for(let i = 0; i < FACTION_PACK_GENERAL; i++){ const id = basicPick(); if(id) out.push({id, from:'general'}); }
  return {pulls: out, bonus: null};
}
function trackMapReached(){ try{ const prog = loadConquestProgress(); const mains = mainConquestMaps(); let hi = 0; mains.forEach((m, i)=>{ if(!m.endless   && (prog.completed||[]).some(cid=> cid.indexOf(m.id + ':') === 0)) hi = i; }); return hi; }catch(e){ return 0; } }
function factionTrackPool(){ const fp = FACTION_PACKS[myFactionPackId()]; return fp ? factionPackPool(fp, 'own') : []; }
function cardRewardTokens(node){ return ((node && node.rewardTokens) || []).filter(t=> REWARD_TOKENS[t] && !REWARD_TOKENS[t].item); }
function journeysOpen(){ if(JOURNEYS_HIDDEN && !journeysAdminOnly()) return false; const i = mainConquestMaps().findIndex(m=> m.id === 'ml'); try{ return i >= 0 && isMapUnlocked(mainConquestMaps()[i], loadConquestProgress()); }catch(e){ return false; } }
function journeyStepFor(mapId, nodeKey){ const st = loadJourneys(); return Object.keys(SUBFACTION_JOURNEYS).find(k=>{ const j = SUBFACTION_JOURNEYS[k], n = st[k]|0, step = j.steps[n]; return step && step[0] === mapId && step[1] === nodeKey; }) || null; }
function subfactionTrackPool(id){ const fp = FACTION_PACKS[id]; return fp ? factionPackPool(fp, 'own') : []; }
function saveFreePacks(o){ try{ localStorage.setItem(FREE_PACKS_KEY, JSON.stringify(o)); }catch(e){} }
function baseCardBossGrowth(node, isFirstClear){
  if(!isFirstClear || !node) return null;
  const kind = baseKind(node.kind||'skirmish'), out = {levels:[], copies:[], dust:0, dustSlots:[]};
  if(['boss','finalboss','raidboss'].includes(kind)){
    const ids = deckBaseCardIds().filter(id=> getCardLevel(id) < playerLevelCap(id)).sort((a, b)=> getCardLevel(a) - getCardLevel(b));
    const maxed = deckBaseCardIds().filter(id=> getCardLevel(id) >= playerLevelCap(id));
    for(let i = 0; i < BASE_GROWTH_PER_BOSS; i++){
      const id = ids[i];
      if(id){ const L = getCardLevel(id); myCardLevels[id] = L + 1; out.levels.push({id, to:L + 1}); }
      else { const c = levelUpCostRaw(5, 'otter-kit'), d = Math.max(1, c.dust); out.dust += d; out.dustSlots.push({id: maxed[out.dustSlots.length % Math.max(1, maxed.length)] || null, dust:d}); }
    }
    if(out.levels.length) saveCardLevels();
  } else if(kind === 'elite'){
    const ids = deckBaseCardIds();
    if(ids.length){ const id = ids[Math.floor(Math.random()*ids.length)]; unlockCardForPlayer(id, 'baseGrowth'); out.copies.push(id); }
    else { const d = duplicateValue('otter-kit').dust || 20; out.dust += d; out.dustSlots.push({id:null, dust:d}); }
  } else return null;
  if(out.dust) grantCurrency('dust', out.dust);
  return (out.levels.length || out.copies.length || out.dust) ? out : null;
}
function buyPack(packId, btnEl, qty, opts){
  qty = Math.max(1, qty|0 || 1);
  const busy = document.getElementById('packOpenOverlay'); if(busy && !busy.hidden) return;
  let pack = shopPacksAll().find(p=>p.id===packId);
  const wander = !!(opts && opts.wanderer);
  if(wander){ const ws = wandererState(); if(!pack || !ws.found || ws.bought){ if(btnEl) denyShake(btnEl); return; } pack = Object.assign({}, pack, {cost: wandererDealCost(pack)}); qty = 1; }
  if(pack && pack.id === MYSTERY_PACK_ID && !pack.anytime) qty = Math.min(qty, mysteryPacksLeft());
  if(!pack || !qty || !packOnSale(pack) || !isSignedIn() || !canAffordPacks(pack, qty)){ if(btnEl) denyShake(btnEl); return; }
  if(!packPoolReady(pack)){ showToast(TX('toast.this-pack-has-only-card-you', {v1: packCardPool(null, pack.pool||1).length, v2: packCardPool(null, pack.pool||1).length===1?'':'s'}), 'error'); if(btnEl) denyShake(btnEl); return; }
  const faceK0 = Math.floor(Math.random() * 8);
  packPressFeedback(pack, faceK0);
  try{ SoundKit.coinRegister(); }catch(e){}
  let ran = false;
  const run = ()=>{
    if(!packOnSale(pack) || !isSignedIn() || !canAffordPacks(pack, qty) || (wander && (wandererState().bought || !wandererState().found))){ packPressClose(); return; }
    const opened = [];
    if(qty > 1){ const c = packSetCost(pack, qty); myCurrencies.gold -= c.gold; myCurrencies.gems -= c.gems; }
    for(let i=0; i<qty; i++){ const o = purchasePackOnce(pack, qty > 1); if(!o) break; opened.push(o); }
    saveCurrencies();
    if(opened.some(o=> o.leveledId)) saveCardLevels();
    if((pack.pool||1) !== 99) opened.forEach(()=>{ const pc = rollPackCastle(); if(pc){ const ch = CHARACTER_DEFS[pc.id]; setTimeout(()=>{ try{ showToast(`🏰 ${pc.kind === 'new' ? TX('toast.a-new-castle-in-the-pack') : TX('toast.a-spare-castle')}: ${ch.icon} ${ch.name}!`, 'ok'); }catch(e){} }, 2500); } });
    try{ bumpQuestCounter('packsOpened', opened.length); }catch(e){}
    if(pack.id === MYSTERY_PACK_ID && !pack.anytime && opened.length) noteMysteryBought(opened.length);
    if(wander && opened.length){ const ws = wandererState(); ws.bought = true; saveWandererState(ws); const wb = document.querySelector('[data-wander-buy]'); if(wb){ wb.outerHTML = '<button type="button" class="btn" disabled>Bought today</button>'; } }
    refreshShopAfford();
    try{ if((pack.pool||1)===99) setTimeout(()=>{ try{ SoundKit.mysteryBoing(); }catch(e){} }, 380); }catch(e){}
    if(!opened.length){ packPressClose(); return; }
    if(opened[0] && opened[0].faceK == null) opened[0].faceK = faceK0;
    Promise.resolve(openPackAnimation(pack, opened, {bundle: qty > 1 ? qty : 0, buyAgain: wander || !opened.length ? null : {packId: pack.id, qty}})).catch(e=>{ console.error('[Bramblewood] pack opener did not load', e); packPressClose(); });
  };
  const go = ()=>{ if(ran) return; ran = true; try{ run(); }catch(e){ console.error('[Bramblewood] pack buy', e); packPressClose(); } };
  if(document.hidden) setTimeout(go, 0); else { requestAnimationFrame(()=> setTimeout(go, 0)); setTimeout(go, 1500); }
}
function holdToDo(btn, done){
  let t0 = 0, raf = 0;
  const set = p=> btn.style.setProperty('--hold', p), off = ()=>{ t0 = 0; cancelAnimationFrame(raf); btn.classList.remove('is-holding'); };
  const frame = ()=>{ const p = Math.min(1, (performance.now() - t0) / HOLD_MS); set(p); if(p < 1) raf = requestAnimationFrame(frame); else { off(); done(); } };
  const start = ()=>{ if(t0) return; t0 = performance.now(); btn.classList.add('is-holding'); raf = requestAnimationFrame(frame); };
  const end = ()=>{ if(!t0) return; off(); set(0); denyShake(btn); };
  let pressed = 0;
  btn.addEventListener('pointerdown', e=>{ if(e.button) return; pressed = 1; try{ btn.setPointerCapture(e.pointerId); }catch(_){} start(); });
  btn.addEventListener('pointerup', end); btn.addEventListener('pointercancel', end); btn.addEventListener('contextmenu', e=> e.preventDefault());
  btn.addEventListener('keydown', e=>{ if(e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); if(e.repeat) return; start();
    const eat = x=>{ if(x.key !== e.key) return; x.preventDefault(); if(x.type === 'keyup'){ removeEventListener('keydown', eat, true); removeEventListener('keyup', eat, true); end(); } }; addEventListener('keydown', eat, true); addEventListener('keyup', eat, true); });
  btn.addEventListener('blur', end);
  btn.addEventListener('click', ()=>{ if(!pressed) done(); pressed = 0; });
}
function netErrText(err){ const raw = String((err && (err.message || err.details)) || ''); return raw || TX('net.something-went-wrong'); }
async function loadGuildBrowseList(){
  if(!sbClient) return;
  try{
    const { data, error } = await sbClient.from('guilds').select('id,name,tag,icon,created_by').order('name', {ascending:true}).limit(50);
    if(error) throw error;
    guildBrowseList = data || []; guildBrowseError = false;
  }catch(e){ guildBrowseList = []; guildBrowseError = true; }
  if(currentTab==='guild' && !myGuild) renderGuild();
}
async function renameGuild(guildId, rawName, currentName){
  if(!sbClient || !cloudUserId) return {error: TX('net.guild-rename-sign-in')};
  const chk = guildNameProblem(rawName, currentName); if(chk.err) return {error: chk.err};
  if(renameTickets() < 1) return {error: TX('ui.guild-rename-no-ticket', {price: RENAME_TICKET_PRICE})};
  let res;
  try{ res = await sbClient.rpc('rename_guild', {p_guild: guildId, p_name: chk.name}); }catch(e){ return {error: TX('net.guild-rename-failed', {err: netErrText(e)})}; }
  const { data, error } = res || {};
  if(error){
    if(guildRenameRpcMissing(error)) return {error: TX('net.guild-rename-not-on'), notOn: true};
    const m = String(error.message || '');
    if(error.code === '23505' || /name_taken|duplicate|unique/i.test(m)) return {error: TX('net.guild-name-taken')};
    if(error.code === '42501' || /not_owner/i.test(m)) return {error: TX('net.guild-rename-not-owner')};
    if(/bad_length|guilds_name_len/i.test(m)) return {error: TX('ui.guild-name-length', {min: GUILD_NAME_MIN, max: GUILD_NAME_MAX, n: Array.from(chk.name).length})};
    return {error: TX('net.guild-rename-failed', {err: netErrText(error)})};
  }
  spendRenameTicket();
  return {ok: true, name: (typeof data === 'string' && data) ? data : chk.name};
}
function guildSkillText(s){
  switch(s.id){
    case 'rooted_walls': return {name: TX('ui.gskill-rooted-walls-name'), desc: TX('ui.gskill-rooted-walls-desc', {pct: s.perLevel})};
    case 'sharp_thorns': return {name: TX('ui.gskill-sharp-thorns-name'), desc: TX('ui.gskill-sharp-thorns-desc')};
    case 'second_wind': return {name: TX('ui.gskill-second-wind-name'), desc: TX('ui.gskill-second-wind-desc')};
    case 'sap_return': return {name: TX('ui.gskill-sap-return-name'), desc: TX('ui.gskill-sap-return-desc')};
    case 'guild_chest': return {name: TX('ui.gskill-guild-chest-name'), desc: TX('ui.gskill-guild-chest-desc')};
    case 'ally_banners': return {name: TX('ui.gskill-ally-banners-name'), desc: TX('ui.gskill-ally-banners-desc')};
    case 'seed_satchel': return {name: TX('ui.gskill-seed-satchel-name'), desc: TX('ui.gskill-seed-satchel-desc')};
  }
  return {name: s.id, desc: ''};
}
function guildRosterPanelHTML(guild, members){
  const mine = members.find(m=>m.profile_id===cloudUserId);
  const isOwner = mine && mine.role==='owner';
  return `<div class="panel">
      <h2>${escapeHtml(guild.icon)} ${escapeHtml(guild.name)} <span class="panel-sub-inline">[${escapeHtml(guild.tag)}]</span></h2>
      <p class="panel-sub">${members.length} member${members.length===1?'':'s'}${isOwner?' — you founded this guild.':'.'}</p>
      <div class="guild-actions-row">
        <!-- Guild Fight (2026-09-29): hidden rather than shown as a disabled/"coming soon" stub —
             per explicit directive, the live game should never tell a player a feature isn't live
             yet. The mechanic still isn't designed, so it simply doesn't appear here until it is;
             no not-wired button or "coming soon" alert should ship in its place. -->
        ${isOwner ? `<button class="btn" id="guildRenameBtn" title="${escapeAttr(TX('ui.guild-rename-btn-tip'))}">✏️ Rename guild <small>· 1 🎫 (${renameTickets()})</small></button>` : ''  }
        <button class="btn" id="guildLeaveBtn">🚪 Leave Guild</button>
      </div>
    </div>
    <div class="panel">
      <h2>👥 Roster</h2>
      <div class="rank-table">
        <div class="rank-row rank-row-3col rank-row-head"><span>Player</span><span>Role</span><span>Rating</span></div>
        ${members.map(m=>`<div class="rank-row rank-row-3col ${m.profile_id===cloudUserId?'is-me':''}">
          <span>${escapeHtml((m.profiles&&m.profiles.display_name)||'Woodland Warrior')}${m.profile_id===cloudUserId?' (you)':''}</span>
          <span>${m.role==='owner'?'👑 Owner':'Member'}</span>
          <span>${Math.round((m.profiles&&m.profiles.rating)||RANK_MEAN)}</span>
        </div>`).join('')}
      </div>
    </div>`;
}
function res3LevelRewardIcon(k){ if(k === 'leaves') return '🍁';   return k === 'card' ? '🃏' : k === 'faction' ? ((FACTION_PACKS[myFactionPackIdSafe()] || {}).icon || '🦦') : ((getShopPacks().find(p=> p.id === res4LevelPackId(k)) || {}).icon || '📦'); }
function res4MonthName(key){ try{ const [y, m] = String(key).split('-').map(Number); return new Date(y, m - 1, 1).toLocaleString(undefined, {month:'long'}); }catch(e){ return key; } }
function res4TrailOnNotice(rank, claimedToday){
  const st = res4TrailState(); res4TrailEarn(st, TRAIL_NOTICE_PTS[rank] || TRAIL_NOTICE_PTS.C, 'ui.res4-why-notice', {rank});
  TRAIL_DAY_TIERS.forEach((t, i)=>{ if(claimedToday >= t.notices && !st.dayTiers.includes(i)){ st.dayTiers.push(i); res4TrailEarn(st, t.pts, 'ui.res4-why-day', {n: i + 1}); } });
}
function res4TrailChallengeLabel(c){ return TX(c.label, {n: c.goal}); }
function res4TrailClaimAll(){
  const st = res4TrailState(), out = {}; for(let t = 1; t <= res4TrailTier(st.pts); t++){ if(st.claimed.includes(t)) continue; const c = res4TrailClaim(t) || {}; Object.entries(c).forEach(([k, v])=> out[k] = (out[k] || 0) + v); }
  while(res4TrailClaimChest()){} return out;
}
function profileAccountHTML(extra){
  const on = isSignedIn();
  const body = !on ? `<span class="sr-only" id="cloudSyncStatusLine"></span>${authFormHTML('profile')}` : `<p class="pf-acct-line">${cloudUserEmail ? escapeHtml(cloudUserEmail) + ' · ' : ''}<span id="cloudSyncStatusLine">Checking…</span></p>
    ${userHasPasswordIdentity() ? '' : `<details class="add-password"><summary>Add a password (to also log in with email)</summary>
      <form id="addPasswordForm" class="auth-email-form"><input id="addPasswordInput" type="password" placeholder="New password (8+ characters)" autocomplete="new-password" minlength="8"><div class="auth-actions"><button type="submit" class="btn primary">Save password</button></div><div class="cloud-link-msg" id="addPasswordMsg" hidden></div></form></details>`}`;
  return `<details class="panel pf-account" id="cloudAccountPanel"><summary><span class="pf-dot${on ? ' ok' : ''}" aria-hidden="true"></span>${on ? `<b>${escapeHtml(cloudUserLabel || 'Your account')}</b>` : `<b>${escapeHtml(TX('ui.pf-signin'))}</b>`}<span class="pf-go" aria-hidden="true">›</span></summary>
    ${body}${extra}
  </details>`;
}
function adminWipeProgress(){ try{ Object.keys(localStorage).filter(k=> /^(bramblewood|bw_)/.test(k) && !DEVICE_SETTING_KEYS.test(k) && !RESET_KEEP.test(k)).forEach(k=> localStorage.removeItem(k)); sessionStorage.clear(); }catch(e){}
  try{ localStorage.setItem(PROGRESS_SHRINK_OK_KEY, '1'); }catch(e){} }
function adminResetCodex(){
  try{ localStorage.removeItem(SEEN_KEY); localStorage.removeItem(DISCOVERED_KEY); }catch(e){}
  mySeenCardIds = new Set(); myDiscoveredCardIds = new Set(); try{ localStorage.setItem(SEEN_KEY, '[]'); }catch(e){}
  showToast('📖 The Codex forgot every card you had seen. Cards you own still show.', 'ok');
}
function adminResetToMap(n){
  n = Math.max(0, Math.floor(+n || 0)); const fac = loadFactionChoice();
  adminWipeProgress();
  try{ localStorage.setItem(PENDING_MAP_RESET_KEY, JSON.stringify({n, fac})); }catch(e){}
  location.reload();
}
function saveNpcFriends(a){ try{ localStorage.setItem(NPC_FRIENDS_KEY, JSON.stringify(a)); }catch(e){} }
function friendsExtrasHTML(realFriends){
  const mine = loadNpcFriends(), offer = NPC_FRIEND_PICKS.filter(p=> !mine.includes(p.who));
  const nobody = !realFriends && !mine.length;
  const woodland = mine.length ? `<section class="fr-section"><h3>Woodland friends <span class="fr-count">${mine.length}</span></h3>${mine.map(k=> npcFriendRowHTML(k, true)).join('')}</section>` : '';
  const suggest = offer.length && !realFriends ? `<section class="fr-section fr-suggest ${nobody && !npcSuggestRevealed ? 'is-waiting' : ''}" id="frSuggest" ${nobody && !npcSuggestRevealed ? 'hidden' : ''}>
      <h3>${nobody ? 'No one yet? These folk would like a friend' : 'More folk to befriend'}</h3>${offer.slice(0, 4).map(p=> npcFriendRowHTML(p.who, false)).join('')}</section>` : '';
  const seen = new Set(), recent = loadRecentOpponents().map((o, i)=> Object.assign({i}, o)).filter(o=>{ const n = (o.name || '').trim(); if(!n || seen.has(n)) return false; seen.add(n); return true; }).slice(0, 6);
  const defs = getCardDefs();
  const recentSec = `<section class="fr-section fr-recent"><h3>🕑 Recently played</h3>${recent.length ? recent.map(o=>{ const top = Object.keys(o.deck || {}).sort((a, b)=> o.deck[b] - o.deck[a]).slice(0, 4).map(id=> defs[id] ? defs[id].icon : '').join('');
      return `<div class="fr-row"><div class="fr-avatar" aria-hidden="true">${escapeHtml((o.name || '?').trim().charAt(0).toUpperCase())}</div>
        <div class="fr-main"><div class="fr-name">${escapeHtml(o.name || 'Opponent')}</div><div class="fr-sub"><span class="ro-res ${o.result || ''}">${o.result==='win' ? 'Won' : o.result==='loss' ? 'Lost' : 'Draw'}</span> · ${escapeHtml(RECENT_OPP_MODE_LABEL[o.mode] || o.mode || '')} · ${relTime(new Date(o.at || Date.now()).toISOString())} <span aria-hidden="true">${top}</span></div></div>
        <div class="fr-actions"><button type="button" class="btn small ghost" data-fr-ro="${o.i}">🃏 Deck</button></div></div>`; }).join('')
    : '<p class="fr-empty">Nobody yet. The players and decks you face show up here.</p>'}</section>`;
  return woodland + suggest + recentSec;
}
async function socialRemove(otherId){
  const r = Social.rows.find(r=> (r.requester_id===otherId && r.addressee_id===cloudUserId) || (r.addressee_id===otherId && r.requester_id===cloudUserId));
  if(!r) return;
  const { error } = await sbClient.from('friendships').delete().eq('id', r.id); if(error) throw error;
}
function marketNet(price){ return Math.max(1, Math.floor((Math.floor(Number(price)||0) * Math.round((1-MARKET_FEE)*100)) / 100)); }
function marketGrantBought(l, data){
  const esc = marketEscrowOf(data), n0 = (myCardCopies[l.card_id] || []).length, h0 = loadPitchHeld().length;
  unlockCardForPlayer(l.card_id, 'market', esc ? {shiny: !!esc.s} : undefined);
  if(esc) return marketTakeCopy(l.card_id, esc, n0, h0);
  const c = myCardCopies[l.card_id]; if(l.foil && c && c.length){ c[c.length-1].foil = true; saveCardCopies(); }
}
async function marketClaimProceeds(){
  try{
    const { data, error } = await walletBooked(()=> sbClient.rpc('claim_market_proceeds'), r=> !r.error && (r.data || []).length > 0); if(error) throw error;
    (data||[]).forEach(l=>{ const net = marketNet(l.price); const d = Registry.card(l.card_id); showToast(TX('toast.sold-for', {v1: d?d.name:'a card', net, v3: (CURRENCY_META[l.currency]||{}).label||l.currency}), 'ok'); });
  }catch(e){}
}
function ownedForSale(){
  return Object.keys(myCardCopies).filter(id=> (myCardCopies[id]||[]).length>1 && Registry.card(id) && marketSellIdx(id) >= 0).sort((a,b)=> Registry.card(a).name.localeCompare(Registry.card(b).name));
}
function marketSellHTML(){
  if(!isSignedIn()) return `<p class="fr-empty">Sign in to sell cards.</p><button type="button" class="btn primary" id="mkSignIn">Sign in</button>`;
  const owned = ownedForSale();
  if(!owned.length) return '<p class="fr-empty">You don’t own any cards to sell yet. Cards you win or open in packs show up here.</p>';
  if(!Market.sellId || !owned.includes(Market.sellId)) Market.sellId = owned[0];
  const copies = myCardCopies[Market.sellId]||[]; const d = Registry.card(Market.sellId);
  const inDeck = (myDeckCounts[Market.sellId]||0) > 0 && copies.length<=1;
  return `<form class="mk-sell" id="mkSellForm">
    <label class="inv-label" for="mkSellCard">Card</label>
    <select id="mkSellCard">${owned.map(id=>`<option value="${escapeAttr(id)}" ${id===Market.sellId?'selected':''}>${escapeHtml(Registry.card(id).name)} (×${myCardCopies[id].length})</option>`).join('')}</select>
    <div class="mk-sell-preview">${cardTileHTML(d, {inPlay:true, size:'full'})}</div>
    ${inDeck ? '<p class="inv-deck is-bad">⚠️ This is your only copy and it’s in your deck — selling it removes it from your collection.</p>' : ''}
    <div class="mk-sell-row">
      <label>Price <input type="number" id="mkSellPrice" min="1" max="100000" value="${Market.sellPrice}"></label>
      <label>Currency <select id="mkSellCur">${marketCurrencies().map(c=>`<option value="${c.id}" ${c.id===Market.sellCurrency?'selected':''}>${escapeHtml(c.label)}</option>`).join('')}</select></label>
    </div>
    <p class="tk-hint" id="mkNet">You’ll receive ${marketNet(Market.sellPrice)} after the ${Math.round(MARKET_FEE*100)}% market fee. The card leaves your collection while it’s listed; cancel any time to get it back.</p>
    <button type="submit" class="btn primary">List for sale</button>
  </form>`;
}
function ui12EnterAfterSignIn(){
  ui12WhenCloudSettles(()=>{
    const splash = document.getElementById('splashScreen');
    if(!isSignedIn() || entranceStarted || !splash || splash.hidden) { try{ renderEntranceAuth(); }catch(e){} return; }
    if(!(myProfile && myProfile.name)){ const g = cloudUserLabel && cloudUserLabel !== cloudUserEmail ? cloudUserLabel.split(' ')[0].slice(0, 24) : '';
      saveMyProfile(Object.assign({}, myProfile || {}, {name: nameLongEnough(g) ? g : 'Woodland Warrior'}));
      if(nameLongEnough(g) && cloudSyncSettled() && sbClient) try{ sbClient.from('profiles').update({display_name: g}).eq('id', cloudUserId).then(()=>{}, ()=>{}); }catch(e){} }
    try{ renderEntranceAuth(); }catch(e){}
    triggerEntranceAnimation();
  });
}
function setCaveMask(el, img, comp){ el.classList.add('is-masked'); el.style.webkitMaskImage = el.style.maskImage = img;
  el.style.webkitMaskComposite = comp ? comp.split(', ').map(c=> c === 'add' ? 'source-over' : 'source-in').join(', ') : 'source-in'; el.style.maskComposite = comp || 'intersect'; }
function caveSeeded(str){ let h = 2166136261 >>> 0; for(let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return ()=>{ h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
function rainChanceFor(mapId, season){
  if(!mapIsOutdoors(mapId)) return 0;
  const b = RAIN_BIOME_CHANCE[MAP_BIOME_OF[mapId]]; return Math.min(.9, (b == null ? .12 : b) * (RAIN_SEASON_MULT[season] || 1));
}
function setShadersEnabled(on){
  try{ localStorage.setItem(SHADER_KEY, on ? 'on' : 'off'); }catch(e){}
  if(!on){ if(ShaderM) ShaderM.destroyAll(); return; }
  mountEntranceShaders();
  try{ if(currentTab==='home') mountSceneShader(document.querySelector('#view-home .hs-back'), {scale: 0.5, intensity: 0.8});
       if(currentTab==='play' && playSubTab==='conquest' && !matchState && !conquestWorldView) mountMapShader(conquestShaderHost(), conquestSelectedMap); }catch(e){}
}
function bubbleFollowRead(f){
  let a = f.anchor;
  if(!a.isConnected && f.uid){ const fresh = document.querySelector(`.board-card[data-uid="${f.uid}"]`); if(fresh) a = fresh; }
  if(!a.isConnected && f.lkey){ const fresh = document.querySelector(`#conquestCanvas [data-lkey="${f.lkey}"]`); if(fresh){ a = fresh; a._bubble = f.b; } }
  f.anchor = a; f.r = a.isConnected ? a.getBoundingClientRect() : null;
}
function chatterSideOf(el){
  try{ const bf = document.getElementById('battlefieldEl'), r = el.getBoundingClientRect(), b = bf.getBoundingClientRect(); return (r.top + r.height/2) < (b.top + b.height/2) ? 'B' : 'A'; }catch(e){ return 'A'; }
}
function maybeSpeakHQ(side, bank, opts){
  if(side!=='A' && side!=='B') return;
  const lines = SPEECH_BANKS[bank]; if(!lines || !lines.length) return;
  const force = !!(opts && opts.force);
  const key = 'hq-'+side;
  const now = Date.now();
  if(!force){
    if(voiceLinesMode() === 'off') return;
    const last = lastSpokeAt.get(key)||0;
    if(now - last < SPEECH_COOLDOWN_MS) return;
    if(Math.random() > SPEECH_CHANCE) return;
  }
  const el = hqTileEl(side); if(!el) return;
  if(!chatterAllow(side, force, force)) return;
  lastSpokeAt.set(key, now);
  const line = lines[Math.floor(Math.random()*lines.length)];
  { const h = {handled:false}; fxHook('castleSpeech', el, line, h); if(!h.handled) showSpeechBubble(el, line); }
  SoundKit.voiceTone(side==='A' ? 1000 : 2000);
}
function barkIsVip(c, d){
  d = d || {}; const m = matchState;
  if(c && (c.isLeader || c.gladiatorLeader || (m && m.leaderUid != null && String(c.uid) === String(m.leaderUid)))) return true;
  if(d.boss || d.worldBoss || d.supreme || (d.effects && d.effects.leader)) return true;
  const a = d.archetypes || []; return a.includes('Leader') || a.includes('King');
}
function barkVoiceFor(d){
  d = d || {}; const arch = d.archetypes || [], sp = d.species || [];
  let v = null; for(const a of arch){ if(BARK_VOICE_BY_ARCH[a]){ v = BARK_VOICE_BY_ARCH[a]; break; } }
  if(!v) for(const s of sp){ if(BARK_VOICES[s]){ v = BARK_VOICES[s]; break; } }
  v = Object.assign({base:360, rate:12, wave:'triangle', spread:.2, formant:2.4}, v || {});
  let h = 0; const id = String(d.id || d.name || ''); for(let i = 0; i < id.length; i++) h = (h*31 + id.charCodeAt(i)) >>> 0;
  v.base = v.base * (0.93 + (h % 15) / 100);
  return v;
}
function barkShow(item){
  const now = Date.now();
  if(now < barkBusyUntil && !(item.forced && !(barkCurrent && barkCurrent.forced))){
    if(!item.forced) return false;
    if(barkQueue.length < 3) barkQueue.push(item);
    setTimeout(barkDrain, barkBusyUntil - now + 60); return true;
  }
  if(item.kind === 'play' && (item.waits = (item.waits || 0) + 1) <= 24 && document.querySelector('.throne-crown')){ setTimeout(()=> barkShow(item), 160); return true; }
  const el = boardCardEl(item.uid);
  if(!el || !el.isConnected){
    if(item.kind === 'play' && item.tries < 8){ item.tries++; setTimeout(()=> barkShow(item), 160); return true; }
    return false;
  }
  if(barkCurrent && barkCurrent.bubble && barkCurrent.bubble.isConnected) barkCurrent.bubble.remove();
  if(!chatterAllow(chatterSideOf(el), item.forced, item.forced)) return false;
  showSpeechBubble(el, item.text, 'is-bark' + (/^\s*\*/.test(item.text) ? ' is-sound' : ''), {hold:BARK_HOLD_S});
  item.bubble = el._bubble; barkCurrent = item; barkBusyUntil = now + BARK_SHOW_MS; lastSpokeAt.set(item.uid, now);
  try{ SoundKit.at(el, ()=> SoundKit.barkBabble(item.text, item.voice)); }catch(e){}
  return true;
}
function removeDragGhost(g){ if(!g) return; const h = g.__host; if(g.isConnected) g.remove(); if(h && h.isConnected) h.remove(); }
function rankSave(s){ try{ localStorage.setItem(RANK_KEY, JSON.stringify(s)); }catch(e){} }
function rankOutHTML(o){
  if(!o) return ''; if(RANK_NOTE[o.note]) return `<span class="rank2-out" role="status">${escapeHtml(rankNoteText(o))}</span>`;
  const a = o.a; if(!a) return '';
  if(!a.lv) return `<span class="rank2-out"><b>${escapeHtml(TX(a.final ? 'ui.rank2-final' : 'ui.rank2-place', {n: a.n | 0, max: a.max | 0}))}</b>${rankPips(a.n, a.max)}</span>`;
  const d = rankNum(o.d), sg = rankSg;
  return `<span class="rank2-out">${rankHex(a.lv)}<b>${escapeHtml(rankText(a))}</b>${d == null ? '' : `<span class="rank2-d ${d >= 0 ? 'raid-rating-up' : 'raid-rating-down'}" aria-label="${escapeAttr(TX('ui.rank2-pts', {n: sg(d)}))}">${d >= 0 ? '▲' : '▼'} <b>${Math.abs(d)}</b></span>`}</span>${
    Array.isArray(o.why) && o.why.length > 1 ? `<span class="rank2-why">${o.why.filter(w=> RANK_WHY[w[0]]).map(w=> `<span>${escapeHtml(_t(TX(RANK_WHY[w[0]])))  } ${sg(Number(w[1]) || 0)}</span>`).join('')}</span>` : ''}`;
}
function rankBoardHTML(kind, sh){
  const h = rankHome[kind], say = k=> `<div class="empty-hint">${escapeHtml(TX(k))}</div>`;
  if(rankHomeErr[kind] || (!h && typeof navigator !== 'undefined' && navigator.onLine === false)) return netErrorHTML(TX('net.leaderboard-failed'), 'leaderboard', ()=>{ rankHomeErr[kind] = false; rankWaited = false; delete rankHomeAt[kind]; renderRanking(); });
  if(!h) return say('ui.rank2-loading');
  if(rankTab === 'world') return rankRowsHTML(h.world || []);
  return h.group ? rankRowsHTML(h.group.rows || []) : say(sh.placement ? 'ui.rank2-g-place' : 'ui.rank2-g-soft');
}
function rankRunDone(run){
  if(!run || !(run.fights > 0) || run.rank) return; const id = run.id;
  try{ run.rank = rankFinish('expedition', id, Math.max(0, Math.min(10, run.wins | 0)), null, out=>{ expeditionUpdate(s=>{ if(!s.run || s.run.id !== id) return false; s.run.rank = out; return true; }); try{ expeditionOnSaveChanged(); }catch(e){} }); }catch(e){ console.warn('rank', e); }
}
function expIsV4(run){ return !!run && run.v === BramblewoodRogue.ROUND_V; }