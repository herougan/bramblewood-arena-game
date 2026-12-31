
function migrateNodeIdString(s){
  if(typeof s !== 'string' || s.indexOf(':') < 0) return s;
  return s.replace(/(^|[^A-Za-z0-9_-])(m[a-z0-9]+):([A-Za-z0-9-]+)(?![A-Za-z0-9-])/g, (all, pre, mid, key)=>{ const k = migrateNodeKey(mid, key); return k === key ? all : `${pre}${mid}:${k}`; });
}
function isCrabDef(d){ return !!d && ((d.species||[]).some(s=> /^(Crustacean|Crab)$/i.test(s)) || /crab/i.test(d.name||'')); }
function skillIconFor(k, d){ if(d && Array.isArray(d.mysterySkills) && d.mysterySkills.includes(k)) return '❓';   if(k === 'transform'){ const tf = d && d.effects && d.effects.transform; if(tf && TRANSFORM_ICON[tf.name]) return TRANSFORM_ICON[tf.name]; }
  return (k === 'fork' && isCrabDef(d)) ? '🦞' : (SKILL_ICON[k] || ''); }
function eng19BloomFillText(bc){ bc = bc || {}; const w = (Array.isArray(bc.when) ? bc.when : [bc.when]).filter(Boolean).map(x=> String(x).toLowerCase().replace(/\s+/g, ''));
  if(!w.length) return ''; const parts = w.map(k=> ENG19_BLOOM_KEYS.includes(k) ? TX('ui.eng19-bc-' + k) : (BLOOM_COPY_COND_NAMES[k] || k));
  const L = Math.max(0, Math.round(Number(bc.lumber) || 0)); if(L) parts.push(TX('ui.eng19-bloom-lumber', {n: L}));
  return TX(bc.mode === 'or' && !L ? 'ui.eng19-bloom-any' : 'ui.eng19-bloom-all', {list: parts.join('; ')}); }
function ritualFromVals(v){ const a = Array.isArray(v) ? v : [v, v, v], out = {}; RITUAL_CONDS.forEach((c, i)=>{ const n = Math.max(0, Math.round(Number(a[i])||0)); if(n) out[c.k] = n; }); return Object.keys(out).length ? out : null; }
function ritualShapeHTML(corners, opts){ opts = opts || {}; const n = corners.length, W = opts.w || 120, H = opts.h || 104, cx = W / 2, R = opts.r || Math.min(W, H) * 0.36, cy = n === 3 ? H * 0.58 : H / 2;
  const pts = corners.map((_, i)=>{ const t = -Math.PI / 2 + i * 2 * Math.PI / Math.max(1, n); return [cx + (n === 2 ? (i ? 1 : -1) * R : R * Math.cos(t)), n === 2 ? cy : cy + R * Math.sin(t)]; });
  const shape = n >= 3 ? `<polygon points="${pts.map(p=> p.map(x=> x.toFixed(1)).join(',')).join(' ')}"/>` : n === 2 ? `<line x1="${pts[0][0]}" y1="${cy}" x2="${pts[1][0]}" y2="${cy}"/>` : '';
  return `<span class="ritual-shape${opts.cls ? ' ' + opts.cls : ''}" style="width:${W}px; height:${H}px" role="group" aria-label="${escapeAttr(opts.label || 'Ritual')}"><svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${shape}</svg>${corners.map((c, i)=> `<span class="rs-pt" style="left:${pts[i][0].toFixed(1)}px; top:${pts[i][1].toFixed(1)}px">${c.html}</span>`).join('')}</span>`; }
function bloomToText(bw){ return bloomLabel(bw).replace(/^Bloom \(|\)/g, '').replace(':', ''); }
function grantText(g){ g = g || {}; const st = (g.attack || g.health) ? [`+${Number(g.attack)||0}/+${Number(g.health)||0}`] : [];
  return st.concat(Object.entries(g).filter(([k])=> k !== 'attack' && k !== 'health').map(([k, v])=>{ const pd = PASSIVE_DEFS.find(p=> p.key===k); return `${SKILL_ICON[k] ? SKILL_ICON[k] + ' ' : ''}${pd ? pd.label : k}${valSuffix(v)}`; })).join(', '); }
function trigStatusName(k){ return TX('ui.eng36-st-' + ({poison:'venom', fragile:'brittle'}[k] || k)); }
function e22Head(k, v, e){
  if(k === 'fortification'){ const z = e22BuildSize(v); return TX('ui.e22-build-head', {a: z.atk, h: z.hp}); }
  if(k === 'fortify') return TX('ui.e22-fortify-head', {x: e22FortifyText(v)});
  if(k === 'unfortify') return TX('ui.eng27-unfortify-head', {x: eng27UnfortifyText(v)});
  if(k === 'grantSkill') return TX('ui.eng27-grant-head', {x: grantText((v && v.skills) || {}) || TX('ui.cx-nothing'), n: eng27GrantN(v)});
  if(k === 'encore') return TX('ui.eng27-encore-head', {x: eng27EncoreWhen(v)});
  if(k === 'brambleArmor') return TX('ui.eng24-barmor-head', {n: eng24BarmorN(v)});
  if(k === 'meld') return TX('ui.eng24-meld-head', {x: grantText(v && typeof v === 'object' ? v : {}) || TX('ui.cx-nothing')});
  if(k === 'delivery') return TX('ui.e22-delivery-head', {res: e22ResName(e22ResOf(e)), n: numOr(Array.isArray(v) ? v[1] : v, 1)});
  if(k === 'deliveryEvery') return TX('ui.e22-delivery-every-head', {res: e22ResName(e22ResOf(e)), n: numOr(v, 1)});
  if(k === 'tribeDelivery') return TX('ui.eng25-tribe-delivery-head', {tribe: eng25TribeOf(v), res: e22ResName(e22ResOf({deliveryRes: e && e.tribeDeliveryRes}))});
  return null; }
function sk1MigrateSiege(c){
  const e = c && c.effects; if(!e || e.demolisher == null) return c;
  const ne = Object.assign({}, e), d = numOr(e.demolisher, 2), s = e.siege ? numOr(e.siege, 2) : 0; delete ne.demolisher; if(d > 0 || s > 0) ne.siege = Math.max(d, s);
  return Object.assign({}, c, {effects: ne});
}
function rarityIntroMap(r){ const k = ROAD_RARITY_STEPS[roadRarityStep(r)]; return ROAD_MAIN_FROM[k] != null ? ROAD_MAIN_FROM[k] : RARITY_INTRO[k] != null ? RARITY_INTRO[k] : 0; }
function roadRarityOk(rarity, n, kind, mapId){ const cap = roadRarityCap(n, kind, mapId); return !cap || roadRarityStep(rarity) <= roadRarityStep(cap); }
function deckRankLimitText(b){ return b.rank === 'legendary' ? TX('ui.dr-limit-legendary', {n: b.cap}) : b.rank === 'mythic' ? TX('ui.dr-limit-mythic', {n: b.cap}) : TX('ui.dr-limit-rank', {n: b.cap, rank: _t(deckRankLabel(b.rank))}); }
function splashEffectDef(key){ return SPLASH_EFFECT_DEFS.find(s=>s.key===key) || SPLASH_EFFECT_DEFS[0]; }
function isStructure(d){ return archetypesOf(d).includes('Structure') || d.type==='Structure'; }
function cardBackingKind(d){
  if(typeof d === 'string'){ try{ d = getCardDefs()[d] || null; }catch(e){ d = null; } }
  if(!d) return 'unit';
  if(d.isCastle || (d.archetypes||[]).includes('Castle')) return 'castle';
  if(d.field) return 'field';
  try{ if(isStructure(d)) return 'structure'; }catch(e){}
  return 'unit';
}
function kwGlossOf(key){
  if(_kwG.has(key)) return _kwG.get(key);
  const kw = keywordRegistry().list.find(x=> x.key === key); let g = null;
  if(kw && kw.gloss) g = {name: kw.gloss.name, c: kw.gloss.c || kw.c, text: kw.gloss.text};
  else if(kw && key.indexOf('res:') === 0 && KW_RES_TIP[key.slice(4)]) g = {name: key.slice(4), c: kw.c, text: TX(KW_RES_TIP[key.slice(4)])};
  _kwG.set(key, g); return g;
}
function sleepSkillText(v){ const c = Array.isArray(v) ? Number(v[0])||0 : 0, d = Array.isArray(v) ? Math.max(1, Number(v[1])||1) : 1, s = d === 1 ? '' : 's';
  return !c ? procSkillText('put the target to Sleep')(v) : c >= 100 ? TX('ui.sk-sleep-sure', {n: d, s, m: d + 1}) : TX('ui.sk-sleep-chance', {c, n: d, s, m: d + 1}); }
function sknew1Who(k, e, v){ const buff = SKNEW1_TOK[k].buff, list = buff ? SKNEW1_WHO_BUFF : SKNEW1_WHO_FOE, w = e && e[k] ? e[k + 'Who'] : (Array.isArray(v) ? v[0] : null);
  return list.includes(w) ? w : list[0]; }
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
function skillHiddenNow(key){ try{ if((matchState && matchState.mode === 'rogue') || document.body.classList.contains('play-ex')  ) return false; }catch(e){}   if(key && !TUT12_SHOWN.has(key) && revealTut12()) return true;   return hiddenSkillSet().has(key); }
function skillQChipHTML(){ return `<span class="skill-q" title="${escapeAttr(SKILL_Q_TIP)}" aria-label="${escapeAttr(SKILL_Q_TIP)}">?</span>`; }
function nextMatchRng(){
  currentMatchSeed = forcedNextSeed!=null ? forcedNextSeed : (Math.floor(Math.random()*0xFFFFFFFF)>>>0);
  forcedNextSeed = null;
  return seededRng(currentMatchSeed);
}
function cheat2Build(){ try{ return (typeof BUILD_ID !== 'undefined' && !String(BUILD_ID).startsWith('__')) ? BUILD_ID : 'dev'; }catch(e){ return 'dev'; } }
function cheat2WalletOf(w){ const o = {}; Object.keys(CHEAT2_GAIN_CAP).forEach(k=>{ o[k] = Number((w || {})[k]) || 0; }); return o; }
function _cardDefsSignature(){
  let lv = 0; for(const k in myCardLevels) lv += (myCardLevels[k]||0) * (k.length + 7);
  let pr = 0; for(const k in myCardPrestige) pr += (myCardPrestige[k]||0) * (k.length + 3);
  return [Object.keys(liveCards).length, Object.keys(liveDeletes).length, myUnlockedCardIds ? myUnlockedCardIds.size : 0, lv, pr,
    (typeof testKitDefsOverlay!=='undefined' && testKitDefsOverlay) ? Object.keys(testKitDefsOverlay).length : -1,
    (typeof myHero!=='undefined' && myHero) ? JSON.stringify(myHero) : 'nohero'].join('|');
}
function cardMapUsage(){
  if(_mapUsageCache) return _mapUsageCache;
  const use = {};
  (typeof CONQUEST_MAPS!=='undefined' ? CONQUEST_MAPS : []).forEach(map=> (map.nodes||[]).forEach(n=> Object.keys(n.deck||{}).forEach(id=>{ if(!use[id]) use[id] = map.id; })));
  return (_mapUsageCache = use);
}
function mysteryEggPick(rng){ rng = rng || Math.random; const defs = getCardDefs(), ids = EASTER_EGG_IDS.filter(id=> defs[id]); return ids.length ? ids[Math.floor(rng() * ids.length)] : null; }
function rw3MapOf(id){ return rw3Keys().find(k=> rw3List(k).includes(id)) || ''; }
function tutSideNodeGated(map, node){
  try{ if(!map || map.id !== 'mtut' || !node || TUT_SIDE_GATE[node.key] == null || (typeof conquestLayoutEdit !== 'undefined' && conquestLayoutEdit)) return false;
    return (mapsPassed() + 1) < TUT_SIDE_GATE[node.key];
  }catch(e){ return false; }
}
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
function musicLevel(key, def){ try{ const v = localStorage.getItem(key); if(v === 'off') return 0; if(v === 'on' || v == null) return def; const n = Number(v); return isFinite(n) ? Math.max(0, Math.min(1, n)) : def; }catch(e){ return def; } }
function eng28LaterSkillsHTML(d){
  try{ const tip = TX('ui.lvl11-grows');
    const rows = lvl11LaterRows(d); if(!rows.length) return '';
    const say = TX('ui.bt3-learns-level', {n: Math.min(...rows.map(x=> x.lvl))}), t =   adminModeEnabled ? `${tip} (${rows.map(x=> `${(skillDefOf(x.key) || {}).label || x.key}, ${TX('ui.codex-skill-lvl', {n: x.lvl})}`).join('; ')})` : tip;
    return `<div class="eng28-later-row"><span class="skill-q eng28-later" title="${escapeAttr(t)}" aria-label="${escapeAttr(say)}">?</span><span class="uiq1-q-text">${escapeHtml(say)}</span></div>`;
  }catch(e){ return ''; }
}
function resetTextFilterState(){
  const z = f=>{ try{ f(); }catch(e){} };
  z(()=>{ codexFilter.q = ''; }); z(()=>{ skillCodexQuery = ''; }); z(()=>{ forgeSearch = ''; }); z(()=>{ Market.q = ''; });
  z(()=>{ sandboxSearch = ''; }); z(()=>{ adminCardSearch = ''; }); z(()=>{ simFilter.A = ''; simFilter.B = ''; });
  z(()=>{ if(testKit){ testKit.search = ''; testKit.skillSearch = ''; } }); z(()=>{ if(fxLib) fxLib.search = ''; });
  z(()=>{ Social.searchTerm = ''; Social.searchResults = null; });
}
function subfactionOf(d){ return d && d.subfaction && SUBFACTIONS[d.subfaction] ? d.subfaction : ''; }
function cardKindChipHTML(d){ const k = cardKindOf(d); return `<span class="cd-chip cd-kind kind-${k}" title="${escapeAttr(cardKindTip(k))}">${CARD_KIND_ICON[k]} ${escapeHtml(cardKindLabel(k))}</span>`; }
function applyFxStyle(){
  const st = fxStyle();
  try{ document.documentElement.dataset.fxStyle = st; }catch(e){}
  try{
    let tag = document.getElementById('fxStylePixelCss');
    if(st === 'pixel' && !tag){ tag = document.createElement('style'); tag.id = 'fxStylePixelCss'; tag.textContent = FX_PIXEL_CSS; document.head.appendChild(tag); }
    else if(st !== 'pixel' && tag) tag.remove();
  }catch(e){}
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
function skillPickIcon(k){ if(k === UI18_MYSTERY) return '?'; if(String(k).startsWith('agg:')){ const a = skillAggregateOf(k.slice(4)); return a ? a.icon : '✨'; } return SKILL_ICON[skillFamilyId(k)] || '✨'; }
function cfDefaults(){ return {archetype:'', animal:'', phylum:'', rarity:'', mechLine:'', skills:[], sort:'cost', dir:'asc'}; }
function bwArtRetryAll(){
  if(document.hidden || navigator.onLine === false) return;
  bwArtRetry.forEach(img=>{ bwArtRetry.delete(img); const u = img.getAttribute('src'); if(!img.isConnected || !u) return;
    img.onload = ()=>{ img.onload = null; img.style.visibility = ''; const f = img.nextElementSibling; if(f) f.style.display = 'none'; };
    img.style.display = ''; img.style.visibility = 'hidden'; img.src = u; });
}
function rarityTierClass(key){
  const idx = RARITY_TIER_BANDS.indexOf(key||'common');
  const i = idx<0 ? 1 : idx;
  if(i<=1) return 'rarity-tier-low';
  if(i===2) return 'rarity-tier-uncommon';
  if(i<=6) return 'rarity-tier-mid';
  if(i<=10) return 'rarity-tier-high';
  return RARITY_FX_RIM.test(key) ? 'rarity-tier-top fxd-r-' + key : 'rarity-tier-top';
}
function pipsHTML(glyph, n, kind){
  n = Math.max(0, n|0);
  if(n > 4) return `<span class="pips pips-${kind} is-num${kind === 'wait' ? '' : ' is-res-num'}" data-n="${n}" aria-label="${n}"><i>${glyph}</i><b>${n}</b></span>`;
  return `<span class="pips pips-${kind}${n>=3 ? ' can-num' : ''}" data-n="${n}" aria-label="${n}">${Array.from({length:n}, ()=> `<i>${glyph}</i>`).join('')}</span>`;
}
function syncSlotInk(bf){
  if(!bf || typeof getComputedStyle === 'undefined') return;
  const cs = getComputedStyle(bf), url = ((cs.backgroundImage || '').match(/url\(["']?([^"')]+)["']?\)/) || [])[1] || '';
  const key = (url ? url.slice(0, 64) + url.length : '') + '|' + cs.backgroundColor;
  const apply = lum=>{ if(!bf.isConnected) return; bf.dataset.slotTone = lum < .22 ? 'dark' : 'light'; };
  if(SLOT_TONE_CACHE.has(key)){ apply(SLOT_TONE_CACHE.get(key)); return; }
  const base = cssLum(cs.backgroundColor) ?? cssLum(getComputedStyle(document.body).backgroundColor) ?? .5;
  apply(base); if(!url){ SLOT_TONE_CACHE.set(key, base); return; }
  const shade = (cs.backgroundImage.split(/url\(/)[0].match(/[a-z-]*gradient\((?:[^()]|\([^()]*\))*\)/g) || []).reduce((k, gr)=>{
    const al = [...gr.matchAll(/rgba\(0, 0, 0, ([\d.]+)\)/g)].map(x=> +x[1]); return al.length ? k * (1 - al.reduce((a, b)=> a + b, 0) / al.length) : k; }, 1);
  const img = new Image(); img.decoding = 'async';
  img.onload = ()=>{ let lum = base; try{ const c = document.createElement('canvas'); c.width = c.height = 24; const x = c.getContext('2d', {willReadFrequently:true});
      x.drawImage(img, 0, 0, 24, 24); const d = x.getImageData(0, 0, 24, 24).data; let t = 0, n = 0;
      for(let i = 0; i < d.length; i += 4){ if(d[i + 3] < 16) continue; t += cssLum(`rgb(${d[i]},${d[i + 1]},${d[i + 2]})`); n++; }
      if(n) lum = (t / n) * shade; }catch(e){}
    SLOT_TONE_CACHE.set(key, lum); apply(lum); };
  img.onerror = ()=> SLOT_TONE_CACHE.set(key, base);
  img.src = url;
}
function hpStatHTML(n, hp, max, own){ const c = hp < max ? 'amend-down' : amendCls(max, own); return cfNum(n, c); }
function paintArmorRow(tile, html){ const st = tile && tile.querySelector(':scope > .stats'); if(!st) return; const old = st.querySelector('.armor-row'); if((old ? old.outerHTML : '') === html) return; if(old) old.remove(); if(html) st.insertAdjacentHTML('beforeend', html); }
function zeitLitNow(k, bopts){
  if(bopts && bopts.live && typeof ENG25_STATE_CHIPS !== 'undefined' && ENG25_STATE_CHIPS.has(k)){   const lv = bopts.live, on = String((lv.en5On != null ? lv.en5On : lv._en5On) || '').split(',').concat(String((lv.ctxOn != null ? lv.ctxOn : lv._ctxOn) || '').split(',')); return on.includes(k); }
  if((k !== 'diurnal' && k !== 'nocturnal') || !(bopts && bopts.live)) return false;
  try{ const m = (typeof matchState !== 'undefined') ? matchState : null; if(!m || m.over || !m.engine || !m.engine.zeitPhase) return false;
    const ph = m.engine.zeitPhase(); return ph === 'twilight' || (k === 'diurnal' ? ph === 'day' : ph === 'night'); }catch(e){ return false; }
}
function ui11IconOnly(html){ try{ return String(html).replace(/<[^>]*>/g, '').replace(/[\s\uFE0F\u200D]|\p{Extended_Pictographic}/gu, '') === '' ? ' is-icon-only' : ''; }catch(e){ return ''; } }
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
function genUUID(){
  if(window.crypto && crypto.randomUUID) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, ch=>{
    const r = Math.random()*16|0, v = ch==='x'?r:(r&0x3|0x8);
    return v.toString(16);
  });
}
function detailStill(){ try{ return reducedMotion() || !fxAtLeast('med'); }catch(e){ return false; } }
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
function isEquipmentDef(d){ return !!(d && d.cardType === 'equipment'); }
function nodeFirstClearCardIds(mapId, nodeKey){ const own = nodeRewardCardIds(mapId, nodeKey).concat(typeof rw3NodeIds === 'function' ? rw3NodeIds(mapId, nodeKey) : []); return own.concat(nodeFirstPackCardIds(mapId, nodeKey).filter(id=> !own.includes(id))); }
function openCardEditor(){ return ensureGroup("admin").then(()=> openCardEditor.apply(this, arguments)); }
function eng39BrambleBoxHTML(){ return ensureGroup("admin").then(()=> eng39BrambleBoxHTML.apply(this, arguments)); }
function triggerPreviewText(t){
  const FILL = '<<>>';
  const trig = TRIGGER_DEFS.find(x=>x.key===t.on);
  const trigLabel0 = trig ? triggerName(t) : FILL;
  const trigLabel = trigLabel0===FILL || TRIGGER_ALWAYS_ON.has(t.on) ? trigLabel0 : (t.whileWaiting ? trigLabel0+' (even while Waiting)' : trigLabel0+' (once Ready)');
  const aDef = ACTION_DEFS.find(x=>x.key===t.do);
  if(!aDef) return `${trigLabel}, ${FILL}.`;
  const amt = t.amount==='attack' ? 'its own Attack' : t.amount==='health' ? 'its own Health' : ((t.amount!=null && t.amount!=='' && !Number.isNaN(t.amount)) ? t.amount : FILL);
  const amt2 = (t.amount2!=null && t.amount2!=='' && !Number.isNaN(t.amount2)) ? t.amount2 : FILL;
  const count = (t.count!=null && t.count!=='') ? t.count : FILL;
  const name = t.nameMatch ? `"${t.nameMatch}"` : FILL;
  const defId = t.defId ? t.defId : FILL;
  const who = whoOfAction(t);
  const sub = t.sub || (t.target === 'all' ? 'all' : t.target === 'random' ? 'random' : ['buff', 'debuff', 'shield', 'cleanse', 'mindControl'].includes(t.do) ? t.sub : 'adjacent');
  const whoTarget = (()=>{ if(who==='self') return 'itself'; if(t.who==='killer') return 'the unit that killed it';
    if(sub === 'subject') return t.on === 'onAttack' ? 'the unit it hit' : 'it';
    if(sub === 'beside' || sub === 'around') return sub === 'beside' ? 'each adjacent ally' : 'each ally around it';
    if(sub === 'all' && GRANT_ACTS[t.do]) return who === 'kin' ? 'all your Kin' : 'every ally';
    const n = t.targets > 1 && sub !== 'all' ? t.targets : 1;
    const noun = {ally: n>1 ? 'allies' : 'ally', enemy: n>1 ? 'opponents' : 'opponent', kin: n>1 ? 'Kin units' : 'Kin unit', any: n>1 ? 'units' : 'unit'}[who];
    if(!noun) return FILL;
    if(sub === 'all') return {ally:'all allies', enemy:'all opponents', kin:'all your Kin', any:'every unit'}[who];
    const lead = n > 1 ? n + ' ' : (sub === 'furthest' ? 'the ' : (sub === 'adjacent' && who !== 'any') ? 'an ' : 'a ');
    const adj = {adjacent:'adjacent ', random: n>1 ? 'random ' : 'random ', furthest:'furthest '}[sub] || '';
    return (lead + adj + noun).replace(/^a (adjacent|opponent|ally)/, 'an $1'); })();
  const resourceLabel = {lumber:'lumber', grace:'grace', stone:'stone', devilry:'Dark Point'}[t.resource] || 'lumber';
  const dmgType = t.dmgType || FILL;
  const giveOf = what=> who === 'self' ? TX('ui.act-gain-text', {what}) : TX('ui.act-grant-text', {who: whoTarget, skill: what});
  let doText;
  switch(t.do){
    case 'damage': doText = `deal ${amt} ${dmgType===FILL ? FILL + ' ' : dmgWord(dmgType)}damage to ${whoTarget}`; break;
    case 'gain': doText = TX('ui.act-deliver-text', {n: amt, res: resourceLabel + (t.resource === 'devilry' && amt !== 1 ? 's' : '')}); break;
    case 'muster': doText = TX(t.who === 'enemy' ? 'ui.act-muster-foe' : 'ui.act-muster-text', {what: musterWhat(t)}); break;
    case 'refine': doText = `consume 1 lumber (if any) to produce ${amt} Elemental Energy`; break;
    case 'drawCard': doText = `draw ${count} card${count===1?'':'s'}`; break;
    case 'exileGrave': doText = `exile ${count} card${count===1?'':'s'} from your graveyard (+${count} Echo${count===1?'':'es'})`; break;
    case 'spawnCard': { const sd = getCardDefs()[defId]; doText = `spawn ${count} ${sd ? sd.name : defId}`; break; }
    case 'buff': { const set = x=> x != null && x !== '' && !Number.isNaN(x), a = set(t.amount), h = set(t.amount2);
      doText = giveOf(a && h ? TX('ui.act-what-both', {a: amt, h: amt2}) : a ? TX('ui.act-what-atk', {n: amt}) : h ? TX('ui.act-what-hp', {n: amt2}) : FILL); break; }
    case 'debuff': {
      const parts = [];
      if(t.amount!=null && t.amount!=='' && !Number.isNaN(t.amount)) parts.push(`-${amt} Attack`);
      if(t.amount2!=null && t.amount2!=='' && !Number.isNaN(t.amount2)) parts.push(`-${amt2} Health`);
      doText = `${parts.length ? parts.join(' and ') : FILL} to ${whoTarget}`;
      break;
    }
    case 'poison': doText = `apply ${amt} poison to ${whoTarget}`; break;
    case 'bleed': doText = `apply ${amt} bleed to ${whoTarget}`; break;
    case 'expose': doText = `put ${amt} Expose counter${amt==1 ? '' : 's'} on ${whoTarget} (each later hit crits and removes 1)`; break;
    case 'stun': doText = `stun ${whoTarget}`; break;
    case 'rend': doText = TX('ui.act-rend-text', {n: amt, who: whoTarget}); break;
    case 'enfeeble': doText = TX('ui.act-enfeeble-text', {n: amt, who: whoTarget}); break;
    case 'harden': case 'embolden': doText = giveOf(TX('ui.act-what-rounds', {skill: TX('ui.act-what-' + GRANT_ACTS[t.do]), n: amt})); break;
    case 'weaken': doText = TX('ui.act-weaken-text', {n: amt, who: whoTarget}); break;
    case 'grant': doText = giveOf(eng50GrantText(t) || FILL); break;
    case 'reduceWaitOfSpawned': doText = `reduce the just-played ally's Wait by ${amt}`; break;
    case 'missile': doText = `deal ${amt} damage to a random enemy unit`; break;
    case 'positionBeam': doText = TX('ui.act-position-beam-desc', {n: amt}); break;
    case 'exile': doText = who==='self' ? `exile itself instead of going to the graveyard` : `instantly exile ${whoTarget} to the Removal Zone`; break;
    case 'swapPositions': doText = `swap two random enemy units' positions`; break;
    case 'heal': doText = TX('ui.eng52-act-nurse-text', {n: amt}); break;
    case 'shield': doText = giveOf(TX('ui.act-what-shield-n', {n: amt})); break;
    case 'mindControl': doText = `take control of a ${t.sub||'random'} enemy unit`; break;
    case 'stunPlayer': doText = `make the enemy player skip ${t.count>1 ? t.count + ' turns' : 'their turn'}`; break;
    case 'cleanse': { const w = t.who && t.who!=='self' ? whoTarget : 'itself'; doText = t.amount ? `cleanse ${t.amount} ailment${t.amount===1?'':'s'} from ${w} (curses first)` : `cleanse ${w} of every ailment`; break; }
    case 'addWait': doText = `delay ${whoTarget} by ${amt} Wait`; break;
    case 'grantFastForward': doText = giveOf(TX('ui.act-what-ff', {n: amt})); break;
    case 'arrow': doText = t.times > 1 ? TX('ui.flurry-arrows', {n: amt, k: t.times}) : `${aDef.label} ${amt}`; break;
    case 'fireHit': doText = `its hit also deals ${amt} fire damage`; break;
    case 'rebuild': doText = `restore ${amt} Health to your bramble`; break;
    default: doText = aDef.label.toLowerCase();
  }
  if(t.bramble && EN6_BRAMBLE_ACTS.includes(t.do)) doText = t.do === 'arrow' ? TX('ui.en6-trig-arrow-bramble', {n: amt}) : t.do === 'missile' ? TX('ui.en6-trig-missile-bramble', {n: amt}) : TX('ui.en6-trig-damage-bramble', {n: amt, type: dmgType === FILL ? '' : dmgWord(dmgType)});
  if(['arrow', 'missile', 'damage'].includes(t.do)){ if(t.withPoison) doText = TX('ui.en7-trig-poison', {text: doText}); if(t.withBleed) doText = TX('ui.en7-trig-bleed', {text: doText}); }
  if(t.times > 1 && FLURRY_ACTS_APP.includes(t.do) && (t.do !== 'arrow' || t.bramble)) doText = TX('ui.flurry-text', {text: doText, k: t.times});
  if(t.cost === 'burnLumber') doText = `burn 1 Lumber (if you have it), then ${doText}`;
  try{ doText = sk2TriggerText(t, doText); }catch(e){}
  return `${trigLabel}, ${doText}.`;
}
function mapleLeafIconHTML(){
  return `<svg class="coin-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c.6 2 1.8 3.4 3.4 4.2-.4 1-.3 1.9.3 2.6 1-0.1 1.9-.5 2.6-1.2-.2 1.7-1.1 3-2.6 3.7.8.5 1.8.7 2.8.6-1 1.3-2.5 2-4.1 1.9.3 1 .2 2-.3 2.9L12 22l-2.1-5.3c-.5-.9-.6-1.9-.3-2.9-1.6.1-3.1-.6-4.1-1.9 1 .1 2-.1 2.8-.6-1.5-.7-2.4-2-2.6-3.7.7.7 1.6 1.1 2.6 1.2.6-.7.7-1.6.3-2.6C10.2 5.4 11.4 4 12 2Z" fill="#c4501f" stroke="#7a2e10" stroke-width="0.6" stroke-linejoin="round"/></svg>`;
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
function achievementStatus(def, ctx){
  const current = Math.min(def.target, def.progress(ctx));
  const complete = current >= def.target;
  const claimed = myClaimedAchievements.has(def.id);
  return {current, complete, claimed, claimable: complete && !claimed};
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
function cloudSyncSettled(){ return !!cloudUserId && cloudSyncSettledUid === cloudUserId; }
function cloudNotAdmin(uid){ try{ return localStorage.getItem(CLOUD_NOT_ADMIN_KEY) === uid + ':' + cloudWeek(); }catch(e){ return false; } }
function cloudAskAll(uid){
  const safe = f=> (async ()=> f())().catch(e=> ({data: null, error: {message: String(e && e.message || e)}})), c = cloudAsked = {uid, at: Date.now(), progress: safe(()=> CLOUD_ASK.progress(uid)), admin: safe(()=> CLOUD_ASK.admin(uid))};
  const all = safe(()=> cloudJoined && cloudCopiesColumn !== false ? cloudMe(uid, CLOUD_ALL) : {data: null, error: {code: 'off'}}).then(r=>{ if(cloudCannot(r.error)) cloudJoined = false; return r; });
  const part = (k, take)=>{ c[k] = all.then(r=> r.error ? (r.error.code ? safe(()=> CLOUD_ASK[k](uid)) : r) : {data: r.data && take(r.data), error: null}); };
  part('wallet', d=> cloudOne(d.wallet)); part('decks', d=> d.decks || []); part('invites', d=> d.invites || []);
  part('friends', d=> (d.asked || []).concat(d.got || []).map(({who, ...f})=>{ Registry.users.remember(who); return f; }));
  c.unlocks = all.then(r=>{ const u = r.data && r.data.unlocks, n = u && (cloudOne(r.data.unlocks_n) || {}).count; return r.error && !r.error.code ? r : u && u.length === n ? {data: u, error: null} : r.data || r.error ? safe(()=> CLOUD_ASK.unlocks(uid)) : {data: null, error: null}; });
  const me = all.then(r=>{ if(r.error && r.error.code) return sbClient.from('profiles').select('*').eq('id', uid).maybeSingle(); if(!r.data) return r; cloudLookAt = Date.now(); const {wallet, unlocks, unlocks_n, decks, asked, got, invites, ...p} = r.data; return {data: p, error: null}; });
  cloudOwnProfileRead = {uid, at: Date.now(), p: safe(()=> me).then(r=>{ if(r.error && cloudOwnProfileRead && cloudOwnProfileRead.uid === uid) cloudOwnProfileRead = null; return r; })};
}
function hasChosenName(){ try{ if(localStorage.getItem(NAME_CHOSEN_KEY) === '1') return true; }catch(e){} return !!(myProfile && myProfile.name && myProfile.name !== 'Woodland Warrior'); }
function deckSyncSeed(decks){ deckSyncHashes = {}; (decks || []).forEach(d=>{ if(d && d.id) deckSyncHashes[d.id] = deckContentHash(d); }); }
function deckSyncPending(decks, seen){ return (decks || []).filter(d=> d && DECK_UUID_RE.test(String(d.id || '')) && Number(seen[d.id]) !== Number(d.updatedAt)); }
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
function loadCurrencies(){
  try{
    const raw = localStorage.getItem('bramblewood_arena_currencies');
    if(raw){
      const parsed = JSON.parse(raw);
      return {gold:Number(parsed.gold)||0, gems:Number(parsed.gems)||0, dust:Number(parsed.dust)||0, metal:Number(parsed.metal)||0,
        raidPoints: parsed.raidPoints!=null ? Number(parsed.raidPoints) : 5, raidPointsUpdatedAt: parsed.raidPointsUpdatedAt||null, kroon: Number(parsed.kroon)||0, laurels: Number(parsed.laurels)||0, food: Number(parsed.food)||0, kibble: parsed.kibble!=null ? Number(parsed.kibble)||0 : 4, beer: Number(parsed.beer)||0,
        raidShards: raidShardsClean(parsed.raidShards),
        blossoms: Math.max(0, Math.floor(Number(parsed.blossoms)||0))};
    }
  }catch(e){}
  return {gold:200, gems:20, dust:60, metal:0, raidPoints:5, raidPointsUpdatedAt:null, kibble:4};
}
function econScale(src, kind, n){ n = Number(n) || 0; if(n <= 0) return 0; const m = econMult(src, kind); return m === 1 ? n : Math.max(1, Math.round(n * m)); }
function blossomWinPay(mapId, node){
  const k = node && node.kind, base = BRAMBLE_WIN_BLOSSOMS[k] || BRAMBLE_WIN_BLOSSOMS[typeof baseKind === 'function' ? baseKind(k) : k] || BRAMBLE_WIN_BLOSSOMS.skirmish;
  let n = 0; try{ n = mapNumberOf(mapId) || 0; }catch(e){}
  return Math.round(base * (1 + BRAMBLE_MAP_STEP * Math.max(0, n)));
}
function energyUpgradeCost(){ return UPGRADE_COSTS.energyUpgradeStep * (energyUpgradesBought() + 1); }
function closeEnergyPanelOutside(e){ const p = document.getElementById('energyPanel'); if(p && !p.contains(e.target)) closeEnergyPanel(); }
function settleEnergy(){
  if(ui17InfiniteEnergy()) return {current: UI17_INF_ENERGY, lastRegenAt: Date.now(), ui17Inf: true};
  const s = loadEnergyState();
  const idleOn = (()=>{ try{ return !!idleSweepTarget() && autoTier('idleSweep'); }catch(e){ return false; } })();
  if(s.current >= energyMax()){
    if(s.lastRegenAt!==undefined){ if(idleOn){ const t = Math.floor((Date.now() - s.lastRegenAt) / ENERGY_REGEN_MS); if(t > 0){ s.idleBank = (s.idleBank||0) + t; s.lastRegenAt += t*ENERGY_REGEN_MS; } } else s.lastRegenAt = Date.now(); saveEnergyState(s); }
    return s;
  }
  const elapsed = Date.now() - s.lastRegenAt;
  const ticks = Math.floor(elapsed / ENERGY_REGEN_MS);
  if(ticks > 0){
    if(idleOn && s.current + ticks > energyMax()) s.idleBank = (s.idleBank||0) + (s.current + ticks - energyMax());
    s.current = Math.min(energyMax(), s.current + ticks);
    s.lastRegenAt = s.current>=energyMax() ? Date.now() : s.lastRegenAt + ticks*ENERGY_REGEN_MS;
    saveEnergyState(s);
    try{ fxHook('energyTick', s.current, energyMax()); }catch(e){}
  }
  return s;
}
function raidTicketModel(){ return typeof BramblewoodRaid !== 'undefined' ? BramblewoodRaid : null; }
function effectsAtLevel(b, L, fx0){
  const fx = Object.assign({}, fx0 || (b && b.effects) || {}), ls = b && b.levelSkills;
  if(ls){ const ks = Object.keys(ls).map(Number).sort((x, y)=> x - y);
    ks.filter(k=> k > L).forEach(k=> Object.keys(ls[k] || {}).forEach(x=>{ delete fx[x]; }));
    ks.filter(k=> k <= L).forEach(k=> Object.assign(fx, ls[k])); }
  if((Number(L) || 0) < 1) ['hatchling', 'regen'].forEach(k=>{ delete fx[k]; });
  if(b && b.levelBonus && typeof BramblewoodBudget !== 'undefined' && BramblewoodBudget.levelBonusAt){ const lb = BramblewoodBudget.levelBonusAt(b, L, typeof cardBaseLevel === 'function' ? cardBaseLevel(b) : 1); if(lb) Object.assign(fx, typeof eng35Expand === 'function' ? eng35Expand(lb.skills) : lb.skills); }
  return fx; }
function eng52AtBaseLevel(defs){ const out = Object.assign({}, defs);
  Object.keys(out).forEach(id=>{ const b = out[id]; if(!b) return; const L = cardBaseLevel(b); if(b.levelSkills || L < 1) out[id] = Object.assign({}, b, {effects: effectsAtLevel(b, L)}); });
  return out; }
function receiveLockedCard(id, source){
  if(!id || myUnlockedCardIds.has(id) || myLockedReceivedCardIds.has(id)) return false;
  noteSighted([id]);
  myLockedReceivedCardIds.add(id);
  saveLockedReceivedCardIds();
  const d = getCardDefs()[id] || {};
  logTxn({action:'receivedLocked', cardId:id, cardName:d.name, icon:d.icon, source: source||'Trade', before:null, after:null});
  return true;
}
function migrateCardCopiesFromUnlocks(){
  try{ if(localStorage.getItem(COPIES_SEEDED_KEY)) return; localStorage.setItem(COPIES_SEEDED_KEY, '1'); }catch(e){ return; }
  let changed = false;
  myUnlockedCardIds.forEach(id=>{
    if(!myCardCopies[id] || !myCardCopies[id].length){ myCardCopies[id] = [{foil:false}]; changed = true; }
  });
  if(changed) saveCardCopies();
}
function copyLevel(id, c){ if(!c) return 0; const b = copyBaseLevelOf(id); let L = Number.isFinite(c.level) ? c.level : b; if(L < b && !c.hatch) L = b; return Math.max(0, Math.min(LIMIT_BREAK_LEVEL, Math.round(L))); }
function copyModelSync(id){
  const a = myCardCopies[id]; if(!a || !a.length) return a || [];
  for(let i = 0; i < a.length; i++){ if(!a[i] || typeof a[i] !== 'object') a[i] = {foil:false}; const c = a[i]; if(!c.uid) c.uid = newCopyUid(); if(!Number.isFinite(c.level)) c.level = copyBaseLevelOf(id); }
  const want = Number(myCardLevels[id]) || 0, top = topCopyLevel(id);
  if(want > top){ const c = a[bestCopyIdx(id)]; c.level = Math.min(LIMIT_BREAK_LEVEL, want); if(c.level > 0) delete c.hatch; }
  else if(top > want && (top > 0 || myCardLevels[id] != null)) myCardLevels[id] = top;
  return a;
}
function deckCopyLevels(id, n){
  copyModelOn(); copyModelSync(id); const a = myCardCopies[id] || [], o = copyOrder(id), out = [];
  let picks = []; try{ picks = typeof deckCopyPicks === 'function' ? deckCopyPicks(id) : []; }catch(e){ picks = []; }
  if(picks.length){ const uids = deckCopyUidsFor(id, n); uids.forEach(u=>{ const c = a.find(x=> x && x.uid === u); out.push(c ? copyLevel(id, c) : copyBaseLevelOf(id)); });
    while(out.length < n) out.push(copyBaseLevelOf(id)); return out.sort((x, y)=> y - x); }
  for(let k = 0; k < n; k++) out.push(k < o.length ? copyLevel(id, a[o[k]]) : copyBaseLevelOf(id));
  return out;
}
function canDisenchantCard(d){ if(!d || d.token || d.hero || d.cardType === 'materia') return false; const r = d.rarity || 'common'; return !(cardSourceOf(d).kind === 'base' || isFactionPoolDef(d)   || r === 'starter' || r === 'quest' || r === 'questunique' || isEventCard(d) || (d.source && d.source.kind === 'quest')); }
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
function syncAdminModeToAccount(){
  const was = adminModeEnabled;
  try{ adminModeEnabled = adminAllowed() && localStorage.getItem(ADMIN_MODE_KEY)==='1'; }catch(e){ adminModeEnabled = false; }
  syncTestRules();
  try{ c13SyncAdminSubMaps(); }catch(e){}
  bwAdminWarm();
  if(was !== adminModeEnabled){ try{ if(!adminModeEnabled) codexShowUnseen = false; }catch(e){}
    try{ if(matchState){ if(!matchState.resolving && !matchState.over) renderMatchUI(); } else if(currentTab) switchTab(currentTab); }catch(e){} }
}
function playerLevelCap(defId){ const d = forgeBaseDef(defId); return (d && d.kind === 'baby') ? 10   : isBaseLevelCapped(d) ? BASE_CARD_LEVEL_CAP : 10; }
function levelCostMult(defId){
  const d = forgeBaseDef(defId); if(!d) return 1;
  let k = levelCostTierMult(defId);
  if(d.hero) k *= UPGRADE_COSTS.modifiers.hero; else if(isEventCard(d)) k *= UPGRADE_COSTS.modifiers.event; else if(isBaseLevelCapped(d)) k *= (UPGRADE_COSTS.modifiers.base != null ? UPGRADE_COSTS.modifiers.base : 1);   else if(isQuestOrBaseCard(d)) k *= UPGRADE_COSTS.modifiers.questBase;
  return k;
}
function saveForgeCredit(){ try{ localStorage.setItem(FORGE_CREDIT_KEY, JSON.stringify(myForgeCredit)); }catch(e){} }
function canUpgradeForge(){
  const next = FORGE_TIERS[forgeTier()]; if(!next) return {ok:false, why:'max'};
  if(!adminModeEnabled && playerMapReach() < next.map) return {ok:false, why:'map', next};
  if((myCurrencies.gold||0) < next.cost.gold || (myCurrencies.dust||0) < next.cost.dust || (myCurrencies.metal||0) < (next.metal||0)) return {ok:false, why:'cost', next};
  if(!adminModeEnabled && next.strange && ownedCount('strange-materia') < next.strange) return {ok:false, why:'strange', next};
  return {ok:true, next};
}
function loadMyLeader(){
  try{ const raw = localStorage.getItem('bramblewood_arena_leader'); if(raw) return raw; }catch(e){}
  return 'wandering-traveller';
}
function canLeadDef(d){
  if(!d || d.token || d.test || d.hero || !(!d.cardType || d.cardType === 'unit')) return false;
  if(d.effects && (d.effects.leader || d.effects.dictator)) return true;
  return RARITY_TIER_BANDS.indexOf(d.rarity || 'common') >= RARITY_TIER_BANDS.indexOf('heroic');
}
function brambleFxKeys(e){
  const fx = (e && e.ch && e.ch.effects) || {}, out = BRAMBLE_FX.map(x=> x.key).filter(k=> k !== 'smack' && k !== 'sweep' && k !== 'none' && fx[k]);
  ((e && e.attacks) || []).forEach(a=>{ const k = a && a.pattern === 'frontRow' ? 'sweep' : 'smack'; if(!out.includes(k)) out.push(k); });
  return out.length ? out : ['none'];
}
function loadMyDeck(){
  try{
    const raw = localStorage.getItem('bramblewood_arena_deck');
    if(raw) return JSON.parse(raw);
  }catch(e){}
  return {'otter-centurion':3,'bee-knight':5,'bee-drone':3,'dolphin-knight':3,'caustic-scorpion':3,'ent':1,'yeti':1,'scraper-of-skies':1}  ;
}
function deckTotal(counts){ return Object.values(counts||{}).reduce((a,b)=> a + (typeof b === 'number' ? b : 0), 0); }
function wireDeckSlots(root, rerender){ (root || document).querySelectorAll('[data-deck-slot-buy]').forEach(b=> b.onclick = ()=>{ const r = buyDeckSlot();
  if(r === 'ok'){ neSlotJustOpened = Date.now(); setTimeout(()=>{ neSlotJustOpened = 0; }, 1500); showToast(TX('toast.ui4-slot-bought', {n: deckSlotsOwned()}), 'ok'); try{ SoundKit.unlockChime && SoundKit.unlockChime(); }catch(e){} rerender && rerender(); }
  else { denyShake(b); showToast(r === 'locked' ? TX('toast.ui4-slot-locked') : TX('toast.ui4-slot-cost'), 'warn'); } }); }
function heroXpMigrate(h){
  if(h && h.xpv !== 2){ const old = heroLevelFromXp(Number(h.xp) || 0); h.lvBase = old.level; h.xpB = old.into; h.xpM = 0; h.xpv = 2; }
  return h;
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
function socketGemStats(base, kind){ const e = gemEnchant(kind) || {};
  return {attack: base.attack != null ? base.attack + (e.atk||0) : base.attack, health: base.health != null ? base.health + (e.hp||0) : base.health,
    enchant: kind, socketGem: kind, fx: e.fx ? Object.assign({}, base.fx||{}, e.fx) : base.fx}; }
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
function progressPushAllowed(localScore, cloudScore, shrinkOk){ return !!shrinkOk || !(Number(cloudScore) > Number(localScore)); }
function dialogueSpeed(){ try{ const v = localStorage.getItem(DIALOGUE_SPEED_KEY); return DIALOGUE_SPEEDS[v] ? v : 'medium'; }catch(e){ return 'medium'; } }
function stackPlace(el, inner){
  el.style.removeProperty('top'); el.style.removeProperty('bottom');
  const n = inner || el; if(!n.offsetHeight) return true;
  const rs = (el.id === 'toastHost' ? [...el.children] : [n]).map(c=> c.getBoundingClientRect())  , off = inner ? inner.offsetTop : 0, slide = el.id === 'toastHost' ? 10 : 0  , b = {left: Math.min(...rs.map(r=> r.left)), right: Math.max(...rs.map(r=> r.right)), top: el.offsetTop + off, height: n.offsetHeight + slide}, y = stackFree(el, b) ?? (document.querySelector('.vl-hit') ? stackFree(el, b, ', .vl-hit') : null);
  if(y === null) return false;
  if(Math.abs(y - b.top) > 1){ el.style.setProperty('top', (y - off) + 'px', 'important'); el.style.setProperty('bottom', 'auto', 'important'); }
  return true;
}
function openShowcasePicker(){ return ensureGroup("admin").then(()=> openShowcasePicker.apply(this, arguments)); }
function s1lAt(row, map){ const n = map.sub ? null : mapNumberOf(map.id), w = row[3]; return w === 'far' ? S1L_FAR.includes(n) : (Array.isArray(w) ? w : [w]).some(x=> typeof x === 'number' ? x === n : x === map.id); }
function s1lBaronScript(){ DIALOGUES.s1l_baron = {scene:'boss', lines:[{who:'thistle-baron', text:s1lTx('bp1'), mood:'shout'}, {who:'thistle-baron', text:s1lTx('bp2')}]}; return 's1l_baron'; }
function ui6SpotOffMap(sp){ if(!sp || !sp.mapHidden) return false; try{ return !decorEditing(); }catch(e){ return true; } }
function raidgateOpen(tries){
  try{
    tries = tries | 0;
    const sp = FEATURE_SPOTS.find(x=> x.key === 'raid'); if(!sp || featureUnlocked('raid') || !loadTutorialDone() || !spotAvailable(sp, loadConquestProgress())) return false;
    if((typeof matchState !== 'undefined' && matchState) || packRevealBusy() || document.getElementById('deckSwapOverlay') || tutorialRewardPopPending){ if(tries < 40) setTimeout(()=> raidgateOpen(tries + 1), 1500); return false; }
    unlockFeature('raid'); setDialogueFlag('raidgate_note', true); try{ if(SoundKit.unlock) SoundKit.unlock(); }catch(e){}
    showToast(TX('ui.raidgate-open', {name: raidTabLabel()}), 'ok');
    try{ playDialogue(sp.dialogue, {once:true, expand:true}); }catch(e){}
    return true;
  }catch(e){ return false; }
}
function fix8AutoCamp(tries){
  try{
    tries = tries | 0;
    const sp = FEATURE_SPOTS.find(x=> x.key === 'deck'); if(!sp || featureUnlocked('deck') || !loadTutorialDone() || !spotAvailable(sp, loadConquestProgress())) return false;
    if((typeof matchState !== 'undefined' && matchState) || packRevealBusy() || document.getElementById('deckSwapOverlay') || document.querySelector('.starter-step') || tutorialRewardPopPending){
      if(tries < 40) setTimeout(()=> fix8AutoCamp(tries + 1), 1500); return false; }
    unlockFeature('deck'); try{ if(SoundKit.unlock) SoundKit.unlock(); }catch(e){}
    showToast(`${sp.icon} ${sp.name} — unlocked!`, 'ok');
    setTimeout(()=>{ try{ const n = releaseHeldPacks(); if(n) fxHook('heldPacks', n); }catch(e){} }, 1200);
    try{ playDialogue(sp.dialogue, {once:true, expand:true}); }catch(e){}
    return true;
  }catch(e){ return false; }
}
function decorEditing(){ return !!(adminModeEnabled && (conquestLayoutEdit || conquestLinkEdit)); }
function decorRevealed(mapId, key, fallback, progress){
  const a = decorAfter(mapId, key, fallback); if(!a) return true;
  progress = progress || loadConquestProgress();
  return (progress.completed||[]).includes(conquestNodeId(mapId, a));
}
function tutorialLessonOn(){ try{ return !!(coachOpen || tutorialLock || coachShield); }catch(e){ return false; } }
function noticeBoardUnlocked(){ try{ return featureUnlocked('quests'); }catch(e){ return true; } }
function subMapIris(rect, cx, cy){
  document.querySelectorAll('.submap-iris').forEach(e=> e.remove());
  const w = document.createElement('div'); w.className = 'submap-iris'; w.setAttribute('aria-hidden', 'true');
  w.style.cssText = `left:${rect.left}px; top:${rect.top}px; width:${rect.width}px; height:${rect.height}px;`;
  w.innerHTML = `<span style="left:${cx}px; top:${cy}px;"></span>`;
  document.body.appendChild(w); return w;
}
function wandererMapHTML(map, positions){
  const w = wanderingMerchantToday(); if(!w || w.mapId !== map.id) return '';
  const r = seededRng(w.seed); let best = null;
  for(let i = 0; i < 12; i++){
    const c = {x: 10 + r()*80, y: 16 + r()*66};
    const d = Math.min(99, ...positions.map(p=> Math.hypot(p.x - c.x, (p.y - c.y)*0.8)));
    if(!best || d > best.d) best = Object.assign(c, {d});
  }
  const found = !!wandererState().found;
  return `<button type="button" class="map-wanderer ${found ? 'is-found' : ''}" id="mapWanderer" style="left:${best.x.toFixed(1)}%; top:${best.y.toFixed(1)}%;" title="${escapeAttr(found ? w.name + ' — open their stall' : 'Someone with a barrow…')}" aria-label="${escapeAttr(found ? w.name : 'A wandering merchant')}">
    <span class="mwd-ico" aria-hidden="true">${waySpriteHTML(w.id, w.icon)}</span>${found ? '' : '<span class="map-spot-new">!</span>'}</button>`;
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
function volcanoOddsOf(r, round){ if(!volcanoRulesOn(r)) return null; const t = (VOLCANO_LEVELS[r.volcano] || {odds:[0,0,0]}).odds, up = r.volcano === 'even' ? 2 * Math.max(0, (Number(round)||2) - 2) : 0;
  const pick = (ov, base, f)=> Math.max(0, Math.min(100, (ov != null && ov !== '') ? (Number(ov)||0) : (base ? (base + up) * (f || 1) : 0)));
  return {lavaTide: pick(r.lavaTideChance, t[0], LAVA_TIDE_FACTOR), petrify: pick(r.petrifyChance, t[1]), eruption: pick(r.eruptionChance, t[2])}; }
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
function simulateReferenceFight(){ return ensureGroup("admin").then(()=> simulateReferenceFight.apply(this, arguments)); }
function adminArtRejectedGridHTML(){
  const defs = getCardDefs(), ids = artRejectedIds(); if(!ids.length) return `<p class="panel-sub">${escapeHtml(TX('ui.ed-art-filter-none'))}</p>`;
  return `<div class="grid-view admin-manage-grid">${ids.map(id=> `<div class="ed-art-wrap">${cardTileHTML(defs[id], {extraClass:'admin-manage-tile'})}<small class="ed-art-why">🚫 ${escapeHtml(artReviewOf(defs[id]).reason || '-')}</small></div>`).join('')}</div>`;
}
function matchAlreadyResolved(uid){ return !!uid && resolvedMatchIds().includes(uid); }
function mpMapById(id){ return CONQUEST_MAPS.find(m=> m.id === id) || null; }
function mpSubsOf(top){ return CONQUEST_MAPS.filter(m=> m.sub && m.parent === top && !m.reserved); }
function playerLevelInfo(){ if(!loadTutorialDone()) return {level:0, into:0, need:xpToNext(1)}; return levelFromXp(loadXp().xp); }
function pl1XpOnMapSoon(tries){
  tries = tries || 0; if(!pl1XpPending || tries > 120) return;
  if(!tries){ if(pl1XpOnMapSoon._t) return; } clearTimeout(pl1XpOnMapSoon._t);
  pl1XpOnMapSoon._t = setTimeout(()=>{ pl1XpOnMapSoon._t = 0; try{
    const onMap = res3XpScreenReady();
    const busy = document.querySelector('.map-veil, .fxg-title-stage, .winloss-overlay, #deckSwapOverlay') || mapTitleHold() || window.__pl2MapReturnBusy || (()=>{ const ov = document.getElementById('packOpenOverlay'); return !!(ov && !ov.hidden); })();
    if(onMap && !busy) pl1XpOnMapShow(); else pl1XpOnMapSoon(tries + 1); }catch(e){ pl1XpPending = null; pl2SaveXpPending(); } }, tries ? 300 : 500);
}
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
function loadAbGhosts(){ try{ return JSON.parse(localStorage.getItem(AB_GHOSTS_KEY)||'[]') || []; }catch(e){ return []; } }
function abCardChip(run, id, n, where){
  const d = abDisplayDef(run, id); if(!d) return '';
  const lvl = (run.levels||{})[AutoB.baseId(id)] || 1;
  const canMove = run.phase==='prep' && (where==='deck' ? AutoB.deckTotal(run.bench||{}) < AutoB.AB.BENCH_SIZE : AutoB.deckTotal(run.deck) < AutoB.AB.DECK_SIZE);
  return `<div class="ab-deck-card ${(run.patches||{})[AutoB.baseId(id)]?'is-boosted':''}">${cardTileHTML(d, {inPlay:true})}<div class="ab-cap"><span class="ab-cap-lvl">Lv ${lvl}</span><span>×${n}</span></div>
    ${run.phase==='prep' ? `<button type="button" class="btn small ab-move" data-move-${where==='deck'?'bench':'deck'}="${escapeAttr(id)}" ${canMove?'':'disabled'} title="${where==='deck'?'Move one copy to the bench':'Move one copy into the deck'}">${where==='deck'?'⬇ Bench':'⬆ Deck'}</button>` : ''}</div>`;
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
function arenaFormatToggleHTML(std){
  return `<div class="arena-format ar3-format" role="radiogroup" aria-label="Deck format" title="${escapeAttr(std ? 'Every card at Level 1, no foils. Applies to Quick Battle, Pass & Play, Gauntlet and friend invites.' : 'Your own cards, levels and foils.')}">
    <button type="button" class="tk-speed-btn ${std?'':'is-on'}" role="radio" aria-checked="${!std}" data-arena-format="collection">📚 Collection</button>
    <button type="button" class="tk-speed-btn ${std?'is-on':''}" role="radio" aria-checked="${std}" data-arena-format="standard">🃏 Standard</button></div>`;
}
function applyPaleDesertTexts(){
  if(typeof TX !== 'function') return;
  const m = CONQUEST_MAPS.find(x=> x.id === 'mpd'); if(!m) return;
  m.name = TX('map.mpd-name'); m.blurb = TX('map.mpd-blurb'); if(m.entry) m.entry.label = TX('map.mpd-entry');
  const T = {
    '18-A-1': [TX('map.mpd-1-name'), TX('map.mpd-1-flavor')], '18-A-2': [TX('map.mpd-2-name'), TX('map.mpd-2-flavor')],
    '18-A-3': [TX('map.mpd-3-name'), TX('map.mpd-3-flavor')], '18-A-4': [TX('map.mpd-4-name'), TX('map.mpd-4-flavor')],
    '18-A-5': [TX('map.mpd-5-name'), TX('map.mpd-5-flavor')], '18-A-6': [TX('map.mpd-6-name'), TX('map.mpd-6-flavor')],
    '18-A-7': [TX('map.mpd-7-name'), TX('map.mpd-7-flavor')], '18-A-8': [TX('map.mpd-8-name'), TX('map.mpd-8-flavor')],
    '18-A-9': [TX('map.mpd-9-name'), TX('map.mpd-9-flavor')]};
  m.nodes.forEach(n=>{ const t = T[n.key]; if(t){ n.name = t[0]; n.flavor = t[1]; } });
}
function hiddenState(){ try{ const s = JSON.parse(localStorage.getItem(HIDDEN_KEY) || '{}') || {}; s.found = s.found || {}; s.popped = s.popped || {}; return s; }catch(e){ return {found:{}, popped:{}}; } }
function secretEntryOf(mapId, key){
  const h = HIDDEN_SKIRMISHES.find(x=> x.map === mapId && x.node.key === key); if(h) return {type:'hidden', e:h};
  const j = JUMPER_SKIRMISHES.find(x=> x.map === mapId && x.node.key === key); return j ? {type:'jumper', e:j} : null;
}
function ambushTheftCap(){ let n = 0; try{ n = Math.max(0, furthestMapReached()); }catch(e){} return Math.min(100, 15 + 5*n); }
function baseKind(k){ return KIND_BASE[k] || k; }
function conquestNodeId(mapId, nodeKey){ return `${mapId}:${nodeKey}`; }
function mapsk3OwedOf(p){ const done = new Set(p.completed || []), mq = CONQUEST_MAPS.find(m=> m.id === 'mq'), mb = CONQUEST_MAPS.find(m=> m.id === 'mb'), out = [];
  if(!mq || !mb) return out; const ran = (m, key)=> done.has(conquestNodeId(m.id, key));
  if(ran(mq, mapRewardNodeKey(mq)) && !ran(mb, mapRewardNodeKey(mb))) out.push('pack3');
  if(mq.nodes.some(n=> ran(mq, n.key)) && !mb.nodes.some(n=> ran(mb, n.key))) out.push('egg');
  return out; }
function conquestDeckNeed(node){ const r = node && node.revealDeck; return (r && r !== 'win' && rankAtLeast(r, 'B')) ? r : 'B'; }
function mfxVisual(){ try{ return !reducedMotion() && fxAtLeast('low'); }catch(e){ return false; } }
function mapLockReason(map, progress){
  progress = progress || loadConquestProgress();
  const nm = m=> m.name + (!m.sub && mapNumberOf(m.id) != null ? ` (${TX('ui.pg-map-n', {n: mapNumberOf(m.id)})})` : '');
  try{
    if(map.reserved) return TX('ui.pg-lock-soon', {map: map.name});
    if(map.sub){
      const parent = CONQUEST_MAPS.find(m=> m.id === ((map.entry && map.entry.host) || map.parent));
      if(parent && !isMapUnlocked(parent, progress)) return TX('ui.pg-lock-parent', {map: map.name, parent: nm(parent)});
      if(map.entry && map.entry.quest && !loadDialogueFlags()['quest_done:' + map.entry.quest]) return TX('ui.pg-lock-quest', {map: map.name});
      if(map.entry && map.entry.afterMapCleared && !conquestMapCleared(map.entry.afterMapCleared)){ const g = CONQUEST_MAPS.find(m=> m.id === map.entry.afterMapCleared); if(g) return TX('ui.pg-lock-clear-map', {map: map.name, other: nm(g)}); }
      if(map.entry && map.entry.after && parent){ const n = parent.nodes.find(x=> x.key === map.entry.after); if(n && !progress.completed.includes(conquestNodeId(parent.id, n.key))) return TX('ui.pg-lock-fight', {map: map.name, code: skirmishCode(parent.id, n.key), fight: n.name || n.key}); }
      return TX('ui.pg-lock-later', {map: map.name});
    }
    const prev = map.unlockAfter && CONQUEST_MAPS.find(m=> m.id === map.unlockAfter);
    if(prev){ const left = prev.nodes.filter(n=> baseKind(n.kind||'')!=='raidboss' && n.kind!=='tutorial' && !(n.chance > 0) && !n.secret && !n.ambush   && !progress.completed.includes(conquestNodeId(prev.id, n.key)));
      if(left.length) return TX('ui.pg-lock-main', {map: map.name, prev: nm(prev), codes: left.map(n=> skirmishCode(prev.id, n.key)).join(', ')}); }
  }catch(e){}
  return TX('ui.pg-lock-later', {map: map.name});
}
function cnpRewardStripHTML(mapId, node, done, rank){
  const defs = getCardDefs();
  const isTutNode = !!(node && node.kind === 'tutorial');
  const ids = isTutNode ? (()=>{ try{ return node.stage === 2 ? tutorialRewards2(loadFactionChoice() || 'both', loadTutorialDone() ? undefined : 'peek'  ) : tutorialRewardIds(); }catch(e){ return []; } })() : nodeFirstClearCardIds(mapId, node.key);
  const tier = nodeRewardTier(node);
  const pay = tier ? tier.first : {gold:0, dust:0};
  const tokenChips = ((node && node.rewardTokens) || []).map(t=>{ const T = REWARD_TOKENS[t]; if(!T) return '';
    const lbl = _t(T.label), line = t === 'energyCapsule' ? TX('results.eb-capsule-tip', {n: ENERGY_CAPSULE_AMOUNT}) : t === 'raidTicket' ? TX('results.eb-ticket-tip') : T.item ? '' : TX('ui.rw4-tip-card-token'), tip = lbl + (line ? '|' + line : '');
    return T.item ? `<span class="cnp-rw-item ${done?'is-got':''}" role="img" tabindex="0" data-zoom-tip="${escapeAttr(tip)}" aria-label="${escapeAttr(lbl + (line ? ': ' + line : ''))}"><span class="res3-gv">${T.icon}</span>${done ? res3GotMark() : ''}</span>`
      : `<span class="cnp-rw-card cnp-rw-token ${done?'is-got':''}" role="img" tabindex="0" data-zoom-tip="${escapeAttr(tip)}" aria-label="${escapeAttr(lbl)}"><span class="cnp-rw-back">${T.icon}</span>${done ? res3GotMark() : ''}</span>`; }).join('');
  const nid0 = conquestNodeId(mapId, node.key), gotOf = id=> !!done && (isTutNode || cardRewardIsGot(nid0, id));
  const cards = ids.map(id=>{ const got = gotOf(id), needR = (got || isTutNode) ? null : cardRewardRankFor(mapId, node, id);
    const rankMark = needR ? `<span class="rank-hex rank-${needR} cnp-rw-rank" aria-hidden="true"><i></i><b>${needR}</b></span>` : '';
    const chal = !isTutNode && cardRewardIsChallenge(mapId, node, id), chalCls = chal ? ' is-challenge' : '';
    const chalMark = chal ? `<span class="cnp-rw-chal" aria-hidden="true">${escapeHtml(TX('ui.rw2-challenge'))}</span>` : '';
    const needLbl = (chal ? ', ' + TX('ui.rw2-challenge-card') : '') + (needR ? ', ' + TX('ui.rw-needs-rank', {rank: needR}) : '');
    const mysteryTip = TX('ui.ui25-mystery-title') + '|' + (needR ? TX('ui.ui25-mystery-rank') : TX('ui.ui25-mystery-first'));
    return isCardHiddenForPlayer(defs[id])
    ? `<span class="cnp-rw-card is-mystery ${got?'is-got':''}${chalCls}" role="img" tabindex="0" data-zoom-tip="${escapeAttr(mysteryTip)}" aria-label="${escapeAttr(TX('ui.ui25-mystery-title') + needLbl + '. ' + mysteryTip.split('|')[1])}"><span class="cnp-rw-back bw-back bk-unit">❓</span>${rankMark}${chalMark}${got ? res3GotMark() : ''}</span>`
    : `<span class="cnp-rw-card ${got?'is-got':''}${chalCls}" role="img" tabindex="0" data-zoom="${escapeAttr(id)}" aria-label="${escapeAttr(defs[id].name + (got ? ', already yours' : needLbl))}">${cardTileHTML(defs[id], {inPlay:true, size:'compact'  })}${rankMark}${chalMark}${got ? res3GotMark() : ''}</span>`; }).join('');
  const cur = [];
  if(pay.gold > 0) cur.push(`<span class="cnp-rw-cur ${done?'is-got':''}" tabindex="0" aria-label="${pay.gold} Maple Leaves" data-zoom-tip="${escapeAttr(TX('ui.rw4-tip-leaves-t') + '|' + TX('ui.rw4-tip-leaves', {n: pay.gold}))}"><span class="res3-gv">${mapleLeafIconHTML()} ${pay.gold}</span>${done ? res3GotMark() : ''}</span>`);
  if(pay.dust > 0) cur.push(`<span class="cnp-rw-cur ${done?'is-got':''}" tabindex="0" aria-label="${pay.dust} Magic Dust" data-zoom-tip="${escapeAttr(TX('ui.rw4-tip-dust-t') + '|' + TX('ui.rw4-tip-dust', {n: pay.dust}))}"><span class="res3-gv">✨ ${pay.dust}</span>${done ? res3GotMark() : ''}</span>`);
  if(tier && tier.dungeonPay && tier.repeat.blossoms > 0){ const bl = TX('ui.econ1-dungeon-every', {n: tier.repeat.blossoms}); cur.push(`<span class="cnp-rw-cur cnp-rw-blossoms" tabindex="0" aria-label="${escapeAttr(bl)}" data-zoom-tip="${escapeAttr(TX('ui.econ1-blossoms') + '|' + bl)}"><span class="res3-gv">${CURRENCY_META.blossoms.glyph} ${tier.repeat.blossoms}</span></span>`); }
  if(node.chest) cur.push(`<span class="cnp-rw-cur" tabindex="0" role="img" aria-label="${escapeAttr(TX('ui.ar3-chest'))}">🧰</span>`);
  { const gl = dungeonGoldLeavesPreview(mapId, node); if(gl) cur.push(`<span class="cnp-rw-cur cnp-rw-gems" aria-label="${escapeAttr(gl.label)}" data-zoom-tip="${escapeAttr('Gold Leaves|' + gl.label)}" tabindex="0">🍂 ${gl.n}</span>`); }
  const rankHTML = rank ? `<span class="rank-hex rank-${rank}" aria-label="Best rank ${rank}"><i aria-hidden="true"></i><b>${rank}</b></span>` : '';
  const packChips = nodeFirstClearPacks(mapId, node).map(rewardPackInfo).filter(Boolean).map(pi=> `<span class="cnp-rw-card cnp-rw-pack is-bare ${done?'is-got':''}" role="img" tabindex="0" data-zoom-tip="${escapeAttr(pi.name + '|' + (pi.kind === 'faction' ? 'Faction rewards!' : pi.cards + ' cards'))}" aria-label="${escapeAttr(pi.name + (pi.kind === 'faction' ? ': Faction rewards!' : '') + (done ? ', already won' : ''))}">${rewardPackBoosterHTML(pi)}${done ? res3GotMark() : ''}</span>`).join('');
  const cardsAll = packChips + cards + tokenChips;
  if(!cardsAll && !cur.length && !rankHTML) return '';
  const blocks = (cur.length ? 1 : 0) + (cardsAll ? 1 : 0) + (rankHTML ? 1 : 0);
  setTimeout(fitFirstClearLabels, 0); requestAnimationFrame(()=> fitFirstClearLabels());
  return `<div class="cnp-rw ${done?'is-done':''}" style="--rw-cols:${Math.max(1, blocks)}" aria-label="${done ? 'First clear rewards, already won' : 'First clear rewards'}"><span class="cnp-rw-label"><span class="cnp-rw-word">First Clear</span>${done ? ' <i class="cnp-rw-ok" aria-hidden="true">✓</i>' : ''}</span>${cur.length ? `<div class="cnp-rw-curs">${cur.join('')}</div>` : ''}${cardsAll ? `<div class="cnp-rw-items">${cardsAll}</div>` : ''}${rankHTML}</div>`;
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
function skirmWeakDecksOf(ent){ return (ent && ent.wpro) || []; }
function proFightsOf(){ return ensureGroup("admin").then(()=> proFightsOf.apply(this, arguments)); }
function xrefVsFor(entId){ const list = proEntriesOf(proMapEntries()[entId]); let v = null; try{ v = (JSON.parse(localStorage.getItem(XREF_VS_KEY) || '{}') || {})[entId]; }catch(e){}
  return list.some(e=> e.id === v) ? v : ((list[0] || {}).id || null); }
function abandonMapLayoutEdit(){
  if(!conquestLayoutEdit) return;
  if(mapLayoutSnapshotMap){ if(mapLayoutSnapshot) mapLayoutOverrides[mapLayoutSnapshotMap] = mapLayoutSnapshot; else delete mapLayoutOverrides[mapLayoutSnapshotMap]; }
  conquestLayoutEdit = false; mapLayoutSnapshot = null; mapLayoutSnapshotMap = null;
}
function openMapEditsList(){ return ensureGroup("admin").then(()=> openMapEditsList.apply(this, arguments)); }
function mapTrailOn(map){ return !conquestLayoutEdit && !adminModeEnabled && !(map.id === 'm1' && !loadTutorial2Done()) && !map.endless && !map.tower && !map.sub && map.id !== 'mtut' && !isDailyDungeonMap(map) && !!map.sequential; }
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
function dungeonFloorProgress(map, progress){
  progress = progress || loadConquestProgress();
  const done = map.nodes.filter(n=> progress.completed.includes(conquestNodeId(map.id, n.key))).length;
  return {done, total: map.nodes.length};
}
function dungeonTicketLineHTML(map){
  const s = loadDungeonTickets(), f = dungeonFloorProgress(map), best = dungeonBestFloor(map.id), h = Math.max(1, Math.round(dungeonNextTicketMs() / 3600000));
  return `<p class="dungeon-ticket-line ${s.n > 0 ? '' : 'is-empty'}" title="${escapeAttr(dungeonKeyRuleText())}"><span>${escapeHtml(TX('ui.dungeon-keys-count', {n: s.n, cap: dungeonKeyCap()}))}</span> · ${f.done ? `<span class="dtl-run">${escapeHtml(TX('ui.dungeon-keep-climbing', {floor: f.done + 1}))}</span>` : `<span>${escapeHtml(TX('ui.dungeon-each-floor-key'))}</span>`}${best ? ` · <span>${escapeHtml(TX('ui.dungeon-best-floor', {floor: best}))}</span>` : ''} · <span>${escapeHtml(TX('ui.dungeon-refill-in', {h}))}</span></p>`;
}
function gdThemedName(id){ id = id || 'hollow'; const d = CoopM && CoopM.DUNGEONS[id], k = GD_THEMED_NAME[id] || (d && d.nameKey); return k ? TX(k) : TX('ui.ar-group-name'); }
function gdDefs(){ if(!GD.defs){ GD.defs = Object.assign({}, buildStandardDefs()); GD.defsHash = CoopM.defsHash(GD.defs, Object.keys(GD.defs)); } return GD.defs; }
function gdNote(msg){ const e = document.getElementById('gdPrivErr'); if(e){ e.textContent = msg; return; } if(GD.priv){ gdPrivateOpen(GD.priv.typeId, GD.priv.code, msg); return; } showToast(msg, 'warn'); }
function gdLeaveRun(){
  const S = GD.s; if(!S || GD.phase !== 'fight') return gdClose(true);
  S.leave(); gdRunEnded('left'); const won = GD.endInfo && GD.endInfo.cleared > 0;
  if(!won) return gdClose();
  if(matchState && matchState.coop) endMatch({coopKeep: true}); gdShow();
}
function gdDefsDiffer(){ const st = GD.s.startMsg, was = st && gdLedger()[st.seed >>> 0]; if(was && was.energy && !was.paid){ GD.startSeed = st.seed >>> 0; GD.energyPaid = was.energy; gdEnergyBack(true); } showToast(TX('ui.coop2-defs-differ'), 'warn'); gdClose(true); }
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
function gdRewardsClose(){ document.querySelectorAll('.gd-rw-overlay').forEach(e=> e.remove()); chest1Stop(); }
function cardRewardsClaimed(){ try{ const raw = localStorage.getItem(CARD_REWARD_CLAIMED_KEY); if(raw) return new Set(JSON.parse(raw)); }catch(e){}
  const s0 = new Set((loadConquestProgress().completed||[])); try{ localStorage.setItem(CARD_REWARD_CLAIMED_KEY, JSON.stringify([...s0])); }catch(e){} return s0; }
function cardRewardIsGot(nid, id){ return cardRewardsClaimed().has(nid) || cardRewardGotIds(nid).includes(id); }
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
function setMyRaidInstance(def, cycle, n){ const m = raidInstanceMap(); m[def.id + ':' + cycle] = Math.max(1, n | 0);
  Object.keys(m).forEach(k=>{ if(+k.split(':').pop() < cycle - 2) delete m[k]; }); try{ localStorage.setItem(RAID_INSTANCE_KEY, JSON.stringify(m)); }catch(e){} }
function raidClaimKey(def, c, gen, inst){ return def.id + ':' + c + (gen ? ':g' + gen : '') + (inst > 1 ? ':i' + inst : ''); }
function trenchTileHTML(c, defs, extra){
  const d = defs[c.defId] || {name:c.defId, icon:'❔'};
  const pct = Math.max(0, Math.min(100, Math.round(c.hp / Math.max(1, c.maxHp) * 100)));
  return `<div class="tr-card ${c.entity?'is-entity':''} ${extra||''}" data-uid="${c.uid}" title="${escapeAttr(d.name)} — ${c.atk}/${c.hp}${c.wait?` · Wait ${c.wait}`:''}">
    <div class="tr-ico">${cardIcoHTML(d)}</div><div class="tr-stats"><span class="tr-atk">${c.atk}</span><span class="tr-hp">${c.hp}</span></div>
    ${c.wait ? `<span class="tr-wait">${c.wait}</span>` : ''}<span class="tr-hpbar"><span style="width:${pct}%"></span></span></div>`;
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
function raidBossUnit(m, events){
  if(!m || !m.raidFull || m.over || !RAID_BOSS_UNIT_ROUNDS.has(m.round)) return;
  const E = m.engine, P2 = m.players[2], defs = getCardDefs(), id = m.raidBossUnitId;
  if(!id || !defs[id]) return;
  const free = [0, -1, 1, -2, 2, -3, 3].find(sl=> !E.allBoardCards(P2).some(c=> c.slot === sl && c.hp > 0));
  if(free == null) return;
  const ev = []; E.debugSpawnCard(m.players, m.sideOf, 2, id, free, m.stats, ev);
  const c = E.allBoardCards(P2).filter(x=> x.defId === id).sort((a, b)=> b.uid - a.uid)[0]; if(!c) return;
  c.bossUnit = true;
  const bonus = Math.max(0, m.raidBossHpBonus | 0); if(bonus){ c.hp += bonus; c.maxHp = (c.maxHp || c.hp - bonus) + bonus; c.bossHpBonus = bonus; }
  (events || []).push(...ev, {type:'raidBossUnit', defId:id, uid:c.uid, hp:c.hp, bonus});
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
function saveTutorialDone(){ try{ localStorage.setItem('bramblewood_arena_tutorial_done', '1'); }catch(e){} }
function tutorialRewardIds(forGrant){ if(TUTORIAL_FACTION_REWARDS) return tutorialFactionRewards(1, forGrant);
  const cfg = (typeof tutorialCfg!=='undefined' && tutorialCfg) || STARTER_CFG_DEFAULT; const later = new Set(Object.values(tutorialRewards2Cfg()).flat());
  return (Array.isArray(cfg.rewards) ? cfg.rewards : STARTER_CFG_DEFAULT.rewards).filter(id=> getCardDefs()[id] && !later.has(id) && !TUTORIAL_REWARD_RETIRED.has(id)); }
function pl1FactionPool(key){
  const defs = getCardDefs(), arch = PL1_FACTION_ARCH[key];
  return Object.keys(defs).filter(id=>{ const d = defs[id]; return d && d.art && !d.token && !d.test && !d.hero && (d.archetypes||[]).includes(arch); });
}
function resolveFactionChoice(pick){
  { const el0 = document.getElementById('factionScreen'); if(el0 && (el0.hidden || el0.classList.contains('fs-zoom')) && matchState && matchState.mode === 'tutorial') return; }
  noteTutorialProgress({level:1, faction:pick, pickedAt:Date.now()});
  if(factionCountdownTimer){ clearInterval(factionCountdownTimer); clearTimeout(factionCountdownTimer); factionCountdownTimer = null; }
  saveFactionChoice(pick);
  const el = document.getElementById('factionScreen');
  saveTutorialStage(1);
  const hide = ()=>{ if(el){ el.hidden = true; el.classList.remove('fs-zoom'); el.removeAttribute('data-a11y-skip'); } };
  const start = ()=>{ beginTutorialStage(1); fadeInBattlefield(); };
  let fx = false;
  if(el && !el.hidden && !reducedMotion()){ try{ factionToBattleFx(pick, el, hide); fx = true; }catch(e){} }
  if(!fx) hide();
  start();
}
function quitTutorialToHome(){
  const stage = (matchState && matchState.tutorialStage) || loadTutorialStage();
  endMatch();
  switchTab('home');
  showToast(TX('toast.tutorial-paused-tap-start-the-tutorial'));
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
function roadLevelIntroSteps(){ const S = ROAD_LEVEL_CURVE.enemySchedule; return Object.keys(S.intro).map(Number).sort((a, b)=> a - b).map(L=> [L, S.intro[L]]); }
function fitEnemyDeckRankCaps(node, deck){
  if(!deck || typeof Ghosts === 'undefined' || !Ghosts || !Ghosts.fitDeckToRankCaps) return deck;
  try{ const defs = Object.assign({}, CARD_DEFS_BASELINE, liveCards), leaders = skirmishLeadersOf(node).filter(Boolean);
    if(!BramblewoodBudget.deckRankOver(deck, defs, leaders).length) return deck;
    return Ghosts.fitDeckToRankCaps(defs, deck, leaders).deck;
  }catch(e){ return deck; }
}
function startConquestMatch(mapId, nodeKey, opts){
  if(expeditionGuardStart(()=> startConquestMatch(mapId, nodeKey, opts))) return false;
  let found = findConquestNode(mapId, nodeKey); if(!found) return false;
  const c13Test = c13NodeIsAdminTest(mapId); if(c13Test){ if(!c13AdminOn()) return false; if(!(opts && opts.skipEnergyCost)) opts = Object.assign({}, opts, {skipEnergyCost: true}); }
  { const dm = CONQUEST_MAPS.find(m=> m.id === mapId);
    if(isDailyDungeonMap(dm) && found.node.floor && !(opts && opts.skipEnergyCost)){ const at = dungeonFloorProgress(dm).done + 1;
      if(found.node.floor > at){ const nn = dm.nodes.find(n=> n.floor === at); if(nn){ nodeKey = nn.key; found = findConquestNode(mapId, nodeKey) || found; } } } }
  const {node} = found;
  { const amap = CONQUEST_MAPS.find(m=> m.id === mapId);
    if(!(opts && opts.noAmbush) && ambushShouldTrigger(amap, node)){ runAmbush(amap, nodeKey); return true; }
      }
  if(node.kind==='tutorial'){ if(!loadFactionChoice()) showFactionScreen(); else if(!loadTutorialDone()) beginTutorialStage(1); else if(node.stage === 2) beginTutorialStage(2, loadTutorial2Done() ? {replay:true} : undefined); else beginTutorialStage(1, {replay:true}); return true; }
  const refPlaySet = (opts && opts.refSet === 'my') ? null   : (opts && opts.refSet) || (refPlayActive() ? refPlayPrefs().set : null);
  let refPlay = null; if(refPlaySet){ try{ refPlay = refSetFor(refPlaySet, mapId, node); }catch(e){ refPlay = null; } }
  if(refPlay && !(opts && opts.skipEnergyCost)) opts = Object.assign({}, opts, {skipEnergyCost: true});
  if(!refPlay && !deckSizeOkOrWarn()) return false;
  const battleMode = (opts && opts.battleMode) || node.battleMode || CONQUEST_DEFAULT_MODE;
  if(node.dialogue && DIALOGUES[node.dialogue]) setTimeout(()=> playDialogue(node.dialogue), 3200);
  const dungeonEntry = !(opts && opts.skipEnergyCost) && isDailyDungeonMap(CONQUEST_MAPS.find(m=> m.id === mapId));
  if(dungeonEntry && !dungeonGateOk(mapId)){ try{ SoundKit.deny && SoundKit.deny(); }catch(e){} showToast('🗝️ ' + dungeonNoKeysText(), 'warn'); return false; }
  if(storyBossStage(mapId, nodeKey, node, opts)) return true;
  const towerReplay = !!node.tower && towerFloorCleared(node); let towerEnergyPaid = 0, energyPaid = 0, isFreeRetry = false;
  if(!(opts && opts.skipEnergyCost) && !towerReplay){
    const cost = fightEnergyCost(mapId, node); isFreeRetry = !cost;
    if(cost && !spendEnergy(cost)){
      energyShortToast(cost);
      return false;
    }
    energyPaid = cost;
    if(node.tower) towerEnergyPaid = cost; else bumpQuestCounter('energyConquest', cost);
  }
  if(storyFightScriptId(mapId, node) && loadTutorialDone() && !loadDialogueFlags()['boss:'+mapId+':'+nodeKey]){
    setDialogueFlag('boss:'+mapId+':'+nodeKey, true);
    setTimeout(()=>{ try{ const id = storyFightScriptId(mapId, node); if(id) playDialogue(id); }catch(e){} }, 3200);
  }
  const dungeonKeyStaked = dungeonEntry && dungeonStakeKey(mapId);
  if(dungeonKeyStaked){ showToast(TX('toast.dungeon-key-used', {n: dungeonTicketsLeft()}), 'ok'); try{ refreshTopbarDungeonKey(currentTab); }catch(e){} }
  try{ if(!c13Test) noteMapEnteredForReveal(mapId); }catch(e){}
  const fightSession = takeFightTicket('conquest', mapId + ':' + nodeKey);
  matchDefsOverlay = {}; const levelledDeck = levelledEnemyDeck(node, node.deck); matchLeaderGrantMap = prepareLeaderGrants(node);
  const myOwnedDeck = refPlay ? refPartsDeck(refPlay.parts, referenceBaseDefs(), matchDefsOverlay) : ownedDeckForMatch(myDeckCounts);
  if(refPlay) invalidateCardDefs(true);
  const aiLevel = cpuAiLevelForNode(mapId, node);
  const engine = makeSimEngine(getCardDefs(), nextMatchRng(), {recordEvents:true, battleMode, rules: fightRules(mapId, node), aiLevel});
  const sideOf = id=> id===1?'A':'B';
  const refBramble = refPlay && refPlay.bramble && CHARACTER_DEFS[refPlay.bramble] ? brambleChar(castleLeveled(CHARACTER_DEFS[refPlay.bramble], castleLevelOf(refPlay.bramble))) : null;
  const myCharacter = refBramble || earlyHomeBramble(node, myCastleDef());
  const enemyCharacter = skirmishCastle(node).character;
  let myDeck = myOwnedDeck, enemyDeck = levelledDeck, myGlad = null, enemyGlad = null;
  if(battleMode==='gladiator'){
    myGlad = refPlay ? pickGladiatorLeader(refPlay.deck, refPlay.leader) : pickGladiatorLeader(myDeckCounts, matchLeaderId());
    const myGladDef = myGlad && getCardDefs()[myGlad.defId];
    enemyGlad = pickGladiatorLeader(node.deck, null, myGladDef ? gladiatorPower(myGladDef) : null);
    if(myGlad && myGlad.fromDeck) myDeck = minusOne(myDeck, myGlad.defId);
    if(enemyGlad && enemyGlad.fromDeck) enemyDeck = minusOne(enemyDeck, enemyGlad.defId);
  }
  const players = {
    1: engine.newPlayer(1, myDeck, myCharacter),
    2: engine.newPlayer(2, enemyDeck, enemyCharacter),
  };
  if(battleMode!=='gladiator') applySkirmishSetup(players, node);
  const deckTotals = {1: players[1].deck.length, 2: players[2].deck.length};
  const stats = {};
  if(battleMode==='gladiator'){
    if(myGlad) engine.placeGladiatorLeader(players, sideOf, 1, myGlad.defId, stats, []);
    if(enemyGlad) engine.placeGladiatorLeader(players, sideOf, 2, enemyGlad.defId, stats, []);
  }
  engine.draw(players[1], 3, 'A', stats, []);
  engine.draw(players[2], 3, 'B', stats, []);
  try{ if(wildpathsOpen()) applyWildpathPerks(engine, players[1], stats); }catch(e){}
  if(node.floor > 1 && !node.tower) players[2].perks = Object.assign({}, players[2].perks || {}, {floorPct: (node.floor - 1) * ENDLESS_FLOOR_CURVE.floorPct});
  if(node.rules && node.rules.actions > 1 && engine.applySecondPlayerBonus) engine.applySecondPlayerBonus(players[2], 'B', stats, []);
  storyBeforeFight();
  matchState = {engine, players, sideOf, stats, over:false, winner:0, selectedUid:null, log:[], round:1, resolving:false,
    mode:'conquest', active:1, turnDone:{1:false,2:false}, awaitingPass:false, deckTotals, speedMult:1, aiLevel,
    conquestNode:{mapId, nodeId:nodeKey, kind:node.kind, name:node.name},
    fightSession, transcript: [], dungeonKeyStaked: !!dungeonKeyStaked,
    towerReplay, towerEnergyPaid, freeRetry: isFreeRetry || undefined,
    energyPaid,
    battleMode,
    gladiatorLeaderDefs: battleMode==='gladiator' ? {1: myGlad && myGlad.defId, 2: enemyGlad && enemyGlad.defId} : null,
    leaderDefId: battleMode==='gladiator' ? null : refPlay ? (refPlay.leader && getCardDefs()[refPlay.leader] ? refPlay.leader : null)   : matchLeaderId(),
    leaderUid: battleMode==='gladiator' && players[1].gladiatorLeaderUid!=null ? players[1].gladiatorLeaderUid : null};
  if(c13Test) matchState.adminTest = true;
  else { conquestSelectedMap = mapId; conquestSelectedNodeKey = nodeKey; rememberLastMap(mapId, nodeKey); }
  if(refPlay){ matchState.adminTest = true; matchState.refDeck = {set: refPlay.set, label: refPlay.multi ? refPlay.label : refSetLabelTX(refPlay.set), mapNo: refPlay.mapNo, level: refPlay.level, pick: refPlay.pick || null};
      }
  if(node.kind === 'dungeon'){ const cfg = dungeonConfig(node), waves = dungeonWaves(node); matchState.dungeon = {cfg, waves, wave:0, startRound:1};
    players[2].hq.maxHp = waves[0].hp; players[2].hq.hp = waves[0].hp; players[2].hq.shield = waves[0].shield || 0; players[2].hq.maxShield = players[2].hq.shield; }
  if(currentTab !== 'play'){ playSubTab = 'conquest'; switchTab('play'); } else renderPlay();
  if(!(opts && opts.noOpener)) try{ showVersusOpener(found.map || CONQUEST_MAPS.find(x=> x.id===mapId), node, myCharacter, enemyCharacter); }catch(e){}
  return true;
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
function cd1BossMap(node){ try{ const all = typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : [], mid = matchState && matchState.conquestNode && matchState.conquestNode.mapId;
  return all.find(m=> (m.nodes || []).includes(node)) || all.find(m=> mid && m.id === mid) || null; }catch(e){ return null; } }
function ui30McSugg(mapId){
  try{ if(!mapId || (typeof mpIsSub === 'function' && mpIsSub(mapId))) return new Map(); const src = (typeof MAP_INTRO_SUGG !== 'undefined' && MAP_INTRO_SUGG) ? MAP_INTRO_SUGG : {};
    const out = new Map(); (src[mapId] || []).forEach(e=>{ if(e && e.skill && !out.has(e.skill) && (typeof skillDefOf !== 'function' || skillDefOf(e.skill))) out.set(e.skill, e.why || ''); }); return out; }catch(e){ return new Map(); }
}
function ui31GreyQHTML(lvl){
  const tip = lvl > 0 ? TX('ui.eng28-later') + ' (' + TX('ui.codex-skill-lvl', {n: lvl}) + ')' : SKILL_Q_TIP;
  return ` <span class="skill-q${lvl > 0 ? ' eng28-later' : ''} ui31-grey-q" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">?</span>`;
}
function eng35Lib(){ return (typeof BramblewoodSkillParams !== 'undefined' && BramblewoodSkillParams) || null; }
function eng35DeliveryOf(key){ try{ return typeof skillDeliveryOf === 'function' ? skillDeliveryOf(key) : 'none'; }catch(e){ return 'none'; } }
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
function ui37FlagOf(top, id){ const e = ui37Ent(top); return e.yes.includes(id) ? 'yes' : e.no.includes(id) ? 'no' : ui47IsAdminAdded(top, id) ? 'yes' : ''; }
function ui29Load(k){ try{ const o = JSON.parse(localStorage.getItem(k) || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; }catch(e){ return {}; } }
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
function ui29OpenPackEditor(){ return ensureGroup("admin").then(()=> ui29OpenPackEditor.apply(this, arguments)); }
function sbPriceS(d, cfg){ const T = sbCanon(), e = (d && d.effects) || {};
  if(!T) return {S: sbSkillCost(e, cfg), missing: []};
  sbFbSkills = (cfg && cfg.skills) || null; let r; try{ r = T.cardS(e, d || {}); }finally{ sbFbSkills = null; }
  return {S: r.S, missing: [...new Set(r.missing)]}; }
function sbMissMult(d, cfg){ const e = (d && d.effects) || {}, m = cfg.missMult == null ? 1.5 : cfg.missMult; const by = (typeof BramblewoodBudget !== 'undefined' && BramblewoodBudget.MISS_MULT_BY) || {}; let x = 1; (cfg.halfMiss || SB_HALF_MISS).forEach(k=>{ if(e[k]) x *= (by[k] != null ? by[k] : m); }); return x; }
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
function fxlSig(events){ return events.map(ev=> Object.keys(ev).filter(k=> !/uid|slot/i.test(k) && ev[k] != null && typeof ev[k] !== 'object').sort().map(k=> k + '=' + ev[k]).join(',')).join('|'); }
function fxlRequest(fn){ if(!fxLib) return; if(fxLib.busy){ fxLib.pending = fn; fxlRenderControls(); return; } fn(); }
function packEditorExtrasEdit(){ return ensureGroup("admin").then(()=> packEditorExtrasEdit.apply(this, arguments)); }
function packsetSkirmishIds(){ return ensureGroup("admin").then(()=> packsetSkirmishIds.apply(this, arguments)); }
function ui17Net(){ const w = typeof window !== 'undefined' ? window : globalThis; return w.__ui17Net || (w.__ui17Net = {req:0, err:0, last:null}); }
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
function ownedCopiesOf(id){
  const d = getCardDefs()[id]; if(!d) return 0; if(id === HERO_ID) return 1;
  const n = (myCardCopies[id]||[]).length; return Math.max(n, ((myUnlockedCardIds && myUnlockedCardIds.has(id)) || id === 'wandering-traveller') ? 1 : 0);
}
function shinyCopiesOwned(id){ return (myCardCopies[id]||[]).filter(c=> c && c.shiny).length; }
function lookTileClass(id, key){ if(key === 'shiny') return 'is-shiny'; if(key && key.startsWith('skin:')){ const k = window.UnitFX && UnitFX.SKINS[key.slice(5)]; return 'has-skin ' + ((k && k.tileClass) || ''); } return ''; }
function stackHTML(tile, depth, badge, extra, limitChip){
  const d = Math.max(1, Math.min(3, depth));
  return `<div class="pool-stack depth-${d} ${extra||''}">${tile}${badge ? `<b class="ps-count">${badge}</b>` : ''}${limitChip || ''}</div>`;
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
function finalTurnPillHTML(m){ const n = Math.max(1, m.round || 1); return `<span class="bf-turn-pill" title="The fight ended on turn ${n}">Turn ${n}</span>`; }
function pl2RibbonFromAttr(m, side, pct){
  const was = m && m._ribPct ? m._ribPct[side] : null; if(was == null || Math.abs(was - pct) < .05) return '';
  if(!m._ribSweep){ m._ribSweep = true; requestAnimationFrame(()=>{ m._ribSweep = false; if(matchState !== m) return;
    document.querySelectorAll('.bf-hp-fill[data-pl2from]').forEach(f=>{ const rib = f.closest('[data-hpribbon]'), sd = rib && rib.getAttribute('data-hpribbon'); if(!sd) return;
      const from = Number(f.getAttribute('data-pl2from')); f.removeAttribute('data-pl2from');
      const hq = m.players[sd === 'A' ? 1 : 2].hq, hp = m.resolving && m.displayHqHp && m.displayHqHp[sd] != null ? m.displayHqHp[sd] : Math.max(0, hq.hp);
      const to = hq.maxHp > 0 ? Math.max(0, Math.min(100, hp / hq.maxHp * 100)) : 0; f.dataset.pl2pct = from.toFixed(2);
      pl2RibbonFill(rib, f, sd, to, from); const n = rib.querySelector('.bf-hp-num'); if(n) pl2RibbonNum(n, sd, null, Math.max(0, hp), hq.maxHp); }); }); }
  return ` data-pl2from="${was.toFixed(2)}"`;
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
function isSlotMatch(m){ const bm = m && (m.battleMode || (m.engine && m.engine.battleMode)); return !!(bm==='open' || bm==='gladiator'); }
function speedStepsFor(p){
  if(p && p.admin) return [1, 1.5, 2, 3, 4, 5, 6, 0.5];
  const out = [1];
  try{
    if(p && (p.skirmWon && p.skirmWon(SPEED_15_MAP) || p.cleared && p.cleared(SPEED_15_MAP))) out.push(1.5);
    if(p && (p.cleared && p.cleared(SPEED_2X_MAP))) out.push(2);
    SPEED_GATES.forEach(g=>{ if(p && p.cleared && p.cleared(g.map)) out.push(g.speed); });
  }catch(e){}
  try{ if(p && p.cleared && p.cleared(SPEED_05_MAP)) out.push(0.5); }catch(e){}
  if(out.includes(6)) return [1, 1.5, 3, 6, 0.5].filter(x=> x === 1 || out.includes(x));
  return out.includes(5) ? out.filter(x=> x !== 4) : out;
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
function rzBackRow(m){ const rs = m && m.coop && m.players && m.players[2].reserve; if(!rs || !rs.length) return 0; const rw = rs[rs.length - 1]; return Object.keys(rw).some(k=> rw[k] && rw[k].hp > 0) ? rs.length : 0; }
function rzSync(){
  const m = matchState; if(!rzActive(m)) return;
  const bf = document.getElementById('battlefieldEl'); if(!bf) return;
  if(!m._rz){ m._rz = {z: 1, tx: 0, ty: 0, max: 1, lo: 1, touched: false}; }
  const s = m._rz, g = rzGeom(m); if(!g) return;
  s.max = g.zmax; s.lo = g.lo; const usable = rzUsable(g);
  bf.classList.toggle('rz-on', usable); rzWire(bf);
  let b = bf.querySelector(':scope > .rz-btn');
  if(usable && !b){ b = document.createElement('button'); b.type = 'button'; b.className = 'rz-btn'; b.innerHTML = '<span class="rz-i rz-i-in" aria-hidden="true">🔍</span><span class="rz-i rz-i-out" aria-hidden="true">🔎</span>';
    b.addEventListener('click', ev=>{ ev.stopPropagation(); const mm = matchState; if(rzActive(mm)) rzToggle(mm); }); bf.appendChild(b); }
  else if(!usable && b){ b.remove(); b = null; }
  const back = rzBackRow(m), widen = !!back && s.back === 0 && !s.gesture; s.back = back;
  const fitZ = usable ? g.zmax : g.lo;
  if(widen && s.z > fitZ + 0.001){ rzTo(m, rzFocus(g, fitZ), RZ_BACK_MS); return; }
  const easing = s.twUntil > performance.now();
  if(!usable){ if(!easing && !s.gesture){ Object.assign(s, rzOutView(g)); rzWrite(m); } return; }
  if((s.z > 1.001 || g.lo !== 1) && s.opened && !s.gesture && !easing){ const c = rzClamp(g, s.z, s.tx, s.ty);
    if(Math.abs(c.z - s.z) > 0.02) rzTo(m, c, RZ_MS); else { s.z = c.z; s.tx = c.tx; s.ty = c.ty; } }
  rzWrite(m);
  if(!s.opened){ s.opened = true; clearTimeout(m._rzOpenT);
    const wide = m.raidFull && !reducedMotion() && fxLevel() !== 'none';
    if(wide){ const z0 = RZ_RAID_START; Object.assign(s, rzClamp(Object.assign({}, g, {lo: z0}), z0, 0, 0)); s.twUntil = performance.now() + RZ_OPEN_DELAY + 200; rzWrite(m); }
    m._rzOpenT = setTimeout(()=>{ if(matchState !== m || !rzActive(m) || s.touched || s.gesture) return; const g2 = rzGeom(m); if(g2 && rzUsable(g2)){ s.max = g2.zmax; rzTo(m, rzFocus(g2, rzOpenZ(g2)), wide ? RZ_RAID_IN_MS : 900); } }, RZ_OPEN_DELAY); }
}
function fogOn(m){ try{
  if(!m || m.over || m.mode === 'pc'   || m.raidFull || m.mode === 'tutorial') return false;
  if(!isSlotMatch(m)) return false;
  const r = matchFieldRules(m); return !!(r && r.fogOfWar);
}catch(e){ return false; } }
function fogCardState(m, c, d, pid){
  const F = m && m._fog; if(!F || !c || pid !== F.foe) return null;
  const now = performance.now(), hidden = F.fogged.has(c.uid);
  const clr = m._fogClear && m._fogClear[c.uid], ent = m._fogEnter && m._fogEnter[c.uid];
  const clearing = !hidden && clr != null && now - clr < FOG_CLEAR_MS ? now - clr : null;
  const entering = hidden && ent != null && now - ent < FOG_CLEAR_MS ? now - ent : null;
  if(!hidden && clearing == null) return null;
  return {hidden, clearing, entering, peek: hidden && F.peekOn ? fogPeekGet(m, c, d) : null, uid: c.uid};
}
function fogVeilHTML(f){
  const cls = f.hidden ? (f.entering != null ? ' is-entering' : '') : ' is-clearing', t = f.hidden ? f.entering : f.clearing;
  return `<span class="fog-veil${cls}"${t != null ? ` style="animation-delay:-${Math.round(t)}ms"` : ''} aria-hidden="true"></span>`;
}
function vis3ShieldHTML(c, amt){
  const n = amt != null ? amt : vis3ShieldAmount(c); if(!(n > 0)) return '';
  return `<span class="ab-unit-shield is-live${n === 1 ? ' is-one' : ''}" data-shield="${n}" title="Shield: ${n} temporary Health, spent before its Health">${iconHTML('shield', '💠')}<b class="shield-n">${n}</b></span>`;
}
function ui7PoisonChip(c){ const t = escapeAttr(TX('ui.ui7-poison-tip', {n: c.poison})); return `<span class="abadge poison${ui30TickCls(c.uid, 'poison')}" title="${t}" aria-label="${t}">☠${c.poison}</span>`; }
function en20StatusBadges(c, badges){ if(!c || !badges) return;
  if(c.water > 0){ const t = escapeAttr(TX('ui.eng20-water-tip')); badges.push(`<span class="abadge en20-water" title="${t}" aria-label="${t}">💧</span>`); }
  if(c.burn > 0){ const t = escapeAttr(TX('ui.eng20-burn-tip', {n: c.burn})); badges.push(`<span class="abadge en20-burn" title="${t}" aria-label="${t}">🔥${c.burn}</span>`); } }
function unitLightKindOf(c, d){
  const e = (d && d.effects) || {};
  if(Number(e.immolation) > 0) return 'fire';
  if(e.illuminate || e.lantern) return 'aura';
  if(c && (c.isLeader || c.gladiatorLeader || (matchState && c.uid === matchState.leaderUid))) return 'leader';
  return null;
}
function holdFrameSync(){ const m = matchState, on = bountyHoldingNow() && isSlotMatch(m) && !m.raidFull && !m.coop; if(on === holdFrame) return; holdFrame = on; if(on) holdFrameIn(); else fitBattlefieldZoom(); }
function holdFrameIn(){
  const inner = document.getElementById('battlefieldInner'), bf = document.getElementById('battlefieldEl'), row = ownRowEl(matchState); if(!inner || !bf || !row) return;
  const was = inner.style.transform, wasT = inner.style.transition; inner.style.transition = 'none'; inner.style.transform = '';
  const f = bf.getBoundingClientRect(), i = inner.getBoundingClientRect(), mid = i.left + i.width / 2, xs = [...row.querySelectorAll('.slot-target, .board-card[data-uid]')].map(e=> e.getBoundingClientRect());
  const pad = 6, a = Math.min(...xs.map(r=> r.left)) - mid, b = Math.max(...xs.map(r=> r.right)) - mid, lo = f.left + pad - mid, hi = f.right - pad - mid, S = battlefieldScale || 1, at = battlefieldLeanX + battlefieldPanX;
  const z = Math.min(S, (hi - lo) / (b - a)), x = Math.max(lo - a * z, Math.min(hi - b * z, at));
  inner.style.transform = was; void inner.offsetWidth; inner.style.transition = wasT;
  if(!xs.length || (Math.abs(z - S) < 0.002 && Math.abs(x - at) < 0.5)) return;
  battlefieldCenterY += inner.offsetHeight * (S - z) / 2; battlefieldScale = z; battlefieldLeanX = x; battlefieldPanX = 0; battlefieldPanLo = Math.min(battlefieldPanLo, x); battlefieldPanHi = Math.max(battlefieldPanHi, x);
  inner.style.transition = 'transform .16s ease-out'; applyBattlefieldTransform(); clearTimeout(holdFrameIn._t); holdFrameIn._t = setTimeout(()=>{ inner.style.transition = ''; }, 200);
}
function evoSyncTargets(){
  const m = matchState, h = m ? evoHandCard(m, evoHeldHandUid()) : null, d = h && getCardDefs()[h.defId];
  const on = !!(d && isEvoluteCardApp(d) && !m.awaitingPass); document.body.classList.toggle('bw-evo-holding', on);
  const want = new Set(on ? evoLegalBaseUids(m, h.defId).map(String) : []);
  document.querySelectorAll('.board-card.evo-target').forEach(el=>{ if(!want.has(el.getAttribute('data-uid'))) el.classList.remove('evo-target'); });
  want.forEach(u=>{ const el = boardCardEl(Number(u)); if(el) el.classList.add('evo-target'); });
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
function mapsPassed(){ try{ const prog = loadConquestProgress(); let hi = -1; mainConquestMaps().forEach((m, i)=>{ const k = mapRewardNodeKey(m); if(k && (prog.completed||[]).includes(conquestNodeId(m.id, k))) hi = i; }); return hi; }catch(e){ return -1; } }
function autoTier(t){ return adminModeEnabled || mapsPassed() >= AUTO_TIERS[t]; }
function autoplayLeaderOff(m, me, lead, ev){
  if(!lead) return; delete me.reserveLeaders; delete me.leaderPlan;
  const pe = (ev || []).find(e=> e && e.type === 'play' && e.leader && e.side === m.sideOf(1)); if(!pe) return;
  m.leaderUid = pe.uid;
  try{ const wrap = document.getElementById('leaderWidgetWrap'); if(wrap){ wrap.innerHTML = leaderWidgetHTML(m); wireLeaderWidget(); } }catch(e){}
  try{ const lu = pe.uid, at = Math.round(animMs().strike || 380); noteMatchFx(at + LEADER_THRONE_WAIT_MS, m); setTimeout(()=> leaderThroneVfx(lu, {defId: m.leaderDefId}), at); }catch(e){}
}
function centreFieldInFs(){
  if(_fsCentreRaf) return;
  _fsCentreRaf = requestAnimationFrame(()=>{
    _fsCentreRaf = 0;
    const wrap = document.getElementById('appWrap'), bf = document.getElementById('battlefieldEl');
    const fs = document.documentElement.classList.contains('is-fs');
    if(!wrap) return;
    const desk = !fs && window.innerWidth >= 900 && !!(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches);
    document.documentElement.classList.toggle('is-desk-centre', desk && !!bf && wrap.classList.contains('in-match'));
    const gm = !!(matchState && matchState.coop && bf && wrap.classList.contains('in-match') && window.innerWidth > 700);
    wrap.classList.toggle('gd-match', gm);
    if(!gm) wrap.style.removeProperty('--gd-k');
    else {
      const pad0 = parseFloat(wrap.style.getPropertyValue('--fs-shift')) || 0, wr0 = wrap.getBoundingClientRect();
      let bottom0 = 0; for(const ch of wrap.children){ const cr = ch.getBoundingClientRect(); if(cr.height > 0) bottom0 = Math.max(bottom0, cr.bottom); }
      const contentH0 = (bottom0 - wr0.top) - pad0, room = window.innerHeight - Math.max(0, wr0.top + window.scrollY) - 16;
      const kMax = (fs || desk) && window.innerWidth >= 1200 ? RES3_FIT_MAX : 1;
      const k0 = parseFloat(wrap.style.getPropertyValue('--gd-k')) || 1, k1 = Math.max(0.55, Math.min(kMax, k0 * room / Math.max(1, contentH0)));
      if(Math.abs(k1 - k0) > 0.015 && (centreFieldInFs._gdN = (centreFieldInFs._gdN || 0) + 1) < 12){ wrap.style.setProperty('--gd-k', k1.toFixed(3)); centreFieldInFs._gdMoved = true; requestAnimationFrame(()=> centreFieldInFs()); return; }
      centreFieldInFs._gdN = 0;
      if(centreFieldInFs._gdMoved){ centreFieldInFs._gdMoved = false; try{ fitBattlefieldZoom(); }catch(e){} }
      wrap.style.removeProperty('--res3-fit');
    }
    if(!(fs || desk) || !bf || !wrap.classList.contains('in-match')){ wrap.style.removeProperty('--fs-shift'); wrap.style.removeProperty('--res3-fit'); return; }
    if(!desk) wrap.style.removeProperty('--res3-fit');
    const pad = parseFloat(wrap.style.getPropertyValue('--fs-shift')) || 0;
    const vh = window.innerHeight;
    const wr = wrap.getBoundingClientRect(), r = bf.getBoundingClientRect();
    const centre = (r.top - wr.top) - pad + r.height / 2;
    let bottom = 0; for(const ch of wrap.children){ const cr = ch.getBoundingClientRect(); if(cr.height > 0) bottom = Math.max(bottom, cr.bottom); }
    const contentH = (bottom - wr.top) - pad;
    if(desk && window.innerWidth >= 1200 && !gm){
      const s0 = parseFloat(wrap.style.getPropertyValue('--res3-fit')) || 1, s1 = Math.max(1, Math.min(RES3_FIT_MAX, s0 * (vh - 44  ) / Math.max(1, contentH)));
      if(Math.abs(s1 - s0) > 0.015 && (centreFieldInFs._fitN = (centreFieldInFs._fitN || 0) + 1) < 12){ wrap.style.setProperty('--res3-fit', s1.toFixed(3)); requestAnimationFrame(()=> centreFieldInFs()); return; }
      centreFieldInFs._fitN = 0;
    }
    const spare = Math.max(0, vh - contentH);
    const want = Math.round(Math.min(spare, Math.max(0, vh / 2 - centre)));
    if(Math.abs(want - pad) > 1) wrap.style.setProperty('--fs-shift', want + 'px');
    if(fs && contentH > vh) window.scrollTo({top: Math.max(0, wr.top + window.scrollY + centre - vh / 2), behavior: 'auto'});
  });
}
function renderHUD(){
  const m = matchState; if(!m) return;
  try{ updateEnemyHandCount(m); }catch(e){}
  const me = m.players[viewerHandPid(m)];
  const el = document.querySelector('#view-play .hud');
  if(el) el.innerHTML = `
    ${m.mode==='pc'?`<span class="turn-banner">🎮 Player ${activePlayerId(m)}'s turn to plan</span>`:''}
    <!-- 2026-09-22: in-match Gold pill retired, mirrors the same removal in renderMatchUI's own
         template above — see that copy's comment for the full why. -->
    <!-- 2026-09-30: zero-value pills hidden entirely now, mirrors renderMatchUI's own copy above
         — see that copy's comment for the full why. -->
    ${itemsHudHTML(m)}
    ${bloom2HugePill(m, me)}
    ${(()=>{ const n = m && m.engine && m.engine.actionsPerTurn ? m.engine.actionsPerTurn() : 1; if(n <= 1) return ''; const used = me.playedThisTurn ? n : (me.playsTurn === (m.round||1) - 1 ? (me.playsThisTurn||0) : 0); return `<span class="hud-pill plays-pill" title="Actions per turn: you may play ${n} cards a turn">▶ ${Math.max(0, n - used)}/${n} plays</span>`; })()}
    ${eng23BrambleActsHTML(m)  }
    `;
  wireHudChrome();
  renderFieldResources(m);
  updateHqHpDisplay('A'); updateHqHpDisplay('B');
}
function u3ClampOnBar(anchor, f, big){
  try{ const ax = anchor.getBoundingClientRect().left, half = (f.offsetWidth || 0) * (big || 1) / 2 + 6, W = document.documentElement.clientWidth || innerWidth;
    const lo = half - ax, hi = W - half - ax; return Math.round(lo > hi ? lo : Math.min(hi, Math.max(lo, 0))); }catch(e){ return 0; }
}
function pl2BounceAfterRedraw(snap, rows){
  if(!snap || !snap.size) return;
  try{ rows.forEach(row=>{ if(!row) return; row.querySelectorAll('.board-card[data-uid]').forEach(el=>{ const s = snap.get(el.getAttribute('data-uid')); if(!s) return;
    if(el.matches('.is-entering, .falling, .ghost-preview')) return;
    [['.stats .atk', s.atk, true], ['.stats .hp', s.hp, false]].forEach(([sel, was, any])=>{ const p = el.querySelector(sel); if(!p || was == null) return;
      const now = pl2StatNum(p); if(now == null || now === was || (!any && now < was)) return;
      const html = p.innerHTML; const t = document.createElement('span'); t.innerHTML = html;
      const tn = [...p.childNodes].reverse().find(n=> n.nodeType === 3 && /\d/.test(n.nodeValue)); const sp = p.querySelector('.amend-up, .amend-down');
      if(sp) sp.textContent = String(was); else if(tn) tn.nodeValue = String(was); else return;
      pl2SetStat(p, html, {any}); }); }); }); }catch(e){}
}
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
function leaderThroneVfx(uid, opts){
  opts = opts || {};
  const landed = !!(opts.fromHand || opts.landed);
  const el = (uid && uid.nodeType) ? uid : boardCardEl(uid); if(!el) return;
  { const k = String((uid && uid.nodeType) ? uid.getAttribute('data-uid') : uid), now = performance.now(); leaderThroneVfx.seen = leaderThroneVfx.seen || {}; const live = leaderThroneVfx.live = leaderThroneVfx.live || {};
    if(now - (leaderThroneVfx.seen[k] || -1e9) < 3000 || (live[k] && live[k].isConnected)) return; leaderThroneVfx.seen[k] = now; }
  noteMatchFx(fxAtLeast('med') && hasGsap() && !reducedMotion() ? LEADER_THRONE_WAIT_MS : 500);
  const enemy = !!opts.enemy;
  const defs = getCardDefs(), defId = opts.defId || (el.getAttribute('data-defid') || ((el.querySelector('[data-defid]') || {}).getAttribute ? el.querySelector('[data-defid]').getAttribute('data-defid') : null)), def = defs[defId] || {};
  const uidKey0 = (uid && uid.nodeType) ? uid.getAttribute('data-uid') : uid, rc = matchState && matchState.replayCards && matchState.replayCards[uidKey0];
  const hp = (rc && rc.maxHp) || def.health || 0, big = hp >= 20 || RARITY_TIER_BANDS.indexOf(def.rarity || 'common') >= RARITY_TIER_BANDS.indexOf('legendary');
  try{ SoundKit.leaderSlam && SoundKit.leaderSlam(enemy); if(enemy){ SoundKit.castleCollapse && SoundKit.castleCollapse(); } else setTimeout(()=>{ try{ SoundKit.leaderFanfare(); }catch(e){} }, 160); }catch(e){}
  vis5LeaderSlam(def, enemy);
  try{ if(window.FX && FX.V && FX.V.leaderArrive) FX.V.leaderArrive(uidKey0, {defId, at: landed ? 60 : 480}); }catch(e){}
  if(!fxAtLeast('med') || !hasGsap() || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  const r = el.getBoundingClientRect();
  if(!landed){ const t0 = el.querySelector('.card-tile'); if(t0) gsap.fromTo(t0, {y: enemy ? -90 : -70, scale:1.25, opacity:.2}, {y:0, scale:1, opacity:1, duration:.42, ease:'power3.in', clearProps:'transform,opacity'}); }
  setTimeout(()=>{ try{ const cur = boardCardEl(uidKey0) || el; if(!cur || !cur.isConnected) return; const q0 = cur.getBoundingClientRect(); if(!q0.width) return;
    document.querySelectorAll('.leader-arrive-ribbon').forEach(x=>{ if(x.dataset.uid === String(uidKey0)) x.remove(); });
    const rb = document.createElement('div'); rb.className = 'leader-arrive-ribbon' + (enemy ? ' is-enemy' : ''); rb.dataset.uid = String(uidKey0); rb.setAttribute('aria-hidden', 'true'); rb.textContent = '👑 Leader';
    document.body.appendChild(rb);
    const at = ()=>{ const c2 = boardCardEl(uidKey0); if(!c2 || !c2.isConnected) return; const q = c2.getBoundingClientRect(); if(!q.width) return; rb.style.left = (q.left + q.width/2) + 'px'; rb.style.top = (q.bottom - 4) + 'px'; };
    at(); gsap.ticker.add(at);
    gsap.timeline({onComplete:()=>{ gsap.ticker.remove(at); rb.remove(); }})
      .fromTo(rb, {xPercent:-50, yPercent:-50, scale:.3, opacity:0}, {scale:1, opacity:1, duration:.26, ease:'back.out(2.6)'})
      .to(rb, {opacity:0, y:8, duration:.45, ease:'power1.in'}, '+=1.15'); }catch(e){} }, landed ? 60 : 420);
  setTimeout(()=>{ const cur = boardCardEl(uidKey0) || el; if(!cur || !cur.isConnected) return; const q = cur.getBoundingClientRect(); if(!q.width) return;
    const ring = document.createElement('div'); ring.className = 'leader-ring' + (enemy ? ' is-enemy' : ''); ring.setAttribute('aria-hidden', 'true');
    ring.style.cssText = `left:${q.left + q.width/2}px; top:${q.top + q.height/2}px; width:${q.width}px; height:${q.width}px;`;
    const ring2 = ring.cloneNode(); ring2.classList.add('is-late');
    const flash = document.createElement('div'); flash.className = 'leader-flash' + (enemy ? ' is-enemy' : ''); flash.setAttribute('aria-hidden', 'true');
    flash.style.cssText = `left:${q.left + q.width/2}px; top:${q.top + q.height/2}px; width:${q.width*1.8}px; height:${q.height*1.5}px;`;
    document.body.append(flash, ring, ring2); setTimeout(()=>{ ring.remove(); ring2.remove(); flash.remove(); }, 1300);
    try{ SoundKit.pitchChime && SoundKit.pitchChime(); }catch(e){}
    if(big || opts.fromHand) battlefieldShake(Math.max(big ? 0.35 : 0.22, shakeStrengthForArrival(hp)));
  }, landed ? 0 : 420);
  const rm = document.getElementById('rowMine'), re = document.getElementById('rowEnemy'), bfr = (document.querySelector('.battlefield')||el).getBoundingClientRect();
  const midY = (rm && re) ? (re.getBoundingClientRect().bottom + rm.getBoundingClientRect().top)/2 : bfr.top + bfr.height/2;
  const beam = document.createElement('div'); beam.className = 'throne-beam' + (enemy ? ' is-enemy' : ''); beam.setAttribute('aria-hidden','true');
  const reach = enemy ? Math.max(r.height*0.6, midY - Math.max(bfr.top, r.top - r.height*0.6)) : Math.max(r.height*0.6, (r.top + r.height) - midY);
  beam.style.cssText = enemy ? `left:${r.left + r.width/2}px; top:${Math.max(bfr.top, r.top - r.height*0.6)}px; width:${r.width*1.3}px;`
                             : `left:${r.left + r.width/2}px; top:${r.top + r.height}px; width:${r.width*1.3}px;`;
  const crown = document.createElement('div'); crown.className = 'throne-crown' + (enemy ? ' is-enemy' : ''); crown.textContent = '👑'; crown.setAttribute('aria-hidden','true');
  crown.style.cssText = `left:${r.left + r.width/2}px; top:${r.top}px;`;
  document.body.append(beam, crown); leaderThroneVfx.live[String(uidKey0)] = crown;
  const uidKey = (uid && uid.nodeType) ? uid.getAttribute('data-uid') : uid;
  const follow = ()=>{ const cur = (uidKey != null && boardCardEl(uidKey)) || el; if(!cur || !cur.isConnected) return; const q = cur.getBoundingClientRect(); if(!q.width) return;
    beam.style.left = (q.left + q.width/2) + 'px'; beam.style.top = (enemy ? Math.max(bfr.top, q.top - q.height*0.6) : q.top + q.height) + 'px'; crown.style.left = (q.left + q.width/2) + 'px'; crown.style.top = q.top + 'px'; };
  gsap.ticker.add(follow); setTimeout(()=> gsap.ticker.remove(follow), 2600);
  gsap.timeline({onComplete:()=> beam.remove()})
    .fromTo(beam, {height:0, opacity:0}, {height:reach, opacity:1, duration:.35, ease:'power2.out'})
    .to(beam, {opacity:0, duration:.6, delay:enemy ? .6 : .35, ease:'power1.in'});
  if(enemy){ try{ shakeEl(el); }catch(e){} }
  gsap.timeline({onComplete:()=> crown.remove()})
    .fromTo(crown, {y:-70, opacity:0, scale:1.6}, {y:-14, opacity:1, scale:1, duration:.45, delay:.2, ease:'bounce.out'})
    .to(crown, {y:-30, opacity:0, duration:.5, delay:.5, ease:'power1.in'});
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
function roundEndPauseMs(m){ try{ if(!m || m.mode === 'sandbox' || m.testKit) return 0; if(navigator.webdriver && !window.__bwRoundPause) return 0; }catch(e){} return Math.round(ROUND_END_PAUSE_MS / Math.max(0.25, (m && m.speedMult) || 1)); }
function skyShadeOf(m, ph, tone){
  if(tone !== 'night') return '';
  try{ const pm = m.engine.getPhaseMode ? m.engine.getPhaseMode() : 'cycle'; if(pm !== 'cycle' && pm !== 'nightFirst') return '';
    const PL = m.engine.getPhaseLen ? m.engine.getPhaseLen() : 3; if(PL < 2) return '';
    const zs = m.engine.getZeitStart ? m.engine.getZeitStart() : null, rr0 = zs != null ? Math.max(0, (m.round||1) - zs) : Math.max(1, m.round||1) - 1, rip = (rr0 % PL) + 1;
    return rip === 1 ? '1' : rip === PL ? '3' : '2'; }catch(e){ return ''; }
}
function phasePillHTML(m){
  const phase = (dayNightOn(m) && matchPhaseMatters(m)) ? m.engine.getPhase() : null; if(!phase) return '';
  const PL = (m.engine && m.engine.getPhaseLen) ? m.engine.getPhaseLen() : 3;
  const zs = (m.engine && m.engine.getZeitStart) ? m.engine.getZeitStart() : null, rr0 = zs != null ? Math.max(0, (m.round||1) - zs) : Math.max(1, m.round||1) - 1;
  const si = (m.engine && m.engine.phaseStepInfo && phase !== 'twilight') ? m.engine.phaseStepInfo(m.round||1) : null;
  const roundInPhase = si ? si.idx : (rr0 % PL) + 1, phaseRounds = si ? si.len : PL;
  const pmode = (m.engine && m.engine.getPhaseMode) ? m.engine.getPhaseMode() : 'cycle', cycling = pmode==='cycle' || pmode==='nightFirst';
  const phName = phase==='night' ? _t('Night') : phase==='twilight' ? 'Twilight' : _t('Day');
  const moon = phase === 'night' && m.engine.moonPhase && matchHasMoonCards(m) ? (MOON_PHASES[m.engine.moonPhase()] || MOON_PHASES[0]) : null;
  const phIco = moon ? moon[0] : phase==='night' ? '🌙' : phase==='twilight' ? '🌆' : '☀️';
  const lines = [cycling ? (si && si.uneven ? VOLCANO_GLOW_TEXT(si.day, si.night) : `Night and Day alternate every ${PL} days.`) : pmode === 'realtime' ? 'Night and Day follow your clock.' : `${phName} all match.`].concat(moon ? [moon[1] + '.'] : [])
    .concat(phase === 'day' && cycling ? ['Draw +1 on Day.'] : []);
  return bfPillHTML('phase-' + phase, phIco, phName, cycling ? `${roundInPhase}/${phaseRounds}` : '', pillTipHTML(phName, lines), (cycling ? `${phName}, round ${roundInPhase} of ${phaseRounds}` : phName) + (moon ? ', ' + moon[1] : ''), phase === 'day' ? null : 'bf:' + phase, phase);
}
function coldWaveVfx(m){
  const bf = document.getElementById('battlefieldEl'); if(!bf || reducedMotion() || !fxAtLeast('low')) return 0;
  const w = document.createElement('div'); w.className = 'cold-wave frost-lv' + frostLevelOf(m); w.setAttribute('aria-hidden', 'true');
  bf.appendChild(w); setTimeout(()=> w.remove(), 900);
  try{ SoundKit.swipeTone && SoundKit.swipeTone(); }catch(e){}
  return 480;
}
function syncTideScene(m){
  m = m || matchState; const bf = document.getElementById('battlefieldEl'); if(!m || !bf) return;
  if(!(m.resolving && m._tideScene)) tideSceneSet(m, tideSceneTarget(m));
  const st = m._tideScene; if(!st) return;
  const el = st.at ? Date.now() - st.at : 1e9, moving = st.from !== st.k && el < TIDE_SCENE_MOVE_MS + TIDE_SCENE_DRY_MS;
  let w = bf.querySelector(':scope > .tide-scene');
  if(st.k === 'none' && !moving){ if(w) w.remove(); delete bf.dataset.tide; return; }
  if(!w){ w = document.createElement('div'); w.className = 'tide-scene'; w.setAttribute('aria-hidden', 'true');
    w.innerHTML = '<div class="tw-wet"></div><div class="tw-sheet"><div class="tw-body"><div class="tw-water"><div class="tw-surf"><i class="tw-caus"></i><i class="tw-caus c2"></i><i class="tw-sheen"></i></div></div>' + tideSwellHTML() + '<i class="tw-edge tw-edge-b"></i><i class="tw-edge"></i></div></div>';
    bf.insertBefore(w, bf.firstChild); }
  const key = st.k + '|' + st.at;
  if(w.dataset.key !== key){
    w.dataset.key = key; w.dataset.k = st.k;
    w.style.setProperty('--tw-from', tideSceneY(st.from) || TIDE_SCENE_Y.none); w.style.setProperty('--tw-to', tideSceneY(st.k));
    w.style.setProperty('--tw-delay', (moving ? -el : -1e6) + 'ms');
    const rising = TIDE_SCENE_RANK[st.k] > TIDE_SCENE_RANK[st.from], flooding = rising && (st.k === 'flow' || st.k === 'high');
    const bw = Math.max(200, bf.clientWidth || 800), ebbDeg = Math.atan(TIDE_EBB_TILT_PX / bw)*180/Math.PI;
    const tilt = flooding ? (st.tilt != null ? st.tilt : tideRiseTilt()) : (rising ? ebbDeg : -ebbDeg);
    w.style.setProperty('--tw-skew', tilt.toFixed(2) + 'deg');
    w.style.setProperty('--tw-origin', tilt >= 0 ? '100% 0' : '0 0');
    w.style.setProperty('--tw-slosh', tideMotionPx(st.k) + 'px');
    w.style.setProperty('--tw-swell', (flooding ? TIDE_ARRIVE_SWELL_BV : TIDE_ARRIVE_SWELL) + 'px');
    w.style.setProperty('--tw-lap', TIDE_EBB_LAP + 'px'); w.style.setProperty('--tw-drift', TIDE_EBB_DRIFT + 'px');
    w.classList.toggle('mv-b', !w.classList.contains('mv-b'));
    w.classList.toggle('is-moving', moving);
    w.classList.toggle('is-rising', moving && flooding);
    w.classList.toggle('is-drying', moving && (st.from === 'flow' || st.from === 'high') && (st.k === 'ebb' || st.k === 'none'));
  }
  bf.dataset.tide = st.k; bf.style.setProperty('--tw-wade-delay', (moving ? -el : -1e6) + 'ms');
  bf.querySelectorAll(TIDE_BOARD_CARDS).forEach(c=>{
    if(c.classList.contains('is-flying') || !c.querySelector('.card-tile')) return;
    const host = c.querySelector(':scope > .float-body') || c;
    if(host.querySelector(':scope > .unit-wet')) return;
    const i = document.createElement('i'); i.className = 'unit-wet'; i.setAttribute('aria-hidden', 'true'); host.appendChild(i); });
}
function toughestEnemyCard(m){
  const r = m.players[2].row, defs = getCardDefs();
  const all = [...r.left, ...r.center, ...r.right].filter(c=> c.hp > 0 && !((defs[c.defId]||{}).archetypes||[]).includes('Structure'));
  const val = c=>{ const d = defs[c.defId] || {}; return (c.atk||0)*1.5 + (c.hp||0) + Object.keys(d.effects||{}).length*2 + (d.cost||0); };
  return all.sort((a, b)=> val(b) - val(a))[0] || null;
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
function tutorialAllyRemarks(m){
  if(!m || m.mode!=='tutorial') return;
  if((m.tutorialStage||1) < 2){
    const foe = m.players[2].hq, me = m.players[1].hq;
    if(!m._toldCheer && !m.over && foe.hp > 0 && foe.hp <= Math.max(2, foe.maxHp * 0.4) && me.hp > foe.hp){ m._toldCheer = true; try{ playDialogue('tut_traveller_cheer'); }catch(e){} }
    return;
  }
  const defs = getCardDefs(), mine = allCardsOnBoard(m.players[1]).filter(c=> c.hp > 0).map(c=> defs[c.defId] || {});
  if(!m._toldFly && mine.some(d=> d.effects && d.effects.flying)){ m._toldFly = true; try{ playDialogue('tut_fly'); }catch(e){} }
  if(!m._toldBoom && mine.some(d=> d.effects && (d.effects.boomerang || d.effects.antiAir))){ m._toldBoom = true; try{ playDialogue('tut_boomerang'); }catch(e){} }
}
function hideCoachTip(){
  dropCoachPhantom();
  tutorialLock = null;
  if(coachShield){ coachShield.remove(); coachShield = null; }
  if(!coachOpen) return;
  clearInterval(coachOpen.tick); coachOpen.el.remove();
  if(coachOpen.tip && coachOpen.tip.id === 'g-combat'){ tutCombatLinesSig = ''; try{ clearFacing(); }catch(e){} }
  if(coachOpen.spot) coachOpen.spot.remove(); if(coachOpen.pointer) coachOpen.pointer.remove();
  const a = coachOpen.anchorEl; if(a) a.classList.remove('coach-anchor','coach-locked');
  document.querySelectorAll('.coach-also').forEach(e=> e.classList.remove('coach-anchor', 'coach-also'));
  if(coachOpen.fadeT) clearTimeout(coachOpen.fadeT);
  document.querySelectorAll('.pitch-nudge').forEach(e=> e.remove());
  coachOpen = null; stackLater();
  coachLastClosedAt = Date.now();
  try{ if(matchState && matchState.mode === 'tutorial'){ const m = matchState; setTimeout(()=>{ if(matchState === m && !m.over && !coachOpen) maybeShowCoachTip(); }, COACH_TIMED_GAP_MS + 60); } }catch(e){}
}
function ui16LookOf(kind, id){ const L = UI16_LOOKS[kind] || []; return L.find(x=> x.id === id) || L[0]; }
function cos2Boot(){
  COS.migrateAvatar(loadAvatar());
  try{ expCosSync(); }catch(e){}
  const r = COS.catchUp(cos2Ctx()), n = r.granted.length + r.packs.length;
  cos2SyncAvatar();
  if(n && !cos2Toasted){ cos2Toasted = true; showToast(TX('ui.cos2-toast-catchup', {n}), 'ok'); }
}
function cos2RarColor(r){ const d = RARITY_DEFS.find(x=> x.key === r); return d ? d.color : '#8a8f98'; }
function cos2AchvChipsHTML(achvId){
  return COS.items().filter(it=> it.source.kind === 'achievement' && it.source.achievement === achvId)
    .map(it=> `<span class="hud-pill cos2-achv-chip" style="--cos-r:${cos2RarColor(it.rarity)}" role="img" aria-label="${escapeAttr(_t(it.name))}" title="${escapeAttr(_t(it.name))}">${cos2GlyphHTML(it)}</span>`).join('');
}
function cos2CloseWardrobe(){ const ov = document.getElementById('cos2Overlay'); if(!ov) return; ov.hidden = true; ov.innerHTML = ''; if(currentTab === 'profile') renderProfile(); }
function cos2SetGrad(g){ COS.setProfile({nameGrad: g}); cos2SyncAvatar(); try{ livePushProgress(false); }catch(e){} }
function computeMatchStats(m){
  if(m && m.statTally) return JSON.parse(JSON.stringify(m.statTally.totals));
  return computeMatchStatsFromLog(m && m.log).totals;
}
function avatarUnlockIds(){
  try{ return [...Registry.avatarCharacters().filter(c=>c.isUnlocked && c.unlocked).map(c=>'char:'+c.id), ...Registry.avatarTitles().filter(t=>t.isUnlocked && t.unlocked).map(t=>'title:'+t.id)]; }catch(e){ return []; }
}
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
function chest1Item(html, rarity, n, label, card){ return {card: card || '', isNew: !!card && (myCardCopies[card] || []).length <= 1 && !myCardDupsLifetime[card], html, n: n || 0, color: rarityStops(rarity || 'common')[0], tier: chest1Tier(rarity), rank: roadRarityStep(rarity), label: label || ''}; }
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
function hasteStreakVfx(el){ fx7Run(el, 900, (add, r, dir)=>{ add('rim', '--c:#ffe27a;', [{opacity:0}, {opacity:.8, offset:.2}, {opacity:0}], {still:true, ms:550, peak:.6});
  for(let i = 0; i < 6; i++){ const h = r.height*(.3 + (i % 3)*.1), y0 = dir > 0 ? -h : r.height;
    add('streak', `left:${r.width*(.1 + i*.15)}px; top:0; height:${h}px;`, [{transform:`translateY(${y0 + (dir > 0 ? -h*.2 : h*.2)}px)`, opacity:0}, {opacity:.9, offset:.3}, {transform:`translateY(${dir > 0 ? r.height : -h}px)`, opacity:0}], {ms:420, delay:(i*53) % 160, ease:'ease-in'}); } }); }
function fx9GuardUp(c){ return !!c && !(c.wait > 0) && !c.stunned && !(c.frozen > 0) && !(c.asleep > 0) && !(c.playingDead != null && c.playingDead !== false) && !c.petrified && !(c.bound > 0) && !c.chained && !c.hibernating && c.diveAloft == null; }
function fx9DragonArrive(el, opts){
  opts = opts || {}; const card = el && el.closest ? (el.closest('.board-card') || el) : null, t = card && (card.querySelector('.card-tile') || card);
  if(!t || !t.isConnected || !t.animate || !fxAtLeast('low')) return Promise.resolve();
  const bf = (opts.host && opts.host.nodeType ? opts.host : null) || card.closest('.battlefield') || document.getElementById('battlefieldEl');
  const n = fx9DragonArrive.n = (fx9DragonArrive.n == null ? Math.floor(Math.random()*4) : fx9DragonArrive.n + 1), dir = FX9_DRAGON_DIRS.includes(opts.dir) ? opts.dir : FX9_DRAGON_DIRS[n % 4];
  try{ SoundKit.roar(); }catch(e){}
  if(reducedMotion()){ t.animate([{opacity:0}, {opacity:1}], {duration:450, easing:'ease-out'}); return new Promise(res=> setTimeout(res, 450)); }
  const full = fxAtLeast('med') && bf && bf.offsetWidth > 0, W = full ? bf.offsetWidth : 0, H = full ? bf.offsetHeight : 0, B = full ? bf.getBoundingClientRect() : null, e = full ? (B.width / W || 1) : 1;
  const cr = card.getBoundingClientRect(), sx = full ? (cr.left + cr.width/2 - B.left)/e : 0, sy = full ? (cr.top + cr.height/2 - B.top)/e : 0, S = Math.max(260, Math.min(600, W*.8));
  const F = {ltr:{a:[-.6*S, H*.44], b:[W + .6*S, H*.3], s0:.9, s1:1.15, ms:1250, land:1000}, rtl:{a:[W + .6*S, H*.3], b:[-.6*S, H*.46], s0:.9, s1:1.15, ms:1250, land:1000},
    dive:{a:[sx - Math.max(W*.45, S*.8), sy - Math.max(H*.6, S*.8)], b:[sx, sy], s0:1.3, s1:.45, ms:900, land:700}, back:{a:[W*.5 + (sx - W*.5)*.3, -.7*S], b:[W*.15 + sx*.7, H + .7*S], s0:.6, s1:1.5, ms:1300, land:1050}}[dir];
  const land = full ? F.land : 120, vx = full ? F.b[0] - F.a[0] : 0, vy = full ? F.b[1] - F.a[1] : -1, len = Math.hypot(vx, vy) || 1, ux = vx/len, uy = vy/len;
  if(full){
    const sky = document.createElement('div'); sky.className = 'fx9-sky'; sky.setAttribute('aria-hidden', 'true'); bf.appendChild(sky); setTimeout(()=> sky.remove(), Math.max(F.ms, land) + 900);
    fx9Piece(sky, 'dim').animate([{opacity:0}, {opacity:1, offset:.2}, {opacity:1, offset:.7}, {opacity:0}], {duration:land + 700, fill:'forwards'});
    const sh = fx9Piece(sky, 'dshadow', `width:${(S*.9).toFixed(0)}px; height:${S.toFixed(0)}px; margin:${(-S/2).toFixed(0)}px 0 0 ${(-S*.45).toFixed(0)}px;`), fl = fx9Piece(sh, 'dwings', `background-image:${FX9_DRAGON_SVG};`);
    const ang = (Math.atan2(vy, vx)*57.3).toFixed(1), P = (x, y, k)=> `translate(${x.toFixed(0)}px, ${y.toFixed(0)}px) rotate(${ang}deg) scale(${k})`;
    sh.animate([{opacity:0, transform:P(F.a[0], F.a[1], F.s0)}, {opacity:1, offset:.12}, {opacity:1, offset:.85}, {opacity:dir === 'dive' ? 0 : 1, transform:P(F.b[0], F.b[1], F.s1)}], {duration:F.ms, delay:80, easing:dir === 'dive' ? 'cubic-bezier(.35,0,.75,1)' : 'linear', fill:'forwards'});
    fl.animate([{transform:'scaleY(1)'}, {transform:'scaleY(.55)', offset:.5}, {transform:'scaleY(1)'}], {duration:380, iterations:Math.ceil(F.ms/380), easing:'ease-in-out'});
    const cards = [...bf.querySelectorAll('.board-row > .board-card:not(.empty-slot) .card-tile')].filter(x=> x !== t && x.animate).slice(0, 16);
    cards.forEach(c=>{ const r = c.getBoundingClientRect(); if(!(r.width > 0)) return; const cx = (r.left + r.width/2 - B.left)/e - F.a[0], cy = (r.top + r.height/2 - B.top)/e - F.a[1];
      const u = Math.max(0, Math.min(1, (cx*ux + cy*uy)/len)), side = cx*uy - cy*ux, d = Math.abs(side), k = Math.max(0, 1 - d/(S*.75)); if(k <= .05) return;
      const at = 80 + u*F.ms - 120, sg = side > 0 ? -1 : 1, px = (ux*5 - uy*sg*4)*k, py = (uy*5 + ux*sg*4)*k;
      c.animate([{rotate:'0deg', translate:'0px 0px'}, {rotate:`${(sg*5*k).toFixed(1)}deg`, translate:`${px.toFixed(1)}px ${py.toFixed(1)}px`, offset:.3}, {rotate:`${(-sg*2*k).toFixed(1)}deg`, translate:'0px 0px', offset:.65}, {rotate:'0deg', translate:'0px 0px'}], {duration:700, delay:Math.max(0, at), easing:'ease-out'}); });
    setTimeout(()=>{ try{ SoundKit.dragonGust(); }catch(e){} }, 150);
  }
  const ox = full ? -ux*90 : 0, oy = -(110 + (full ? Math.max(0, uy)*90 : 0));
  t.animate([{opacity:0, translate:`${ox.toFixed(0)}px ${oy.toFixed(0)}px`, scale:'1.35'}, {opacity:0, translate:`${ox.toFixed(0)}px ${oy.toFixed(0)}px`, scale:'1.35', offset:land/(land + 300)}, {opacity:1, translate:'0px 0px', scale:'1'}], {duration:land + 300, easing:'cubic-bezier(.55,0,.9,.55)'});
  setTimeout(()=>{ if(!t.isConnected) return; try{ SoundKit.boom(); }catch(e){}
    t.animate([{scale:'1.08 .9'}, {scale:'.97 1.04', offset:.45}, {scale:'1'}], {duration:260, easing:'ease-out'});
    const W2 = card.offsetWidth || 80, H2 = card.offsetHeight || 100, h = fx9CardHost(card, 900); if(!h) return;
    for(let i = 0; i < 6; i++){ const sd = i % 2 ? 1 : -1, d = W2*(.35 + (i >> 1)*.18), p = fx9Piece(h, 'dust', `left:${(W2/2).toFixed(0)}px; top:${(H2 - 6).toFixed(0)}px;`);
      p.animate([{opacity:0, transform:'translate(-50%, -50%) scale(.5)'}, {opacity:.85, transform:`translate(calc(-50% + ${(sd*d*.5).toFixed(0)}px), -60%) scale(1.1)`, offset:.25}, {opacity:0, transform:`translate(calc(-50% + ${(sd*d).toFixed(0)}px), -110%) scale(1.9)`}], {duration:700, delay:i*15, easing:'ease-out', fill:'forwards'}); }
    if(full && opts.shake !== false && fxAtLeast('high')) bf.animate([{translate:'0 0'}, {translate:'0 7px'}, {translate:'0 -5px'}, {translate:'0 2px'}, {translate:'0 0'}], {duration:380, easing:'linear'});
  }, land + 300);
  try{ if(typeof noteMatchFx === 'function') noteMatchFx(land + 900); }catch(e){}
  return new Promise(res=> setTimeout(res, land + 900));
}
function fx9PatchFx(){ try{ const A = window.FX && FX.A, C = window.FX && FX.C;
  if(A && !A.__fx9){ A.__fx9 = true; A.ambushStrike = (att, tgt)=> fx9AmbushVfx(att, tgt); A.shellCrack = el=> fx9ShellBreakVfx(el); A.stampede = (from, castle)=> fx9StampedeVfx(from, castle); }
  if(C && !C.__fx9){ C.__fx9 = true; C.dragonArrive = (el, o)=> fx9DragonArrive(el, o); } }catch(e){} }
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
function battleToast(text, kind, key){ return battleNotice(escapeHtml(text), {kind, key, text}); }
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
function dnCritTint(cls){
  if(!cls) return null; if(cls in dnCritTintCache) return dnCritTintCache[cls];
  let out = null;
  try{ const p = document.createElement('div'); p.className = 'dmg-float ' + cls; p.style.cssText = 'position:fixed; left:-999px; top:-999px; visibility:hidden;';
    document.body.appendChild(p); const cs = getComputedStyle(p), g1 = cs.getPropertyValue('--g1').trim(), g2 = cs.getPropertyValue('--g2').trim(), edge = cs.getPropertyValue('--edge').trim(); p.remove();
    if(g2) out = {g1: dnCritShift(g1 || g2, cls), g2: dnCritShift(g2, cls), edge, glow: g2};   }catch(e){}
  return (dnCritTintCache[cls] = out);
}
function pullKillTrigger(attUid){
  const m = matchState, evs = m && m._replayEvents; if(!evs) return;
  const from = (m._replayIdx|0) + 1; let found = -1;
  for(let i = from; i < Math.min(evs.length, from + 14); i++){ const e = evs[i]; if(!e || e._early) continue;
    if(e.type === 'triggerFired' && e.hook === 'onKill' && String(e.uid) === String(attUid)){ found = i; break; }
    if(e.type === 'hit' || e.type === 'hitHQ' || e.type === 'evaded' || e.type === 'spawn' || e.type === 'blindMiss') return; }
  if(found < 0) return;
  for(let i = found; i < evs.length; i++){ const e = evs[i]; if(!e || e._early) continue;
    if(i > found && (!KILL_EARLY_OK.has(e.type) || e.type === 'triggerFired')) break;
    e._early = true; pushLog(e); try{ renderVfxForEvent(e); }catch(_){} }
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
function raidTideEv(ev){ return !!ev && (ev.type === 'tide' || (ev.type === 'fieldTick' && (ev.field === 'crushingDepths' || ev.field === 'crushingHit'))); }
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
function vis5HazardMap(m){
  let live = {}; try{ live = (m && m.engine && m.engine.getHazards) ? m.engine.getHazards() : {}; }catch(e){}
  const keep = m && m.vis5Hz; if(!keep) return live;
  const now = Date.now(), out = Object.assign({}, live);
  Object.keys(keep).forEach(k=>{ const e = keep[k]; if(!e || now - e.t > 40000){ delete keep[k]; return; } out[k] = Object.assign({}, e.h, out[k] || {}); });
  return out;
}
function tiles1UnitAt(pid, slot){ const m = matchState, pl = m && m.players && m.players[pid]; if(!pl || !pl.row) return null; return [...pl.row.left, ...pl.row.center, ...pl.row.right].find(c=> c && !c.gap && c.hp > 0 && c.slot === slot) || null; }
function w2BrokeName(k){ if(!k) return ''; if(W2_BROKE_NAME[k]) return W2_BROKE_NAME[k]; const pd = PASSIVE_DEFS.find(p=> p.key === k); return pd ? pd.label : k; }
function sk2Val(c, k){ if(!c) return 0; if(k in c) return Number(c[k]) || 0; const rc = matchState && matchState.replayCards && matchState.replayCards[c.uid]; return rc ? (Number(rc[k]) || 0) : 0; }
function sk2TriggerText(t, doText){
  let s = doText; if(t && t.do === 'forgeWeapon') s = TX('ui.sk2-act-forge-text', {n: t.amount != null ? t.amount : 1});
  if(t && t.pay && typeof t.pay === 'object'){ const list = sk2ResList(['lumber', 'stone', 'metal', 'uranium'].map(r=> ({res:r, n: Math.max(0, Math.floor(Number(t.pay[r])||0))})).filter(x=> x.n > 0)); if(list) s = TX('ui.sk2-act-pay-then', {list, what: s}); }
  return s;
}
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
function av1CineFight(m){ return !!(m && m.players && !m.raidFull && !m.coop && !m.fxLib && !m.testKit && m.mode !== 'tutorial' && m.mode !== 'liveRanked' && typeof BramblewoodCinematic === 'object'); }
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
function forgeGemFuse(btn){
  if(forgeBusy) return; const kind = btn.dataset.gemFuse, r = btn.getAttribute('aria-disabled')==='true' ? null : gemFuse(kind);
  if(!r){ denyShake(btn); return; }
  try{ SoundKit.materiaForm(); materiaBurstVfx(socketKind(kind)); }catch(e){}
  renderForge();
  showToast(TX('toast.c3-fused', {gem: socketGemName(r.into)}), 'ok');
}
function fuseSpareCount(id){ try{ if(!copyModelOn() || isFactionPoolDef(getCardDefs()[id])  ) return 0; copyModelSync(id); return copySpareIdx(id).length; }catch(e){ return 0; } }
function fuseCreditText(c){ return `✨${c.dust} · 🍁${c.gold}`; }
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
function villageOn(){ try{ return nav3Layout() === 'A' && localStorage.getItem(VL_MENU_KEY) !== 'list' && loadTutorialDone(); }catch(e){ return false; } }
function villageSheet(k){ return Promise.resolve(renderVillage(k)).catch(()=>{}); }
function shopTicketShelfHTML(i, selected){
  const k = 'ticket:1', full = shopTicketFull(), tilt = ((i*37) % 7) - 3;
  return `<button type="button" class="shelf-item is-kit ${full?'is-off':''} ${k===selected?'is-selected':''}" data-shelfitem="${k}" aria-pressed="${k===selected}" aria-label="${escapeAttr(RENAME_TICKET.name)}"><span class="shelf-kit" aria-hidden="true"><span class="sk-ico">${RENAME_TICKET.icon}</span></span><span class="shelf-tape" style="--tilt:${tilt}deg">${escapeHtml(RENAME_TICKET.name)}</span><span class="shelf-tag">${full ? escapeHtml(TX('ui.rename-ticket-full-tag')) : shelfPriceHTML({gold:RENAME_TICKET_PRICE, gems:0})}</span></button>`;
}
function shopRaidTicketDayRoll(day){ let h = hashStr('shopraidticket:' + day); h = Math.imul(h ^ (h >>> 16), 0x45d9f3b); h = Math.imul(h ^ (h >>> 16), 0x45d9f3b); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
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
function tavernRecruitHTML(){
  const offers = tavernOffers(), defs = getCardDefs();
  return `<section class="tavern-recruit" aria-label="Recruit"><h3>🤝 Recruit <small>a card of your own for a Beer and a few resources · new faces every Monday</small></h3>
    ${offers.length ? `<div class="tr-offers">${offers.map(id=>{ const d = defs[id]; const c = tavernRecruitCost(id), ok = tavernCanRecruit(id);
      return `<div class="tr-offer">${cardTileHTML(d, {inPlay:true})}<button type="button" class="btn small primary" data-tv-recruit="${escapeAttr(id)}" ${ok ? '' : 'aria-disabled="true"'}>Recruit${btnCostHTML(c, [{icon:'🍺', need:1, have:myCurrencies.beer||0, label:'Beer'}])}</button></div>`; }).join('')}</div>`
      : '<p class="tr-empty"><b>No one at the bar today.</b><br><small>Cards you meet on the road may turn up here.</small></p>'}</section>`;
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
function resetShopPacksOverride(){ return ensureGroup("admin").then(()=> resetShopPacksOverride.apply(this, arguments)); }
function nav4PlayGo(sub){ return ()=>{ playSubTab = sub; exitConquestImmersive(); if(currentTab === 'play') renderPlay(); else switchTab('play'); }; }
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
function nestNeedToast(text){
  document.querySelectorAll('.np-need-toast').forEach(t=> t.remove());
  const t = document.createElement('div'); t.className = 'np-need-toast'; t.setAttribute('role', 'status'); t.textContent = text;
  document.body.appendChild(t); setTimeout(()=> t.remove(), 2000);
}
function babyRewardInfo(type){ const t = NEST_TYPES[type] ? type : 'woodland', d = NEST_TYPES[t]; return {type: t, icon: d.icon, name: d.name}; }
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
function cardRewardTokens(node){ return ((node && node.rewardTokens) || []).filter(t=> REWARD_TOKENS[t] && !REWARD_TOKENS[t].item); }
function buyPack(packId, btnEl, qty, opts){
  qty = Math.max(1, qty|0 || 1);
  const busy = document.getElementById('packOpenOverlay'); if(busy && !busy.hidden) return;
  let pack = shopPacksAll().find(p=>p.id===packId);
  const wander = !!(opts && opts.wanderer);
  if(wander){ const ws = wandererState(); if(!pack || !ws.found || ws.bought){ if(btnEl) denyShake(btnEl); return; } pack = Object.assign({}, pack, {cost: wandererDealCost(pack)}); qty = 1; }
  if(pack && pack.id === MYSTERY_PACK_ID && !pack.anytime) qty = Math.min(qty, mysteryPacksLeft());
  if(!pack || !qty || !packOnSale(pack) || !packsOpen() || !canAffordPacks(pack, qty)){ if(btnEl) denyShake(btnEl); return; }
  if(!packPoolReady(pack)){ showToast(TX('toast.this-pack-has-only-card-you', {v1: packCardPool(null, pack.pool||1).length, v2: packCardPool(null, pack.pool||1).length===1?'':'s'}), 'error'); if(btnEl) denyShake(btnEl); return; }
  const faceK0 = Math.floor(Math.random() * 8);
  packPressFeedback(pack, faceK0);
  try{ SoundKit.coinRegister(); }catch(e){}
  let ran = false;
  const run = ()=>{
    if(!packOnSale(pack) || !packsOpen() || !canAffordPacks(pack, qty) || (wander && (wandererState().bought || !wandererState().found))){ packPressClose(); return; }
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
function ui17BuyAgainHTML(){ return ensureGroup("pack").then(()=> ui17BuyAgainHTML.apply(this, arguments)); }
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
function res4TrailClaimAll(){
  const st = res4TrailState(), out = {}; for(let t = 1; t <= res4TrailTier(st.pts); t++){ if(st.claimed.includes(t)) continue; const c = res4TrailClaim(t) || {}; Object.entries(c).forEach(([k, v])=> out[k] = (out[k] || 0) + v); }
  while(res4TrailClaimChest()){} return out;
}
function adminResetCodex(){
  try{ localStorage.removeItem(SEEN_KEY); localStorage.removeItem(DISCOVERED_KEY); }catch(e){}
  mySeenCardIds = new Set(); myDiscoveredCardIds = new Set(); try{ localStorage.setItem(SEEN_KEY, '[]'); }catch(e){}
  showToast('📖 The Codex forgot every card you had seen. Cards you own still show.', 'ok');
}
async function socialRemove(otherId){
  const r = Social.rows.find(r=> (r.requester_id===otherId && r.addressee_id===cloudUserId) || (r.addressee_id===otherId && r.requester_id===cloudUserId));
  if(!r) return;
  const { error } = await sbClient.from('friendships').delete().eq('id', r.id); if(error) throw error;
}
function marketGrantBought(l, data){
  const esc = marketEscrowOf(data), n0 = (myCardCopies[l.card_id] || []).length, h0 = loadPitchHeld().length;
  unlockCardForPlayer(l.card_id, 'market', esc ? {shiny: !!esc.s} : undefined);
  if(esc) return marketTakeCopy(l.card_id, esc, n0, h0);
  const c = myCardCopies[l.card_id]; if(l.foil && c && c.length){ c[c.length-1].foil = true; saveCardCopies(); }
}
function ownedForSale(){
  return Object.keys(myCardCopies).filter(id=> (myCardCopies[id]||[]).length>1 && Registry.card(id) && marketSellIdx(id) >= 0).sort((a,b)=> Registry.card(a).name.localeCompare(Registry.card(b).name));
}
function tutorialGateBlocks(tab){
  if(loadTutorialDone() || TUTORIAL_FREE_TABS.has(tab)) return false;
  if(tab==='play' && matchState && matchState.mode==='tutorial') return false;
  if(adminModeEnabled || devModeEnabled) return false;
  return true;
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
function dressEntrance(splash){
  const title = document.getElementById('entranceLogoTitle');
  if(title && !title.dataset.dressed){
    title.dataset.dressed = '1';
    const text = title.textContent;
    title.setAttribute('aria-label', text);
    title.innerHTML = [...text].map((ch, i)=> ch===' ' ? '<span class="tl sp" aria-hidden="true"> </span>' : `<span class="tl" aria-hidden="true" style="--i:${i}">${escapeHtml(ch)}</span>`).join('');
    setTimeout(()=>{ title.textContent = text; title.classList.add('is-wordmark'); }, 150 + text.length*45 + 650);
  }
  const fan = document.getElementById('entranceFan');
  const defs = getCardDefs();
  const withArt = id=> defs[id] && defs[id].art && !defs[id].token && !defs[id].test && !defs[id].hero;
  const pool = Object.keys(defs).filter(id=> withArt(id) && !/x-bw,/.test(defs[id].art));
  const rare = pool.filter(id=> RARITY_TIER_BANDS.indexOf(defs[id].rarity||'common') >= RARITY_TIER_BANDS.indexOf('rare'));
  const pickFrom = (arr, not)=>{ const a = arr.filter(x=> !not.includes(x)); return a.length ? a[Math.floor(Math.random()*a.length)] : null; };
  const SLOTS = [{r:'-22deg', x:'-246px', y:'78px', d:'-0.9s', outer:true}, {r:'-12deg', x:'-128px', y:'26px', d:'0s'}, {r:'0deg', x:'0px', y:'-14px', d:'-1.8s'}, {r:'11deg', x:'128px', y:'28px', d:'-3.6s'}, {r:'21deg', x:'244px', y:'80px', d:'-2.7s', outer:true}];
  const ids = [null, withArt('otter-centurion') ? 'otter-centurion' : pickFrom(pool, []), null, withArt('dominion-nestguard') ? 'dominion-nestguard' : pickFrom(pool, []), null];
  ids[2] = pickFrom(rare.length ? rare : pool, ids);
  ids[0] = pickFrom(pool, ids); ids[4] = pickFrom(pool, ids);
  const tile = id=> { const d = defs[id]; return cardTileHTML(d, {inPlay:true, extraClass: RARITY_TIER_BANDS.indexOf(d.rarity||'common') >= 4 ? holoClass(d) : ''}); };
  const reduceFan = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const faces = id=> detailCardHTML(defs[id], {tile: tile(id), face: reduceFan ? 'front' : 'back', focus:false, alias:{spin:'ef-flip', front:'ef-front', back:'ef-back'}});
  if(fan && ids.every(Boolean)){
    fan.innerHTML = ids.map((id, k)=> `<div class="ef-card ${reduceFan ? '' : 'is-down'} ${SLOTS[k].outer ? 'is-outer' : ''}" style="--r:${SLOTS[k].r}; --x:${SLOTS[k].x}; --y:${SLOTS[k].y}; --d:${SLOTS[k].d}; z-index:${k===2?3:SLOTS[k].outer?0:1}">${faces(id)}</div>`).join('');
    try{ decorateHolo(fan); }catch(e){}
    if(!reduceFan) [0, 1, 2, 3, 4].forEach((k, i)=> setTimeout(()=>{ const el = fan.children[k]; if(!el) return; el.classList.remove('is-down'); dcSetFace(el, 'front'); try{ SoundKit.cardFlip && SoundKit.cardFlip(); }catch(e){} }, 900 + i * 380));
  }
  const tipEl = document.getElementById('entranceTip');
  const tips = (typeof GAME_TIPS!=='undefined' ? GAME_TIPS.slice() : []).sort(()=> Math.random()-.5);
  let tipI = 0, swapK = 0;
  const showTip = ()=>{ if(!tipEl || !tips.length) return; tipEl.classList.remove('on'); setTimeout(()=>{ const t = tips[tipI++ % tips.length]; tipEl.innerHTML = `<b>${escapeHtml(_t('Tip'))}</b>${escapeHtml(_t(typeof t==='string' ? t : (t && t.text) || ''))}`; tipEl.classList.add('on'); }, 600); };
  setTimeout(showTip, 1800);
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const timer = setInterval(()=>{
    if(splash.hidden || splash.classList.contains('leaving')){ clearInterval(timer); return; }
    if(document.hidden) return;
    showTip();
    if(reduce || !fan) return;
    const k = [0, 2, 1][swapK++ % 3], el = fan.children[k]; if(!el) return;
    const current = [...fan.querySelectorAll('.card-tile')].map(t=> t.getAttribute('data-defid'));
    const next = pickFrom(k===1 && rare.length ? rare : pool, current); if(!next) return;
    el.classList.add('is-down', 'is-swapping'); dcSetFace(el, 'back');
    setTimeout(()=>{ const f = el.querySelector('.ef-front'); if(f){ f.innerHTML = tile(next); try{ decorateHolo(el); }catch(e){} } el.classList.remove('is-swapping');
      setTimeout(()=>{ el.classList.remove('is-down'); dcSetFace(el, 'front'); try{ SoundKit.cardFlip && SoundKit.cardFlip(); }catch(e){} }, 120); }, 700);
  }, 7000);
}
function setCaveMask(el, img, comp){ el.classList.add('is-masked'); el.style.webkitMaskImage = el.style.maskImage = img;
  el.style.webkitMaskComposite = comp ? comp.split(', ').map(c=> c === 'add' ? 'source-over' : 'source-in').join(', ') : 'source-in'; el.style.maskComposite = comp || 'intersect'; }
function rainChanceFor(mapId, season){
  if(!mapIsOutdoors(mapId)) return 0;
  const b = RAIN_BIOME_CHANCE[MAP_BIOME_OF[mapId]]; return Math.min(.9, (b == null ? .12 : b) * (RAIN_SEASON_MULT[season] || 1));
}
function mountEntranceShaders(){ document.querySelectorAll('.splash .entrance-bg').forEach(el=> mountSceneShader(el)); }
function bubbleFollowRead(f){
  let a = f.anchor;
  if(!a.isConnected && f.uid){ const fresh = document.querySelector(`.board-card[data-uid="${f.uid}"]`); if(fresh) a = fresh; }
  if(!a.isConnected && f.lkey){ const fresh = document.querySelector(`#conquestCanvas [data-lkey="${f.lkey}"]`); if(fresh){ a = fresh; a._bubble = f.b; } }
  f.anchor = a; f.r = a.isConnected ? a.getBoundingClientRect() : null;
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
function expIsV4(run){ return !!run && run.v === BramblewoodRogue.ROUND_V; }